// Compare the centreline of every moving ossicle to the extended wall
// of every sun coral, including the short sheltered passage on return.
import {nocturne} from './src/night.js';
import {contour} from './src/star.js';
w.camera={position:v(-1.072,-3.321,2.753)};
const night=nocturne(w),wall=contour(w),stats=[],limb=night.star.legs,matrix=new T.Matrix4(),reach=v(),diff=v(),center=v(),test=v();
const count=limb.count/5,radii=new Float32Array(limb.count),previous=Array.from({length:limb.count},()=>v());
let start=Number(process.env.START??406),finish=Number(process.env.END)||449;
const roam=!!process.env.ROAM;
w.U.day.value=.013;w.roam=roam?1:0;
for(let f=0;f<=Math.round((finish-start)*30);f++){
 const e=start+f/30;
 w.U.time.value=e;
 night.update(roam?0:e,e);
 for(let j=0;j<limb.count;j++){
   const i=Math.floor(j/count),u=j%count;
   const s=stats[i]??={s:0,arm:i,buried:0,rush:0,fast:0,rate:0,nearest:123,worst:0,collide:0};
   limb.getMatrixAt(j,matrix);
   center.setFromMatrixPosition(matrix);
   const radius=radii[j]=reach.setFromMatrixColumn(matrix,0).length();
   if(!Number.isFinite(center.lengthSq()+radius))throw Error('Arm data');
   let clearance=center.x-wall(center.y,center.z);
   if(clearance<-radius*.47)s.buried++;
   if(clearance<s.worst){s.worst=clearance;s.below=[round(e),u,pt(center)]}
   if(f){
     const speed=center.distanceTo(previous[j])*30;
     if(speed>s.rate){s.rate=speed;s.fast=[round(e),u,pt(center),pt(previous[j])]}
     if(speed>.2)s.rush++;
   }
   previous[j].copy(center);
   if(process.env.PAIRS){
     const y=center.y+3.491,z=center.z-2.542;
     const exposed=(.5*y+.866*z)**2/.162**2+(.866*y-.5*z)**2/.151**2;
     if(exposed>1.08)for(let k=0;k<i*count;k++){
       const d=center.distanceToSquared(previous[k]);
       if(d<(radius+radii[k])**2){
         s.pairs=(s.pairs??0)+1;
         const f=1.-Math.sqrt(d)/(radius+radii[k]);
         if(f>(s.depth??0)){s.depth=round(f);s.cross=[round(e),u,Math.floor(k/count),k%count,pt(center)]}
       }
     }
   }
   let hit=false;
   for(const a of night.polyps.sites){
     const d=diff.subVectors(center,a.p).dot(a.n);
     const q=test.copy(a.p).addScaledVector(a.n,Math.max(0,Math.min(d,a.h)));
     const gap=q.distanceTo(center)-a.r*1.05-radius;
     if(gap<0)hit=true;
     if(gap<s.nearest){s.nearest=gap;s.at=[round(e),u,pt(center),pt(q)]}
   }
   if(hit)s.collide++;
   s.s++;
 }
}
console.log(JSON.stringify({sites:night.polyps.sites.length,stats}));
if(stats.length!==5||night.polyps.sites.length!==24||stats.some(s=>!s.s||s.buried||s.collide||s.pairs||s.rate>.3))process.exitCode=1;
