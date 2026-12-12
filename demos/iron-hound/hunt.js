// Stationary, metre-scale variant of the pier. The same container footprints
// drive the geometry, player collision, occlusion and the hunter's searches.
import * as T from 'three';
import {V,pi,sin,cos,group,box,rod,cyl,glow,bake,iron,brass,black,pewter,dark,sides,hex} from './forge.js?v=3';
const {clamp, smoothstep:s}=T.MathUtils;
const $=id=>document.getElementById(id);
const cover=[-15,-5,5,15].map((x,i)=>({x,z:i%2?-2.13:2.13,w:2.24,d:.755}));
function blocks(x,z,u,v){
 for(const b of cover){
  let near=0,far=1;
  for(const [p,q,c,r] of [[x,u,b.x,b.w],[z,v,b.z,b.d]]){
   const delta=q-p;
   if(Math.abs(delta)<1e-6){if(Math.abs(p-c)>r)far=-1;continue;}
   const l=(c-r-p)/delta,h=(c+r-p)/delta;
   near=Math.max(near,Math.min(l,h));far=Math.min(far,Math.max(l,h));
  }
  if(near<=far)return b;
 }
}
function freight(scene){
 const g=group(scene);
 cover.forEach(({x,z,w,d},i)=>{
  const c=[0x9e3e21,0x2a5456,0x9d6826,0x374e6b][i];
  box(g,c,x,1.25,z,2*w,2.49,2*d);
  for(const j of sides){
   for(let k=-11;k<=11;k++)box(g,c,x+k*.181,1.24,z+j*d,.076,2.34,.062);
   for(const y of [.08,2.44])box(g,iron,x,y,z+j*d,4.51,.15,.115);
   for(const k of sides){
    box(g,dark,x+j*w,1.26,z+k*d,.088,2.52,.13);
    box(g,c,x+j*(w+.014),1.24,z+k*.341,.063,2.31,.64);
    for(const r of sides){
     const dz=z+k*.343+r*.16;
     cyl(g,pewter,x+j*(w+.071),1.25,dz,.023,2.27,null,hex);
     for(const y of [.32,1.36,2.21])box(g,iron,x+j*(w+.083),y,dz,.062,.081,.12);
    }
    for(let n=0;n<4;n++)box(g,brass,x+j*(2.041-.125*n),2.13,z+k*(d+.038),.036,.35,.02,[0,0,.61]);
   }
   box(g,black,x,1.52,z+j*(d+.034),.68,.59,.03);
   for(let n=0;n<=i;n++)box(g,0xffc36b,x-.21+n*.14,1.52,z+j*(d+.053),.067,.39,.01,[0,0,-.32]);
  }
 });
 for(const j of sides){
  const x=j*22;
  for(let k=-3;k<=3;k++)cyl(g,dark,x,.64,k,.055,1.33,null,hex);
  for(const y of [.29,.86,1.24])rod(g,brass,[x,y,-3.79],[x,y,3.79],.038);
  for(const k of sides){
   cyl(g,black,x,1.23,k*3.46,.14,2.61);glow(g,x,2.6,k*3.46,1.15,0xff4809,2);
  }
 }
 const batch=bake(scene,g,false);
 return enabled=>{g.visible=enabled;for(const [mesh] of batch.draws)mesh.visible=enabled;};
}
export function hunt(scene,canvas,finish){
 const show=freight(scene);show(false);
 const keys=new Set(),player=V(-19,1.64,0),direction=V();
 const lamp=new T.SpotLight(0xfff7d5,0,24,.37,.69,1.62);
 scene.add(lamp,lamp.target);
 let active=false,game=false,light=false,run=false,drag=null,stick=null,sx=0,sz=0;
 let elapsed=0,heading=pi/2,pitch=.052,pace=0,x=0,yaw=0,facing=-1,speed=0,phase=0;
 let haunt=0,lastX=0,lastZ=0,stalking=0,side=0;
 let pivot=0,alert=0,memory=0,goal=0,loss=0,finished=false,hidden=0,turnTo=1,stamina=1;
 const duration=120;
 function torch(value){light=value;$('torch').setAttribute('aria-pressed',value);}
 function release(){
  keys.clear();run=false;stick=drag=null;sx=sz=0;$('knob').style.transform='';
  $('run').setAttribute('aria-pressed',false);
 }
 function start(mode){
  release();active=mode==='Walk'||mode==='Hunt';game=mode==='Hunt';show(active);
  $('field').hidden=!active;$('clock').hidden=!game;$('result').hidden=true;
  elapsed=alert=memory=pivot=loss=pace=speed=hidden=0;
  phase=.21;stamina=1;finished=false;facing=-1;yaw=0;x=game?2:0;
  player.set(game?-19:-8,1.64,game?0:.61);heading=pi/2;pitch=.056;
  haunt=lastX=lastZ=stalking=side=0;torch(active&&!game);lamp.intensity=0;
  $('fieldHelp').textContent=(game?'Survive 2 minutes • Hide behind freight • Keep moving. ':'')+
   (matchMedia('(pointer:coarse)').matches?'Left pad to walk · Swipe to look · Hold Run':'WASD / arrows · Drag to look · Shift runs · L lamp');
 }
 function turn(dx,dy){heading-=dx*.0045;pitch=clamp(pitch-dy*.0045,-1.38,1.38);}
 canvas.addEventListener('pointerdown',e=>{
  if(!active||finished)return;
  drag={x:e.clientX,y:e.clientY,id:e.pointerId};canvas.setPointerCapture(e.pointerId);
 });
 canvas.addEventListener('pointermove',e=>{
  if(!active||drag?.id!==e.pointerId)return;
  turn(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY;
 });
 canvas.addEventListener('lostpointercapture',()=>drag=null);
 function joy(e){
  const b=$('pad').getBoundingClientRect();
  const u=(e.clientX-b.left-b.width/2)/36,v=(e.clientY-b.top-b.height/2)/36,r=Math.max(1,Math.hypot(u,v));
  sx=u/r;sz=-v/r;$('knob').style.transform='translate('+sx*28+'px,'+-sz*28+'px)';
 }
 $('pad').onpointerdown=e=>{stick=e.pointerId;e.currentTarget.setPointerCapture(stick);joy(e);};
 $('pad').onpointermove=e=>{if(e.pointerId===stick)joy(e);};
 $('pad').onlostpointercapture=()=>{stick=null;sx=sz=0;$('knob').style.transform='';};
 $('run').onpointerdown=e=>{run=true;e.currentTarget.setPointerCapture(e.pointerId);$('run').setAttribute('aria-pressed',true);};
 $('run').onlostpointercapture=()=>{run=false;$('run').setAttribute('aria-pressed',false);};
 $('torch').onclick=()=>torch(!light);
 window.addEventListener('keydown',e=>{
  if(!active||finished)return;
  keys.add(e.code);
  if(!e.repeat&&e.code==='KeyL')torch(!light);
  if(e.code.startsWith('Arrow'))e.preventDefault();
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));
 window.addEventListener('blur',release);
 const held=(a,b)=>Number(keys.has(a)||keys.has(b));
 function walk(dt,a){
  const forward=sz+held('KeyW','ArrowUp')-held('KeyS','ArrowDown'),strafe=sx+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft');
  const effort=Math.hypot(forward,strafe);
  const sprint=effort>.1&&(run||held('ShiftLeft','ShiftRight'))&&stamina>.035;
  stamina=clamp(stamina+dt*(sprint?-.17:.088),0,1);
  const step=dt*(sprint?5.52:2.38)/Math.max(1,effort);
  const dx=(forward*sin(heading)+strafe*cos(heading))*step;
  const dz=(-forward*cos(heading)+strafe*sin(heading))*step;

  const prevX=player.x,prevZ=player.z;
  // Sweep in small increments so sprinting at low frame rates cannot cross a corner.
  for(let i=0;i<5;i++){
   if(clearLane(player.x+dx/5,player.z))player.x=clamp(player.x+dx/5,-21.54,21.54);
   if(clearLane(player.x,player.z+dz/5))player.z=clamp(player.z+dz/5,-3.51,3.51);
  }
  const travel=Math.hypot(player.x-prevX,player.z-prevZ);pace+=travel;
  a.walkSpeed=travel/Math.max(.001,dt);
  player.y=1.64+.039*sin(pace*4.5);
  direction.set(sin(heading)*cos(pitch),sin(pitch),-cos(heading)*cos(pitch));

  lamp.intensity=light?94:0;
 }
 function update(dt,a){
  if(!active||finished)return;
  elapsed+=dt;walk(dt,a);
  // Camping leaves a scent. The Hound searches first, then circles a
  // container to the end nearest the visitor rather than seeing through it.
  if(Math.hypot(player.x-lastX,player.z-lastZ)>2.35){
   haunt=0;lastX=player.x;lastZ=player.z;
  }
  haunt+=dt;
  const nose=x+facing*2.52;
  const range=Math.hypot(player.x-nose,player.z);
  const occluder=blocks(nose,0,player.x,player.z);
  const ahead=(player.x-nose)*facing;
  const lit=light&&direction.x*(nose-player.x)-direction.z*player.z>range*.72;
  const seen=!occluder&&((ahead>-.32&&range<(lit?22:light?15:10))||range<3.68);
  const heard=range<(a.walkSpeed>3?13:a.walkSpeed>.35?4.8:0);
  hidden=occluder?hidden+dt:0;
  // After a prolonged hide it doubles back to sniff the far end.
  const sniff=game&&(hidden>6&&range<10||haunt>12);
  if(sniff&&occluder){
   const dir=player.x>occluder.x?1:-1;
   stalking=occluder.x+dir*5.1;
  }
  const cornered=sniff&&occluder&&Math.abs(x-stalking)<1.15;
  const flushed=cornered&&Math.abs(player.z)>2.88&&Math.abs(player.x-occluder.x)<2.7&&
    !blocks(stalking,Math.sign(player.z)*3.26,player.x,player.z);
  if(seen||heard||sniff){
   memory=seen?4.3:2.3;goal=sniff&&occluder?stalking:player.x;
   alert=clamp(alert+dt*(seen?(lit?.78:.52):.21),0,1);
  }else{
   memory=Math.max(0,memory-dt);alert=Math.max(0,alert-dt*(memory?.071:.21));
  }
  const tracking=memory>0;
  if(!pivot&&(x*facing>19||tracking&&(goal-x)*facing< -2.85||!game&&x*facing>13)){
   // Turn only on clear deck between containers.
   if(!cover.some(b=>Math.abs(x-b.x)<4.59)||x*facing>19.66){pivot=.001;turnTo=-facing;}
  }
  const durationTurn=game?1.61:2.55;
  if(pivot){
   pivot+=dt;const u=s(pivot,.02,durationTurn);
   yaw=pi*(facing===1?1-u:u);
   if(pivot>=durationTurn){pivot=0;facing=turnTo;}
  }
  const closeFront=!pivot&&!occluder&&ahead<2.1&&ahead>-.62&&Math.abs(player.z)<1.5;
  const nearSide=!pivot&&!occluder&&range<3.95&&ahead>-.35&&alert>.59;
  const attacking=game&&elapsed>4&&(flushed||closeFront||nearSide);
  const target=pivot||attacking||game&&elapsed<2?0:game?(tracking?1.96+alert*2.31:1.49+elapsed*.004):1.12;
  speed+=(target-speed)*(1-Math.exp(-dt*7));
  if(!pivot&&!attacking)x=clamp(x+dt*speed*facing,-20,20);
  phase+=speed*dt/2.02;
  const turnHead=flushed?Math.sign(player.z)*3.3:player.z;
  const angle=clamp(Math.atan2(-facing*turnHead,Math.max(.58,ahead+.6)),-1.27,1.27);
  const lateral=nearSide||flushed?Math.sign(player.z)*.53:0;
  side+=(lateral-side)*(1-Math.exp(-dt*4));
  const across=Math.abs(player.x-x);
  const close=attacking||!occluder&&!pivot&&across<1.91&&Math.abs(player.z)<1.47;
  if(elapsed>4&&game)loss=clamp(loss+dt*(close?(flushed?.46:1.29):-1.08),0,1);
  if(!game||loss<.99){
   // Slide the visitor outside the moving engine's footprint.
   const along=(player.x-x)*facing;
   if(pivot){
    const forward=(player.x-x)*-cos(yaw)+player.z*sin(yaw);
    const right=(player.x-x)*sin(yaw)+player.z*cos(yaw);
    if(forward> -1.66&&forward<3.56&&Math.abs(right)<1.04){
     const push=(1.04-Math.abs(right))*Math.sign(right||1);
     const nx=clamp(player.x+push*sin(yaw),-21.54,21.54);
     const nz=clamp(player.z+push*cos(yaw),-3.51,3.51);
     if(clearLane(nx,nz))player.set(nx,player.y,nz);
    }
   }
   if(!pivot&&along>2.12&&along<4.18&&Math.abs(player.z)<1.07&&clearLane(x+4.18*facing,player.z)){
    player.x=clamp(x+4.18*facing,-21.54,21.54);
   }else if(!pivot&&along> -1.84&&along<=2.12&&Math.abs(player.z)<1.04){
    const z=Math.sign(player.z||1)*1.06;
    if(clearLane(player.x,z))player.z=z;
   }
  }
  const step=pivot?sin(pi*pivot/durationTurn):0;
  const attack=game?loss:0;
  Object.assign(a,{px:x,pz:side,dist:0,yaw,phase,speed:speed/2.02,move:clamp(speed*.69,0,1),
   low:.23+alert*.38,step,pivot:4*pivot/durationTurn,bank:-facing,scan:(seen||tracking||!game?angle:.26*sin(elapsed*1.79))*(1-step),
   search:0,pitch:.035+.12*attack,eyes:angle*.33,cry:attack,lunge:attack,stress:alert,danger:alert,
   crouch:.21+.13*alert+.22*attack,walk:true,hunt:game});
  const left=Math.ceil(Math.max(0,duration-elapsed));
  const status=loss>.03?(flushed?'Pinned! Move!':'MOVE!'):haunt>9?'Relocate':occluder&&!heard?(sniff?'Checking cover':'Out of sight'):heard&&!seen?'Heard you':seen?'Spotted':tracking?'Searching':'Patrolling';
  const readout=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' · '+status;
  if($('clock').textContent!==readout)$('clock').textContent=readout;
  $('clock').style.color=seen||loss>.03||haunt>9?'#ff9969':'#fff6de';
  $('run').style.setProperty('--reserve',stamina*100+'%');
  $('fieldHelp').hidden=elapsed>9;
  if(game&&(loss>=1||elapsed>=duration)){
   finished=true;release();finish(loss<1,Math.floor(elapsed),flushed);
  }
 }
 function clearLane(u,v){return !cover.some(b=>Math.abs(u-b.x)<b.w+.19&&Math.abs(v-b.z)<b.d+.18);}
 function view(camera){
  lamp.position.copy(player);lamp.target.position.copy(player).add(direction);
  camera.position.copy(player);camera.lookAt(player.x+direction.x,player.y+direction.y,player.z+direction.z);
 }
 return {start,update,view,release,get active(){return active;},get progress(){return Math.min(1,elapsed/duration);}};
}
