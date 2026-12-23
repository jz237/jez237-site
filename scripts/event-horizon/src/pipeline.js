import * as T from 'three'
import {material,target,uniforms,common,traceCode} from './gpu.js'
import sensor from './glsl/sensor.glsl'
import transport from './glsl/transport.glsl'
import sampling from './glsl/sampling.glsl'
import layers from './glsl/layers.glsl'
import gathering from './glsl/gather.frag'
import background from './glsl/background.frag'
import illuminate from './glsl/illuminate.frag'
import compose from './glsl/compose.frag'

// Eight full-precision outputs separate ray integration, celestial
// filtering and disk transfer. The driver can compile them concurrently.
// The ordinary four-target ray map remains the input on both paths.
export class Pipeline {
  static supported({renderer,gl}){
    if(gl.getParameter(gl.MAX_DRAW_BUFFERS)<8||gl.getParameter(gl.MAX_COLOR_ATTACHMENTS)<8||
       gl.getParameter(gl.MAX_TEXTURE_SIZE)<8192||gl.getParameter(gl.MAX_VIEWPORT_DIMS).some(n=>n<8192))return false
    // Some GPUs expose eight outputs but limit the total bits per pixel.
    const probe=target(2,2,{count:8})
    const previous=renderer.getRenderTarget()
    try{
      renderer.setRenderTarget(probe)
      return gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE
    }catch{
      return false
    }finally{
      renderer.setRenderTarget(previous)
      probe.dispose()
    }
  }
  constructor(gpu,{spectrum,field,ridge,variable,sky,disk,tide}){
    this.gpu=gpu
    const u=gpu.u
    const make=(...parts)=>material(parts.join('\n'),u)
    const grouped=(...parts)=>{
      const mat=make(...parts)
      mat.defines.GROUPED=1
      mat.depthTest=true
      return mat
    }
    this.gather=grouped(common,traceCode,sampling,gathering)
    this.gather.defines.CAPTURE_RAYS=1
    this.background=grouped(common,sensor,spectrum,field,ridge,variable,sky,background)
    const surface=[common,sensor,transport,spectrum,field,'uniform bool uTrue;',disk]
    this.illuminate=grouped(...surface,layers,illuminate)
    this.tidal=()=>grouped('#define TIDAL',...surface,ridge,tide,layers,illuminate)
    this.compose=make(common,compose)

    // Interpolating uv again in a shifted viewport can change the last
    // bit. Save the exact ordinate of each row from the full viewport.
    this.rows=target(1,4096)
    this.columns=target(4096,1)
    this.sensor=make(common,`
      layout(location=0) out vec4 coord;
      void main(){coord=vec4(uv,dFdx(uv.x),dFdy(uv.y));}`)

    // Keep both derivatives from the original pixel quad before the
    // depth test removes neighbours. A depth of 0, .5 or 1 admits the
    // centre only, the first four extra taps, or both groups of four.
    const maskCode=`
      void writeMask(ivec2 p){
        float n=texelFetch(uActive,p,0).y;
        gl_FragDepth=n>5.?1.:n>1.?.5:0.;
      }`
    this.axesPass=grouped(common,sensor,maskCode,`
      uniform sampler2D uCenterSky;
      layout(location=0) out vec4 xAxis;
      layout(location=1) out vec4 yAxis;
      void main(){
        ivec2 p=ivec2(gl_FragCoord.xy);
        writeMask(p);
        vec3 sky=texelFetch(uCenterSky,p,0).xyz;
        xAxis=vec4(dFdx(sky),uv.x);
        yAxis=vec4(dFdy(sky),texelFetch(uRows,ivec2(0,p.y+uRow),0).y);
      }`)
    this.mask=grouped(common,sensor,maskCode,`
      layout(location=0) out vec4 unused;
      void main(){writeMask(sensorPixel());unused=vec4(0.);}`)
    this.mask.colorWrite=false
    for(const mat of [this.mask,this.axesPass]){
      mat.depthWrite=true
      mat.depthFunc=T.AlwaysDepth
    }
    this.shaders=[this.illuminate,this.gather,this.background,this.compose,this.mask,this.axesPass,this.sensor]
    this.hits=target(2,2,{count:8})
    this.axes=target(2,2,{count:2})
    this.primary=target(2,2)
    this.sky=target(2,2)
    this.first=target(2,2)
    this.extra=target(2,2,{count:8})
    this.subsky=target(2,2)
    this.five=target(2,2)
    this.nine=target(2,2)
    this.center=[this.hits,this.axes,this.primary,this.sky,this.first]
    this.expanded=[this.extra,this.subsky,this.five,this.nine]
    const [uCenterFront,,,,,uCenterSky,,uWidths]=this.hits.textures
    const [uDx,uDy]=this.axes.textures
    Object.assign(u,uniforms({
      uRows:this.rows.texture,uColumns:this.columns.texture,uDx,uDy,uCenterFront,uCenterSky,uWidths,
      uFront:null,uBack:null,uThird:null,uFourth:null,uFifth:null,uSky:null,uExtra:null,
      uTap:0,uRow:0,uActive:null,uPrimary:null,uBg:null,
      uFirstSum:this.first.texture,uFive:this.five.texture,uNine:this.nine.texture
    }))
  }
  warm(){
    // The first draw fixes the output layout on ANGLE. Overlap this
    // specialization with compilation of the disk and lamp programs.
    this.gpu.draw(this.gather,this.hits)
  }
  resize(w,h){
    // Reuse a strip across the whole frame and across lamp reflections.
    // The height is even so that no derivative quad crosses a strip edge.
    // Allow room for the reflection map and both halves of the clock
    // view. Free most of the extra storage after leaving Ultra.
    const screen=this.gpu.u.uMode.value===0
    // At Ultra, larger strips keep the GPU busy between draw calls.
    const strips=w*h>4194304?10:12
    const needed=Math.max(65536,Math.ceil(w*h/strips)+w)
    const shrink=screen&&needed<this.budget/2
    const width=Math.max(w+(w&1),this.gpu.lamp.env.width,shrink?0:this.width||0)
    this.budget=Math.max(shrink?0:this.budget||0,needed)
    const height=Math.min(4096,2*Math.max(1,Math.floor(this.budget/(width*2))))
    if(this.width===width&&this.height===height)return
    this.width=width
    this.height=height
    this.depth?.dispose()
    this.moreDepth?.dispose()
    this.depth=new T.DepthTexture(width,height)
    this.moreDepth=new T.DepthTexture(2*width,2*height)
    for(const rt of this.center)rt.setSize(width,height)
    for(const rt of [this.axes,this.primary]){
      rt.depthBuffer=true
      rt.depthTexture=this.depth
    }
    for(const rt of this.expanded){
      rt.setSize(2*width,2*height)
      rt.depthBuffer=true
      rt.depthTexture=this.moreDepth
    }
  }
  bindHits({textures}){
    const {u}=this.gpu
    u.uFront.value=textures[0]
    u.uBack.value=textures[1]
    u.uThird.value=textures[2]
    u.uFourth.value=textures[3]
    u.uFifth.value=textures[4]
    u.uSky.value=textures[5]
    u.uExtra.value=textures[6]
  }
  draw(mat,rt){
    const {gpu}=this,{u,renderer}=gpu
    const w=rt.width,h=rt.height
    this.resize(w,h)
    this.rows.viewport.set(0,0,w,h)
    gpu.draw(this.sensor,this.rows)
    if(w&1){
      this.columns.viewport.set(0,0,w,h)
      gpu.draw(this.sensor,this.columns)
    }
    const detailed=u.uMode.value===0&&u.uDetail.value>0
    const clear=renderer.autoClear
    renderer.autoClear=false
    try{
      for(let y=0;y<h;y+=this.height){
        u.uRow.value=y
        const rows=Math.min(this.height,h-y)
        for(const buf of this.center)buf.viewport.set(0,-y,w,h)
        // For an odd edge, store the helper fragment in the other half
        // of its derivative quad. Resolve only the real viewport below.
        this.hits.viewport.set(0,-y,w+(w&1),h+(h&1))
        for(const buf of this.expanded)buf.viewport.set(0,0,2*w,2*rows)
        this.centerRay(mat,detailed)
        if(detailed){
          // Each original pixel maps to a 2x2 quad. Adjacent lanes now
          // follow similar paths through the expensive integration loop.
          u.uTap.value=1
          gpu.draw(this.mask,this.subsky)
          this.bindHits(this.extra)
          u.uBg.value=this.subsky.texture
          this.group(mat,this.five)
          u.uTap.value=5
          this.group(mat,this.nine)
        }
        rt.scissor.set(0,y,w,rows)
        rt.scissorTest=true
        gpu.draw(this.compose,rt)
      }
    }finally{
      rt.scissorTest=false
      rt.scissor.set(0,0,w,h)
      renderer.autoClear=clear
      u.uRow.value=0
      u.uTap.value=0
    }
  }
  centerRay(mat,detailed){
    const {gpu}=this,{u}=gpu
    u.uTap.value=0
    u.uActive.value=null
    gpu.draw(this.gather,this.hits)
    u.uActive.value=this.hits.textures[6]
    this.bindHits(this.hits)
    if(detailed)gpu.draw(this.axesPass,this.axes)
    gpu.draw(this.background,this.sky)
    u.uBg.value=this.sky.texture
    if(detailed&&mat===this.illuminate){
      u.uTap.value=-1
      u.uPrimary.value=null
      gpu.draw(mat,this.primary)
      u.uTap.value=0
    }
    u.uPrimary.value=this.primary.texture
    gpu.draw(mat,this.first)
  }
  group(mat,output){
    const {gpu}=this
    gpu.draw(this.gather,this.extra)
    gpu.draw(this.background,this.subsky)
    gpu.draw(mat,output)
  }
}
