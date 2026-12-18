import {clamp,smooth,gate,TAU,wrap,sin,cos,seed,mix} from './core.js'
// A lineage is intentionally tiny. No pointer trails, exact intervals, fingerprints,
// cross-site identifiers or network writes. Growth runs on elapsed time, not timers.
export const KEY='lacuna.07.garden.v2', DAY=86400000
const fields=['born','stamp','seed','hours','kind','stress','probes','light','song','meals','contacts','rests','episodes','endMask','rareMask','age','bias','branch','ring','crown','rough','scarMask']
const names=['Listening','Skittish','Inquisitive','Mimetic']
const finite=(x,max=1e6)=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=max
function fresh(now,n){
 let data=Object.fromEntries(fields.map(k=>[k,0]))
 Object.assign(data,{born:now,stamp:now,seed:n>>>0,kind:(n>>>10)%4,bias:((n>>>4)%997)/996})
 return data
}
function decode(s){
 try{
 const a=JSON.parse(s)
 if(a?.v===2){a.rough??=0;a.scarMask??=0}
 if(!a||a.v!==2||!fields.every(k=>finite(a[k],['stamp','born'].includes(k)?9e15:k==='seed'?4294967295:1e6))||!Number.isInteger(a.kind)||a.kind>3||a.bias>1||a.scarMask>15||!Number.isInteger(a.scarMask))return null
 return Object.fromEntries(fields.map(k=>[k,a[k]]))
 }catch{return null}
}
export class Lineage{
 constructor(storage=null,now=Date.now(),n=Math.random()*4294967296){
  this.store=storage;this.saved=false;this.unavailable=false;this.d=fresh(now,n)
  this.advanced=0;this.lastSave=now
  try{
   const d=decode(storage?.getItem(KEY))
   if(d){this.d=d;this.saved=true;this.advanced=this.ageTo(now);this.save(now)}
  }catch{this.unavailable=true}
  this.spawn()
 }
 spawn(){
  const d=this.d
  this.lastSong=null;this.random=seed(d.seed);this.temper=names[d.kind];this.mottle=this.random()
  this.genes={lobes:3+(d.seed%4),curl:((d.seed>>>6)%101)/100,hand:(d.seed&0x8000)?-1:1,
   arch:((d.seed>>>17)%301)/300,tuft:((d.seed>>>12)%203)/202}
  this.reaction=[.83,1.24,.72,.96][d.kind];this.lastTouch=-100
  this.rest=0;this.shy=0;this.calls=0;this.turn=0;this.intensity=0;this.phase=0;this.previous=0
  this.later=30+this.random()*28;this.rare=-1;this.rareStart=-100;this.newNote=''
  this.listening=0;this.near=0;this.leave=0;this.blinked=false;this.ghost=0;this.watched=false
  this.echo=0;this.ripple=0;this.answerAt=-1;this.voices=[]
 }
 ageTo(now){
  let d=this.d
  // Long absences are capped; setting a device clock backwards cannot subtract progress.
  let hours=clamp((now-d.stamp)/3600000,0,24*21)
  d.stamp=Math.max(d.stamp,now)
  d.hours=Math.min(1e5,d.hours+hours)
  const rate=.017+.006*d.bias
  // Closed-form growth: 24 h away and 24 hourly visits without interaction
  // agree. Integrating stress matters because it recedes while the user is away.
  const rest=Math.exp(-hours/9),load=9*d.stress*(1-rest)
  d.stress*=rest
  d.age=clamp((1-(1-.54*d.age)*Math.exp(-.54*rate*hours))/.54)
  d.branch=clamp(d.branch+.017*load+hours*(.011+.004*d.probes/(1+d.probes)))
  d.ring=clamp(d.ring+hours*(.007+.012*Math.min(d.song/3,1)+.009*d.bias))
  d.crown=clamp(d.crown+hours*(.007+.016*Math.min(d.light/5,1)+.006*(1-d.bias)))
  return hours
 }
 save(now=Date.now()){
  if(!this.saved)return
  this.ageTo(now)
  try{if(!this.store)throw Error('Private session');this.store.setItem(KEY,JSON.stringify({v:2,...this.d}));this.lastSave=now}
  catch{this.saved=false;this.unavailable=true}
 }
 enable(now=Date.now()){
  this.saved=true;this.unavailable=false;this.d.stamp=now;this.save(now);return this.saved
 }
 forget(now=Date.now()){
  try{this.store?.removeItem(KEY)}catch{this.unavailable=true;return false}
  this.saved=false;this.d=fresh(now,Math.random()*4294967296);this.advanced=0;this.spawn();return true
 }
 event(k){
  const d=this.d
  d[k]=Math.min(999999,(d[k]||0)+1)
  if(k==='light')d.crown=clamp(d.crown+.048)
  if(k==='meals')d.branch=clamp(d.branch+.057)
  if(k==='song')d.ring=clamp(d.ring+.077)
  if(k==='rests')d.stress*=.83
  d.age=clamp(d.age+.005)
  this.save()
 }
 contact(force,beat=false){
  let d=this.d
  d.contacts=Math.min(999999,d.contacts+1)
  d.stress=clamp(d.stress*.95+force*.29-.041)
  this.shy=clamp(this.shy+force*.49*this.reaction);this.rest=0
  if(force>.58){d.branch=clamp(d.branch+.017);d.rough=Math.min(999999,d.rough+1)}
  if(beat&&(this.lastSong==null||this.phase-this.lastSong>2)){this.lastSong=this.phase;this.event('song')}
  this.lastTouch=this.phase
 }
 preview(days){
  const ghost=Object.create(Lineage.prototype)
  ghost.d={...this.d};ghost.mottle=this.mottle
  ghost.ageTo(ghost.d.stamp+days*DAY)
  return ghost.traits
 }
 get traits(){
  let d=this.d
  return [clamp(.11*d.bias+.62*d.branch+.24*d.age+.13*d.stress),clamp(.06*(1-d.bias)+.66*d.ring+.28*d.age),clamp(.09*this.mottle+.71*d.crown+.20*d.age)]
 }
 get trust(){let d=this.d;return clamp(.35+.3*(1.-Math.exp(-d.contacts/9))+.18*(1-Math.exp(-d.rests/4))-.58*d.stress-.22*d.rough/(d.contacts+3))}
 tick(dt,s,m,lab,world,voice){
  const d=this.d
  this.phase+=dt
  if(this.saved&&Date.now()-this.lastSave>15000)this.save()
  const awake=lab&&(s.instrumentUse||s.f>40&&s.flatten<.1)
  const quiet=awake&&s.t-m.lastMove>6&&this.phase-this.lastTouch>8
  this.rest=quiet?this.rest+dt:0
  if(this.rest>7&&!this.watched){this.event('rests');this.watched=true}
  if(!quiet)this.watched=false
  this.shy*=Math.exp(-dt*(.18+.11*this.trust))
  let range=world.camera.position.length()
  this.near=mix(this.near,awake?1-smooth(1.23,2.42,range):0,1-Math.exp(-dt*.94))
  if(awake){
   const t=this.phase
   this.intensity=clamp(this.intensity+dt*(.08+.085*d.bias))
   this.leave+=dt
   let v=world.view,away=false
   if(v){const dx=v.aim.x-v.eye.x,dz=v.aim.z-v.eye.z
    away=(dx*v.eye.x+dz*v.eye.z)>-.12*Math.hypot(dx,dz)*Math.hypot(v.eye.x,v.eye.z)}
   if(away&&!this.blinked&&this.leave>2.4){
    this.blinked=true;this.leave=0;this.turn=(this.turn+1)%5;this.ghost=1
    this.newNote='The service arm moved while the glass was out of sight.'
   }
   if(!away){this.blinked=false;this.ghost*=Math.exp(-dt*.104)}
   if(t>this.later&&this.intensity>.98){
    // A single unusual response at a time. Bias the roll by past experiments.
    this.rareStart=t;this.rare=this.pick()
    this.later=t+43+this.random()*55;d.rareMask|=1<<this.rare;this.save()
    this.newNote=['Glass molt · A second pulse runs backwards.','Choir · The extra valves answered.','Borrowed room · The reflection looked back.','False sleep · One lens remains open.'][this.rare]
    if(this.rare===1)for(let j=0;j<3;j++)voice.sample('valve',.084,'wet',.74+j*.31,j*.5-.5,j*.69)
    if(this.rare===2)voice.knock('deep',.138,-.6)
   }
   const rare=gate(0,1.74,8.2,11.5,t-this.rareStart)
   const asleep=gate(0,4,12,16,this.rest-5)
   this.listening=Math.max(asleep,this.rare===3?rare:0)
   s.feign=this.listening
   s.alternate=this.rare===0?rare:0
   s.chorus=this.rare===1?rare:0
   s.ghost=Math.max(this.ghost,this.rare===2?rare:0)
   s.behind=this.turn
   s.lean+=.048*this.near*(this.trust-this.shy)+.012*this.near*sin(t*.31)
   s.bodyAngle+=.073*sin(t*(.18+d.bias*.07)+d.kind)*this.intensity*(1-this.listening)
   s.startle=clamp(s.startle*this.reaction+.4*this.shy)
   s.inflate=Math.max(s.inflate,.37*s.chorus*(.5+.5*sin(t*3.5)))
   s.flow-=.95*s.alternate*sin((t-this.rareStart)*2.18)
   for(let i=0;i<3;i++)s.beats[i]*=1-.8*this.listening
   if(this.answerAt>0&&t>=this.answerAt){
     voice.knock('reply',.124,.29)
     this.echo=1
     this.answerAt=this.voices.length?t+this.voices.shift():-1
   }
   this.echo*=Math.exp(-dt*3);s.communication=this.echo
  }else{this.intensity=0;this.rest=0;this.answerAt=-1;this.listening=0}
  s.traits=this.traits;s.temper=d.kind;s.hue=this.mottle;s.life=this.phase
  s.genes=this.genes
  s.nurture=clamp(.5+.46*(d.meals-d.rough)/(3+d.meals+d.rough))
  s.lightDose=1-Math.exp(-d.light*.32)
  s.songDepth=1-Math.exp(-d.song*.53)
 }
 pick(){
  const d=this.d
  if(this.random()<.43){if(d.stress>.68)return 3;if(d.song>0)return 1;if(d.light>1)return 2}
  return Math.floor(this.random()*4)
 }
 signal(chord){
  if(this.answerAt>=0)return false
  this.answerAt=this.phase+.71+this.random()*.79
  const d=this.d
  this.voices=[[.82],[.2,.27,.98],[.54,.26],[.23,.63,.42]][d.kind].slice()
  if(chord?.length===2&&d.song>0){
    // A private, in-memory call-and-response. Familiar creatures begin
    // to anticipate the beat and add a second, inverted phrase.
    let [a,b]=chord.map(g=>clamp(g,.21,1.67))
    this.voices=d.kind===1?[a*1.11,b]:[a,b]
    if(d.kind===3||d.song>=2)this.voices.push(.78,b,a)
    if(d.song>=4)this.voices.push(mix(a,b,.46))
  }else if(d.ring>.38)this.voices.push(.33,.73)
  return true
 }
}

