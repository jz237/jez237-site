import * as T from 'three'
import {common,traceCode,material,target,uniforms,Optics} from './gpu.js'
import {createSky} from './firmament.js'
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
import light from './glsl/light.frag'
import study from './glsl/study.frag'
import reduce from './glsl/reduce.frag'
import grade from './glsl/grade.frag'

// Fixed luminous areas in the same normalised units for every observer.
// The outer lanterns have larger emitters. The ray bundle supplies the
// distance and aberration. The spectral integral supplies redshift.
const disk=diskSource.replace('// Insert arcade model',arcade)
const areas=[46,108,294,132,179,210,224,16400]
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
  async init(small=false){
    this.lastRayKey=null
    this.tides=null
    this.firmament=await createSky(this,small)
    const u=this.u, [a,b,c,d]=this.map.textures
    Object.assign(u,this.firmament.uniforms,uniforms({
      uSkyMap:a,uHit1:b,uHit2:c,uHit3:d,
      uTrue:false,uGrid:false,uPulse:1,uDetail:1,uLayers:5,uLampCount:0,uLampPower:new Float32Array(12),uLampEmission:new Float32Array(12),uLamps:Array.from({length:12},()=>new T.Vector4(0,0,0,0)),
      uScene:null,uExposure:1,uBloom:1,uFade:1,uFocus:new T.Vector2(),uFirst:true,uImage:null,uPixel:new T.Vector2()
    }))
    this.spectrum=(this.firmament.linear?'#define LINEAR_XYZ\n':'')+spectrum
    this.light=material([common,traceCode,this.spectrum,field,ridge,variable,sky,disk,light].join('\n'),u)
    const opts={type:T.HalfFloatType,filter:T.LinearFilter}
    this.baseColor=target(2,2,opts)
    this.sceneColor=this.baseColor
    this.lampColor=target(2,2,{...opts,depthBuffer:true})
    this.lamp=new Lantern(this,small)
    this.bloom=Array.from({length:6},()=>target(2,2,opts))
    this.reduce=material(common+reduce,u)
    this.grade=material(common+grade,u)
    this.bloom.forEach((t,i)=>u['uB'+i]={value:t.texture})
    u.uScene.value=this.sceneColor.texture
  }
  async compilePasses(mats){
    if(!this.renderer.extensions.has('KHR_parallel_shader_compile'))return
    const group=new T.Group()
    for(const mat of mats)group.add(new T.Mesh(this.full.geometry,mat))
    await this.renderer.compileAsync(group,this.cam)
  }
  initTide({atlas,width,height}){
    const tex=new T.DataTexture(atlas,width,height,T.RGBAFormat,T.FloatType)
    tex.needsUpdate=true
    Object.assign(this.u,uniforms({uTissue:tex,uBaseDisk:false}))
    this.tides=material(['#define TIDAL',common,traceCode,this.spectrum,field,ridge,variable,sky,disk,tide,light].join('\n'),this.u)
  }
  useMap(rt){
    const [a,b,c,d]=rt.textures,u=this.u
    u.uSkyMap.value=a;u.uHit1.value=b;u.uHit2.value=c;u.uHit3.value=d
  }
  render(cfg){
    const {F,camera,w,h,step=.16,limit=164,disk=true,trueLight=false,grid=false,
      detail=1,lamps=[],pulse=1,exposure=1,bloom=1,fade=1}=cfg
    const u=this.u
    if(!cfg.viewport&&(this.renderer.domElement.width!==w||this.renderer.domElement.height!==h))this.renderer.setSize(w,h,false)
    if(cfg.remote){
      // Same context, different events and ray maps. Only the final
      // pass is scissored. Reuse equally sized offscreen buffers and
      // give the odd pixel, if any, to the second viewport.
      const vertical=stacked(w/h)
      const x=vertical?w:Math.floor(w/2),y=vertical?Math.floor(h/2):h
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
    const stride=cfg.stride??(w*h>450000?2:1)
    const tw=stride>1?Math.ceil(w/stride)+1:w,th=stride>1?Math.ceil(h/stride)+1:h
    u.uTraceSize.value.set(tw,th)
    // The Kerr metric is stationary. For the same event geometry the
    // same light paths, including delays, serve both photometric modes.
    // Emission time still changes with the receiver clock in the next pass.
    const rayKey=[w,h,tw,th,F.a,F.r,F.theta,F.psi,...F.u,...F.basis.flat(),
      camera.yaw,camera.pitch,camera.roll,camera.fov,rayStep,rayLimit,traceDisk].join('|')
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
    this.draw(tidal?this.tides:this.light,this.sceneColor)
    if(showLamp)this.lamp.draw(cfg)
    this.finish(w,h,cfg.viewport)
  }
  finish(w,h,viewport){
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
    }else this.draw(this.grade)
  }
}
