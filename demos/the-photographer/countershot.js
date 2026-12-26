import {$,smooth,clamp} from './grain.js';
import {steps} from './delivery.js';

// Another view of the same exposure, not a video or a recorded playthrough.
// Camera cuts are tied to the landing of a shoe, not a nominal frame count.
export function coverage(camera,c,clock,reduce,box){
 const {foot:n,x,z,at}=c,portrait=camera.aspect<.99;
 const steady=reduce?0:1;
 const track=smooth(5.49,23.26,n);
 function lens(px,py,pz,tx,ty,tz,span,width){
  const range=Math.hypot(tx-px,ty-py,tz-pz);
  camera.position.set(px,py,pz);camera.lookAt(tx,ty,tz);
  return clamp(114.59156*Math.atan(Math.max(span,width/camera.aspect)/2/range),12,85)
 }
 // The unfinished sentence still belongs to the lens cap. Meet the
 // courier first. Only then open the parcel shot, in the quiet.
 if(clock<0){
  return lens(x+1.68,1.568,z+.554,x+.055,1.549,z,.949,.728)
 }
 if(clock<4.344){
  const q=reduce?(clock>1.91?1:0):smooth(1.466,2.486,clock);
  // The top of the package rises a little with his breath. Read its
  // last transform, the one that was actually on screen a moment ago.
  const y=clock>.18&&box?box.position.y+.074:1.307;
  const sway=clock>.18&&box?box.position.z-z:0;
  const slide=steady*smooth(0,1.796,clock);
  return lens(x+.834+.038*slide-.241*q,1.912-.061*q,
   z+.066-.156*q,x+.39-.039*q,1.304*(1-q)+q*y,z+q*(-.104+sway),
   .345-.201*q,.456-.298*q)
 }
 if(n<5.12){
  const tilt=smooth(1.84,4.87,n);
  return lens(-3.794,1.488,z+.927,x+.183,1.328-.144*tilt,z,1.375,.926)
 }
 if(n<23.46){
  // Across the rails, with the first motorman visible behind him.
  const arch=Math.sin(track*3.141593);
  const mx=steady*(1.03-2.29*track);
  const fx=reduce&&!portrait?0:x+.29-.184*track;
  return lens(mx,.892+.371*steady*arch,z+6.83-.61*steady*arch,fx,.887,z,
   3.091-.309*arch*steady,reduce&&!portrait?11.98:1.562)
 }
 if(n<28.24){
  const j=smooth(23.5,28.89,n);
  return lens(4.013+steady*.84*j,1.54,z+1.863,6.66+j*1.536,1.078,z,2.42,2.75)
 }
 const k=steady*smooth(0,4.17,at),v=steady*Math.sin(smooth(.04,3.61,at)*Math.PI);
 return lens(8.73-.25*k,1.661-.065*k,z+1.904-.118*k,
  8.551,1.462+.064*k-.032*v,z,1.354-.146*k,1.52)
}

export function countershot(world,state,controls,change,finish,reduce,sound){
 const {traffic,camera}=world,c=traffic.courier;
 const veil=$('#veil'),back=$('#leave');
 let from=null,entered=false,out=null,readAt=null;
 function start(){
  if(state.paused||state.contextLost||!state.found.has(0)||from)return;
  controls.clear();
  // Only the lens-cap line belongs to this sequence. A different clue
  // can still be speaking when the film is started from the album.
  if(sound?.active&&sound.active.key!=='c1')sound.hush();
  from={position:camera.position.clone(),angle:camera.quaternion.clone(),
   subject:state.subject,zoom:state.zoom};
  entered=false;out=null;readAt=null;
  change('reel');
  veil.style.backgroundColor='#201713';back.hidden=false;back.focus({preventScroll:true})
 }
 function leave(){
  if(!from||out!==null||state.paused||state.contextLost)return;
  out=state.clock
 }
 function frame(t){
  if(out!==null){
   const q=smooth(out,out+.185,t);
   veil.style.opacity=q;
   if(q<1)return;
   const bypass=Math.hypot(state.feet.x-c.x,state.feet.z-c.z)>.94;
   traffic.reel(false,c.at>2.59&&bypass);
   camera.position.copy(from.position);camera.quaternion.copy(from.angle);
   state.zoom=from.zoom;state.subject=from.subject;
   from=null;back.hidden=true;
   finish();veil.style.opacity=0;
   return
  }
  if(t<.23){veil.style.opacity=smooth(.01,.23,t);return}
  if(!entered){
   state.subject=null;traffic.reel(true);entered=true
  }
  if(readAt===null){
   const rec=sound?.active;
   if(rec?.key!=='c1'||rec.t>=rec.duration||t>7.6||
    t<.35&&rec.duration-rec.t<.48)readAt=t;
  }
  const time=readAt===null?-1:t-readAt;
  if(time>=4.384)c.started=true;
  state.zoom=world.baseFov()-coverage(camera,c,time,reduce,world.exchange.parcel.root);
  veil.style.opacity=1-smooth(.23,.49,t);
  if(c.foot===steps&&c.at>4.648)leave()
 }
 back.onclick=leave;
 return {start,frame,leave}
}
