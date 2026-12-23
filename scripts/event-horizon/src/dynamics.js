import {frame,fromEvent,boost,velocityIn,scale,plus,pair,dot,clamp,unit,landmarks,radius,angles,photon,direction,toDir,M_SEC,THETA} from './kerr.js'
import {state,tangent,stepper,StepLimit} from './hamilton.js'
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
  // Bound each impulse as well as the drift. Slow frames and accelerated
  // playback should give the same result when the engine is near its cap.
  const impulse=thrust?.rate>0?.006/thrust.rate:.0045
  for(let k=0;k<4096&&remaining>1e-12&&F.r>stop;k++){
    const step=Math.min(remaining,.0045,impulse,F.r*.04/(Math.abs(dot(F.u,F.m.grad))+.1))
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
      const last=drift(lo)
      return {F:thrust?push(last,thrust.dir,lo*thrust.rate*.5):last,elapsed:dtau-remaining+lo,ended:true}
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
    if(radius(Y,F.a)<=stop){
      let lo=0,hi=h
      for(let n=0;n<18;n++){
        const mid=(lo+hi)/2
        if(radius(step(X,mid,.016,true).Y,F.a)>stop)lo=mid
        else hi=mid
      }
      return total+step(X,lo,.016,true).proper
    }
    total+=proper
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
// Live solves are continued in a rain tetrad for a piloted observer.
// Large changes of velocity then affect only the transformation back to
// the moving eye. The horizon-penetrating coordinates never change.
function halfFrame(A,B){
  // Used as a continuation parameter only. Both intermediate and final
  // images still come from full null boundary-value solves.
  const d=B.psi-A.psi
  const psi=A.psi+.5*Math.atan2(Math.sin(d),Math.cos(d))
  const t=.5*(A.t+B.t)
  if(B.omega==null&&A.omega==null){
    const x=scale(plus(A.x,B.x),.5)
    const r=radius(x,B.a)
    if(r>Math.max(.05,landmarks(B.a).inner)){
      return fromEvent({r,theta:Math.acos(clamp(x[2]/r,-.999999999,.999999999)),psi:Math.atan2(x[1],x[0]),a:B.a,t})
    }
  }
  const O=fromEvent({r:.5*(A.r+B.r),theta:.5*(A.theta+B.theta),psi,a:B.a,t})
  if(B.omega!=null&&A.omega!=null){
    const w=B.omega,orbit=Math.abs(1/(B.r**1.5+B.a)-w)<1e-9
    return station(O,orbit?'orbit':'hover')
  }
  return O
}
function extrapolate(first,last,dt){
  const k=clamp(dt/(last.t-first.t),0,1.14)
  return last.seed.map((v,i)=>v+k*(v-first.seed[i]))
}
function continueRoot(F,source,seed,options,budget){
  const last=source.lastRoot,old=source.prevRoot
  if(last?.t===F.t)return last.image
  const dt=last?F.t-last.t:0
  const prior=old&&dt>0&&last.t>old.t&&dt<4?extrapolate(old,last,dt):seed
  let image=shoot(F,source,prior,options)
  if(!image&&prior!==seed)image=shoot(F,source,seed,options)
  if(!image&&last&&dt>0){
    // Near the rotation axis even a short flight can swing the local
    // meridian by half a turn. Project the previous Cartesian tangent
    // onto the new spatial axes to seed that continuation.
    const [az,el,em]=last.seed
    const k=photon(last.F,toDir(az,el)).k
    const d=F.basis.map(e=>-F.m.inner(k,e))
    image=shoot(F,source,[...angles(d),em],options)
  }
  if(!image&&budget&&dt>.0001&&dt<=4&&last){
    const mid=continueRoot(halfFrame(last.F,F),source,last.seed,options,budget-1)
    if(mid)image=continueRoot(F,source,mid.seed,options,budget-1)
    return image
  }
  if(image){
    source.prevRoot=last
    source.lastRoot={F,t:F.t,seed:image.seed,image}
  }
  return image
}
export function liveRoot(F,source,seed,options,eye=F){
  if(source.exhausted)return null
  try{
    const weak=source.lastRoot?.image
    const budget=weak&&weak.g<.001&&F.r>landmarks(F.a).outer?0:3
    const image=continueRoot(F,source,seed,options,budget)
    // A captured source seen from outside asymptotes to the horizon.
    // Retire its outgoing tail only after both a large redshift in
    // the solve frame and a temperature below the 400 K spectral floor
    // for the hottest component in the pilot's actual frame.
    const outer=landmarks(F.a).outer
    if(image&&F.r>outer&&image.g<.00015&&Math.abs(image.r-outer)<.0018&&
       changeFrameImage(F,eye,image).g*33900<400){
      source.exhausted=true
      return null
    }
    return image
  }catch(error){
    if(error instanceof StepLimit)return null
    throw error
  }
}
// Use the tangent line of the source to seed the initial light cone of
// a fresh drop. This remains well-conditioned even in a fast ship.
function nearby(F,source){
  const step=stepper(F.a)
  const now=step(source.X,F.t-source.t,.016,true).Y
  const delta=[...plus(now.slice(0,3),F.x,-1),0]
  const u=tangent(now,F.a),b=F.m.inner(u,delta)
  const dt=b-Math.sqrt(Math.max(0,b*b+F.m.inner(delta,delta)))
  const d=direction(F,scale(plus(delta,u,dt),-1))
  return [...angles(d),F.t+dt*u[3]]
}
export function observeDrop(F,source){
  if(F.t<=source.t||source.exhausted)return null
  const O=fromEvent(F)
  let seed=source.seed
  const age=F.t-source.t
  const h={h:.026,limit:10,tol:2e-8}
  if(seed[2]<=source.t+1e-9||seed[2]>=F.t)seed=age<.22?nearby(O,source):[0,0,source.t+age*.7]
  if(!source.lastRoot&&age>=.22&&F.omega!=null){
    const direct=shoot(F,source,[0,0,source.t+age*.7],h)
    if(direct&&direct.em>source.t){
      const img=changeFrameImage(F,O,direct)
      seed=[...angles(img.d),img.em]
    }
  }
  let res=liveRoot(O,source,seed,h,F)
  if(!res&&age<.22)res=liveRoot(O,source,nearby(O,source),h,F)
  if(res&&res.em>source.t){
    source.seed=res.seed
    return {...changeFrameImage(O,F,res),n:source.n}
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
