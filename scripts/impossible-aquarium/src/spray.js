// Two nearby fans can graze each other during a fast brush stroke.
// Give each side a smooth clearance based on the stretched radius.
// The bridging jets stay pinned. In a glancing pass, the lighter bead
// bends further. All centres come from the same instant so the result
// is independent of frame rate and can be played backwards or scrubbed.
import {v} from './base.js';
import {maxJets} from './surface.js';

export function nearPasses(drops){
 const pool=Array.from({length:7*maxJets},()=>({p:v()}));
 const d=v(),buffer=drops.instanceMatrix.array;
 let count=0;
 function clear(){count=0}
 function mark(group,p,r,index=-1,free=0){
   const a=pool[count++];
   a.group=group;a.p.copy(p);a.r=r;a.id=index;
   a.free=free;a.weight=free/Math.max(1.e-8,r*r*r);
 }
 function avoid(){
   // At touch distances only a few pairs share a neighbourhood.
   for(let k=0;k<2;k++)for(let i=1;i<count;i++){
     const a=pool[i];
     for(let j=0;j<i;j++){
       const b=pool[j];
       if(a.group===b.group||a.weight+b.weight===0)continue;
       const r=a.r+b.r+.0012,bufferZone=.236*r;
       const dist2=a.p.distanceToSquared(b.p);
       if(dist2>=(r+bufferZone)**2||dist2<1.e-13)continue;
       const dist=Math.sqrt(dist2),gap=r-dist;
       const shift=gap>=bufferZone?gap:(gap+bufferZone)**2/(4.*bufferZone);
       const step=shift*Math.max(a.free,b.free)/(dist*(a.weight+b.weight));
       d.subVectors(a.p,b.p);
       a.p.addScaledVector(d,step*a.weight);
       b.p.addScaledVector(d,-step*b.weight);
     }
   }
   for(let i=0;i<count;i++){
     const a=pool[i];
     if(a.id>=0)a.p.toArray(buffer,16*a.id+12);
   }
 }
 return {clear,mark,avoid};
}
