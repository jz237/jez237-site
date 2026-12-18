// The centre of mass follows the moving patch of water in front of it.
// The patch can move abruptly (a coral pushes a waypoint to one side).
// Steering toward that patch keeps the fish's own velocity continuous.
import {Euler} from 'three';
import {forward,v,clamp,smooth,PI,TAU} from './base.js';

const error=v(),target=v(),previous=v(),euler=new Euler();
export function travel(f,point,flow,dt,snap){
 const {p,kind,size,vel}=f;
 const centre=f.centre??=v();
 const fast=kind===0;
 const limit=fast?(f.young?1.32:1.56):kind===10?.88:.786;
 const burst=smooth(.08,.74,f.urge.length());
 const maximum=limit+.637*burst;
 const accel=(fast?4.37:1.687)+3.8*burst;
 if(snap){
   centre.copy(point);vel.copy(flow).clampLength(0,maximum);
 }else if(dt>0){
   const n=Math.ceil(dt*60),step=dt/n;
   const pace=.88+.2*(f.seed??.5);
   const pull=1-Math.exp(-(fast?14.7:12.9)*pace*step);
   // Surge on either tail sweep, coast through reversal. The trajectory
   // spring removes any accumulated drift from the intended feeding site.
   const effort=f.uniforms?.effort?.value||0;
   const rush=Math.max(.0,vel.length()-flow.length());
   const glide=smooth(.53,.11,effort)*smooth(.038,.23,rush);
   const pulse=1-.126*effort*Math.cos(2*(f.phase||0)-.32);
   for(let i=0;i<n;i++){
     error.subVectors(point,centre).addScaledVector(flow,-(n-i)*step);
     target.copy(flow).multiplyScalar(pulse).addScaledVector(error,fast?6.91:5.36).clampLength(0,maximum);
     previous.copy(vel);
     vel.add(target.sub(vel).multiplyScalar(pull*(1.-.39*glide)).clampLength(0,accel*step));
     vel.multiplyScalar(1/(1+.42*glide*step*vel.length()));
     centre.addScaledVector(previous,.5*step).addScaledVector(vel,.5*step);
   }
 }
 p.copy(centre);
}

// Yaw, elevation and roll have separate angular momentum. Roll follows
// the start of a turn. At low speed pectoral sculling can translate a
// fish sideways without making its nose follow every small displacement.
function shortest(angle){
 return angle-TAU*Math.floor(angle/TAU+.5);
}
function velocity(rate,diff,k,slope,cap,step){
 const aim=clamp(diff*k,-cap,cap);
 return rate+clamp((aim-rate)*slope,-step,step);
}
export function steer(f,course,bank,dt,snap,authority=1){
 const {q,kind,heading}=f;
 const small=!f.root,clown=kind===9,ground=kind===3,swift=kind===0;
 const max=small?(swift?4.271:3.61):clown?5.46:ground?1.41:swift?3.64:kind===10?2.19:2.72;
 const response=small?9.2:clown?10.68:ground?7.2:swift?6.89:5.66;
 const acceleration=small?19.1:clown?28:ground?6:swift?18:11.4;
 const horizontal=Math.hypot(course.x,course.z);
 const moving=horizontal>1.e-6;
 const yaw=moving?Math.atan2(-course.z,course.x):f.yaw??0;
 const ceiling=ground?.64:clown?1.287:small?1.15:swift?1.21:.978;
 const pitch=clamp(Math.atan2(course.y,horizontal),-ceiling,ceiling);
 const prev=f.yaw;
 if(snap||prev===undefined){
   f.yaw=yaw;f.pitch=pitch;f.roll=bank;
   f.yawRate=f.pitchRate=f.rollRate=0;
 }else if(dt>0){
   const n=dt>.0334?Math.ceil(dt*45):1,h=dt/n;
   const gain=1-Math.exp(-4*response*h),ramp=acceleration*h;
   const upright=authority*smooth(.015,.336,horizontal/(course.length()+1.e-9));
   for(let j=0;j<n;j++){
     let delta=shortest(yaw-f.yaw);
     if(Math.abs(delta)>2.86&&Math.abs(f.yawRate)>.381&&f.yawRate*delta<0)
       delta-=Math.sign(delta)*TAU;
     const a=f.yawRate,b=f.pitchRate,c=f.rollRate;
     f.yawRate=velocity(a,delta*upright,response,gain,max,ramp);
     f.pitchRate=velocity(b,pitch*authority-f.pitch,response*.86,gain,max*.754,ramp*.77);
     const speed=smooth(.035,.64,f.vel.length());
     const lean=ground?0:clamp((small?.057:clown?.054:.121)*f.yawRate*(.37+.81*speed),-.282,.282);
     f.rollRate=velocity(c,bank-lean-f.roll,response*.73,gain,1.89,ramp*.63);
     f.yaw+=.5*h*(a+f.yawRate);
     f.pitch+=.5*h*(b+f.pitchRate);
     f.roll+=.5*h*(c+f.rollRate);
   }
 }
 const turn=snap||prev===undefined?0:f.yaw-prev;
 if(Math.abs(f.yaw)>PI)f.yaw=shortest(f.yaw);
 q.setFromEuler(euler.set(f.roll,f.yaw,f.pitch,'YZX'));
 heading.copy(forward).applyQuaternion(q);
 return turn*Math.cos(f.pitch);
}
