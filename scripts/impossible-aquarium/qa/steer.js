// Stress the return camera from positions near each visitor and throughout
// the water column. Distance and angular travel are measured in metres/s
// and degrees/s before the reduced-motion overrides.
import {passages} from './src/paths.js';
import {nextSwim} from './src/returns.js';
import {rng} from './src/base.js';
const lanes=await passages(),R=rng(31415);
const starts=[v(.173,-5.747,1.134),v(-2.09,-2.42,2.28),v(1.51,-1.4,-3.622),v(-.12,-3.69,-1.61),v(-1.819,-1.699,.62),v(-2.47,-1.02,3.5),v(0,2,0),v(3,-.1,-3)];
for(let i=0;i<+(process.argv[3]||60);i++)starts.push(v(R(-6,6),R(-5,-.08),R(-6,6)));
const results=[];
for(let i=0;i<starts.length;i++){
 const start=lanes.near(starts[i]);
 for(const goal of ['den','crown','carrier','vault']){
   let begin=performance.now();
   const trip=nextSwim(w,lanes,start,goal);
   if(!trip)continue;
   let ms=performance.now()-begin;
   let maxomega=0,maxv=0,closest=1,margin=7,near='',maxf=0,closestEye=9;
   let prev,prevq,at=0;
   const dt=1/30;
   const cam=new T.PerspectiveCamera(50,1.67,.01,40);
   const {path,shot}=trip;
   for(let time=0;time<path.duration;time+=dt){
     const now=shot(time,1.67);
     const pos=now.pos,subject=path.at(path.metres(time));
     cam.position.copy(pos);cam.lookAt(now.aim);cam.updateMatrixWorld();
     const canopy=Math.min(w.garden.room(pos,.247),w.garden.room(subject,.247));
     const clearance=Math.min(d(pos),gap(pos),6-pos.length(),canopy);
     if(clearance<margin){margin=clearance;near=pt(pos).join('/')+'@'+round(time)+'='+[d(pos),gap(pos),6-pos.length()].map(round).join('/')}
     closest=Math.min(pos.distanceTo(subject),closest);
     closestEye=Math.min(closestEye,pos.distanceTo(now.aim));
     if(prev){
       let speed=prev.pos.distanceTo(pos)/dt;
       let spin=prevq.angleTo(cam.quaternion)*180/Math.PI/dt;
       if(spin>maxomega){maxomega=spin;at=time}
       maxv=Math.max(speed,maxv);maxf=Math.max(maxf,Math.abs(prev.fov-now.fov)/dt);
     }
     prev=now;prevq=cam.quaternion.clone();
   }
   results.push({i,goal,start:pt(start),t:path.duration,v:maxv,spin:maxomega,fov:maxf,at,closest,margin,ms,near});
 }
}
const crit=o=>o.spin>85||o.v>1.58||o.margin<.07||o.closest<.175;
const out=z=>Object.entries(z).map(([k,v])=>k+'='+(typeof v==='number'?round(v):v)).join(' ');
const set=results.filter(crit);console.log(results.length+' trips, '+set.length+' steep turns, sprints or tight squeezes');
for(const z of results.filter(crit).slice(0,8))console.log(out(z));
console.log('worst');for(const z of results.sort((a,b)=>b.spin-a.spin).slice(0,3))console.log(out(z));
for(const prop of ['spin','v','closest','margin','ms','fov']){
 const a=results.map(z=>z[prop]).sort((a,b)=>a-b);
 console.log(prop,[0,.05,.5,.95,1].map(p=>round(a[Math.floor(p*(a.length-1))])));
}
