import {passAt} from './quill.js'
import {V,cam,rng,s,mix,clamp,frac} from './stage.js'
import {foley} from './foley.js'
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
  this.echo=echo;this.echoFeed=feedback;this.echoReturn=eq
  this.wetMix=vol(1,echo)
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
  let sounds=foley(ctx);this.dry=sounds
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
   paint:bed(sounds.brush,'lowpass',3763,.692),mask:bed(sounds.mask,'highpass',480,.681),servo:bed(sounds.servo,'lowpass',2681,.637),
   drops:bed(sounds.drops,'lowpass',5540,.711),lane:bed(air,'bandpass',245,.91),truck:bed(rails,'lowpass',367,.52),
   cable:bed(this.hiss,'bandpass',741,62),paper:bed(air,'bandpass',1270,1.4),
   felt:bed(sounds.felt,'lowpass',3640,.65),
   wing:bed(air,'bandpass',636,1.39),quills:bed(drops,'bandpass',1647,1.14),
   wheels:bed(drops,'bandpass',953,.78),engine:bed(rails,'lowpass',387,.81),
   grit:bed(air,'lowpass',1630,.38)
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
  const send=this.wetMix
  send.gain.setTargetAtTime(0,c.currentTime,.027)
  setTimeout(()=>send.disconnect(),262)
  this.wetMix=c.createGain();this.wetMix.connect(this.echo)
  this.echoFeed.gain.cancelScheduledValues(c.currentTime)
  this.echoFeed.gain.setValueAtTime(0,c.currentTime)
  this.echoFeed.gain.setTargetAtTime(.276,c.currentTime+.466,.04)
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
  if(music)p.connect(this.wetMix)
  source.start(t);source.stop(t+len+attack+.04)
 }
 bell(f,level,pan,music=false){
  if(!music){
   this.sound(846,level*.54,.121,{attack:.0014,band:1.2,pan})
   this.sound(f*.504,level*.38,.68,{type:'triangle',pan,attack:.003})
   this.sound(f*2.412,level*.317,1.17,{pan,attack:.003})
   this.sound(f*1.012,level*.294,2.32,{pan,attack:.019})
  }
  for(let [partial,d,a] of [[1,3,.67],[2.004,1.5,.23],[2.71,.88,.18],[4.113,.583,.135],[5.27,.53,.093]])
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
  let music=true,u=c===4?.035:.04
  if(j%8===0){
   let len=c===4?3:8
   for(let i=0;i<4;i++)for(let detune of [-.18,.21]){
    this.sound(ch[i]+detune,u*.47,len,{attack:c===1?.13:1.058,music,pan:detune*3,delay:i*.039})
   }
   if(c>1)this.sound(ch[0]/2,.087,6.1,{type:'triangle',attack:.319,music})
  }
  if(c===2||c===3||c===7){
   const pick=j%16
   if([1,6,8,10,15].includes(pick)){
    const f=ch[(Math.floor(j*1.5)+bar)%4]
    this.sound(f,.033,2.336,{type:'triangle',pan:Math.sin(j*.5)*.41,music,attack:.014})
    this.sound(f*4.003,.013,.383,{pan:.074,music})
   }
   if(pick===3||pick===12)this.sound(ch[0]*.75,.066,2.706,{type:'sine',attack:.004,pan:-.1,music})
  }
  if(c===4){
   const bass=ch[0]*(j%8===6?.75:.5)
   if([0,3,6].includes(j%8))this.sound(bass,.121,.976,{type:'triangle',end:bass*.992,music,attack:.024})
   if(j%8===5)this.sound(982,.051,.131,{band:3.8,pan:.475,music})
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
  // Close on the wall, the ferrule and brush take the place of the score.
  const nearWall=e.directed?s(606,616,t)*(1-s(630,635,t)):0
  let road=(inside?.132+.45*e.door:1)*(1-.68*nearWall),wet=e.wet
  let truckDistance=Number.isFinite(e.truck)?Math.hypot(e.truck-eye.x,eye.z+3.916):500
  let passing=1/(1+(truckDistance/8)**2)
  let awning=eye.z>6.14&&eye.x> -2.26&&eye.x<8&&eye.y<2.841
  const lane=1/(1+(Math.abs(eye.z+22.32)/5.2)**2)
  const upper=1/(1+(eye.distanceTo(V(-.33,9.42,7.8))/4)**2)
  const canopy=s(2058,2095,e.year)*s(22,7,Math.abs(eye.z))*road
  let right=V(1,0,0).applyQuaternion(cam.quaternion)
  const bed=(key,amount,x,y,z,freq=0,rate=1,slew=.094)=>{
   let L=this.loops[key],v=V(x,y,z).sub(eye)
   set(L.pan.pan,v.normalize().dot(right)*.854)
   set(L.gain,amount,slew);set(L.src.playbackRate,rate,slew)
   if(freq)set(L.eq.frequency,freq)
  }
  let tr=V(e.tramX,1.42,1.65).sub(eye),pan=tr.clone().normalize().dot(right),distance=tr.length()
  let near=1/(1+(distance/7.28)**2)*road
  let newer=e.year>2055,scale=newer?.44:1
  bed('wind',.098*road,12,5,-18,641+314*wet)
  bed('rain',.226*wet*road*(1-.51*nearWall)*(awning?.64:1),-3,5,2,inside?2503:1170)
  bed('drops',.137*wet*(1-.79*nearWall)*(inside?.44:awning?1.33:.743),-1,2.43,6.18,inside?1580:5537)
  if(e.directed&&t>=285.23&&t<292.12){
   const glide=(t-285.23)/6.89
   bed('paper',.164*(.53+.47*Math.abs(Math.cos(t*8.7)))*Math.sin(Math.PI*glide),2.27-.249*glide,1.18,13.36-.54*glide,2640+391*Math.sin(t*3.5),.88)
  }else bed('paper',e.directed&&e.t>451.41&&e.t<458.25?.173*(.49+.51*Math.abs(Math.sin(t*9.611))):0,-4.01,.617,9.37,1270)
  bed('lane',.22*lane+road*.022,4,3.6,-22.32,221+81*Math.sin(t*.831))
  bed('truck',.244*passing*road,e.truck||0,1,-3.916,241+127*wet,.98+.11*Math.sin(t*.71))
  bed('cable',canopy*(.028+.012*Math.sin(t*.492)),19,8,-1,738.51+Math.sin(t*.614)*3.3)
  bed('wash',.283*(.082+s(-5,-116,eye.z))*road,4,1,-135)
  bed('road',.183*s(1963,1974,e.year)*road*(.51+.49*s(3,-46,eye.z)),36,5,-49,214+wet*78)
  // Track the actual oncoming lane. Both the direction of approach and
  // the camera's speed along the outside lane determine the falling pitch.
  const car=e.counterflow
  if(car&&eye.z<-21){
   let dx=car.x-eye.x,dz=car.z-eye.z
   let range=Math.hypot(dx,dz,eye.y-8.71)
   let pass=1/(1+(range/9.1)**2)
   const dolly=e.directed&&t>=245.8&&t<252.32?16.01:0
   const ratio=clamp(344/(344+(car.speed-dolly)*dx/Math.max(.1,range)),.846,1.147)
   bed('wheels',.344*pass,car.x,8.373,car.z,718+pass*657,ratio,.048)
   bed('engine',.202*pass,car.x,8.83,car.z,279+pass*141,1.211*ratio,.048)
  }else{
   bed('wheels',0,0,8.37,-50)
   bed('engine',0,0,8.8,-50)
  }
  const bird=e.directed&&e.flutter
  if(bird){
   const {x,y,z,stroke,flap,open}=bird
   const rush=(.5+.5*Math.cos(flap-2.811))**2
   const range=1/(1+(Math.hypot(x-eye.x,y-eye.y,z-eye.z)/3.58)**2)
   bed('wing',(.023+.419*rush)*stroke*range,x,y,z,418+316*rush,1.021+.11*rush,.009)
   bed('quills',(.064+.157*rush)*open*range,x,y,z,1287+775*rush,.816+.144*rush,.012)
  }else{
   bed('wing',0,4.66,3.82,-20.072,0,1,.042)
   bed('quills',0,4.66,3.82,-20.072,0,1,.041)
  }
  const wreck=e.directed?s(230.898,231.488,t)*s(234.03,232.239,t):0
  bed('grit',.471*wreck,5.34,2,-51.63,1361,.82,.021)
  bed('shop',inside?.061:.036/(1+eye.distanceTo(V(2,1.786,12))),2,2,12,327,e.year>1985?1.34:1)
  bed('window',.13*upper*(1-.61*passing),-.33,9.4,7.86)
  bed('joint',near*.418*scale,e.tramX,.32,1.65,199,1-.064*pan)
  bed('motor',near*.081*scale,e.tramX,1,1.65,390,(newer?2.03:1.26)-.172*pan)
  bed('splash',near*.307*wet,e.tramX,.2,1.65)
  let brush=e.directed&&(t>60&&t<74||t>613&&t<631)
  let servo=e.directed?t>295&&t<314||t>=340&&t<345.66:inside&&e.year>=1987&&t%14<10
  let peel=e.directed&&(t>314&&t<321||t>332&&t<339)
  const skip=1-.86*Math.exp(-((t-(t>280?623.18:66.83))**2/.038))
  const pressure=brush?passAt(t,t<140).load*(.65+.18*Math.sin(t*3.23)+.09*Math.sin(t*1.7)):0
  bed('paint',brush?(.401+.079*nearWall)*pressure*skip:0,.27,6.82,-7.89,3191+439*pressure,.82+.24*pressure)
  const motor=e.cutter??.1
  const print=e.printJob
  if(e.roller!=null){
   const drive=e.roller
   bed('servo',.037*drive,2,1.32,12.406+.913*clamp((t-320.46)/3.44),817+601*drive,.38+.324*drive,.027)
  }else if(print&&eye.distanceTo(V(print.x,print.y,print.z))<3.75){
   const roll=Math.sin(Math.PI*print.advance)
   bed('servo',.016+.041*print.speed+.014*roll,print.x,print.y,print.z,1084+1541*print.speed,.54+.548*print.speed+.169*roll,.012)
  }else bed('servo',servo?.016+.032*motor:0,e.head??2,1.4,13.44,1098+1777*motor,.543+.93*motor)
  const speed=t<325?s(314,317.1,t)*(1-s(318.5,321,t)):s(332,334.4,t)*(1-s(336.55,339,t))
  bed('mask',peel?.231*(.16+.84*speed):0,2,1.6,12.83,610,.733+.39*speed)
  const card=e.directed&&e.pressurePass
  if(card){
   const {x,y,up,speed:v,progress:r}=card
   const drag=(.112+.023*Math.sin(r*8.7)+.023*(1-up))*v
   bed('felt',drag,x,y,12.834,2316+v*1661,.761+.191*v+.074*up,.023)
  }else bed('felt',0,2,1.75,12.834,0,1,.023)
  if(this.prev!==null&&t!==this.prev){
   let hit=(k,fn)=>{if(t>=k&&this.prev<k)fn()}
   let lastX=this.lastX
   if(e.tramX>lastX&&e.tramX-lastX<6){
    if(lastX<eye.x-11&&e.tramX>=eye.x-11)this.bell(notes[0],.141*road,pan)
    for(let x of [-4.3,-2.918,2.918,4.3])if(lastX+x<eye.x&&e.tramX+x>=eye.x){
     this.sound(99,.171*near*scale,.325,{pan,end:48});this.sound(357,.223*near*scale,.19,{pan,band:1.4})
     this.sound(148,.091*near*scale,.376,{pan,end:53,delay:.074})
     this.sound(1121,.147*near*scale,.263,{pan,band:2.01,delay:.031})
     this.sound(1938,.097*near*scale,.521,{pan,band:5.41,delay:.083})
    }
   }
   if(e.directed){
    for(let v of [2,9.8,346.12,353.59,581,586.86])hit(v,()=>{this.sound(152,.135,.52,{end:61});this.sound(1143,.16,.31,{band:3})})
    for(let v of [61.8,75.24,195,611.48])hit(v,()=>this.bell(notes[1],.092,-.31))
    for(let v of [182.68,191.35,197])hit(v,()=>{this.sound(159,.052,.09,{end:82});this.sound(911,.032,.09,{band:1.8})})
    hit(182.73,()=>this.sound(121,.026,8.63,{type:'triangle'}))
    hit(197,()=>this.sound(92,.087,3,{type:'triangle'}))
    // A low timber split, an uneven scatter of small impacts, then the
    // progressively more distant clank as each steel girder seats.
    hit(230.898,()=>{
     this.sound(119,.182,.287,{end:41,pan:.031})
     this.sound(502,.259,.326,{band:1.114,pan:.023})
     this.sound(1767,.172,.154,{band:1.46,pan:.02})
     const r=rng(3182)
     for(let i=0;i<19;i++){
      let f=246+1617*r(),delay=.074+1.981*r()
      this.sound(f,.062+.137*r(),.119+.22*r(),{band:1.17+1.538*r(),delay,pan:r()*.83-.416})
     }
    })
    for(const [at,pan] of [[231.224,.267],[231.794,-.14],[232.261,-.41]]){
     hit(at,()=>{
      this.sound(143,.072,.266,{end:67,pan})
      this.sound(293,.206,.771,{band:.842,pan})
     })
    }
    for(const [j,at] of [237.62,237.94,238.319,238.614,238.941,239.284].entries()){
     hit(at,()=>{
      this.sound(164+j,.029,.681,{pan:j*.081-.301,attack:.002})
      this.sound(711+j*9,.083,.244,{band:2.018,pan:j*.081-.301,attack:.002})
     })
    }
    hit(274.638,()=>{
     this.sound(1971,.073,.074,{band:1.74,pan:-.082,attack:.002})
     this.sound(1494,.061,.082,{band:1.21,delay:.023,pan:-.057,attack:.002})
     this.sound(887,.049,.291,{band:1.04,delay:.168,pan:.046,attack:.021})
    })
    hit(451,()=>this.sound(2682,.097,.521,{band:2}))
    for(let at of [294.936,298,311.012,314.535,338.884])hit(at,()=>{
     this.sound(256,.081,.24,{end:109,pan:-.26})
     this.sound(2056,.093,.311,{band:1.756,pan:-.17})
    })
    for(let at of [66.83,623.18])hit(at,()=>this.sound(623,.124,.36,{band:1.4,pan:-.25}))
    hit(556.29,()=>{
     for(let f of [74.14,111.41,149.3])this.sound(f,.042,6.1,{type:'triangle',attack:.558,pan:.23})
    })
   }
   if(upper>.12&&Math.floor(t/4.631)!==Math.floor(this.prev/4.631)){
    this.sound(712,.068*upper,.811,{pan:.27})
    this.sound(938,.038*upper,1.148,{delay:.16,pan:.17})
    this.sound(838,.162*upper,.281,{band:1.466,pan:.334})
   }
   if(lane>.21&&(!e.directed||t<270||t>275.8)&&Math.floor(t/5.53)!==Math.floor(this.prev/5.53)){
    this.sound(365,.081*lane,1.261,{end:226,pan:-.311,attack:.068})
    this.sound(278,.051*lane,1.111,{end:233,pan:-.316,delay:.45,attack:.097})
   }
   if(servo&&Math.floor(this.prev*2)!==Math.floor(t*2))this.sound(461,.024,.46,{end:notes[2]+Math.cos(t)*187,type:'triangle'})
   if(newer&&Math.floor(this.prev/8)!==Math.floor(t/8))this.sound(notes[3]*.5,.019*road,5.2,{attack:1.98,pan:-.55})
   if(Math.floor(this.prev*.75)!==Math.floor(t*.75)&&wet>.3)this.sound(1600+Math.cos(t)*750,.036,.082,{band:3,pan:Math.sin(t*2)})
  }
  this.musicTick(e,e.directed?chapter(t):e.year<1947?1:e.year<1984?3:e.year<2010?4:e.year<2068?5:7)
  this.prev=t;this.lastX=e.tramX
 }
}
