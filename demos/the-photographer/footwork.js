import {printAt,steps} from './delivery.js';
import {clamp,smooth} from './grain.js';

const {sin,cos,acos,sqrt,hypot,atan2,PI,min,max}=Math;
// The two aiming angles belong to the local parent. The rest angles here
// are measured on the photographs, so no straight-bone pose is assumed.
function hinge(head,tail,dx,dy,fold){
 const a=tail.userData.rest,b=tail.children[0].userData.rest;
 const L=hypot(a.x,a.y),l=hypot(b.x,b.y);
 const bend=fold*acos(clamp((dx*dx+dy*dy-L*L-l*l)/(2*L*l),-1,1));
 const angle=atan2(dx,-dy)-atan2(l*sin(bend),L+l*cos(bend));
 const spring=atan2(a.x,-a.y),elbow=atan2(b.x,-b.y);
 head.rotation.z=angle-spring;
 tail.rotation.z=bend+spring-elbow;
 return angle+bend-elbow
}
export function level(x){return Math.abs(x)>6.5?.15:.002}
export function shoe(n,key){
 const k=Math.min(steps-1,Math.floor(n)),u=n-k;
 // Odd contacts are made by his right foot. Plant the trailing heel
 // before the weight comes back onto it, and raise the toe at landing.
 const flight=key===(k%2?'l':'r');
 const i=flight?k+1:k;
 const start=printAt(flight?i-2:i),end=printAt(i);
 const a=level(start),b=level(end);
 const knee=sin(PI*u)**2;
 const land=i>0&&i<steps?.079:0;
 const leave=i+2>steps||i<0?0:.189;
 const pitch=flight?
  (i>1?-.189:0)+(.189*(i>1?1:0)+land)*smooth(.23,.91,u)-.217*knee:
  land*(1-smooth(0,.19,u))-leave*smooth(.49,1,u);
 const y=flight?a+(b-a)*(a<b?smooth(.006,i===27?.285:.51,u):smooth(i===3?.702:.51,.98,u))+.097*knee:a;
 const step=flight?smooth(0,1,u):0;
 const x=start+(end-start)*step;
 // Roll around the actual point of contact, rather than the ankle.
 const sole=pitch>0?-.068:.196;
 const ankle=.086,pivot=sole+.002;
 return {x:x-.002+pivot*(1-cos(pitch))-ankle*sin(pitch),
   y:y+ankle*cos(pitch)-pivot*sin(pitch),pitch,
   road:pitch<0?x+.14:x,base:level(x),lift:y-level(x),flight}
}
export function legs(p,c){
 const n=c.foot;
 const l=shoe(n,'l'),r=shoe(n,'r');
 const waiting=smooth(.095,.969,c.pause);
 if(waiting>0)for(const f of [r,l]){
  const curb=Math.max(level(f.x+.19),level(f.x-.06));
  f.y+=(curb+.086-f.y)*waiting;
  f.pitch*=1-waiting;
  f.lift*=1-waiting
 }
 const live=smooth(0,.83,n)*smooth(steps,steps-.89,n)*(1-waiting);
 const weight=sin(PI*n)*.017*live;
 // Solve from BOTH ankles. On the curbs the two feet are on different
 // levels, and it is not always the foot with the most weight that limits us.
 function limit(f){
  return f.y+.006+sqrt(max(0,.812**2-(f.x-c.x)**2))
 }
 const high=min(limit(l),limit(r));
 const dip=.006+.004*cos(n*PI*2)*live;
 const belt=high-dip;
 p.hip.position.set(0,belt,weight);
 for(const key of ['r','l']){
  const f=key==='r'?r:l,thigh=p[key+'thigh'],shin=p[key+'shin'],heel=p[key+'heel'];
  const q=hinge(thigh,shin,f.x-c.x,f.y-belt+.006,-1);
  heel.rotation.z=f.pitch-q
 }
 return {l,r,belt,live}
}
export function stand(p,sway){
 p.hip.position.set(0,1.004,sway);
 for(const key of ['r','l']){
  const thigh=p[key+'thigh'],shin=p[key+'shin'],heel=p[key+'heel'];
  const q=hinge(thigh,shin,key==='r'?.052:-.052,-.765,-1);
  heel.rotation.z=-q
 }
}
export function reach(p,key,X,Y,bend,tilt,slack,spread){
 // Keep the hand aligned to a shared target even when its owner leans
 // in or nods. Only the empty arm is allowed to swing away from the body.
 const arm=p[key+'arm'],fore=p[key+'fore'],hand=p[key+'hand'];
 const shoulder=arm.userData.rest,back=p.back.position;
 const u=X-back.x,v=Y-p.hip.position.y-back.y;
 const dx=u*cos(bend)+v*sin(bend)-shoulder.x;
 const dy=v*cos(bend)-u*sin(bend)-shoulder.y;
 const sign=key==='r'?1:-1;
 const rot=hinge(arm,fore,dx,dy,1);
 arm.rotation.x=-sign*slack;
 hand.rotation.z=tilt-rot-bend;
 hand.position.z=hand.userData.rest.z+sign*spread
}
