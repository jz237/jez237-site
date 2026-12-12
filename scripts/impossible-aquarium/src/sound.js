// Unless the user has started sound this module allocates no Web Audio nodes.
// Music and the two physical spaces have independent buses, tails and levels.
import {rng,clamp,mix,smooth,gate,TAU} from './base.js';

const frequency=midi=>440*2**((midi-69)/12);
// The intervals D - A - E - F# appear in different registers at each return.
// Changing bass notes turn the common tones into ninths and elevenths.
const harmony=[
 [0,38,57,64],[12.65,38,45,52,57,66],[26,35,47,54,61,66],[42,31,50,57,64],
 [55,33,45,52,59,62],[69,38,45,54,57,64],[80,35,47,57,62],[92,30,45,52,57],
 [101,28,47,54,59,62],[113,31,50,57,66],[126,33,52,57,59,64],
 [140,38,50,57,64,69],[154,33,52,59,61],[165,35,50,54,64],[180,31,47,57,62],
 [194,28,43,54,59],[210,35,50,57,61],[225,38,57,64,66],[239,40,55,62,66],
 [254,37,52,57,64],[268,35,50,61,66],[282,31,50,57,64],[296,33,47,57,64],
 [307,33,52,59,62],[314,35,50,57,64],[322,38,45,54,66],[330,28,47,54,62],
 [338,31,50,59,64],[346,33,45,52,57,64],[354,38,45,54,64,69],[366,35,50,57,66],
 [380,31,43,50,57,64],[393,30,45,52,61],[405,28,42,50,59],[422,28,50,54],
 [437,33,52,57,64],[451,35,47,54,61],[464,31,50,54,64],[476,28,47,55,62],
 [488,33,52,57,59,66],[498,35,54,57,64,73],[508,38,45,52,57,66],[515,38,54,61,64,69],
 [542,31,50,57,64],[551,33,45,52,59,66],[562,35,50,54,61,66],[574,38,50,57,64],
 [586,31,50,57,66],[595,38,45,52,57,64],[612]
];
function score(){
 let list=[],rnd=rng(47890);
 for(let i=0;i<harmony.length-1;i++){
   const [start,...notes]=harmony[i],dur=harmony[i+1][0]-start;
   for(let j=0;j<notes.length;j++){
     let len=start===515?9.4:dur+4.8+rnd(-.4,1.96);
     list.push({at:start+j*.327+rnd(0,.29),m:notes[j],amp:(j===0?.108:.049)*rnd(.68,.97),dur:len,pan:j===0?0:rnd(-.65,.65),kind:'bow'});
   }
 }
 function phrase(t,notes,gaps,level){
   for(let i=0;i<notes.length;i++){
     const m=notes[i];
     list.push({at:t,m,amp:level*rnd(.78,1.12),dur:rnd(5.3,9.6),pan:rnd(-.61,.61),kind:'key'});
     t+=gaps[i%gaps.length];
   }
 }
 phrase(2.82,[62,69,76,78],[3.36,4.13,3.34],.086);
 phrase(20,[81,76,74],[1.976,3.2],.059);
 phrase(33,[54,61,66],[2.9,4.9],.062);
 phrase(58,[57,64,71,74],[1.97,2.65,3.7],.071);
 phrase(72,[74,69,64,66],[2.9,3.13,4.42],.064);
 phrase(88.46,[85,81],[3.4],.042);
 phrase(105,[52,59,66,62],[2.16,1.6,2.87],.076);
 phrase(119,[69,76,86,81,76],[2.3,2.7,4.4,3.31],.061);
 phrase(148,[54,64,69,66],[2.9,1.4,4.35],.053);
 phrase(164.7,[59,66,73],[1.94,3.96],.056);
 phrase(181.3,[71,69,74],[2.9,6.4],.048);
 phrase(200,[54,59,62,66],[3.42,1.73,6.1],.058);
 phrase(220,[73,76,78],[1.94,3.3],.066);
 phrase(235,[81,78,74,83],[2.37,4.23,2.73],.047);
 phrase(253,[76,69,64,73,78],[1.13,1.67,5.2],.049);
 phrase(280,[74,71,69,66,64],[3.94,2.1,1.9],.066);
 for(let i=0;i<97;i++){
   const at=306+.5*i,k=smooth(306,332,at)*smooth(355,348,at);
   if(k<.54&&i%3===1||i%12===11)continue;
   const [,bass,...scale]=harmony.filter(h=>h[0]<=at).at(-1);
   const down=i%4===0;
   let m=down?bass+12:scale[[0,2,1,0,1,2,2,0,1,0,2,1][i%12]%scale.length]+(i%7===2?12:0);
   list.push({at:at+rnd(-.014,.014),m,amp:(.021+.053*k)*(down?1:.62),dur:1.6,pan:Math.sin(i*.78)*.6,kind:'pulse'});
 }
 phrase(332,[66,69,76,74,78,81,85,88],[1.5,2.5,2,2],.061);
 phrase(354,[86,81,76,78],[1.9,3.97,4.18],.067);
 phrase(381,[67,62,59],[4.76,4.2],.044);
 phrase(407,[64,59],[6.16],.031);
 phrase(439,[81,76],[4.72],.039);
 phrase(454,[73,78,76],[2.17,6.17],.051);
 phrase(470,[55,62,69,71,78],[2.43,1.97,3.22],.058);
 phrase(485,[71,69,76,81],[1.64,3.22],.051);
 phrase(498,[66,73,76,78,81,85,88],[1.4,1.5,2.24],.058);
 phrase(513,[86,81,78,76],[2.14,1.87],.06);
 phrase(548,[50,57,64,66],[1.67,3.08,2.13],.087);
 phrase(565,[73,69,66,62],[4.27,1.8,2.47],.057);
 phrase(584.73,[86,81,76,74],[2.49,2.2,3.11],.044);
 phrase(595.61,[62,69,64],[1.38,2.79],.055);
 return list.sort((a,b)=>a.at-b.at);
}

