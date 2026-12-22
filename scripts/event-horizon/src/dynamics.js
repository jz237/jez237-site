import {frame,fromEvent,boost,velocityIn,scale,plus,pair,dot,clamp,unit,landmarks,radius,angles,photon,direction,M_SEC,THETA} from './kerr.js'
import {state,tangent,stepper} from './hamilton.js'
import {shoot} from './lantern-paths.js'
// Constant-r frames. Static hovering is replaced inside the stationary
// limit by a locally nonrotating observer (a zero angular momentum observer).
export function station(F,mode='hover') {
  const {r,m,a,x}=F
  if(mode==='fall')return F
  if(r<=landmarks(a).outer+1e-5)throw Error('Hovering is impossible at or below the horizon.')
  const P=[-x[1],x[0],0,0], T=[0,0,0,1]
  const drag=-m.inner(P,T)/m.inner(P,P)
  let omega=mode==='orbit'?1/(r**1.5+a):drag
  let v=plus(T,P,omega)
  if(m.inner(v,v)>-1e-9){omega=drag;v=plus(T,P,omega)}
  const u=scale(v,1/Math.sqrt(-m.inner(v,v)))
  return {...boost(F,velocityIn(F,u)),omega}
}
export function fromState(X,t,a) {
  const r=radius(X,a),theta=Math.acos(clamp(X[2]/r,-.999999999,.999999999))
  const E={r,theta,psi:Math.atan2(X[1],X[0]),t,a}
  const base=fromEvent(E)
  const v=velocityIn(base,tangent(X,a))
  return {...boost(base,v),speed:Math.sqrt(dot(v,v))}
}
export const worldState=F=>state(F.x,F.m.lower(F.u))
export function push(F,dir,rapidity) {
  const impulse=scale(unit(dir),Math.tanh(rapidity))
  const moved=boost(F,impulse)
  const base=fromEvent(F), b=velocityIn(base,moved.u), speed=Math.sqrt(dot(b,b))
  const beta=speed>.9995?scale(b,.9995/speed):b
  return {...boost(base,beta),speed:Math.min(speed,.9995)}
}
// Convert proper-time steps to KS time using the integrated d tau/d t.
// No radius clamping is used to make a burn pass the monotonicity check.
export function coast(F,dtau,fast=false){
  const step=stepper(F.a),X=worldState(F)
  let h=dtau*F.u[3]
  const bound=fast?.027:.012
  let next=step(X,h,bound,true)
  for(let i=0;i<(fast?1:3)&&Math.abs(next.proper-dtau)>1e-11;i++){
    h+=(dtau-next.proper)*tangent(next.Y,F.a)[3]
    next=step(X,h,bound,true)
  }
  return fromState(next.Y,F.t+h,F.a)
}
export function flightStep(F,dtau,thrust=null){
  const stop=Math.max(.05,landmarks(F.a).inner)
  let remaining=dtau
  for(let k=0;k<1024&&remaining>1e-12&&F.r>stop;k++){
    const step=Math.min(remaining,.0045,F.r*.04/(Math.abs(dot(F.u,F.m.grad))+.1))
    const drift=h=>coast(thrust?push(F,thrust.dir,h*thrust.rate*.5):F,h)
    const next=drift(step)
    if(next.r<=stop){
      // Locate the stopping event on this actual drift. Do not display
      // anything to its future, even with high thrust and a slow frame.
      let lo=0,hi=step
      for(let i=0;i<34;i++){
        const h=.5*(hi+lo)
        if(drift(h).r>stop)lo=h
        else hi=h
      }
      return {F:drift(lo),elapsed:dtau-remaining+lo,ended:true}
    }
    F=thrust?push(next,thrust.dir,step*thrust.rate*.5):next
    remaining-=step
  }
  return {F,elapsed:dtau-remaining,ended:F.r<=stop}
}
// Time left assuming the engine is shut down now. Integrate the massive
// radial potential, using KS time instead close to an inner outgoing branch.
export function predict(F){
  const {inner,outer}=landmarks(F.a)
  if(F.r>outer+1e-9)return Infinity
  const stop=Math.max(.05,inner)
  let total=0
  const step=stepper(F.a)
  let X=worldState(F)
  for(let i=0;i<6000;i++){
    const r=radius(X,F.a)
    if(r<=stop+1e-6)break
    const h=Math.min(.045,.032*r)
    const {Y,proper}=step(X,h,.025,true)
    const delta=r-radius(Y,F.a)
    if(!isFinite(delta)||delta<=1e-10)break
    total+=proper*Math.min(1,(r-stop)/delta)
    X=Y
  }
  return total
}
export function changeFrameImage(old,newFrame,image){
  const k=photon(old,image.d).k,shift=-newFrame.m.inner(newFrame.u,k)
  return {...image,d:direction(newFrame,k),g:image.g*shift,beam:image.beam*shift*shift}
}
export function drop(F,n){
  const kick=boost(F,[.035*Math.cos(n*2.4),.02*Math.sin(n*2.4),.20])
  return {a:F.a,t:F.t,X:worldState(kick),n,seed:[0,0,F.t]}
}
// The same retarded-time solver used for the seven also tracks user drops.
export function observeDrop(F,source){
  if(F.t<=source.t)return null
  let seed=source.seed
  const age=F.t-source.t
  if(seed[2]<=source.t+1e-9 || seed[2]>=F.t)seed=[0,0,source.t+age*.7]
  const res=shoot(F,source,seed,{h:.026,limit:7,tol:2e-8})
  if(res && res.em>source.t){
    source.seed=res.seed
    return {...res,n:source.n}
  }
  return null
}
export function skyFactor(F,d){
  const {p,k,g}=photon(F,d)
  if(g<=0)return 0
  const {r,a,x,theta,psi,m}=F,s=Math.sin(theta),c=Math.cos(theta),R=Math.hypot(r,a)
  const E=-p[3],L=x[0]*p[1]-x[1]*p[0]
  const pt=R*c*(p[0]*Math.cos(psi)+p[1]*Math.sin(psi))-r*s*p[2]
  const K=pt*pt+(L/s-a*E*s)**2,b=a*(a*E-L),B=K-2*b*E,C=b*b-a*a*K
  const disc=9*K*K+8*C*B, rp=landmarks(a).outer
  if(disc>0&&B>0){
    const v=2*B/(3*K+Math.sqrt(disc))
    if(v*rp<1&&E*E+v*v*(-B+v*(2*K+C*v))<0)return r*v>1?g:0
  }
  return dot(m.grad,k)<0 && (r>rp||2*rp*E>a*L)?g:0
}
