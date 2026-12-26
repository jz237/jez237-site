import {clamp} from './grain.js';

// Left and right in camera coordinates, with distance to the *source*,
// not to the screen. Dip off-axis detail without losing the mono image.
export function listener(){
 let x=0,z=0,s=0,c=1;
 function place(eye,yaw){
  x=eye.x;z=eye.z;s=Math.sin(yaw);c=Math.cos(yaw)
 }
 function hear(u,v,radius=7){
  const a=u-x,b=v-z,d=Math.hypot(a,b);
  const right=(a*c-b*s)/Math.max(1.8,d);
  const front=clamp(-(a*s+b*c)/Math.max(1.1,d),-1,1);
  return {range:d,pan:.87*right,weight:(.915+.085*front)/(1+(d/radius)**2),front}
 }
 return {place,hear}
}

const goals=new WeakMap();
export function slide(param,v,ctx,lag=.082,accuracy=.001){
 if(!param||!Number.isFinite(v))return;
 const old=goals.get(param);
 if(old!=null&&(old===v||v!==0&&Math.abs(old-v)<accuracy))return;
 goals.set(param,v);
 param.setTargetAtTime(v,ctx.currentTime,lag)
}
export function output(ctx,dest,pan=0){
 if(!ctx.createStereoPanner)return {node:dest};
 const bus=ctx.createStereoPanner();
 bus.pan.value=clamp(pan,-1,1);bus.connect(dest);
 return {node:bus,position:bus.pan}
}
