import * as T from 'three'
import {uniforms,material,target,common} from './gpu.js'
import {pulsar,east,north} from './sight.js'
import {unit,cross,scale,plus} from './kerr.js'
import field from './glsl/field.glsl'
import clouds from './glsl/clouds.frag'
export function random(seed){
  return ()=>{
    seed=(1664525*seed+1013904223)>>>0
    return (seed+.5)/4294967296
  }
}
export function noiseVolume(){
  const rand=random(1187734)
  const data=new Uint8Array(64*64*64*4)
  for(let i=0;i<data.length;i++)data[i]=rand()*256
  const tex=new T.Data3DTexture(data,64,64,64)
  tex.format=T.RGBAFormat
  tex.minFilter=tex.magFilter=T.LinearFilter
  tex.wrapS=tex.wrapT=tex.wrapR=T.RepeatWrapping
  tex.needsUpdate=true
  return tex
}
function sphereTarget(w,count=1){
  const rt=target(w,w/2,{type:T.HalfFloatType,count,filter:T.LinearFilter,generateMipmaps:true,
    minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping})
  for(const t of rt.textures){t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.wrapS=T.RepeatWrapping;t.anisotropy=4}
  return rt
}
// A fixed stellar population, in four temperature classes. Render the source
// flux, never a colour-shifted photograph. The mip chain conserves mean flux.
function stars(renderer,w){
  const rt=sphereTarget(w)
  const rand=random(270223),normal=()=>Math.sqrt(-2*Math.log(rand()))*Math.cos(2*Math.PI*rand())
  const positions=[],flux=[]
  // The longitude atlas is singular at its poles. Keep two conformal
  // stereographic caps for those views, sampled from the very same
  // population. This chart has no hole or convergence of meridians.
  const capSpan=1.1,capWidth=160,capPixels=w/4
  const capPositions=[],capFlux=[],capTables=[]
  // Index by chart, but store one chart-independent unit direction.
  // Octahedral encoding keeps all three components in two float slots.
  function centroid([x,y,z]){
    const scale=1/(Math.abs(x)+Math.abs(y)+Math.abs(z))
    const u=x*scale,v=z*scale
    return y>=0?[u,v]:[(1-Math.abs(v))*(u<0?-1:1),(1-Math.abs(u))*(v<0?-1:1)]
  }
  function cap(n,power,which,sigma,cluster){
    const k=2/(1+Math.abs(n[1]))
    const x=n[0]*k/capSpan,y=n[2]*k/capSpan
    if(Math.hypot(x,y)>.494)return
    const tx=x+(n[1]>0?.5:-.5),ty=2*y
    const size=Math.PI*.5/capSpan*k
    const energy=[0,0,0,0]
    energy[which]=power*(size*w/4096)**2
    capPositions.push(tx,ty,2*Math.ceil(sigma*2.6*size)+1)
    capFlux.push(...energy)
    if(cluster)return
    const s=.5*tx+.5,t=.5*ty+.5
    const idx=4*(Math.floor(s*2*capWidth)+2*capWidth*Math.floor(t*capWidth))
    // Multiple stars can occupy a cap cell. Pack additional layers in
    // rows of the same texture and mark the preceding entry with +4.
    for(let i=0;;i++){
      const layer=capTables[i]??=new Float32Array(8*capWidth*capWidth)
      if(!layer[idx+2]){layer.set([...centroid(n),power,which],idx);break}
      if(layer[idx+3]<4)layer[idx+3]+=4
    }
  }
  // A sparse bright-star list supplies actual centroids when the lens
  // magnifies a catalogue texel. Unresolved members remain in the atlas.
  const W=896,H=448
  const table=new Float32Array(W*H*4)
  const diffusePos=[],diffuseFlux=[],centers=[]
  function point(n,power,sigma,cluster=null){
    const x=Math.atan2(n[0],n[2])/Math.PI, y=2*Math.asin(n[1])/Math.PI
    const s=rand(), which=s<.25?0:s<.62?1:s<.89?2:3
    const tx=Math.floor((x*.5+.5)*W),ty=Math.floor((y*.5+.5)*H)
    const id=4*(tx+ty*W)
    if(!cluster){
      if(table[id+2]>0)return
      table.set([...centroid(n),power,which],id)
    }
    if(Math.abs(n[1])>.85)cap(n,power,which,sigma,cluster)
    const row=[0,0,0,0]
    row[which]=power/Math.max(.12,Math.sqrt(1-n[1]*n[1]))*Math.pow(w/4096,2)
    const radius=2*Math.ceil(sigma*2.6)+1
    for(const pos of Math.abs(x)>1-2*radius/w?[x,x-Math.sign(x)*2]:[x]){
      positions.push(pos,y,radius)
      flux.push(...row)
    }
    if(cluster){
      const {i,x,y}=cluster
      const scale=1/.36
      if(Math.max(Math.abs(x),Math.abs(y))>.175)return
      diffusePos.push((i%2)-.5+x*scale,Math.floor(i/2)-.5+y*scale,5)
      const powerRow=[0,0,0,0]
      powerRow[which]=power*((2*Math.PI/4096)*(w/4)*scale)**2
      diffuseFlux.push(...powerRow)
    }
  }
  for(let i=0;i<275000;i++){
    const a=rand()*2*Math.PI,y=2*rand()-1,b=Math.sqrt(1-y*y)
    const mag=Math.pow(rand(),15)
    const n=[b*Math.sin(a),y,b*Math.cos(a)]
    const density=Math.exp(-Math.abs(.18*n[0]+n[1]-.065*n[2])*9.)
    if(rand()>.41+.58*density)continue
    const power=(.009+Math.pow(rand(),5)*.36+mag*1.95+(rand()<.019?rand()**6*94:0))*(1+1.3*Math.max(0,n[2])**6)
    point(n,power,.38+mag*.29+Math.min(.43,.005*power))
  }
  for(const [u,num,size,bright] of [
    [[.78,.14,1],38000,.022,1.25], [[-.9,-.1,.25],12500,.03,.46],[[.186,-.104,1],6200,.014,.74], [[-.28,.34,-1],15500,.045,.7]
  ]){
    const c=unit(u), x=unit(cross([0,1,0],c)), y=cross(c,x)
    const ix=centers.length
    centers.push(new T.Vector3(...c))
    for(let i=0;i<num;i++){
      const r=size*Math.min(28,Math.sqrt(1/rand()-1))
      const rx=r*normal(),ry=r*normal()
      const p=unit(plus(plus(c,x,rx),y,ry))
      const power=bright*(.005+rand()**7*.25+rand()**33*2.1)*(rand()<.008?17:1)
      point(p,power,.43,{i:ix,x:rx,y:ry})
    }
  }
  const lookup=new T.DataTexture(table,W,H,T.RGBAFormat,T.FloatType)
  lookup.wrapS=T.RepeatWrapping
  lookup.needsUpdate=true
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('flux',new T.Float32BufferAttribute(flux,4))
  const shader=new T.RawShaderMaterial({
    glslVersion:T.GLSL3,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,
    depthTest:false,depthWrite:false,
    vertexShader:`precision highp float;
      in vec3 position; in vec4 flux; out vec4 power;out float size;
      void main(){
        gl_Position=vec4(position.xy,0.,1.);gl_PointSize=position.z;
        size=position.z;power=flux;
      }`,
    fragmentShader:`precision highp float;
      in vec4 power; in float size;out vec4 emission;
      void main(){
        vec2 p=(gl_PointCoord-.5)*size;
        float s=(size-1.)/6.8;
        emission=power*exp(-.5*dot(p,p)/(s*s))/(6.2831853*s*s);
      }`
  })
  const points=new T.Points(geometry,shader)
  points.frustumCulled=false
  renderer.setRenderTarget(rt)
  renderer.setClearColor(0,0)
  renderer.render(points,new T.Camera())
  renderer.setRenderTarget(null)
  geometry.dispose()
  const diffuse=sphereTarget(w/2)
  diffuse.setSize(w/2,w/2)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(diffusePos,3))
  geo.setAttribute('flux',new T.Float32BufferAttribute(diffuseFlux,4))
  points.geometry=geo
  renderer.setRenderTarget(diffuse)
  renderer.render(points,new T.Camera())
  renderer.setRenderTarget(null)
  geo.dispose()
  const caps=sphereTarget(2*capPixels)
  const poles=new T.BufferGeometry()
  poles.setAttribute('position',new T.Float32BufferAttribute(capPositions,3))
  poles.setAttribute('flux',new T.Float32BufferAttribute(capFlux,4))
  points.geometry=poles
  renderer.setRenderTarget(caps)
  renderer.render(points,new T.Camera())
  renderer.setRenderTarget(null)
  poles.dispose()
  shader.dispose()
  const data=new Float32Array(capTables.length*capTables[0].length)
  capTables.forEach((layer,i)=>data.set(layer,i*layer.length))
  const polar=new T.DataTexture(data,capWidth*2,capTables.length*capWidth,T.RGBAFormat,T.FloatType)
  polar.needsUpdate=true
  return {rt,lookup,diffuse,centers,caps,polar,capSpan,capWidth,slots:capTables.length}
}
export async function createSky(optics,small=false){
  const data=await (await fetch('./spectra.f32?v=3')).arrayBuffer()
  const table=new T.DataTexture(new Float32Array(data),2048,3,T.RGBAFormat,T.FloatType)
  const linear=optics.renderer.extensions.has('OES_texture_float_linear')
  table.minFilter=table.magFilter=linear?T.LinearFilter:T.NearestFilter
  table.needsUpdate=true
  const noise=noiseVolume()
  const nebula=sphereTarget(small?1536:3072,2)
  const gas=material([common,field,clouds].join('\n'),uniforms({uNoise:noise}))
  optics.draw(gas,nebula)
  gas.dispose()
  const atlas=stars(optics.renderer,small?2048:4096)
  const frame=new T.Matrix3().set(...east,...north,...pulsar)
  return {nebula,atlas,linear,uniforms:uniforms({uSpectra:table,uNoise:noise,uField:nebula.textures[0],
    uUV:nebula.textures[1],uCatalog:atlas.rt.texture,uUnresolved:atlas.diffuse.texture,uStars:atlas.lookup,
    uCaps:atlas.caps.texture,uPolar:atlas.polar,uCapWidth:atlas.capWidth,uCapSpan:atlas.capSpan,
    uSlots:atlas.slots,uCenters:atlas.centers,uPatch:frame})}
}
