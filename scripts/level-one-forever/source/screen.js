import {Cadence,Recovery,Delivery,Congestion} from './cadence.js'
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
    this.delivery=new Delivery();this.crowd=new Congestion();this.coverage=new Congestion()
    this.quality='auto';this.error='';this.loaded=0;this.presented=false
    this.pending=0;this.submitted=0;this.rendered=0
    this.modernRT={};this.gpu='';this.scale=1;this.cadence=new Cadence();this.recovery=new Recovery();this.cost=0
    if(import.meta.env.DEV)this.history=[]
    canvas.style.imageRendering='pixelated'
  }
  surface(){
    this.paper?.remove()
    this.paper=null
    this.stage?.remove()
    this.stage=document.createElement('canvas');this.stage.id='stage'
    this.canvas.before(this.stage)
    return this.stage
  }
  options(){
    return {width:this.width,height:this.height,ratio:devicePixelRatio||1,quality:this.quality,mobile:this.mobile,scale:this.scale,strain:this.quality==='fine'?this.coverage.active:this.crowd.active}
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
      this.worker?.terminate();this.worker=null;this.resume=null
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
      let paper
      if(!this.mobile){
        const layer=document.createElement('canvas')
        layer.setAttribute('aria-hidden','true')
        layer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-2;image-rendering:pixelated;opacity:0'
        try{
          paper=layer.transferControlToOffscreen()
          this.canvas.before(layer)
          this.paper=layer
        }catch{}
      }
      const prints=this.prints=new Prints(stage)
      worker.onerror=e=>{e.preventDefault();direct(e.message)}
      worker.onmessage=({data})=>{
        if(worker!==this.worker)return
        if(data.op==='error'||data.op==='lost'){direct(data.error||'Graphics reset');return}
        if(data.op==='motion'){
          const resume=this.resume
          this.resume=null
          if(data.stamp===this.stamp)resume?.(performance.now(),data)
          return
        }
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
          const now=performance.now()
          const wait=this.gpuWait=data.blocked??data.debt??0
          const motion4k=!(data.ink>=0)&&this.large&&!this.view.fixed&&!data.inspect&&!document.hidden
          const interval=now-(this.lastComplete||now)
          const reduced=this.crowd.observe(wait,interval,motion4k&&this.quality==='auto',data.debt,this.cadence.step)
          // Track High independently so a mode change never inherits
          // the other mode's queue or changes the native scene size.
          const coverage=this.coverage.observe(wait,interval,motion4k&&!this.mobile&&this.quality==='fine',data.debt,this.cadence.step)
          this.lastComplete=now
          if(coverage!==undefined){
            this.size(this.width,this.height)
          }else if(reduced!==undefined){
            this.cadence.clear()
            this.cadence.rank=reduced?3:2
            this.scale=reduced?.55:.7
            this.cadence.clean=this.cadence.spare=this.cadence.unsteady=0
            this.size(this.width,this.height)
          }
          const motion=this.view.fixed?data.moving&&!this.view.settled:!data.inspect
          if(this.delivery.observe(Math.max(0,this.turnaround-wait-(data.yielded||0)),data.delta,data.outputPixels,
            this.quality==='auto'&&motion&&!document.hidden)){
            this.cadence.clear()
            worker.postMessage({op:'handoff'})
          }
          this.modernRT.width=data.width;this.modernRT.height=data.height
          if(import.meta.env.DEV){this.layers=data.layers;this.record(data.stamp,data.delta)}
          if(this.paper){
            const show=data.ink>=0
            if(this.paperVisible!==show){
              this.paperVisible=show
              this.paper.style.opacity=show?'1':'0'
            }
          }
          this.reveal()
          if(this.afterDraw){
            this.afterDraw=false
            worker.postMessage({op:'sync',stamp:this.stamp})
            return
          }
          // A credit can arrive immediately after a long page task and
          // before the next animation callback. Do not present the camera
          // that was waiting before the task. Ask what the worker drew.
          if(this.waiting&&now-this.lastDraw>=(this.delivery.limited&&this.quality==='auto'&&!this.view.fixed?53:43))this.waiting=null
          if(this.waiting){
            const state=this.waiting
            this.waiting=null
            this.pending++;this.submitted++
            this.submit(state)
          }
        }
      }
      worker.postMessage({op:'open',origin:performance.timeOrigin,canvas:offscreen,paper,splitPrint:prints.enabled&&!!offscreen.transferToImageBitmap,...this.options()},paper?[offscreen,paper]:[offscreen])
    }catch(e){return direct(e)}
    return settled
  }
  record(stamp,delta){
    if(!import.meta.env.DEV)return
    const now=performance.now()
    this.history.push([now,now-stamp,delta,this.pending])
    if(this.history.length>10500)this.history.splice(0,2500)
  }
  reconcile(advance){
    if(!this.worker||!this.presented||!(this.stamp>0))return false
    if(this.resume)return true
    const v=this.view
    if(v.fixed&&(!v.pin||v.settled||v.lighting||v.compare))return false
    const gap=performance.now()-this.stamp
    if(gap<(this.delivery.limited&&this.quality==='auto'&&!v.fixed?53:43))return false
    if(this.waiting&&performance.now()-this.lastDraw<43)return false
    this.waiting=null
    this.resume=advance
    // The event loop may give animation callbacks priority over the reply
    // already in its queue. Order the confirmation after that reply.
    if(this.pending)this.afterDraw=true
    else this.worker.postMessage({op:'sync',stamp:this.stamp})
    return true
  }
  submit(state){
    this.stamp=performance.now()
    this.shownHeight=this.view.height;this.shownPin=this.view.pin
    this.worker.postMessage({op:'frame',state,lens:this.view,stamp:this.stamp})
  }
  rest(){
    this.stamp=-1;this.resume=null;this.afterDraw=false
    this.waiting=null
    this.worker?.postMessage({op:'rest'})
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
    if(this.quality!=='auto'&&s.era<3.4&&!this.view.fixed)this.cadence.observe(elapsed*1000,false)
    if(this.quality==='auto'&&elapsed>0&&!this.view.fixed&&!this.crowd.active){
      // At 30 Hz the second draw can still be in transfer while the
      // next input arrives. A short overlap alone doesn't mean overload.
      const filled=this.delivery.limited&&this.cadence.step>27&&this.cost<11.5&&this.turnaround<48
      // A pending reply can be waiting behind the very callback that is
      // counting it. Judge UHD lateness by a missed deadline, not by order
      // within the refresh. Still catch a slow draw or a measured GPU wait.
      const overdue=this.pending>0&&!filled&&(!this.large||performance.now()-this.stamp>this.cadence.step*1.45||
        this.cost>this.cadence.step*.72||this.gpuWait>this.cadence.step*1.54)
      const scale=this.cadence.observe(elapsed*1000,this.presented&&s.era>3.48,overdue,this.cost,
        this.large?this.turnaround:0)
      if(scale&&scale!==this.scale){
        this.scale=scale
        this.size(this.width,this.height)
      }
    }
    const v=this.view
    v.recover=this.recovery.step(elapsed*1000,this.cadence.step,this.pending>0,this.cost,
      this.quality!=='light'&&this.presented&&s.era===4&&!v.fixed&&s.phase!=='start'&&s.phase!=='end')
    const anchor=this.worker&&this.pending&&v.pin&&v.pin===this.shownPin?this.shownHeight:v.height
    v.frame(s,this.aspect||1.7,dt,snap,anchor)
    if(this.worker&&this.loaded>=5){
      if(this.prints?.wall&&!this.prints.fits(v))this.prints.clear()
      this.lastDraw=performance.now()
      v.period=this.cadence.step
      v.primePreview=this.prints.primed()
      // One state in flight. If it straddles refresh, replace the waiting
      // view on every input tick. The worker always gets the newest pose.
      if(!this.pending){
        this.pending++;this.submitted++
        this.submit(s)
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
