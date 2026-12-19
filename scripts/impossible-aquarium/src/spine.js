// An inextensible midline. Integrate tangent angles from the shoulder
// to the tail, then rotate each section about the resulting curve. The
// same knots drive the body, free fins and the cleaner's foot placement.
import * as T from 'three';
import {clamp,smooth,damp,TAU,mix,forward} from './base.js';
const recoil=new T.Quaternion(),swing=new T.Euler();
const start=.192,delta=.03125,count=25;
export const chain=()=>Array.from({length:count},(_,i)=>new T.Vector4(start-delta*i,0,1,0));

export function bendChain(f){
 const {kind,uniforms}=f;
 const line=uniforms.vertebrae.value;
 const t=uniforms.finPhase.value,load=uniforms.effort.value;
 const turn=uniforms.bend.value,tailLag=uniforms.tailLag.value;
 const silver=kind===0,goby=kind===3,copper=kind===1,clown=kind===9;
 const back=silver?.19:goby?.187:copper?.177:clown?.168:.163;
 const period=silver?9.51:copper?8.864:goby?8.87:clown?9.168:8.856;
 const twist=silver?.821:goby?.561:copper?.578:clown?.775:kind===7?.588:kind===10?.636:.669;
 // The head has already committed to its new heading. Curvature
 // reaches the narrow tail stock later. In a reversal the front and
 // rear can therefore be leaning in opposite directions for a moment.
 // Ease out of the stroke while coasting, but keep the tip compliant.
 const fatigue=uniforms.respiration?.value.y||0;
 const ease=(.932+.068*smooth(.095,.386,load))*(1.+.063*fatigue-.037*turn*turn);
 const drive=twist*load*ease*(goby?1:1.092)*(1.-.128*Math.min(1.,Math.abs(turn)));
 let x=start,z=0,angle=0;
 line[0].set(x,z,1,0);
 for(let j=1;j<count;j++){
   const u=start-j*delta;
   const amp=smooth(back,-.414,u);
   const fan=smooth(-.30,-.51,u);
   // A loaded fin trails the peduncle. During a coast the wave lengthens
   // and the fin unfurls as the remaining sideways momentum dissipates.
   const wave=t+period*(u+.146)+.127*fan-(goby?0:.31*fan*load+.18*amp*turn);
   const beat=drive*(Math.cos(wave)+.082*Math.sin(2*wave+.732));
   const steer=mix(turn,tailLag,smooth(.053,-.429,u));
   const along=clamp((back-u)/(back+.404),0,1);
   const peel=steer*along*(.87+.13*along)*smooth(0,.174,along);
   // A bottom dweller braces the tail off to one side. On a swimming
   // fish a soft caudal fan folds out of phase on the recovery stroke.
   const brace=goby?(.324*Math.sin(.543*uniforms.time.value+.313)+.287)*along:0;
   // The distal rays are carried sideways on the first passive stroke
   // after a burst. The shoulder has already gone quiet at this point.
   const trail=goby?0:((f.sweep||0)+.102*(f.afterbeat||0)*Math.cos(wave-.73))*fan;
   const arc=beat*amp*(1.-.18*fan)+peel+brace+trail-.136*drive*fan*Math.sin(wave-.4);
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
 // Tail-powered cruisers alternate short bouts and long coasts.
 // Hovering grazers and the watchman use their paired fins more often.
 const dart=kind===9||f.breed===4,grazer=kind===7||kind===10||kind===2;
 const beat=silver?1.46:dart?2.04:grazer?1.23:goby?.946:1.57;
 const phase=e*(beat+.211*seed)+seed*24.41+.204*Math.sin(e*(.39+.14*seed)+kind);
 const cue=.57*Math.sin(phase)+.274*Math.sin(phase*1.786+1.89)+.147*Math.cos(e*.849);
 const stroke=smooth(-.34,.19,cue);
 // The body straightens between short bouts. Fin brakes open as velocity
 // falls, then feather edge-on again on the next power stroke.
 const decel=snap||!dt?0:clamp(((f.lastSpeed??speed)-speed)/dt,0,1.8);
 f.lastSpeed=speed;
 f.stopping=snap?0:damp(f.stopping||0,decel,7.2,dt);
 const glide=(goby?0:1-stroke)*(dart?.78:1)*(1-smooth(.13,.56,Math.abs(U.bend.value)));
 const pressure=smooth(.152,.853,f.urge.length());
 let power;
 if(silver)power=(.238+.734*speed)*(.296+.731*stroke);
 else if(goby)power=(.139+.489*speed)*(.312+.571*stroke);
 else power=(.176+.817*speed)*(.403+.607*stroke);
 // Recruit the tail in advance of a sustained turn. Its speed does
 // not jump if the desired course changes between animation frames.
 if(!goby)power+=.119*smooth(.013,.418,Math.abs(U.bend.value));
 const tempo=(.87+.23*seed)*(kind===10?.926:dart?1.056:1);
 const pickup=snap||!dt?0:clamp((speed-(f.cruise??speed))/dt,0,2);
 f.cruise=speed;
 f.push=snap?0:damp(f.push||0,pickup,8,dt);
 // Ease out on a power stroke and recover with a short asymmetrical
 // catch. A change in cadence never resets the position of the tail.
 const recovery=glide*smooth(.052,.246,speed)*(1-pressure);
 const demand=Math.min(1.1,power*(1-.71*glide-.09*recovery)+.477*pressure+(goby?0:.14*f.push));
 U.effort.value=snap?demand:damp(U.effort.value,demand,demand>U.effort.value?8.17:4.68,dt);
 const rate=silver?1.09+1.714*speed:goby?.517+.831*speed:copper?.648+.931*speed:kind===9?1.443+2.026*speed:.672+1.1*speed;
 const catchRate=.72+.23*stroke+.055*cue+.119*U.effort.value-.25*glide;
 const flutter=1.9*f.stopping+(silver?6.26:copper?9.93:goby?3.71:kind===9?16.83:9.71)+speed*4.91+1.46*Math.sin(e*2.21+seed*7.61);
 if(dt>0){
   // Limit phase before the low bits of a floating point uniform
   // cause a visible stutter in the fins on long-running displays.
   f.phase=(f.phase+dt*TAU*(rate*catchRate*(goby?1:tempo)+(f.young?.67:0)+.487*pressure))%TAU;
   f.paddle=(f.paddle+dt*(flutter+(f.young?2.51:0.)))%TAU;
 }
 // Integrate two responses in seconds. The leading one carries
 // the shoulder through a turn. The second lets the fan follow it.
 const lever=silver?.369:goby?.204:copper?.321:kind===9?.233:.347;
 const turn=dt>0?clamp(yaw*lever/dt,-.737,.737):0;
 const first=U.bend.value;
 U.bend.value=snap?0:damp(first,turn,10.82,dt);
 const compliance=(kind===9?11.63:goby?7.12:8.52)+speed*2.82-.87*glide+.73*(seed-.5);
 U.tailLag.value=snap?0:damp(U.tailLag.value,.5*(first+U.bend.value),compliance,dt);
 const feeding=f.browse?.info;
 if(U.fanReach)U.fanReach.value=feeding?.weight?
   smooth(.008,.096,feeding.time)*(1-smooth(.116,.344,feeding.time))*feeding.weight:0;
 // The two pectorals correct roll separately. Carry the oxygen
 // demand past the burst so ventilation eases off during the glide.
 if(U.scull){
   const load=smooth(.14,.96,speed)+.34*pressure+.11*Math.abs(turn)+.097*f.stopping;
   const breath=U.respiration.value;
   if(snap){breath.set(0,0);U.scull.value.set(0,0)}
   else{
     breath.y=damp(breath.y,load,load>breath.y?1.38:.43,dt);
     breath.x=(breath.x+dt*1.76*breath.y)%TAU;
     const current=(grazer?.17:dart?.21:.11)*hold*Math.sin(e*1.12+seed*16.1);
     const trim=clamp((f.rollRate||0)*.36+turn*.39+current,-.417,.417);
     const stop=(grazer||copper)?Math.min(1,f.stopping)*.48:0;
     const swing=(.087+.207*hold+.054*recovery)*(goby?.28:grazer?1.22:1);
     const paddle=f.paddle+.42*Math.sin(e*.68+seed*27.);
     U.scull.value.x=damp(U.scull.value.x,trim+stop*(.69+.31*Math.sin(paddle))+swing*Math.sin(3.36*e+41*seed),9,dt);
     U.scull.value.y=damp(U.scull.value.y,-trim+stop*(.73+.27*Math.cos(paddle)) +swing*Math.cos(2.83*e+33*seed),7,dt);
   }
 }
 U.finBeat.value=f.paddle;
 U.finPhase.value=f.phase;
 U.speed.value=snap?.12+.77*speed:damp(U.speed.value,.12+.77*speed,12.73,dt);
 U.brake.value=snap?.14+.85*hold:damp(U.brake.value,Math.min(1,.14+.85*hold+.43*f.stopping),10.45,dt);
 // Delay tail recovery through a direction change and let sustained
 // turning hand off smoothly to the next propulsive stroke.
 const release=Math.max(0,(f.lastDrive??U.effort.value)-U.effort.value);
 f.lastDrive=U.effort.value;
 f.afterbeat=snap?0:Math.min(1,(f.afterbeat||0)*Math.exp(-dt*4.1)+2.46*release);
 f.sweep=snap?0:damp(f.sweep||0,clamp(.66*(U.tailLag.value-U.bend.value),-.19,.19),7.2,dt);
 bendChain(f);
 if(!goby&&f.q){
   // The snout counters a fraction of the trailing fin's lateral
   // momentum. Use the actual spine and subtract the steady bend,
   // so the head stays quiet in a glide and at the feeding surface.
   const line=U.vertebrae.value;
   const free=(1.-(feeding?.weight||0))*(1.-smooth(.26,.93,hold));
   const tip=line[21].y+.245*U.tailLag.value+.073*U.bend.value;
   const flex=clamp(tip,-.128,.128)*(silver?.217:kind===9?.143:.263)*free;
   // Lean against the outgoing stroke but allow the body to
   // bank first on a turn. Feed this through the same pose as the eyes.
   const bank=.53*flex;
   const lead=clamp((f.yawRate||0)*.011,-.032,.032)*free;
   const balance=flex*(1.+.18*U.effort.value)+lead;
   const pitch=.00234*U.effort.value*free*Math.sin(2*f.phase-.691);
   f.q.multiply(recoil.setFromEuler(swing.set(bank,balance,pitch,'YZX')));
   f.heading.copy(forward).applyQuaternion(f.q);
 }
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
