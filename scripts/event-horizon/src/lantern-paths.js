import {SPIN,THETA,M_SEC,frame,boost,horizonDir,angles,toDir,angle,landmarks,fromEvent,makeFall,photon,pair,plus,scale,cross,dot,clamp,radius,DEG,metric} from './kerr.js'
import {stepper,state,tangent,norm2} from './hamilton.js'
export const drops=[
  [1.0,0,.35],[1.7,.30,.15],[2.4,.30,-.20],[3.1,0,-.40],
  [3.8,-.30,-.25],[4.5,-.33,.10],[5.2,.12,-.05]
]
export function lamp(a,n,offset=0) {
  const {omega,outer}=landmarks(a)
  const [D,up,right]=drops[n]
  const F=boost(frame(outer,THETA,-omega*D+offset,a),[right,up,0])
  const X=state(F.x,F.m.lower(F.u))
  const S={X,t:-D,a}
  // Very high spins give some of the test particles an apocentre
  // inside the lab's look-back interval. Start such emitters at rest
  // radially there, excluding the time-reversed white-hole branch.
  if(-X[6]<.97){
    const step=stepper(a)
    let Y=X,prev=outer
    for(let k=0;k<365;k++){
      const next=step(Y,-1,.019,true).Y
      const r=radius(next,a)
      if(r<=prev){
        let lo=-k-1,hi=-k+1
        for(let j=0;j<25;j++){
          const t=(lo+hi)*.5,P=step(X,t,.012,true).Y
          if(dot(metric(P,a).grad,tangent(P,a))>0)lo=t
          else hi=t
        }
        S.launch=S.t+(lo+hi)*.5
        break
      }
      prev=r;Y=next
    }
  }
  return S
}
function linear(u,v,w,b){
  const det=dot(u,cross(v,w))
  return [dot(b,cross(v,w))/det,dot(u,cross(b,w))/det,dot(u,cross(v,b))/det]
}
// Solve the past light cone vs. the emitter worldline. Unknowns are local
// longitude and latitude of the image and *coordinate time of emission*.
// No constraint is applied to the resulting image position or its colour.
export function shoot(F,source,seed,opts={}) {
  const {h=.024,tol=1e-8,limit=12,adaptive=true}=opts
  const {a,t}=F, flow=stepper(a)
  let [yaw,pitch,em]=seed, misses=0
  const emit=T=>flow(source.X,T-source.t,h,adaptive)
  const ray=(az,el,T)=>flow(state(F.x,photon(F,toDir(az,el)).p),T-t,h,adaptive).Y
  let best=Infinity
  for(let i=0;i<=limit;i++){
    const {Y:Q,proper}=emit(em), P=ray(yaw,pitch,em)
    const b=plus(Q.slice(0,3),P,-1), error=Math.hypot(...b)
    if(error<tol && em<t) {
      const u=tangent(Q,a), g=-1/pair(P.slice(3),u)
      if(!(g>0))return null
      // Angular diameter distance from two Jacobi fields spanning the
      // beam at emission. A fixed-KS-time cut differs from an emitter-
      // orthogonal cut by null multiples of k, leaving its area invariant.
      const m=metric(Q,a), e=opts.beamStep||1e-6
      const axis=(i,j)=>[...scale(plus(ray(yaw+i,pitch+j,em).slice(0,3),
        ray(yaw-i,pitch-j,em),-1),.5/e),0]
      const A=axis(e,0),B=axis(0,e)
      const area=Math.sqrt(Math.max(0,m.inner(A,A)*m.inner(B,B)-m.inner(A,B)**2))
      const beam=Math.max(1e-12,area/Math.max(1e-8,Math.abs(Math.cos(pitch))))
      return {d:toDir(yaw,pitch),g,beam,seed:[yaw,pitch,em],em,proper,r:radius(Q,a),error,
        nullError:Math.abs(norm2(P,a)),massError:Math.abs(1+norm2(Q,a)),iterations:i}
    }
    if(!isFinite(error)||error>best*20||em>=t)return null
    if(error>best*1.02 && ++misses>2)return null
    best=Math.min(best,error)
    const eps=2e-6
    const x=scale(plus(ray(yaw+eps,pitch,em),P,-1),1/eps)
    const y=scale(plus(ray(yaw,pitch+eps,em),P,-1),1/eps)
    const V=tangent(P,a), W=tangent(Q,a)
    const z=plus(scale(V,1/V[3]),W,-1/W[3])
    const [dx,dy,dt]=linear(x,y,z,b)
    const f=1/Math.max(1,Math.abs(dx)/.28,Math.abs(dy)/.28,Math.abs(dt)/Math.max(.15,(t-em)*.55))
    yaw+=dx*f
    pitch+=dy*f
    em+=dt*f
  }
  return null
}
export const spread=points=>Math.max(...points.flatMap(A=>points.map(B=>angle(A.d,B.d))))/DEG
export function crossingSeeds(a=SPIN){
  const dir=angles(horizonDir(a))
  return drops.map(([D])=>[...dir,-D])
}
export function track(times,options={}) {
  const {a=SPIN,offset=0,index=0}=options
  const fall=makeFall(a), sources=drops.map((_,i)=>lamp(a,i,i===index?offset:0))
  const seeds=crossingSeeds(a), output=[]
  let prev=null
  for(const tau of times) {
    const F=fromEvent(fall.atTime(tau)), pt=[]
    const step=F.r<.38?{...options,h:Math.min(options.h??.024,.10*F.r+.009),limit:20}:options
    for(let n=0;n<7;n++) {
      let seed=seeds[n]
      if(prev && output.length>=2){
        const last=output.at(-2)
        const ratio=(tau-prev.tau)/(prev.tau-last.tau)
        seed=plus(seed,plus(seed,last.pt[n].seed,-1),ratio)
      }
      const source=sources[n]
      if(prev&&prev.pt[n].g===0&&tau<prev.tau){
        pt.push(prev.pt[n])
        continue
      }
      const res=shoot(F,source,seed,step) || shoot(F,source,seeds[n],step)
      if(!res)throw new Error('No retarded root for lantern '+(n+1)+' at tau = '+tau*M_SEC+' s, r = '+F.r+' from '+seed)
      if(res.em<source.launch)res.g=0
      seeds[n]=res.seed
      pt.push(res)
    }
    output.push(prev={tau,pt,r:F.r})
  }
  return output
}
