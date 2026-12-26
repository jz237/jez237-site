import {clamp,smooth} from './grain.js';

// Footprints, not a looped walking animation. Leave room for the shoe in
// front of each stone curb. The two last steps close to a standing position.
export const streetZ=-12.265, counter=8.951;
const pavement=[-7.964,-7.406,-6.874,-6.287];
for(let i=1;i<22;i++)pavement.push(-6.287+12.407*i/22);
pavement.push(6.12,6.791,7.394,8.084,8.232);
export const steps=pavement.length-1;
export const printAt=i=>i<0?pavement[0]-.11:pavement[Math.min(steps,i)];
export const centre=i=>(printAt(i)+printAt(i-1))*.5;
const speed=2.462;

// A vehicle in the crossing finishes its pass. A vehicle still approaching
// stops at a line a little short of the courier. No dependence on frame rate.
export function delivery(){
 const c={z:streetZ,counter};
 function reset(){
  Object.assign(c,{x:centre(0),foot:0,pace:0,pause:0,stir:0,wait:0,at:0,started:false})
 }
 reset();
 function room(v){
  if(!c.started||c.foot===steps)return Infinity;
  const p=v.position,u=v.userData,dx=p.x-c.x;
  if(dx<-.79-u.width*.5||dx>3.19+u.width*.5)return Infinity;
  const ahead=u.direction*(streetZ-p.z)-u.length*.5;
  return ahead<1.04?Infinity:Math.max(0,ahead-1.29)
 }
 function advance(dt,vehicles,walker,wet,reduce,phase,look){
  if(wet<.06)return;
  const x=c.x;
  const live=smooth(.11,.96,wet);
  c.stir+=dt*live*(reduce?.54:1);
  if(!c.started){
   if(phase!=='walk'||wet<.8||!walker)return;
   const dx=x-walker.x,dz=streetZ-walker.z,d=Math.hypot(dx,dz);
   // Let the glassine sleeve clear before he steps into the light.
   if(d>23||look&&look.x*dx+look.z*dz<.39*d&&d>3.1)return;
   c.wait+=dt;
   if(c.wait<.42)return;
   c.started=true
  }
  const rate=reduce?.755:1;
  if(c.foot>=steps){c.at+=dt*rate;return}
  let gap=Infinity;
  if(walker&&Math.abs(walker.z-c.z)<.714&&walker.x>x){
   gap=walker.x-x-.909
  }
  for(const v of vehicles){
   const p=v.position,u=v.userData;
   if(Math.abs(p.z-c.z)>=u.length*.5+.97||p.x<x)continue;
   gap=Math.min(gap,p.x-x-u.width*.5-.79)
  }
  // Settle onto a planted foot when waiting. Do not count screen time or
  // resume a stride through a passerby on waking from an inactive tab.
  const next=Math.min(steps,Math.ceil(c.foot+.0001));
  const settle=gap<.55&&centre(next)<x+gap?next:steps;
  const max=Math.min(speed*rate,Math.sqrt(15*Math.max(0,gap)),
    Math.sqrt(12*(settle-c.foot)));
  c.pace=clamp(c.pace+clamp(max-c.pace,-9*dt,6*dt),0,speed);
  // A sudden obstruction might arrive too late to finish this stride.
  // Put the lifted shoe down, then clear the ground before moving again.
  const blocked=gap<.028;
  c.pause=clamp(c.pause+dt*(blocked?4.2:-5.35));
  const stride=dt*c.pace*(1-smooth(.03,.161,c.pause));
  c.foot=Math.min(steps,settle,c.foot+Math.min(stride,Math.max(0,gap)*1.35));
  if(c.foot===steps)c.pace=0;
  const k=Math.floor(c.foot),u=c.foot-k;
  c.x=centre(k)+(centre(k+1)-centre(k))*u;
  if(c.foot===steps)c.x=centre(steps)
 }
 function occupied(x,z,margin){
  if(Math.abs(z-streetZ)>margin+.31)return false;
  for(const dx of [x-counter,x-c.x]){
   if(dx*dx+(z-streetZ)**2<(.314+margin)**2)return true
  }
  return false
 }
 return Object.assign(c,{advance,reset,occupied,room})
}
