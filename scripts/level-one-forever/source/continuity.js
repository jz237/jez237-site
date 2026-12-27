import {Journey,lands,trials,lessons,SQUARE,BOX} from './world.js'
// The renderer only follows a held input while the runway is clear. Keep the
// whole take-off zone (or the apex of a second jump) available on return.
// A budget is permission to show these steps, never to skip ahead unseen.
export function runway(s,move,held){
  const h=s.hero
  if(s.phase==='end'||s.phase==='reveal')return 195
  if(s.sink||s.retry||s.phase!=='out'||h.dive||h.buffer>0)return 6
  if(h.feet<0){
    if(h.carry===3)return 7
    if(h.carry===1&&h.jumps===1)return Math.max(6,Math.min(24,Math.floor((h.vy-4)*6)))
    if(h.carry===2&&!held)return 6
    return h.vy<-3?13:28
  }
  if(!move&&Math.abs(h.vx)<.02)return 120
  const d=Math.sign(move||h.vx),p=lands[h.feet]
  let span=(d>0?p.r-h.x:h.x-p.l)-2.46
  if(h.feet===0)span=Math.min(span,(SQUARE-h.x)*d>0?(SQUARE-h.x)*d-BOX*.5-2.22:Infinity)
  for(const points of [lessons,trials])for(const {x} of points){
    const ahead=(x-h.x)*d
    if(ahead>0)span=Math.min(span,ahead-1.54)
  }
  return Math.max(6,Math.min(84,Math.floor(span*20)))
}
export function extend(limit,ticks){
  // Brake progressively as the control point approaches.
  const soften=Math.min(limit*.8,18)
  const end=limit-soften
  return Math.floor(ticks<end?ticks:limit-soften*Math.exp((end-ticks)/soften))
}
// The main thread can already have submitted a few of the same ticks to
// the waiting slot. Apply only the remaining ones. Keep a new jump queued.
export function confirm(game,view,aspect,shown){
  if(!shown||!(shown.steps>=4))return false
  const ahead=Math.round((game.time-shown.start)*120)
  if(ahead<0||ahead>=shown.steps)return false
  const h=game.hero,buffer=h.buffer
  const fresh=buffer>Math.max(0,shown.buffer-ahead/120)+1.e-5
  if(fresh)h.buffer=Math.max(0,shown.buffer-ahead/120)
  let n=shown.steps-ahead
  while(n>0){
    const count=Math.min(2,n)
    for(let i=0;i<count;i++)game.tick(1/120,shown.move,shown.held)
    view.frame(game,aspect,count/120)
    n-=count
  }
  if(fresh)h.buffer=buffer
  return true
}
// This lives alongside the WebGL context, outside the page's event queue.
// The scene uses a private structured clone. The page runs the real events,
// audio, saves and input exactly once on the original 120 Hz integrator.
export class Continuity{
  constructor(){
    this.poll=this.poll.bind(this)
    this.id=null;this.extra=0;this.offset=0
  }
  rest(){
    if(this.id!==null){clearTimeout(this.id);this.id=null}
    this.snapshot=null
  }
  accept(scene,state,stamp){
    const v=scene.view,now=performance.now()
    if(state.time<this.sent||state.phase==='start')this.offset=0
    else if(this.extra&&!this.camera&&!this.twilight)this.offset=Math.max(this.offset,this.ambient-state.time)
    state.ambient=state.time+this.offset
    this.rest()
    const more=this.extra;this.extra=0
    this.camera=null
    const follow=v.fixed&&v.pin&&!v.settled&&!v.lighting&&!v.compare&&state.era===4
    // While a still is held there are no new frames. On a 30 Hz 4K
    // transfer the first new image can just miss a swap. Schedule one
    // earlier step for the camera or the sky, with the subject frozen.
    const waking=this.lastHold&&scene.w*scene.h>4590000&&v.period>=27&&v.period<38
    this.lastHold=v.fixed&&v.settled&&!v.compare
    this.twilight=waking&&v.fixed&&v.lighting&&!v.compare&&state.phase==='end'&&state.era===4
    const opening=waking&&(follow||this.twilight)
    if((!v.fixed||follow||this.twilight)&&state.phase!=='start'){
      this.buffer=state.hero.buffer;this.move=v.move;this.held=v.held
      this.sent=state.time;this.when=this.last=now;this.stamp=stamp;this.steps=0
      // When a 4K display's slow handoff runs at 30 Hz, a small
      // variation in transfer time can push a whole state past the
      // next swap. Fill the middle of that long interval with two
      // physics ticks, only on a measured slow 30 Hz moving surface.
      this.slack=!!scene.limitedTransfer&&scene.quality!=='fine'
      this.middle=this.slack&&!follow&&v.period>=27&&scene.quality==='auto'&&
        scene.w*scene.h>4590000&&!scene.strain&&state.time>1&&state.era>3.49&&state.phase!=='end'
      // The camera has only a stationary subject and a known target.
      // Give it its own 60 Hz wake-up while the compositor transfers the
      // previous preview. Bound the step if a wake-up itself arrives late.
      this.following=this.slack&&follow
      this.refresh=this.following?1000/60:Math.min(34,Math.max(this.slack?1000/30:8,v.period||1000/60))
      this.scene=scene;this.snapshot=state
      this.next=this.middle||this.following||opening?16:this.slack&&!follow?109:this.refresh+2.3
      this.id=setTimeout(this.poll,this.next)
    }
    return more
  }
  poll(){
    this.id=null
    const now=performance.now(),age=now-this.when
    if(age>2100){this.rest();return}
    const scene=this.scene,v=scene.view,s=this.snapshot
    // A pending reply always owns the next available slot. If an
    // isolated GPU spike has subsided, resume at the learned refresh.
    if(scene.pipe?.waiting||scene.pipe?.full(now)){
      this.id=setTimeout(this.poll,Math.max(7,this.refresh*.64))
      return
    }
    if(this.twilight){
      Journey.prototype.light.call(s,Math.min(.017,age*.001),true)
      this.finish(scene,v,s,now,age,true)
      return
    }
    if(v.fixed){
      // Keep the physics, light and cloth exactly frozen. The camera can
      // still reach its destination independently. Reserve the first
      // exposure until the page has confirmed the final framing.
      const dt=Math.min(this.following?.021:.045,(now-this.last)*.001)
      this.last=now
      v.frame(s,scene.aspect,dt)
      const ready=v.settled
      v.settled=false
      this.camera={x:v.x,y:v.y,z:v.z,height:v.height,width:v.width,
        azimuth:v.azimuth,elevation:v.elevation,distance:v.distance}
      this.finish(scene,v,s,now,age,ready)
      return
    }
    if(!this.extra){
      Object.setPrototypeOf(s,Journey.prototype)
      this.limit=runway(s,v.move,v.held)
    }
    // A late wakeup is not several rendered frames. Bound each visible move.
    const cap=Math.min(6,Math.ceil(this.refresh*.12)+1)
    const upto=this.middle&&!this.extra?2:Math.min(this.steps+cap,extend(this.limit,age*.12))
    const dt=(upto-this.steps)/120
    while(this.steps<upto){s.tick(1/120,v.move,v.held);this.steps++}
    this.ambient=s.ambient=this.sent+this.offset+Math.min(.165*this.extra+.06,age*.001)
    if(dt>0)v.frame(s,scene.aspect,dt)
    this.finish(scene,v,s,now,age,false)
  }
  finish(scene,v,s,now,age,ready){
    v.recover=true
    scene.draw(s,null)
    scene.pipe?.mark(now)
    this.extra++
    if(ready){this.rest();return}
    this.next=this.slack&&!this.middle&&!v.fixed?performance.now()-this.when+43:Math.max(this.next+this.refresh,age+this.refresh*.72)
    this.id=setTimeout(this.poll,Math.max(2,this.when+this.next-performance.now()))
  }
}
