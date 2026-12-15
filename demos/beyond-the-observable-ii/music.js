import {media,rng,sat,mix,smooth,bump,floor,sin,cos,pi,min,max,exp,pow} from './matter.js'
import {signature} from './passages.js'
import {clips} from './audio/cues.js'
import {arrange} from './arrangement.js'
import {instrument} from './plasma.js'
import {thermal} from './temperatures.js'

// Intervals set against the sea. Chord roots, colors and gestures evolve independently.
const harmony=[
 [[0,3,7,14],[0,5,7,12],[-4,0,3,10],[-2,2,7,14],[0,3,10,17],[5,8,12,19]],
 [[0,4,7,14],[2,5,9,16],[-3,0,4,11],[5,9,12,19],[0,7,11,18],[-5,2,5,9]],
 [[0,2,7,14],[-5,2,5,12],[3,7,10,17],[-1,4,6,13],[0,5,10,15],[4,7,11,16]],
 [[0,3,6,14],[1,5,8,15],[-5,0,6,10],[-4,2,7,11],[0,1,7,15],[5,8,12,18]],
 [[0,7,14,19],[3,7,10,14],[0,5,10,15],[-2,5,9,12],[-4,0,7,15],[0,4,7,14]]]
const colors=['felt','wire','pearl','inst-glass','reed']
const lines=['024 13','2 0 3',' 10  1','3 21 3',' 13 2 0','012  1','  2  0','10 23  4','0  1 2  3']
const degrees=[0,2,7,5,12,14,17]
// Fader trims for the measured dynamics of each delivered sound, not for
// loudness uniformity. The coast, the eclipse and the void keep their rests.
const trim={surf:1.85,hum:1.65,coast:1.44,slab:1.87,veil:1.54,galaxy:1.42,
  orbital:1.54,breath:1.39,choir:1.23,rail:1.21,vapor:1.08,fold:1.11,
  array:1.08,beacon:.86,void:.81,signal:.82,storm:.84,warp:.9,mirror:.97}
