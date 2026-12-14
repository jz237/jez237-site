// Test the camera and the main fish separately from placement. The
// camera can get closer than the construction mask where tentacles lean
// into the current. Locations are measured in the model's metre units.
import assert from 'node:assert/strict';
import {director,cues} from './src/film.js';
import {reservoir} from './src/water.js';
import {station} from './src/shrimp.js';
import {forest} from './src/forest.js';
import {nocturne} from './src/night.js';
import {closeUp,stations} from './src/closeups.js';
import {nudibranch} from './src/doris.js';
const hz=Number(process.env.HZ||30),k=1/hz;
w.camera=new T.PerspectiveCamera(44,1.77,.001,74);
w.mist=new T.Group();w.air=new T.Group();
w.forest=forest(w);w.station=station(w);
w.doris=nudibranch(w);
w.night=nocturne(w);w.waves=reservoir(w.U);
w.pearl={bubble:{position:v(0,5.4,0)}};
const q=v(),checks=new Map();
function check(p,t,id,offset=0){
 if(!checks.has(id))checks.set(id,{id,gap:Infinity,count:0,hit:0});
 const data=checks.get(id),g=w.garden.room(p,.259)-offset;
 data.count++;
 if(g<data.gap){data.gap=g;data.t=round(t);data.at=pt(p)}
 if(g<=0)data.hit++;
}
function fish(t){
 for(const f of L.actors){
   if(f.hidden||f.p.y>2.04)continue;
   for(let i=-2;i<=2;i++){
      const pad=f.size*(i===0?.172:Math.abs(i)===1?.142:.041);
      check(q.copy(f.p).addScaledVector(f.heading,f.size*i*.224),t,f.young?'Young':f.name,pad);
   }
 }
}
L.groups.length=0;
for(let j=0;j<=600*hz;j++){
 const t=j*k;
 cues(w,t,t,daylight(t),1,true);L.update(t,t,k,true,true);fish(t);
 if(t>145&&t<301){w.station.update(t,t,k,true);w.forest.update(t,t)}
 for(const a of [.551,1.777,2.241])check(director(w,t,a).pos,t,'Film');
}
for(const [id,t] of Object.entries(stations)){
 if(['surface','drop'].includes(id))continue;
 w.foodStudy=id==='probe'?1:id==='graze'?7:0;
 w.yellowPerch=id==='yellow'?t:null;
 const eye=closeUp({w,e:t},id,true);
 for(let j=0;j<=53*hz;j++){
   const e=t+j*k;
   cues(w,t,e,daylight(t),1,true);L.update(t,e,k,true,false);fish(e);
   w.station.update(t,e,k,true);w.forest.update(t,e);
   check(eye.view(1.67,e,k,false).pos,e,id);
   if(id==='mantle')check(eye.view(.48,e,k,false).pos,e,'mantle portrait');
 }
}
w.foodStudy=0;w.yellowPerch=null;w.roam=1;
for(const day of [1,.5,0]){
  w.U.day.value=day;
  for(let j=0;j<=313*hz;j++){
     const t=j*k;
     w.U.time.value=t;L.update(32,t,k,true,false);fish(t);
  }
}
for(const c of checks.values())console.log(c.id,round(c.gap*1000),'mm',c.at,c.t,c.count,c.hit);
for(const c of checks.values())assert.ok(c.gap>0,c.id);
