// CPU counterpart of the stellar photosphere and stream. Evaluate
// the photon covector at the independent double-precision equatorial
// intersection and contract it with the local parcel's four-velocity.
import {metric,pair,scale,plus,clamp} from './kerr.js'
const R=.06332553084439704
export function stellarProbe(Z,a,ks,{atlas,width}){
  const m=metric(Z,a),r=m.r
  if(ks< -60||ks>=874||r<=1.6||r>33)return
  const M=Math.hypot(r,a),x=Z[0]*r/M,y=Z[1]*r/M
  const row=Math.floor((ks+60)*2),f=(ks+60)*2-row
  const q=i=>atlas[4*(width*1869+i)]
  function get(i){
    const m=4*(row*width+i),n=m+4*width
    const p=j=>{
      const l=atlas[m+j],h=atlas[n+j]
      return l+f*((h-l)*f*(3-2*f)+.5*(1-f)*((1-f)*atlas[m+j+2]-f*atlas[n+j+2]))
    }
    return [p(0),p(1),atlas[m+2]*(1-f)+atlas[n+2]*f,atlas[m+3]*(1-f)+atlas[n+3]*f]
  }
  const k=Z.slice(3)
  // The normalised radius used in the ray map differs from the
  // actual cylindrical radius. Restore the coordinate Jacobian.
  function cart(dx,dy){
    const vr=(x*dx+y*dy)/r,omega=(x*dy-y*dx)/(r*r)
    return [x*vr/M-Z[1]*omega,y*vr/M+Z[0]*omega,0,0]
  }
  function test(p,size,type){
    const v=cart(p[2],p[3]);v[3]=1
    const u=scale(v,1/Math.sqrt(-m.inner(v,v)))
    const g=-1/pair(k,u)
    if(!(g>0))return
    const d=cart(x-p[0],y-p[1])
    const ud=m.inner(u,d)
    const projected=m.inner(d,d)+ud*ud-(g*pair(k,d)-ud)**2
    if(projected<=size*size)return {g,type,r,projected:projected/(size*size)}
  }
  if(ks<118){
    const p=get(257),l=get(0),h=get(256)
    const dx=(h[0]-l[0])*.5,dy=(h[1]-l[1])*.5
    const len2=dx*dx+dy*dy
    const stretch=Math.max(1,Math.sqrt(len2)/R)
    const f=(1-(.51+.49/Math.sqrt(stretch))**2/(stretch*stretch))
    const z=((x-p[0])*dx+(y-p[1])*dy)/len2*f
    return test([p[0]+z*dx,p[1]+z*dy,p[2],p[3]],R*(.51+.49/Math.sqrt(stretch))*Math.sqrt(Math.max(0,1-z*z)), 'GIANT')
  }
  const heat=i=>{
    const j=(row*width+258)*4+i
    return atlas[j]*(1-f)+atlas[j+width*4]*f
  }
  let best
  function testSegment(i,wind=false){
    if(i===63&&row>433||wind&&ks<q(i))return
    const l=get(i),h=get(i+1)
    const a=Math.hypot(l[0],l[1]),b=Math.hypot(h[0],h[1])
    if(Math.min(a,b)>r+2||Math.max(a,b)<r-2||a<=1.6&&b<=1.6)return
    const delta=plus(h,l,-1),l2=delta[0]**2+delta[1]**2
    const t=clamp(((x-l[0])*delta[0]+(y-l[1])*delta[1])/Math.max(1e-18,l2),0,1)
    const p=plus(l,delta,t)
    const factor=(a+(b-a)*t)/Math.max(1e-12,Math.hypot(p[0],p[1]))
    p[0]*=factor;p[1]*=factor
    if(Math.abs(p[0]-x)>3||Math.abs(p[1]-y)>3)return
    let size
    if(wind){
      const age=ks-q(i)-t*(q(i+1)-q(i))
      if(age<0||age>37)return
      size=.056+.95*(1-2**(-age*.146))
    }else{
      const stretch=Math.sqrt(l2)/Math.max(1e-7,(q(i+1)-q(i))*R)
      const density=Math.sqrt(Math.max(.001,1-(q(i)*(1-t)+q(i+1)*t)**2))
      size=R*(.51+.49/Math.sqrt(Math.max(1,stretch)))*(.57+.43*density)*
        (1+2.13*Math.log2(1+Math.min(6,(1-t)*heat(i)+t*heat(i+1))))
    }
    const value=test(p,size,wind?'SHOCK':'STREAM')
    if(value&&(!best||value.projected<best.projected))best=value
  }
  if(ks>=752)for(let i=408;i<417;i++)testSegment(i,true)
  for(let i=0;i<256;i++)testSegment(i)
  return best
}
