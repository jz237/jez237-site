import {stepper,state,tangent} from './hamilton.js'
import {fromEvent,photon,toDir,unit,scale,dot,cross,angle,plus,DEG,angles,makeFall,frame} from './kerr.js'
export function skyAt(F,d,h=.025){
  const {p,g}=photon(F,d)
  if(g<=0)return null
  const flow=stepper(F.a)
  let X=state(F.x,p)
  // Check for asymptotic capture before marching all the way to infinity.
  X=flow(X,-Math.max(64,4*F.r),h,true).Y
  if(dot(X,X)<100)return null
  X=flow(X,-2e4,h*2,true).Y
  return {n:unit(scale(tangent(X,F.a).slice(0,3),-1)),g}
}
export const pulsar=skyAt(frame(1.6),[0,0,-1],.012).n
export const east=unit([pulsar[1],-pulsar[0],0])
export const north=cross(east,pulsar)
export const patch=(x,y,z)=>unit(plus(plus(scale(east,x),north,y),pulsar,z))
export function findStar(F,star,seed=[0,0],h=.025){
  let [x,y]=seed,eps=.00001
  const b=unit(cross(star,Math.abs(star[2])>.9?[0,1,0]:[0,0,1])), c=cross(b,star)
  for(let j=0;j<12;j++){
    const d=toDir(x,y), q=skyAt(F,d,h)
    if(!q)return null
    if(angle(q.n,star)<1e-7)return {d,g:q.g,seed:[x,y]}
    const Qx=skyAt(F,toDir(x+eps,y),h),Qy=skyAt(F,toDir(x,y+eps),h)
    if(!Qx||!Qy)return null
    const l=plus(Qx.n,q.n,-1),m=plus(Qy.n,q.n,-1)
    const det=dot(l,b)*dot(m,c)-dot(l,c)*dot(m,b)
    const dx=eps*(dot(m,c)*dot(q.n,b)-dot(m,b)*dot(q.n,c))/det
    const dy=eps*(dot(l,b)*dot(q.n,c)-dot(l,c)*dot(q.n,b))/det
    x-=dx;y-=dy
  }
  return null
}
