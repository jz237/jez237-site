// The wake of a finger outlasts the motion that made it. Give the
// soft tissue time to bend and recover. Interpolate within the same
// small patch, so a fast drag still leaves its first crowns curling.
import * as T from 'three';
import {relax} from './fan-current.js';
import {unit,smooth} from './base.js';

export function recoil(w){
 const {U}=w;
 const bands=U.wafts=unit(Array.from({length:5},()=>new T.Vector4()));
 U.waftCount=unit(0);
 U.hearth=unit(new T.Vector4(10,10,10,0));
 const pending=Array.from({length:5},()=>({p:new T.Vector3(),start:-30,end:-20,weight:0}));
 let last=0;
 const tail=new T.Vector3(),nose=new T.Vector3(),leading=new T.Vector3();
 let lastPulse=-20,lastT=-1,driver=null,trail=-20;
 const wakeAxis=new T.Vector3();
 const marks=Array.from({length:3},()=>({p:new T.Vector3(),at:-50}));
 let latest=0;
 function brush(p,t){
   for(const spot of marks)if(t-spot.at<.79&&spot.p.distanceToSquared(p)<.011)return;
   if(t-marks[latest].at<.18)return;
   latest=(latest+1)%marks.length;
   marks[latest].p.copy(p);marks[latest].at=t;
 }
 function swimmers(t,reset){
   const cap=U.pressureCap.value;
   if(reset||lastT>t){lastPulse=trail=t-3;driver=null;cap.w=0;for(const a of marks)a.at=t-50}
   const dt=Math.min(.1,Math.max(0,t-lastT));lastT=t;
   let best=0,candidate=null;
   for(const f of w.arrivals?.responders||w.life.portraits){
     if(f.hidden||f.root.visible===false)continue;
     const speed=f.vel?.length()||0;
     nose.copy(f.p).addScaledVector(f.heading,.44*f.size);
     const reach=smooth(5.16,5.92,nose.length());
     const pressure=reach*(.042+.059*smooth(.04,.67,speed));
     if(!reset&&speed>.044&&nose.y<2.4&&w.reef.distance(nose.x,nose.y,nose.z)<.227)brush(nose,t);
     // Secondary bow rings trail a fast animal as it runs along the rim.
     if(!reset&&reach>.33&&speed>.21&&t-trail>.68){
        wakeAxis.copy(f.p).addScaledVector(f.heading,-.26*f.size).normalize();
        w.waves.strike(wakeAxis,.086*reach*smooth(.12,.78,speed),t);trail=t;
     }
     if(pressure>best){best=pressure;candidate=f;leading.copy(nose).normalize()}
   }
   if(candidate&&(!driver||cap.w<.002||candidate===driver)){
     driver=candidate;
     if(!reset&&cap.w<.032&&best>=.032&&t-lastPulse>3.6){
       w.waves.strike(leading,.127+.035*best,t);lastPulse=t;
     }
     cap.set(leading.x,leading.y,leading.z,reset?best:cap.w+(best-cap.w)*(1-Math.exp(-10*dt)));
   }else cap.w*=Math.exp(-10*dt);
   // A broad travelling wave and intermittent airborne drops between dives.
   if(!reset&&w.roam>.4&&Math.floor(t/26.3)!==Math.floor((t-dt)/26.3)){
     leading.set(Math.sin(t*.59),.41+.28*Math.cos(t),Math.cos(t*.59)).normalize();
     w.waves.strike(leading,.186,t);
   }
 }
 function touch(p,t,power){
   if(p.lengthSq()>35.97)return;
   let a=pending[last];
   if(a.p.distanceToSquared(p)>.14**2||t-a.end>.241||t<a.end){
      last=(last+1)%pending.length;a=pending[last];
      a.start=t;a.weight=0;a.p.copy(p);
   }else a.p.lerp(p,.246);
   a.weight=Math.max(a.weight,.47+power);
   a.end=t;
 }
 function cycle(t,reset=false){
   let n=0;
   const h=U.hearth.value;
   if(w.hosts){const {x,y,z}=w.hosts.root;h.set(x,y,z,0)}
   if(reset){
      for(const slot of pending){slot.start=-30;slot.end=-20;slot.weight=0}
   }
   for(const a of pending){
      const age=t-a.end;
      if(age<0||age>4.09||a.weight===0)continue;
      const value=a.weight*smooth(.0,.472,t-a.start)*Math.exp(-1.78*Math.max(0,age-.361));
      if(value<.00061)continue;
      const {x,y,z}=a.p;
      bands.value[n++].set(x,y,z,value);
      const dist=(h.x-x)**2+(h.y-y)**2+(h.z-z)**2;
      h.w=Math.max(h.w,value/(1.+17.*dist));
   }
   // Keep the point of contact in place after a swimmer clears the
   // crown. Give it a quick contraction and a much longer recovery.
   for(const m of marks){
     const age=t-m.at;
     if(n===5||age<0||age>3.6)continue;
     const strength=1.34*smooth(0,.16,age)*smooth(3.6,.26,age);
     bands.value[n++].set(m.p.x,m.p.y,m.p.z,strength);
   }
   // Touch has priority. Fill unoccupied channels with the nearest
   // moving tail wakes, and let the tissue unfurl as the fish leaves.
   for(const f of w.arrivals?.responders||w.life.portraits){
     if(n>=(w.conserve?2:5))break;
     if(f.hidden||!f.vel||f.root.visible===false||f.p.y>2.6)continue;
     tail.copy(f.p).addScaledVector(f.heading,-.38*f.size);
     const dist=w.reef.distance(tail.x,tail.y,tail.z);
     const wake=.73*smooth(.028,.41,f.vel.length())*smooth(1.17,.21,dist);
     if(wake<.012)continue;
     bands.value[n++].set(tail.x,tail.y,tail.z,wake);
     h.w=Math.max(h.w,wake/(1.+17.*tail.distanceToSquared(h)));
   }
   U.waftCount.value=n;
   w.garden?.shelves.current(t,reset);
   relax(U,reset);
 }
 return {cycle,touch,swimmers};
}
