import {Lens} from './lens.js'
import {Retro} from './retro.js'
const URL3D=new URL('studio.js',import.meta.url)
URL3D.search=new URL(import.meta.url).search
export class Screen{
  constructor(canvas){
    this.canvas=canvas;this.view=new Lens()
    this.ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
    this.mobile=matchMedia('(pointer:coarse)').matches
    this.stages={};this.start=[new Retro(0)]
    this.quality='auto';this.error='';this.loaded=0;this.presented=false
    this.pending=0;this.submitted=0;this.rendered=0
    this.modernRT={};this.gpu='';this.scale=1;this.samples=0;this.poor=0;this.rank=0;this.fast=0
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
    this.width=Math.max(1,width);this.height=Math.max(1,height)
    this.aspect=this.width/this.height
    if(this.worker)this.worker.postMessage({op:'size',...this.options()})
    if(this.local){this.local.quality=this.quality;this.local.scale=this.scale;this.local.size(this.width,this.height)}
  }
  async load(s){
    let finish
    const settled=new Promise(resolve=>finish=resolve)
    const direct=async (why)=>{
      if(this.directMode)return
      this.directMode=true
      if(import.meta.env.DEV)this.directReason=String(why)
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
      worker.onerror=e=>{e.preventDefault();direct(e.message)}
      worker.onmessage=({data})=>{
        if(worker!==this.worker)return
        if(data.op==='error'||data.op==='lost'){direct(data.error||'Graphics reset');return}
        if(data.op==='progress'){this.progress?.(data.n);return}
        if(data.op==='ready'){
          this.gpu=data.gpu;this.stages={3:true,4:true}
          this.loaded=5;finish()
        }else if(data.op==='drawn'){
          this.pending=Math.max(0,this.pending-1)
          this.modernRT.width=data.width;this.modernRT.height=data.height
          if(import.meta.env.DEV){this.layers=data.layers;this.record(data.stamp,data.delta)}
          this.reveal()
        }
      }
      worker.postMessage({op:'open',canvas:offscreen,...this.options()},[offscreen])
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
  budget(dt){
    // Measure presentation intervals as well as missed frames in the renderer.
    this.samples++
    if(dt>.024||this.pending>=2)this.poor++
    if(this.samples<55)return
    this.fast=this.poor<3?this.fast+1:0
    const before=this.rank
    if(this.poor>19)this.rank=Math.min(3,this.rank+1)
    else if(this.fast>=6)this.rank=Math.max(0,this.rank-1)
    this.poor=this.samples=0
    if(before===this.rank)return
    this.fast=0;this.scale=[1,.84,.68,.55][this.rank]
    this.size(this.width,this.height)
  }
  draw(s,dt,snap=false){
    if(this.quality==='auto'&&s.era>3.48&&this.presented&&dt>0)this.budget(dt)
    const v=this.view
    v.frame(s,this.aspect||1.7,dt,snap)
    if(this.worker&&this.loaded>=5){
      // Dropping an obsolete view is preferable to queueing up stale inputs.
      if(this.pending<2){
        this.pending++;this.submitted++
        this.worker.postMessage({op:'frame',state:s,lens:v,stamp:performance.now()})
      }
    }else if(this.local&&this.loaded>=2){
      const stamp=performance.now()
      Object.assign(this.local.view,v)
      this.local.draw(s,null);this.submitted++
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
