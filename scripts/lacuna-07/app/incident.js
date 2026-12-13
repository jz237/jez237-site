import {T,V,PI,TAU,group,mix,cos,sin,smooth,clamp,gate,bell,seed} from './core.js'
import {sites} from './fauna.js'
import {eyeBatch} from './eyes.js'
import {Braid} from './water.js'
import {std} from './set.js'
import {Siphon,lining} from './siphon.js'
import {Pool,dermis} from './fauna.js'
// A second uninterrupted timeline. There is no scripted input. Pressure
// and strain are altered at the moment of intervention, not retrospectively.
export const duration=164
export const endings=[
 ['Low tide','The return valve closed. The strain has moved below the floor.'],
 ['A lodger','The drain is feeding. The specimen has not lost any mass.'],
 ['The empty shift','The second bay has taken over your breathing.'],
 ['The answering room','Three chambers in the tank. Three more across the room.'],
 ['A daughter','The sample carrier has unfolded into a new observation well.'],
 ['Terms of passage','It waited for your interval before giving the arm back.']
]
export const windows=[[12,33,'The gauges disagree.','Close intake','Reverse flow'],[49,73,'The arm is no longer responding.','Withdraw arm','Open sampler'],[108,134,'Two knocks from the return pipe.','Answer','Seal return']]
const events=[
 [1,'pump',.096,'room',.86],[4,'valve',.19,'wet',.73],[7,'pipe'],[7.72,'reply'],[11,'collar',.19,'shell',.92],
 [24,'eddy',.127,'wet',.64],[32,'deep'],[36.15,'slip',.18,'wet',.72],[42,'peelB',.212,'wet',.76],
 [49,'tap1',.17,'wet',1.23],[52,'valve',.119,'wet',.831],[64,'breathB',.25,'wet',.932],
 [73,'collar',.25,'shell',.68],[78,'deep'],[80,'eddy',.175,'room',.9],[86,'peelB',.21,'room',.7],
 [94,'air',.139,'room',.91],[99,'breath',.203,'room',1.27],[106,'behind'],[107.31,'behind'],
 [122,'valve',.146,'wet',.62],[136,'strain',.208,'shell',.88],[143,'deep'],[154,'air',.136,'room',.7]
]
export class Incident{
 constructor(line,snd,samples){
  this.line=line;this.snd=snd;this.samples=samples;this.t=0;this.last=-.01
  this.choices=[-1,-1,-1];this.moments=[-1,-1,-1]
  this.choiceTimes=[];this.end=-1;this.stress=.11;this.leak=0;this.infest=0;this.root=0;this.knocks=[]
  this.trust=line.trust;this.codes=line.d.song;this.stage=-1
 }
 get index(){return windows.findIndex(([a,b])=>this.t>=a&&this.t<b)}
 choose(n){
  const i=this.index
  if(i<0||this.choices[i]!==-1)return false
  this.choices[i]=n;this.moments[i]=this.t;this.choiceTimes.push(this.t)
  if(i===2&&n===0){this.snd.knock('reply',.153,.1);this.snd.sample('breathB',.223,'room',.76,-.1,.44,true)}
  else{this.snd.sample('valve',.16,'shell',n?.87:1.09);this.snd.knock('pipe',.183,-.2)}
  return true
 }
 knock(){
  if(this.index===2){this.knocks.push(this.t);this.knocks=this.knocks.slice(-4);this.choose(0)}
 }
 resolve(){
  const [v,a,b]=this.choices,K=this.knocks
  const learned=K.length>=3&&Math.abs(K.at(-1)-K.at(-2)-(K.at(-2)-K.at(-3)))<.245
  if(a===1&&b===0&&this.samples>=3)return 4
  if(b===0&&a===0&&(learned||this.codes>=2&&this.trust>.39))return 5
  if(b===0)return 3
  if(v===0&&a===0&&b===1)return 0
  if(a===1||v===1)return 1
  return 2
 }
 advance(dt){
  const {snd,line}=this
  this.last=this.t;this.t=Math.min(duration,this.t+dt)
  const t=this.t,[v,a,b]=this.choices
  for(let [time,name,level,route,speed] of events){
   if(this.last>=time||time>t)continue
   if(!level)snd.knock(name,.186,sin(time)*.52)
   else snd.sample(name,level,route,speed,.58*sin(time*.6),0,time>=80)
  }
  if(this.last<134&&t>=134){
   this.end=this.resolve()
   if(b===-1)snd.knock('behind',.197,-.28)
   if(this.end===4)snd.sample('peelB',.26,'wet',1.21)
   if(this.end===5)line.signal()
  }
  if(this.last<duration&&t>=duration){line.d.endMask|=1<<this.end;line.event('episodes')}
  const p=.14+.59*smooth(0,24,t)+.15*sin(t*.92)*smooth(3,18,t)
  let target=v===0?.272:v===1?.89:p
  if(t>37)target+=a===0?-.12:a===1?.19:.086
  if(t>134)target=[.074,.94,.66,.51,.42,.16][this.end]
  this.stress=mix(this.stress,clamp(target),1-Math.exp(-dt*.46))
  this.leak=mix(this.leak,(.19+this.stress*.51)*smooth(6,25,t)*(this.end===0?.06:1),1-Math.exp(-dt*.26))
  this.infest=mix(this.infest,smooth(35,53,t)*(a===0?.59:1)*(this.end===0||this.end===5?.02:1),1-Math.exp(-dt*.44))
  this.root=mix(this.root,smooth(69,101,t)*(a===1?1:.88)*(this.end===0?.012:this.end===5?.34:1),1-Math.exp(-dt*.48))
 }
 modify(s){
  const t=this.t,[v,a,b]=this.choices,prog=smooth(134,150,t),E=this.end
  s.incident=t;s.ending=E;s.spill=this.leak;s.infest=this.infest;s.root=this.root
  s.stress=this.stress*.68;s.feign=E===0?prog:0
  s.experiment=true;s.lit=.77+.29*sin(t*.19);s.white=.47+.31*cos(t*.28)
  s.flatten=s.filmSkin=s.trace=s.last=s.smear=0;s.wipe=s.wave=s.blister=s.lock=s.eye=s.opacityBody=s.buds=1
  s.heave=bell(t,35,1.07)+.78*bell(t,72.8,2.13)
  s.lean=.045*s.heave-.04*this.stress
  s.bodyAngle=.088*sin(s.t*.37);s.answer=null;s.refuse=0;s.unzip=0;s.ev=0;s.breathGrowth=1
  s.inflate=clamp(.38+.27*sin(t*1.41)+.33*this.stress);s.relief=E===0||E===5?prog:0
  s.scan=false;s.signet=0;s.lookAway=gate(64,71,106,114,t)
  s.communication=E===3?prog*(.5+.5*sin(t*3.11)):0
  s.change=Math.max(this.root,smooth(64,123,t)*.98)*(E===0?1-prog:1)
  s.gate=smooth(91,107,t)*(E===0||E===5?1.-prog:E===1?1.-.84*prog:1)
  s.collapse=E===2?prog:gate(107,116,122,128,t)*.4
  s.blackout=gate(8,22,132,155,t);s.ghost=gate(24,37,82,89,t);s.fog=.28*gate(23,32,53,61,t)
  s.light=-1.31+.19*sin(t*.27)-.78*gate(36,44,57,71,t)+2.41*smooth(88,108,t)-2.61*smooth(139,155,t)
  s.L.set(1.856*sin(s.light),.23,1.856*cos(s.light))
  s.pinSite=0;s.pinB=sites[0].b;s.sampleArc=sites[0].a;s.probe={push:gate(32,35,52,66,t)*.46,reach:.28+.69*smooth(19,36,t)-(a===0?.73*smooth(this.moments[1],this.moments[1]+5,t):0)}
  s.probe.reach=clamp(s.probe.reach)
  s.shake=bell(t,35.6,.42)*sin(t*18)+.72*bell(t,75,.58)*sin(t*21)
 }
 camera(s,w,reduced){
  const t=this.t,aim=w.probe.wrist,spot=V(0,-1.27,2.208),bay=V(.006,-.07,5.16),body=V(0,0,0)
  const eye=V(.07,.03,2.85),side=V(.075,.12,1.53),center=V(0,.035,2.26)
  let lastAim=bay,endPos=center,angle=44
  switch(this.end){
    case 0:lastAim=body;endPos=eye;angle=32;break
    case 1:lastAim=V(.025,-.937,2.211);endPos=V(.195,-.26,1.082);angle=42;break
    case 3:lastAim=V(.03,-.07,4.85);endPos=V(-.06,0,2.17);angle=43;break
    case 4:lastAim=V(.044,-.454,2.208);endPos=V(.223,-.113,1.131);angle=51;break
    case 5:lastAim=w.eyes.hero.p;endPos=V(.47,.13,1.41);angle=14;break
  }
  const list=[[0,eye,body,36],[9,V(-.1,.2,2.28),V(.02,.69,.43),29],[17,eye,body,36],[28,eye,body,36],[36,side,aim,27],
   [45,V(-.055,.297,1.416),aim,16],[53,V(-.011,.354,1.31),aim,10.8],[62,V(.12,.17,1.88),aim,24],[70,eye,body,36],[76,V(.455,.027,1.83),V(.18,-1.462,2.156),43],
   [83,V(.06,-.16,1.149),spot,38],[92,V(.01,-.31,1.15),V(0,-1.226,2.208),34],[100,center,bay,46],[108,center,bay,46],[114,V(.14,.06,2.64),V(-.03,.38,5.154),29],
   [122,V(.14,.067,2.69),V(-.03,.47,5.154),23],[129,V(-.13,.021,2.37),V(.496,.04,5.08),31],
   [135,center,bay,46],[142,center,this.end===0||this.end===5?V(-2.89,.05,1.73):bay,44],
   [153,endPos,lastAim,angle],[164,endPos,lastAim,angle]]
  let k=list.findLastIndex(p=>t>=p[0]),a=list[k],b=list[k+1]||a,q=a===b?0:smooth(a[0],b[0],t)
  let p=a[1].clone().lerp(b[1],q),target=a[2].clone().lerp(b[2],q),fov=mix(a[3],b[3],q)
  if(reduced){
   // Fixed setups instead of the carriage moves. Keep every reveal,
   // including the incident-specific ending, in the accessible version.
   if(t<31||t>=63&&t<75){p=eye;target=body;fov=40}
   else if(t<63){p=V(.043,.21,1.66);target=aim;fov=27}
   else if(t<96){p=V(.07,-.22,1.13);target=spot;fov=46}
   else if(t<149){p=center;target=bay;fov=47}
   else{p=endPos;target=lastAim;fov=angle+3}
  }
  return {eye:p,aim:target,fov,focus:p.distanceTo(target),aperture:1.18}
 }
}
// A siphon grows out of the original (still present) drain. The rail and
// under-deck capillaries share its beat, even when the operator looks away.
export class Roots{
 constructor(w){
  this.g=group(w.scene);const g=this.g
  this.ribs=new Braid(g,36,48,.012,lining(w.u,true,.56))
  this.stem=new Siphon(g,w.u)
  this.lenses=eyeBatch(g,w.u,7,42,1)
  this.pods=new Pool(g,new T.SphereGeometry(1,23,17),dermis(w.u),156)
  this.web=new Braid(g,52,23,.0026,lining(w.u,true,.75))
  this.M=new T.Matrix4()
 }
 update(s){
  const {ribs,pods,M}=this,amount=s.root||0
  if(!(this.g.visible=amount>.003))return
  let t=s.life,age=s.incident,mature=smooth(134,155,age),bud=s.ending===4?mature:0,closed=s.ending===0||s.ending===5?mature:0
  const Z=V(0,0,1),Y=V(0,1,0),X=V(1,0,0)
  let height=amount*(.276+.054*sin(t*1.3)+.61*bud+.31*(s.ending===1?mature:0))
  const top=this.stem.update(s,height,bud)
  ribs.update((p,k,f)=>{
   let th=TAU*k/36+.18*sin(k*41.)+.19*sin(6*f+3*k)
   let len=amount*(.82+1.72*(.5+.5*cos(k*1.2)))
   let r=.183+f*len
   p.set(r*cos(th),-1.494+.014*sin(f*28.+k)+.014*s.beats[k%3],2.208+r*sin(th))
   if(k%6===1){
    const x=k<18?1.258:-1.258
    p.lerp(V(x+.067*sin(18.*f),-1.48+1.16*smooth(.3,.98,f)*amount,2.973+.062*cos(18*f)),smooth(0,.56,f)*amount)
   }
  },(k,f)=>amount*(1.33-f*1.28)*(.75+.35*sin(f*38+k+t)))
  this.web.update((p,i,f)=>{
    const side=i%2?1:-1
    p.set(1.258*side+.068*cos(i*6.1+f*23.),-1.507+amount*f*(.39+.772*(.5+.5*sin(i*63.))),2.977+.076*sin(f*22+i))
    p.x+=side*.138*sin(f*PI)*sin(i*9.+f)
  },(i,f)=>amount*(1.04-.92*f))
  for(let k=0;k<7;k++){
   let a=k*TAU/6
   const far=k>0&&s.ending===3
   let q=far?V(.64*cos(a),-.11+.73*sin(a),4.914):top.clone()
   if(!far&&k>0)this.stem.point(q,a,.71+.049*sin(5*k))
   if(!k){q.y+=.013;q.z-=.013}
   const sz=(k?far?.149*mature:.026+.009*sin(3*k):.137)*amount
   const axis=far?V(0,0,-1):k?V(cos(a),.63,sin(a)).normalize():V(0,.77,-.64).normalize()
   const side=V().crossVectors(Y,axis).normalize(),vertical=V().crossVectors(axis,side)
   M.makeBasis(side,vertical,axis).scale(V(sz,sz,sz)).setPosition(q)
   this.lenses.put(k,M,(1-closed)*(.85+.15*sin(t*1.621+k)),.24,1,.61)
  }
  this.lenses.done()
  for(let i=0;i<127;i++){
    let a=i*2.4,q=V()
    this.stem.point(q,a,.56+.258*(.5+.5*cos(i*56.)))
    let size=amount*(.005+.012*(.5+.5*sin(i*53+t*.63)))
    pods.add(q,X,Y,Z,size*1.2,size*.83,size*.97,i%7?0x76422f:0xc99661)
  }
  pods.flush()
 }
}
