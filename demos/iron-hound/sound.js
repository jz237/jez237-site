import {beats as b} from './guard.js?v=5';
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
  return {s,g:g.gain,pan:p.pan};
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
 // An infrasonic ramp grows into an audible, beating growl. Keep
 // harmonics for laptop speakers and limit it through the same bus.
 const snarl=sample(3.8,t=>{
  const phase=twopi*(16*t+5.3*t*t+.043*sin(21*t));
  return tanh(sin(phase)+.53*sin(phase*2.01)+.24*cos(phase*3.02+sin(t*67))+.16*noise())*gate(t,1.13,.96,3.8);
 });
 const tick=sample(.62,t=>(.53*sin(t*twopi*1304)+.41*sin(t*twopi*2031)+.23*noise())*exp(-19*t)*gate(t,.001,.1,.62));
 const thunder=sample(4.1,t=>{wind+=.015*(noise()-wind);
  return tanh(wind*6+.18*sin(t*twopi*(49-5*t)))*gate(t,.16,3.2,4.1)*(.84+.16*sin(t*12));});
 const tread=sample(.38,t=>{water+=.29*(noise()-water);return (water+.25*sin(510*t))*gate(t,.03,.34,.38);});
 // Fiber snaps, successive metallic failures and a low sonar reply.
 const crack=sample(.74,t=>{
  const f=t% .046;
  return (.58*noise()+.35*sin(t*2391)+.41*sin(t*1394))*exp(-f*78-t*5)*gate(t,.001,.12,.74);
 });
 const shear=sample(1.14,t=>{
  const r=sin(twopi*(346*t+93*t*t)+2*sin(t*71));
  return tanh(.43*r+.27*sin(t*1785)+.19*noise()+.62*sin(t*326))*gate(t,.082,.8,1.14);
 });
 const sonar=sample(2.91,t=>(.47*sin(414*t)+.23*sin(837*t)+.17*sin(1645*t))*gate(t,.17,2.54,2.91));
 const breachVoice=throat(2,1.59),snarlBack=throat(0,1.59);
 let encounter=-1,previous=0,fracture=-1;
 const engine=play(diesel,.15,0,1,true);
 play(surf,.36,-.25,1,true);play(surf,.31,.65,.83,true);
 const voices=new Set();
 let event=-1,splashed=-11,snapped=-1,toss=-1,lastMode=-1,lastLift=-1;
 const grounded=[true,true,true,true];
 let enabled=false,capture=false,reply=Infinity,cool=0,bolt=-10,vent=-10,grr=-15,step=0,crash=-1,clack=0;
 const jaw=play(diesel,0,0,2.6,true);
 const point=(p,eye)=>{
  const e=eye.matrixWorld.elements,m=p.matrixWorld.elements;
  const x=m[12]-e[12],y=m[13]-e[13],z=m[14]-e[14],r=Math.max(.1,Math.hypot(x,y,z));
  return {pan:Math.max(-1,Math.min(1,(e[0]*x+e[1]*y+e[2]*z)/r)),gain:Math.min(1,5/r)};
 };
 return {resume:()=>ctx.resume(),volume(value){
  enabled=value;
  master.gain.setTargetAtTime(value?.73:0,ctx.currentTime,.033);
  if(!value){for(const v of voices)v.stop();voices.clear();}
 },update(a,hound,slow,eye){
  const head=point(hound.head.g,eye),motor=point(hound.focus[2],eye);
  const now=ctx.currentTime;
  const rate=slow?.55:1;
  engine.s.playbackRate.setTargetAtTime((.89+a.speed*.31+a.rear*.15+a.grip*.16)*rate,now,.071);
  engine.g.setTargetAtTime((.146+.127*a.speed+.113*a.rear+.079*a.step)*a.power*motor.gain,now,.052);
  engine.pan.setTargetAtTime(motor.pan,now,.06);
  jaw.pan.setTargetAtTime(head.pan,now,.061);
  jaw.g.setTargetAtTime(head.gain*a.power*(.035+.087*a.cry+.051*a.jam),now,.05);
  jaw.s.playbackRate.setTargetAtTime((2.61+.87*a.cry-1.4*a.jam)*rate,now,.035);
  if(!enabled)return;
  function hit(buf,vol,pan=0,pitch=1){
   const {s}=play(buf,vol,pan,pitch*rate);voices.add(s);s.onended=()=>{sounds.delete(s);voices.delete(s);};
  }
  if(a.name==='breach'){
   if(encounter!==a.serial){encounter=a.serial;previous=a.age-.081;}
   const cue=t=>previous<t&&t<=a.age&&a.age-t<.12;
   if(cue(.36))hit(sonar,.41,.48);
   if(cue(b.rise))hit(splash,.97,.39,.76);
   if(cue(3.79))hit(breachVoice,.53,.41,.74);
   if(cue(b.far)||cue(b.near)){
    hit(crack,.88,.26,a.age<5?.93:.71);hit(feet[2],.73,.29,.85);
   }
   if(cue(5.27))hit(snarlBack,.49,head.pan,1.21);
   if(cue(b.ram)||cue(b.check)||cue(b.rake)){
    hit(feet[1],.91,head.pan,a.age<7?.72:.94);hit(chain,.79,.07,.55);
   }
   if(cue(7.72))hit(hiss,.2,-.34,.49);
   if(cue(9.88))hit(shear,.46,-.21,1.09);
   if(cue(b.catch))hit(crack,.53,head.pan,1.31);
   if(cue(12.29))hit(shear,.41,.12,.78);
   if(cue(b.rip)){hit(chain,.91,0,.45);hit(crack,.81,0,.82);hit(breachVoice,.56,.42,1.16);}
   if(cue(b.drop))hit(feet[0],.57,-.29,1.42);
   if(cue(15.69))hit(snarlBack,.64,-.36,.87);
   if(cue(b.slam)){hit(feet[2],1.06,0,.64);hit(crack,.89,0,.53);hit(chain,.88,.42,.48);}
   if(cue(b.sink)){hit(splash,1.14,.44,.62);hit(thunder,.34,.47,1.52);}
   previous=a.age;
  }
  if(a.name==='grab'&&a.age>=3.88&&a.age<3.98&&a.serial!==fracture){
   fracture=a.serial;hit(a.choice?crack:shear,.66,head.pan,1.27);
  }
  if(a.hunt&&a.lunge>.08&&!capture){capture=true;hit(throat(3,1.59),.73,head.pan,1.22);}
  if(!a.hunt||!a.lunge)capture=false;
  if(a.t>=reply){hit(throat(2,3.52),.177,.83,.72);reply=Infinity;}
  if(a.t>cool&&(a.doze>.12||a.vent>.2||a.mood==='Exhausted')){
   hit(tick,.17*motor.gain,motor.pan,.61+Math.random()*.86);cool=a.t+.24+Math.random()*1.3;
  }
  if(a.jam>.12&&a.t>clack){clack=a.t+.16;hit(chain,.37*head.gain,head.pan,.62+noise()*.1);}
  if((a.name==='stare'||a.danger>.56||a.stress>.55)&&a.t-grr>8){grr=a.t;hit(snarl,.49*head.gain,head.pan);}
  if(a.vent>.15&&a.serial!==vent){vent=a.serial;hit(hiss,.24*motor.gain,motor.pan,.29);}
  if(a.t-a.bolt>.79&&a.t-a.bolt<1.1&&bolt!==a.bolt){bolt=a.bolt;hit(thunder,.42,-.39);}
  if(a.breaker.z<.32&&a.t-crash>2){crash=a.t;hit(splash,.29*a.rain,a.breaker.y*.18,.73);}
  if(a.walkSpeed>.15&&a.t>step){step=a.t+1.32/a.walkSpeed;hit(tread,.1*a.walkSpeed,0,.96+noise()*.15);}
  hound.legs.forEach(({foot,rear},i)=>{
   const h=foot.matrixWorld.elements[13],loc=point(foot,eye);
   if(!grounded[i]&&h<.016){
    const slam=a.name==='rise'&&!rear;
    hit(feet[i%3],(slam?1.17:rear?.64:.83)*loc.gain,loc.pan,slam?.79:1+noise()*.065);
    grounded[i]=true;
   }else if(grounded[i]&&h>.085){
    hit(hiss,.088*loc.gain,loc.pan,.74+noise()*.06);
    grounded[i]=false;
   }
  });
  if(lastMode!==a.serial){lastMode=a.serial;if(a.name==='watch'||a.name==='turn'||a.name==='scent')hit(chain,.41,0,.68);}
  if(a.callTime>=0&&a.callTime<.37&&a.serial!==event){
   event=a.serial;if(a.name==='call')reply=a.t+5.24;
   const duration=a.name==='rise'?2.65:a.name==='feint'?1.59:3.52;
   hit(throat(a.voice,duration),.91*head.gain,head.pan,slow?.31:1);
  }
  if(a.rear>.15&&lastLift!==a.serial){lastLift=a.serial;hit(hiss,.21,0,.49);hit(chain,.35,0,.39);}
  if(a.grip>.61&&snapped!==a.serial){snapped=a.serial;hit(chain,.89,-a.bank*.36,.78);hit(feet[1],.43,0,1.27);}
  if(a.hurl>.47&&toss!==a.serial){toss=a.serial;hit(hiss,.27,0,.75);hit(chain,.59,0,.92);}
  if(a.splash!==splashed){splashed=a.splash;if(a.t-a.splash<.17)hit(splash,.85,-a.bank*.46);}
 }};
}