// Coupled damped oscillators on a circular material domain. Conserving
// the mean displacement pushes displaced water into the adjacent folds.
export class Pressure{
 constructor(){this.n=64;this.p=new Float32Array(this.n);this.v=new Float32Array(this.n);this.acc=0;this.marks=[]}
 impulse(a,force,b=1.44,bruise=false){
  const k=Math.round(a/TAU*this.n)
  for(let i=-4;i<=4;i++)this.v[(k+i+this.n*4)%this.n]+=force*Math.exp(-i*i*.34)*3.6
  if(bruise){
   let q=this.marks.find(m=>Math.abs(wrap(m.a-a))<.105&&Math.abs(wrap(m.b-b))<.41)
   if(!q){q={a,b,age:0,size:0};this.marks.unshift(q);this.marks.length=Math.min(this.marks.length,6)}
   q.size=clamp(q.size+.43*force+.13);q.age=0
  }
 }
 step(dt,drive=0,arc=0){
  const {p,v,n}=this,h=1/120
  this.acc+=Math.min(.12,dt)
  for(let m of this.marks)m.age+=dt
  while(this.acc>=h){
   let avg=0
   for(let i=0;i<n;i++){
    const delta=wrap(i*TAU/n-arc)
    v[i]+=h*(465*(p[(i+1)%n]+p[(i+n-1)%n]-2*p[i])-39*p[i]-5.7*v[i]+drive*11*Math.exp(-delta*delta*47))
    avg+=v[i]/n
   }
   for(let i=0;i<n;i++){v[i]=clamp(v[i]-avg,-4,4);p[i]=clamp(p[i]+v[i]*h,-.43,.43)}
   this.acc-=h
  }
 }
}
