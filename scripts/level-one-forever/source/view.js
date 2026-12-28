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
import {surveyRock} from './relief.js'
import {ivyAtDistance,ivyLight} from './garden.js'
import {Detail} from './detail.js'
import {Negative,makeProbe,frameSun} from './photography.js'
import {Still} from './still.js'
import {prime,drained} from './preflight.js'
import {Mirror} from './reflect.js'
import {Lookout} from './lookout.js'
import {aimAt} from './pin.js'
import {handoff,motionScale,TransferCheck} from './cadence.js'
import {placeScene} from './dispatch.js'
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
    if(!low){geology(this);botany(this);ivyLight(this)}
    this.sea=new Sea(this)
    this.air=new Air(this)
    if(!low)this.lookout=new Lookout(this,compact)
    this.keeper=new Keeper(this);if(!low)this.detail.rig(this.keeper.rig);this.lantern=new Lantern(this)
  }
  async assemble(){
    let last=performance.now()
    this.coast=group(this.scene)
    const start=this.scene.children.length
    for(let p of lands){
      if(p.kind==='box')continue
      this.islands.push({p,g:makeIsland(this,p)})
      if(performance.now()-last>5){await later();last=performance.now()}
    }
    this.stacks=makeStacks(this)
    await later()
    this.marks=landmarks(this)
    // Keep every static landmark in one shore coordinate system. As we leave
    // the inlet, the arches, quay and wave field all recede together.
    for(const root of this.scene.children.slice(start)){
      if(root!==this.islands[0].g&&!root.userData.rider)this.coast.add(root)
    }
    await later()
    this.animal=new Leviathan(this)
    if(!this.low){ivyAtDistance(this);this.detail.coast(this.scene);this.detail.silhouettes(this.sun)}
  }
  update(s,v){
    this.time.value=s.ambient??s.time
    const {camera,low,sun}=this
    camera.aspect=v.aspect;camera.fov=low?39:34
    // Zoom through the lens once the subject is close. The physical camera
    // never has to enter the lamp, the keeper or the flower box.
    let arm=.5*v.height/Math.tan(PI*camera.fov/360)
    if(!low&&v.pin&&arm<v.distance){
      arm=v.distance
      camera.fov=360/PI*Math.atan(.5*v.height/arm)
    }
    const x=v.x,y=v.y,ax=v.azimuth,el=v.elevation
    camera.near=max(.035,arm*.0025);camera.far=max(260,arm*3.2)
    camera.position.set(x+arm*sin(ax)*cos(el),Math.max(SEA+.63,y+arm*sin(el)),v.z+arm*cos(ax)*cos(el))
    camera.lookAt(x,y,v.z);camera.updateProjectionMatrix()
    sun.position.set(x+11,y+18,-14);sun.target.position.set(x,y-1,0)
    const far=s.rise
    this.scene.fog.near=arm-1.65
    this.scene.fog.far=arm+(low?59:112)+far*19
    if(!low){
      this.tex.close.value=v.fixed?smooth((v.zoom-1.08)/2.18):0
      this.scene.fog.color.copy(this.fogDay).lerp(this.fogNight,s.night)
      this.hemi.color.copy(this.skyDay).lerp(this.skyNight,s.night)
      this.hemi.intensity=.912-s.night*.19
      this.fill.intensity=.784-.51*s.night
      this.scene.environmentIntensity=(.48-.274*s.night)
      sun.intensity=lerp(5.05,4.12,far)*(1-.77*s.night)
      frameSun(sun,v)
    }
    const sail=far>0?smooth((s.t-3.29)/10.44):0
    const dx=sail*46.5,dz=-10*sail-(far>0?5.3*smooth((s.t-1.4)/2.5):0)
    this.coast.position.set(dx,0,dz)
    this.sea.params.travel.value.set(dx,dz)
    for(let {g,p} of this.islands){
      g.visible=abs(p.x+(p.i?dx:0)-x)<max(v.width*(.81+abs(ax)),9)+p.w+4-dz
      g.position.y=levelY(p,s.time,s.mill)+(p.i===0?s.carryHeight:0)
    }
    for(let g of this.stacks)g.visible=abs(g.position.x+dx-x)<v.width*1.45+66
    for(let g of this.marks)g.visible=abs(g.position.x+dx-x)<v.width*.94+8
    this.keeper.update(s);this.lantern.update(s,v)
    this.sea.update(v,s);this.air.update(v,s,dx,dz);this.animal?.update(s,v)
    for(let fn of this.dynamic)fn(s,v)
    placeScene(this.scene)
  }
}
export class Director{
  constructor(canvas,mobile){
    this.canvas=canvas;this.view=new Lens();this.lowPower=mobile??matchMedia('(pointer:coarse)').matches
    this.retro=[new Retro(0),new Retro(1),new Retro(2)]
    this.pixelRatio=1;this.loaded=0;this.error=''
    this.stages={};this.frameNumber=0;this.quality='auto';this.scale=1
    const gl=canvas.getContext('webgl2',{alpha:false,depth:false,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false})
    if(!gl){this.ctx=canvas.getContext('2d',{alpha:false});this.error='WebGL 2 unavailable';return}
    let r=this.r=new T.WebGLRenderer({canvas,context:gl,alpha:false,antialias:false,powerPreference:'high-performance'})
    r.autoClear=true
    r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
    this.hdr=r.extensions.has('EXT_color_buffer_float')
    const hdr=this.hdr?T.HalfFloatType:T.UnsignedByteType
    this.mirror=new Mirror(hdr)
    this.still=new Still(this.lowPower,this.hdr)
    this.modernRT=new T.WebGLRenderTarget(32,32,{type:hdr,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,samples:0})
    // The lit scene is opaque. Keep 2x coverage and all eight million
    // pixels without a fourth half-float channel or a second screen
    // depth buffer. Reflections still use alpha and the accumulated print
    // still uses four half-floats. Ask for the exact attachment we need.
    if(this.hdr&&!this.lowPower&&gl.getInternalformatParameter(gl.RENDERBUFFER,gl.R11F_G11F_B10F,gl.SAMPLES)?.includes(2)){
      Object.assign(this.modernRT.texture,{type:T.UnsignedInt101111Type,format:T.RGBFormat})
    }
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
    const tex={close:{value:0},hdr:this.hdr,packed:this.modernRT.texture.type===T.UnsignedInt101111Type}
    try{
      await materialSet(skyPlates,tex,this.lowPower)
      this.loaded=1;progress(2)
      const first=new Stage(true,tex,this.lowPower)
      await first.assemble();this.stages[3]=first
      this.loaded=2;progress(3);await later()
      await materialSet(landPlates,tex,this.lowPower)
      this.loaded=3
      surveyRock(this.r,tex,this.lowPower)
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
        stage.lookout?.prepare(this.r,stage)
        prime(this,stage,index===4?this.modernRT:this.earlyRT)
        this.stages[index]=stage
        await later()
      }
      // The accelerated era dial exercises mixed retro/3D frames, too.
      const check=threaded&&!this.lowPower&&this.quality==='auto'&&this.w*this.h>4590000
      const probe=check?new TransferCheck():null
      for(let i=0;i<8;i++){
        if(i>=4&&!probe?.uncertain)break
        const demo=new Journey()
        if(i<4){demo.start();demo.era=i+.5}
        const start=performance.now()
        this.draw(demo,0,true)
        if(probe){
          const stamp=performance.now()
          await later()
          let previous=performance.now(),transfer=previous-stamp
          // The browser can run a short timer before it hands the canvas
          // to the compositor. On an uncertain result sample through one
          // full 30 Hz refresh, without submitting another picture.
          while(i>=4&&transfer<=22&&previous-stamp<36){
            await later()
            const now=performance.now()
            transfer=max(transfer,now-previous);previous=now
          }
          probe.observe(stamp-start,transfer)
        }
      }
      if(probe?.limited){
        this.limitTransfers()
        // Warm the exact surface used on the crossing. Fix the dimensions
        // before input begins, including the high-detail bell and harbour.
        const pass=new Journey()
        pass.start();pass.era=4;pass.hero.x=278
        this.draw(pass,0,true);await later()
      }
      if(this.w*this.h<=4590000&&this.liveWidth<this.w&&this.quality!=='light')this.preparePhoto()
      this.still.prepare(this)
      await drained(this.r.getContext())
      this.loaded=5
    }catch(err){this.error=String(err);console.error(err)}
  }
  aim(key,side){return aimAt(this.stages[4],key,side)}
  prepareContacts(target){
    this.negative.resize(target,true)
    this.r.initRenderTarget(this.negative.contact)
    this.negative.resize(this.modernRT)
  }
  preparePhoto(){
    if(this.photoRT)return
    // Heads and hardware can fill a 4K display. Accumulating the jittered
    // rays already covers subpixels. A single-sample depth attachment
    // avoids a second full-sized multisample allocation for the still.
    const p=this.photoRT=this.modernRT.clone()
    p.samples=0
    p.setSize(this.w,this.h)
    this.r.initRenderTarget(p)
    this.prepareContacts(p)
  }
  limitTransfers(){
    if(this.limitedTransfer)return
    this.limitedTransfer=true
    this.size(...this.dimensions)
  }
  output(still){
    const ratio=handoff(this.w,this.h,this.limitedTransfer&&this.quality==='auto',still)
    const w=round(this.w*ratio),h=round(this.h*ratio)
    if(this.canvas.width===w&&this.canvas.height===h)return
    this.r.setSize(w,h,false)
    this.u.pixel.value.set(1/w,1/h)
  }
  size(width,height,deviceRatio=globalThis.devicePixelRatio||1){
    this.dimensions=[width,height,deviceRatio];this.pair=null
    if(this.liveRT){this.modernRT=this.liveRT;this.liveRT=null}
    const cheap=this.quality==='light'
    const high=this.quality==='fine'
    const density=this.lowPower?(high?2.75:1.55):cheap?1.4:2
    const budget=this.lowPower?(high?3110400:2230000):cheap?5250000:8294400
    const ratio=min(deviceRatio,density,Math.sqrt(budget/(width*height)))
    // Preserve the crossing's pixel budget on HiDPI displays even when the
    // compositor and the stationary view have room for native pixels.
    const limit=this.limitedTransfer&&width*height*ratio*ratio>4590000?2822400:5250000
    const motion=this.lowPower?.83:min(1,1.4/ratio,Math.sqrt(limit/(width*height))/ratio)
    this.pixelRatio=ratio
    if(this.aspect!==width/height&&this.retroTex)for(const tex of this.retroTex)tex.dispose()
    this.aspect=width/height
    const w=this.w=round(width*ratio),h=this.h=round(height*ratio)
    const preview=handoff(w,h,this.limitedTransfer&&this.quality==='auto',false)
    this.quarters=round(w*preview)*2===w&&round(h*preview)*2===h
    if(this.r){
      if(this.photoRT&&(w!==this.photoRT.width||h!==this.photoRT.height||cheap)){
        this.photoRT.dispose();this.photoRT=null
        this.negative.stillContact.dispose()
      }
      this.still.reset()
      this.output(false)
      this.u.aspect.value=width/height
      let ww=round(min(w,451*this.aspect))
      this.earlyRT.setSize(ww,round(ww/this.aspect))
      const quality=cheap?.68:high?1:motionScale(w,h,motion,this.scale)
      this.liveWidth=Math.max(2,round(w*quality));this.liveHeight=Math.max(2,round(h*quality))
      // Under a sustained backlog, save the multisample colour and depth
      // buffers and both resolves. High keeps every pixel. Stills
      // resolve sixteen independent exposures at the original dimensions.
      const strained=this.strain&&w*h>4590000&&(high||this.quality==='auto'&&this.liveWidth<w)
      if(strained&&!this.view.fixed){
        // A visit to the magnifier may have left a full-size negative,
        // the floating-point print and a second contact map in memory.
        // A backed-up crossing has no use for any of the three.
        this.stages[4]?.lookout.release()
        if(this.photoRT){this.photoRT.dispose();this.photoRT=null}
        if(this.still.result.width*this.still.result.height>4590000)this.still.result.setSize(64,36)
        this.negative.stillContact.setSize(16,16)
      }
      const samples=this.hdr&&!this.lowPower&&!cheap&&!strained?2:0
      if(this.modernRT.samples!==samples&&this.modernRT.width===this.liveWidth&&this.modernRT.height===this.liveHeight)this.modernRT.dispose()
      this.modernRT.samples=samples
      this.modernRT.setSize(this.liveWidth,this.liveHeight)
      this.negative.resize(this.modernRT)
      this.mirror.resize(this.modernRT.width,this.modernRT.height,this.lowPower)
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
    const locked=i===4&&this.still.active&&this.still.count>1
    r.shadowMap.enabled=i===4&&this.quality!=='light'
    if(!locked){
      // When a 4K queue is backed up, use the running meshes for the
      // keeper's smallest fittings and alternate the reflection. Restore
      // the original meshes as soon as a camera stops to inspect them.
      const running=i===4&&this.strain&&!v.fixed&&this.w*this.h>4590000
      if(running)stage.lookout.release()
      stage.detail.update(v,running&&this.quality==='fine'?'auto':this.quality,this.scale)
      stage.update(s,v)
      if(i===4&&this.exposing)stage.lookout.expose(r,stage)
      if(i===4)this.mirror.paint(r,stage,v,this.lowPower,this.quality!=='light'&&(v.fixed||this.scale>.57),running)
    }
    // Preserve the last light projection while reusing it. Only do this
    // for one frame and within the inner part of the light's footprint.
    // Do not place two secondary cameras on the same recovery frame if
    // the previous light projection still covers this patch of the shore.
    const shade=i===4&&v.recover&&!v.fixed&&!this.heldShadow&&
      (this.mirror.fresh||this.mirror.frame===0||stage.time.value-this.mirror.time<.022)&&
      Math.abs(this.shadowX-v.x)<.79&&Math.abs(this.shadowY-v.y)<.36&&Math.abs(v.width-this.shadowSpan)<.68
    if(i===4){
      this.heldShadow=!!shade
      if(!shade){this.shadowX=v.x;this.shadowY=v.y;this.shadowSpan=v.width}
    }else this.shadowSpan=-50
    r.shadowMap.autoUpdate=!locked&&!shade
    if(i===4)this.still.sample(this,stage,s)
    r.setRenderTarget(rt);r.render(stage.scene,stage.camera)
    r.shadowMap.autoUpdate=true
    if(i===4)this.negative.expose(r,this.ortho,stage,v,s,this.quality!=='light'&&(v.fixed||this.scale>.57),
      this.still.active?this.still.count:0)
    return rt.texture
  }
  keepPair(s,split){
    const v=this.view
    if(!v.compare||!v.fixed||!v.settled||!this.loaded){this.pair=null;return false}
    // When only the divider moves both cameras, their depth buffers and
    // the retro textures stay valid. Mix them again without a scene pass.
    const key=[s.time,s.phase,s.era,s.night,v.sideL,v.sideR,v.subject,v.zoom,v.x,v.y,v.z,
      v.height,v.azimuth,v.elevation,v.blur,v.manualFocus,v.focusX,v.focusY,v.reduce,split].join('/')
    const p=this.pair
    if(p?.key!==key){
      this.pair={key,divider:v.divider,quiet:0}
      return false
    }
    if(p.divider!==v.divider){
      this.still.reset()
      p.quiet=0
      p.divider=this.u.divider.value=v.divider
      this.r.setRenderTarget(null)
      this.r.render(this.scene,this.ortho)
    }else if(split&&this.still.strips<4){
      // Allow another pointer event to arrive before starting a print.
      if(++p.quiet===4)this.still.capturePair(this)
      else if(p.quiet>4)this.still.section(this)
    }
    return true
  }
  draw(s,dt,snap=false){
    const v=this.view
    if(dt!==null)v.frame(s,this.aspect||1.7,dt,snap||this.frameNumber++===0)
    if(this.pipe?.ink>=0){
      this.pair=null;this.still.reset()
      const c=this.paper,pic=this.retro[this.pipe.ink].paint(s,v)
      if(c.canvas.width!==pic.width||c.canvas.height!==pic.height){
        c.canvas.width=pic.width
        c.canvas.height=pic.height
      }
      c.drawImage(pic,0,0)
      return
    }
    const t=s.era,i=v.compare?v.sideR:Math.floor(t),j=v.compare?v.sideL:Math.min(4,i+1),frac=v.compare?1:t-i
    if(!this.r){
      const c=this.ctx;c.imageSmoothingEnabled=false
      c.drawImage(this.retro[min(2,round(t))].paint(s,v),0,0,this.w,this.h)
      return
    }
    // An adaptive drop during a jump never follows the player into a still.
    // Keep the live framebuffer intact when zooming on a slower device.
    const hold=v.fixed&&(v.settled||this.w*this.h<4700000)&&v.zoom>=1.14&&this.quality!=='light'&&(i===4||j===4&&frac>0)
    // Some systems spend more time handing an 8 MP surface back to the
    // browser than shading it. Accumulate in GPU memory and present just
    // the finished print. The last motion preview remains on screen.
    this.deferPrint=hold&&this.limitedTransfer&&this.quality==='auto'&&
      this.w*this.h>4590000&&v.settled&&!v.compare&&s.era===4
    const split=v.fixed&&v.settled&&v.compare&&this.quarters&&this.splitPrint
    if(!this.deferPrint)this.output(hold&&!split)
    else if(this.quarters&&this.splitPrint)this.output(false)
    // Spread first use over the approach, before a stationary exposure.
    if(!hold&&v.fixed&&v.zoom>1.08&&this.w*this.h>4590000&&this.quality!=='light'
      &&(i===4||j===4&&frac>0)){
      if(this.liveWidth<this.w&&!this.photoRT)this.preparePhoto()
      else if(this.still.result.width!==this.w||this.still.result.height!==this.h){
        this.still.result.setSize(this.w,this.h)
        this.r.initRenderTarget(this.still.result)
        if(this.liveWidth===this.w)this.prepareContacts(this.modernRT)
      }
    }
    if(hold&&!this.liveRT&&this.liveWidth<this.w){
      this.preparePhoto()
      this.liveRT=this.modernRT
      this.modernRT=this.photoRT
    }else if(!hold&&this.liveRT){
      this.modernRT=this.liveRT;this.liveRT=null
    }
    // A native moving surface skips the photo target swap. Its contact
    // map still needs the same precision as any other print.
    const contacts=this.negative
    if(contacts.contact!==(hold?contacts.stillContact:contacts.liveContact))contacts.resize(this.modernRT,hold)
    if(this.keepPair(s,split))return
    this.exposing=this.stages[4]?.lookout.begin(s,v,this.quality)
    if(this.exposing)this.still.reset()
    else if(this.still.begin(this,s))return
    const u=this.u
    const p=this.paint(s,i)
    const q=frac>0?this.paint(s,j):p
    u.front.value=p;u.back.value=q
    u.frontKind.value=i<3||this.stages[i]?i:2;u.backKind.value=j<3||this.stages[j]?j:2
    u.divider.value=v.compare?v.divider:-1
    u.fade.value=frac;u.t.value=s.ambient??s.time
    if(this.still.active)return this.still.composite(this)
    this.r.setRenderTarget(null)
    this.r.render(this.scene,this.ortho)
  }
}
