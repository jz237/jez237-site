// Check the shallowest positions after dark and sample the nose,
// flank and tail individually as schools pass the new colonies.
import {closest} from './src/school.js';
const hz=Number(process.env.HZ||30);
const min=Number(process.env.FROM||0),duration=Number(process.env.DURATION||180),repeat=Number(process.env.BLOCKS||3);
const samples=[],offset=v();
if(process.env.ONLY)L.groups.splice(0,L.groups.length,...L.groups.filter(g=>process.env.ONLY.includes(g.kind)));
const fast=process.env.EACH?Number(process.env.EACH):1;
for(let block=0;block<repeat;block++){
 const day=[.0,.5,1,.375,.25,.625,.125,.875,.75][block%9],moon=[.741,1.,.5,.246,.025][block%5];
 const stats=L.groups.map(({kind})=>({kind,day,moon,count:0,touch:0,body:0,nose:0,tail:0,bad:0,dist:99,sea:99,worst:[],worstSea:[]}));
 const from=min+duration*block;
 for(let step=0;step<duration*hz;step++){
   const t=from+step/hz;
   w.U.time.value=t;w.U.day.value=day;w.U.moon.value=moon;w.roam=1;
   L.update(32,t,fast/hz,step===0||fast!==1,false);
   for(let it=0;it<L.groups.length;it++){
     const group=L.groups[it],state=stats[it];
     const {swimmers,kind}=group;
     const ratio=kind===0?.053:kind===8?.089:kind===4?.067:kind===5?.084:.076;
     for(let i=0;i<swimmers.length;i++){
       const f=swimmers[i];if(f.hidden)continue;
       state.count++;
       if(d(f.p)>.623)continue;
       let touch=false;
       for(let j=-1;j<=1;j++){
         const point=offset.copy(f.p).addScaledVector(f.heading,(j>0?.453:.39)*j*f.size);
         const scalar=(j===0?1:.366)*ratio*f.size;
         const dist=w.garden.room(point,.091)-scalar;
         const sea=d(point)-scalar;
         if(dist<state.dist){state.dist=dist;state.worst=[round(t),i,j,pt(point)]}
         if(sea<state.sea){state.sea=sea;state.worstSea=[round(t),i,j,pt(point)]}
         if(dist<-.001){
           state[j===-1?'tail':j===0?'body':'nose']++;
           touch=true;
         }
       }
       if(touch)state.touch++;
       for(let j=0;j<i;j++){
          const g=swimmers[j];if(f.p.distanceToSquared(g.p)>(.54*(f.size+g.size))**2)continue;
          const reach=(f.size+g.size)*ratio;
          if(closest(f,g)<reach*reach*.702)state.bad++;
       }
     }
   }
 }
 for(const s of stats){
   console.log('kind',s.kind,s.count,'at',day,moon,'body/nose/tail',s.body,s.nose,s.tail,'near (mm)',round(s.dist*1000),s.worst,'reef',round(s.sea*1000),'crowded',s.bad);
   samples.push(s);
 }
}
if(samples.some(s=>s.body>0||s.bad>0))process.exitCode=1;
