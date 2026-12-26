import * as T from 'three'
import {Journey,clamp,ease,smooth,lerp,lands,terrain,levelY,SEA,SQUARE,BOX,DRUM,BELL} from './world.js'
import {group,V,C,mesh,shape,surfaceSet} from './forms.js'
import {Keeper} from './keeper.js'
import {Leviathan} from './whale.js'
import {Lantern} from './beacon.js'
import {makeIsland,makeStacks} from './islands.js'
import {landmarks} from './landmarks.js'
import {fullV,Sea,Air} from './sea.js'
import {Retro} from './retro.js'
import {materialSet,skyPlates,landPlates} from './plates.js'
import {botany} from './botany.js'
import {geology} from './geology.js'
import {Detail} from './detail.js'
import {Negative,makeProbe,frameSun} from './photography.js'
import {Still} from './still.js'
import {Mirror} from './reflect.js'
import composite from './composite.glsl'
const {sin,cos,PI,abs,max,min,round}=Math
const later=()=>new Promise(res=>threaded?setTimeout(res,1):requestAnimationFrame(res))
import {Lens} from './lens.js'
const threaded=typeof document==='undefined'
class Stage{
  constructor(low,tex,compact){
    this.detail=new Detail(compact)
    this.low=low;this.tex=tex;this.scene=new T.Scene();this.dynamic=[];this.camera=new T.PerspectiveCamera(35,1,.08,260)
    this.time={value:0};this.m=surfaceSet(low,tex,this.time);this.islands=[]
    this.sun=new T.DirectionalLight(low?'#ffe4b7':'#ffe1ab',low?2.01:4.21)
    this.sun.position.set(6,9,-5)
    this.scene.add(this.sun,this.sun.target)
    const hemi=new T.HemisphereLight(low?'#fff5e2':'#b6ddff',low?'#ca9377':'#618087',low?1.51:1.07)
    this.hemi=hemi;this.scene.add(hemi)
    const fill=new T.DirectionalLight(low?'#b5b9f9':'#fbe0ba',low?.56:.79)
    fill.position.set(-4,6,4);this.fill=fill;this.scene.add(fill)
    this.fogDay=C(low?'#b4d6d3':'#92acb5');this.fogNight=C('#274459')
    this.skyDay=C('#b6ddff');this.skyNight=C('#77cadf')
    if(!low){
      const d=this.sun
      d.castShadow=true
      d.shadow.mapSize.setScalar(compact?1024:2048)
      d.shadow.bias=-.00032;d.shadow.normalBias=.026;d.shadow.radius=2.3
      Object.assign(d.shadow.camera,{left:-15,right:15,top:13,bottom:-13,near:.41,far:64})
      d.shadow.camera.updateProjectionMatrix()
      this.scene.environment=tex.env
      this.scene.environmentIntensity=.31
    }
    this.scene.fog=new T.Fog(low?'#b4d6d3':'#92acb5',5,85)
    if(!low){geology(this);botany(this)}
    this.sea=new Sea(this)
    this.air=new Air(this)
    this.keeper=new Keeper(this);if(!low)this.detail.rig(this.keeper.rig);this.lantern=new Lantern(this)
  }
  async assemble(){
    let last=performance.now()
    for(let p of lands){
      if(p.kind==='box')continue
      this.islands.push({p,g:makeIsland(this,p)})
      if(performance.now()-last>5){await later();last=performance.now()}
    }
    this.stacks=makeStacks(this)
    await later()
    this.marks=landmarks(this)
    await later()
    this.animal=new Leviathan(this)
  }
  update(s,v){
    this.time.value=s.time
    const {camera,low,sun}=this
    camera.aspect=v.aspect;camera.fov=low?39:34
    const arm=.5*v.height/Math.tan(PI*camera.fov/360)
    const x=v.x,y=v.y,ax=v.azimuth,el=v.elevation
    camera.near=max(.035,arm*.0025);camera.far=max(260,arm*3.2)
    camera.position.set(x+arm*sin(ax)*cos(el),Math.max(SEA+.63,y+arm*sin(el)),v.z+arm*cos(ax)*cos(el))
    camera.lookAt(x,y,v.z);camera.updateProjectionMatrix()
    sun.position.set(x+11,y+18,-14);sun.target.position.set(x,y-1,0)
    const far=s.rise
    this.scene.fog.near=arm-1.65
    this.scene.fog.far=arm+(low?59:112)+far*19
    if(!low){
      this.scene.fog.color.copy(this.fogDay).lerp(this.fogNight,s.night)
      this.hemi.color.copy(this.skyDay).lerp(this.skyNight,s.night)
      this.hemi.intensity=.912-s.night*.19
      this.fill.intensity=.784-.51*s.night
      this.scene.environmentIntensity=(.48-.274*s.night)
      sun.intensity=lerp(5.05,4.12,far)*(1-.77*s.night)
      frameSun(sun,v)
    }
    for(let {g,p} of this.islands){
      g.visible=abs(p.x-x)<max(v.width*(.81+abs(ax)),9)+p.w+4
      g.position.y=levelY(p,s.time,s.mill)+(p.i===0?s.carryHeight:0)
    }
    for(let g of this.stacks)g.visible=abs(g.position.x-x)<v.width*1.45+66
    for(let g of this.marks)g.visible=abs(g.position.x-x)<v.width*.94+8
    this.keeper.update(s);this.lantern.update(s,v)
    this.sea.update(v,s);this.air.update(v,s);this.animal?.update(s,v)
    for(let fn of this.dynamic)fn(s,v)
  }
}
export class Director{
  constructor(canvas,mobile){
    this.canvas=canvas;this.view=new Lens();this.lowPower=mobile??matchMedia('(pointer:coarse)').matches
    this.retro=[new Retro(0),new Retro(1),new Retro(2)]
    this.pixelRatio=1;this.loaded=0;this.error=''
    this.stages={};this.frameNumber=0;this.quality='auto';this.scale=1
    const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false})
    if(!gl){this.ctx=canvas.getContext('2d',{alpha:false});this.error='WebGL 2 unavailable';return}
    let r=this.r=new T.WebGLRenderer({canvas,context:gl,alpha:false,antialias:false,powerPreference:'high-performance'})
    r.autoClear=true
    r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
    this.hdr=r.extensions.has('EXT_color_buffer_float')
    const hdr=this.hdr?T.HalfFloatType:T.UnsignedByteType
    this.mirror=new Mirror(hdr)
    this.still=new Still(this.lowPower,this.hdr)
    this.modernRT=new T.WebGLRenderTarget(32,32,{type:hdr,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,samples:0})
    this.earlyRT=new T.WebGLRenderTarget(32,32,{minFilter:T.NearestFilter,magFilter:T.NearestFilter})
    const q=this.u={
      front:{value:null},back:{value:null},frontKind:{value:0},backKind:{value:0},fade:{value:0},t:{value:0},aspect:{value:1},pixel:{value:new T.Vector2()},centre:{value:new T.Vector2()},
      shutter:{value:new T.Vector4(1,.965926,.258819,0)},divider:{value:-1},grain:{value:.009},bloom:{value:1}
    }
    this.negative=new Negative(this.modernRT,q,this.lowPower)
    this.retroTex=this.retro.map(p=>{
      const a=new T.CanvasTexture(p.canvas);a.colorSpace=T.NoColorSpace
      a.magFilter=a.minFilter=T.NearestFilter;a.generateMipmaps=false
      return a
    })
    this.scene=new T.Scene();this.ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
    this.quad=mesh(this.scene,'plane',new T.ShaderMaterial({uniforms:q,vertexShader:fullV,fragmentShader:composite,depthTest:false,depthWrite:false}))
    this.quad.frustumCulled=false
  }
  async load(s,progress=()=>{}){
    if(!this.r)return
    const tex={}
    try{
      await materialSet(skyPlates,tex,this.lowPower)
      this.loaded=1;progress(2)
      const first=new Stage(true,tex,this.lowPower)
      await first.assemble();this.stages[3]=first
      this.loaded=2;progress(3);await later()
      await materialSet(landPlates,tex,this.lowPower)
      this.loaded=3
      if(this.hdr)tex.env=makeProbe(this.r,tex,this.lowPower)
      else{
        tex.env=tex.sound.clone()
        tex.env.mapping=T.EquirectangularReflectionMapping
        tex.env.needsUpdate=true
      }
      await later()
      const last=new Stage(false,tex,this.lowPower)
      await last.assemble()
      this.loaded=4;progress(4)
      for(let [index,stage] of [[3,first],[4,last]]){
        const dummy=new Journey(),lens=new Lens(),renderer=this.r
        dummy.start();dummy.era=index
        for(const x of [196,5.5]){
          dummy.hero.x=x
          if(x===5.5){dummy.phase='reveal';dummy.t=9;dummy.tick(.01)}
          dummy.hero.glide=x===196
          stage.keeper.spread=x===196?1:0
          lens.frame(dummy,this.aspect,.016,true);stage.detail.update(lens,this.quality,this.scale);stage.update(dummy,lens)
          renderer.shadowMap.enabled=index===4&&this.quality!=='light'
          const rt=index===4?this.modernRT:this.earlyRT
          renderer.setRenderTarget(rt)
          const work=renderer.compileAsync(stage.scene,stage.camera)
          renderer.setRenderTarget(null)
          await work;await later()
          renderer.setRenderTarget(rt)
          renderer.render(stage.scene,stage.camera)
          if(index===4&&x===196){
            this.negative.expose(renderer,this.ortho,stage,lens,dummy,this.quality!=='light')
            this.mirror.paint(renderer,stage,lens,this.lowPower,this.quality!=='light')
          }
          renderer.setRenderTarget(null)
          await later()
        }
        this.stages[index]=stage
      }
      for(let i of [1,2]){const demo=new Journey();demo.era=i;this.draw(demo,0,true)}
      this.loaded=5
    }catch(err){this.error=String(err);console.error(err)}
  }
  size(width,height,deviceRatio=globalThis.devicePixelRatio||1){
    const cheap=this.quality==='light'
    const dpr=min(deviceRatio,this.quality==='fine'?2:this.lowPower?1.55:1.4)
    const ratio=Math.min(dpr,Math.sqrt((this.lowPower?2230000:5250000)/(width*height)))
    this.pixelRatio=ratio
    if(this.aspect!==width/height&&this.retroTex)for(const tex of this.retroTex)tex.dispose()
    this.aspect=width/height
    const w=this.w=round(width*ratio),h=this.h=round(height*ratio)
    if(this.r){
      this.still.reset()
      if(this.canvas.width!==w||this.canvas.height!==h)this.r.setSize(w,h,false);this.u.aspect.value=width/height;this.u.pixel.value.set(1/w,1/h)
      let ww=round(min(w,451*this.aspect))
      this.earlyRT.setSize(ww,round(ww/this.aspect))
      const quality=cheap?.68:this.quality==='fine'?1:this.scale*(this.lowPower?.83:1)
      this.modernRT.setSize(round(w*quality),round(h*quality))
      this.negative.resize(this.modernRT)
      this.mirror.resize(this.modernRT.width,this.modernRT.height,this.lowPower)
      this.modernRT.samples=this.hdr&&!this.lowPower&&!cheap?2:0
    }else{this.canvas.width=w;this.canvas.height=h}
  }
  paint(s,i){
    const v=this.view
    if(i<3||!this.stages[i]){
      const k=min(i,2)
      this.retro[k].paint(s,v)
      const tex=this.retroTex[k];tex.needsUpdate=true
      return tex
    }
    const stage=this.stages[i],r=this.r,rt=i===3?this.earlyRT:this.modernRT
    stage.detail.update(v,this.quality,this.scale)
    stage.update(s,v)
    r.shadowMap.enabled=i===4&&this.quality!=='light'
    if(i===4)this.mirror.paint(r,stage,v,this.lowPower,this.quality!=='light'&&this.scale>.57)
    if(i===4)this.still.sample(this,stage,s)
    r.setRenderTarget(rt);r.render(stage.scene,stage.camera)
    if(i===4)this.negative.expose(r,this.ortho,stage,v,s,this.quality!=='light'&&this.scale>.57)
    return rt.texture
  }
  draw(s,dt,snap=false){
    const v=this.view
    if(dt!==null)v.frame(s,this.aspect||1.7,dt,snap||this.frameNumber++===0)
    const t=s.era,i=v.compare?v.sideR:Math.floor(t),j=v.compare?v.sideL:Math.min(4,i+1),frac=v.compare?1:t-i
    if(!this.r){
      const c=this.ctx;c.imageSmoothingEnabled=false
      c.drawImage(this.retro[min(2,round(t))].paint(s,v),0,0,this.w,this.h)
      return
    }
    if(this.still.begin(this,s))return
    const u=this.u
    const p=this.paint(s,i)
    const q=frac>0?this.paint(s,j):p
    u.front.value=p;u.back.value=q
    u.frontKind.value=i<3||this.stages[i]?i:2;u.backKind.value=j<3||this.stages[j]?j:2
    u.divider.value=v.compare?v.divider:-1
    u.fade.value=frac;u.t.value=s.time
    if(this.still.active)return this.still.composite(this)
    this.r.setRenderTarget(null)
    this.r.render(this.scene,this.ortho)
  }
}
