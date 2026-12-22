import {Optics,common,traceCode,material,target} from '../src/gpu.js'
import {emitterVelocity} from '../src/probe.js'
import diskCode from '../src/glsl/disk.glsl'
import {makeFall,fromEvent,photon,toDir,angle,DEG,unit,plus,scale,pair,dot,radius} from '../src/kerr.js'
import {state,stepper,tangent,norm2} from '../src/hamilton.js'
const gpu=new Optics(document.querySelector('canvas'))
const thermal=target(2,2)
gpu.u.uFirstHit={value:gpu.map.textures[1]}
const checkDisk=material([common,traceCode,diskCode.slice(0,diskCode.indexOf('float diskNoise')),`
uniform sampler2D uFirstHit;
layout(location=0) out vec4 transfer;
void main(){
  vec4 h=texelFetch(uFirstHit,ivec2(gl_FragCoord.xy),0);
  transfer=vec4(h.xy,h.z,0.);
  if(length(h.xy)>0.)transfer.w=diskShift(length(h.xy),h.w,invariants(viewRay(uv)));
}`].join('\n'),gpu.u)
function reference(F,d,refine=1) {
  const step=stepper(F.a)
  const {k,p,g}=photon(F,d)
  if(g<0)return null
  let X=state(F.x,p), t=0, hit=0
  const rh=1+Math.sqrt(1-F.a*F.a)
  for(let i=0;i<9500*refine;i++){
    const r=radius(X,F.a)
    if(r>1.5e4)return {n:unit(scale(tangent(X,F.a).slice(0,3),-1)),g,hit}
    const h=-Math.min(r<4?.008*r:.02*r,Math.max(2,.02*r))/refine
    const Q=step(X,h,Math.abs(h)).Y
    if(Q[2]*X[2]<0 && !hit) {
      let m=X[2]/(X[2]-Q[2]),H
      for(let j=0;j<3;j++){
        H=step(X,h*m,Math.abs(h)).Y
        const u=tangent(H,F.a)
        m-=H[2]*u[3]/(h*u[2])
      }
      const rr=radius(H,F.a)
      if(rr>.83*rh && rr<48 && (F.r<rh||rr>=rh))hit={r:rr,delay:t+h*m,g:-1/pair(H.slice(3),emitterVelocity(H,F.a))}
    }
    if(i>20 && Math.abs(r-rh)<.00002 && Math.abs(radius(Q,F.a)-rh)<Math.abs(r-rh))return null
    X=Q
    t+=h
  }
  return null
}
globalThis.check=(a,r,w)=>{
  const h=w/2, fall=makeFall(a), F=fromEvent(fall.atRadius(r))
  gpu.bind(F,{fov:70},w,h,{mode:1,step:.15,limit:184,disk:true})
  const start=performance.now()
  gpu.trace(w,h)
  const map=gpu.read()
  thermal.setSize(w,h)
  gpu.draw(checkDisk,thermal)
  const disk=gpu.read(thermal)
  const ms=performance.now()-start
  let black=0, max=0,nan=0,peak=0
  for(let i=3;i<map.length;i+=4){
    if(map[i]<=0)black++
    else if(map[i]>max){max=map[i];peak=(i-3)/4}
    if(!Number.isFinite(map[i]+map[i-1]+map[i-2]+map[i-3]))nan++
  }
  // Uniform samples may all miss the narrow blue arc. Check the brightest
  // pixel of the actual map against a separately integrated light path.
  const px=peak%w,py=Math.floor(peak/w)
  const peakDirection=(x=0,y=0)=>toDir(((px+x+.5)/w-.5)*Math.PI*2,Math.asin(2*(py+y+.5)/h-1))
  const bright=reference(F,peakDirection(),4)
  const coarser=reference(F,peakDirection(),2)
  // Probe the local stretching of this light bundle at two subpixel scales.
  const shifts=bright?[.01,.1].map(d=>{
    const samples=[[d,0],[-d,0],[0,d],[0,-d]].map(q=>reference(F,peakDirection(...q),2))
    return {pixels:d,captured:samples.filter(s=>!s).length,sourceAngles:samples.map(s=>s?angle(bright.n,s.n)/DEG:null)}
  }):[]
  const peakTest={x:px,y:py,shifts,convergence:bright&&coarser?angle(bright.n,coarser.n)/DEG:null,g:bright?.g??null,observed:max,
    relative:bright?Math.abs(bright.g-max)/bright.g:null,
    offset:bright?angle(bright.n,map.subarray(peak*4,peak*4+3))/DEG:null}
  let errors=[],deltaG=[],deltaR=[],delays=[],sourceShift=[],missing=0,mismatch=0,seed=72104
  const rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  for(let k=0;k<256;k++){
    const x=Math.floor(rand()*w),y=Math.floor(rand()*h),idx=4*(x+w*y)
    const dir=toDir(((x+.5)/w-.5)*Math.PI*2,Math.asin(2*(y+.5)/h-1))
    const ref=reference(F,dir)
    if(!!ref !== (map[idx+3]>0))mismatch++
    if(!ref || !map[idx+3])continue
    errors.push(angle(ref.n,map.subarray(idx,idx+3))/DEG)
    deltaG.push(Math.abs(ref.g-map[idx+3]))
    if(ref.hit){
      if(disk[idx+3]<=0){missing++;continue}
      deltaR.push(Math.abs(ref.hit.r-Math.hypot(disk[idx],disk[idx+1])))
      delays.push(Math.abs(ref.hit.delay-disk[idx+2]))
      sourceShift.push(Math.abs(ref.hit.g-disk[idx+3]))
    }
  }
  const pct=(v,x)=>v.sort((a,b)=>a-b)[Math.floor(v.length*x)]
  const order=[]
  let intensity=0
  for(let i=3;i<map.length;i+=4){
    const value=map[i]**4
    if(value>0){intensity+=value;order.push(value)}
  }
  order.sort((x,y)=>y-x)
  let half=0
  while(intensity>0)intensity-=2*order[half++]
  gpu.bind(F,{fov:70,yaw:Math.PI},1,1,{step:.15,limit:184,disk:false})
  gpu.trace(1,1)
  const behind=gpu.read()[3]
  return {a,r,percent:100*black/(w*h),radius:Math.acos(1-2*black/(w*h))/DEG,behind,maxG:max,halfPct:100*half/(w*h),nan,mismatch,medianDeg:pct(errors,.5),p95Deg:pct(errors,.95),worstDeg:pct(errors,.9999),worstG:Math.max(...deltaG),p95Disk:pct(deltaR,.95),maxDisk:pct(deltaR,1.-1e-9),missing,firstHits:deltaR.length,p95Delay:pct(delays,.95),p95DiskG:pct(sourceShift,.95),worstDelay:pct(delays,.99999),worstDiskG:pct(sourceShift,.99999),ms,peakTest}
}
