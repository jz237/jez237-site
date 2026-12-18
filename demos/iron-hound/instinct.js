// The behavior director runs on simulation time. Commands are queued until the
// feet are down and any carried object is clear of the jaws.
import {encounter,sample} from './encounter.js?v=6';
import {guard} from './guard.js?v=6';
import {MathUtils as M} from 'three';
const {sin,cos,PI}=Math;
const span=(t,a,b)=>M.smootherstep(t,a,b);
const pulse=(t,a,b,c,d)=>span(t,a,b)*(1-span(t,c,d));
const lengths={sleep:13,stare:4,stretch:5,unjam:4,shake:3.2,purge:4,watch:4.7,run:3.8,prowl:4.9,turn:4.05,rise:5.45,grab:7.85,feint:3.5,scent:4.25,call:4.55};
const phrases=[
 ['prowl','watch','feint','rise','turn','run','grab','scent','turn','call'],
 ['watch','feint','prowl','grab','turn','rise','run','scent','turn','call'],
 ['scent','call','turn','prowl','feint','rise','turn','grab','run','watch']
];
export function instinct(){
 let automatic=true,manual=.4,next='',sequence=0,index=0,flip=false,variant=0,voice=0,sign=1;
 const a={name:'prowl',age:0,t:0,dist:0,phase:.21,move:1,speed:.404,yaw:0,choice:0,serial:0};
 function begin(name){
  if(a.name==='turn')flip=!flip;
  a.name=name;a.age=0;a.serial++;sign=flip?-1:1;
  a.fight=name==='breach'?encounter():null;
  if(name==='grab'){a.choice=variant++%2;a.remaining=3.42;}
  if(name==='rise'||name==='call'||name==='feint')a.voice=voice++%4;
 }
 function advance(){
  if(next){begin(next);next='';return;}
  if(!automatic){begin('manual');return;}
  if(++index===phrases[sequence].length){sequence=(sequence+1)%phrases.length;index=0;}
  begin(phrases[sequence][index]);
 }
 function request(name){
  if(['prowl','run','manual','watch','scent','stare'].includes(a.name))begin(name);
  else {next=name;if(a.name==='sleep')wake();}
 }
 function wake(){
  // Mirror the curl envelope instead of snapping a half-asleep pose upright.
  if(a.age<11.5)a.age=13-1.5*Math.min(1,a.age/2.5);
 }
 function drive(speed){
  automatic=speed<0;manual=Math.max(0,speed);next='';
  if(automatic){sequence=0;index=0;}
  request(automatic?'prowl':'manual');
 }
 function tick(dt){
  a.age+=dt;a.t+=dt;
  if(a.age>=(a.fight?.duration??lengths[a.name]??Infinity))advance();
  if(a.fight)sample(a.fight,a.age);
  const u=a.age,n=a.name,s=a.t;
  const approach=pulse(u,0,.42,1.43,2.06);
  const rate=n==='manual'?manual:n==='run'?1.34:n==='prowl'?.403:0;
  a.speed+=(rate-a.speed)*(1-Math.exp(-dt*5.6));
  a.move+=(Number(rate>0)-a.move)*(1-Math.exp(-dt*5.2));
  if(a.fight?.name==='press'&&a.fight.u>6.64&&a.fight.u<8.51)a.phase+=dt*1.17;
  if(n==='grab'){
   // The cargo is stationary. Advance the deck by the exact distance left
   // under the approach curve, then plant the feet before the bite.
   const f=Math.min(1,u/2.03);
   const left=3.42*(1-(f-sin(f*2*PI)/(2*PI)));
   const travel=a.remaining-left;
   a.remaining=left;
   a.speed=.834*(1-cos(f*2*PI));a.move=approach;
   a.phase+=travel/2.02;a.dist+=travel*sign;
  }else{
   a.phase+=a.speed*dt;a.dist+=a.speed*2.02*dt*sign;
  }
  const turn=n==='turn'?span(u,.29,3.79):0;
  a.yaw=(flip?1-turn:turn)*PI;
  a.step=n==='turn'?pulse(u,.14,.83,3.28,3.99):0;
  a.pivot=turn*4;
  a.rear=n==='rise'?pulse(u,.66,1.91,3.51,4.37):0;
  a.fold=n==='rise'?pulse(u,.55,1.69,3.38,4.33):0;
  a.slam=n==='rise'?pulse(u,4.19,4.49,4.52,5.29):0;
  a.bite=n==='grab'?pulse(u,1.31,2.54,2.98,4.12):0;
  a.grip=n==='grab'?pulse(u,2.59,2.88,5.24,5.39):0;
  a.chase=n==='grab'?pulse(u,4.76,6.12,6.61,7.84):0;
  a.hurl=n==='grab'?pulse(u,4.93,5.56,5.71,6.84):0;
  a.shake=n==='grab'?pulse(u,3.48,4.15,4.66,5.12)*sin((u-4.06)*13):0;
  a.lunge=n==='feint'?pulse(u,.86,1.17,1.75,2.61):0;
  a.close=n==='feint'?pulse(u,.62,1.25,1.86,3.35):0;
  a.low=n==='rise'?pulse(u,0,.48,.54,1.32):n==='scent'?pulse(u,.41,1.55,2.79,4.18):n==='feint'?pulse(u,0,.67,.82,1.4):0;
  a.search=n==='watch'?pulse(u,.07,.7,1.65,2.43)-.79*pulse(u,2,2.78,3.38,4.61):
    n==='scent'?.56*sin(u*3.8)*a.low:n==='turn'?.83*pulse(u,0,.55,1.76,3.37):n==='feint'?a.lunge*.94:0;
  a.scan=sign*a.search+sin(s*.76)*.132+.089*sin(s*2.97)+.06*cos(s*1.81);
  a.callTime=n==='rise'?u-1.28:n==='call'?u-.51:n==='feint'?u-.79:-1;
  const q=a.callTime;
  const length=n==='feint'?1.59:n==='rise'?2.65:3.52;
  a.cry=pulse(q,0,n==='feint'?.195:.44,length-.77,length);
  if(a.voice===1)a.cry*=.34+.66*(.5+.5*cos(q*8));
  if(a.voice===3)a.cry*=.68+.32*sin(q*4.9);
  a.crouch=.088+.29*a.low+.18*a.slam+.086*a.move+.044*sin(s*2.03)+.053*a.lunge;
  a.doze=n==='sleep'?pulse(u,0,2.5,11.5,13):0;
  a.service=['shake','unjam','stretch','purge'].includes(n)?pulse(u,0,.5,lengths[n]-.6,lengths[n]):0;
  a.roll=n==='shake'?a.service*sin(17*u):0;
  a.stretch=n==='stretch'?pulse(u,0,1.66,3.17,5):0;
  a.jam=n==='unjam'?a.service:0;
  a.vent=n==='purge'?a.service:n==='unjam'?pulse(u,2.06,2.56,3.21,4):0;
  a.breach=a.parry=a.jolt=0;
  a.scan=M.lerp(a.scan,1.27,a.doze)+.29*a.roll+.12*a.jam*sin(26*u);
  a.crouch+=.872*a.doze+.082*a.stretch;
  a.bank=sign;
  if(n==='breach')guard(a);
  return a;
 }
 return {tick,request,drive,wake,state:a,get automatic(){return automatic;},get queued(){return next;}};
}
