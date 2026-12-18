// Sample a day of the analytic camera path at four positions per second.
// Check fresh animal solutions every thirty seconds without a renderer.
import {clearance} from './src/surface.js';
import {beads} from './src/beads.js';
const water=beads(w.U,new T.Group());
let lastGap;
const dir=v(),old=v(),tip=v(),tail=v();
let crossings=0,breach=0,hits=0,snapshots=0,closest={rock:[99],sand:[99],plant:[99],wall:[99],limestone:[99],skin:[99],garden:[99]},fastest=0,turn=0;
w.roam=1;
for(let step=0;step<=345600;step++){
 const e=step*.25;
 w.U.time.value=e;water();
 const k=drifting(e,1.6,w),p=k.pos;
 const height=clearance(w.U,p);
 const record=(field,value,subject=null)=>{if(value<closest[field][0])closest[field]=[round(value),e,...pt(subject?.p||p),subject?.kind??null]};
 record('wall',Math.min(21.32-p.z,p.z+15.33,(p.y<3.14?10.97:13.69)-Math.abs(p.x),p.y+6.19));
 record('sand',gap(p));
 if(height<0){
   record('rock',d(p));
   if(d(p)<.8)record('garden',w.garden.room(p,.39));
   let t=Infinity;
   for(const x of w.plants.items){
     const a=x.center.distanceTo(p)-x.r;
     t=Math.min(t,a);
   }
   record('plant',t);
 }
 const diff=k.aim.sub(p).normalize();
 if(step>0){
   fastest=Math.max(fastest,old.distanceTo(p)*4);
   turn=Math.max(turn,dir.angleTo(diff)*229.1831);
   if(height*lastGap<0)crossings++;
 }
 lastGap=height;old.copy(p);dir.copy(diff);
 if(step%120===0){
   w.U.day.value=(step/120)%3*.5;
   L.update(32,e,.01667,true,false);snapshots++;
   for(const f of L.actors){
     const a=f.size;
     tip.copy(f.p).addScaledVector(f.heading,.457*a);
     tail.copy(f.p).addScaledVector(f.heading,-.416*a);
     const stone=Math.min(d(tip)-.031*a,d(tail)-.027*a,d(f.p)-.161*a);
     const wet=-Math.max(clearance(w.U,tip),clearance(w.U,tail),clearance(w.U,f.p));
     record('limestone',stone,f);record('skin',wet,f);
     if(stone<-.009)hits++;if(wet<=0)breach++;
   }
 }
}
const data={samples:345601,animalSnapshots:snapshots,crossings,turn:round(turn),speed:round(fastest),closest,breach,hits};
console.log(JSON.stringify(data,null,2));
if(crossings!==314||breach||hits||['rock','sand','plant','garden','wall'].some(k=>closest[k][0]<=0)||turn>12||fastest>1)process.exitCode=1;
