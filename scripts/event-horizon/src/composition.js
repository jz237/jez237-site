import {clamp,DEG} from './kerr.js'
export const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}
export const mix=(x,y,s)=>x+(y-x)*s
export const rad=(yaw,pitch,fov,roll=0)=>({yaw:yaw*DEG,pitch:pitch*DEG,fov,roll:roll*DEG})
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
export function blend(a,b,s){
  return {yaw:a.yaw+wrap(b.yaw-a.yaw)*s,pitch:mix(a.pitch,b.pitch,s),roll:mix(a.roll,b.roll,s),fov:mix(a.fov,b.fov,s)}
}
// Shape-preserving Hermite interpolation is only used to compose the camera.
// Lantern apparent positions are looked up independently of the film.
// Integrate the director's aim over an interval on the same side of
// the cut. Work on the unwrapped track so a pan through ±pi stays smooth.
export function gentle(sample,t,lo,hi){
  const span=t>=660?11.8:12.5,center=sample(t)
  let sum=0,yaw=0,pitch=0,zoom=0,last
  for(let k=-16;k<=16;k++){
    const x=k/16,eye=sample(clamp(t+span*x,lo,hi))
    const w=.09+.91*(1.-x*x)**2
    const y=last==null?eye.yaw:last+wrap(eye.yaw-last)
    yaw+=w*y;pitch+=w*eye.pitch;zoom+=w*Math.log(eye.fov);sum+=w
    last=y
  }
  // Preserve the two alignments, where the camera holds a set position.
  const keep=Math.max(smooth((4-Math.abs(t-28))/3),smooth((25-Math.abs(t-416))/11),smooth((t-707)/8))
  return {...blend({yaw:yaw/sum,pitch:pitch/sum,fov:Math.exp(zoom/sum),roll:0},center,keep),roll:0}
}
export function curve(keys,t){
  let i=0
  while(i<keys.length-2 && keys[i+1][0]<t)i++
  const a=keys[i],b=keys[i+1],left=keys[i-1],right=keys[i+2]
  const h=b[0]-a[0], s=clamp((t-a[0])/h,0,1)
  return a.slice(1).map((v,k)=>{
    const j=k+1
    const slope=(x,y)=>(y[j]-x[j])/(y[0]-x[0])
    const tangent=(a,b)=>a*b>0?2*a*b/(a+b):0
    const d=slope(a,b),da=left?tangent(slope(left,a),d):0,db=right?tangent(slope(b,right),d):0
    return v+smooth(s)*(b[j]-v)+h*s*(1-s)*((1-s)*da-s*db)
  })
}
