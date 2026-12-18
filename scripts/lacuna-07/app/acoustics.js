// Fixed acoustic sources in station metres. A sound starting behind the listener
// stays where it began if they turn. Stereo fallback for old AudioContext APIs.
import {V,clamp,cos,sin} from './core.js'
export class Perspective{
 constructor(ctx){
  this.ctx=ctx;this.eye=V(0,0,2.7);this.forward=V(0,0,-1);this.right=V(1,0,0);this.up=V(0,1,0)
  this.hrtf=!!(ctx.listener.forwardX&&ctx.createPanner)
  this.acquired=false
 }
 follow(camera){
  if(!camera)return
  this.eye.copy(camera.position);camera.getWorldDirection(this.forward)
  this.right.setFromMatrixColumn(camera.matrixWorld,0)
  this.up.setFromMatrixColumn(camera.matrixWorld,1)
  if(!this.hrtf)return
  const now=this.ctx.currentTime,l=this.ctx.listener
  for(let [label,value] of [['position',this.eye],['forward',this.forward],['up',this.up]]){
   for(let k=0;k<3;k++){
    let axis=l[label+'XYZ'[k]],n=value.getComponent(k)
    if(this.acquired)axis.setTargetAtTime(n,now,.012)
    else axis.setValueAtTime(n,now)
   }
  }
  this.acquired=true
 }
 source(name,route,x,behind,frame,kind){
  if(behind)return this.eye.clone().addScaledVector(this.forward,-.68).addScaledVector(this.right,x*.39).addScaledVector(this.up,-.032)
  if(kind==='knock'||kind==='again')return V(.041+x,-.071,5.13)
  if(kind==='annex')return V(1.82*x,-.09+.66*sin(frame*.13),5.52+.42*cos(frame*.13))
  if(kind==='young')return V(x,.053+.112*sin(frame*.32),frame>700&&frame<717?.828:.429)
  if(kind==='pipe')return V(-2.7,1.41,-1.99)
  if(name==='wipe')return V(.018,.042,1.018)
  if(route==='wet')return V(x*.55+.187,.122,.356)
  if(name.startsWith('tap'))return V(x*1.61,.054,.928)
  if(frame>554&&frame<557)return V(.02,-1.436,2.21)
  if(frame>=520&&route==='room')return V(4.566*sin(frame*.258),.18,4.566*cos(frame*.258))
  return V(.92*x,.903,.241)
 }
 pan(x,where){
  const c=this.ctx
  if(!where||!this.hrtf){
   let p=c.createStereoPanner();p.pan.value=clamp(x,-.88,.88);return p
  }
  const p=c.createPanner();p.panningModel='HRTF';p.distanceModel='inverse'
  p.rolloffFactor=.241;p.maxDistance=12;p.refDistance=1.58
  p.positionX.value=where.x;p.positionY.value=where.y;p.positionZ.value=where.z
  return p
 }
}
