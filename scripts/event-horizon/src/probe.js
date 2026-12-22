// Resolve one sightline in double precision. The brightest contributor
// is not always unique, so the label identifies the first emitting layer.
import {metric,photon,pair,radius,landmarks,angle} from './kerr.js'
import {stepper,state} from './hamilton.js'
import {stellarProbe} from './stellar-probe.js'
import {skyFactor} from './dynamics.js'

export function emitterVelocity(x,a){
  const r=radius(x,a),ri=landmarks(a).isco
  const w=Math.sqrt(Math.max(r,ri)),d=Math.sqrt(w**3*(w**3-3*w+2*a))
  let t=(w**3+a)/d,phi=1/d,dr=0
  if(r<ri){
    const e=(w**3-2*w+a)/d,l=(w**4-2*a*w+a*a)/d
    const p=e*(r*r+a*a)-a*l,delta=r*r-2*r+a*a,q=(l-a*e)**2+r*r
    dr=-Math.sqrt(Math.max(0,p*p-delta*q))/(r*r)
    const b=q/(p-r*r*dr)
    t=e+2*b/r
    phi=(l-a*e+a*b)/(r*r)
  }
  // Cartesian direction of increasing r at fixed ingoing longitude.
  const u=metric(x,a).l
  return [u[0]*dr-phi*x[1],u[1]*dr+phi*x[0],0,t]
}
export function equatorialHit(F,d,maxTime=Infinity,tidal=null,disk=true){
  const a=F.a,step=stepper(a)
  let X=state(F.x,photon(F,d).p)
  const {outer,isco}=landmarks(a)
  let t=0,r=F.r
  for(let i=0;i<1400&&t<maxTime;i++){
    const h=Math.min(.012*r,maxTime-t)
    const Y=step(X,-h,h).Y
    if((X[2]>0)!==(Y[2]>0)){
      let left=0,right=h
      for(let n=0;n<25;n++){
        const mid=(left+right)*.5
        if((step(X,-mid,mid).Y[2]>0)===(X[2]>0))left=mid
        else right=mid
      }
      const Z=step(X,-right,right).Y,rs=radius(Z,a)
      if(tidal){
        const obj=stellarProbe(Z,a,F.t-t-right,tidal)
        if(obj)return {...obj,time:t+right}
      }
      if(disk&&rs>=isco*.98&&rs<29.5){
        const velocity=emitterVelocity(Z,a)
        const g=-1/pair(Z.slice(3),velocity)
        if(g>0)return {g,r:rs,time:t+right,type:'DISK'}
      }
    }
    const next=radius(Y,a)
    if(next>48&&next>r||Math.abs(next-outer)<1e-7&&Math.abs(next-r)<1e-9)break
    X=Y;r=next;t+=h
  }
  return null
}
export function measureRay(scene,d,pixel){
  let nearest=null,best=4*pixel
  for(const image of scene.lamps){
    const separation=angle(image.d,d)
    if(separation<best){nearest=image;best=separation}
  }
  if(nearest){
    return {type:'LANTERN '+(nearest.n??(nearest.previous?'· EARLY':nearest.index+1)),g:nearest.g}
  }
  const {F}=scene
  if(scene.disk||scene.tidal){
    const hit=equatorialHit(F,d,Infinity,scene.tidal,scene.disk)
    if(hit)return hit
  }
  const g=skyFactor(F,d)
  return {type:g>0?'SKY':'NO SKY RAY',g}
}
