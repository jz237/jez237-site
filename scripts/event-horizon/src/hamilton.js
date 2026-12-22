// Double precision Cartesian Hamiltonian flow, parameterised by KS time.
// Works for timelike particles and photons. State = [x,y,z,px,py,pz,pt].
// pt is conserved. Dividing both Hamilton equations by dt/dlambda keeps
// backward integration regular as outgoing light asymptotes to a horizon.
import {metric,pair,radius} from './kerr.js'
export function derivative(X,a,out) {
  const x=X[0],y=X[1],z=X[2],px=X[3],py=X[4],pz=X[5],pt=X[6]
  const aa=a*a, b=x*x+y*y+z*z-aa, S=Math.sqrt(b*b+4*aa*z*z)
  const rr=.5*(b+S),r=Math.sqrt(rr), R=rr+aa, f=2*r/S
  const lx=(r*x+a*y)/R,ly=(r*y-a*x)/R,lz=z/r
  const q=lx*px+ly*py+lz*pz-pt, h=f*q, it=1/(h-pt)
  out[0]=(px-h*lx)*it
  out[1]=(py-h*ly)*it
  out[2]=(pz-h*lz)*it
  // At fixed r, d(l.p)/dx and d(f)/dz are simple. Apply the remaining
  // dependence through dr = [rx,ry,(r^2+a^2)z/r] / Sigma.
  const dl=((x-2*r*lx)*px+(y-2*r*ly)*py)/R-lz*pz/r
  const g=(dl+.5*q*(3/r-4*r/S))/S, w=h*it
  out[3]=w*((r*px-a*py)/R+g*r*x)
  out[4]=w*((a*px+r*py)/R+g*r*y)
  out[5]=w*((pz-q*aa*lz/S)/r+g*R*lz)
  out[6]=0
  return it
}
export function state(x,p){return [...x,...p]}
export function tangent(X,a){return metric(X,a).raise(X.slice(3))}
export function norm2(X,a){return pair(X.slice(3),tangent(X,a))}
export class StepLimit extends Error {}
export function stepper(a) {
  const k1=new Float64Array(7), k2=k1.slice(), k3=k1.slice(), k4=k1.slice(), tmp=k1.slice()
  return function integrate(X,dt,hmax=.04,adaptive=false) {
    const Y=X.slice()
    let left=Math.abs(dt), h=Math.sign(dt)*hmax, proper=0
    for(let count=0;left>1e-13;count++) {
      if(count>30000)throw new StepLimit('KS step budget exceeded')
      // The oblate KS radius stays real even where |x| < a. That
      // region is reachable near the inner horizon for inclined rays.
      if(adaptive)h=Math.sign(dt)*hmax*Math.max(.004,radius(Y,a))
      if(Math.abs(h)>left)h=Math.sign(dt)*left
      const s1=derivative(Y,a,k1)
      for(let i=0;i<6;i++)tmp[i]=Y[i]+h*.5*k1[i]
      tmp[6]=Y[6]
      const s2=derivative(tmp,a,k2)
      for(let i=0;i<6;i++)tmp[i]=Y[i]+h*.5*k2[i]
      const s3=derivative(tmp,a,k3)
      for(let i=0;i<6;i++)tmp[i]=Y[i]+h*k3[i]
      const s4=derivative(tmp,a,k4)
      for(let i=0;i<6;i++)Y[i]+=h/6*(k1[i]+2*k2[i]+2*k3[i]+k4[i])
      left-=Math.abs(h)
      proper+=h/6*(s1+2*s2+2*s3+s4)
    }
    return {Y,proper}
  }
}
