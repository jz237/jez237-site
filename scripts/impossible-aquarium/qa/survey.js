// Clearance on a full time sweep, light/dark transitions and a second aquarium circuit.
import {clearance} from './src/surface.js';
import {beads} from './src/beads.js';
import {reservoir} from './src/water.js';
import {cues} from './src/film.js';
w.waves=reservoir(w.U);w.refreshSurface=beads(w.U,new T.Group());
const stores=L.actors.map(f=>({name:f.name[0]+f.kind,speed:[0],drift:[0],rock:[10],plant:[10],sand:[10],water:[10],bad:[],gaps:[]}));
let previous=0,stat={ang:[0],speed:[0],rock:[10],sand:[10],flower:[10],wall:[10]},prior,first=0;
function notice(t,s,k,x,p,bad=false){
  if((x-s[k][0])*(bad?1:-1)>0)s[k]=[round(x),round(t),...pt(p)];
}
for(let j=0;j<=9400;j++){
 const e=j*.1,t=Math.min(600,e);
 const wild=e>600;
 w.roam=wild?1:0;cues(w,t,e,daylight(t),wild?0:1,true);
 L.update(wild?191:t,e,.1,true,!wild);
 for(let i=0;i<L.actors.length;i++){
   let f=L.actors[i],p=f.p,s=stores[i],l=p.clone().addScaledVector(f.heading,f.size*.455),u=p.clone().addScaledVector(f.heading,-f.size*.436);
   const stone=Math.min(d(l)-.035*f.size,d(u)-.046*f.size,d(p)-f.size*.163);
   const sand=Math.min(gap(l)-.023*f.size,gap(p)-.149*f.size,gap(u)-.035*f.size);
   const D=-Math.max(clearance(w.U,p),clearance(w.U,l),clearance(w.U,u));
   notice(e,s,'rock',stone,p);notice(e,s,'sand',sand,p);notice(e,s,'water',D,p);
   if(sand<-.009||stone<-.009||D<.0){
      let last=s.bad.at(-1);if(last&&last[1]+.2>e)last[1]=round(e);else s.bad.push([round(e),round(e)]);
   }
   if(s.prev&&j!==6001){
     const sp=p.distanceTo(s.prev)*10;
     notice(e,s,'speed',sp,p,true);
   }
   s.prev=p.clone();
   if(wild&&e<690&&[1,2].includes(i)&&d(l)<.05)s.gaps.push(round(e));
 }
 w.U.reveal.value=0;w.waves.clear();w.refreshSurface();
 const q=drifting(e,1.6,w),p=q.pos,dir=q.aim.clone().sub(p).normalize();
 if(prior){
   notice(e,stat,'speed',p.distanceTo(prior.p)*10,p,true);
   notice(e,stat,'ang',dir.angleTo(prior.dir)*572.96,p,true);
 }
 notice(e,stat,'rock',d(p),p);notice(e,stat,'sand',gap(p),p);
 notice(e,stat,'flower',Math.min(...w.plants.items.map(o=>p.distanceTo(o.center)-o.r)),p);
 notice(e,stat,'wall',Math.min(21.32-p.z,p.z+15.33,(p.y<3.14?10.97:13.69)-Math.abs(p.x),p.y+6.19),p);
 prior={p,dir};
 if(j===6000){console.log('film',JSON.stringify(stores));for(let s of stores){s.bad=[];s.speed=[0];s.rock=s.sand=s.water=[10];delete s.prev;}}
}
for(let s of stores){delete s.prev;s.gaps=s.gaps.length;}
console.log('aquarium',JSON.stringify(stores));console.log('Auto',stat);
