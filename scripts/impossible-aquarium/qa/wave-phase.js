// Exercise both directed water crossings after offsets to ecosystem time.
// Include the same transient surface displacements as the live renderer.
import {beads} from './src/beads.js';
import {clearance} from './src/surface.js';
import {director,cues} from './src/film.js';
import {reservoir} from './src/water.js';
w.waves=reservoir(w.U);w.pearl={bubble:{position:v(.44,5.1,.77)}};
const {U}=w;
w.refreshSurface=beads(U,new T.Group());
for(const [lo,hi] of [[82,106],[548,553]]){
 const n=Number(process.env.HZ||18),count=Number(process.env.MODES||300);
 let failed=0,min=1000,max=0,sum=0;
 for(let off=0;off<count;off++){
   let crossings=[],prev;
   for(let i=lo*n;i<=hi*n;i++){
     const t=i/n,e=t+off*1.01881;
     cues(w,t,e,daylight(t),1,true);
     const {pos}=director(w,t,1.621);
     const gap=clearance(U,pos);
     if(gap*prev<0){
       min=Math.min(min,t);max=Math.max(max,t);
       crossings.push(round(t));
     }
     prev=gap;
   }
   if(crossings.length!==1){
     if(failed<5)console.log(off,crossings);
     failed++;
   }
   sum+=crossings.length;
 }
 console.log({lo,hi,n,count,min,max,sum,failed});
 if(failed)process.exitCode=1;
}
