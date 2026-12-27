// One take from the actual portrait to Luca's viewpoint. The JPEG remains
// the opening screen until the player asks to start. No extra download,
// timer, prerendered movie or synthetic photographic substitute.
import * as T from './three.module.min.js';
import {vec,mix,clamp,sin,cos,step,PI} from './shapes.js';
import {tree} from './homestead.js';
import {rayAt} from './sensor.js';
const span=(t,a,b,c,d)=>step(a,b,t)*(1-step(c,d,t));
const tv=PI/2;
const route=new T.CatmullRomCurve3([[-2.213,-1.06],[-2.109,-1.14],[-1.998,-1.481],[-2.197,-2.082],
  [-2.796,-2.498],[-3.622,-2.684],[-4.355,-2.707]].map(([x,z])=>vec(x,.013,z)));
export const firstLight=6.98;
export function loaf(cat,f,t,frame=false){
  cat.nest(f);
  cat.hip.position.y-=.004*f;
  cat.skull.position.y+=.0068*f;
  cat.skull.position.z-=.014*f;
  const breath=.012*sin(2.168*t);
  const turn=frame?.014:sin(.983*t)*.175;
  cat.skull.rotation.set(mix(cat.skull.rotation.x,.046+breath,f),mix(cat.skull.rotation.y,turn,f),mix(cat.skull.rotation.z,.048+.011*sin(t),f));
  for(let i of [1,3]){
    const paw=cat.legs[i];paw.position.z+=f*(i===1?.019:.008);
  }
}
// Independent of refresh rate. The platform, launching pads and floor mark
// are the same points used in the live night cameras.
export function dismount(cat,t,from,yaw,reach,landing=.013){
  const root=cat.root,H=from[1]-landing,up=.69;
  const duration=(up+Math.sqrt(up*up+19.62*H))/9.81;
  const s=clamp(t/duration),air=sin(PI*s);
  const front=span(s,0,.32,.81,1),rear=span(s,.112,.487,.681,.986);
  const load=span(t,-.39,-.13,-.095,.046)+.87*span(t,duration-.053,duration+.053,duration+.082,duration+.329);
  const x=reach*s;
  const height=Math.max(0,H+(up-.5*9.81*duration*s)*duration*s);
  root.position.set(from[0]+x*sin(yaw),landing+height,from[2]+x*cos(yaw));
  root.rotation.set(0,yaw,0);
  cat.crouch(load);
  cat.hip.rotation.x+=air*(.128+.594*s);
  cat.skull.rotation.x+=.222*front-.223*air;
  cat.skull.position.y-=.021*front;
  cat.tail.rotation.x+=.29*air;
  for(let i of [0,1,2,3]){
    const limb=cat.legs[i],forward=i%2;
    limb.rotation.x+=forward?-.729*front:.538*rear;
    limb.position.z+=(forward?.034*front:-.022*rear);
    limb.position.y+=.025*(forward?front:rear);
    limb.userData.flight=air;
  }
  cat.shade.visible=air<.051;
  return duration;
}
export function rise(cat,t){
  const blink=span(t,.574,.748,.843,1.18);
  const tucked=1-step(1.25,2.18,t);
  const stretch=span(t,1.46,2.21,2.425,2.985);
  const edge=step(2.363,3.047,t);
  const down=step(2.463,2.981,t);
  const pause=1-step(1.41,2.06,t);
  cat.root.position.fromArray(tree);cat.root.rotation.set(0,tv+.099*tucked,0);
  cat.root.position.x+=.121*edge;
  cat.root.position.z+=.021*tucked;
  loaf(cat,tucked,t,true);
  cat.skull.rotation.y-=.099*tucked;
  cat.skull.rotation.y+=.102*span(t,.917,1.244,1.485,1.849);
  cat.blink.scale.y=mix(cat.blink.scale.y,.903-.871*blink,pause);
  cat.ears[0].rotation.y-=.285*span(t,.571,.757,1.097,1.6);
  cat.ears[1].rotation.y+=.232*span(t,1.219,1.374,1.506,1.772);
  cat.hip.rotation.x+=.319*stretch;
  cat.hip.position.y-=.018*stretch;
  cat.skull.position.y-=.046*stretch;
  cat.skull.position.z+=.036*stretch;
  cat.skull.rotation.x+=.163*stretch+.312*down;
  cat.blink.scale.y*=1.-.472*stretch;
  cat.tail.rotation.x-=.366*stretch;
  for(let i of [1,3]){
    const leg=cat.legs[i];leg.position.z+=stretch*(i===1?.089:.078);
    leg.position.z+=.015*edge;leg.rotation.x-=.167*stretch;
  }
  if(t>2.725)cat.crouch(span(t,2.725,2.985,3.008,3.161));
}
export function arrival(cam,cast,less,onDone){
  const get=id=>document.getElementById(id);
  const photo=get('first-photo'),portrait=get('tortie'),start=get('start'),slip=get('overture');
  const cat=cast.taco,eyes=cat.skull.getObjectsByProperty('name','Iris');
  const L=vec(),R=vec(),f=vec(),eye=vec(),focus=vec(),goal=vec(),heading=vec(),trail=vec();
  const qa=new T.Quaternion(),cameraEnd=new T.Quaternion();
  const endAngles=new T.Euler(0,.177,0,'YXZ');cameraEnd.setFromEuler(endAngles);
  const distance=route.getLength(),A=[tree[0]+.121,tree[1],tree[2]];
  const marker=new T.Vector2(),left=new T.Vector2(),right=new T.Vector2();
  let t=0,active=false,registered=0,beat='',height=0;
  function begin(){
    if(less||start.classList.contains('live')||!portrait.naturalWidth)return false;
    active=true;t=0;registered=0;beat='portrait';height=tree[1];
    get('skip-in').hidden=false;
    document.body.classList.add('overture');
    slip.hidden=false;slip.appendChild(photo);photo.style.opacity='1';
    return true;
  }
  function stop(){
    if(!active)return;
    active=false;photo.style.removeProperty('opacity');
    start.prepend(photo);slip.hidden=true;
    get('skip-in').hidden=true;
    document.body.classList.remove('overture','footlights');
    cat.shade.visible=true;
    cam.fov=cam.aspect<.92?79:65;cam.updateProjectionMatrix();
    onDone();
  }
  function enter(e){
    if(!active||e.target===get('skip-in')&&e.code!=='Escape')return;
    if(e.type==='keydown'&&(e.metaKey||e.ctrlKey||e.altKey||e.repeat))return;
    stop();
    // An explicitly focused control still gets its normal key activation.
    // Only bare Space / Enter and Escape dismiss the transition by themselves.
    if(e.type==='keydown'&&e.code!=='Escape'&&e.target.closest?.('.play button,button.play'))return;
    if(e.type==='keydown'&&['Space','Escape','Enter'].includes(e.code)){
      e.stopImmediatePropagation();e.preventDefault();
    }
  }
  document.addEventListener('focusin',e=>{
    if(active&&e.target.closest?.('.play button,button.play'))stop();
  });
  window.addEventListener('pointerdown',enter,true);window.addEventListener('wheel',enter,true);
  window.addEventListener('keydown',enter,true);
  get('skip-in').onclick=stop;
  function optic(a){cam.fov=a;cam.updateProjectionMatrix();cam.updateMatrixWorld()}
  function frame(dt){
    t+=dt;
    if(t>=firstLight){stop();return false}
    cast.luca.root.visible=cast.cosmo.root.visible=false;cat.root.visible=true;
    const run=step(3.724,4.261,t)*(1-step(5.989,6.597,t));
    const path=clamp((t-3.697)/2.918),u=path*path*(3-2*path);
    cat.pose(t*.929+.14,run*.876,0,0,distance*u);
    if(t<3.119){
      rise(cat,t);beat=t<.564?'portrait':t<1.38?'blink':t<2.73?'stretch':'gather';
    }else if(t<3.75){
      beat='leap';dismount(cat,t-3.119,A,tv,1.089);
    }else{
      beat=t<6.03?'walk':'handover';
      route.getPointAt(u,cat.root.position);route.getTangentAt(u,trail);
      const turn=Math.atan2(trail.x,trail.z);
      cat.root.rotation.set(0,mix(tv,turn,step(3.75,4.16,t)),0);
      cat.crouch(.246*(1-step(3.75,3.942,t)));
    }
    height=cat.root.position.y;
    // Keep a weak pin on the original eye line until the last bit of
    // photographic exposure has gone. The animation then takes over.
    const dissolve=step(.04,1.201,t),release=step(.71,2.379,t);
    photo.style.opacity=String(1-dissolve);
    if(t>1.21)slip.hidden=true;
    if(t>5.63)document.body.classList.add('footlights');
    const slim=cam.aspect<.89;
    const dolly=step(.963,3.764,t),track=step(3.12,5.749,t);
    const p=cat.root.position;
    eyes[0].getWorldPosition(L);eyes[1].getWorldPosition(R);
    eye.lerpVectors(L,R,.5);
    f.set(-1.62,.791,-1.068);
    focus.copy(eye);
    goal.set(-1.061,.822,-.321);
    f.lerp(goal,dolly);
    goal.set(-.422,.406,-.725);f.lerp(goal,track);
    goal.set(-.254,.288,-1.194);f.lerp(goal,step(5.04,firstLight,t));
    const pan=step(.79,2.467,t);
    goal.set(p.x+.112,p.y+.181,p.z);
    goal.x+=.134*step(2.115,3.487,t);
    goal.y-=.213*span(t,2.161,3.086,3.196,3.67);
    focus.lerp(goal,pan);
    cam.position.copy(f);
    cam.lookAt(focus);
    const hand=step(5.34,firstLight,t);
    qa.copy(cam.quaternion);cam.quaternion.slerpQuaternions(qa,cameraEnd,hand);
    const base=mix(slim?39:26,slim?53:34,dolly)+track*(slim?6:8);
    const wide=mix(base,slim?79:65,hand);
    if(release<1){
      const box=portrait.getBoundingClientRect();
      if(box.width>0){
        function mark(v,x,y){return rayAt(v.set(2*(box.left+x*box.width/709)/innerWidth-1,1-2*(box.top+y*box.height/1024)/innerHeight))}
        mark(left,361,429);mark(right,481,423);marker.lerpVectors(left,right,.5);
        optic(40);
        f.copy(L).project(cam);goal.copy(R).project(cam);
        const ratio=(goal.x-f.x)/(right.x-left.x);
        const fit=360/PI*Math.atan(Math.tan(20*PI/180)*ratio);
        optic(mix(clamp(fit,7,65),wide,release));
        f.copy(L).project(cam);goal.copy(R).project(cam);
        const m=cam.projectionMatrix.elements;
        m[8]+=((f.x+goal.x)*.5-marker.x)*(1-release);
        m[9]+=((f.y+goal.y)*.5-marker.y)*(1-release);
        cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
        if(t<.55){
          f.copy(L).project(cam);goal.copy(R).project(cam);
          registered=Math.max(registered,Math.abs((left.y-f.y)*innerHeight/2),Math.abs((right.y-goal.y)*innerHeight/2),Math.abs((left.x-f.x)*innerWidth/2),Math.abs((right.x-goal.x)*innerWidth/2));
        }
      }else optic(wide);
    }else optic(wide);
    return true;
  }
  return {begin,frame,stop,get active(){return active},state:()=>({active,t,beat,registered,height})};
}
