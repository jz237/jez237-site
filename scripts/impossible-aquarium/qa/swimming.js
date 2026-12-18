// Run using node qa/sim.mjs qa/swimming.js. Report motion on consecutive
// rendered frames in body lengths and radians per second. Ignore hard cuts.
import {passage} from './src/passage.js';
import {stations} from './src/closeups.js';
import {mealAt} from './src/forage.js';
const hz=+(process.env.HZ||60),begin=+(process.env.START||0),finish=+(process.env.END||1800);
const free=!!process.env.FREE,hero=!!process.env.LEADS;
w.captureView=()=>{};
const lens=passage({w}),summary={},started=performance.now();
const temp=v(),axis=v(),derivative=v(),diff=v();
const metrics=['speed','turn','acceleration','turnAcceleration','skid','tipSpeed'];
const all=L.portraits.concat(hero?[]:L.groups.flatMap(g=>g.swimmers));
if(hero)L.groups.length=0;
for(const f of all){
 const name=f.young?'Juvenile':f.kind===9?'Partner '+f.seed:f.root?f.name:'Shoal '+f.kind;
 const s=summary[name]??={count:0,samples:0,stats:metrics.map(()=>({mean:0,sum2:0,worst:[],hist:new Float64Array(721)}))};
 f.history={pos:v(),q:new T.Quaternion(),vel:v(),spin:v(),tip:v(),age:0,s};
}
function measure(a,x,t,i){
 if(!Number.isFinite(x))throw Error('Bad measurement at '+t);
 a.mean+=x;a.sum2+=x*x;
 a.hist[Math.min(720,Math.max(0,Math.round(120+40*Math.log2(x+.000001))))]++;
 if(a.worst.length<5||a.worst.at(-1)[0]<x){
   let slot=-1;
   for(let k=0;k<a.worst.length;k++)if(Math.abs(t-a.worst[k][1])<.5)slot=k;
   if(slot>=0){
     if(a.worst[slot][0]>=x)return;
     a.worst.splice(slot,1);
   }
   a.worst.push([x,t,i]);a.worst.sort((a,b)=>b[0]-a[0]);
   a.worst.length=Math.min(a.worst.length,5);
 }
}
const rotation=new T.Quaternion();
for(let i=0;i<Math.round((finish-begin)*hz);i++){
 const t=begin+i/hz;
 const take=free?{clock:t,story:156}:lens.cue(t,t,'play',!i);
 const {story,clock}=take;
 w.U.time.value=clock;w.U.film.value=story;
 w.U.day.value=take.sun??daylight(story);
 w.U.moon.value=take.moon??0;
 w.roam=free?1:take.rest??0;
 w.yellowPerch=take.slot==='yellow'?stations.yellow:null;
 w.foodStudy=mealAt(take.id?story:null);
 w.garden.sway.cycle(clock,!i);
 L.update(story,clock,1/hz,!i||!!take.change,!free);
 for(const f of all){
   const {p,q,history:h,size,heading}=f;
   if(f.hidden||take.change)h.age=0;
   if(f.hidden)continue;
   const {s}=h;
   rotation.copy(h.q).invert().premultiply(q);
   axis.set(rotation.x,rotation.y,rotation.z);
   const angle=2*Math.atan2(axis.length(),Math.abs(rotation.w))*hz;
   axis.setLength(angle*Math.sign(rotation.w));
   derivative.subVectors(p,h.pos).multiplyScalar(hz/size);
   const line=f.uniforms?.vertebrae.value;
   if(line){
     const tail=line[line.length-3];
     temp.set(tail.x,0,tail.y).multiplyScalar(size).applyQuaternion(q).add(p);
   }else temp.copy(p).addScaledVector(heading,-.42*size);
   if(h.age>Math.max(1,hz*.18)){
     const speed=derivative.length(),acc=diff.subVectors(derivative,h.vel).length()*hz;
     const jerk=diff.subVectors(axis,h.spin).length()*hz;
     const sideways=speed?speed-derivative.dot(heading):0;
     const tip=temp.distanceTo(h.tip)/size*hz;
     const sample=[speed,angle,acc,jerk,sideways,tip];
     s.count++;
     for(let k=0;k<metrics.length;k++)measure(s.stats[k],sample[k],t,f.i??null);
     if(angle>5||acc>25||jerk>45)s.samples++;
   }
   h.age++;h.pos.copy(p);h.q.copy(q);h.vel.copy(derivative);h.spin.copy(axis);h.tip.copy(temp);
 }
}
for(const s of Object.values(summary)){
 for(const [i,g] of s.stats.entries()){
   let n=0,h=g.hist.map(x=>n+=x);
   const quant=q=>round(2**((h.findIndex(x=>x>=n*q)-120)/40));
   s[metrics[i]]={mean:round(g.mean/n),rms:round(Math.sqrt(g.sum2/n)),p99:quant(.99),p999:quant(.999),worst:g.worst.map(a=>a.map(x=>x===null?x:round(x)))};
 }
 delete s.stats;
}
console.log(JSON.stringify({hz,begin,finish,free,elapsed:round((performance.now()-started)*.001),summary}));
