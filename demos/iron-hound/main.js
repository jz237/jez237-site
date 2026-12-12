import {instinct} from './instinct.js?v=2';
import {synth} from './sound.js?v=2';
import * as T from 'three';
import {lens} from './lens.js?v=2';
import {OrbitControls} from '../anatomy-studio/vendor/OrbitControls.js';
import {build} from './hound.js?v=2';
import {basin} from './basin.js?v=2';
import {V,pi,sin,cos} from './forge.js?v=2';

const $=id=>document.getElementById(id),canvas=document.querySelector('canvas');
const small=matchMedia('(pointer:coarse)').matches||innerWidth<700;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.009,225);
function init(){
 if(!canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'})){
  $('loading').textContent='Iron Hound requires WebGL 2. Enable graphics acceleration or try another browser.';
  throw Error('WebGL2 unavailable');
 }
 return new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
}
const renderer=init();renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.06;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const optics=lens(renderer,small);
const hound=build(scene),world=basin(scene,small);
const orbit=new OrbitControls(camera,canvas);orbit.enableDamping=true;orbit.dampingFactor=.14;
orbit.minDistance=.095;orbit.maxDistance=23;orbit.maxPolarAngle=pi*.499;orbit.autoRotateSpeed=.72;
let audio,on=false;const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const director=instinct(),act=director.state;
let paused=still,slow=false,prev=performance.now(),lastYaw=0;
act.pounce=V();
const labels={prowl:'Stalking',run:'Charging',watch:'Listening',turn:'Turning',scent:'Tracking',rise:'Rearing',feint:'Lunging',grab:'Seizing cargo',call:'Calling',manual:'Manual'};
const look={x:0,y:0},aim={x:0,y:0};
function animate(dt){
 director.tick(dt);
 look.x+=(aim.x-look.x)*(1-Math.exp(-dt*4));look.y+=(aim.y-look.y)*(1-Math.exp(-dt*4));
 hound.pose(act,look);world.update(act,hound);
 const queued=director.queued;
 const text=labels[act.name]+(queued?'  /  Next: '+labels[queued]:'');
 if($('activity').textContent!==text)$('activity').textContent=text;
 if(audio)audio.update(act,hound,slow);

}
animate(0);
const views=Array.from(document.querySelectorAll('#views button'));
let focus=0,bone=null,jump=null,grab=null,directed=!still;
const anchor=V(),old=V(),delta=V(),v=V();
function point(out){
 if(grab)return out.copy(grab.p).applyMatrix4(grab.g.matrixWorld);
 if(!bone)return out.set(((camera.aspect<.91?.094:-.274)-.44*act.lunge-.36*act.grip-1.58*act.chase)*cos(act.yaw),
   1.53+1.506*act.rear-.11*act.low-.49*act.chase,2.66*act.chase);
 bone.getWorldPosition(out);
 if(focus===1)bone.localToWorld(out.set(-.686,-.047-.31*act.grip,0));
 if(focus===3)out.y+=.221;
 return out;
}
function mark(buttons,i){buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));}
function go(i,instant=false,pick=null){
 focus=i;directed=i===0&&!still;grab=pick;bone=hound.focus[i];mark(views,i);
 const aspect=camera.aspect;
 const offsets=[[-.567,.072,.822],[-.904,.072,.427],[.127,-.014,1],[-.65,.28,.71],[.51,.18,.84]];
 const sizes=[Math.max(10.13,(aspect<.91?12.18:12.82)/aspect),Math.max(4.85,4.32/aspect),Math.max(2.89,3.49/aspect),Math.max(1.85,2.16/aspect),Math.max(4.43,5.52/aspect)];
 const dest=pick?camera.position.clone().sub(pick.hit).normalize().multiplyScalar(.91):V(...offsets[i]).multiplyScalar(sizes[i]);
 if(!pick)dest.applyAxisAngle(V(0,1),i===0?act.yaw*.38:act.yaw);
 point(old);
 if(instant){jump=null;orbit.target.copy(old);camera.position.copy(old).add(dest);orbit.update();}
 else jump={start:performance.now(),a:camera.position.clone().sub(orbit.target),b:dest,from:orbit.target.clone()};
}
function resize(){
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
 renderer.setPixelRatio(Math.min(devicePixelRatio,small?1.65:2,Math.sqrt(3700000/(innerWidth*innerHeight))));
 renderer.setSize(innerWidth,innerHeight,false);orbit.maxDistance=Math.max(24,18/camera.aspect);
 if(focus===0)go(0,true);
}
resize();window.addEventListener('resize',resize);
views.forEach((b,i)=>b.onclick=()=>go(i));
orbit.addEventListener('start',()=>{directed=false;jump=null;$('hint').style.opacity=0;});
function follow(now,dt){
 const dy=act.yaw-lastYaw;lastYaw=act.yaw;
 if(dy&&!jump)camera.position.sub(orbit.target).applyAxisAngle(v.set(0,1,0),dy*(focus===0?.38:1)).add(orbit.target);
 point(anchor);
 if(jump){
  const f=T.MathUtils.smootherstep(now-jump.start,0,920);
  orbit.target.lerpVectors(jump.from,anchor,f);
  camera.position.lerpVectors(jump.a,jump.b,f).add(orbit.target);
  if(f===1)jump=null;
 }else{
  delta.subVectors(anchor,old);orbit.target.add(delta);camera.position.add(delta);
 }
 old.copy(anchor);orbit.target.y=Math.max(.035,orbit.target.y);orbit.update(dt);
}
canvas.onpointermove=e=>{
 if(!e.buttons&&e.pointerType==='mouse'){aim.x=(.5-e.clientX/innerWidth)*.83;aim.y=(e.clientY/innerHeight-.5)*.88;}
};
canvas.onpointerleave=()=>{aim.x=aim.y=0;};
const ray=new T.Raycaster();let tap=0,down,lastX=0,lastY=0;
canvas.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
canvas.addEventListener('pointerup',e=>{
 if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>8)return;
 const now=performance.now();if(now-tap>330||!tap||Math.hypot(e.clientX-lastX,e.clientY-lastY)>32){tap=now;lastX=e.clientX;lastY=e.clientY;return;}tap=0;
 ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},optics.eye);
 let best;
 for(const [mesh,list] of hound.draws){
  mesh.boundingSphere=null;
  const hit=ray.intersectObject(mesh,false)[0];
  if(hit&&(!best||hit.distance<best.distance))best={...hit,g:list[hit.instanceId][0]};
 }
 if(best)go(-1,false,{hit:best.point,g:best.g,p:best.g.worldToLocal(best.point.clone())});
 else go(0);
});
function pause(value){
 paused=value;
 $('play').setAttribute('aria-label',value?'Play motion':'Pause motion');
 $('play').title=(value?'Play':'Pause')+' motion (Space)';
 $('play').querySelector('svg').innerHTML=value?'<path d="M6 3l14 9-14 9z" fill="currentColor"/>':'<path d="M7 4v16M17 4v16" stroke-width="4"/>';
 mute();
}
$('play').onclick=()=>pause(!paused);
const speeds=document.querySelectorAll('[data-speed]');
speeds.forEach((b,i)=>b.onclick=()=>{mark(speeds,i);director.drive(Number(b.dataset.speed));pause(false);});
for(const b of document.querySelectorAll('[data-act]'))b.onclick=()=>{pause(false);$('hint').style.opacity=0;director.request(b.dataset.act);};
$('slow').onclick=()=>$('slow').setAttribute('aria-pressed',slow=!slow);
$('spin').onclick=()=>$('spin').setAttribute('aria-pressed',orbit.autoRotate=!orbit.autoRotate);
$('hide').onclick=$('show').onclick=()=>{$('ui').hidden=!$('ui').hidden;$('show').hidden=!$('ui').hidden;};
window.addEventListener('keydown',e=>{
 if(e.key==='h'||e.key==='H')$('hide').click();
 if(e.code==='Space'&&!e.target.closest('button,a')){e.preventDefault();pause(!paused);}
 if(e.key==='Escape')go(0);
 if(e.key==='f'||e.key==='F'){
  if(document.fullscreenElement)document.exitFullscreen();
  else document.documentElement.requestFullscreen?.().catch(()=>{});
 }
});
function mute(){if(audio)audio.volume(on&&!paused&&!document.hidden);}
document.addEventListener('visibilitychange',mute);
$('sound').onclick=()=>{
 if(!audio)audio=synth();
 audio.resume();on=!on;mute();
 $('sound').setAttribute('aria-pressed',on);$('waves').setAttribute('d',on?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6m0-6l-6 6');
};
pause(paused);
let frames=0;
function draw(now){
 const dt=Math.max(0,Math.min((now-prev)*.001,.08));prev=now;
 if(!paused)animate(dt*(slow?.25:1));
 follow(now,dt);
 act.push=directed&&!orbit.autoRotate?act.close:0;
 if(act.push)hound.head.g.localToWorld(act.pounce.set(-.793,-.077,0));
 optics.render(scene,camera,orbit,focus,world,act);
 if(!frames++){$('loading').hidden=true;setTimeout(()=>$('hint').style.opacity=0,9800);}
 requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
