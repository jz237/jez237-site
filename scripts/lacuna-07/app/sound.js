import {secondSound,secondMix} from './second-score.js'
import {Perspective} from './acoustics.js'
// Electroacoustic score. No recording, device permissions, sample analysis, or network apart from local cue files.
import {clamp,mix,smooth,gate,bell,TAU,sin,cos,seed} from './core.js'
import {SECOND,WAIT} from './director.js'
const files=['air','breath','breathB','collar','eddy','peelB','pump','slip','strain','tap0','tap1','tap2','tap3','valve','wipe']
const score=[
 [55,82.41,116.54,164.81],[48.99,73.416,110,146.83],[58.27,87.31,130.81,174.61],[41.20,61.74,92.5,123.47],
 [49,73.42,103.83,155.56],[36.71,55,82.41,110],[46.25,69.30,98,138.59],[43.65,65.41,98,146.83],
 [82.41,110,164.81,246.94],[73.42,146.83,196,220],[43.65,65.41,103.83,130.81],[49,73.42,110,146.83],[36.71,55,98,164.81]]
const timed=[
 [6.9,'wipe',.22,'room'],[14.1,'valve',.082,'wet',1.35],[21,'peelB',.1,'wet',.73],[30.4,'peelB',.137,'wet',1.41],
 [37,'eddy',.14,'wet',.77],[49,'strain',.064,'shell',1.12],[79,'deep',.23,'shell',.71],[83,'valve',.10,'wet',.84],
 [90,'peelB',.126,'wet',.86],[103,'pipe',.151],[103.52,'pipe',.13],[104.38,'pipe',.166],
 [106.44,'reply',.137],[106.96,'reply',.146],[108.11,'reply',.156],
 [128,'valve',.098,'wet',.69],[141.15,'peelB',.19,'wet',.85],[146,'peelB',.18,'wet',.76],[151.24,'peelB',.11,'wet',1.43],
 [164,'peelB',.063,'wet',.61],[171,'peelB',.075,'wet',.89],[178.2,'peelB',.053,'wet',1.6],
 [201,'strain',.097,'room',1.28],[218,'eddy',.087,'wet',.87],[231,'valve',.13,'wet',.71],[240,'strain',.119,'shell',.84],
 [254,'collar',.11,'shell',1.22],[268,'eddy',.126,'wet',.86],[282.68,'air',.082,'wet',.72],
 [286,'valve',.093,'wet',.9],[292.66,'peelB',.16,'wet',1.54],[294.57,'valve',.085,'wet',1.35],
 [300,'breathB',.201,'wet',.884],[301,'valve',.082,'wet',.77],[304.6,'air',.05,'wet',.81],
 [315.97,'breath',.283,'wet',.955],[315.74,'air',.071,'wet',.77],[319.35,'valve',.075,'wet',.88],[330,'valve',.084,'wet',1.15],
 [333,'breathB',.209,'wet',.73],[336,'air',.085,'room',.83],[340.31,'breathB',.096,'wet',.91],[348,'strain',.207,'shell',.68],
 [354,'peelB',.151,'wet',.78],[361,'peelB',.114,'wet',.54],[367.2,'slip',.137,'wet',.69],
 [374,'eddy',.125,'wet',.61],[383,'strain',.19,'shell',1.17],[385,'breathB',.224,'wet',1.46],
 [417,'eddy',.149,'wet',.68],[426,'peelB',.08,'wet',.88],
 [439,'strain',.095,'room',1.33],[445,'eddy',.128,'wet',1.26],[454,'valve',.14,'wet',.88],[463,'strain',.086,'shell',.89],
 [470,'breathB',.212,'wet',1.03],[482.1,'peelB',.17,'wet',.87],[491,'valve',.114,'wet',.82],[506,'wipe',.123,'wet',.63],
 [520,'strain',.105,'room',.9],[529,'peelB',.17,'room',.69],[537,'air',.172,'room',.62],
 [545,'breathB',.244,'room',.87],[555,'peelB',.151,'room',1.17],[561,'strain',.095,'shell',.9],
 [571.87,'knock',.232],[SECOND,'knock',.24],[SECOND+WAIT,'behind',.227],
 [587,'air',.054,'room',.76],[600.18,'wipe',.232,'room',.96],[606,'again',.121],[607.22,'again',.134],[607.66,'again',.117]]
