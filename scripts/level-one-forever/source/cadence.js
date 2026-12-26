// A 30 Hz screen is allowed to be a 30 Hz screen. Learn the idle cadence
// from frames that aren't doing the expensive modern render. Ignore isolated
// hitches and adjust resolution only after a sustained shortfall.
export class Cadence{
  constructor(){
    this.step=1000/60;this.probe=[];this.rank=0;this.clean=0;this.unsteady=0;this.spare=0
    this.clear()
  }
  clear(){
    this.count=0;this.shortfall=0;this.pressure=0;this.time=0;this.early=0
  }
  observe(milliseconds,active,late,cost,delivery=0){
    if(milliseconds<3||milliseconds>170)return
    if(!active){
      if(milliseconds<45){
        this.probe.push(milliseconds)
        if(this.probe.length===12||this.probe.length===42){
          this.step=Math.min(1000/30,Math.max(1000/90,this.probe.slice().sort((a,b)=>a-b)[Math.floor(this.probe.length*.18)]))
          if(this.probe.length>=42)this.probe.length=0
        }
      }
      this.clear()
      this.unsteady=0;this.spare=0
      return
    }
    this.time+=milliseconds
    this.count++
    if(milliseconds>this.step*1.38||late)this.shortfall++
    if(cost>this.step*.89||late)this.pressure++
    if(!late&&delivery>0&&delivery<this.step*.68&&cost<this.step*.47&&milliseconds<this.step*1.24)this.early++
    if(this.time<810||this.count<16)return
    const ratio=this.shortfall/this.count
    let before=this.rank
    this.clean=(ratio<.07&&this.pressure<this.count*.07)?this.clean+this.time:0
    // One short burst of OS scheduling delays shouldn't cause a new set
    // of GPU buffers. Respond quickly to a consistently overloaded renderer.
    const work=this.pressure/this.count
    // A renderer delivering most frames well ahead of the next refresh
    // has room for the current scene. Don't allocate smaller buffers for
    // a few dropped callbacks. Return from deep reductions sooner once
    // both drawing and delivery consistently fit in the available time.
    const slack=this.early/this.count
    this.spare=slack>.81&&ratio<.07?this.spare+this.time:0
    this.unsteady=(ratio>.19||work>.55)&&slack<.55?this.unsteady+1:0
    if(this.unsteady>=2||work>.72||ratio>.69)this.rank=Math.min(3,this.rank+1)
    else if(this.clean>11500||this.spare>(this.rank>1?3400:7100))this.rank=Math.max(0,this.rank-1)
    this.clear()
    if(before===this.rank)return
    this.clean=0;this.unsteady=0;this.spare=0
    return [1,.85,.7,.55][this.rank]
  }
}

// A missed refresh is a warning to postpone secondary views. Keep native
// resolution and input timing through a short burst. Sustained shortages
// still go through Cadence so only that path can resize the main buffer.
export class Recovery{
  constructor(){this.frames=0}
  step(elapsed,refresh,busy,cost,active){
    if(!active){this.frames=0;return false}
    if(elapsed>refresh*1.47||busy||cost>refresh*.79)this.frames=9
    else if(this.frames)this.frames--
    return this.frames>0
  }
}

// Count simulation time against the last frame the renderer completed. A
// delayed worker must not run the keeper out of a jump window unseen. This
// never changes the 120 Hz integrator and there is no catch-up burst.
export class PresentationClock{
  constructor(){this.frame=-1;this.lead=0}
  advance(elapsed,frame,refreshMs,playing){
    const dt=Math.max(0,Math.min(elapsed,.085))
    if(!playing){this.frame=-1;this.lead=0;return dt}
    if(this.frame!==frame){this.frame=frame;this.lead=0}
    const limit=Math.min(.085,Math.max(.05,.0022*refreshMs))
    const delta=Math.min(dt,Math.max(0,limit-this.lead))
    this.lead+=delta
    return delta
  }
}

// A cold load can leave one or two expensive mixed-era draws. Ignore
// those CPU times. If the four existing warm-up frames disagree, try up
// to four cheap monochrome frames before committing to an output size.
export class TransferCheck{
  slow=0
  fast=0
  observe(draw,delay){
    if(draw>=16||delay<0)return
    if(delay>22&&delay<102)this.slow++
    else if(delay<=16)this.fast++
  }
  get limited(){return this.slow>=3}
  get uncertain(){return !this.limited&&this.fast<3}
}

// On some compositors, the cost of passing a large OffscreenCanvas back to
// the page dominates even a trivially cheap draw. Lowering the scene detail
// alone never touches that copy. Require several consecutive slow transfers
// with a fast draw, and never learn from a frozen photograph or a long pause.
export class Delivery{
  streak=0
  limited=false
  observe(delay,draw,pixels,active){
    if(this.limited)return false
    const copied=active&&pixels>4590000&&delay>25&&delay<94&&draw<12.6&&delay-draw>18
    this.streak=copied?this.streak+1:0
    if(this.streak<6)return false
    this.limited=true
    return true
  }
}
export function handoff(width,height,limited,inspect){
  if(!limited||inspect||width*height<=4590000)return 1
  return Math.min(1,Math.sqrt(2073600/(width*height)))
}
