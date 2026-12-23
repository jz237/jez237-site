import * as T from 'three'
import base from './glsl/base.glsl'
import sensor from './glsl/sensor.glsl'
import transport from './glsl/transport.glsl'
import critical from './glsl/critical.glsl'
import flow from './glsl/flow.glsl'
import trace from './glsl/trace.frag'
import {landmarks,angles,toDir,scale,plus,cross,dot,unit,DEG} from './kerr.js'
const vertexShader=`precision highp float;
out vec2 uv;
#ifdef GROUPED
uniform highp int uTap;
#endif
void main(){
  uv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
  float z=0.;
  #ifdef GROUPED
  // The depth mask admits all centres, then four or eight extra rays.
  z=uTap==0?-1.:uTap>4?.5:-.5;
  #endif
  gl_Position=vec4(uv*2.-1.,z,1.);
}`
export function material(fragmentShader,uniforms={}) {
  return new T.RawShaderMaterial({glslVersion:T.GLSL3,uniforms,vertexShader,fragmentShader,
    depthTest:false,depthWrite:false,blending:T.NoBlending})
}
export function target(width,height,opts={}){
  const {filter=T.NearestFilter,...rest}=opts
  return new T.WebGLRenderTarget(width,height,{type:T.FloatType,depthBuffer:false,
    magFilter:filter,minFilter:filter,generateMipmaps:false,...rest})
}
export function uniforms(obj){return Object.fromEntries(Object.entries(obj).map(([k,value])=>[k,{value}]))}
export function viewBasis({yaw=0,pitch=0,roll=0}={}) {
  const forward=toDir(yaw,pitch), right=[Math.cos(yaw),0,-Math.sin(yaw)]
  const up=cross(forward,right)
  const rolled=plus(scale(right,Math.cos(roll)),up,Math.sin(roll))
  return [rolled,cross(forward,rolled),forward]
}
export function asView(camera,aspect){
  const basis=viewBasis(camera), sy=Math.tan(camera.fov*DEG*.5)
  return {basis,sx:sy*aspect,sy}
}
export function matrixFor(F,lower=false){
  const vec=[...F.basis.map(e=>scale(e,-1)),F.u]
  // Work in the rotated system with the observer in the x-z half-plane.
  const s=Math.sin(F.psi), c=Math.cos(F.psi)
  return new T.Matrix4().fromArray(vec.flatMap(v=>{
    const [x,y,z,t]=lower?F.m.lower(v):v
    return [c*x+s*y,c*y-s*x,z,t]
  }))
}
// Express four conserved covector components in detector coordinates.
// The columns of the returned matrices are the four forms (x, y, 1, norm).
// WebGL rounds uniforms to float. Send the residual as a second matrix.
function detector(u,F,basis,pitch){
  const a=F.a, r=F.r, s=Math.sin(F.theta), c=Math.cos(F.theta)
  const R=Math.hypot(r,a),p=u.uP.value.elements
  const rows=[[],[],[],[]]
  for(let k=0;k<4;k++){
    const e=-p[4*k+3],l=R*p[4*k+1]
    rows[0].push(e)
    rows[1].push(a*(a*e-s*l))
    rows[2].push(R*c*p[4*k]-r*s*p[4*k+2])
    rows[3].push(l-a*s*e)
  }
  const co=rows.flatMap(v=>[dot(v,basis[0])*pitch,dot(v,basis[1])*pitch,dot(v,basis[2]),v[3]])
  const tail=x=>x-Math.fround(x)
  u.uRayHigh.value.fromArray(co)
  u.uRayLow.value.fromArray(co.map(tail))
  const eye=1/r,horizon=1/landmarks(a).outer
  u.uRayOrigin.value.set(eye,tail(eye),horizon,tail(horizon))
  u.uRayCos.value.set(c,tail(c))
  u.uRayScale.value.set(pitch*pitch,tail(pitch*pitch),a*a,tail(a*a))
}
export const common=base, traceCode=[sensor,transport,critical,flow].join('\n')
export class Optics {
  constructor(canvas) {
    const renderer=this.renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',alpha:false,antialias:false,stencil:false,depth:false,preserveDrawingBuffer:false})
    const gl=this.gl=renderer.getContext()
    if(!gl.getExtension('EXT_color_buffer_float'))throw new Error('Floating point render targets are unavailable.')
    this.full=new T.Mesh(new T.BufferGeometry())
    this.full.geometry.setDrawRange(0,3)
    this.full.frustumCulled=false
    this.cam=new T.Camera()
    this.u=uniforms({uK:null,uP:null,uEye:new T.Vector4(),uHole:new T.Vector4(),uSpan:new T.Vector2(),
      uRayOrigin:new T.Vector4(),uRayCos:new T.Vector2(),
      uRayHigh:new T.Matrix4(),uRayLow:new T.Matrix4(),uRayScale:new T.Vector4(),
      uTraceSize:new T.Vector2(),uView:new T.Matrix3(),uSize:new T.Vector2(),uMode:0,uSkyTime:false,uDisk:true,uStep:.18,uLimit:150})
    this.tracer=material([base,traceCode,trace].join('\n'),this.u)
    this.map=target(2,2,{count:4})
  }
  draw(mat,rt=null){
    this.full.material=mat
    this.renderer.setRenderTarget(rt)
    this.renderer.render(this.full,this.cam)
  }
  bind(F,camera,w,h,{mode=0,step=.18,limit=150,disk=true,timed=false}={}){
    const u=this.u, {outer,isco}=landmarks(F.a)
    u.uMode.value=mode
    u.uSkyTime.value=timed
    u.uEye.value.set(F.r,Math.cos(F.theta),Math.sin(F.theta),F.psi)
    u.uHole.value.set(F.a,outer,isco,F.t||0)
    u.uK.value=matrixFor(F)
    u.uP.value=matrixFor(F,true)
    u.uSize.value.set(w,h)
    u.uDisk.value=disk
    u.uStep.value=step
    u.uLimit.value=limit
    const {basis,sx,sy}=asView(camera,w/h)
    detector(u,F,basis,2*sy/h)
    u.uSpan.value.set(sx,sy)
    u.uView.value.fromArray(basis.flat())
  }
  trace(w,h,rt=this.map){
    this.u.uTraceSize.value.set(w,h)
    rt.setSize(w,h)
    this.draw(this.tracer,rt)
    return rt
  }
  read(rt=this.map,i=0){
    const {width:w,height:h}=rt
    const data=new Float32Array(w*h*4)
    this.renderer.readRenderTargetPixels(rt,0,0,w,h,data,undefined,i)
    return data
  }
}