const now=(p,v,c,dt=.12)=>p.setTargetAtTime(v,c.currentTime,dt)
export class Sound{
 constructor(){
  this.bank={};this.nodes=new Set();this.index=0;this.errors=[];this.events=[];this.settings={ambience:.73,score:.57,soft:false,mute:false,hydro:false,isolate:'all'}
 }
 async start(){
  if(this.ctx){await this.ctx.resume();return this.ready}
  const ctx=this.ctx=new AudioContext({latencyHint:'interactive'})
  this.ctx.resume()
  this.space=new Perspective(ctx)
  const gain=(to,val)=>{let n=ctx.createGain();n.gain.value=val;n.connect(to);return n}
  const filter=(to,hz,kind='lowpass')=>{let f=ctx.createBiquadFilter();f.type=kind;f.frequency.value=hz;f.Q.value=.42;f.connect(to);return f}
  this.master=gain(ctx.destination,0)
  const limiter=this.limiter=ctx.createDynamicsCompressor()
  limiter.threshold.value=-16;limiter.knee.value=10;limiter.ratio.value=6.4;limiter.attack.value=.004;limiter.release.value=.16
  limiter.connect(this.master)
  this.analyser=ctx.createAnalyser();this.analyser.fftSize=1024
  this.master.connect(this.analyser)
  let hpf=filter(limiter,32,'highpass')
  this.roomMix=gain(hpf,.65);this.roomAir=gain(this.roomMix,1)
  this.scoreMix=gain(hpf,.52)
  this.under=filter(this.roomMix,2700)
  this.wetGain=gain(this.under,.87)
  this.vent= gain(this.wetGain,1)
  this.bone=filter(this.roomMix,1250)
  let shell=gain(this.bone,1.)
  this.route={room:this.roomAir,shell,wet:this.wetGain,music:this.scoreMix}
  // Early room energy, with the first two reflections deliberately unequal. Stable mono downmix.
  for(let [lag,side] of [[.043,-.64],[.096,.68],[.163,-.31]]){
   let d=ctx.createDelay(.25);d.delayTime.value=lag
   let pan=ctx.createStereoPanner();pan.pan.value=side
   this.roomMix.connect(d);d.connect(pan);pan.connect(filter(gain(hpf,.115-lag*.34),1820))
  }
  let rand=seed(760),noise=ctx.createBuffer(1,ctx.sampleRate*8,ctx.sampleRate),a=noise.getChannelData(0)
  for(let i=0;i<a.length;i++)a[i]=rand()*2-1
  this.noise=noise;this.beds=[]
  for(let [hz,route] of [[119,'room'],[430,'room'],[1123,'wet'],[206,'wet']]){
   let g=gain(this.route[route],0),src=ctx.createBufferSource(),f=filter(g,hz,'bandpass')
   f.Q.value=hz<300?4:1.45;src.buffer=noise;src.loop=true;src.playbackRate.value=.71+rand()*.54;src.connect(f);src.start();this.beds.push(g)
  }
  let modes=this.modes=[]
  for(let [hz,route] of [[51,'room'],[103,'room'],[71,'wet'],[632,'wet'],[91,'wet']]){
   let g=gain(this.route[route],0),osc=ctx.createOscillator();osc.frequency.value=hz;osc.connect(g);osc.start();modes.push({osc,g})
  }
  this.power=gain(this.roomAir,0);this.apply()
  this.ready=Promise.all(files.map(async n=>{
   try{
    const src=window.__clips?.[n]||'audio/'+n+'.mp3'
    const bytes=await (await fetch(src)).arrayBuffer()
    this.bank[n]=await ctx.decodeAudioData(bytes)
   }catch(e){this.errors.push(n)}
  })).then(()=>{
    if(this.bank.pump){
     let src=ctx.createBufferSource();src.buffer=this.bank.pump;src.loop=true;src.playbackRate.value=.89;src.connect(this.power);src.start()
    }
  })
  return this.ready
 }
 apply(){
  let c=this.ctx;if(!c)return
  const {ambience,score,soft,mute,hydro,isolate}=this.settings
  now(this.master.gain,mute||this.blocked?0:soft?.39:.72,c,.032)
  now(this.roomMix.gain,ambience,c);now(this.scoreMix.gain,score,c)
  now(this.under.frequency,hydro?9800:2640,c)
  now(this.wetGain.gain,hydro?1.31:.82,c);now(this.roomAir.gain,hydro?.165:1,c)
  now(this.bone.frequency,hydro?3500:1490,c)
  for(let {pan} of this.nodes)now(pan.gate.gain,this.audible(pan.stem),c,.013)

 }
 audible(stem){
  const {hydro,isolate}=this.settings
  return !hydro||isolate==='all'||isolate===stem?1:0
 }
 silence(on){
  const c=this.ctx
  if(!c)return
  clearTimeout(this.hold)
  this.blocked=on
  if(!on&&c.state==='suspended')c.resume().catch(()=>{})
  this.apply()
  if(on)this.hold=setTimeout(()=>{if(this.blocked&&c.state==='running')c.suspend().catch(()=>{})},76)
 }
 bus(type,x,behind=false,stem='bed',where=null){
  let c=this.ctx
  let p=this.space.pan(x,where),mask=c.createGain()
  p.stem=stem;p.gate=mask;mask.gain.value=this.audible(stem)
  p.connect(mask)
  if(behind){
   let filter=c.createBiquadFilter();filter.type='lowpass';filter.frequency.value=3960
   mask.connect(filter);filter.connect(this.route[type]);p.tail=filter
  }else if(type==='wet'&&(stem==='lungs'||stem==='air'))mask.connect(this.vent)
  else mask.connect(this.route[type])
  return p
 }
 lesson(){
  if(!this.ctx||this.blocked||!this.settings.hydro)return
  this.stop()
  this.sample('breath',.295,'wet',.983,.08)
  this.sample('air',.194,'wet',.79,.07,.007)
  this.sample('valve',.183,'wet',.94,.12,.15)
  this.sample('valve',.127,'wet',1.27,-.18,4.7)
  this.ring(92,.034,9.9,'wet',.15,.02,2.77,-14)
  this.ring(261,.015,8.27,'wet',.12,.26,2.68,-24)
 }
 track(src,g,pan){
  let item={src,g,pan};this.nodes.add(item)
  src.onended=()=>{this.nodes.delete(item);src.disconnect();g.disconnect();pan.disconnect();pan.gate.disconnect();pan.tail?.disconnect()}
 }
 stop(){
  if(!this.ctx)return
  const at=this.ctx.currentTime
  for(let {src,g} of this.nodes){
   g.gain.cancelScheduledValues(at);g.gain.setTargetAtTime(0,at,.009)
   try{src.stop(at+.05)}catch{}
  }
  this.prev=-1;this.oldT=-1;this.nextNote=0
 }
 sample(name,level=.2,route='room',speed=1,x=0,delay=0,behind=false,kind=''){
  let c=this.ctx,b=this.bank[name];if(!c||!b)return
  const layer={breath:'lungs',breathB:'lungs',valve:'valves',air:'air'}[name]
  let where=this.space.source(name,route,x,behind,this.f,kind)
  let at=c.currentTime+delay,src=c.createBufferSource(),g=c.createGain(),pan=this.bus(route,x,behind,layer||'other',where)
  src.buffer=b;src.playbackRate.value=speed
  g.gain.value=0;g.gain.setValueAtTime(0,at)
  g.gain.linearRampToValueAtTime(level,at+(name.startsWith('tap')?.0012:.018))
  g.gain.setValueAtTime(level,at+b.duration/speed-.041);g.gain.linearRampToValueAtTime(0,at+b.duration/speed)
  src.connect(g);g.connect(pan);this.track(src,g,pan);src.start(at)
  this.events.push([name,this.f,x,behind]);if(this.events.length>96)this.events.shift()
 }
 ring(freq,amount,duration,route='music',x=0,delay=0,rise=.08,bend=0,kind=null){
  let c=this.ctx;if(!c)return
  const osc=c.createOscillator(),env=c.createGain(),pan=this.bus(route,x,false,route==='music'?'score':'chamber',kind?this.space.source('',route,x,false,this.f,kind):null),at=c.currentTime+delay
  osc.frequency.setValueAtTime(freq,at);osc.frequency.exponentialRampToValueAtTime(freq+bend,at+duration)
  env.gain.value=0;env.gain.setValueAtTime(.00001,at);env.gain.linearRampToValueAtTime(amount,at+rise)
  env.gain.exponentialRampToValueAtTime(.00001,at+duration)
  osc.connect(env);env.connect(pan);this.track(osc,env,pan);osc.start(at);osc.stop(at+duration+.02)
 }
 knock(kind='tap',gain=.24,pan=0){
  const i=(this.index++)%4,behind=kind==='behind'
  let route=kind==='reply'||kind==='deep'?'wet':kind==='pipe'?'shell':'room'
  this.sample('tap'+i,gain,route,kind==='deep'?.62:kind==='pipe'?1.33:.952+i*.018,pan,0,behind,kind)
  this.ring(kind==='deep'?57:94,.092*gain*4,.81,'shell',pan,0,.009,-14)
  this.ring(272,.053*gain*3,.38,route,pan,.006,.006,-26)
 }
 play(s,m,prev,nowF){
  let {f,t,third}=s
  if(s.after){secondSound(this,s.after,prev);return}
  const cross=k=>prev<k&&nowF>=k
  for(let [at,n,l,route,speed] of timed){
   if(!cross(at))continue
   if((n==='pipe'||n==='reply')&&(m.learned||m.history.some(ev=>ev.f>96&&ev.f<109))||n==='wipe'&&(at<20&&s.handWipe||at>592&&s.answer==null)||['again','behind'].includes(n)&&s.answer!=null)continue
   if(at===587&&s.answer!=null)continue
   let x=n==='pipe'?-.65:n==='behind'?.26:n==='again'?-.45:at>=571&&at<=575?.07:sin(at*1.73)*.26
   if(!route)this.knock(n,l,x)
   else this.sample(n,l,route,speed,x,0,at===587)
  }
  for(let [at,n,v,r,k] of [[s.second-.4,'breathB',.25,'wet',1.37],[third-4.12,'collar',.287,'shell',1.],[third+.15,'slip',.27,'wet',1],[third+1.5,'eddy',.205,'wet',.82]]){
   if(cross(at))this.sample(n,v,r,k,-.2)
  }
  if(cross(third+2.83))this.knock('deep',.236,.15)
 }
 step(s,m,live,camera){
  let c=this.ctx;if(!c||this.blocked)return
  const {t,f,act,change,cycle,beats,still,startle,shadow,inflate}=s,prev=this.prev??-1
  this.f=f;this.space.follow(camera)
  if(prev>=0&&f-prev<.85&&live)this.play(s,m,prev,f)
  if(t>(m.reply??Infinity)+2.3&&m.imperfect&&t<(m.reply??Infinity)+8.7&&m.confirmed!==m.reply&&t>m.reply+s.period){
   m.confirmed=m.reply
   for(let [i,k] of s.offsets.entries())this.sample('tap'+((this.index++)%4),.124-i*.007,'wet',.98,(i-1)*.16,k)
  }
  let old=this.oldT??-1
  if(m.reply&&old>=0&&t-old<.85)for(let [i,k] of [0,m.chord[0],m.chord[0]+m.chord[1]+(m.imperfect?.154:0)].entries()){
   if(old<m.reply+k&&t>=m.reply+k)this.knock('reply',.167-i*.009,-.15+i*.13)
  }
  let fan=1.-smooth(275,283,f),room=1.-smooth(515,529,f),quiet=1.-gate(185,187,195,198,f)*.71-.91*gate(566,571,582,585,f)
  if(s.incident!=null){
    room=1.-.73*s.change;fan=1.-.89*s.infest;quiet=1.-.88*gate(103,105,117,122,s.incident)
  }
  let vol=this.settings.hydro&&this.settings.isolate!=='all'?0:quiet
  // The same intervals that move the valves interrupt the air itself.
  // There is no separate canned rhythm pasted on the breath.
  now(this.vent.gain,1.-.86*s.closure,c,.011)
  now(this.power.gain,.029*room*vol*(.85+.17*cos(t*.53)),c)
  const pump=beats.reduce((a,b)=>a+b,0)
  let bed=[.048*room,.055*fan,.019+.021*shadow+.014*s.heave,.025+.042*inflate+.051*startle]
  const aperture=.26*s.stress+.72*s.heave+.63*startle+.29*inflate+.18*s.pressure
  const freq=[51.7,103.7+.8*sin(t*.414),67.+aperture*7.+1.1*sin(t*.51),587.+78*s.ev+109*aperture,85+17*inflate]
  const level=[.019*room,.004*room,.011+.022*pump+.013*s.heave,.0015+.003*inflate+.0014*s.ev,.031*inflate+.013*change]
  if(s.after){
    quiet*=secondMix(s.after,t,bed,freq,level)
    vol=this.settings.hydro&&this.settings.isolate!=='all'?0:quiet
  }
  for(let i=0;i<4;i++)now(this.beds[i].gain,bed[i]*vol,c)
  for(let i=0;i<5;i++){
   now(this.modes[i].g.gain,level[i]*(i>=2&&this.settings.isolate==='chamber'?quiet:vol),c,.053)
   now(this.modes[i].osc.frequency,freq[i],c,.043)
  }
  if(this.prevAct!==act||!this.nextNote){this.nextNote=t+1.8;this.phrase=0;this.prevAct=act}
  if(t>=this.nextNote){
   let pitches=score[act],j=this.phrase,root=pitches[j%4],end=m.learned||f>544
   let level=(act===5?.065:act===2?.39:act===7?.35:.85)*(.66+.34*still)*quiet*(1-.53*m.attention)
   if(f>566&&f<588)level=0
   if(s.after){
    const a=s.after.a
    level*=.68*(1.-gate(180,186,204,212,a))*(1.-gate(257,261,270,275,a))
    if(s.after.accept&&a>202)root*=1.122462
   }
   if(level>.0001&&(j<3||end)){
    for(let [harm,a] of [[1,.028],[2.006,.015],[3.013,.006],[5.97,.002]])this.ring(root*harm*(j===3?.75:1),a*level,8.8+act*.41,'music',sin(j*1.6+act)*.57,0,.65+.22*j,(j%2?1:-1)*harm*.34)
   }
   this.nextNote=t+(j<2?mix(2.76,m.chord[j],m.learned?.88:.39):j===2?3.87:10.+5*(.5+.5*sin(t*.13)))
   this.phrase=(j+1)%4
  }
  this.prev=f;this.oldT=t
 }
}
