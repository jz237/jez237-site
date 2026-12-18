// Sample the school at daylight, in tight shelter and under the arch.
// For each pair, test a chain of discrete trunk cross sections in world
// space. Hips, fins and the extensions of the mouth are outside the test.
const stats={},worst=[];
const marks=[-.203,-.117,-.017,.093,.2,.312,.397];
function check(t){
 for(const group of L.groups){
   const {swimmers,kind}=group;
   const d=stats[kind]??={tested:0,contacts:0,deep:0,inside:0,fraction:0,most:0,bad:0,span:0,maxLoad:0};
   const ratio=kind===0?.053:kind===8?.089:kind===4?.067:kind===5?.084:.076;
   for(const f of swimmers){
     if(f.hidden)continue;
     if(!Number.isFinite(f.p.lengthSq()+f.heading.lengthSq()+f.q.lengthSq()+f.vel.length()))d.bad++;
     const body=f.stations??=marks.map(()=>v());
     for(let i=0;i<marks.length;i++)body[i].copy(f.p).addScaledVector(f.heading,marks[i]*f.size);
     d.tested++;
     d.maxLoad=Math.max(d.maxLoad,round(f.thrust));
   }
   let hits=0;
   for(let i=0;i<swimmers.length;i++){
     const x=swimmers[i];
     if(x.hidden)continue;
     for(let j=0;j<i;j++){
       const y=swimmers[j],extent=x.size+y.size;
       if(x.p.distanceToSquared(y.p)>extent*extent*.241)continue;
       let penetration=0;
       for(let k=0;k<marks.length;k++){
         const a=x.size*[.36,.59,.85,1,.966,.871,.536][k];
         for(let l=0;l<marks.length;l++){
           const b=y.size*[.36,.59,.85,1,.966,.871,.536][l];
           const r=ratio*(a+b);
           const s=x.stations[k].distanceToSquared(y.stations[l]);
           if(s<r*r)penetration=Math.max(penetration,1-Math.sqrt(s)/r);
         }
       }
       if(penetration>0){d.contacts++;hits++}
       if(penetration>.16)d.deep++;
       if(penetration>.61)d.inside++;
       if(penetration>d.fraction){
         d.fraction=penetration;
         worst.push([kind,round(t),round(penetration),i,j,pt(x.p),pt(y.p),pt(x.heading),pt(y.heading),round(x.size),round(y.size),round(r.distance(x.p.x,x.p.y,x.p.z))]);
       }
     }
   }
   d.most=Math.max(hits,d.most);
   d.span++;
 }
}
const begin=performance.now();
import {passage} from './src/passage.js';
import {stations} from './src/closeups.js';
import {mealAt} from './src/forage.js';
const long=!!process.env.JOURNEY,cut=process.env.FILM;
const H=Number(process.env.HZ)||30,frames=Number(process.env.FRAMES);
if(cut&&cut!=='full'&&cut!=='short')throw Error('Choose FILM=full or FILM=short');
const extended=cut==='full',turn=!!cut&&!!process.env.TURN;
const startAt=turn?(extended?1080:300):0;
const count=frames||Math.round((turn?80:extended?1800:600)*H);
w.captureView=()=>{};
const lens=passage({w});
for(const start of cut||long?[startAt]:[5,82,173,245,315,322,327,333,344,350,405,470,510,573]){
 for(let i=0;i<(cut||long?count:111);i++){
   const t=start+i/H;
   const take=extended?lens.cue(t,t,'play',i===0):{clock:t,story:t};
   const {story,clock}=take;
   w.U.time.value=clock;w.U.film.value=story;
   w.U.day.value=take.sun??daylight(story);
   w.U.moon.value=take.moon??(!cut&&t>390&&t<520?.741:0.);
   w.roam=take.rest??0;
   w.yellowPerch=take.slot==='yellow'?stations.yellow:null;
   w.foodStudy=mealAt(take.id?story:null);
   if(cut)w.garden.sway.cycle(clock,i===0);
   L.update(story,clock,1/H,i===0||!!take.change,true);check(t);
 }
}
const elapsed=round((performance.now()-begin)*.001);
console.log(JSON.stringify({stats,elapsed,worst:worst.slice(-8)}));
if(Object.values(stats).some(s=>s.bad||s.deep))process.exitCode=1;
