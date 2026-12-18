// Blackwater Pier: the boarding attempt. All cues are on the same clock as
// the leg solver. The seaward edge is +Z; either end of a patrol can pivot in.
import {react} from './encounter.js?v=6';
import {Matrix4,Quaternion,MathUtils as M} from 'three';
const {sin,PI,exp}=Math;
export const beats={rise:3.14,rake:10.26,catch:11.52,
 rip:13.56,drop:14.83,sink:18.24,call:19.18};
export const ramp=(u,a,b)=>M.smootherstep(u,a,b);
export const pulse=(u,a,b,c,d)=>ramp(u,a,b)*(1-ramp(u,c,d));
export function guard(a){
 const u=a.fight.u,b=beats;
 const facing=pulse(u,.32,2.45,21.5,23.48);
 a.yaw+=a.bank*facing*PI*.5;
 a.pivot=2*(ramp(u,.32,2.45)+ramp(u,21.5,23.48));
 a.step=pulse(u,.16,.61,2.2,2.62)+pulse(u,21.37,21.7,23.24,23.58);
 a.breach=pulse(u,0,2,21.42,23.56);
 const recoil=pulse(u,6.42,6.92,7.91,8.52),counter=pulse(u,7.99,8.44,8.61,9.43);
 const flinch=pulse(u,10.23,10.49,10.54,11.19),lock=pulse(u,11.31,11.56,14.17,14.31);
 const yank=pulse(u,13.16,13.64,13.73,14.38);
 const roar=pulse(u,b.call,19.67,20.59,21.56);
 const brace=pulse(u,14.81,15.33,15.44,16);
 a.pz=-1.12*recoil+.41*counter-.32*flinch-.41*yank+.42*pulse(u,16.66,17.26,18.51,19.65);
 a.move=Math.max(a.move,.57*pulse(u,6.67,6.98,7.94,8.51));
 a.rear=.78*pulse(u,15.27,16.29,16.62,17.22);
 a.fold=.86*pulse(u,15.22,16.18,16.57,17.23);
 a.slam=pulse(u,17.05,17.29,17.34,18.17);
 a.lunge=counter+.64*pulse(u,11.13,11.55,12.14,13.47)+.62*pulse(u,16.96,17.19,17.62,18.66);
 a.low=.67*pulse(u,2.25,3.5,4.3,5.6)+.64*pulse(u,7.1,7.73,7.89,8.39)+brace+.5*pulse(u,17.18,17.54,18,19);
 a.cry=.67*pulse(a.age,a.fight.events[5].at,a.fight.parts[1].start,a.fight.parts[1].start+.06,a.fight.parts[1].start+.48)+.49*counter+.54*pulse(u,10.71,11.27,11.32,11.52)+.6*a.rear+roar;
 a.callTime=u-b.call;a.voice=3;
 a.grip=lock;
 a.shake=lock*(sin(14*u)*.68*pulse(u,11.56,12,12.91,13.37)+.71*yank-.81*ramp(u,13.73,14.22));
 a.scan=M.lerp(a.scan,a.bank*1.16*(1-facing)+.035*sin(4*u)+.36*flinch+.31*pulse(u,10.55,11,11.34,11.76),a.breach);
 a.roll=-.96*flinch+.55*lock*sin(u*14)-.46*recoil;
 a.crouch+=.29*a.low+.22*a.slam+.14*recoil-.12*yank;
 a.vent=.93*pulse(u,10.26,10.37,10.68,11.74)+pulse(u,17.17,17.43,18.48,19.44);
 a.parry=-.26*recoil-.21*counter-.26*yank-.17*flinch+.18*a.slam;
 react(a);
 a.jolt=0;
 for(const e of a.fight.events){
  const age=a.age-e.at;
  if(age<0||age>.72||!impacts.has(e.id))continue;
  a.jolt+=exp(-7*age)*(e.id===a.fight.end?1.5:1);
 }
}
const impacts=new Set(['first','second','ram','check','rake','rip','miss','uppercut','drag','crush','toss','sink']);
export function frame(eye,a,aim,offset,cinema=false){
 const f=a.fight,u=f.u,k=cinema?1:a.breach;
 if(!k)return;
 const wide=f.end==='crush'?pulse(u,14.15,15.86,16.58,17.91):.49*f.cast;
 const close=pulse(u,4.83,6.18,7.1,7.86)+pulse(u,9.43,10.1,13.31,14.8);
 const rise=pulse(u,0,1.81,3.23,5.11),sea=pulse(u,17.4,18.36,18.65,20.06);
 const out=ramp(u,18.6,21.4),t=a.age;
 const time=t/f.duration;
 const angle=.14+f.angle-.39*sin(time*6.28)-.66*pulse(u,14.81,16.4,17.61,20.34);
 const scale=Math.max(1,(1.42-.24*close)/eye.aspect)*(cinema?.88:1)*(1+.65*a.spread);
 const d=(11.8+2.12*wide-3.33*close-2.17*out+f.evade+1.3*f.vault+.39*sin(1.38*t))*scale;
 aim.set(sea*f.sinkX*.54,1.48+.86*wide+.22*close-.55*rise-.75*sea+.31*out+.34*f.upper+.71*f.vault,2.37+2.65*rise+.64*close+1.36*sea-2.22*out+.43*f.haul);
 offset.set(-d*Math.cos(angle),(1.12+4.76*rise+2.36*sea+1.1*wide+.67*sin(t*1.1)+2.61*f.evade-.52*f.vault+1.4*f.haul)*scale,d*sin(angle));
 offset.y+=a.jolt*.082*sin(t*65);offset.z+=a.jolt*.064*sin(t*41);
 offset.add(aim);
 eye.position.lerp(offset,k);
 eye.quaternion.slerp(rotation.setFromRotationMatrix(matrix.lookAt(offset,aim,eye.up)),k);
}
const matrix=new Matrix4(),rotation=new Quaternion();
