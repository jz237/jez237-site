// Compare each foot's final position to the moving flank and gill surface
// through one complete cleaning. Separate deliberate steps from stance.
import {station} from './src/shrimp.js';
import {flank} from './src/fish.js';
const {gait,update,cleaner}=station(w);
let contact=0,missing=0,unsteady=0,minStance=10;
const gapList=[],raised=[],motion=[],cost=[],record=[],limb=[],missingOver=[],hits=[];
const worst=new Map();
const {tang:client}=L;
const inv=new T.Quaternion(),q=v();
const stats=(a)=>{a.sort((a,b)=>a-b);return [0,.01,.05,.5,.95,.99,1].map(t=>round(a[Math.floor(t*(a.length-1))]||0))};
for(let i=0;i<=60*25;i++){
 const t=i/60+178,e=t,dt=1/60;
 w.U.time.value=e;w.U.film.value=t;
 L.update(t,e,dt,i===0,true);
 const start=performance.now();
 update(t,e,dt,i===0);cost.push(performance.now()-start);
 if(t<183.45||t>198.4)continue;
 inv.copy(client.q).invert();
 let standing=0,planted=0,best=10;
 for(const [j,leg] of gait.legs.entries()){
   const f=leg.touch;
   const tip=leg.points[4];
   const actual=q.copy(tip).multiplyScalar(cleaner.root.scale.x).applyQuaternion(cleaner.q).add(cleaner.p).sub(client.p).applyQuaternion(inv);
   if(actual.distanceTo(f)>.00001)throw Error('Lost contact frame');
   const d=1000*(f.z-flank(client,f.x,f.y,true));
   if(!Number.isFinite(d))throw Error('Bad contact');
   for(let l=1;l<leg.points.length;l++)limb.push(96*leg.points[l].distanceTo(leg.points[l-1]));
   if(leg.last)motion.push(f.distanceTo(leg.last)*1000);
   leg.last=f.clone();best=Math.min(best,Math.abs(d));
   if(leg.lift<.0001){
     if(!leg.front)planted++;
     standing++;contact++;
     gapList.push(d);
     const z=worst.get(j);
     if(!z||Math.abs(d)>Math.abs(z.d))worst.set(j,{d:round(d),p:pt(f),t:round(t)});
     if(d>1.9)missingOver.push([j,t,d]);
   }else raised.push(d);
   if(d< -1.9)hits.push([j,t,d]);
 }
 minStance=Math.min(minStance,planted);
 if(best>.65)unsteady++;
 if(planted<3)missing++;
 record.push([round(t),standing,planted,round(best)]);
}
console.log('Stance distance (mm)',stats(gapList),'raised',stats(raised),'travel per frame',stats(motion));
console.log('Limb segments (mm)',stats(limb),'station update (ms)',stats(cost));
console.log({frames:record.length,contact,minStance,missing,unsteady,over:missingOver.length,intersections:hits.length});
console.log('Largest stance deviations per limb',Object.fromEntries(worst));
if(missing||unsteady||missingOver.length||hits.length||contact<4000)process.exitCode=1;
