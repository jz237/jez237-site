// An inextensible midline. Integrate tangent angles from the shoulder
// to the tail, then rotate each section about the resulting curve. The
// same knots drive the body, free fins and the cleaner's foot placement.
import * as T from 'three';
import {clamp,smooth,damp,TAU,mix} from './base.js';
const start=.192,delta=.03125,count=25;
export const chain=()=>Array.from({length:count},(_,i)=>new T.Vector4(start-delta*i,0,1,0));

export function bendChain(f){
 const {kind,uniforms}=f;
 const line=uniforms.vertebrae.value;
 const t=uniforms.finPhase.value,load=uniforms.effort.value;
 const turn=uniforms.bend.value,tailLag=uniforms.tailLag.value;
 const silver=kind===0,goby=kind===3,copper=kind===1,clown=kind===9;
 const back=silver?.185:goby?.166:copper?.139:clown?.147:.122;
 const period=silver?10.15:copper?8.86:goby?9.53:clown?9.39:9.14;
 const twist=silver?.716:goby?.563:copper?.462:clown?.744:kind===7?.512:.554;
 // The head has already committed to its new heading. Curvature
 // reaches the narrow tail stock later. In a reversal the front and
 // rear can therefore be leaning in opposite directions for a moment.
 // Ease out of the stroke while coasting, but keep the tip compliant.
 const ease=.927+.073*smooth(.095,.386,load);
 const drive=twist*load*ease*(1.-.128*Math.min(1.,Math.abs(turn)));
 let x=start,z=0,angle=0;
 line[0].set(x,z,1,0);
 for(let j=1;j<count;j++){
   const u=start-j*delta;
   const amp=smooth(back,-.414,u);
   const fan=smooth(-.30,-.51,u);
   const wave=t+period*(u+.146)+.174*fan;
   const beat=drive*(Math.cos(wave)+.082*Math.sin(2*wave+.732));
   const steer=mix(turn,tailLag,smooth(.053,-.429,u));
   const along=clamp((back-u)/(back+.404),0,1);
   const peel=steer*along*(.87+.13*along)*smooth(0,.174,along);
   const arc=beat*amp*(1.-.294*fan)+peel;
   const excess=Math.max(0,Math.abs(arc)-.998);
   const next=arc-Math.sign(arc)*excess*(1.-1./(1.+excess*4.82));
   const theta=(angle+next)*.5;
   x-=delta*Math.cos(theta);z-=delta*Math.sin(theta);
   line[j].set(x,z,Math.cos(next),Math.sin(next));
   angle=next;
 }
}
export function moveSection(chain,x,z,coord){
 if(x>=start)return coord===0?x:z;
 const j=clamp((start-x)/delta,0,count-1.001);
 const a=chain[j|0],b=chain[(j|0)+1],w=j-(j|0);
 const c=mix(a.z,b.z,w),s=mix(a.w,b.w,w),r=z/Math.hypot(c,s);
 if(coord===0)return mix(a.x,b.x,w)-s*r;
 return mix(a.y,b.y,w)+c*r;
}

// Pectoral and caudal beats run on separate clocks. A silverside
// alternates glides and impulses. The tall reef grazers can keep station
// on their paired fins. A startled swimmer recruits its whole tail.
export function propel(f,e,dt,snap,speed,hold,yaw){
 const {seed,kind,uniforms:U}=f;
 const silver=kind===0,goby=kind===3,copper=kind===1;
 const phase=e*(1.529+.228*seed)+seed*24.41;
 const cue=.57*Math.sin(phase)+.274*Math.sin(phase*1.786+1.89)+.147*Math.cos(e*.849);
 const stroke=smooth(-.473,.212,cue);
 const pressure=smooth(.152,.853,f.urge.length());
 let power;
 if(silver)power=(.259+.688*speed)*(.311+.743*stroke);
 else if(goby)power=(.148+.612*speed)*(.424+.47*stroke);
 else power=(.145+.738*speed)*(.47+.53*stroke);
 const demand=Math.min(1.1,power+.477*pressure);
 U.effort.value=snap?demand:damp(U.effort.value,demand,demand>U.effort.value?11.38:6.83,dt);
 const rate=silver?1.36+1.94*speed:goby?.871+.942*speed:copper?.756+1.193*speed:kind===9?1.641+2.25*speed:.82+1.21*speed;
 const catchRate=.781+.233*stroke+.069*cue;
 const flutter=(silver?6.26:copper?9.93:goby?7.86:kind===9?18.74:11.19)+speed*4.91+1.46*Math.sin(e*2.21+seed*7.61);
 if(dt>0){
   // Limit phase before the low bits of a floating point uniform
   // cause a visible stutter in the fins on long-running displays.
   f.phase=(f.phase+dt*TAU*(rate*catchRate+(f.young?.67:0)+.487*pressure))%TAU;
   f.paddle=(f.paddle+dt*(flutter+(f.young?2.51:0.)))%TAU;
 }
 // Integrate two responses in seconds. The leading one carries
 // the shoulder through a turn. The second lets the fan follow it.
 const lever=silver?.286:goby?.303:copper?.266:kind===9?.215:.258;
 const turn=dt>0?clamp(yaw*lever/dt,-.737,.737):0;
 const first=U.bend.value;
 U.bend.value=snap?0:damp(first,turn,14.31,dt);
 const compliance=(kind===9?11.63:goby?7.12:8.52)+speed*2.82;
 U.tailLag.value=snap?0:damp(U.tailLag.value,.5*(first+U.bend.value),compliance,dt);
 const feeding=f.browse?.info;
 if(U.fanReach)U.fanReach.value=feeding?.weight?
   smooth(.008,.096,feeding.time)*(1-smooth(.116,.344,feeding.time))*feeding.weight:0;
 U.finBeat.value=f.paddle;
 U.finPhase.value=f.phase;
 U.speed.value=.12+.77*speed;
 U.brake.value=.14+.85*hold;
 bendChain(f);
}

export const flex=/*glsl*/`
uniform vec4 vertebrae[25];
uniform float effort;
void vertebral(inout vec3 p,inout vec3 n){
 if(p.x>=.192)return;
 float i=clamp((.192-p.x)*32.,.0,23.999);
 int index=int(i);
 vec4 R=mix(vertebrae[index],vertebrae[index+1],fract(i));
 vec2 a=normalize(R.zw),b=vec2(-a.y,a.x);
 p.xz=R.xy+p.z*b;
 n.xz=a*n.x+b*n.z;
}
`;
