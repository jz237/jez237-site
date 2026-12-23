// The player chooses a centre ray from a reduced map, then up to eight
// taps. Exercise those exact choices. Independently trace each candidate
// from its unrounded detector coordinates in Cartesian Kerr-Schild space.
import {Optics,common,traceCode,material,target,uniforms,viewBasis} from '../src/gpu.js'
import {emitterVelocity} from '../src/probe.js'
import diskCode from '../src/glsl/disk.glsl'
import light from '../src/glsl/light.frag'
import {makeFall,fromEvent,photon,unit,pair,radius,plus,landmarks} from '../src/kerr.js'
import {state,stepper} from '../src/hamilton.js'
const gpu=new Optics(document.querySelector('canvas'))
const [uSkyMap,uHit1,uHit2,uHit3]=gpu.map.textures
Object.assign(gpu.u,uniforms({uDetail:1,uSkyMap,uHit1,uHit2,uHit3,uTap:0}))
const readout=material([common,traceCode,diskCode.slice(0,diskCode.indexOf('float diskNoise')),
  light.slice(0,light.indexOf('uniform vec4 uLamps')),
  light.slice(light.indexOf('float fp('),light.indexOf('vec3 lamps(')),`
uniform int uTap;
layout(location=0) out vec4 hit4;
layout(location=1) out vec4 hit5;
layout(location=2) out vec4 info;
vec4 check(vec4 h,Constants j){
  return length(h.xy)>0.?vec4(h.xyz,diskShift(length(h.xy),h.w,j)):vec4(0.);
}
void main(){
  vec3 ray=viewRay(uv);
  RayMap m;
  float retrace;
  bool ring=nearRing(invariants(ray));
  sampleRays(invariants(ray),ring,m,retrace);
  if(retrace>0.)traceKerr(ray,retrace,vec2(0.),m);
  vec3 widths=vec3(fp(m.front),fp(m.back),fp(m.third));
  int samples=sampleCount(ring,m,widths,dFdx(m.sky.xyz),dFdy(m.sky.xyz));
  bool chosen=uTap==0?retrace>0.:uTap<samples;
  vec2 offset=vec2(0.);
  if(uTap>0){
    offset=taps[uTap-1];
    ray=viewRay(uv+offset/uSize);
    traceKerr(ray,samples==5?.72:ringInterval,offset,m);
  }else if(!chosen){
    // Also test pixels remapping would have missed.
    traceKerr(ray,ringInterval,vec2(0.),m);
  }
  refineTerminal(m,offset);
  hit4=check(m.fourth,invariants(ray));
  hit5=check(m.fifth,invariants(ray));
  info=vec4(offset,float(samples),float(chosen));
}`].join('\n'),gpu.u)
function reference(F,d,stepSize=.00125){
  let X=state(F.x,photon(F,d).p), t=0
  const step=stepper(F.a),horizon=landmarks(F.a).outer
  const hits=[]
  // Near maximal spin the reference can take more than 200,000
  // steps in KS time to reach a fifth crossing. A budget limit
  // cannot be treated as evidence of an absent crossing.
  for(let j=0;;j++){
    if(j>=600000)throw Error('Cartesian reference did not converge')
    const r=radius(X,F.a)
    if(r>49 || r-horizon<.000003)break
    const h=r*stepSize,Y=step(X,-h,h).Y
    if((X[2]>0)!==(Y[2]>0)){
      let a=0,b=h
      for(let k=0;k<27;k++){
        const m=(a+b)/2
        if((step(X,-m,h).Y[2]>0)===(X[2]>0))a=m
        else b=m
      }
      const Z=step(X,-b,h).Y,rr=radius(Z,F.a)
      if(rr<48 && rr>=horizon){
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

const error=(ref,hit)=>ref&&hit?{
  position:Math.hypot(ref[0]-hit[0],ref[1]-hit[1])/Math.hypot(ref[0],ref[1]),
  delay:Math.abs(ref[2]-hit[2]),g:Math.abs(ref[3]-hit[3])
}:null
// Scan the detector in double precision as an independent guard
// against losing an entire thin image on the GPU. This band is wider
// than the fifth-image footprint in the two regression views. Outside
// it the test still checks all detected fifth hits.
function criticalBand(F,right,up,forward,pitch){
  const {a,r,theta,psi}=F,c=Math.cos(theta),s=Math.sin(theta),R=Math.hypot(r,a)
  const form=p=>[-p[3],F.x[0]*p[1]-F.x[1]*p[0],
    R*c*(p[0]*Math.cos(psi)+p[1]*Math.sin(psi))-r*s*p[2]]
  const horizon=landmarks(a).outer
  const origin=form(F.m.lower(F.u))
  const axis=d=>form(photon(F,d).p).map((p,i)=>p-origin[i])
  const dx=axis(right),dy=axis(up),dz=axis(forward)
  return (x,y)=>{
    const l=x*pitch,m=y*pitch,n=Math.sqrt(1+l*l+m*m)
    const E=dx[0]*l+dy[0]*m+dz[0]+n*origin[0]
    const L=dx[1]*l+dy[1]*m+dz[1]+n*origin[1]
    const pt=dx[2]*l+dy[2]*m+dz[2]+n*origin[2]
    const K=pt*pt+(L/s-a*E*s)**2,b=a*(a*E-L),B=K-2*b*E,C=b*b-a*a*K
    const disc=9*K*K+8*B*C
    if(disc<=0||B<=0||E<=0)return false
    const v=2*B/(3*K+Math.sqrt(disc))
    return v*horizon<1 && Math.abs(E*E+v*v*(-B+v*(2*K+v*C)))<.00045*E*E
  }
}
window.ringCheck=({r,w,h=w/2,spin=.8,camera={fov:r>15?22:62},stride=2,tapCount=9,guard=true,exhaustive=false})=>{
  const F=fromEvent(makeFall(spin).atRadius(r))
  const rt=target(w,h,{count:3}),rows=[]
  const [right,up,forward]=viewBasis(camera)
  const pitch=2*Math.tan(camera.fov*Math.PI/360)/h
  const near=criticalBand(F,right,up,forward,pitch)
  gpu.bind(F,camera,w,h,{step:.15,limit:184,disk:true,timed:true})
  gpu.trace(stride===1?w:Math.ceil(w/stride)+1,stride===1?h:Math.ceil(h/stride)+1)
  for(let tap=0;tap<tapCount;tap++){
    gpu.u.uTap.value=tap
    gpu.draw(readout,rt)
    const info=gpu.read(rt,2)
    const cache=new Map(),dx=info[0],dy=info[1]
    const ray=(x,y)=>unit(plus(plus(forward,right,(x+.5+dx-w/2)*pitch),up,(y+.5+dy-h/2)*pitch))
    if(guard)for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      if(near(x+.5+dx-w/2,y+.5+dy-h/2))cache.set(y*w+x,reference(F,ray(x,y)))
    }
    const guarded=cache.size
    for(let channel=0;channel<2;channel++){
      const map=gpu.read(rt,channel),candidates=[]
      let invalid=0,missed=0
      for(let i=0;i<w*h;i++){
        const g=map[i*4+3]
        if(!Number.isFinite(g))invalid++
        if(g>0){
          candidates.push(i)
          if(!info[4*i+3])missed++
        }
      }
      const checks=[]
      // Check every centre and every fifth-order tap. In the fourth
      // image, check 18 additional hits per offset across the frame.
      const n=!exhaustive&&tap&&channel===0?Math.min(18,candidates.length):candidates.length
      for(let k=0;k<n;k++){
        const p=candidates[Math.floor((k+.5)*candidates.length/n)]
        const x=p%w,y=Math.floor(p/w)
        const d=ray(x,y)
        if(!cache.has(p))cache.set(p,reference(F,d))
        const optical=[...map.subarray(p*4,p*4+4)],ref=cache.get(p)[3+channel]
        const err=error(ref,optical)
        const q={x,y,ref,optical,err,samples:info[p*4+2],selected:!!info[p*4+3]}
        if(channel===1){
          const fine=reference(F,d,.000625)[4]
          q.convergence=error(fine,ref)
          if(tap===0){
            const u=x+.5-w/2,v=y+.5-h/2,len=Math.hypot(u,v)
            q.offsets=[-.005,.005].map(t=>reference(F,ray(x+u*t/len,y+v*t/len))[4]??null)
          }
        }
        checks.push(q)
      }
      const absent=[...cache].filter(([p,hits])=>hits[3+channel]&&map[4*p+3]<=0).map(([p])=>[p%w,Math.floor(p/w)])
      rows.push({r,w,h,spin,camera,stride,layer:4+channel,tap,dx,dy,count:candidates.length,guarded,missed,checks,invalid,absent})
    }
  }
  rt.dispose()
  return rows
}