// All event times are in world-clock seconds. Detours hold the phrase, not its echoes.
export function compose(r){
 let {duration:D,cross,id,act,key:k,lane,seed,bed,cue}=r,tail=D-cross,f=rng(seed+1053),list=[]
 function ev(name,at,span,level,pan=0,root=0,kind='sfx',move=0,fade=.035,rate=1){
  if(!clips[name]||span<.05)return
  list.push({name,at,span,level,pan,root,kind,move,fade,rate})
 }
 const note=(n,t,d,m,v,p=0,a=.34)=>ev(n,t,d,v,p,m,'music',0,a)
 const fx=(n,t,d,v,p=0,move=0,fade=.08,rate=1)=>ev(n,t,d,v*(trim[n]??1),p,0,'sfx',move,fade,rate)
 let pulse=1.32+f(.69),bars=Math.ceil(tail/(pulse*4)),bar=tail/bars
 let shift=floor(f(6)),motif=lines[(id+floor(f(7)))%lines.length]
 if(id!==56){
  for(let i=0;i<bars;i++){
    let t=bar*i,shape=harmony[act][(i+(i%3)*shift+id)%6],root=k+shape[0],amp=.78+.28*sin(i*1.12+id)
    if((id===10&&t>18*D/68&&t<30*D/68)||(id===59&&t>tail*.43)||(id===60&&t>tail*.54))continue
    if(!(i%3===1&&act>=2))note(i%3===0?'cello':'horn',t,bar*1.37,root+(i%3===0?12:0),.32*amp,-.19,bar*.32)
    if(i%4!==3){
     note('alto',t+bar*.16,bar*1.42,k+shape[1]+24,.207*amp,.26,bar*.42)
     note(act===3?'reed':'inst-choir',t+bar*.29,bar*1.36,k+shape[2]+12,.235*amp,-.29,bar*.33)
    }
    if(f()>.34)note(act===3?'mist':'alto',t,bar*.9,k+shape[3]+12,.18,.38,bar*.28)
    if((i+id)%3===0||i===bars-1)note('keel',t+.03,2.76,root-5,.51)
    if((i+id)%4===1)note('silver',t+.05,4.8,k+27,.073,f.pm(.55),.13)
    if([6,8,13,18,22,32,35,38,43,46,49,53,55,57].includes(id)){
      for(let j of (i%2?[0,3,5]:[0,2,6,7]))note('skin',t+bar*j/8,1,k+12+(j%2)*7,.18+(j===0?.14:0),f.pm(.36),.01)
    }
    if((i+shift)%4===1)continue
    for(let j=0;j<motif.length;j++){
     if(motif[j]===' ')continue
     let degree=(Number(motif[j])+i%2),pitch=k+24+degrees[degree],a=colors[(id+act+floor(i/3))%5]
     if(a==='reed')pitch-=12
     note(a,t+bar*j/motif.length+f(.035),a==='reed'?bar*.64:2.86,pitch,(a==='reed'?.095:.18)*(.58+f(.57)),f.pm(.7),a==='reed'?.67:.015)
    }
  }
 }
 arrange(r,list,note)
 let bedD=clips[bed][2]
 // Environmental beds rotate, with rests rather than hard loop points.
 for(let i=0,t=.1;t<tail-1;t+=bedD*(1.12+f(.76)),i++){
    if([10,50,56,59,60].includes(id))break
    let span=min(bedD+1,tail-t+1.4)
    fx(bed,t,span,(i?.24:.37),f.pm(.44),0,min(1.55,span*.27),.81+f(.21))
 }
 // Peaks are attached to actions, not the cut points. Times are fractions
 // of the same local clock that drives the deformation uniforms.
 const marks=[0,.39,.36,.37,.39,.46,.34,.43,.38,.37,.4,.55,.49,.38,.28,.35,.48,.47,.26,.39,.31,.43,.49,.34,.36,.43,.32,.45,.48,.39,.43,.289,.33,.48,.36,.4,.55,.34,.39,.48,.33,.47,.35,.29,.55,.389,.544,.383,.41,.4,.47,.445,.34,.42,.54,.289,.14,.39,.51,.31,.25]
 let accent=min(D*marks[id],tail-3.2)
 if(![10,36,39,40,47,50,56,59,60].includes(id)){
  fx(cue,accent,min(tail-accent+2,clips[cue][2]+.32),.67,-.76,1.51,.103,.96+f(.08))
  if(tail>43)fx(cue,tail*.76,min(6,tail*.19),.31,.72,-1.47,.53,.71+f(.24))
 }
 if([1,13,23,36,47,48,54,57].includes(id)){
    note('inst-glass',tail*.69,5,62,.27,-.21,.02);note('pearl',tail*.69+1.75,5,69,.27,.23,.02)
 }
 if(id===10){
   const z=D/68
   fx('slab',.45*z,5.63,.84,.63,-1.32);fx('cavity',6.9*z,8.45,.83,-.92,1.86,.11,.96)
   fx('ice',12.9*z,5.1,.74,.85,-1.52)
   fx('eclipse',26.85*z,9.5,.91,.52,-.43,.23,.95)
   fx('release',30.76*z,4.8,.52,.49,-.42,.055,.91)
   fx('storm',34.1*z,9.67,.66,-.46,.23)
   fx('void',39.4*z,6.92,.65,-.84,1.72)
   note('cello',46.48*z,5.3,38,.58,.04,.25);note('cello',49.45*z,5.6,45,.53,.12,.3)
   note('pearl',46.48*z,4.2,62,.35,-.21,.02);note('pearl',49.45*z,4.2,69,.32,.21,.02)
 }
 if(id===13){
   for(let {at,pitch,power} of instrument(r)){
     note('inst-glass',at,3.24,pitch,.116+.185*power,.47*sin(2.6*at),.073)
   }
 }
 if(id===18)for(let j=0;j<14;j++)note('skin',tail*(.22+.037*j),.87,k+7+(j%2)*5,.18+.17*(j%2),sin(j)*.65,.02)
 if(id===29){
   // Sweep once around a measured parallel. Warmer directions are higher;
   // four adjacent Galactic samples share a bell, preserving broad peaks.
   for(let i=0;i<32;i++){
      let x=thermal.slice(i*4,i*4+4).reduce((a,b)=>a+b)/4
      let q=i/32
      let d=(i%2?.91:1.2)+.48*sat(Math.abs(x)/101)
      note(i%4?'inst-glass':'pearl',tail*(.21+q*.63),d+1.7,68+max(-10,min(12,x/9)),.096+.061*sat(Math.abs(x)/100),.76*sin(q*2*pi),.081)
   }
 }
 if(id===50){
   fx('reverse',D*.271,12,.74,.81,-1.62,.15)
   fx('corona',D*.531,8,.52,-.34,.86,.23,.91)
 }
 if(id===56)fx('choir',0,min(9,tail*.21),.43,.17,0,.54)
 if(id===36)fx('beacon',tail*.81,7,.48,-.14)
 if(id===39||id===40)fx(id===39?'breath':'leviathan',tail*.27,13,.86,.8,-1.67,.53,.92)
 if(id===47)fx('array',tail*.5,12,.74,-.93,1.91,.26,.87)
 if(id===55)fx('drops',tail*.4,6,.55,.54,-.11)
 if(id===57)fx('neural',tail*.71,10,.76,-.74,1.36)
 if(id===59){
   fx('signal',tail*.27,7,.54,-.62,.59)
   for(let [j,when] of [.42,.5,.727].entries())note('inst-glass',tail*when,7,[62,69,76][j],.34,[-.36,.33,0][j],.032)
   fx('reply',tail*.727,7,.72)
 }
 if(id===60){
   fx('return',tail*.22,12,.84,.12,-.17)
   fx('surf',tail*.38,13,.24,.16,-.19,1.2,.83)
   fx('surf',tail*.72,14,.41,.18,-.24,1.2)
   note('keel',tail*.769,2.13,34,.46);note('keel',tail*.781,1.71,39,.29)
   note('felt',tail*.79,6,50,.33,0,.01)
   note('inst-choir',tail*.8,10,64,.22,0,1.6)
 }
 if(r.rare)fx(['','signal','breath','glass'][r.rare],D*.31,6,.44,.82,-1.65)
 if(cross){
   let name=signature[lane],rate=max(.59,min(1.55,clips[name][2]/cross)),gain=[.87,.84,.82,.7,.73,.82,.73,.71,.6,.78,.38,.74][lane]
   fx(name,tail,cross,gain,lane===0?-.55:f.pm(.78),lane===0?1.22:f.pm(1.25),.18,rate)
   if(lane!==10){
    let pitch=k-5+[0,5,0,7,0,-2,3,2,0,7,0,0][lane]
    ev('keel',tail+cross*[.80,.69,.5,.66,.84,.88,.59,.45,.71,.56,.82,.84][lane],2.3,.62,0,pitch,'bass',0,.015)
    ev('cello',tail+.28,cross*.85,lane===4?.16:.31,0,pitch+12,'bass',0,cross*.31)
    if([0,1,2,5,7,9].includes(lane))fx('release',tail+cross*.75,min(4,cross*.33),.57,0,0,.05,.83)
    if(lane===3)for(let i=-1;i<=1;i++)note('inst-glass',tail+cross*.26,5,k+32+i,.21,i*.75,.11)
    if(lane===8)for(let i=0;i<8;i++)note('wire',tail+cross*(.1+.8*(i/8)**2),2,k+24,.11,.3,.018)
   }
 }
 return list.sort((a,b)=>a.at-b.at)
}
// Speaker translation: keep the mid channel untouched and roll off only
// the out-of-phase low end. Phones retain the entire original stereo image.
function translate(c,bus,to){
 const split=c.createChannelSplitter(2),join=c.createChannelMerger(2)
 bus.channelCount=2;bus.channelCountMode='explicit';bus.connect(split)
 const side=c.createGain(),middle=c.createGain()
 function sum(input,channel,dest,a){
   const node=c.createGain();node.gain.value=a;input.connect(node,channel);node.connect(dest)
 }
 sum(split,0,middle,.5);sum(split,1,middle,.5);sum(split,0,side,.5);sum(split,1,side,-.5)
 const cut=c.createBiquadFilter()
 cut.type='highpass';cut.frequency.value=114;cut.Q.value=.707
 side.connect(cut)
 const wide=c.createGain(),safe=c.createGain(),result=c.createGain(),minus=c.createGain()
 minus.gain.value=-1;wide.gain.value=0
 side.connect(wide);cut.connect(safe)
 safe.connect(result);wide.connect(result)
 middle.connect(join,0,0);middle.connect(join,0,1)
 result.connect(join,0,0);result.connect(minus);minus.connect(join,0,1)
 join.connect(to)
 return {safe,wide}
}
const vol=(v,t,s=.06)=>v.gain.setTargetAtTime(t,v.context.currentTime,s)
const gain=(c,to,level)=>{let v=c.createGain();v.gain.value=level;v.connect(to);return v}
export class Mixer{
 constructor(options){
   this.options=options;this.packs=new Map();this.active=new Set();this.scores=new Map();this.failures=new Set()
   this.disabled=false;this.on=false;this.played=0;this.banks=new Set();this.errors=[];this.travel=0
 }
 async unlock(){
  try{
    if(!this.c)this.init()
    await this.c.resume();this.on=true;this.disabled=false;this.settings()
  }catch(e){this.disabled=true;this.on=false;this.errors.push(String(e))}
 }
 init(){
   const c=this.c=new AudioContext({latencyHint:'interactive'})
   this.lead=0;this.delayKnown=false
   const out=this.output=gain(c,c.destination,.00001)
   const lim=this.limiter=c.createDynamicsCompressor()
   lim.threshold.value=-10;lim.knee.value=8;lim.ratio.value=14;lim.attack.value=.003;lim.release.value=.25;lim.connect(out)
   const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=27;hp.Q.value=.56;hp.connect(lim)
   const low=this.low=c.createBiquadFilter();low.type='lowshelf';low.frequency.value=95;low.connect(hp)
   const sum=this.sum=c.createGain();sum.gain.value=.01
   this.stereo=translate(c,sum,low)
   for(let key of ['music','bass','sfx'])this[key]=gain(c,sum,.58)
   const hall=this.hall=c.createConvolver(),ir=c.createBuffer(2,Math.floor(c.sampleRate*2.8),c.sampleRate),f=rng(674)
   for(let i=0;i<ir.numberOfChannels;i++){
     let d=ir.getChannelData(i),x=0
     for(let j=0;j<d.length;j++){x=mix(x,f.pm(),.47);d[j]=x*(1-j/d.length)**3*smooth(0,.03,j/d.length)}
   }
   hall.buffer=ir;hall.connect(gain(c,this.music,.24))
   this.settings()
 }
 settings(){
  const p=this.options;if(!this.c)return
  const night=p.mix==='night'
  const phones=p.mix==='phones'
  vol(this.stereo.wide,phones?1:0);vol(this.stereo.safe,phones?0:1)
  vol(this.output,this.on&&!p.mute?Math.pow(p.volume,1.26)*(night?.69:1):0,.08)
  this.low.gain.setTargetAtTime(p.bass*8-(night?10:3),this.c.currentTime,.08)
  this.limiter.threshold.setTargetAtTime(night?-20:-10,this.c.currentTime,.1)
  vol(this.music,p.music*.96);vol(this.sfx,p.effects*1.07);vol(this.bass,p.bass*.9)
 }
 plan(r){
   let key=r.idx+':'+r.seed
   if(!this.scores.has(key)){
     this.scores.set(key,compose(r))
     if(this.scores.size>6)this.scores.delete(this.scores.keys().next().value)
   }
   return this.scores.get(key)
 }
 async warm(r){
   if(!this.on||!r)return
   let need=[...new Set(this.plan(r).map(x=>clips[x.name][0]))]
   await Promise.all(need.map(key=>this.fetch(key)))
 }
 fetch(key){
  let obj=this.packs.get(key)
  if(obj){obj.at=performance.now();return obj.wait}
  let q={at:performance.now()}
  this.packs.set(key,q)
  q.wait=(async()=>{
    for(let attempt=0;attempt<=2;attempt++){
      if(attempt)await new Promise(r=>setTimeout(r,attempt===1?610:4700))
      if(this.packs.get(key)!==q)return
      const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),15500)
      try{
        let response=await fetch(media+'audio/'+key+'.mp3'+(attempt?'?retry='+attempt:''),{signal:ctrl.signal})
        if(!response.ok)throw Error('Missing '+key)
        let decoded=await this.c.decodeAudioData(await response.arrayBuffer())
        if(this.packs.get(key)===q){q.buffer=decoded;this.banks.add(key);this.failures.delete(key)}
        return
      }catch(e){
        if(attempt>=2&&this.packs.get(key)===q){
          this.failures.add(key);this.errors.push(String(e))
          if(this.errors.length>24)this.errors.shift()
          this.packs.delete(key)
        }
      }finally{clearTimeout(timeout)}
    }
  })()
  return q.wait
 }
 prune(rows){
  if(!this.on)return
  const keep=new Set(rows.filter(Boolean).flatMap(r=>this.plan(r).map(x=>clips[x.name][0])))
  for(let [k,v] of this.packs)if(!keep.has(k))this.packs.delete(k)
 }
 play(event,now,speed,late,from,view){
   let c=this.c,{name,level,kind,pan,root,move,span,fade,rate}=event
   let [pack,offset,len,m]=clips[name],buffer=this.packs.get(pack)?.buffer
   if(!buffer)return false
   let pitch=(root?2**((root-m)/12):rate)
   let factor=kind==='music'?1:speed
   if(late>0&&kind==='music'&&late>.15&&fade<.1)return true
   let skip=late*pitch,remaining=(span-late)/speed
   let dur=min(remaining,(len-.032-skip)/(pitch*factor))
   if(!(dur>.095))return true
   let src=c.createBufferSource();src.buffer=buffer;src.playbackRate.value=pitch*factor
   let v=c.createGain();let att=max(.025,min(dur*.38,late>.1?.25:fade/max(.8,speed)))
   let rel=min(dur*.4,kind==='music'?1.45:.45)
   let start=now+max(.009,(event.at-from)/speed-this.lead),end=start+dur
   v.gain.setValueAtTime(.00001,start);v.gain.linearRampToValueAtTime(level,start+att)
   v.gain.setValueAtTime(level,end-rel);v.gain.linearRampToValueAtTime(.00001,end)
   src.connect(v)
   let filter,p,spatial=kind==='sfx'&&move&&c.createPanner
   if(spatial){
     p=c.createPanner();p.panningModel=this.options.mix==='phones'?'HRTF':'equalpower'
     p.distanceModel='linear';p.refDistance=1;p.maxDistance=24;p.rolloffFactor=.68
     p.channelCount=1;p.channelCountMode='explicit'
     filter=c.createBiquadFilter();filter.type='lowpass';filter.Q.value=.44
     filter.frequency.value=8500
     if(['slab','ice','cavity','pod','sling','wind'].includes(name)){
       src.playbackRate.setValueAtTime(pitch*factor,start)
       src.playbackRate.setTargetAtTime(pitch*factor*.944,start+dur*.42,max(.06,dur*.082))
     }
   }else{p=c.createStereoPanner();p.pan.value=kind==='bass'||name==='keel'?0:pan}
   if(filter){v.connect(filter);filter.connect(p)}else v.connect(p)
   p.connect(this[kind]);if(kind==='music'&&name!=='keel')p.connect(this.hall)
   let voice={src,v,p,pan,move,spatial,start,end,event,filter,lead:this.lead}
   this.active.add(voice);this.played++
   if(kind==='sfx')this.travel++
   src.onended=()=>{src.disconnect();v.disconnect();filter?.disconnect();p.disconnect();this.active.delete(voice)}
   src.start(start,offset+skip,dur*pitch*factor);src.stop(end+.018)
   return true
 }
 reset(fade=.065){
   if(!this.c)return
   this.identity=null
   let now=this.c.currentTime
   for(let {v,src} of this.active){
    if(v.gain.cancelAndHoldAtTime)v.gain.cancelAndHoldAtTime(now)
    else{v.gain.cancelScheduledValues(now);v.gain.setValueAtTime(v.gain.value,now)}
    v.gain.linearRampToValueAtTime(.00001,now+fade)
    try{src.stop(now+fade+.005)}catch{}
   }
   this.active.clear()
 }
 clock(now){
   // The audio render quantum can run considerably ahead of the actual
   // device. Re-estimate the queue depth as it changes, using the browser's
   // output timestamp. Reserve a small margin for the next video refresh.
   const c=this.c,ts=c.getOutputTimestamp?.()
   const elapsed=ts?(performance.now()-ts.performanceTime)*.001:0
   let latency=(c.baseLatency||.01)+(c.outputLatency||0)
   if(ts?.contextTime>0&&elapsed>-.04&&elapsed<.32){
     const sample=now-ts.contextTime-elapsed
     if(sample>=0&&sample<.55)latency=sample
   }
   const aim=max(0,min(.24,latency-.008))
   this.lead=this.delayKnown?mix(this.lead,aim,.0625):aim
   this.delayKnown=true
 }
 tick(r,t,speed,hold,detour,view,responseAge=null,roll=0){
  if(!this.c||!this.on)return
  let c=this.c,now=c.currentTime
  let identity=[r.idx,r.seed,speed,hold,detour].join('/')
  let continuity=this.identity===identity
  if(!continuity){
   // Leave reverberation and the outbound bass release alive across a natural
   // arrival. A seek, pause or changed clock instead retires the old voices.
   const samePlace=this.identity&&this.lastOrdinal===r.idx
   if(!this.identity||this.lastOrdinal!==r.idx-1||hold||detour||!this.onRoute||this.lastRate!==speed)this.reset(samePlace&&!hold&&this.lastRate===speed?.32:.065)
   this.lastOrdinal=r.idx;this.lastRate=speed;this.onRoute=!hold&&!detour
   this.identity=identity;this.done=new Set();this.ambientAt=now
   this.warm(r)
   if(detour){this.fetch('harbor');this.fetch(clips[r.bed][0])}
  }
  if(hold){if(!continuity)vol(this.sum,0,.04);return}
  if(this.prevTime&&now-this.prevTime<.028&&continuity)return
  this.prevTime=now
  this.clock(now)
  const horizon=.161+this.lead
  const atEar=t+this.lead*speed
  let duck=r.id===10?1-.954*bump(22,25,29.5,31.4,atEar/r.duration*68):1
  if(r.id===56)duck*=.54-.54*bump(.08,.25,.755,.817,t/r.duration)
  if(!r.endless&&r.id===60)duck*=smooth(67,62,t)
  if(r.id===28)duck*=.79-.64*bump(.22,.35,.47,.56,t/r.duration)
  vol(this.sum,.96*duck,.055)
  const answered=r.id===59&&Number.isFinite(responseAge)
  const reaction=e=>e.name==='reply'||e.name==='inst-glass'&&e.root===76&&Math.abs(e.at-(r.duration-r.cross)*.727)<.0001
  if(answered){
    for(let e of this.plan(r)){
      if(!reaction(e)||this.done.has(e))continue
      const at=.22
      if(responseAge>at+e.span||responseAge>at+.3&&e.kind==='music'){this.done.add(e);continue}
      if(responseAge+speed*horizon<at)continue
      if(this.play({...e,at},now,speed,max(0,responseAge-at),responseAge,view))this.done.add(e)
    }
  }
  if(detour){
    if(now>this.ambientAt){
      let n=this.drift||r.id===56?'mist':r.bed;this.drift=!this.drift
      let span=clips[n][2]
      if(this.play({name:n,at:0,span,level:.28,kind:n==='mist'?'music':'sfx',pan:.14,move:0,fade:1,rate:.87},now,1,0,0,view))this.ambientAt=now+span-.49
    }
  }else{
    for(let e of this.plan(r)){
      if(e.at>t+speed*horizon)break
      if((answered&&reaction(e))||this.done.has(e)||e.at+e.span<t)continue
      if(this.play(e,now,speed,max(0,t-e.at),t,view))this.done.add(e)
    }
  }
  const listener=c.listener
  let yaw=(view.turn||0)+(view.look||0),pitch=(view.nod||0)-(view.pitch||0)
  const ca=cos(yaw),sa=sin(yaw),cp=cos(pitch),sp=sin(pitch),cb=cos(roll),sb=sin(roll)
  // Emitters are in the local path frame. The listener may turn its head
  // independently of the guided camera, even when floating in a detour.
  if(listener.forwardX){
    listener.forwardX.setTargetAtTime(-sa*cp,now,.034)
    listener.forwardY.setTargetAtTime(sp,now,.034)
    listener.forwardZ.setTargetAtTime(-ca*cp,now,.034)
    listener.upX.setTargetAtTime(sa*sp*cb-ca*sb,now,.034)
    listener.upY.setTargetAtTime(cp*cb,now,.034)
    listener.upZ.setTargetAtTime(ca*sp*cb+sa*sb,now,.034)
    yaw=0
  }
  for(let a of this.active)if(a.spatial){
    let z=sat((now-a.start)/(a.end-a.start)),az=(a.pan+a.move*z)*1.76+yaw
    let radius=(1.1+12*(z-.5)**2)*min(1.65,max(.84,Math.exp(view.zoom*.32)))
    a.filter.frequency.setTargetAtTime(3400+14400/(.2+radius*.71),now,.071)
    if(a.event.name==='throat')az=pi*(1-z)+yaw
    a.p.positionX.setTargetAtTime(sin(az)*radius,now,.041)
    a.p.positionZ.setTargetAtTime(-cos(az)*radius,now,.041)
    a.p.positionY.setTargetAtTime((a.event.name==='cavity'?2.1:.35)*sin(pi*z)-(listener.forwardX?0:pitch),now,.041)
  }
 }
 stop(){this.reset();if(this.c)vol(this.sum,0,.07)}
}
