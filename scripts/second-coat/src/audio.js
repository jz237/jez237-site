import {V,cam,rng,s,mix,clamp,frac} from './stage.js'
import {chapter} from './scoreboard.js'
// Four pitches, first heard as objects. The bell's other modes are deliberately inharmonic.
const notes=[587.33,440,659.26,739.99]
const beds=[[146.832,220,277.18,329.63],[110,164.81,220,277.18],[123.47,185,246.94,293.66],[98,146.83,220,246.94]]
export class AudioStreet{
 constructor(){
  this.music=.57;this.ambience=.72;this.master=true;this.prev=null;this.ready=false
 }
 start(){
  if(this.ctx){this.ctx.resume().catch(()=>{});return}
  let ctx=this.ctx=new AudioContext(),master=ctx.createDynamicsCompressor()
  master.threshold.value=-15;master.ratio.value=5;master.knee.value=16;master.connect(ctx.destination)
  this.out=ctx.createGain();this.out.gain.value=1.51;this.out.connect(master)
  const vol=(v,target)=>{let n=ctx.createGain();n.gain.value=v;n.connect(target);return n}
  this.score=vol(this.music,this.out);this.amb=vol(this.ambience,this.out)
  this.live=vol(1,this.score);this.events=vol(1,this.amb)
  let echo=ctx.createDelay(2);echo.delayTime.value=.413
  let feedback=vol(.276,echo);echo.connect(feedback)
  let eq=ctx.createBiquadFilter();eq.frequency.value=2250;echo.connect(eq);eq.connect(vol(.28,this.score))
  this.echo=echo
  let rand=rng(26)
  const loop=(length,fn)=>{
    let buf=ctx.createBuffer(1,Math.floor(length*ctx.sampleRate),ctx.sampleRate),data=buf.getChannelData(0)
    let smooth=0
    for(let i=0;i<data.length;i++){
     let w=rand()*2-1;smooth=.985*smooth+.015*w
     data[i]=fn(i/ctx.sampleRate,w,smooth,rand)
    }
    return buf
  }
  this.hiss=loop(5.73,(t,w)=>w)
  let drops=loop(7.74,(t,w,p,r)=>p*2.1+w*(.087+(r()>.998?.83:0)))
  let air=loop(8.133,(t,w,p)=>p*(2.97+.91*Math.sin(t*2.317)))
  let rails=loop(6,(t,w,p)=>p*3.12+w*.091+.13*Math.sin(t*Math.PI*120)+.063*Math.sin(t*Math.PI*236))
  let surf=loop(8,(t,w,p)=>p*(1.85+Math.sin(t*2.356))+w*.069)
  let hum=loop(4,(t,w,p)=>.42*Math.sin(t*376.991)+.19*Math.sin(t*753.982)+p*.23)
  const bed=(buffer,kind,freq,q)=>{
    let src=ctx.createBufferSource();src.buffer=buffer;src.loop=true
    let eq=ctx.createBiquadFilter();eq.type=kind;eq.frequency.value=freq;eq.Q.value=q
    let pan=ctx.createStereoPanner(),gain=vol(0,this.amb);src.connect(eq);eq.connect(pan);pan.connect(gain);src.start(0,rand()*3)
    return {src,eq,pan,gain:gain.gain}
  }
  this.loops={
   wind:bed(air,'lowpass',920,.56),rain:bed(drops,'highpass',1160,.29),road:bed(rails,'lowpass',356,.39),
   wash:bed(surf,'lowpass',657,.35),joint:bed(rails,'bandpass',197,.85),splash:bed(drops,'bandpass',3184,.57),
   shop:bed(hum,'lowpass',400,.46),window:bed(air,'bandpass',716,2.1),motor:bed(hum,'lowpass',500,.42),
   paint:bed(this.hiss,'bandpass',2650,1.442),mask:bed(this.hiss,'highpass',4371,.85),servo:bed(this.hiss,'bandpass',1736,8.32)
  }
  this.ready=true
 }
 sync(on){
  if(!this.ctx)return
  if(on)this.ctx.resume().catch(()=>{})
  else this.ctx.suspend().catch(()=>{})
 }
 reset(){
  if(!this.ctx)return
  const c=this.ctx
  for(let name of ['live','events']){
    let old=this[name];old.gain.setTargetAtTime(0,c.currentTime,.027)
    setTimeout(()=>old.disconnect(),260)
    this[name]=c.createGain();this[name].connect(name==='live'?this.score:this.amb)
  }
  this.prev=null;this.beat=-1
 }
 sound(freq,level,len,options={}){
  let {type='sine',pan=0,delay=0,end=0,attack=.007,music=false,band=0}=options
  let ctx=this.ctx,t=ctx.currentTime+.008+delay,source
  if(band){
   source=ctx.createBufferSource();source.buffer=this.hiss;source.loop=true
  }else{
   source=ctx.createOscillator();source.type=type;source.frequency.setValueAtTime(freq,t)
   if(end)source.frequency.exponentialRampToValueAtTime(end,t+len)
  }
  let gain=ctx.createGain(),p=ctx.createStereoPanner()
  p.pan.value=clamp(pan,-1,1)
  gain.gain.setValueAtTime(.000001,t);gain.gain.exponentialRampToValueAtTime(Math.max(.00001,level),t+attack)
  gain.gain.exponentialRampToValueAtTime(.00001,t+len+attack)
  source.connect(gain)
  if(band){let f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=freq;f.Q.value=band;gain.connect(f);f.connect(p)}
  else gain.connect(p)
  p.connect(music?this.live:this.events)
  if(music)p.connect(this.echo)
  source.start(t);source.stop(t+len+attack+.04)
 }
 bell(f,level,pan,music=false){
  for(let [partial,d,a] of [[1,3,.67],[2.004,1.3,.23],[2.71,.66,.157],[4.113,.303,.101],[5.27,.122,.09]])
   this.sound(f*partial,level*a,d,{pan,music})
 }
 musicTick(e,c){
  let t=e.time
  if(e.directed&&(e.t<17||e.t>608))return
  let beat=(t-(e.directed?[0,65,140,210,280,355,425,500,580][c]:0))*[1,1.37,1.26,1.51,3.48,1.24,1.143,1.62,.985][c]
  let j=Math.floor(beat)
  if(this.beat===j)return
  this.beat=j
  let bar=Math.floor(j/8),ch=beds[[0,2,3,1,2,3,0,1][bar%8]]
  let music=true,u=c===4?.032:.037
  if(j%8===0){
   let len=c===4?3:8
   for(let i=0;i<4;i++)for(let detune of [-.18,.21]){
    this.sound(ch[i]+detune,u*.47,len,{attack:c===1?.13:1.058,music,pan:detune*3,delay:i*.039})
   }
   if(c>1)this.sound(ch[0]/2,.087,6.1,{type:'triangle',attack:.319,music})
  }
  if(c===4){
   let f=ch[[0,2,1,3,0,1,2,3][j%8]]*(j%5===1?4:2)
   this.sound(f,.062,.45,{type:'triangle',pan:Math.sin(j*.78)*.63,music})
   this.sound(f*2,.014,.161,{pan:.19,music})
   if(j%2===0)this.sound(117,.084,.263,{end:41,music})
   if(j%8===2)this.sound(4310,.044,.109,{band:1.1,music})
  }else if([1,3,7].includes(c)&&j%2===0){
   let f=ch[(j/2+bar)%4]*(c===3?1:2)
   this.sound(f,.043,2.16,{type:'triangle',pan:Math.sin(j)*.46,music,attack:c===1?.009:.136})
   this.sound(f*3.003,.012,.47,{music})
  }
  if(j%16===0||j%16===3||j%16===5||j%16===9){
   let n=[0,3,5,9].indexOf(j%16),f=notes[n]*(c===3?.5:1)
   if(c===7||c===0||c===8)this.bell(f,.046,(n-1.5)*.244,true)
   else{
    this.sound(f,.042,c===4?.46:2.92,{music,type:c===1?'triangle':'sine',attack:c===6?.511:.013,pan:(n-1.5)*.26})
    this.sound(f*2.001,.011,.846,{music,pan:.184})
   }
  }
 }
 tick(e){
  if(!this.ready)return
  let ctx=this.ctx,t=e.time,eye=cam.position
  let set=(p,v,k=.094)=>{if(Number.isFinite(v))p.setTargetAtTime(v,ctx.currentTime,k)}
  set(this.score.gain,this.music*(e.directed?(1-s(597,610,t))*(.2+.8*s(17,50,t)):.568))
  set(this.amb.gain,this.ambience);set(this.out.gain,this.master?1.51:0)
  let inside=eye.z>8&&eye.z<17.3&&eye.x>-4&&eye.x<8&&eye.y<4
  let road=inside?.132+.39*e.door:1,wet=e.wet
  let right=V(1,0,0).applyQuaternion(cam.quaternion)
  const bed=(key,amount,x,y,z,freq=0,rate=1)=>{
   let L=this.loops[key],v=V(x,y,z).sub(eye)
   set(L.pan.pan,v.normalize().dot(right)*.854)
   set(L.gain,amount);set(L.src.playbackRate,rate)
   if(freq)set(L.eq.frequency,freq)
  }
  let tr=V(e.tramX,1.42,1.65).sub(eye),pan=tr.clone().normalize().dot(right),distance=tr.length()
  let near=1/(1+(distance/7.28)**2)*road
  let newer=e.year>2055,scale=newer?.44:1
  bed('wind',.098*road,12,5,-18,641+314*wet)
  bed('rain',.284*wet*road,-3,5,2)
  bed('wash',.283*(.082+s(-5,-116,eye.z))*road,4,1,-135)
  bed('road',.183*s(1963,1974,e.year)*road*(.51+.49*s(3,-46,eye.z)),36,5,-49,214+wet*78)
  bed('shop',inside?.061:.036/(1+eye.distanceTo(V(2,1.786,12))),2,2,12,327,e.year>1985?1.34:1)
  bed('window',.144/(1+(eye.distanceTo(V(-.33,9.42,7.8))/4)**2),-.33,9.4,7.86)
  bed('joint',near*.418*scale,e.tramX,.32,1.65,199,1-.064*pan)
  bed('motor',near*.081*scale,e.tramX,1,1.65,390,(newer?2.03:1.26)-.172*pan)
  bed('splash',near*.366*wet,e.tramX,.2,1.65)
  let brush=e.directed&&(t>60&&t<74||t>613&&t<631)
  let servo=e.directed?t>295&&t<314:inside&&e.year>=1987&&t%14<10
  let peel=e.directed&&(t>314&&t<321||t>332&&t<339)
  bed('paint',brush?.152*(.36+.64*Math.abs(Math.sin(t*5.37))):0,.27,6.82,-7.89,1701+1126*Math.sin(t*2.31))
  bed('servo',servo?.071:0,2,1.4,13.44,1144+900*Math.abs(Math.cos(t*2.46)))
  bed('mask',peel?.066*(.54+.46*Math.cos(t*29)):0,2,1.6,12.83)
  if(this.prev!==null&&t!==this.prev){
   let hit=(k,fn)=>{if(t>=k&&this.prev<k)fn()}
   let lastX=this.lastX
   if(e.tramX>lastX&&e.tramX-lastX<6){
    if(lastX<eye.x-11&&e.tramX>=eye.x-11)this.bell(notes[0],.141*road,pan)
    for(let x of [-4.3,-2.918,2.918,4.3])if(lastX+x<eye.x&&e.tramX+x>=eye.x){
     this.sound(99,.155*near*scale,.25,{pan,end:48});this.sound(357,.21*near*scale,.19,{pan,band:1.4})
    }
   }
   if(e.directed){
    for(let v of [2,9.8,342,353,581,586.86])hit(v,()=>{this.sound(152,.135,.52,{end:61});this.sound(1143,.16,.31,{band:3})})
    for(let v of [61.8,75.24,195,611.48])hit(v,()=>this.bell(notes[1],.092,-.31))
    hit(197,()=>this.sound(92,.087,3,{type:'triangle'}))
    hit(451,()=>this.sound(2682,.097,.521,{band:2}))
   }
   if(servo&&Math.floor(this.prev*2)!==Math.floor(t*2))this.sound(461,.036,.46,{end:notes[2]+Math.cos(t)*187,type:'triangle'})
   if(newer&&Math.floor(this.prev/8)!==Math.floor(t/8))this.sound(notes[3]*.5,.019*road,5.2,{attack:1.98,pan:-.55})
   if(Math.floor(this.prev*.75)!==Math.floor(t*.75)&&wet>.3)this.sound(1600+Math.cos(t)*750,.036,.082,{band:3,pan:Math.sin(t*2)})
  }
  this.musicTick(e,e.directed?chapter(t):e.year<1947?1:e.year<1984?3:e.year<2010?4:e.year<2068?5:7)
  this.prev=t;this.lastX=e.tramX
 }
}
