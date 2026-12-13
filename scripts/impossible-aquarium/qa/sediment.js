// Trace each small grain in a complete pass and on arbitrary seeks.
// qa/sim.mjs builds the world geometry and fish before this runs.
import {sift} from './src/sifter.js';
import {perch} from './src/perch.js';
import {dig,watchman,face} from './src/life.js';
import {propel} from './src/spine.js';
const {goby}=L;
w.mist=new T.Group();w.camera={position:v()};w.mobile=!!process.env.MOBILE;
const update=sift(w),hz=Number(process.env.HZ)||60,duration=Number(process.env.DURATION)||180;
const {grains,cloud,particles}=update;
const pose=new T.Quaternion(),dir=v(),point=v();
const {position,suspension}=cloud.geometry.attributes;
let visits=0,cuts=0,bad=0,peak=0,count=0,total=0,lo=1,hi=0,widest=0,empty=0;
let dt=0,frames=0;
const step=(e,jump)=>{
 w.U.time.value=e;
 const p=goby.p.copy(watchman(w,e));
 face(pose,dig(w,p,e,dir),.057*Math.sin(e*1.32+goby.seed*62));
 goby.q.slerp(pose,jump?1:1.-Math.exp(-11.83/hz));
 perch(w,p,goby.q,e);propel(goby,e,1/hz,jump,.12,.78,.04);
 w.camera.position.copy(p);w.camera.position.z+=.241;
 const start=performance.now();
 update();
 dt+=performance.now()-start;frames++;
 const n=cloud.geometry.drawRange.count;
 if(!Number.isFinite(n)||n>position.count||!!n!==cloud.visible)throw Error('draw range');
 if(jump)cuts++;
 if(!n)empty++;
 if(grains.visible)total+=grains.count;
 peak=Math.max(peak,n);
 for(let i=0;i<n;i++){
   point.fromBufferAttribute(position,i);
   const h=point.y-w.reef.sandSkin(point.x,point.z);
   const r=suspension.getX(i),opacity=suspension.getY(i),c=suspension.getZ(i);
   const distance=point.distanceTo(p);
   if(!(h>0&&r>0&&opacity>=0&&opacity<=1&&c>0&&distance<.265))bad++;
   lo=Math.min(lo,h);hi=Math.max(hi,h);widest=Math.max(widest,distance);
 }
 count+=n;
 if(n>0)visits++;
};
for(let j=0;j<=duration*hz;j++)step(j/hz,j===0);
for(let j=0;j<200;j++)step((.0775832+j*.6294737)%1*16000,true);
w.camera.position.set(0,5.71,0);update();
if(cloud.visible||cloud.geometry.drawRange.count!==0||grains.visible)throw Error('Distant debris');
const result={mobile:w.mobile,duration,hz,frames,cuts,count,peak,chips:total,empty,lo,hi,widest,bad,averageMS:dt/frames};
console.log(JSON.stringify(result,null,2));if(bad||!count)throw Error('Bad flecks');
