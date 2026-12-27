import * as T from './three.module.min.js';
import {model,group,glow,shadow,vec,step,clamp,mix,PI,sin,cos} from './shapes.js';
import {vault} from './locomotion.js';
import {knocks} from './sound.js';
import {breakGlass,fallLine,tumble} from './fracture.js';
import {crystal,spill,coaster} from './water.js';
export const truthTime=7.6, humanTime=11.62;
import {mouse} from './register.js';
function tumbler(scene,anchor,coals){
  let root=group(scene),cup=group(root,0,-.076,0);
  const [x,y,z]=anchor;
  const frame={root,floor:.00135,level:.099,normal:vec(0,1,0)};
  const water=crystal(cup,frame),light=coaster(scene,anchor);
  const bits=group(scene,x+fallLine.x,frame.floor,z+fallLine.z);
  const pool=spill(bits,coals,frame);
  const pieces=breakGlass(bits);
  const glint=glow(scene,[x,y+.119,z],'#cce5fa',.169,.036);
  let touch=null,scan=0;
  const toe=vec();
  // Intersect the pad's leading envelope with the taper of the
  // tumbler. The toe locator trails the outside of the fur by 20 mm.
  function grazes(paw){
    toe.set(0,-.149,.023);paw.localToWorld(toe);
    const height=toe.y-y;
    const radius=.04+.0661*clamp(height,0,.149);
    return height>-.019&&height<.171&&Math.hypot(toe.x-x,toe.z-z)<radius+.02023;
  }
  function sweep(t,end,reach){
    const last=Math.floor((Math.min(t,end)-knocks[2])*240+1e-7);
    while(scan<=last&&!touch){
      let at=knocks[2]+scan++/240;
      if(!grazes(reach(at)))continue;
      let lo=Math.max(knocks[2],at-1/240);
      for(let j=0;j<5;j++){
        const mid=(at+lo)/2;
        if(grazes(reach(mid)))at=mid;else lo=mid;
      }
      if(grazes(reach(at)))touch={at,r:Math.hypot(toe.x-x,toe.z-z),point:toe.toArray()};
    }
  }
  return {root,bits,track:pool.stepOn,get touch(){return touch},update(t=-1,reach=null,quiet=false){
    const end=knocks[3];
    if(t<0){touch=null;scan=0;pool.clear()}
    if(reach){
      // Sound drives this replay. Sweep the real paw through any gap
      // between frames, then restore the requested display pose.
      if(!touch&&t>=knocks[2])sweep(t,end,reach);
      reach(t);
    }
    root.visible=!touch||t<end;bits.visible=!root.visible;
    let pre=0;
    if(touch)pre=tumble(root,anchor,touch.at,t,end);
    else{root.position.set(x,y+.076,z);root.quaternion.identity()}
    glint.visible=root.visible;glint.position.copy(root.position);glint.position.y+=.047;
    light(pre,t,water(Math.min(t,end),touch?.at,quiet,fallLine));
    if(!bits.visible)return;
    const dt=t-end;
    pool.advance(dt,.094+.452*(1-Math.exp(-3.1*dt)),.051+.189*(1-Math.exp(-3.62*dt)),quiet);
    pieces(quiet?Math.max(.499,dt):dt);
  }};
}
function hop(cat,t,when,from,to,angle,len,arc,quiet=false){
  let u=clamp((t-when)/len+1);
  const ready=step(when-len-.28,when-len-.026,t);
  cat.root.visible=t>when-len-.53;
  if(!cat.root.visible)return;
  cat.root.position.lerpVectors(from,to,u);cat.root.position.y+=sin(u*PI)*arc;
  cat.root.rotation.y=angle;
  cat.root.rotation.x=sin((u-.5)*PI)*.25*step(0,.19,u)*(1-step(when-.034,when+.157,t));
  cat.pose(t,step(.0,.13,u)*(1-step(.83,1,u)),.176+.175*step(when,when+.156,t));
  cat.crouch(ready*(1-step(0,.179,u))*.94);
  vault(cat,u,quiet);
  cat.shade.visible=u>.975||u<=.001;
}
export function finale(scene,props,cast){
  const thief=mouse(scene),glass=tumbler(scene,props.anchors.glass,props.anchors.coals);
  const {luca,cosmo,taco}=cast;
  const bed=vec(-2.874,1.077,2.668),start=vec(2.02,.253,1.187);
  const gaze=vec(),eye=vec();
  function reset(){thief.root.visible=false;glass.update();for(let c of Object.values(cast)){c.root.rotation.x=0;c.shade.visible=true}}
  reset();
  function reveal(camera,t,aspect,subdued){
    for(let c of Object.values(cast))c.root.visible=false;
    thief.root.visible=t>.386&&t<6.733;thief.update(t,subdued);glass.update();
    let p=thief.root.position;
    const close=step(.4,2.91,t),exit=step(4.39,6.61,t);
    eye.set(1.969+.083*close+.58*exit,.239-.12*close+.113*exit,1.062+.097*close+.104*exit);
    if(subdued)eye.set(2.14,.224,1.396);
    camera.position.copy(eye);
    gaze.copy(p);gaze.y+=.046;gaze.z+=.023;gaze.x+=.017;
    camera.lookAt(gaze);
    return {title:'What the cats knew',caption:t>1.15&&t<6.67?'One mouse. One stolen oat.':null,
      lid:1-step(0,.65,t)+step(6.073,7.41,t),fov:(subdued?42:43-13*close+12*exit)+(aspect<1?Math.min(40,15/aspect):0)};
  }
  let held=false;
  function reach(t){
    hop(taco,t,knocks[2],vec(-1.43,.849,2.652),vec(-.632,.661,1.623),-2.62,.708,.498,held);
    if(taco.root.visible){
      taco.root.rotation.y=-.069-2.551*step(6.341,6.93,t);
      taco.pose(t,step(6.202,6.301,t)*(1-step(6.82,6.947,t)),.41*step(6.89,7.361,t),.083);
      taco.crouch(.89*step(5.959,6.176,t)*(1-step(6.219,6.339,t)));
      vault(taco,(t-knocks[2])/.708+1,held);
      taco.legs[3].rotation.x-=1.087*(step(7.02,7.217,t)-step(7.291,7.632,t));
      taco.skull.rotation.y=-.147+.543*step(8.044,9.561,t);
    }
    return taco.legs[3];
  }
  function replay(camera,t,aspect,subdued,yarn){
    thief.root.visible=false;held=subdued;
    hop(luca,t,knocks[0],vec(-.438,.013,-1.167),vec(-.542,.012,.406),.255,.811,.298,subdued);
    if(t>knocks[0]){
      let z=step(2.22,3.733,t);
      luca.root.position.set(-.542+2.005*z,.014,.406+.257*z);
      luca.root.rotation.y=.255+1.562*step(2.079,2.492,t);
      luca.pose(t,sin(PI*z),.129);
    }
    hop(cosmo,t,knocks[1],vec(1.041,.766,4.753),vec(-1.428,.827,3.124),-2.174,.933,.554,subdued);
    if(t>knocks[1]){
      const u=step(4.87,6.892,t);
      cosmo.root.position.set(-1.428,.827-.016*sin(PI*step(4.51,4.856,t)),3.124);
      cosmo.root.rotation.y=-2.174-1.507*u;
      cosmo.pose(t,.05,.086+.3*step(7.093,7.872,t),.45);
    }
    glass.update(t,reach,subdued);
    if(glass.bits.visible){
      // Follow the narrow seam, not the fragments. Sniff, lift the wet
      // foot, then retreat through the bedroom door before the long blink.
      const dt=t-knocks[3],turn=step(.013,.421,dt),approach=step(.246,1.353,dt);
      const pivot=step(1.587,2.067,dt),retreat=step(1.836,3.162,dt);
      const wade=step(1.043,1.319,dt)-step(1.548,1.817,dt);
      const surprise=step(1.467,1.539,dt)-step(1.593,1.933,dt);
      const run=step(.159,.439,dt)-step(1.093,1.355,dt)+step(1.648,1.973,dt)-step(2.919,3.173,dt);
      luca.root.position.set(1.463-1.721*approach+.056*surprise-.048*retreat,.014,.663+.252*approach-1.453*retreat);
      luca.root.rotation.y=1.817+3.04*turn-1.681*pivot;
      luca.pose(t,run,.129+.29*wade-.289*surprise,.063+.24*wade,1.739*approach+1.454*retreat);
      luca.skull.rotation.y+=.361*(step(.013,.189,dt)-turn)-.091*wade;
      luca.habit({sniff:wade*.62,lift:0,gaze:0,look:0},t);
      luca.legs[0].rotation.x-=.778*surprise;
      luca.tail.rotation.z+=surprise*.41;
    }
    let lid=.975,jolt=0,caption='';
    for(let i=0;i<4;i++){
      let w=t-knocks[i];
      if(w<0)continue;
      const a=[.386,.519,.849,1][i];
      lid-=a*step(-.087,.233,w)*(i===3?1:1-step(.239,.923,w));
      jolt+=Math.exp(-7*w)*sin(w*17)*(i===3?1.85:.83);
      if(w<(i===3?1.65:.748))caption=i===3?'Glass.':'Thump.';
    }
    if(subdued)jolt=0;
    let wake=step(7.48,8.573,t);
    camera.position.copy(bed);camera.position.y+=.155*wake+.017*jolt;
    const one=step(1.34,2.08,t)-step(2.69,3.89,t),two=step(3.58,4.4,t)-step(5.31,6.471,t);
    const move=subdued?0:1;
    gaze.set(-.428-.37*wake,.579-.261*wake+.052*jolt-(one*.227-two*.185)*move,1.42-.128*wake+move*(1.547*two-.718*one));
    if(!subdued&&glass.bits.visible){
      const glance=step(8.737,9.63,t)-step(10.562,11.38,t);
      gaze.x+=.079*glance;gaze.z-=.412*glance;gaze.y-=.114*glance;
    }
    if(yarn){
      // A sleepy glance over the edge of the bed, between the first two knocks.
      const a=t-knocks[0],b=knocks[1]-t;
      const lean=subdued?+(a>.59&&b>.39):step(.38,.851,a)*step(.203,.681,b);
      camera.position.lerp(eye.set(-2.287,1.135,2.056),lean);
      gaze.lerp(eye.set(-1.915,.092,1.653),lean);
      lid-=.915*step(.62,.839,a)*step(.401,.673,b);
    }
    camera.lookAt(gaze);
    return {title:'What woke the human',caption,lid:clamp(lid+step(10.236,11.62,t)),fov:aspect<1?83:53};
  }
  return {reset,reveal,replay,thief,glass};
}
