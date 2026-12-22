// Ballistic tidal experiment in the equatorial plane of the same Kerr hole.
// Natural units throughout. E = -u_t and L = u_phi are constants of motion.
import {MASS,SPIN,position,frame,metric,dot,scale,plus,velocityIn,boost,radius} from './kerr.js'
import {stepper,state,tangent} from './hamilton.js'
export const giantRadius=10*695700/(1.47662504*MASS*1e6)
export const tidalRadius=giantRadius*Math.cbrt(MASS*1e6)

export function plungeAt(r,psi,E,L,a=SPIN){
  const X=position(r,Math.PI/2,psi,a),m=metric(X,a)
  const p=E*(r*r+a*a)-a*L,q=r*r+(L-a*E)**2
  const vr=-Math.sqrt(p*p-(r*r-2*r+a*a)*q)/(r*r)
  const b=q/(p-r*r*vr)
  const uT=E+2*b/r,uPhi=(L-a*E+a*b)/(r*r)
  const u=[m.l[0]*vr-X[1]*uPhi,m.l[1]*vr+X[0]*uPhi,0,uT]
  const basis=frame(r,Math.PI/2,psi,a)
  return boost(basis,velocityIn(basis,u))
}
export function criticalL(E,a=SPIN){
  let lo=1.8112,hi=2.907
  for(let i=0;i<70;i++){
    const r=(lo+hi)*.5,w=Math.sqrt(r),d=Math.sqrt(w**3*(w**3-3*w+2*a))
    if((w**3-2*w+a)/d>E)lo=r
    else hi=r
  }
  const w=Math.sqrt(hi),d=Math.sqrt(w**3*(w**3-3*w+2*a))
  return {r:hi,L:(w**4-2*a*w+a*a)/d}
}
// The initial slice is cut at a common KS time. Map a diameter in the
// local rest frame onto it and parallel-transport the center's velocity
// over the star. The neglected terms are quadratic in R_star / R_t.
export function offsetParcel(F,offset,tilt=0){
  const {u,x,a}=F
  const e=plus(scale(F.basis[2],-Math.cos(tilt)),F.basis[0],Math.sin(tilt))
  const delta=scale(plus(e,u,-e[3]/u[3]),offset)
  const eps=.0003
  const shift=(d,h)=>metric(plus(x,d,h),a)
  const deriv=(v,d)=>scale(plus(shift(d,eps).lower(v),shift(d,-eps).lower(v),-1),.5/eps)
  const grad=[0,1,2,3].map(i=>{
    const h=[0,0,0,0];h[i]=1
    return (shift(h,eps).inner(u,delta)-shift(h,-eps).inner(u,delta))/(2*eps)
  })
  const gamma=scale(F.m.raise(plus(plus(deriv(u,delta),deriv(delta,u)),grad,-1)),.5)
  const X=plus(x,delta),v=plus(u,gamma,-1),m=metric(X,a)
  return state(X,m.lower(scale(v,1/Math.sqrt(-m.inner(v,v)))))
}
export function sampleStar(E,margin,tilt=0,psi=0){
  const {r,L}=criticalL(E)
  const C=plungeAt(tidalRadius,psi,E,L+margin)
  return {C,unstable:r,L:L+margin,parcel:q=>offsetParcel(C,q*giantRadius,tilt)}
}