const textures=new Map();
// Prepare the noise and decay samples before the first click. Audio nodes and
// the output context are still constructed only after a user gesture.
function noiseFrames(rate,length,channels){
 const key=[rate,length,channels].join('/');
 if(textures.has(key))return textures.get(key);
 const n=Math.ceil(rate*length),R=rng(Math.round(length*10101));
 const data=[];
 for(let c=0;c<channels;c++){
   const out=new Float32Array(n);
   if(channels===1)for(let i=0;i<n;i++)out[i]=R(-1,1);
   else {
     let decay=1.,slope=Math.exp(-6.1/n);
     for(let i=0;i<n;i++){
       let t=i/rate;
       out[i]=R(-1,1)*decay*smooth(.014,.066,t)*(.78+.22*Math.sin(47*t+c));
       decay*=slope;
     }
   }
   data.push(out);
 }
 textures.set(key,data);return data;
}
export function acousticSpace(ctx,destination=ctx.destination,seed=237){
 const R=rng(seed),entries=score();
 const gain=(v,out)=>{const a=ctx.createGain();a.gain.value=v;if(out)a.connect(out);return a};
 const route=(node,out)=>{node.connect(out);return node};
 const filter=(type,f,q,out)=>{
   let a=ctx.createBiquadFilter();a.type=type;a.frequency.value=f;a.Q.value=q;return route(a,out);
 };
 const slew=(p,x,r=.196,t=ctx.currentTime)=>p.setTargetAtTime(x,t,r);
 function pan(x,out){let a=ctx.createStereoPanner();a.pan.value=x;return route(a,out)}
 const master=gain(.00001,destination);
 const comp=ctx.createDynamicsCompressor();comp.threshold.value=-10;comp.ratio.value=5;comp.knee.value=8;comp.attack.value=.012;comp.release.value=.25;
 route(comp,master);
 const safe=filter('highpass',24,.5,comp);
 const water=gain(.8,safe),music=gain(.73,safe),air=gain(.62,water),wet=gain(.0,water);
 const sr=ctx.sampleRate;
 function buffer(len,channels){
   const data=noiseFrames(sr,len,channels),b=ctx.createBuffer(channels,data[0].length,sr);
   for(let c=0;c<channels;c++)b.copyToChannel(data[c],c);
   return b;
 }
 function hall(L,wetness,out){
   const conv=ctx.createConvolver();
   conv.buffer=buffer(L,2);
   route(conv,filter('lowpass',3650,.44,gain(wetness,out)));
   return conv;
 }
 const stone=hall(5.42,.66,air);
 const distant=hall(4.71,.61,music);
 let musical,prioritise,activeNotes=new Set();
 const tones=[1, .398,.175,.056,.039,.042,.021,.013,.007,.003];
 const analogue=ctx.createPeriodicWave(new Float32Array(tones.length+1),new Float32Array([0,...tones]));
 const felt=ctx.createPeriodicWave(new Float32Array(6),new Float32Array([0,1,.246,.039,.082,.018]));
 const waves=buffer(6,1);
 function voice(note,at,trim=0){
   const {amp,m,pan:x,dur,kind}=note;
   const bow=kind==='bow',key=kind==='key';
   let len=dur-trim;if(len<.3)return;
   const p=pan(x,musical);
   const env=gain(.00001,p);
   const f=frequency(m),a=env.gain;
   const lpf=filter('lowpass',bow?1.94*f+124:4.4*f,.38,env);
   if(bow)lpf.frequency.exponentialRampToValueAtTime(3.51*f+332,at+len*.54);
   const attack=Math.min(len*.46,bow?(trim>0?1.24:3.75):key?.057:.042);
   a.setValueAtTime(.00001,at);
   a.linearRampToValueAtTime(amp,at+attack);
   if(bow){a.linearRampToValueAtTime(.81*amp,at+.69*len);a.linearRampToValueAtTime(.00001,at+len)}
   else{a.exponentialRampToValueAtTime(amp*.11,at+len*.32);a.exponentialRampToValueAtTime(.00001,at+len)}
   function tone(ratio,level,cents,wave){
     let node=ctx.createOscillator();if(wave)node.setPeriodicWave(wave);
     node.frequency.value=f*ratio;
     node.detune.setValueAtTime(cents,at);
     node.detune.linearRampToValueAtTime(cents+R(-3.,3.),at+len*.68);
     node.detune.linearRampToValueAtTime(cents+.49,at+len);
     route(node,gain(level,lpf));
     activeNotes.add(node);node.onended=()=>activeNotes.delete(node);
     node.start(at);node.stop(at+len+.05);
   }
   if(bow){tone(1,.63,-3.14,analogue);tone(1,.49,3.95,analogue);tone(2,.148,3.9)}
   else{
     tone(1,.86,-.6,felt);tone(2.002,.135,2.5);
     if(key){tone(3.011,.093,1);tone(5.037,.05,-2)}
   }
 }
 function bed(out,f,band,q,level,pan0){
   const node=ctx.createBufferSource();node.buffer=waves;node.loop=true;
   node.playbackRate.value=R(.64,1.26);
   const amp=gain(level,pan(pan0,out));
   let lp=filter('bandpass',f,q,amp);
   node.connect(lp);node.start(0,R(0,5));
   let lfo=ctx.createOscillator();lfo.frequency.value=band;
   lfo.connect(gain(f*.41,lp.frequency));lfo.start();
   return amp;
 }
 // Different speeds and slowly changing resonances decorrelate the air layers.
 bed(air,129,.069,1.27,.79,-.54);bed(air,210,.034,1.61,.49,.42);
 bed(air,710,.0311,2.13,.105,.75);bed(air,1300,.0913,2.93,.057,-.69);
 bed(wet,68,.114,.83,1.89,.16);bed(wet,97,.081,1.12,1.33,-.46);
 bed(wet,342,.156,1.79,.257,.54);bed(wet,2231,.083,2.31,.017,-.19);
 const edge=bed(water,917,.327,.74,0,0);
 function spray(at,L,f,q,level,x,out,attack=.014){
   let env=gain(.000001,pan(x,out));
   let node=ctx.createBufferSource();node.buffer=waves;
   let a=env.gain;
   a.setValueAtTime(.000001,at);a.linearRampToValueAtTime(level,at+attack);
   a.exponentialRampToValueAtTime(.000001,at+L);
   let f0=filter('bandpass',f,q,env);
   f0.frequency.exponentialRampToValueAtTime(f*R(.35,1.41),at+L);
   node.connect(f0);node.start(at,R(.1,3));node.stop(at+L);
 }
 let prev=-100,cursor=0,freeAt=0,freeIdx=0,freeLast=0,free=false;
 let snapAt=0,surfaceAt=0,lastTouch=-1,prevAt=0,params={},levelState='';
 function rejoin(t,now,mode){
   if(musical){
     const obsolete=musical;const a=obsolete.gain;
     a.cancelScheduledValues(now);a.setTargetAtTime(0,now,.312);
     let silent=ctx.createOscillator();silent.connect(gain(0,safe));silent.start(now);silent.stop(now+2.6);
     silent.onended=()=>obsolete.disconnect();
   }
   musical=gain(.001,music);musical.connect(distant);slew(musical.gain,1,.31,now);
   cursor=0;
   while(cursor<entries.length&&entries[cursor].at<t-.08){
     const n=entries[cursor++];
     if(!mode&&n.kind==='bow'&&n.at+n.dur-t>2.1)voice(n,now+.02,t-n.at);
   }
   if(mode){freeAt=now+.06;freeIdx=harmony.findLastIndex(row=>row[0]<=Math.min(t,599))}
   free=mode;
 }
 function tick(t,dist,state,mode=false,now=ctx.currentTime,force=false){
   const {muted,ambience,score}=state;
   const inside=1-smooth(5.82,6.21,dist);
   const turn=gate(t,305,330,353,366);
   const projected=Math.max(.02,1.-smooth(.07,.94,Math.abs(dist-6)));
   let hash=String(muted)+'/'+ambience+'/'+score;
   if(hash!==levelState){
     slew(master.gain,muted?0:.84,.081,now);
     slew(water.gain,ambience,.081,now);
     levelState=hash;
   }
   const hush=mode?1:1-gate(t,517,523,541,545);
   slew(music.gain,score*hush*(mode?.62:1),.23,now);
   slew(edge.gain,.273*projected,.092,now);
   slew(air.gain,.92*Math.sqrt(1.-inside),.109,now);
   slew(wet.gain,(.82+.21*turn)*Math.sqrt(inside),.17,now);
   if(now>snapAt){
     const x=R(-.98,.98),n=Math.floor(R(1,5));
     for(let j=0;j<n;j++)spray(now+j*R(.023,.071),R(.023,.12),R(1480,7060),R(.64,1.63),R(.026,.194)*(j?.41:1),x,wet,.0008);
     snapAt=now+R(.21,1.66)*(1.-smooth(385,416,t)*.39);
   }
   if(now>surfaceAt){
     spray(now,R(.68,2.81),R(810,2330),2.7,R(.06,.19),R(-1,1),stone,.26);
     surfaceAt=now+R(1.9,7.65);
   }
   if(force||mode!==free||Math.abs(t-prev)>.61)rejoin(t,now,mode);
   if(!mode){
     while(cursor<entries.length&&entries[cursor].at<=t+.205){
       const n=entries[cursor++];
       voice(n,now+Math.max(.009,n.at-t));
     }
     for(const at of [4.1,14.38,19.43,99.48,348.44,549,584.56]){
       if(prev<=at&&t>at&&t-prev<.4)gesture(at===584.56?.28:.8,.24,now,true);
     }
   }else if(now>=freeAt){
     // No transport loop while observing. Draw a fresh, related voicing.
     let row=harmony[freeIdx];
     const L=R(16,25);
     for(let i=1;i<row.length;i++)voice({m:row[i],amp:i===1?.09:.05,pan:R(-.67,.67),kind:'bow',dur:L+4},now+.31*i);
     if(R()>.38)voice({m:row[3]+12,amp:.063,pan:R(-.7,.7),kind:'key',dur:7},now+R(3,11));
     freeAt=now+L;freeIdx=(freeIdx+(R()>.52?1:3))%(harmony.length-1);
   }
   prev=t;prevAt=now;
 }
 function gesture(force,x,now=ctx.currentTime,auto=false){
   if(now-lastTouch<.13)return;lastTouch=now;
   spray(now,.74+force,413+force*374,1.38,.15+force*.29,x,air,.032);
   spray(now,1.1+force,1690,1.82,.14+force*.21,x,stone,.047);
   spray(now,1.+force*.7,123,1.36,.47+.73*force,x,wet,.118);
 }
 return {tick,gesture,master,activeNotes,air,wet,music,water};
}

export function soundtrack(){
 for(const dur of [5.42,4.71,6])noiseFrames(48000,dur,dur===6?1:2);
 let ctx,space,waiting=false,update=0;
 let levels={ambience:.79,score:.73,muted:false};
 async function start(){
   if(levels.muted||waiting)return;
   waiting=true;
   try{
     if(!ctx)ctx=new AudioContext({latencyHint:'interactive',sampleRate:48000});
     if(ctx.state!=='running')await ctx.resume();
     if(!space)space=acousticSpace(ctx);
   }catch(err){console.warn('Audio unavailable',err);levels.muted=true}
   finally{waiting=false}
 }
 function hold(h){if(ctx){if(h)ctx.suspend();else if(!levels.muted)ctx.resume()}}
 return {levels,start,hold,step(t,dist,mode,force=false){
   if(!space)return;
   if(force||ctx.currentTime>=update){space.tick(t,dist,levels,mode,ctx.currentTime,force);update=ctx.currentTime+.025}
 },gesture(power,x){space?.gesture(power,x)},get context(){return ctx},get space(){return space}};
}
