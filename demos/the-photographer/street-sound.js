import {smooth,clamp} from './grain.js';
import {slide,listener} from './spatial.js';
import {kit} from './foley.js';
import {railSpan} from './rail-end.js';
import {placements,meetings} from './cast.js';
import {faults,scar} from './cracks.js';

const people=meetings.map(([l,r])=>{
 const [,x,z]=placements[l],[,a,b]=placements[r];
 return [(x+a)*.5,(z+b)*.5]
});

export function streetSound(sound,world){
 const c=sound.ctx,mix=kit(sound),ear=listener(),hear=ear.hear;
 const {tram,cars}=world.traffic,clocks=world.furniture;
 const engines=cars.filter(car=>car.userData.moving).map(car=>({car}));
 const {sample}=mix;
 let oldZ=tram.position.z,lastDwell=0,lastTick=-1,china=-1,cup=0;
 let sweep=false,back=false,scrape=0,hit=0;
 function motor(v,key){
  for(const [i,e] of engines.entries()){
   const p=e.car.position,u=e.car.userData;
   if(!e.voice&&key>.02)e.voice=sample('engine',0,0,i?1:.87,true,true,.11*i);
   if(!e.voice)continue;
   const loc=hear(p.x,p.z+u.direction*1.53,6.3);
   const running=smooth(.06,5.2,u.velocity);
   const throttle=.31+.16*running+Math.min(.16,Math.max(0,u.velocity-(e.old||0))*.72);
   const gain=key*v*loc.weight*u.fade.value*throttle;
   e.old=u.velocity;
   slide(e.voice.vol,gain,c,.155);slide(e.voice.pan,loc.pan,c,.103);
   const shift=.68+(i?.1:0)+.49*running;
   slide(e.voice.rate,shift,c,.33)
  }
 }
 function cross(z,speed,level){
  if(Math.abs(z-oldZ)>2)return;
  for(const axle of tram.userData.axles){
   const a=oldZ+axle.position.z,b=z+axle.position.z;
   if(Math.floor(a/railSpan)===Math.floor(b/railSpan))continue;
   const event=hear(tram.position.x,Math.round(b/railSpan)*railSpan,6.5);
   sample('joint'+(hit++%3),level*event.weight*(.086+.215*speed),event.pan,.945+.11*speed)
  }
 }
 function line(v,key,wants,onRail){
  const p=tram.position,u=tram.userData,d=u.direction;
  const bogie=hear(p.x,p.z+2.33*d,8.2);
  const speed=smooth(.02,4.26,u.velocity),level=v*key;
  const loop=sound.loops.tram;
  if(loop){
   slide(loop.pan,bogie.pan,c,.119);
   slide(loop.node.playbackRate,.57+.47*speed,c,.28)
  }
  wants.tram=key*(.06+(.11+.78*speed)*bogie.weight);
  if(level>.012){
   if(oldZ!==p.z&&Math.abs(oldZ-p.z)<4)cross(p.z,speed,level);
   if(!lastDwell&&u.dwell>0){
    sample('brake',level*bogie.weight*.72,bogie.pan,.955);
   }
   if(!onRail&&lastDwell>0&&u.dwell===0&&bogie.range<19)sound.bell(.067*level,bogie.pan);
   if(!onRail&&key>.92&&bogie.range<14&&!sound.passed){
    sound.passed=true;sound.bell(.072*level,bogie.pan)
   }
   if(bogie.range>28)sound.passed=false
  }
  oldZ=p.z;lastDwell=u.dwell
 }
 let wallPan=0,shelfPan=0,wallHits=0,dishes=0;
 function tables(time,h,v,inBooth,seated){
  // Clock sound advances with the actual gear train rather than wall time.
  const mark=Math.floor(clocks.elapsed);
  if(mark!==lastTick){
   lastTick=mark;
   if(seated){
    const wall=hear(13.146,-8.252,2.52);
    wallPan=wall.pan;
    if(sample('clock'+mark%2,.138*wall.weight*v,wall.pan,1.139,false))wallHits++
   }else for(const [x,z] of clocks.regulators){
    const q=hear(x,z,2.4);
    if(q.range<8)sample('clock'+mark%2,.334*q.weight*h[0]*v,q.pan,.974)
   }
  }
  const room=seated?hear(12.139,-7.27,3.16):hear(11.51,-9.197,4.36);
  if(time>=china&&h[0]>.72&&room.range<10||inBooth&&!back){
   const part=inBooth?1:cup++%5;
   const vol=room.weight*h[0]*(inBooth?.38:seated?.225:.295)*v;
   const pan=room.pan*.81;
   if(sample('china'+part,vol,pan,.96+(part%3)*.065,!seated)&&seated){shelfPan=pan;dishes++}
   china=time+3.72+1.37*(cup%4)
  }
  back=inBooth
 }
 let lastDistance=-5,turned=false;
 function ridge(p,state){
  if(state.time<scrape||Math.abs((state.distance||0)-lastDistance)<1.97)return;
  let best=null;
  for(const [i,f] of faults.entries()){
   if(Math.abs(f[0]-p.z)>7.6)continue;
   const x=f[1]?f[1]*Math.max(3.46,p.x*f[1]):p.x;
   const s=scar(i,x);
   const w=s.w*(i===5?1:1-state.heals[s.k]);
   if(!(w>.11))continue;
   const edge=hear(x,s.z+(p.z>=s.z?w:-w),2.2);
   if(!best||edge.range<best.range)best=edge
  }
  if(best&&best.range<3.44){
   if(sample('grain',.167*best.weight,best.pan,1.14)){
    lastDistance=state.distance||0;scrape=state.time+6.5
   }
  }
 }
 function murmur(wants){
  let all=.21,pan=0,strongest=0;
  for(const [x,z] of people){
   const person=hear(x,z,4.93);
   all+=person.weight;pan+=person.weight*person.pan;
   strongest=Math.max(strongest,person.weight)
  }
  wants.square*=.58+.67*strongest;
  slide(sound.loops.square?.pan,.86*pan/all,c,.17);
  slide(sound.loops.steps?.pan,-.46*pan/all,c,.19)
 }
 let stride=0,passed=false;
 function parcel(level){
  const c=world.traffic.courier;
  if(c.foot<stride){stride=0;passed=false}
  const step=Math.floor(c.foot);
  if(stride===step&&(passed||c.at<1.096))return;
  const at=hear(c.x+.21,c.z,3.79);
  if(step>stride){
   const wet=Math.abs(c.x+.2)<6.5;
   if(at.range<13)sample((wet?'wet':'heel')+((step*5)%6),at.weight*level*(wet?.151:.192),
    at.pan,.885+.126*Math.sin(step*2.66)**2);
   stride=step
  }
  if(c.at>=1.096&&!passed){
   if(at.range<9)sample('flap',at.weight*.198*level,at.pan,1.27);
   passed=true
  }
 }
 function update(state,eye,yaw,wants){
  const {time,heals:h,phase,clock}=state;
  ear.place(eye,yaw);
  const ending=phase==='ending';
  const opacity=phase==='back'?0:ending?1-smooth(3.62,5.4,clock):1;
  if(phase==='intro'&&!sweep&&clock>3.7&&clock<5.6)
   sweep=!!sample('grain',.21,-.22,1.08,false);
  if(ending&&!turned&&clock>7.113&&clock<8.016)
   turned=!!sample('turn',.39,.19,.944,false);
  if(phase==='walk')ridge(eye,state);
  const seated=!!state.atTable;
  const outside=opacity*(seated?.53:1);
  if(h[0]>.53)parcel(outside);
  if(h[1]+h[2]>.001)murmur(wants);
  tables(time,h,opacity,ending&&clock>1.81&&clock<3.54,seated);
  motor(outside,smooth(.16,.91,h[3]));
  if(state.departure){
   state.departure=false;
   const front=hear(-.42,tram.position.z-5.3,8);
   sound.bell(.073,.72*front.pan)
  }
  line(outside,smooth(.08,.94,h[4]),wants,state.onRail);
  if(seated)for(const key of Object.keys(wants))wants[key]*=key==='air'?.61:.53;
  if(opacity<1){
   for(const key of ['tram','square','steps','motors'])wants[key]*=opacity;
   wants.air*=.18+.82*opacity
  }
 }
 function status(){
  return {plays:{...mix.plays},motors:engines.map(e=>({
   gain:e.voice?.vol.value||0,pan:e.voice?.pan?.value||0,speed:e.car.userData.velocity
  })),tram:sound.loops.tram?.pan?.value||0,street:sound.loops.square?.pan?.value||0,
  clock:lastTick,wallPan,shelfPan,wallHits,dishes}
 }
 return {update,status,foot:mix.foot,paper:mix.paper}
}
