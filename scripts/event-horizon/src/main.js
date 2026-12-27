import {Universe} from './renderer.js'
import {Projection,displayFactor} from './projection.js'
import {sampleCount,nextFactor} from './pacing.js'
import {MASS,SPIN,M_SEC,DEG,clamp,fromEvent,makeFall} from './kerr.js'
import {Voyage,rad,titleScene,starts} from './course.js'
import {decodeTable,lookup} from './tables.js'
import {Controls} from './controls.js'
import {isTrial} from './experiments.js'
import {fixed} from './station.js'
import {station} from './dynamics.js'
import {prepareGiant} from './encounter.js'
import {Narrator} from './guide.js'
import {Music,bank} from './music.js'
import {loadData} from './data.js'
const params=new URLSearchParams(location.search)
const inspect=params.has('inspect')
const canvas=document.getElementById('sky')
const fail=e=>{
  canvas.inert=false
  document.body.classList.remove('loading','chart')
  document.getElementById('failure-text').textContent=e.message||'WebGL 2 with hardware acceleration is required.'
  document.getElementById('failure').hidden=false
  console.error(e)
}
class Player {
  constructor(rows,audio,universe,tables){
    this.v=new Voyage(rows,tables)
    this.audio=audio
    this.gpu=universe
    this.build=document.body.dataset.build
    this.stats=[]
    this.title=true
    this.last=null
    this.lost=false
    this.renderNow=true
    this.frozen=false
    this.quality='auto'
    this.factor=1
    this.sample=[]
    this.lastRender=0
    this.seconds=0
    this.ready=false
    this.rows=rows
    this.voice=audio.narrator=new Narrator(audio,this.build)
    this.controls=new Controls(this)
    const gl=universe.gl
    const extension=gl.getExtension('WEBGL_debug_renderer_info')
    this.device=extension?gl.getParameter(extension.UNMASKED_RENDERER_WEBGL):'WebGL 2'
    this.constrained=/SwiftShader|llvmpipe|Adreno|Mali|Apple A/i.test(this.device)||window.innerWidth<630
    this.projection=new Projection(this,inspect)
    this.factor=this.constrained?.78:1
    this.rescale()
    window.addEventListener('resize',()=>{this.rescale();this.controls.wake()})
    const resetClock=event=>{
      this.projection.stop()
      this.last=null
      this.sample.length=0
      this.renderNow=true
      if(document.hidden||event.type==='freeze'||event.type==='pagehide')this.audio.update(0,false,0,1)
    }
    for(const name of ['visibilitychange','freeze','resume'])document.addEventListener(name,resetClock)
    for(const name of ['pagehide','pageshow'])window.addEventListener(name,resetClock)
    canvas.addEventListener('webglcontextlost',e=>{
      e.preventDefault()
      this.projection.stop()
      this.lost=true
      this.last=null
      this.audio.update(0,false,0,1)
    })
    canvas.addEventListener('webglcontextrestored',async()=>{
      try{
        await this.gpu.init(this.constrained)
        this.lost=false;this.renderNow=true;this.last=null
      }catch(e){fail(e)}
    })
    this.animate=this.animate.bind(this)
  }
  rescale(){
    this.projection.stop()
    const aspect=innerWidth/Math.max(1,innerHeight)
    this.v.aspect=aspect
    this.controls.trials.resize()
    const q=this.quality
    const height={lite:640,hd:1080,ultra:2160,auto:this.constrained?780:1080}[q]
    const px=q==='auto'?Math.min(devicePixelRatio,2)*this.factor:1
    const maxPixels=height*height*16/9
    const h=Math.round(Math.min(innerHeight*px,Math.sqrt(maxPixels/aspect),4096/aspect,2880))
    this.h=Math.max(2,h)
    this.w=Math.max(2,Math.round(h*aspect))
    this.renderNow=true
    this.sample=[]
  }
  adapt(ms){
    if(this.quality!=='auto'||this.title||!this.v.playing||this.controls.seeking)return
    const old=this.factor,display=this.projection
    if(display.balanceReserve()){
      this.sample.length=0
      return
    }
    if(display.visible){
      // UI scheduling no longer measures what is reaching the film canvas.
      this.sample.length=0
      if(display.periods.length<10)return
      this.factor=displayFactor(old,display.periods,display.queued)
      display.periods.length=0
    }else{
      this.sample.push(ms)
      if(this.sample.length<sampleCount)return
      this.factor=nextFactor(old,this.sample)
      this.sample.length=0
    }
    if(old!==this.factor)this.rescale()
  }
  config(){
    // Allow all five crossings in a paused, highly magnified lab view,
    // even on a small canvas. Keep the selected resolution and restore
    // the normal real-time budget when the observer starts moving.
    const inspectRing=this.v.mode==='lab' && !this.v.playing && this.v.camera.fov<=.2
    const small=!inspectRing&&(this.quality==='lite'||(this.quality==='auto'&&this.factor<.85))
    return {w:this.w,h:this.h,detail:small?0:1,limit:small?100:184,
      step:this.quality==='ultra'?.115:small?.219:.15}
  }
  draw(scene,allowReuse=true,projected=false){
    const still=allowReuse&&!this.v.playing&&!this.v.turn&&!this.controls.seeking
    if(!projected)this.gpu.render({...scene,...this.config(),still})
    // Spread the half-size allocations across the preceding shot. A
    // seek directly into the pair can always allocate them on demand.
    const lead=this.v.splitStart-this.v.t
    if(this.v.playing&&lead>0&&lead<=2&&!this.controls.seeking)this.gpu.preparePair()
    this.scene=scene
    this.renderNow=false
    this.lastRender=performance.now()
  }
  diagnostics(){
    const s=this.stats.slice(-180).sort((a,b)=>a-b)
    const ms=(q)=>s[Math.floor(s.length*q)]?.toFixed(2)??'—'
    return [this.build+'  ·  '+this.w+' × '+this.h,
      this.device.slice(0,62),'UI median '+ms(.5)+'   p95 '+ms(.95)+' ms',
      ...(this.projection.visible&&this.projection.period?[
        'film '+(1000/this.projection.period).toFixed(1)+' fps   '+this.projection.queued+' queued']:[]),
      'yaw '+(this.v.camera.yaw/DEG).toFixed(1)+'°   fov '+this.v.camera.fov.toFixed(2)+'°',
      this.gpu.renderer.info.memory.textures+' textures'].join('\n')
  }
  animate(now){
    if(this.lost||this.frozen||document.hidden){
      this.projection.stop()
      this.last=null
      requestAnimationFrame(this.animate)
      return
    }
    const dt=Math.max(0,(now-(this.last??now))*.001)
    this.last=now
    const v=this.v,u=this.controls
    try{
      const burn=u.inputStep(Math.min(dt,.12))
      this.seconds+=dt
      if(this.title){
        if(this.renderNow||(!v.comfort&&now-this.lastRender>=55))this.draw(titleScene(v.fall,v.aspect,this.seconds),false)
      }else{
        if(dt>0&&v.playing&&!u.seeking){
          if(inspect||u.stats)this.stats.push(dt*1000)
          if(this.stats.length>130000)this.stats.splice(0,1000)
          this.adapt(dt*1000)
        }
        const moving=!!v.turn
        if(!u.seeking)v.advance(dt,burn)
        else v.updateLook(0)
        if(!v.look)v.updateLook(0)
        const scene=v.scene()
        const projected=this.projection.show(now,dt*1000)
        if(v.playing||moving||u.seeking||this.renderNow||v.ended&&!this.wasEnded)this.draw(scene,true,projected)
        this.wasEnded=v.ended
        u.update(scene,now)
        const active=v.playing&&!u.seeking
        const duck=this.voice.sync(v,active)
        this.audio.update(scene.scoreTime??scene.time,active,scene.beat,scene.pg,v.trueLight,scene.beat8,duck)
      }
      requestAnimationFrame(this.animate)
    }catch(e){fail(e)}
  }
  captureFrame(){
    return new Promise((resolve,reject)=>{
      this.draw(this.v.scene())
      canvas.toBlob(b=>b?resolve(b):reject(new Error('Screenshot unavailable')),'image/png')
    })
  }
  async prepareGiant(){
    if(this.v.star)return
    const data=await (this.giantReady??=prepareGiant(this.build))
    if(!this.gpu.tides){
      document.getElementById('star-progress').textContent='Tracing the debris'
      this.gpu.initTide(data)
      await this.gpu.compilePasses([this.gpu.tides])
    }
    this.v.star=data
  }
  async direct(){
    const ch=Number(params.get('chapter'))
    const mode=['crossing','cinema','film','descent','station','lab','tide','dual','alignment','escape'].includes(params.get('mode'))?params.get('mode'):null
    if(!mode && !(ch>=1&&ch<=8&&Number.isInteger(ch)))return
    const t=params.has('t')?Number(params.get('t')):NaN
    if(mode==='tide'){
      document.getElementById('load-line').textContent='Tracing the debris'
      await this.prepareGiant()
    }
    this.controls.sound(false)
    if(['on','off'].includes(params.get('pair')))this.v.paired=params.get('pair')==='on'
    if(['on','off'].includes(params.get('cc')))this.voice.captions=params.get('cc')==='on'
    if(params.get('voice')==='on')this.voice.enabled=true
    this.controls.run(mode||'film',Number.isFinite(t)?clamp(t,mode==='crossing'?360:0,mode==='crossing'?480:720):starts[ch-1],false)
    if(mode==='alignment'){
      const delta=(params.get('angles')||'').split(',').slice(0,7)
      delta.forEach((a,i)=>this.v.test.adjust(i,Number(a)))
      const chosen=Number(params.get('lamp'))-1
      if(Number.isInteger(chosen)&&chosen>=0&&chosen<7)this.v.test.selected=chosen
    }
    if(mode==='lab'){
      if(params.has('spin')&&Number.isFinite(+params.get('spin')))this.v.setSpin(Math.round(100*clamp(+params.get('spin'),0,.99))/100)
      if(params.has('r')&&Number.isFinite(+params.get('r')))this.v.setRadius(clamp(+params.get('r'),.05,54))
    }
    if(!this.v.special&&params.has('mass')&&Number.isFinite(+params.get('mass')))this.v.setMass(clamp(+params.get('mass'),7.44,744))
    const view=(params.get('view')||'').split(',').map(Number)
    if(view.length===4&&view.every(Number.isFinite))this.v.target(rad(view[0]%360,clamp(view[1],-89.99,89.99),clamp(view[2],.12,125),view[3]%360),true)
    else if(mode==='lab')this.v.target(rad(0,0,104),true)
    this.v.grid=params.get('grid')==='on'
    this.v.glow=params.get('glow')!=='off'
    this.v.trueLight=params.get('light')==='true'
    this.v.disk=mode==='tide'?params.get('disk')==='on':params.get('disk')!=='off'
    this.v.updateLook(0)
    this.controls.sync()
    if(!isTrial(mode)&&this.v.t!==this.v.range[1])this.controls.note('Press play to continue from this view.')
  }
  flush(){
    const gl=this.gpu.gl
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
  }
  async boot(){
    document.getElementById('load-line').textContent='Focusing the lantern'
    await this.direct()
    // Also compile the brass and transmission passes behind the curtain.
    // The companion can swing into view on any frame of the fall.
    this.draw({...titleScene(this.v.fall,this.v.aspect,0),camera:rad(-86,3.4,47)},false)
    if(this.title)this.draw(titleScene(this.v.fall,this.v.aspect,0),false)
    else this.draw(this.v.scene())
    // Finish compilation before the first interaction starts the watch.
    this.flush()
    document.body.classList.remove('loading','chart')
    canvas.inert=false
    this.ready=true
    if(inspect){
      window.player=this
      window.universe=this.gpu
      window.shot=({r=1.6,yaw=0,pitch=0,fov=78,w=1280,h=720,roll=0,...rest}={})=>{
        const E=this.v.fall.atRadius(r)
        let F=fromEvent({...E,theta:(rest.theta||80)*DEG,psi:rest.psi!=null?rest.psi*DEG:E.psi})
        if(rest.frame==='fixed')F=fixed(F)
        if(rest.frame==='orbit'||rest.frame==='hover')F=station(F,rest.frame)
        if(rest.ks!=null)F.t=rest.ks
        const lamps=rest.frame||rest.theta||rest.psi?[]:lookup(this.v.rows,E.tau)?.lamps??[]
        this.gpu.render({F,camera:rad(yaw,pitch,fov,roll),w,h,lamps,...rest})
        return canvas.toDataURL('image/png')
      }
      window.ready=true
    }
    requestAnimationFrame(this.animate)
  }
}
async function main(){
  const build=document.body.dataset.build
  const data=loadData(build)
  const gpu=new Universe(canvas)
  const passes=gpu.prepare()
  const star=params.get('mode')==='tide'?prepareGiant(build):null
  const debris=star?.then(async model=>{
    gpu.initTide(model)
    await gpu.compilePasses([gpu.tides])
    return model
  })
  const aspect=innerWidth/Math.max(1,innerHeight)
  const h=Math.max(2,Math.round(Math.min(innerHeight*devicePixelRatio,1600/aspect,1440,
    Math.sqrt((innerWidth<630?620000:1440000)/aspect))))
  gpu.chart(titleScene(makeFall(),aspect,0),Math.max(2,Math.round(h*aspect)),h)
  document.body.classList.add('chart')
  document.getElementById('load-line').textContent='Mapping the stars'
  const music=data.then(files=>{
    const audio=new Music(bank(files['instrument.pcm']))
    if(!params.has('mode')&&!params.has('chapter')&&!document.hidden){
      try{audio.prepare(true)}
      catch{audio.ctx?.close().catch(()=>{});audio.ctx=null}
    }
    return audio
  })
  const [files,giant,audio]=await Promise.all([
    data,debris,music,gpu.init(innerWidth<630||navigator.deviceMemory<4,data,passes,()=>{
      document.getElementById('load-line').textContent='Preparing the lens'
    })
  ])
  const app=new Player(decodeTable(files['geodesics.f64']),audio,gpu,{
    approach:decodeTable(files['approach.f64']),station:decodeTable(files['station.f64'],59)
  })
  if(giant)app.v.star=giant
  await app.boot()
}
main().catch(fail)
