// A sequence of actual mouthfuls, plus cuts to intermediate frames.
// Compare the drag trajectory with the same triangle mesh we render.
import {sift} from './src/sifter.js';
import {perch} from './src/perch.js';
import {dig,watchman,face} from './src/life.js';
import {scoopAt,sit,rollAt} from './src/scoop.js';
const {goby}=L;
w.mist=new T.Group();w.camera={position:v()};w.mobile=!!process.env.MOBILE;
const update=sift(w),hz=Number(process.env.HZ)||60,duration=Number(process.env.DURATION)||600;
const {grains,particles,position}=update;
const dir=v(),point=v(),Q=new T.Quaternion();
let release=0,missing=0,instances=0,cuts=0,bad=0,worst=0,minimum=Infinity;
let low=Infinity,high=0,peak=0,maxDrop=0,maxDistance=0;
function step(t,jump){
 const p=goby.p.copy(watchman(w,t));
 face(goby.q,dig(w,p,t,dir),rollAt(t));
 sit(goby,t);
 perch(w,p,goby.q,t);
 w.U.time.value=t;
 w.camera.position.copy(p);w.camera.position.z+=.169;
 update();
 if(!grains.visible)return;
 instances+=grains.count;peak=Math.max(peak,grains.count);
 for(const s of particles){
   if(s.tested===s.cycle||s.cycle===-Infinity)continue;
   s.tested=s.cycle;
   release++;
   if(!s.live){
     if(missing<5)console.log({cycle:s.cycle,at:s.k,drop:round(1000*(s.org.y-r.sandSkin(s.org.x,s.org.z))),time:s.landing,speed:s.settle});
     missing++;continue;
   }
   const {org,landing,land}=s;
   const error=Math.abs(land.y-r.sandSkin(land.x,land.z)-s.radius*.61);
   worst=Math.max(worst,error);
   if(!Number.isFinite(error)||error>.00001)bad++;
   low=Math.min(low,landing);high=Math.max(high,landing);
   maxDrop=Math.max(maxDrop,org.y-land.y);
   maxDistance=Math.max(maxDistance,org.distanceTo(land));
   for(let i=0;i<36;i++){
     position(s,landing*i/36,point);
     minimum=Math.min(minimum,point.y-r.sandSkin(point.x,point.z)-s.radius*.61);
   }
 }
}
for(let j=0;j<=duration*hz;j++)step(j/hz,!j);
for(let j=0;j<256;j++){step((j*353.56)%600,true);cuts++}
console.log({hz,duration,cuts,release,instances,missing,peak,bad,minTime:round(low),maxTime:round(high),
 maxDrop_mm:round(maxDrop*1000),maxDistance_mm:round(maxDistance*1000),preLanding_um:round(minimum*1e6),
 worstLanding_um:round(worst*1e6)});
if(!release||!instances||bad||missing||minimum<-.000002)process.exitCode=1;
