// Mechanical foley, synthesized locally. Sub transients share their envelope
// with higher plate modes so impacts still have definition on small speakers.
const {sin,cos,exp,PI,tanh}=Math,twopi=2*PI;
const clamp=x=>Math.max(0,Math.min(x,1));
const gate=(t,inTime,outTime,duration)=>clamp(t/inTime)*clamp((duration-t)/outTime);
export function synth(ctx=new AudioContext()){
 const master=ctx.createGain(),mix=ctx.createGain(),limiter=ctx.createDynamicsCompressor();
 master.gain.value=0;
 limiter.threshold.value=-13;limiter.knee.value=9;limiter.ratio.value=7;
 limiter.attack.value=.003;limiter.release.value=.19;
 mix.connect(limiter).connect(master).connect(ctx.destination);
 let seed=17882;
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1);
 const sr=32000;
 function sample(d,fn,hz=sr){
  const b=ctx.createBuffer(1,Math.ceil(d*hz),hz),v=b.getChannelData(0);
  for(let i=0;i<v.length;i++)v[i]=fn(i/hz,i);
  return b;
 }
 // Reflections off the channel wall and the corrugated siding.
 const ir=ctx.createConvolver();
 ir.buffer=sample(1.91,t=>noise()*exp(-3.85*t)*(t>.059?1:.02),ctx.sampleRate);
 const wet=ctx.createGain();wet.gain.value=.32;
 mix.connect(ir).connect(wet).connect(limiter);
 const sounds=new Set();
 function play(buf,volume,pan=0,rate=1,loop=false){
  const s=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner();
  s.buffer=buf;s.loop=loop;s.playbackRate.value=rate;g.gain.value=volume;p.pan.value=pan;
  s.connect(g).connect(p).connect(mix);s.start();sounds.add(s);s.onended=()=>sounds.delete(s);
  return {s,g:g.gain};
 }
 function resonance(hz,decay){
  const k=exp(-1/(sr*decay)),a=2*k*cos(twopi*hz/sr),b=k*k;
  let x=0,y=0;
  return n=>{const z=a*x-b*y+n;y=x;x=z;return z;};
 }
 function stomp(size){
  let low=0,sm=0;
  const modes=[72,119,203,327,588,934,1735,2625].map((f,i)=>[f*(1+size*.023),.16/(1+.34*i),4.7+i*1.7]);
  return sample(1.27,t=>{
   const r=noise();low+=.023*(r-low);sm+=.17*(r-sm);
   const impact=.94*sin(twopi*((42+size)*t+2.63*(1-exp(-29*t))))*exp(-9*t);
   let ring=0;
   for(const [f,level,damp] of modes)ring+=level*sin(twopi*f*t)*exp(-damp*t);
   const grit=(sm*.68+r*.14)*exp(-49*t)+low*3.5*exp(-6.8*t);
   const loose=t-.064-.007*size;
   const slap=loose>0?(sm*.51+.13*sin(loose*twopi*713))*exp(-43*loose):0;
   return tanh(impact+ring+grit+slap)*gate(t,.002,.17,1.27);
  });
 }
 const feet=[stomp(0),stomp(1),stomp(2)];
 let water=0,wind=0;
 const surf=sample(6,t=>{water+=.081*(noise()-water);wind+=.009*(noise()-wind);
  return (.17*water+wind*1.31+noise()*.013)*(.77+.23*sin(t*twopi/3));});
 const hiss=sample(.58,t=>noise()*sin(t*5060)*gate(t,.038,.52,.58)**2);
 const splash=sample(2.1,t=>{
  const x=noise();water+=.167*(x-water);wind+=.016*(x-wind);
  return (wind*2.35+water*.54+x*.062)*gate(t,.031,1.81,2.1)*(.71+.31*sin(t*26))+
   .5*sin(twopi*(112*t-58*t*t))*gate(t,.009,.41,.42);
 });
 const chain=sample(.417,t=>(noise()*.31+.19*sin(5193*t)+.25*sin(3407*t)+.27*sin(1093*t))*exp(-15*t)*gate(t,.003,.035,.417));
 let rotor=0;
 const diesel=sample(4,t=>{
  rotor+=(noise()-rotor)*.027;
  const f=twopi*32*t+.34*sin(t*PI*2);
  return tanh(.45*sin(f)+.34*sin(2*f+.7)+.24*cos(3*f)+1.5*rotor)*(.61+.28*sin(twopi*8*t)+.1*sin(t*PI*3));
 });
 const calls=new Map();
 function throat(kind,duration){
  const key=kind+':'+duration;
  if(calls.has(key))return calls.get(key);
  // Subharmonic vocal folds, two resonant cavities and a slipping metal ring.
  const lower=resonance([261,182,384,235][kind],.009);
  const upper=resonance([662,912,758,475][kind],.006);
  let phase=0,harm=0,grit=0,drift=0;
  const sampleData=sample(duration,t=>{
   const u=t/duration,n=noise();drift+=.0025*(n-drift);grit+=.097*(n-grit);
   let f,gate2;
   if(kind===0){f=46+64*sin(PI*u**.73)+14*sin(u*6.2);gate2=.86+.14*cos(33*t);}
   if(kind===1){const beat=(u*3)%1;f=41+45*exp(-3.4*beat);gate2=.18+.82*gate(beat,.063,.69,.89);}
   if(kind===2){f=56+104*sin(PI*u**.51)+5*sin(t*41);gate2=.75+.25*sin(19*t);}
   if(kind===3){f=38+29*sin(PI*u)+19*exp(-u*8);gate2=.57+.43*(.5+.5*sin(12*t));}
   f*=1+.39*drift+.021*sin(t*29.75);
   phase+=twopi*f/sr;harm+=twopi*(f*1.517+2.14*sin(8*t))/sr;
   const rough=.4+.6*gate2,breath=grit*.78+drift*2;
   const glottis=tanh(3.8*sin(phase+breath*.19)+.98*sin(harm))*(.69+.31*sin(phase*.5))+breath;
   const roar=lower(glottis)*.00061+upper(glottis)*.00139;
   const steel=.105*sin(phase*3.84+sin(phase)*2.14+drift*6);
   const body=.29*sin(phase)+.21*sin(phase*.5)+.183*sin(harm);
   return gate(t,.105,duration*.32,duration)*gate2*tanh((body+steel+roar*.83+glottis*.188+breath*.13)*rough*1.49);
  });
  calls.set(key,sampleData);return sampleData;
 }
 // Precompute the long calls; the same voices use shorter envelopes for lunges.
 for(let i=0;i<4;i++)throat(i,3.52);
 const engine=play(diesel,.15,0,1,true);
 play(surf,.36,-.25,1,true);play(surf,.31,.65,.83,true);
 const voices=new Set();
 let event=-1,splashed=-11,snapped=-1,toss=-1,lastMode=-1,lastLift=-1;
 const grounded=[true,true,true,true];
 let enabled=false;
 return {resume:()=>ctx.resume(),volume(value){
  enabled=value;
  master.gain.setTargetAtTime(value?.73:0,ctx.currentTime,.033);
  if(!value){for(const v of voices)v.stop();voices.clear();}
 },update(a,hound,slow){
  const now=ctx.currentTime;
  const rate=slow?.55:1;
  engine.s.playbackRate.setTargetAtTime((.89+a.speed*.31+a.rear*.15+a.grip*.16)*rate,now,.071);
  engine.g.setTargetAtTime(.146+.127*a.speed+.113*a.rear+.079*a.step,now,.052);
  if(!enabled)return;
  function hit(buf,vol,pan=0,pitch=1){
   const {s}=play(buf,vol,pan,pitch*rate);voices.add(s);s.onended=()=>{sounds.delete(s);voices.delete(s);};
  }
  hound.legs.forEach(({foot,rear},i)=>{
   const h=foot.matrixWorld.elements[13];
   if(!grounded[i]&&h<.016){
    const slam=a.name==='rise'&&!rear;
    hit(feet[i%3],slam?1.17:rear?.64:.83,.18*foot.matrixWorld.elements[12],slam?.79:1+noise()*.065);
    grounded[i]=true;
   }else if(grounded[i]&&h>.085){
    hit(hiss,.088,.15*foot.matrixWorld.elements[12],.74+noise()*.06);
    grounded[i]=false;
   }
  });
  if(lastMode!==a.serial){lastMode=a.serial;if(a.name==='watch'||a.name==='turn'||a.name==='scent')hit(chain,.41,0,.68);}
  if(a.callTime>=0&&a.callTime<.37&&a.serial!==event){
   event=a.serial;
   const duration=a.name==='rise'?2.65:a.name==='feint'?1.59:3.52;
   hit(throat(a.voice,duration),.91,-a.bank*.26,slow?.31:1);
  }
  if(a.rear>.15&&lastLift!==a.serial){lastLift=a.serial;hit(hiss,.21,0,.49);hit(chain,.35,0,.39);}
  if(a.grip>.61&&snapped!==a.serial){snapped=a.serial;hit(chain,.89,-a.bank*.36,.78);hit(feet[1],.43,0,1.27);}
  if(a.hurl>.47&&toss!==a.serial){toss=a.serial;hit(hiss,.27,0,.75);hit(chain,.59,0,.92);}
  if(a.splash!==splashed){splashed=a.splash;if(a.t-a.splash<.17)hit(splash,.85,-a.bank*.46);}
 }};
}
