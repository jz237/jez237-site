// Interest, habituation and exertion are continuous, even between patrol phrases.
// Memory is private to this visit. Never request a microphone or camera.
import {MathUtils as M} from 'three';
import {V, sin, cos} from './forge.js?v=4';
const {clamp, smoothstep:s}=M;
export function senses(){
 let boarding=8.2,lastBreach=-1;
 let stress=0,interest=0,energy=1,attention=0,next=9,nap=68,last=-20,rest=0;
 let heat=.36,shaft=0,lastDist=12,awake=0,react=0;
 const target=V(),face=V();
 function provoke(amt,t){
  if(t-last>.28){stress=Math.min(1,stress+amt);last=t;interest=1;}
 }
 function update(dt,d,camera,hound,look,interactive,watch,inspect){
  const a=d.state,t=a.t;
  const auto=watch&&d.automatic;
  hound.head.g.getWorldPosition(face);
  target.copy(camera.position).sub(face);
  const dist=target.length(),near=1-s(dist,1.3,5.6);
  if(t>0&&interactive&&dist<4.1&&lastDist>=4.1)provoke(.24,t);
  lastDist=dist;
  stress=Math.max(0,stress-dt*.013);
  interest=Math.max(0,interest-dt*.13);
  const free=['watch','prowl','run','scent','stare'].includes(a.name);
  if(interactive&&a.name==="sleep"&&(dist<4.1||interest>.45||inspect)&&a.age>1.6&&a.age<11.5){
   d.wake();awake=t+3.5;stress=Math.min(1,stress+.29);
  }
  if(a.name==='breach'&&a.serial!==lastBreach){
   lastBreach=a.serial;boarding=t+79+Math.random()*24;next=t+32;
  }
  if(auto&&free&&!d.queued&&a.age>.65){
   if(t>boarding)d.request('breach');
   else if(stress>.57&&t>react){d.request('feint');react=t+7;stress*=.72;}
   else if(interest>.73&&a.name!=='stare'&&t>react){d.request('stare');react=t+4;interest=.6;}
   else if(t>nap&&energy<.42&&!inspect&&dist>4.1){d.request('sleep');nap=t+66+Math.random()*21;}
   else if(t>next&&a.name!=='stare'){
    next=t+12+Math.random()*9;
    const options=rest++%3===0?['stare','purge']:['stretch','shake','unjam','purge'];
    d.request(options[Math.floor(Math.random()*options.length)]);
   }
  }
  const doze=a.doze;
  energy=clamp(energy+dt*(doze*.14-.005-.017*a.speed-.028*a.cry+.024*a.service),0,1);
  heat+=dt*((.24+.47*a.speed+.43*a.cry+.3*a.rear+.26*stress)*(1-doze)-heat)*(.33+.85*a.vent);
  a.heat=clamp(heat,0,1);a.stress=stress;
  a.power=1-doze;
  shaft+=dt*(1-doze)*(1-.99*a.jam);
  a.shaft=shaft+.046*a.jam*sin(34*t);
  const alert=a.name==='stare'||t<awake;
  let amt=interactive&&!a.step&&!a.bite&&!a.rear&&!a.grip&&!a.cry&&!a.service&&!doze&&a.name!=='breach'?
    Math.max(near,interest,alert?1:a.name==='watch'?.45:.16):0;
  if(!interactive)amt=0;
  attention+=(amt-attention)*(1-Math.exp(-dt*(amt>attention?3:6)));
  const x=target.x*cos(a.yaw)-target.z*sin(a.yaw),z=target.z*cos(a.yaw)+target.x*sin(a.yaw);
  const angle=Math.atan2(z,-x);
  const gaze=attention*(1-s(Math.abs(angle),1.85,2.84))*(1-a.bite);
  a.scan=M.lerp(a.scan,clamp(angle,-1.23,1.23)-look.x*.63,gaze);
  a.pitch=M.lerp(0,clamp(-Math.atan2(target.y,Math.hypot(x,z))-.32-look.y*.28,-.74,.59),gaze);
  a.pitch+=a.parry;
  a.eyes=clamp(angle-a.scan,-.8,.8)*Math.max(gaze,interactive?.28:0);
  a.mood=doze>.65?'Dormant':stress>.5||a.lunge>.1?'Aggressive':energy<.47?'Exhausted':
   alert||stress>.19?'Suspicious':a.speed>.64||a.low>.53?'Hunting':'Curious';
 }
 return {update,provoke};
}
