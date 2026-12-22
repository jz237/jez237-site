// Geometric units G = c = M = 1. Vectors use [x, y, z, t], metric +++-.
// Everything here is Cartesian, ingoing Kerr–Schild, including at either horizon.
export const PI = Math.PI, DEG = PI / 180, THETA = 80 * DEG
export const M_SEC = 366.30, MASS = 74.4, SPIN = 0.8
export const dot = (u,v) => u[0]*v[0]+u[1]*v[1]+u[2]*v[2]
export const pair = (p,u) => dot(p,u)+p[3]*u[3]
export const plus = (u,v,s=1) => u.map((x,i)=>x+s*v[i])
export const scale = (u,s) => u.map(x=>x*s)
export const unit = v => scale(v,1/Math.hypot(...v))
export const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x))
export const cross = ([x,y,z],[a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a]
export const toDir = (yaw,pitch) => [Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)]
export const angles = d => [Math.atan2(d[0],d[2]),Math.atan2(d[1],Math.hypot(d[0],d[2]))]
export const angle = (u,v) => Math.atan2(Math.hypot(...cross(u,v)),dot(u,v))
export function landmarks(a=SPIN) {
  const d = Math.sqrt(1-a*a), outer=1+d, inner=1-d
  const z1=1+Math.cbrt(1-a*a)*(Math.cbrt(1+a)+Math.cbrt(1-a))
  const z2=Math.sqrt(3*a*a+z1*z1)
  return {outer,inner,omega:a/(2*outer),kappa:d/(2*outer),
    isco:3+z2-Math.sqrt(Math.max(0,(3-z1)*(3+z1+2*z2))),
    pro:2+2*Math.cos(2*Math.acos(-a)/3), retro:2+2*Math.cos(2*Math.acos(a)/3)}
}
export function radius(x,a) {
  const b=dot(x,x)-a*a
  return Math.sqrt(.5*(b+Math.sqrt(b*b+4*a*a*x[2]*x[2])))
}
// psi is the ordinary planar atan2(y,x). At equal r it differs from the
// azimuth convention in the brief by the same constant for every lamp.
export function position(r,theta,psi,a) {
  const b=Math.hypot(r,a)*Math.sin(theta)
  return [b*Math.cos(psi),b*Math.sin(psi),r*Math.cos(theta)]
}
export function metric(x,a) {
  const r=radius(x,a), R=r*r+a*a, S=r*r+(a*x[2]/r)**2
  const l=[(r*x[0]+a*x[1])/R,(r*x[1]-a*x[0])/R,x[2]/r], f=2*r/S
  const grad=[r*x[0]/S,r*x[1]/S,R*x[2]/(r*S)]
  function lower(v) {
    const h=f*(v[3]+dot(l,v))
    return [v[0]+h*l[0],v[1]+h*l[1],v[2]+h*l[2],h-v[3]]
  }
  function raise(p) {
    const h=f*(dot(l,p)-p[3])
    return [p[0]-h*l[0],p[1]-h*l[1],p[2]-h*l[2],h-p[3]]
  }
  const inner=(v,w)=>pair(lower(v),w)
  return {r,R,S,l,f,grad,lower,raise,inner}
}
export function frame(r,theta=THETA,psi=0,a=SPIN) {
  const x=position(r,theta,psi,a), m=metric(x,a)
  const ur=-2*r/(2*r+Math.sqrt(2*r*m.R))
  const u=m.raise([...scale(m.grad,ur),-1])
  const space=[]
  for(let v of [[...scale(x,-1),0],[0,0,1,0],[-x[1],x[0],0,0]]) {
    v=plus(v,u,m.inner(u,v))
    for(const e of space) v=plus(v,e,-m.inner(e,v))
    space.push(scale(v,1/Math.sqrt(m.inner(v,v))))
  }
  const [inward,up,right]=space
  return {x,r,theta,psi,a,m,u,basis:[right,up,inward]}
}
export function local(F,v) {
  return v.reduce((sum,k,i)=>plus(sum,F.basis[i],k),[0,0,0,0])
}
export function boost(F,beta) {
  const b2=dot(beta,beta)
  if(b2<1e-21)return F
  if(b2>=1)throw new RangeError('A local boost must be subluminal')
  const gamma=1/Math.sqrt(1-b2), v=local(F,beta)
  const u=scale(plus(F.u,v),gamma)
  const basis=F.basis.map((e,i)=>plus(plus(e,F.u,gamma*beta[i]),v,gamma*gamma/(gamma+1)*beta[i]))
  return {...F,u,basis}
}
export function velocityIn(F,u) {
  const dt=-F.m.inner(u,F.u)
  return F.basis.map(e=>F.m.inner(u,e)/dt)
}
export function photon(F,d) {
  const k=plus(F.u,local(F,d),-1)
  const p=F.m.lower(k)
  return {k,p,g:-1/p[3]}
}
export function direction(F,k) {
  const freq=-F.m.inner(F.u,k)
  return F.basis.map(e=>-F.m.inner(e,k)/freq)
}
export function horizonDir(a=SPIN,theta=THETA) {
  const {outer,omega}=landmarks(a), F=frame(outer,theta,0,a)
  return direction(F,[0,F.x[0]*omega,0,1])
}
// Smooth integrals of d(tau,t_KS,psi)/dr, positive tau = later. Compact
// lookup table with local Simpson corrections for arbitrary radii and masses.
function rate(r,a,c2) {
  const R=r*r+a*a, w=Math.sqrt(2*r*R), h=(r*r+a*a*c2)/w, b=2*r/(2*r+w)
  return [-h,-h-b,-a*b/R]
}
export function makeFall(a=SPIN,theta=THETA,max=64) {
  const marks=landmarks(a), {outer,inner}=marks, c2=Math.cos(theta)**2
  const floor=Math.max(1e-6,inner), n=4096, rows=[]
  const lr=Math.log(max/floor)/n
  function shift(row,r) {
    const s=(r-row.r)/6, l=rate(row.r,a,c2), m=rate((r+row.r)/2,a,c2), h=rate(r,a,c2)
    const d=i=>s*(l[i]+4*m[i]+h[i])
    return {r,tau:row.tau+d(0),t:row.t+d(1),psi:row.psi+d(2)}
  }
  rows.push({r:floor,tau:0,t:0,psi:0})
  for(let i=1;i<=n;i++)rows.push(shift(rows[i-1],floor*Math.exp(lr*i)))
  const raw=r=>shift(rows[clamp(Math.floor(Math.log(r/floor)/lr),0,n)],r)
  const zero=raw(outer)
  function atRadius(r) {
    const row=raw(clamp(r,floor,max))
    return {...row,theta,a,tau:row.tau-zero.tau,t:row.t-zero.t,psi:row.psi-zero.psi}
  }
  function atTime(tau) {
    const at=tau+zero.tau
    if(at>=0)return atRadius(floor)
    if(at<=rows[n].tau)return atRadius(max)
    let l=0,h=n
    while(l<h-1) {
      const i=(l+h)>>1
      if(rows[i].tau>at)l=i
      else h=i
    }
    const base=rows[l]
    let r=base.r+(rows[h].r-base.r)*(at-base.tau)/(rows[h].tau-base.tau)
    for(let i=0;i<2;i++)r+=(at-shift(base,r).tau)/rate(r,a,c2)[0]
    return atRadius(r)
  }
  return {atRadius,atTime,marks,theta,a,duration:-zero.tau}
}
export const fromEvent = E=>({...frame(E.r,E.theta,E.psi,E.a),t:E.t,tau:E.tau})
