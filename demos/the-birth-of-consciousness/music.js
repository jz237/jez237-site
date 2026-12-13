import {room} from './resonance.js'
import {smooth,clamp} from './memory.js'
const beds=[[5,65],[65,70],[185,65],[257,60],[318,70],[392,74],[465,62],[550,48]]
export class Sound{
 constructor(){this.buffers={};this.nodes=new Map;this.tail=new Set;this.exploring=false;this.effects=new Set;this.music=.66;this.fx=.8;this.rate=1;this.solo=-1;this.prev=-.01;this.alt=false;this.muted=false;this.notes=[]}
 start(){
 if(this.ctx){this.ctx.resume();return}
 let a=this.ctx=new AudioContext(),lim=a.createDynamicsCompressor()
 lim.threshold.value=-11;lim.ratio.value=6;lim.attack.value=.006
 this.bus=a.createGain();this.score=a.createGain();this.bus.connect(lim);this.score.connect(lim);this.meter=a.createAnalyser();lim.connect(this.meter).connect(a.destination);this.meter.fftSize=512;this.room=room(a,this.score,this.bus)
 for(let n of ['gap','silk','cold','iris','gap2','silk2','cold2','iris2',...beds.map((_,i)=>'bed'+i)])fetch('sound/'+n+'.mp3').then(r=>r.arrayBuffer()).then(x=>a.decodeAudioData(x)).then(b=>this.buffers[n]=b).catch(console.warn)
 }
 clear(){for(let n of this.tail)n.src.stop();this.tail.clear();for(let src of this.effects)try{src.stop()}catch{}this.effects.clear();for(let n of this.nodes.values())try{n.src.stop()}catch{}this.nodes.clear()}
 tone(hz,vol,pan,len=.65,delay=0,bass=false){
 let a=this.ctx;if(!a||this.muted||this.notes.length>48)return
 let at=a.currentTime+delay,p=a.createStereoPanner();p.pan.value=clamp(pan,-.94,.94);p.connect(bass?this.score:this.bus)
 for(let [mult,w] of [[1,1],[2.003,.24],[3.98,.076]]){
 let osc=a.createOscillator(),g=a.createGain();osc.type=bass?'triangle':'sine';osc.frequency.value=hz*mult
 g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol*w,at+.022);g.gain.exponentialRampToValueAtTime(.0001,at+len)
 osc.connect(g).connect(p);osc.start(at);osc.stop(at+len+.01)
 this.notes.push(osc);osc.onended=()=>{let i=this.notes.indexOf(osc);if(i>=0)this.notes.splice(i,1)}
 }
 }
 effect(n,pan,vol,speed=1){
 let a=this.ctx,b=this.buffers[n+(this.alt?'2':'')];if(!a||!b)return
 let src=a.createBufferSource(),g=a.createGain(),p=a.createStereoPanner()
 src.buffer=b;vol*=this.alt?({gap:1,silk:2.3,cold:1.9,iris:1.6}[n]):({gap:7,silk:3.5,cold:1.2,iris:3.8}[n]);src.playbackRate.value=speed;p.pan.value=pan;g.gain.value=vol
 src.connect(g).connect(p).connect(this.bus);this.effects.add(src);src.onended=()=>this.effects.delete(src);src.start()
 }
 seek(t){this.duet=null;this.u=-.1;this.clear();this.prev=t-.001;for(let n of this.notes)try{n.stop()}catch{}}
 frame(t,sim,m,o,rate){
 let a=this.ctx,p=this.prev;this.prev=t
 let crossed=x=>p<x&&t>=x
 for(let x of [129,144,159,174,286,307,408,422,437,451,558,597])if(crossed(x))m.learn()
 if(!a)return
 let now=a.currentTime
 let silent=this.muted||o.hidden
 this.bus.gain.setTargetAtTime(silent?0:this.fx,now,.035)
 this.score.gain.setTargetAtTime(silent||this.solo>=0?0:this.music,now,.08)
 this.room.step(o,sim,o.pan||0)
 // On entry, let the existing recording play on and feather it into the
 // wandering chord. On return, start exactly at the held film offset.
 let retire=(n,i,fade)=>{
 this.nodes.delete(i);this.tail.add(n)
 let g=n.g.gain;g.cancelScheduledValues(now);g.setValueAtTime(g.value,now)
 g.linearRampToValueAtTime(0,now+fade);n.src.stop(now+fade+.015)
 n.src.onended=()=>this.tail.delete(n)
 if(this.tail.size>4){let first=this.tail.values().next().value;this.tail.delete(first);first.src.stop()}
 }
 let returning=this.exploring&&!o.free
 if(returning)this.fadeIn=now
 this.exploring=o.free
 for(let [i,[at,d]] of beds.entries()){
 let b=this.buffers['bed'+i],n=this.nodes.get(i),x=t-at
 if(!b)continue
 if(o.free&&!o.paused){
 if(n){n.roam??=now;n.g.gain.setTargetAtTime(.19*smooth(0,3,x)*smooth(0,6,b.duration-x-(now-n.roam)*n.rate),now,.6)
 if(now-n.roam>13||x+(now-n.roam)*n.rate>=b.duration-.08)retire(n,i,1.5)}
 continue
 }
 if(x<0||x>=d-.02||!rate||silent){if(n)retire(n,i,.08);continue}
 if(!n||rate!==n.rate||n.roam!=null){
 if(n)retire(n,i,returning?.95:.17)
 let src=a.createBufferSource(),g=a.createGain()
 src.buffer=b;src.playbackRate.value=rate;src.connect(g).connect(this.score);g.gain.value=0;src.start(0,x)
 n={src,g,rate};this.nodes.set(i,n)
 }
 n.g.gain.setTargetAtTime(.48*smooth(0,4,x)*smooth(0,5,d-x),now,now-this.fadeIn<1?.31:.08)
 }
 if(this.solo>=0||o.paused)return
 for(let [x,n,v] of [[44,'silk',.29],[51,'gap',.19],[65,'silk',.64],[101,'silk',.85],[213,'cold',.47],[237.31,'silk',.87],[357,'cold',.78],[379,'cold',.28],[515,'iris',.68],[522,'iris',.29],[582,'silk',.38]])if(crossed(x))this.effect(n,.15,v)
 for(let x of [12,32,370,597,606])if(crossed(x)){this.effect('gap',-.62,.54);this.tone(366,.073,-.58,1.7)}
 for(let x of [13.23,33.23,371.23,598.23])if(crossed(x))this.tone(549,.057,.62,1.9)
 if(m.pred&&!m.pred.played&&sim>=m.pred.reply){m.pred.played=true;this.tone(549,.07,.61,1.7)}
 let play=(i,amp=.045)=>{
 let q=m.shape[i];this.tone(220*2**(Math.round(q[1]*7+q[0]*3+(t>=395&&t<465?5:0))/12),amp*m.events[i].w,q[0]*.8,1.26)}
 for(let [x,d] of [[125,4],[129.66,4],[140,4],[155,4],[170,4],[273,13],[294,13],[399,9],[412,10],[426,11],[441,10],[550,8],[592,5],[601,5]]){
 if(t>=x&&p<=x+d)for(let i of m.accents){
 let b=m.beats[i]
 if(crossed(x+b*d)&&(x!==294||b<.45||b>.61)){
 play(i)
 if(x===412||x===441)this.tone(329.63*2**(Math.round(m.shape[i][1]*7)/12),.022,-m.shape[i][0]*.72,1.61,.28/o.speed)
 }
 }
 }
 if(t>=610){
 let u=(sim-o.invite)%9,v=this.u??-.1;if(u<v)v=-.1
 if(m.bridge<0)for(let i of m.accents)if(v<3.8*m.beats[i]&&u>=3.8*m.beats[i]&&i!==m.open)play(i)
 if(v<7&&u>=7&&m.bridge<0)play(m.open)
 if(m.bridge>=0){
 let age=sim-m.bridge,pass=age%5
 let previous=(this.duet?.bridge===m.bridge&&this.duet.phase<=pass)?this.duet.phase:-1
 for(let i of m.accents){
 let note=3.4*m.beats[i],pt=m.shape[i]
 let frequency=183*2**(Math.round(5*pt[1]+3*pt[0])/12)
 if(previous<note&&pass>=note)this.tone(frequency,.037,-.62,1.32)
 if(previous<note+.21&&pass>=note+.21)this.tone(frequency*1.5,.032,.62,1.66)
 }
 this.duet={bridge:m.bridge,phase:pass}
 if(age>=3.8&&age<4.1&&this.replyAt!==m.bridge){this.replyAt=m.bridge;this.tone(1098,.049,.84,3.9);this.effect('gap',.86,.24,1.49)}
 }
 this.u=u}
 }
}
