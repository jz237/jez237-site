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
  // A renderer reply can finish a delayed frame on the main thread.
  // Its callback time may split a single display refresh in two. Learn
  // the display period only from original browser animation timestamps.
  pulse(stamp,calibrate=true){
    const dt=stamp-this.stamp
    this.stamp=stamp
    if(dt>=3)this.measure(dt,calibrate)
  }
  measure(milliseconds,calibrate=true){
    if(milliseconds>=45)return
    const a=this.probe
    a.push(milliseconds)
    if(a.length!==12&&a.length!==42)return
    // A busy renderer may miss every other callback on a fast screen.
    // Only a quiet sample may lengthen a known refresh period. A clear
    // majority of faster timestamps can shorten it during the game.
    const t=a.slice().sort((x,y)=>x-y)[Math.floor(a.length*(calibrate ? .18 : .57))]
    const period=Math.min(1000/30,Math.max(1000/90,t))
    if(!this.known||(calibrate||period<this.step)&&Math.abs(period-this.step)>.42)this.step=period
    this.known=true
    if(a.length>=42)a.length=0
  }
  observe(milliseconds,active,late,cost,delivery=0){
    if(milliseconds<3||milliseconds>170)return
    if(!active){
      if(this.stamp===undefined)this.measure(milliseconds)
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
  severe=0
  slow=0
  fast=0
  observe(draw,delay){
    if(draw>=16||delay<0)return
    if(delay>22&&delay<102)this.slow++
    else if(delay<=16)this.fast++
    else if(draw<10&&delay>=102&&delay<420)this.severe++
  }
  get limited(){
    return this.slow>=3||(this.severe>=2&&this.severe+this.slow>=4&&this.fast<2)
  }
  get uncertain(){return !this.limited&&this.fast<3}
}

// On some compositors, the cost of passing a large OffscreenCanvas back to
// the page dominates even a trivially cheap draw. Lowering the scene detail
// alone never touches that copy. Require several consecutive slow transfers
// with a fast draw. Ignore idle exposures, isolated hitches and long pauses.
export class Delivery{
  streak=0
  limited=false
  recent=[]
  observe(delay,draw,pixels,active){
    if(this.limited)return false
    if(!active||pixels<=4590000||delay>=420){
      this.streak=0;this.recent.length=0
      return false
    }
    const late=delay>25&&delay-draw>18
    const fast=late&&draw<12.6
    this.streak=fast&&delay<94?this.streak+1:0
    // Extremely slow copies can exceed the ordinary hitch threshold every
    // time. Look for a cluster of those copies, interspersed with a few
    // expensive draws, before switching to the smaller moving surface.
    if(fast&&delay>=94||this.recent.length){
      const list=this.recent
      list.push(!late?0:!fast?1:delay<94?2:3)
      if(list.length===8){
        let blocked=0,quick=0,severe=0
        for(const sample of list){
          if(sample)blocked++
          if(sample>=2)quick++
          if(sample===3)severe++
        }
        list.shift()
        if(blocked>=6&&quick>=4&&severe>=3)this.limited=true
        else if(!severe)list.length=0
      }
    }
    if(!this.limited&&this.streak<6)return false
    this.limited=true
    return true
  }
}
// Respond to sustained GPU debt even when the page misses so much time
// there aren't enough ordinary intervals to estimate a display cadence.
// Auto can change the moving scene size. High only sheds multisampling.
// Both retain the full-resolution still.
export class Congestion{
  hits=0
  buildup=0
  recentWait=0
  clear=0
  active=false
  observe(age,dt,live,oldest=0,period=0){
    // On fast displays a succession of 35–100 ms GPU waits can hold the
    // page for half a second before four of them reach the severe band.
    // Count time spent waiting on an old fence. A long page callback or
    // a slow submission with an empty GPU queue contributes nothing.
    // Cap one stall at five 60 Hz intervals and require at least seven.
    if(!live||this.active||!(period>0&&period<25))this.recentWait=0
    else{
      this.recentWait=Math.max(0,this.recentWait-dt*.25)
      if(age>=34&&oldest>=67&&dt>=21)this.recentWait+=Math.min(age,83)
    }
    if(!live)return
    // A quick worker can report a small wait each frame while the oldest
    // GPU command keeps falling behind. Require a cluster of those waits.
    // A paused tab, a single preemption or ordinary 30 Hz pacing is not
    // evidence of sustained contention on a fast screen.
    const deep=period>0&&period<25&&oldest>Math.max(60,3.91*period)&&age>=13
    this.buildup=deep?Math.min(7,this.buildup+1):Math.max(0,this.buildup-.096)
    if(age>=59)this.hits+=age>=143?3:1
    else if(age<22&&dt<37)this.hits=Math.max(0,this.hits-.33)
    // A single late heartbeat shouldn't discard six seconds of headroom.
    // A real queue reaching the severe range resets the recovery window.
    this.clear=!deep&&age<38&&dt<42?this.clear+Math.min(34,dt):
      age>102||dt>178?0:Math.max(0,this.clear-3*Math.max(34,age,dt))
    if(!this.active&&(this.hits>=4||this.buildup>=5||this.recentWait>=117)){
      this.active=true;this.clear=this.hits=this.buildup=this.recentWait=0
      return true
    }
    if(this.active&&this.clear>=6840){
      this.active=false;this.clear=this.hits=this.buildup=0
      return false
    }
  }
}
// A queue behind another application is independent of the compositor's
// ability to accept a 4K surface. Keep that surface in place, including the
// retro eras, and bound the 3D preview to at least a quarter of the pixels.
export function motionScale(width,height,nominal,scale){
  return Math.max(width*height>4590000?.5:0,nominal*scale)
}
export function handoff(width,height,limited,inspect){
  if(!limited||inspect||width*height<=4590000)return 1
  return Math.min(1,Math.sqrt(2073600/(width*height)))
}
