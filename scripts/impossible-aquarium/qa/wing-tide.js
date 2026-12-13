// The wing tips, horns and tail move independently of the body centre.
// Bound each against the deepest trough, even if a visitor stirs the water.
import {manta} from './src/manta.js';
import {inwardBound} from './src/surface.js';
const HZ=Number(process.env.HZ||30);
for(const mobile of [false,true]){
 w.mobile=mobile;
 const ray=manta(w),a=ray.fish.geometry.attributes.position,q=v();
 const highs=new Float32Array(32);
 let min=9,worst,vertices=0;
 for(let i=0;i<30.84*HZ;i++){
   const time=i/HZ;
   ray.pose(time);
   if(!ray.fish.visible)continue;
   const k=Math.floor(time);
   for(let j=0;j<a.count;j++){
     q.fromBufferAttribute(a,j).applyQuaternion(ray.fish.quaternion).add(ray.center);
     const dist=q.length();
     const clearance=6-inwardBound(q.y/dist)-dist;
     if(clearance<min){min=clearance;worst=[time,pt(q),j]}
     highs[k]=Math.max(dist,highs[k]);vertices++;
   }
 }
 console.log({mobile,min,worst,vertices});
 console.log([...highs].map(round).join(' '));
 if(min<.01||!Number.isFinite(min))process.exitCode=1;
}
