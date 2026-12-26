import * as T from 'three'
import {Pipeline} from './pipeline.js'
import {common,traceCode,material,target,uniforms,Optics} from './gpu.js'
import {createSky,spectralTexture} from './firmament.js'
import {Lantern} from './lantern.js'
import {stacked} from './experiments.js'
import spectrum from './glsl/spectrum.glsl'
import field from './glsl/field.glsl'
import sky from './glsl/sky.glsl'
import variable from './glsl/variable.glsl'
import ridge from './glsl/ridge.glsl'
import diskSource from './glsl/disk.glsl'
import arcade from './glsl/arcade.glsl'
import tide from './glsl/tide.glsl'
import sampling from './glsl/sampling.glsl'
import layers from './glsl/layers.glsl'
import light from './glsl/light.frag'
import study from './glsl/study.frag'
import reduce from './glsl/reduce.frag'
import grade from './glsl/grade.frag'

// Fixed luminous areas in the same normalised units for every observer.
// The outer lanterns have larger emitters. The ray bundle supplies the
// distance and aberration. The spectral integral supplies redshift.
const disk=diskSource.replace('// Insert arcade model',arcade)
const areas=[46,108,294,132,179,210,224,16400]
function pairSize(w,h){
  const vertical=stacked(w/h)
  return {vertical,x:vertical?w:Math.floor(w/2),y:vertical?Math.floor(h/2):h}
}
function traceSize(w,h,stride=w*h>450000?2:1){
  return stride>1?[Math.ceil(w/stride)+1,Math.ceil(h/stride)+1]:[w,h]
}
// A pair of clocks uses the same half-size buffers for both eyes. Keep
// those separate from the full image so that leaving the split does not
// evict and rebuild the caller's ray map, colour and six bloom levels.
function viewBuffers(map=target(2,2,{count:4})){
  const opts={type:T.HalfFloatType,filter:T.LinearFilter}
  const baseColor=target(2,2,opts),lampColor=target(2,2,{...opts,depthBuffer:true})
  const bloom=Array.from({length:6},()=>target(2,2,opts))
  return {map,baseColor,lampColor,bloom,dispose(){
    for(const rt of [map,baseColor,lampColor,...bloom])rt.dispose()
  }}
}
export class Universe extends Optics {
  // Draw the angular chart first. The title scene will replace it
  // in the same canvas, at exactly the same camera pose.
  chart({F,camera},w,h){
    const [a,b,c,d]=this.map.textures
    const pen=material(common+study,{...this.u,...uniforms({uSkyMap:a,uHit1:b,uHit2:c,uHit3:d})})
    this.renderer.setSize(w,h,false)
    this.bind(F,camera,w,h)
    this.trace(w,h)
    this.draw(pen)
    pen.dispose()
  }
  prepare(){
    // On restoration the old ray map still has disposal handlers for the
    // previous context. Resizing it would try to delete invalid GPU objects.
    if(this.single)this.map=target(2,2,{count:4})
    this.lastRayKey=null
    this.stillKey=null
    this.tides=null
    const linear=this.linear=this.renderer.extensions.has('OES_texture_float_linear')
    const u=this.u, [a,b,c,d]=this.map.textures
    Object.assign(u,uniforms({
      uSkyMap:a,uHit1:b,uHit2:c,uHit3:d,
      uTrue:false,uGrid:false,uPulse:1,uDetail:1,uLayers:5,uLampCount:0,uLampPower:new Float32Array(12),uLampEmission:new Float32Array(12),uLamps:Array.from({length:12},()=>new T.Vector4(0,0,0,0)),
      uScene:null,uExposure:1,uBloom:1,uFade:1,uFocus:new T.Vector2(),uFirst:true,uImage:null,uPixel:new T.Vector2()
    }))
    this.spectrum=(linear?'#define LINEAR_XYZ\n':'')+spectrum
    this.pipeline=Pipeline.supported(this)?
      new Pipeline(this,{spectrum:this.spectrum,field,ridge,variable,sky,disk,tide}):null
    this.light=this.pipeline?.illuminate??material([common,traceCode,this.spectrum,field,ridge,variable,sky,disk,sampling,layers,light].join('\n'),u)
    this.single=viewBuffers(this.map)
    this.pair=null
    this.selectView(this.single)
    this.sceneColor=this.baseColor
    this.reduce=material(common+reduce,u)
    this.grade=material(common+grade,u)
    // Keep a paused exposure in the same eight-bit format as the canvas.
    // Repainting the controls or changing only the clock scale must not
    // repeat the floating-point integration or the display transform.
    this.still=target(2,2,{type:T.UnsignedByteType})
    u.uStill={value:this.still.texture}
    this.present=material(common+`
      uniform sampler2D uStill;
      layout(location=0) out vec4 pixel;
      void main(){pixel=texelFetch(uStill,ivec2(gl_FragCoord.xy),0);}`,u)
    u.uScene.value=this.sceneColor.texture
    return this.compilePasses([...(this.pipeline?.shaders??[this.light]),this.tracer,this.grade,this.reduce,this.present])
  }
  async init(small=false,data=null,passes=this.prepare(),onSky){
    await new Promise(resolve=>setTimeout(resolve,0))
    this.firmament=createSky(this,small)
    Object.assign(this.u,this.firmament.uniforms)
    this.lamp=new Lantern(this,small)
    const lampReady=this.compilePasses([this.lamp.metal.material])
    if(this.pipeline&&data)this.pipeline.warm()
    onSky?.()
    const [files]=await Promise.all([data,passes,lampReady])
    if(files)this.spectrumData=files['spectra.f32']
    this.u.uSpectra.value=spectralTexture(this.spectrumData,this.linear)
  }
  async compilePasses(mats){
    if(!this.renderer.extensions.has('KHR_parallel_shader_compile'))return
    const group=new T.Group()
    for(const mat of mats)group.add(new T.Mesh(this.full.geometry,mat))
    await this.renderer.compileAsync(group,this.cam)
  }
  initTide({atlas,width,height}){
    this.stillKey=null
    const tex=new T.DataTexture(atlas,width,height,T.RGBAFormat,T.FloatType)
    tex.needsUpdate=true
    Object.assign(this.u,uniforms({uTissue:tex,uBaseDisk:false}))
    this.tides=this.pipeline?.tidal()??material(['#define TIDAL',common,traceCode,this.spectrum,field,ridge,variable,sky,disk,tide,sampling,layers,light].join('\n'),this.u)
  }
  illuminate(mat,rt){
    if(this.pipeline)this.pipeline.draw(mat,rt)
    else this.draw(mat,rt)
  }
  preparePair(){
    const pair=this.pair??=viewBuffers()
    const i=pair.prepared??0
    if(i>=2+pair.bloom.length)return
    const {width,height}=this.renderer.domElement
    const {x,y}=pairSize(width,height)
    const rt=i===0?pair.map:i===1?pair.baseColor:pair.bloom[i-2]
    if(i===0)rt.setSize(...traceSize(x,y))
    else rt.setSize(Math.max(2,x>>(i-1)),Math.max(2,y>>(i-1)))
    this.renderer.initRenderTarget(rt)
    pair.prepared=i+1
  }
  selectView(view){
    if(this.view===view)return
    this.view=view
    const {map,baseColor,lampColor,bloom}=view
    this.map=map
    this.baseColor=baseColor
    this.lampColor=lampColor
    this.bloom=bloom
    this.lastRayKey=this.stillKey=null
    this.useMap(map)
    bloom.forEach((rt,i)=>this.u['uB'+i]={value:rt.texture})
  }
  useMap(rt){
    const [a,b,c,d]=rt.textures,u=this.u
    u.uSkyMap.value=a;u.uHit1.value=b;u.uHit2.value=c;u.uHit3.value=d
  }
  render(cfg){
    const {F,camera,w,h,step=.16,limit=164,disk=true,trueLight=false,grid=false,
      detail=1,lamps=[],pulse=1,exposure=1,bloom=1,fade=1}=cfg
    const u=this.u
    if(!cfg.viewport){
      const canvas=this.renderer.domElement
      if(canvas.width!==w||canvas.height!==h){
        this.renderer.setSize(w,h,false)
        this.pair?.dispose()
        this.pair=null
      }
      this.selectView(cfg.remote?(this.pair??=viewBuffers()):this.single)
    }
    if(cfg.remote){
      // Same context, different events and ray maps. Only the final
      // pass is scissored. Reuse equally sized offscreen buffers and
      // give the odd pixel, if any, to the second viewport.
      const {vertical,x,y}=pairSize(w,h)
      const common={w:x,h:y,step,limit,detail,stride:cfg.stride}
      this.render({...cfg,...common,remote:null,viewport:[0,h-y,x,y]})
      this.render({...cfg.remote,...common,viewport:vertical?[0,0,w,h-y]:[x,0,w-x,h]})
      return
    }
    const showLamp=cfg.companion!==false && this.lamp.visible(camera,w/h,cfg.companionYaw)
    u.uTrue.value=trueLight
    u.uGrid.value=grid
    u.uDetail.value=detail
    u.uLampCount.value=Math.min(12,lamps.length)
    u.uLayers.value=detail>0?5:3
    u.uPulse.value=pulse
    u.uExposure.value=exposure
    u.uBloom.value=bloom
    u.uFade.value=fade
    u.uFocus.value.set(cfg.focus??0,cfg.defocus??0)
    u.uLamps.value.forEach((v,i)=>{
      const l=lamps[i]
      if(!l){v.set(0,0,0,0);return}
      v.set(...l.d,l.g)
      u.uLampEmission.value[i]=(l.em??F.t)-F.t
      const weight=l.area??(l.n?1.6:areas[l.index??i]??1)
      u.uLampPower.value[i]=(l.amp??1)*(trueLight?1:weight)/Math.max(l.n?.09:.0001,l.beam??1)
    })
    if(showLamp)this.lamp.capture({...cfg,disk})
    const tidal=!!cfg.tidal
    if(tidal&&!this.tides)this.initTide(cfg.tidal)
    if(tidal)u.uBaseDisk.value=disk
    const traceDisk=disk||tidal
    const rayStep=tidal?Math.min(.068,step):step
    const rayLimit=tidal?Math.max(384,limit):limit
    this.bind(F,camera,w,h,{step:rayStep,limit:rayLimit,disk:traceDisk,timed:true})
    const [tw,th]=traceSize(w,h,cfg.stride)
    u.uTraceSize.value.set(tw,th)
    // The Kerr metric is stationary. For the same event geometry the
    // same light paths, including delays, serve both photometric modes.
    // Emission time still changes with the receiver clock in the next pass.
    const rayKey=[w,h,tw,th,F.a,F.r,F.theta,F.psi,...F.u,...F.basis.flat(),
      camera.yaw,camera.pitch,camera.roll,camera.fov,rayStep,rayLimit,traceDisk].join('|')
    // Include every lighting and presentation input, including the lamp
    // phases. Elapsed proper time and mass only change the clock readout
    // at a fixed event. The two clock views share offscreen buffers.
    const stillKey=cfg.still&&!cfg.viewport?JSON.stringify([
      rayKey,F.t,tidal,disk,trueLight,grid,detail,pulse,exposure,bloom,fade,
      cfg.focus,cfg.defocus,showLamp,showLamp&&[cfg.time,cfg.companionYaw],
      u.uLampCount.value,u.uLampPower.value,u.uLampEmission.value,u.uLamps.value
    ]):null
    if(stillKey&&this.stillKey===stillKey){
      this.draw(this.present)
      return
    }
    this.stillKey=null
    if(rayKey!==this.lastRayKey){
      this.trace(tw,th)
      this.lastRayKey=rayKey
    }
    const samples=showLamp && w*h<=2400000 && detail>0?4:0
    this.sceneColor=showLamp?this.lampColor:this.baseColor
    u.uScene.value=this.sceneColor.texture
    if(this.sceneColor.samples!==samples){
      this.sceneColor.dispose()
      this.sceneColor.samples=samples
    }
    this.sceneColor.setSize(w,h)
    this.illuminate(tidal?this.tides:this.light,this.sceneColor)
    if(showLamp)this.lamp.draw(cfg)
    if(stillKey){
      this.still.setSize(w,h)
      this.finish(w,h,null,this.still)
      this.stillKey=stillKey
      this.draw(this.present)
    }else this.finish(w,h,cfg.viewport)
  }
  finish(w,h,viewport,output=null){
    const u=this.u
    if(!u.uTrue.value){
      let last=this.sceneColor
      for(const rt of this.bloom){
        rt.setSize(Math.max(2,last.width>>1),Math.max(2,last.height>>1))
        u.uPixel.value.set(1.35/last.width,1.35/last.height)
        u.uImage.value=last.texture
        u.uFirst.value=last===this.sceneColor
        this.draw(this.reduce,rt)
        last=rt
      }
    }
    if(viewport){
      const r=this.renderer
      r.setRenderTarget(null)
      r.setViewport(...viewport)
      r.setScissor(...viewport)
      r.setScissorTest(true)
      this.draw(this.grade)
      r.setScissorTest(false)
      r.setViewport(0,0,r.domElement.width,r.domElement.height)
    }else this.draw(this.grade,output)
  }
}
