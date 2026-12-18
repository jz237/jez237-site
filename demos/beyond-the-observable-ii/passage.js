import {Engine} from './render.js'
import {T,globals,sat,smooth,pi,tau,min,max,floor,sin,cos,exp,warmTextures,retainTextures,reducedMaps} from './matter.js'
import {Journey,atlas,premiere} from './atlas.js'
import {Mixer} from './music.js'
import {prepareBuffers,assemble} from './staging.js'

const prefix='jez237.passage2.'
function load(key,fallback){
 try{return JSON.parse(localStorage.getItem(prefix+key))??fallback}catch{return fallback}
}
function store(key,value){
 try{localStorage.setItem(prefix+key,JSON.stringify(value));return true}catch{return false}
}
const clamp=(x,a,b)=>max(a,min(b,x))
const round=x=>Math.round(x*1000)/1000
const ok=idx=>Number.isInteger(idx)&&idx>=0&&idx<100000
const neutral=()=>({turn:0,pitch:0,zoom:0,look:0,nod:0})
const sanitize=s=>String(s||'').trim().slice(0,36)
const valid=pos=>pos&&ok(pos.idx)&&(pos.infinite||pos.idx<60)&&Number.isFinite(pos.age)&&typeof pos.seed==='string'
const goodTrace=x=>Array.isArray(x)&&x.length<=180&&x.every(v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite))
export function preferences(){
 const opts=load('settings',{}),p={}
 for(let [k,x] of Object.entries({volume:.62,music:.85,effects:.88,bass:.72}))p[k]=Number.isFinite(opts[k])?sat(opts[k]):x
 p.mix=['night','tv','phones'].includes(opts.mix)?opts.mix:'tv'
 p.quality=['auto','full','low','4k'].includes(opts.quality)?opts.quality:'auto'
 p.gentle=typeof opts.gentle==='boolean'?opts.gentle:matchMedia('(prefers-reduced-motion: reduce)').matches
 p.awake=!!opts.awake
 p.mute=!!opts.mute;p.names=!!opts.names;p.compare=!!opts.compare
 return p
}
export function newSeed(){
 let words=['Vega','Altair','Mira','Lacerta','Pavo','Kite','Argo','Mare','Lyra','Draco','Sail','Helix','Elara','Cetus','Thule','Atria']
 let n=crypto.getRandomValues(new Uint32Array(2))
 return words[n[0]%words.length]+'-'+n[1].toString(36).toUpperCase().padStart(6,'0')
}
export const rates=[.25,.5,.75,1,1.25,1.5,2,3]
export class Voyage extends EventTarget{
 constructor(canvas){
   super()
   this.prefs=preferences();this.engine=new Engine(canvas);this.audio=new Mixer(this.prefs)
   this.apply()
   this.resumePoint=load('resume',null)
   if(!valid(this.resumePoint))this.resumePoint=null
   let marks=load('marks',[])
   this.marks=Array.isArray(marks)?marks.filter(valid).slice(0,60):[]
   let found=load('found',[1])
   this.known=new Set(Array.isArray(found)?found.filter(i=>ok(i)&&i>=1&&i<=60):[1])
   this.seed=load('seed',null);if(typeof this.seed!=='string'||!this.seed)this.seed=newSeed()
   this.mode='lobby';this.journey=new Journey()
   this.speed=1;this.trace=[];this.route=[];this.spine=[]
   this.ticket=0;this.cache=new Map();this.destination=null
   this.idx=0;this.age=0;this.seconds=0;this.prevMs=null;this.lastSave=0
   this.target=neutral();this.resetView()
   this.sleeping=document.hidden;this.lost=false;this.paused=false;this.explore=false
   this.stalls=0;this.frameCount=0;this.turning=false;this.raf=0
   this.updated=()=>{}
   canvas.addEventListener('webglcontextlost',e=>{
     e.preventDefault();this.lost=true;this.save();this.audio.stop();this.signal('disconnected')
   })
   canvas.addEventListener('webglcontextrestored',()=>{
     this.lost=false;this.prevMs=null;this.engine.pace.reset();this.signal('restored')
   })
   document.addEventListener('visibilitychange',()=>this.suspend(document.hidden))
   window.addEventListener('pagehide',()=>this.suspend(true))
   window.addEventListener('pageshow',()=>this.suspend(document.hidden))
 }
 get row(){return this.current?.row??this.journey.get(this.idx)}
 get time(){return this.row.start+this.age}
 get live(){return this.mode==='play'}
 get crossing(){let r=this.row;return r.cross?sat((this.age-r.duration+r.cross)/r.cross):0}
 signal(type,detail){this.dispatchEvent(new CustomEvent(type,{detail}))}
 apply(){
   const e=this.engine
   globals.gentle.value=this.prefs.gentle?1:0
   globals.comparison.value=this.prefs.compare?1:0
   if(e.pace.mode!==this.prefs.quality){e.pace.preset(this.prefs.quality);e.size()}
   this.audio.settings();store('settings',this.prefs)
 }
 suspend(hidden){
   if(hidden===this.sleeping)return
   this.sleeping=hidden;this.prevMs=null;this.engine.pace.reset()
   if(hidden){this.save();this.audio.stop()}
   else if(this.audio.on&&['suspended','interrupted'].includes(this.audio.c?.state))this.audio.c.resume().catch(()=>this.signal('unavailable'))
   this.signal('visibility')
 }
 archiveSeed(s){
   this.seed=sanitize(s)||newSeed()
   return store('seed',this.seed)
 }
 point(){
   return {idx:this.idx,age:round(this.age),seed:this.journey.seed,infinite:this.journey.infinite,
    trace:this.trace.slice(),route:this.route.slice(),spine:this.spine.slice(),sample:this.sampleIndex,
    seconds:round(this.seconds),arrivalShift:round(this.arrivalShift||0),
    view:this.explore?Object.fromEntries(Object.entries(this.engine.view).map(([k,v])=>[k,round(v)])):null,
    answerBeat:Number.isFinite(this.answerBeat)?round(this.answerBeat):null,stamp:Date.now()}
 }
 save(){
   if(!this.live||!this.current||this.destination)return
   this.resumePoint=this.point()
   this.saved=store('resume',this.resumePoint)
 }
 bookmark(){
   if(!this.live)return false
   let p=this.point()
   this.marks=[p,...this.marks.filter(x=>x.seed!==p.seed||x.idx!==p.idx||x.infinite!==p.infinite||Math.abs(x.age-p.age)>1)].slice(0,36)
   return store('marks',this.marks)
 }
 removeMark(stamp){
   this.marks=this.marks.filter(v=>v.stamp!==stamp)
   store('marks',this.marks)
 }
 static key(row){return [row.idx,row.id,row.seed,row.duration].join('-')}
 prepare(row){
   if(!row)return Promise.resolve(null)
   const key=Voyage.key(row)
   if(this.cache.has(key))return this.cache.get(key).wait
   let entry={key,row}
   this.cache.set(key,entry)
   entry.wait=(async()=>{
     let scene={...row,route:this.route.slice(-60),spine:this.spine.slice(-180)}
     let trace=this.trace.slice()
     let [,packet]=await Promise.all([warmTextures(row.id),this.current?prepareBuffers(scene,trace):Promise.resolve(null)])
     if(this.cache.get(key)!==entry)return null
     let w=assemble(scene,trace,packet)
     entry.world=w
     await this.engine.prime(w)
     if(this.cache.get(key)!==entry){w.dispose();return null}
     this.engine.preflight(w)
     entry.ready=true
     return entry
   })().catch(e=>{this.cache.delete(key);entry.world?.dispose();throw e})
   return entry.wait
 }
 forget(except){
   for(let [key,r] of this.cache){
    if(except.has(key))continue
    if(r.ready)r.world.dispose()
    this.cache.delete(key)
   }
   retainTextures([...this.cache.values()].map(r=>r.row.id))
 }
 reserve(){
   if(!this.current)return
   const next=this.live?this.journey.get(this.idx+1):null
   let keep=new Set([this.current.key])
   if(next)keep.add(Voyage.key(next))
   if(this.previous)keep.add(this.previous.key)
   if(this.destination)keep.add(Voyage.key(this.destination))
   this.forget(keep)
   this.next=next
   this.loadingFollowing=false;this.loadingSound=false
   this.audio.prune([this.row,next])
 }
 stageNext(){
   let row=this.next
   if(!row||!this.live)return
   if(!this.loadingSound&&this.audio.on){
     this.loadingSound=true;this.audio.warm(row)
   }
   if(this.loadingFollowing)return
   this.loadingFollowing=true
   this.prepare(row).catch(e=>this.fail(e))
 }
 nextEntry(){return this.next&&this.cache.get(Voyage.key(this.next))}
 async mount(){
   this.current=await this.prepare(premiere[0])
   this.frame=now=>{
     try{this.tick(now)}catch(e){this.fail(e);return}
     this.raf=requestAnimationFrame(this.frame)
   }
   this.frame(performance.now())
   this.signal('ready')
 }
 async sound(enabled){
   this.prefs.mute=!enabled
   if(enabled){
     await this.audio.unlock()
     if(this.audio.disabled)this.signal('unavailable')
     this.audio.warm(this.row)
     this.loadingSound=false
   }
   this.apply();this.signal('controls')
 }
 async start({infinite=false,seed=this.seed,position=null,sound=true}={}){
   if(valid(position)){infinite=!!position.infinite;seed=position.seed}else position=null
   if(infinite)this.archiveSeed(seed)
   const idx=position?.idx||0
   this.trace=goodTrace(position?.trace)?position.trace:[]
   this.spine=goodTrace(position?.spine)?position.spine:[]
   this.route=Array.isArray(position?.route)?position.route.filter(n=>Number.isInteger(n)&&n>=1&&n<=60).slice(-60):[]
   this.traceClosed=this.trace.length>=6
   this.journey=new Journey(infinite?this.seed:'meridian',infinite)
   this.paused=false;this.explore=false;this.speed=1;this.finished=false
   this.mode='opening';this.resetView()
   let requestNo=++this.ticket
   let enable=sound?this.audio.unlock():Promise.resolve()
   if(!sound){this.audio.stop();this.audio.on=false}
   this.prefs.mute=!sound;this.apply()
   const row=this.journey.get(idx);this.destination=row;this.signal('state')
   let entry=this.prepare(row)
   let warm=enable.then(()=>sound&&this.audio.warm(row))
   let next=this.journey.get(idx+1)
   if(position&&next&&position.age>=row.duration-row.cross-1)await this.prepare(next)
   let [record]=await Promise.all([entry,Promise.race([warm,new Promise(res=>setTimeout(res,1900))])])
   if(requestNo!==this.ticket||!record)return
   this.destination=null;this.previous=null;this.mode='play';this.prevMs=null
   if(position?.view&&Object.keys(this.target).every(k=>Number.isFinite(position.view[k]))){
     const v=position.view
     this.target={turn:Math.atan2(sin(v.turn),cos(v.turn)),pitch:clamp(v.pitch,-1.49,1.49),
        zoom:clamp(v.zoom,-2.72,1.35),look:Math.atan2(sin(v.look),cos(v.look)),nod:clamp(v.nod,-1.52,1.52)}
     Object.assign(this.engine.view,this.target);this.explore=true
   }
   this.visit(record,position?.age||0,false,position)
   if(sound&&this.audio.disabled)this.signal('unavailable')
   if(this.explore)this.signal('restoredview')
   this.signal('state');this.save()
 }
 async home(){
   this.save();let requestNo=++this.ticket
   this.audio.stop();this.previous=null;this.mode='opening';this.destination=premiere[0]
   this.signal('state')
   const first=await this.prepare(premiere[0])
   if(!first||requestNo!==this.ticket)return
   this.destination=null;this.current=first;this.mode='lobby';this.hop=null;this.seconds=0;this.idx=0;this.age=0
   this.prevMs=null;this.paused=false;this.explore=false;this.journey=new Journey()
   this.resetView();this.reserve();this.signal('state')
 }
 visit(entry,age,carry,memory=null){
   let r=entry.row
   this.prevCross=false;this.staging=false;this.hop=null
   if(carry)this.previous=this.current
   this.current=entry;this.idx=r.idx
   this.age=clamp(age,0,r.duration-.0001)
   this.seconds=Number.isFinite(memory?.seconds)?clamp(memory.seconds,this.age,this.age+604800):this.age+(carry?this.arrivalShift||0:0)
   this.arrivalShift=Number.isFinite(memory?.arrivalShift)?clamp(memory.arrivalShift,0,604800):0
   this.stall=false
   if(this.route.at(-1)!==r.id)this.route.push(r.id)
   if(this.route.length>60)this.route.shift()
   if(!this.known.has(r.id)){this.known.add(r.id);store('found',[...this.known])}
   this.sampleIndex=Number.isInteger(memory?.sample)?clamp(memory.sample,0,3):[.11,.38,.65].filter(x=>x<age/r.duration).length
   this.answerBeat=r.id===59&&Number.isFinite(memory?.answerBeat)?clamp(memory.answerBeat,0,15):null
   this.reserve()
   this.audio.warm(r)
   this.save()
   this.signal('visit',r)
 }
 async goto(idx,age=0){
   if(!this.live||!ok(idx))return
   const r=this.journey.get(idx)
   if(!r)return
   const requestNo=++this.ticket
   this.destination=r;this.signal('controls')
   let current=this.current
   let want=new Set([current.key,Voyage.key(r)])
   if(this.next)want.add(Voyage.key(this.next))
   if(this.previous)want.add(this.previous.key)
   if(this.hop)want.add(this.hop.entry.key)
   this.forget(want)
   this.audio.warm(r)
   const entry=await this.prepare(r)
   if(requestNo!==this.ticket||!entry)return
   let next=this.journey.get(idx+1)
   if(age>=r.duration-r.cross-2&&next)await this.prepare(next)
   if(requestNo!==this.ticket)return
   this.destination=null;this.audio.reset();this.prevMs=null
   this.explore=false;this.resetView();this.previous=null
   if(current===entry){
     this.answerBeat=null;this.arrivalShift=0;this.age=this.seconds=clamp(age,0,r.duration-.001);this.prevCross=false;this.stall=false
     this.sampleIndex=[.11,.38,.65].filter(x=>x<this.age/r.duration).length
     this.save();this.signal('seek');this.signal('controls')
   }else{
     this.previous=current
     let before=this.age,ambient=this.seconds
     this.visit(entry,age,false)
     if(!this.crossing)this.hop={entry:current,age:before,ambient,left:0,duration:this.prefs.gentle?.74:.91}
   }
 }
 skip(by){return this.goto(max(0,(this.destination?.idx??this.idx)+by))}
 replay(){
   let i=this.crossing||this.idx===0?this.idx:this.idx-1
   const r=this.journey.get(i)
   return this.goto(i,max(0,r.duration-r.cross-2.4))
 }
 pause(){
   if(!this.live)return
   this.paused=!this.paused;this.prevMs=null;this.save();this.signal('controls')
 }
 detour(force=!this.explore){
   if(!this.live)return
   this.explore=force
   if(!force){
     this.target=neutral()
     for(let key of ['turn','look'])this.engine.view[key]=Math.atan2(sin(this.engine.view[key]),cos(this.engine.view[key]))
     this.paused=false
     this.finishTrace()
   }
   this.signal('controls')
 }
 finishTrace(){
   if(this.trace.length>=6)this.traceClosed=true
   else this.trace=[]
 }
 answer(){
   if(this.row.id!==59||this.answerBeat!==null)return
   const u=this.age/(this.row.duration-this.row.cross)
   if(u>.518&&u<.713){this.answerBeat=0;this.signal('response')}
 }
 move(dx=0,dy=0,dz=0,head=false){
   if(!this.live)return
   if(!this.explore)this.detour(true)
   const q=this.target
   if(Math.abs(dx)+Math.abs(dy)+Math.abs(dz)>.001)this.answer()
   if(head){q.look-=dx;q.nod=clamp(q.nod+dy,-1.52,1.52)}
   else {q.turn+=dx;q.pitch=clamp(q.pitch+dy,-1.49,1.49)}
   q.zoom=clamp(q.zoom+dz,-2.72,1.35)
   if(!this.traceClosed&&(dx||dy)){
     const h=this.trace.at(-1),x=round(q.turn-q.look),y=round(q.pitch+q.nod)
     if(!h||Math.hypot(h[0]-x,h[1]-y)>.014)this.trace.push([x,y])
     if(this.trace.length>=140)this.traceClosed=true
   }
 }
 glance(){
   if(!this.live)return
   if(!this.explore)this.detour(true)
   this.answer()
   let b=this.target
   b.look=Math.abs(b.look)>.56?0:pi
   b.nod=0;this.signal('controls')
 }
 changeRate(r){
    if(!rates.includes(r))return
    this.speed=r;this.signal('controls')
 }
 resetView(){
   this.target=neutral();Object.assign(this.engine.view,this.target)
 }
 finish(){
   this.mode='end';this.age=this.row.duration;this.finished=true;this.audio.stop()
   this.resumePoint=null;store('resume',null);this.signal('finish');this.signal('state')
 }
 fail(e){
   if(this.mode==='error')return
   console.error(e);this.save();this.mode='error';this.audio.stop();cancelAnimationFrame(this.raf);this.signal('failure')
 }
 tick(now){
   let dt=this.prevMs===null?0:max(0,(now-this.prevMs)/1000)
   this.prevMs=now
   let engine=this.engine
   if(this.sleeping||this.lost||!this.current||this.mode==='error')return
   if(this.mode==='lobby'&&now-(this.lastLobby||0)<(this.prefs.gentle?100:32))return
   this.lastLobby=now
   const playing=this.live&&!this.paused&&!this.destination
   if(playing){
     if(this.answerBeat!==null)this.answerBeat+=dt*this.speed
     if(!this.explore){
       let delta=dt*this.speed
       if(this.next&&this.age+delta>=this.row.duration-this.row.cross&&!this.nextEntry()?.ready){
         if(!this.stall){this.stalls++;this.signal('buffer')}
         this.stall=true;this.stageNext()
       }else{
         this.stall=false;this.age+=delta;this.seconds+=delta
         if(this.age>=this.row.duration){
           if(this.next){
             let overflow=this.age-this.row.duration
             this.visit(this.nextEntry(),overflow,true)
           }else this.finish()
         }
       }
     }else{this.seconds+=dt*this.speed;if(this.crossing)this.arrivalShift+=dt*this.speed}
   }else if(this.mode==='end'||this.mode==='lobby')this.seconds+=dt*(this.mode==='end'?.72:.42)
   let r=this.row,w=this.current.world
   engine.pace.sample(now,this.live&&!this.paused)
   if(this.live&&this.next&&(this.age>1.1||this.idx>0&&this.age>r.duration-r.cross-16)&&!this.destination){
      // A scene which reads the path needs the current visit's third sample.
      // Sound can prefetch while those last headings are still arriving.
      if(this.next.id===57&&this.age<min(.655*r.duration,r.duration-r.cross-4.3)){
        if(!this.loadingSound&&this.audio.on){this.audio.warm(this.next);this.loadingSound=true}
      }else this.stageNext()
   }
   if(this.previous&&this.age>9.51&&!this.hop&&!this.destination){
     let old=this.previous
     this.previous=null
     if(old.key!==this.current.key&&old.key!==(this.next&&Voyage.key(this.next))){
       this.cache.delete(old.key);old.world.dispose()
       retainTextures([...this.cache.values()].map(a=>a.row.id))
     }
   }
   const view=engine.view
   let drift=max(.0,min(.15,dt))
   for(const k in this.target){
      let delta=this.target[k]-view[k]
      let slow=!this.explore?3.9:k==='look'?5.9:12
      view[k]+=delta*(1.-exp(-drift*slow))
      if(Math.abs(delta)<.0001)view[k]=this.target[k]
   }
   const clock=this.mode==='lobby'?1.44+.55*sin(.14*this.seconds):this.age
   w.answerBeat=this.answerBeat
   w.update(clock,this.seconds)
   if(this.live&&this.age/r.duration>=[.11,.38,.65][this.sampleIndex]){
      // A compressed path of sampled headings. Local storage only.
      const d=w.look.clone().sub(w.pos).normalize()
      this.spine.push([round(d.x),round(d.y)])
      if(this.spine.length>180)this.spine.shift()
      this.sampleIndex++
   }
   let phase=this.crossing,q=this.nextEntry(),to=q?.world
   if(this.hop&&this.live&&!phase){
     const h=this.hop
     h.left+=dt
     h.entry.world.update(h.age,h.ambient+h.left)
     engine.draw(h.entry.world,w,sat(h.left/h.duration),3,r.variant)
     if(h.left>=h.duration)this.hop=null
   }else if(phase&&q?.ready){
     this.hop=null
     let lead=this.age-r.duration
     // Camera velocity tends to one as the incoming world takes the clock.
     to.update(max(-2.1,2.1*Math.tanh(lead/2.1)),lead+this.arrivalShift)
     engine.draw(w,to,phase,r.lane,r.variant)
     if(!this.prevCross){this.signal('cross',r);this.prevCross=true}
   }else if(this.previous&&this.age<9.32&&cos(view.look)<-.21&&this.live){
     let back=this.previous.world
     back.update(back.duration-.19,back.duration+this.age)
     engine.draw(w,back,smooth(-.21,-1,cos(view.look))*smooth(9.32,.26,this.age)*.64,0,back.variant)
   }else engine.draw(w)
   this.frameCount++
   if(this.live){
     this.audio.tick(r,this.age,this.speed,this.paused||this.stall||!!this.destination,this.explore,view,this.answerBeat,w.roll*(this.prefs.gentle?.18:1))
     if(!this.audioWarn&&this.audio.failures.size&&!this.prefs.mute){this.audioWarn=true;this.signal('missingaudio')}
     if(!this.textureWarn&&reducedMaps.size){this.textureWarn=true;this.signal('mapdetail')}
     if(now-this.lastSave>4200){this.save();this.lastSave=now}
   }
   this.updated(now)
 }
}
