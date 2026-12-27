// The guided camera is deterministic. A second cursor can compute its
// exact next poses without moving the real observer, clock or soundtrack.
// Keep a bounded queue of finished RGBA frames in a display worker.
export function capacity(w,h,step,extended=false){
  const memory=(extended?512:192)*1024*1024
  return Math.min(Math.ceil((extended?1060:400)/step),Math.floor(memory/(w*h*4)))
}
// Keep the cadence locked to the display, even when the UI misses a
// refresh. Skip obsolete work if the buffer has already run dry.
export function nextPicture(now,through,stamp,step){
  const planned=Math.round((through-stamp)/step)+1
  const due=Math.ceil((now-stamp)/step-.4)
  return stamp+Math.max(planned,due)*step
}
// During sustained contention, a device might finish e.g. 45 HD images
// per second. If the reserve gets low, spread those pictures over the 60
// display slots. The renderer still works at its available throughput.
// Do not react to a single long task or hold a picture when caught up.
export class FrameSpacing {
  period=1
  remainder=0
  count=0
  next(elapsed,step,ahead,bound){
    // Count bursts of slow draws, but bound any one sample and ignore
    // long interruptions. The first draw has no previous timestamp.
    const ratio=Math.min(elapsed,100)/step
    if(ratio>0&&elapsed<150){
      this.period+=(ratio-this.period)*.08
      this.count++
    }
    // Leave room above the refill target so the wait at a full queue
    // isn't mistaken for an expensive draw. A fast producer will still
    // fill the whole reserve at one picture per refresh.
    const target=Math.max(1,bound-(bound<10?4:5))
    // If we can draw at display rate but never faster, allow enough
    // extra refreshes to rebuild the reserve over several seconds.
    const matching=this.count>=48&&ahead<target-1&&this.period>=.91&&this.period<=1.02
    if(this.count<12||ahead>=target||this.period<=1.02&&!matching){
      if(this.period<1)this.remainder=0
      return 1
    }
    // Refill at a bounded rate. Ease off over the final eight refreshes
    // so a prolonged slow shot can rebuild nearly the whole reserve.
    const correction=Math.min(matching ? .16 : .32,(target-ahead)*.04)
    // Below 30 fps on a busy GPU, two slots per image on a 60 Hz
    // display cannot replenish the reserve. Keep the normal ceiling
    // near 50 ms. Only exceed it when the sustained production rate
    // itself is slower, so even a saturated GPU can rebuild a lead.
    const ceiling=Math.max(2,Math.floor(50.5/step))
    const maxSlots=this.period>ceiling?Math.ceil(this.period+correction):ceiling
    this.remainder+=Math.min(maxSlots-1,Math.max(0,this.period-1+correction))
    const extra=Math.floor(this.remainder)
    this.remainder-=extra
    // Several refreshes can fit inside a single very slow render.
    return Math.min(1+extra,Math.max(1,Math.floor(bound-ahead)))
  }
}
export function refreshPeriod(intervals){
  const sorted=intervals.slice().sort((a,b)=>a-b)
  const typical=sorted[Math.floor(sorted.length*.25)]
  const single=sorted.filter(t=>Math.abs(t-typical)<typical*.12)
  return single.reduce((sum,t)=>sum+t,0)/single.length
}
// Ten independent 12-picture windows. A transient page stall does not
// lower the film's detail. While several pictures are ready, slower
// delivery can be deliberate pacing to restore the reserve. Only lower
// automatic resolution if sustained slowness also depletes the queue.
export function displayFactor(factor,periods,queued=0){
  if(queued<3&&periods.filter(ms=>ms>36).length>=8)return Math.max(.51,factor-.11)
  if(periods.filter(ms=>ms<17.5).length>=9)return Math.min(1,factor+.035)
  return factor
}
export class Projection {
  constructor(app,inspect){
    this.app=app
    this.source=app.gpu.renderer.domElement
    this.cursor=Object.create(app.v)
    this.epoch=0
    this.fences=[]
    this.extended=navigator.deviceMemory>=8&&navigator.hardwareConcurrency>=8&&
      /NVIDIA|Radeon RX|Intel.*Arc/i.test(app.device)
    this.pump=this.pump.bind(this)
    this.samples=inspect?[]:null
    this.disabled=app.constrained||navigator.deviceMemory<4||
      !globalThis.Worker||!globalThis.createImageBitmap||
      !this.source.transferControlToOffscreen
    this.warm=[]
  }
  setup(){
    // Only load this after the full film has actually been selected.
    const layer=this.layer=document.createElement('canvas')
    layer.id='projection'
    layer.setAttribute('aria-hidden','true')
    const target=layer.transferControlToOffscreen()
    const worker=this.worker=new Worker('./projector.js?v='+this.app.build)
    this.source.after(layer)
    this.source.classList.add('has-projector')
    worker.onmessage=({data})=>{
      if(data.failed){this.fail();return}
      if(data.ready)this.ready=true
      if(this.samples&&data.samples){
        this.samples.push(...data.samples)
        if(this.samples.length>130000)this.samples.splice(0,1000)
      }
      if(data.alive&&this.epoch===data.epoch)this.lastPaint=performance.now()
      if(data.lit&&this.epoch===data.epoch){
        this.lit=true
        this.lastPaint=performance.now()
        this.queued=data.queued
        this.period=data.period
        if(data.period>0){
          if(this.periods.length===10)this.periods.shift()
          this.periods.push(data.period)
        }
      }
    }
    worker.onerror=()=>this.fail()
    worker.onmessageerror=()=>this.fail()
    worker.postMessage({canvas:target,inspect:!!this.samples},[target])
  }
  stop(){
    this.warm.length=0
    this.warmingSince=null
    if(!this.key)return
    this.epoch++
    this.key=null
    if(this.visible)this.app.renderNow=true
    clearTimeout(this.timer)
    for(const sync of this.fences)this.app.gpu.gl.deleteSync(sync)
    this.fences.length=0
    this.visible=this.lit=false
    this.source.classList.remove('projecting')
    this.worker?.postMessage({stop:true})
  }
  fail(){
    this.disabled=true
    this.worker?.terminate()
    this.worker=null
    this.layer?.remove()
    this.stop()
    this.app.renderNow=true
  }
  send(time,at,step){
    const {app,cursor,worker,epoch}=this
    cursor.t=time
    cursor.camera=cursor.guide()
    const scene=cursor.scene()
    app.gpu.render({...scene,...app.config()})
    const bound=this.bound
    createImageBitmap(this.source).then(image=>{
      if(this.epoch!==epoch||this.disabled){image.close();return}
      worker.postMessage({image,epoch,at:performance.timeOrigin+at,t:time,step,bound},[image])
    }).catch(()=>{if(this.epoch===epoch)this.fail()})
  }
  view(){
    const {app}=this,{v,w,h,controls:u,quality,factor}=app
    if(app.frozen||app.lost||app.title||document.hidden||
       v.mode!=='film'||!v.playing||v.free||v.look||v.turn||v.inspecting||
       u.seeking||u.probe||v.scale!==1||v.speed!==1||quality==='lite'||
       quality==='auto'&&factor<.85)return null
    return [w,h,quality,v.disk,v.grid,v.glow,v.trueLight,v.comfort,v.paired,v.aspect].join('/')
  }
  // On a capable desktop Auto can adapt the size of the reserve instead
  // of reallocating every render target and losing the whole queue.
  // Hold the original detail through warm-up and return memory gradually.
  balanceReserve(){
    if(!this.extended||this.disabled||this.app.factor!==1||!this.key&&!this.view())return false
    if(!this.visible||this.periods.length<10)return true
    if(displayFactor(1,this.periods,this.queued)<1){
      this.bound=this.smallReserve
    }else if(this.bound<this.fullReserve&&this.queued>=this.bound/2&&
             this.periods.filter(ms=>ms<17.5).length>=9){
      this.bound=Math.min(this.fullReserve,this.bound+8)
    }
    this.periods.length=0
    return true
  }
  // Drive production independently of page rAF. A fence limits work in
  // flight without waiting synchronously for the graphics driver.
  pump(){
    if(!this.key)return
    const {app,step}=this,gl=app.gpu.gl
    // An input can land between a drawing task and the main animation
    // callback. Let that callback switch to the live view before drawing.
    if(this.view()!==this.key||app.v.t!==this.time){
      this.timer=setTimeout(this.pump,step)
      return
    }
    try{
      const now=performance.now()
      let at=nextPicture(now,this.through,this.stamp,step)
      const target=this.bound-2
      const wait=Math.max(at-now-target*step,this.submitted+step*.42-now)
      if(wait>1){
        this.timer=setTimeout(this.pump,wait)
        return
      }
      while(this.fences.length){
        const s=this.fences[0],state=gl.clientWaitSync(s,0,0)
        if(state===gl.TIMEOUT_EXPIRED)break
        gl.deleteSync(this.fences.shift())
        if(state===gl.WAIT_FAILED){this.fail();return}
      }
      // A deep reserve of finished pictures helps during a pause. A long
      // queue of unfinished WebGL work can stall the compositor itself.
      // Allow a fourth draw during startup or recovery. Under sustained
      // load, leave the display extra room while the reserve is healthy.
      const lead=this.through-now
      const filling=this.bound===this.fullReserve&&
        (lead<step*10||lead<step*(this.bound-5)&&this.spacing.period>.86&&this.spacing.period<=1.12)
      const limit=filling?4:lead>step*22&&this.spacing.period>1.09?2:3
      if(this.fences.length>=limit){
        this.timer=setTimeout(this.pump,2)
        return
      }
      const ahead=lead/step
      const slots=this.spacing.next(now-this.submitted,step,ahead,this.bound)
      if(slots>1){
        const already=Math.round((at-this.through)/step)
        at+=Math.max(0,slots-already)*step
      }
      const time=(at-this.origin)/1000
      if(time>720)return
      this.through=at
      this.submitted=now
      this.send(time,at,step)
      const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
      if(!fence){this.fail();return}
      this.fences.push(fence)
      gl.flush()
      const delay=Math.max(at-now-(target-1)*step,step*.42)-(performance.now()-now)
      this.timer=setTimeout(this.pump,Math.max(0,delay))
    }catch{
      this.fail()
    }
  }
  show(now,dt){
    if(this.disabled)return false
    const {v,w,h}=this.app
    const state=this.view()
    if(!state||dt<=0||dt>1450){
      this.stop()
      return false
    }
    try{
      if(!this.worker)this.setup()
      if(!this.ready)return false
      if(this.key&&(state!==this.key||Math.abs(v.t-this.time-dt/1000)>.001)){
        this.stop()
        return false
      }
      // A saturated GPU may produce no single-refresh samples during
      // startup. Start after a quarter second at most and finish measuring
      // while buffered playback is already running.
      if(this.warm.length<12){
        this.warmingSince??=now
        if(dt>=3&&dt<=22)this.warm.push(dt)
        if(!this.key&&this.warm.length<12&&now-this.warmingSince<240)return false
        if(!this.key||this.warm.length===12){
          const step=this.warm.length?refreshPeriod(this.warm):1000/60
          if(this.key)this.spacing.period*=this.step/step
          this.step=step
          const reduced=this.key&&this.bound<this.fullReserve
          this.smallReserve=capacity(w,h,step)
          this.fullReserve=capacity(w,h,step,this.extended)
          this.bound=reduced?this.smallReserve:this.fullReserve
        }
      }
      if(!this.key){
        if(this.bound<4){this.disabled=true;return false}
        this.key=state
        this.origin=now-v.t*1000
        this.started=this.through=this.stamp=now
        this.submitted=-Infinity
        this.spacing=new FrameSpacing()
        this.periods=[]
        this.epoch++
        this.worker.postMessage({start:true,epoch:this.epoch,w,h})
        this.timer=setTimeout(this.pump,0)
      }
      this.time=v.t
      if(Math.abs(dt-this.step)<this.step*.12)this.step+=(dt-this.step)/60
      this.stamp=now
      if(now-(this.lit?this.lastPaint:this.started)>1450){
        this.fail()
        return false
      }
      if(this.lit&&!this.visible){
        this.source.classList.add('projecting')
        this.visible=true
      }
      return this.visible
    }catch{
      this.fail()
      return false
    }
  }
}
