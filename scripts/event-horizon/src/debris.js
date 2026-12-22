// A resolved Lagrangian diameter of the disrupted giant. The sampling
// clusters at the low-angular-momentum edge to follow relativistic whirls.
import {sampleStar,giantRadius,criticalL} from './tidal.js'
import {SPIN,radius,metric,plus,scale} from './kerr.js'
import {stepper,tangent,norm2} from './hamilton.js'
export const cells=256,baseTime=-60,endTime=874,deltaTime=.5
export const split=64
function massGrid(star){
  const eps=q=>{
    const p=star.parcel(q)
    return p[0]*p[4]-p[1]*p[3]-criticalL(-p[6]).L
  }
  let lo=-1,hi=1
  for(let i=0;i<44;i++){
    const mid=(lo+hi)*.5
    if(eps(mid)<0)lo=mid
    else hi=mid
  }
  const critical=(lo+hi)*.5
  const span=i=>{
    if(i<split)return critical-(1+critical)*Math.exp(-7.92*i/(split-1))
    return critical+(1-critical)*Math.exp(-8.63*(cells-i)/(cells-split))
  }
  return {span,critical}
}
export function orbits({E=.971,margin=.003,tilt=.72,accurate=false}={}){
  const star=sampleStar(E,margin,tilt)
  const {span,critical}=massGrid(star)
  const count=1+Math.round((endTime-baseTime)/deltaTime)
  const stride=cells+1
  const path=new Float32Array(count*stride*4)
  const flow=stepper(SPIN)
  let min=Infinity,max=0,error=0
  const h=accurate?.005:.011
  for(let i=0;i<=cells;i++){
    const p=star.parcel(span(i))
    let X=flow(p,baseTime,h,true).Y
    for(let k=0;k<count;k++){
      const r=radius(X,SPIN)
      if(!Number.isFinite(r))throw Error('Unresolved orbit at '+span(i))
      min=Math.min(r,min);max=Math.max(r,max)
      const v=tangent(X,SPIN)
      const j=(k*stride+i)*4
      path[j]=X[0]*r/Math.hypot(r,SPIN)
      path[j+1]=X[1]*r/Math.hypot(r,SPIN)
      // Angular coordinates in the ray map are ordinary atan2, with
      // radius r instead of sqrt(r^2+a^2). Transform velocities too.
      const vr=(X[0]*v[0]+X[1]*v[1])/(r*v[3])
      const omega=(X[0]*v[1]-X[1]*v[0])/((r*r+SPIN*SPIN)*v[3])
      path[j+2]=path[j]*vr/r-path[j+1]*omega
      path[j+3]=path[j+1]*vr/r+path[j]*omega
      if(k%40===0)error=Math.max(error,Math.abs(norm2(X,SPIN)+1))
      if(r>=1.6)X=flow(X,deltaTime,h,true).Y
    }
  }
  return {path,stride,count,min,max,error,star,span,critical}
}
// Segment intersections at the SAME KS time. Before heating a parcel,
// compare the incoming velocities in a common orthonormal frame.
export function overlaps({path,stride,count}){
  const events=[]
  const radii=new Float64Array(stride),angles=new Float64Array(stride)
  for(let k=0;k<count;k++){
    const t=baseTime+k*deltaTime
    if(t<120)continue
    const idx=i=>4*(k*stride+i)
    // Work in the (azimuth, radius) chart. The chord of a circular
    // stream would otherwise dip inside its true radius and create
    // spurious crossings at apocentre.
    for(let i=0;i<=cells;i++){
      const a=idx(i)
      radii[i]=Math.hypot(path[a],path[a+1])
      angles[i]=Math.atan2(path[a+1],path[a])
    }
    const tau=2*Math.PI
    const wrap=y=>y-tau*Math.round(y/tau)
    for(let i=split;i<cells;i++){
      const x=idx(i),ax=angles[i],ay=radii[i],bx=ax+wrap(angles[i+1]-ax),by=radii[i+1]
      const ux=bx-ax,uy=by-ay
      for(let j=i+3;j<cells;j++){
        const y=idx(j),cy=radii[j],dy=radii[j+1]
        if(Math.max(ay,by)<Math.min(cy,dy)||Math.min(ay,by)>Math.max(cy,dy))continue
        const cx=ax+wrap(angles[j]-ax),dx=cx+wrap(angles[j+1]-cx)
        if(Math.max(ax,bx)<Math.min(cx,dx)||Math.min(ax,bx)>Math.max(cx,dx)||
           Math.max(ay,by)<Math.min(cy,dy)||Math.min(ay,by)>Math.max(cy,dy))continue
        const vx=dx-cx,vy=dy-cy
        const det=uy*vx-ux*vy
        if(Math.abs(det)<1e-12)continue
        const s=((cy-ay)*vx-(cx-ax)*vy)/det
        const q=((cy-ay)*ux-(cx-ax)*uy)/det
        if(s<0||s>1||q<0||q>1)continue
        const r=ay+s*uy,psi=ax+s*ux,px=r*Math.cos(psi),py=r*Math.sin(psi),R=Math.hypot(r,SPIN)
        const m=metric([px*R/r,py*R/r,0],SPIN)
        const velocity=(l,u)=>{
          const a=path[l+2]+u*(path[l+6]-path[l+2])
          const b=path[l+3]+u*(path[l+7]-path[l+3])
          const c=(px*a+py*b)/r,d=(px*b-py*a)/(r*r)
          const V=[px*c/R-py*R*d/r,py*c/R+px*R*d/r,0,1]
          return scale(V,1/Math.sqrt(-m.inner(V,V)))
        }
        const v1=velocity(x,s),v2=velocity(y,q)
        const gamma=-m.inner(v1,v2)
        const center=scale(plus(v1,v2),1/Math.sqrt(2+2*gamma))
        const beta=Math.sqrt(Math.max(0,1-gamma**-2))
        events.push({k,t,i:i+s,j:j+q,r,x:px,y:py,beta,gamma,center})
      }
    }
  }
  return events
}
