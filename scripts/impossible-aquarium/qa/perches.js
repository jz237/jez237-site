// Check the observation point at unusual arrival times. The carrier's
// position depends on the ecosystem clock, including while the film is paused.
import {visitors} from './src/visitors.js';
w.camera=new T.PerspectiveCamera(48,1.6,.01,150);
const crab=visitors(w).carrier;
let least=2,clear=2,bed=2;
const buckets=new Map(),probe=v();
for(let i=0;i<86400;i++){
 const e=i*1.0000067;crab.update(156,e);
 const point=crab.vantage(),target=crab.body.position;
 const k=pt(point.clone().sub(target)).join(',');
 buckets.set(k,(buckets.get(k)||0)+1);
 least=Math.min(least,d(target));
 for(let i=0;i<8;i++){
    probe.lerpVectors(point,target,i/8);
    clear=Math.min(clear,d(probe));bed=Math.min(bed,gap(probe));
 }
}
console.log({samples:86400,least,clear,bed,buckets});
if(least<.1||clear<.05||bed<.04)throw Error('Blocked sightline');
