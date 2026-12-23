import {Optics,material,target,common} from '../src/gpu.js'
import {createSky} from '../src/firmament.js'
import sky from '../src/glsl/sky.glsl'

// In the overlap, the same sky patch has two independent coordinates.
// Force each in turn in the live point filter. Compare the integrated
// flux in four temperature channels as well as the individual centroids.
window.checkCaps=async small=>{
  const gpu=new Optics(document.querySelector('canvas'))
  const {atlas,uniforms}=await createSky(gpu,small)
  const {capWidth,capSpan,slots}=atlas
  const source=atlas.lookup.image,alternate=atlas.polar.image
  const count=[0,0],expected=[0,0]
  let maxAngle=0,bad=0,maxPower=0
  function decode(data,i){
    const x=data[i],z=data[i+1],y=1-Math.abs(x)-Math.abs(z)
    const n=y<0?[(1-Math.abs(z))*(x<0?-1:1),y,(1-Math.abs(x))*(z<0?-1:1)]:[x,y,z]
    const len=Math.hypot(...n)
    return n.map(d=>d/len)
  }
  const key=(a,i)=>a[i]+','+a[i+1]
  const lookup=new Map()
  for(let i=0;i<source.data.length;i+=4)if(source.data[i+2]){
    const [x,y,z]=decode(source.data,i)
    if(Math.hypot(x,z)<.46){
      expected[y>0?1:0]++
      lookup.set(key(source.data,i),i)
    }
  }
  for(let i=0;i<alternate.data.length;i+=4){
    const power=alternate.data[i+2]
    if(!power)continue
    const n=decode(alternate.data,i)
    if(Math.hypot(n[0],n[2])>=.46)continue
    const side=n[1]>0?1:0
    count[side]++
    const idx=lookup.get(key(alternate.data,i))
    lookup.delete(key(alternate.data,i))
    if(idx===undefined){bad++;continue}
    const q=decode(source.data,idx)
    const delta=Math.hypot(...q.map((c,j)=>c-n[j]))*180/Math.PI
    maxAngle=Math.max(maxAngle,delta)
    maxPower=Math.max(maxPower,Math.abs(power-source.data[idx+2]))
    if(alternate.data[i+3]%4!==source.data[idx+3])bad++
    const k=2/(1+Math.abs(n[1]))
    const raw=i/4
    const gx=n[0]*k/capSpan*capWidth+(.5+side)*capWidth,gy=(n[2]*k/capSpan+.5)*capWidth
    const x=raw%alternate.width,y=Math.floor(raw/alternate.width)%capWidth
    if(gx<x-.0001||gx>x+1.0001||gy<y-.0001||gy>y+1.0001)bad++
  }
  const w=1536,h=96
  const data=target(w,h)
  const filter=sky.split('uniform mat3 uPatch;')[0].replace('bool polar=c<.385;','bool polar=uForce;')
  const test=material([common,'uniform bool uForce;',filter,`
  uniform float uSpacing;
  layout(location=0) out vec4 frag;
  void main(){
    float side=uv.y<.5?1.:-1.;
    float c=mix(.37,.399,fract(2.*uv.y)),s=side*sqrt(1.-c*c),p=TAU*uv.x;
    vec3 n=vec3(sin(p)*c,s,cos(p)*c);
    vec3 dx=vec3(cos(p),0.,-sin(p))*uSpacing;
    vec3 dy=vec3(-s*sin(p),c,-s*cos(p))*uSpacing;
    vec2 st=vec2(fract(uv.x+.5),asin(s)/PI+.5);
    frag=pointFlux(st,vec2(uSpacing/(TAU*c),0.),vec2(0.,uSpacing/PI),c,n,dx,dy);
  }`].join('\n'),{...gpu.u,...uniforms,uForce:{value:false},uSpacing:{value:0}})
  const compare=[]
  for(const px of [.00065,.0012,.002]){
    const output=polar=>{
      test.uniforms.uSpacing.value=px
      test.uniforms.uForce.value=polar
      gpu.draw(test,data)
      return gpu.read(data)
    }
    const a=output(false),b=output(true)
    const plate=[]
    for(let half=0;half<2;half++){
      let energy=0,other=0,residual=0
      for(let i=half*a.length/2;i<(half+1)*a.length/2;i++){
        energy+=a[i];other+=b[i];residual+=Math.abs(b[i]-a[i])
      }
      plate.push({energy,other,ratio:other/energy,error:residual/energy})
    }
    compare.push({px,plate})
  }
  const result={small,count,expected,capWidth,slots,maxAngle,maxPower,bad,compare,gl:gpu.gl.getError()}
  gpu.renderer.dispose()
  return result
}
