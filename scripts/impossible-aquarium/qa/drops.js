// Stress a long fingertip sweep while natural crests continue to break.
// Each accepted release has its own clock, independent of wave history.
import {reservoir} from './src/water.js';
import {beads} from './src/beads.js';
import {maxJets,altitude} from './src/surface.js';
const {U}=w,air=new T.Group(),update=beads(U,air),waves=reservoir(U);
const {flow,drops}=update,mesh=flow.mesh;
const neck=mesh.geometry.attributes.neck;
const hz=Number(process.env.HZ)||60,duration=Number(process.env.DURATION)||240;
let starts=0,ends=0,highest=0,count=0,failed=0,bad=0,legacy=0;
let peak=0,water=0,breaks=0,returns=0,nearest=Infinity;
const previous=new Set(),clock=new Map(),N=v(),m=new T.Matrix4(),p=v();
for(let i=0;i<=duration*hz;i++){
 const t=i/hz;U.time.value=t;waves.update(t);
 if(t<duration-3&&i%6===0){
   const rapid=Math.sin(.385*t)>.3;
   const az=t*(rapid?1.84:.176),k=.441*Math.sin(.63*t);
   N.set(Math.cos(az),k,Math.sin(az)).normalize();
   waves.strike(N,.208+.017*Math.sin(t*.917));starts++;
 }
 update();highest=Math.max(highest,U.ejections.value.length);
 peak=Math.max(peak,mesh.count+drops.count);
 water=Math.max(water,U.releasing.value);
 for(const time of previous){
   const age=t-time;
   if(!U.ejections.value.some(r=>r.t===time)){
     if(age<2.681-1e-7)failed++;
     ends++;
   }
 }
 previous.clear();
 for(const site of U.ejections.value){
   previous.add(site.t);
   if(!clock.has(site.t)){count++;clock.set(site.t,true)}
   if(!U.pulses.value.some(px=>px.w===site.t))legacy++;
 }
 if(drops.count>maxJets*6||mesh.count>maxJets||U.releasing.value>maxJets)bad++;
 for(let k=0;k<mesh.count;k++){
   mesh.getMatrixAt(k,m);
   const r=neck.getX(k),dist=neck.getY(k),height=neck.getZ(k),cut=neck.getW(k);
   const point=p.set(0,r*(dist+height),0).applyMatrix4(m);
   if(!Number.isFinite(point.length()+cut)||r<.001||height<.804)bad++;
   if(dist>=cut)breaks++;else returns++;
   nearest=Math.min(nearest,6.19+p.y);
 }
}
console.log({duration,hz,starts,count,ends,highest,peak,water,breaks,returns,legacy,nearest,failed,bad});
if(bad||failed||legacy<10||count!==ends||highest>8||nearest<=0||!breaks||!returns)process.exitCode=1;
