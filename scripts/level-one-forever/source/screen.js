import {Cadence,Recovery,Delivery} from './cadence.js'
import {Lens} from './lens.js'
import {Prints} from './prints.js'
import {Retro} from './retro.js'
const URL3D=new URL('studio.js',import.meta.url)
URL3D.search=new URL(import.meta.url).search
export class Screen{
  constructor(canvas){
    this.canvas=canvas;this.view=new Lens()
    this.ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
    this.mobile=matchMedia('(pointer:coarse)').matches
    this.stages={};this.start=[new Retro(0)]
    this.delivery=new Delivery()
    this.quality='auto';this.error='';this.loaded=0;this.presented=false
    this.pending=0;this.submitted=0;this.rendered=0
    this.modernRT={};this.gpu='';this.scale=1;this.cadence=new Cadence();this.recovery=new Recovery();this.cost=0
    if(import.meta.env.DEV)this.history=[]
    canvas.style.imageRendering='pixelated'
  }
  surface(){
    this.stage?.remove()
    this.stage=document.createElement('canvas');this.stage.id='stage'
    this.canvas.before(this.stage)
    return this.stage
  }
  options(){
    return {width:this.width,height:this.height,ratio:devicePixelRatio||1,quality:this.quality,mobile:this.mobile,scale:this.scale}
  }
  size(width,height){
    this.prints?.clear()
    this.width=Math.max(1,width);this.height=Math.max(1,height)
    this.aspect=this.width/this.height
    this.large=this.width*this.height*(devicePixelRatio||1)**2>4590000
    if(this.worker)this.worker.postMessage({op:'size',...this.options()})
    if(this.local){this.local.quality=this.quality;this.local.scale=this.scale;this.local.size(this.width,this.height)}
  }
  aim(key,side,show){
    if(this.local)return show(this.local.aim(key,side))
    if(!this.worker)return
    this.request=(this.request||0)+1
    this.place=show
    this.worker.postMessage({op:'aim',number:this.request,key,side})
  }
  async load(s){
    let finish
    const settled=new Promise(resolve=>finish=resolve)
    const direct=async (why)=>{
      if(this.directMode)return
      this.directMode=true
      if(import.meta.env.DEV)this.directReason=String(why)
      this.prints?.clear()
      this.worker?.terminate();this.worker=null
      this.presented=false;this.canvas.style.opacity='1'
      this.loaded=0;this.stages={}
      try{
        const {Director}=await import(URL3D.href)
        const local=new Director(this.surface(),this.mobile)
        this.local=local;this.r=local.r;this.modernRT=local.modernRT||{}
        this.size(this.width,this.height)
        this.stage.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost()})
        await local.load(s,this.progress)
        this.loaded=local.loaded;this.stages=local.stages
        if(local.error){this.error=local.error;if(!local.r)this.local=null}
        if(import.meta.env.DEV&&local.r){
          const gl=local.r.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
          this.gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'WebGL 2'
        }
      }catch(e){this.error=String(e);this.local=null}
      finish()
    }
    if(!globalThis.Worker||!globalThis.OffscreenCanvas||!globalThis.createImageBitmap||!this.canvas.transferControlToOffscreen)return direct('Window rendering')
    try{
      const stage=this.surface()
      const worker=this.worker=new Worker(URL3D,{type:'module',name:'The causeway'})
      const offscreen=stage.transferControlToOffscreen()
      const prints=this.prints=new Prints(stage)
      worker.onerror=e=>{e.preventDefault();direct(e.message)}
      worker.onmessage=({data})=>{
        if(worker!==this.worker)return
        if(data.op==='error'||data.op==='lost'){direct(data.error||'Graphics reset');return}
        if(data.op==='aim'){
          if(this.request===data.number){this.place?.(data.pin);this.place=null}
          return
        }
        if(data.op==='progress'){this.progress?.(data.n);return}
        if(data.op==='ready'){
          this.delivery.limited=!!data.limited
          this.gpu=data.gpu;this.stages={3:true,4:true}
          this.loaded=5;finish()
        }else if(data.op==='drawn'){
          this.pending=Math.max(0,this.pending-1)
          if(data.part&&prints.accept(data.part,this.view)===false)worker.postMessage({op:'flat'})
          if(prints.wall&&!data.printing)prints.clear()
          this.cost=data.delta
          this.turnaround=performance.now()-data.stamp
          // A cold 4K start can go straight into the lens. Include moving
          // previews in delivery checks, but never a developing still.
          const motion=this.view.fixed?data.moving&&!this.view.settled:!data.inspect
          if(this.delivery.observe(this.turnaround,data.delta,data.outputPixels,
            this.quality==='auto'&&motion&&!document.hidden)){
            this.cadence.clear()
            worker.postMessage({op:'handoff'})
          }
          this.modernRT.width=data.width;this.modernRT.height=data.height
          if(import.meta.env.DEV){this.layers=data.layers;this.record(data.stamp,data.delta)}
          this.reveal()
          if(this.waiting){
            const state=this.waiting
            this.waiting=null
            this.pending++;this.submitted++
            worker.postMessage({op:'frame',state,lens:this.view,stamp:performance.now()})
          }
        }
      }
      worker.postMessage({op:'open',canvas:offscreen,splitPrint:prints.enabled&&!!offscreen.transferToImageBitmap,...this.options()},[offscreen])
    }catch(e){return direct(e)}
    return settled
  }
  record(stamp,delta){
    if(!import.meta.env.DEV)return
    const now=performance.now()
    this.history.push([now,now-stamp,delta,this.pending])
    if(this.history.length>10500)this.history.splice(0,2500)
  }
  lost(){this.canvas.dispatchEvent(new Event('webglcontextlost'))}
  reveal(){
    this.rendered++
    if(this.presented)return
    this.presented=true
    this.canvas.style.opacity='0'
    this.start=[]
  }
  draw(s,dt,snap=false,elapsed=dt){
    if(this.quality==='auto'&&elapsed>0&&!this.view.fixed){
      const scale=this.cadence.observe(elapsed*1000,this.presented&&s.era>3.48,this.pending>0,this.cost,
        this.large?this.turnaround:0)
      if(scale&&scale!==this.scale){
        this.scale=scale
        this.size(this.width,this.height)
      }
    }
    const v=this.view
    v.recover=this.recovery.step(elapsed*1000,this.cadence.step,this.pending>0,this.cost,
      this.quality==='auto'&&this.presented&&s.era===4&&!v.fixed&&s.phase!=='start'&&s.phase!=='end')
    v.frame(s,this.aspect||1.7,dt,snap)
    if(this.worker&&this.loaded>=5){
      if(this.prints?.wall&&!this.prints.fits(v))this.prints.clear()
      v.primePreview=this.prints.primed()
      // One state in flight. If it straddles refresh, replace the waiting
      // view on every input tick. The worker always gets the newest pose.
      if(!this.pending){
        this.pending++;this.submitted++
        this.worker.postMessage({op:'frame',state:s,lens:v,stamp:performance.now()})
      }else this.waiting=s
    }else if(this.local&&this.loaded>=2){
      const stamp=performance.now()
      Object.assign(this.local.view,v)
      this.local.draw(s,null);this.cost=performance.now()-stamp;this.submitted++
      if(import.meta.env.DEV){this.layers=this.local.still?.count;this.record(stamp,performance.now()-stamp)}
      this.reveal()
    }
    if(this.presented)return
    const k=Math.min(2,Math.round(s.era))
    const art=this.start[k]??=new Retro(k)
    const pic=art.paint(s,v),dest=this.canvas
    if(dest.width!==pic.width||dest.height!==pic.height){dest.width=pic.width;dest.height=pic.height;this.ctx.imageSmoothingEnabled=false}
    this.ctx.drawImage(pic,0,0)
  }
}
