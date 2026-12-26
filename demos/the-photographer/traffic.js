import * as THREE from 'three';
import {delivery} from './delivery.js';
import { makeShop } from './traffic-coachwork.js';
import { buildCar } from './traffic-autos.js';
import { buildTrolley, setPickups } from './traffic-trolley.js';

// Positive local Z is the radiator end. Keep curb parking out of the crossings.
const fleet = [
  //    x      z   coachwork    enamel     roof      plate    speed
  [-5.18,  -7.85, 'sedan',     0x75242a, 0x692329, 'S7-310', 0],
  [ 5.18, -17,    'coupe',     0x1f5958, 0x24494b, '8W-621', 0],
  [ 5.18, -28.68,  'sedan',     0x191e23, 0x14181b, 'K9-563', 0],
  [-5.18, -47.15, 'van',       0x224e46, 0xe3cda4, '47-3M6', 0],
  [ 5.18, -60.89, 'coupe',     0x574f3f, 0xccbb97, 'Q1-876', 0],
  [-5.18, -78.96,    'sedan',     0x323c49, 0x252e39, '1D-703', 0],
  [-2.85, -31.2,  'cab',       0xe9a42b, 0x1b1b1a, 'T5-219', 5.1],
  [ 2.85,  13,    'sedan',     0x3a4643, 0x28312e, '36-156', 6.4],
];

