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
   U.waftCount.value=n;
   w.garden?.shelves.current(t,reset);
   relax(U,reset);
 }
 return {cycle,touch};
}
