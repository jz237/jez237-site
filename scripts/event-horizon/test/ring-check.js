// Exercise the production ray integrator at a critical curve and compare
// its fourth and fifth crossings to the separate Cartesian equations.
import {Optics,common,traceCode,material,target} from '../src/gpu.js'
import {emitterVelocity} from '../src/probe.js'
import diskCode from '../src/glsl/disk.glsl'
import {makeFall,fromEvent,photon,unit,pair,radius} from '../src/kerr.js'
import {state,stepper} from '../src/hamilton.js'
const gpu=new Optics(document.querySelector('canvas'))
const readout=material([common,traceCode,diskCode.slice(0,diskCode.indexOf('float diskNoise')),`

layout(location=0) out vec4 hit4;
layout(location=1) out vec4 hit5;
vec4 check(vec4 h,Constants j){
  return length(h.xy)>0.?vec4(h.xyz,diskShift(length(h.xy),h.w,j)):vec4(0.);
}
void main(){
  vec3 ray=viewRay(uv);
  RayMap m;
  traceKerr(ray,ringInterval,m);
  hit4=check(m.fourth,invariants(ray));
  hit5=check(m.fifth,invariants(ray));
}`].join('\n'),gpu.u)
function reference(F,d){
  let X=state(F.x,photon(F,d).p), t=0
  const step=stepper(F.a)
  const hits=[]
  for(let j=0;j<32000;j++){
    const r=radius(X,F.a)
    if(r>49 || r-1.6<.000003)break
    const h=r*.0025,Y=step(X,-h,h).Y
    if((X[2]>0)!==(Y[2]>0)){
      let a=0,b=h
      for(let k=0;k<27;k++){
        const m=(a+b)/2
        if((step(X,-m,h).Y[2]>0)===(X[2]>0))a=m
        else b=m
      }
      const Z=step(X,-b,h).Y,rr=radius(Z,F.a)
      if(rr<48 && rr>=1.6){
        // The map stores (r cos psi, r sin psi), whereas Cartesian KS
        // equatorial coordinates have cylindrical radius sqrt(r² + a²).
        const scale=rr/Math.hypot(Z[0],Z[1])
        hits.push([Z[0]*scale,Z[1]*scale,t-b,-1/pair(Z.slice(3),emitterVelocity(Z,F.a))])
        if(hits.length>=5)break
      }
    }
    X=Y;t-=h
  }
  return hits
}
window.ringCheck=(r,w)=>{
  const h=w/2, F=fromEvent(makeFall(.8).atRadius(r))
  const rt=target(w,h,{count:2}), rows=[]
  const fov=r>15?22:62
  gpu.bind(F,{fov},w,h,{step:.15,limit:184,disk:true})
  gpu.draw(readout,rt)
  for(let channel=0;channel<2;channel++){
    const map=gpu.read(rt,channel),candidates=[]
    let invalid=0
    for(let i=0;i<w*h;i++){
      const g=map[i*4+3]
      if(!Number.isFinite(g))invalid++
      if(g>0)candidates.push(i)
    }
    const n=Math.min(18,candidates.length)
    const checks=[]
    for(let k=0;k<n;k++){
      const p=candidates[Math.floor((k+.5)*candidates.length/n)]
      const x=p%w,y=Math.floor(p/w)
      const a=Math.tan(fov*Math.PI/360)
      const ray=(dx=0,dy=0)=>unit([((x+dx+.5)*2-w)*a/h,((y+dy+.5)*2-h)*a/h,1])
      const d=ray()
      const optical=[...map.subarray(p*4,p*4+4)],ref=reference(F,d)[3+channel]
      const err=ref?{position:Math.hypot(ref[0]-optical[0],ref[1]-optical[1])/Math.hypot(ref[0],ref[1]),
        delay:Math.abs(ref[2]-optical[2]),g:Math.abs(ref[3]-optical[3])}:null
      // The fifth equatorial image can span a fraction of a single
      // detector pixel. Also record how the *reference* varies across
      // one hundredth of a pixel in the radial screen direction.
      let offsets
      if(channel===1){
        const dx=x+.5-w/2,dy=y+.5-h/2,len=Math.hypot(dx,dy)
        offsets=[-.005,.005].map(t=>reference(F,ray(dx*t/len,dy*t/len))[4]??null)
      }
      checks.push({x,y,ref,optical,err,offsets})
    }
    rows.push({r,fov,layer:4+channel,count:candidates.length,checks,invalid})
  }
  rt.dispose()
  return rows
}