// Form one body at a time while photographs arrive. Bind the wet street
// reflections later, before any of these materials can reach the renderer.
function* coachworks() {
  const shop=makeShop(fleet);
  yield;
  const tram=buildTrolley(shop),cars=[];
  for(const [x,z,type,paint,roof,plate,speed] of fleet){
    yield;
    const car=buildCar(shop,type,paint,roof,plate,speed>0);
    car.position.set(x,0,z);
    if(x>0)car.rotation.y=Math.PI;
    cars.push(car)
  }
  return {shop,tram,cars}
}
export async function pressCars(breathe) {
  const line=coachworks();
  let cost=0,slice=0;
  for(;;){
    const from=performance.now(),piece=line.next();
    const delta=performance.now()-from;
    cost+=delta;slice+=delta;
    if(piece.done)return {...piece.value,cost};
    if(slice>7){await breathe();slice=0}
  }
}
function wholeFleet(){
  const line=coachworks();
  let part;
  do{part=line.next()}while(!part.done);
  return part.value
}
export function makeTraffic(scene,passengers,drivers,across,road,skin,bodies=wholeFleet()) {
  const {shop,tram,cars}=bodies;
  shop.fit(across,road,skin);
  const aboard=passengers?.(tram);
  const platform=-22.7;
  tram.position.z=platform;
  scene.add(tram,...cars);
  const seats=drivers?.(cars);
  const active = [tram, ...cars.filter(c => c.userData.moving)];
  // The sun map contains only static scenery. Moving stock has its own
  // wheel, running board and chassis contact patches.
  for(const v of active)v.traverse(o=>{o.castShadow=false});
  const levels = shop.vehicles.map(v=>{
    const sections=[];
    v.traverse(m=>{if(m.userData.section)sections.push(m.userData.section)});
    return {v,sections}
  });
  function lens(camera,age=0,reflection=false,footprint=1){
    const span=footprint/Math.tan(.5*camera.fov*Math.PI/180);
    for (const {v,sections} of levels) {
      if(!v.visible)continue;
      const range=Math.max(0,camera.position.distanceTo(v.position)-.46*v.userData.length);
      // A 24-sector rim is within half a pixel of the true circle
      // near the changeover at 1400px. Closing in or zooming restores 72.
      const full=!reflection&&range<(v===tram?10.52:4.81)*span;
      const coarse=reflection||range>(v===tram?24.18:13.64)*span;
      for(const section of sections)section(full,age,coarse)
    }
  }
  const cruise = [4.35, ...fleet.filter(spec => spec[6]).map(spec => spec[6])];
  const courier=delivery();
  let lastTime;
  const ramp = THREE.MathUtils.smoothstep;

  function reset() {
    courier.reset();
    tram.position.z=platform;
    tram.userData.power=tram.userData.valve=0;
    cars.forEach((c,i) => c.position.z = fleet[i][1]);
    for (const vehicle of active) {
      const u = vehicle.userData;
      u.direction = vehicle.position.x < 0 ? 1 : -1;
      u.velocity = u.dwell = u.blocked = 0;
      for (const wheel of u.axles) wheel.rotation.x = 0;
    }
  }
  reset();

  function advance(vehicle, max, dt, eye, open, terminus) {
    const p = vehicle.position, u = vehicle.userData;
    const rail = vehicle === tram;
    const d = u.direction;
    if (u.dwell > 0) { u.dwell = Math.max(0, u.dwell-dt); return; }
    const station = terminus ?? (d < 0 ? -72 : 10);
    const toStop = rail || terminus!==undefined ? Math.max(0, d*(station-p.z)) : Infinity;
    let room = Math.min(toStop,courier.room(vehicle));
    if (eye && Math.abs(eye.x - p.x) < u.width*.5 + .42) {
      const ahead = d*(eye.z-p.z);
      if (ahead > 0) room = Math.min(room, Math.max(0, ahead-u.length*.5-6));
    }
    // A player can find the letter before closing the cross-street fissures.
    // Probe ahead of the wider wheel track; never roll onto missing paper.
    if (!rail && open) {
      const outer = p.x+Math.sign(p.x)*(u.width*.5+.09);
      const nose = p.z+d*(u.length*.5+.33);
      for (let ahead=0; ahead<Math.min(11,room); ahead+=.19) {
        if (open(outer,nose+d*ahead) || open(p.x,nose+d*ahead)) {
          room=Math.min(room,Math.max(0,ahead-.21));break;
        }
      }
    }
    const accel = rail ? .93 : 1.55, brake = rail ? 1.33 : 2.3;
    const limit = Math.min(max, Math.sqrt(2*brake*room));
    const speed = u.velocity;
    // Cap the last increment even if the viewer steps directly into the lane.
    u.velocity = Math.max(0, Math.min(speed+accel*dt,
      Math.max(speed-2.5*brake*dt, limit), room*2/dt));
    if(rail){
      // OFF → first → second, coast on first, power off BEFORE the
      // service application. The pointers and wrists share one phase.
      const moving = u.velocity>.018;
      const slowing = u.velocity+.00025 < speed;
      const coast = room<=u.velocity*u.velocity/(2*brake)+1.56;
      const notch=moving&&!coast&&!slowing?(u.velocity>1.28&&u.velocity<max-.08?2:1):0;
      const pressure=slowing||(!moving&&speed>.001)?1:moving?-1:0;
      const fraction=1-Math.exp(-6.96*dt);
      u.power+=(notch*Math.PI/4-u.power)*fraction;
      u.valve+=(pressure*Math.PI/4-u.valve)*fraction
    }
    const step = Math.min(room, (speed+u.velocity)*.5*dt);
    p.z += d*step;
    for (const wheel of u.axles) wheel.rotation.x += (rail ? d : 1) * step / u.radius;
    if(terminus!==undefined&&(toStop<=step+.0001||room<.00001)){
      u.velocity=0;if(rail)u.dwell=7;
      return true
    }
    if (rail) {
      const atPlatform = toStop <= step+1e-6;
      // Wait through a pedestrian crossing. If the photographer actually
      // stays on the rails, turn this into a short working rather than
      // sitting in front of the camera for the rest of the experience.
      u.blocked = room < 1e-5 ? u.blocked+dt : 0;
      if (atPlatform || u.blocked >= 8) {
        if (atPlatform) p.z = station;
        u.velocity = u.blocked = 0;
        u.dwell = d < 0 ? 7 : 5;
        u.direction = -d;
        u.power=u.valve=0;
      }
    }
    if (!rail && (p.z > 27 || p.z < -99)) p.z -= d*126;
  }

  // The optional contact sheet shows the same instant from the sidewalk.
  // Hold the rolling stock at the exposure; retain the original lane state,
  // including mid-brake speeds, so nobody returns to a car in their place.
  let saved,featured;
  function reel(on,keep=false){
    if(on&&!saved){
      saved={walk:{...courier},lanes:active.map(v=>({z:v.position.z,
        state:{...v.userData},axles:v.userData.axles.map(a=>a.rotation.x)}))};
      reset()
    }else if(!on&&saved){
      if(!keep)Object.assign(courier,saved.walk);
      active.forEach((v,i)=>{
        const s=saved.lanes[i];
        v.position.z=s.z;Object.assign(v.userData,s.state);
        v.userData.axles.forEach((a,j)=>a.rotation.x=s.axles[j])
      });
      saved=null
    }
  }

  function update(t, heals, eye, open, reduce=false, walker=eye, phase='walk', look) {
    if (lastTime !== undefined && t < lastTime) reset();
    // Do not integrate time lost in a suspended tab.
    let remaining = Math.min(.5, t - (lastTime ?? t));
    lastTime = t;
    while (remaining > 0) {
      const dt = Math.min(remaining, 1/30);
      if(!featured)courier.advance(dt,active,saved?null:walker,heals[0],reduce,phase,look);
      for (let i=0; i<active.length; i++) {
        if(active[i]===featured)continue;
        const wet=heals[i===0?4:3];
        if (!saved && wet >= .21) advance(active[i], cruise[i]*ramp(wet,.21,.86),dt,walker,open);
        else active[i].userData.velocity=0;
      }
      remaining -= dt;
    }
    setPickups(tram,heals[4]);
    aboard?.(t,heals,eye,reduce);
    seats?.(t,heals,eye,reduce);
    for (const v of shop.vehicles) {
      const u = v.userData, p = v.position;
      // In a free camera, don't leave a wall of opaque polygons at the near plane.
      const clearance = eye ? Math.max(Math.abs(eye.x-p.x)-u.width*.5,
        Math.abs(eye.z-p.z)-u.length*.5) : 1;
      const edge = v !== tram && u.moving ?
        ramp(Math.min(p.z+(p.x<0?81.49:83.5),24-p.z), 0, 6.24) : 1;
      u.onFilm=edge>0;
      u.fade.value = v===featured?1:edge*ramp(clearance, -.31, .08);
      v.visible = u.fade.value > 0;
    }
  }
  // A moving detail view borrows the original rolling stock. It advances
  // before camera placement so the same step drives the wheels, sightline
  // and stereo field. Never catch up from a suspended tab.
  function board(rail,open){
    reel(true);
    const car=featured=active[rail?0:1],u=car.userData,home=car.position.z;
    let moving=false,done=false,held=0;
    return {
      get shift(){return car.position.z-home},
      get moving(){return moving},get done(){return done},
      toggle(){
        if(done){reset();held=0;done=false}
        moving=!moving;
        if(!moving){held=u.velocity;u.velocity=0}
        else u.velocity=held
      },
      tick(dt){
        if(!moving)return;
        let left=Math.min(.1,dt);
        while(left>0){
          const step=Math.min(1/60,left);left-=step;
          if(advance(car,rail?4.35:3.19,step,null,open,rail?-72:-15.29)){
            done=true;moving=false;break
          }
        }
      },
      leave(){featured=null;reel(false)}
    }
  }
  return { update, tram, cars, lens, courier, reel, board };
}
