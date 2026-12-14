// Run with node qa/sim.mjs qa/ledges.js. Check the moving shadow, aligned
// currents, geometry changes and all four ledge lenses at 60 Hz.
import {clamTime,passTime,interval} from './src/benthicClock.js';
import {passage as livePassage} from './src/passage.js';
import assert from 'node:assert/strict';
const b=w.benthos,dot=w.U.sun.value;
w.captureView=()=>{};
const lens=livePassage({w});
const sites={};
for(const [id,mount] of [['clam',b.clam],['urchin',b.urchin]]){
 const {body,origin,point}=mount;
 assert(Math.abs(mount.X.dot(mount.N))+Math.abs(mount.X.dot(mount.Z))<.0001);
 assert(origin.length()<5.52);
 const variants=[];
 for(const distance of [.4,2.14]){
   b.detail({position:point(0,distance)},false);
   const g=body.geometry,a=g.attributes.position,marks=g.attributes.mark;
   let low=10,high=-10;
   for(let i=0;i<a.count;i++){
     const p=v().fromBufferAttribute(a,i);
     assert(Number.isFinite(p.lengthSq()+v().fromBufferAttribute(g.attributes.normal,i).lengthSq()+marks.getW(i)));
     const test=d(point(p.x,p.y,p.z));
     low=Math.min(low,test);high=Math.max(high,test);
   }
   assert(g.index.count>450&&g.index.count%3===0&&high>.01);
   variants.push({verts:a.count,faces:g.index.count/3,limits:[round(low),round(high)]});
 }
 assert(variants[0].verts>variants[1].verts);
 sites[id]={origin:pt(origin),variants};
}
const takes={},flow=v(),base=b.clam.point(0,.094,0);
const closest={side:10};
const g=L.black;
L.groups.length=0;
for(let start of [603,1301]){
 let finish=start===603?630:1338;
 for(let k=start*60;k<finish*60;k++){
   let t=k/60;
   const take=lens.cue(t,t,'play',t===start);
   w.U.time.value=take.clock;w.U.film.value=take.story;w.U.day.value=take.sun;
   w.U.moon.value=take.moon;w.roam=take.rest;
   L.update(take.story,take.clock,1/60,take.change,true);
   const record=takes[take.id]??={min:10,room:1,dist:7,outer:0};
   for(const aspect of [.501,1.778]){
     const {pos,aim,fov}=lens.camera(take,t,aspect,1/60);
     record.min=Math.min(record.min,round(d(pos)));
     record.room=Math.min(record.room,round(w.garden.room(pos,.23)));
     record.dist=Math.min(record.dist,round(pos.distanceTo(aim)));
     record.outer=Math.max(record.outer,round(pos.length()));
     assert(Number.isFinite(pos.lengthSq()+aim.lengthSq()+fov));
     assert(pos.length()<5.71&&fov>12&&fov<111&&d(pos)>.03);
   }
   if(take.story===clamTime){
     flow.subVectors(g.p,base);
     const side=flow.clone().cross(dot).length();
     if(side<closest.side)Object.assign(closest,{side,time:t,along:flow.dot(dot),speed:g.vel.length(),actual:pt(g.p)});
   }
 }
}
assert(Math.abs(passTime-closest.time)<.345&&closest.side<.029&&closest.along>.3&&closest.speed>.14);
console.log(JSON.stringify({sites,takes,closest,interval}));
