// Sweep the notebook lens across independent starting phases and measure
// the projected outlines and clearance. Fin tips are sampled in their
// resting pose. Review their strokes and the moving sand in studies.mjs.
import {closeUp,stations} from './src/closeups.js';
import {station} from './src/shrimp.js';
import {clearance} from './src/surface.js';
const hz=Number(process.env.HZ)||15,phases=Number(process.env.MODES)||12;
const duration=Number(process.env.DURATION)||29;
L.groups.length=0; // Only the seven close fish and the shrimp affect the perch.
import {forest} from './src/forest.js';
w.mist=new T.Group();w.forest=forest(w);w.station=station(w);
const cam=new T.PerspectiveCamera(43,1,.0015,115),delta=v();
const src={silver:L.silver,copperband:L.copper,tang:L.tang,goby:L.goby,black:L.black,yellow:L.lemon,cleaner:w.station.cleaner,glass:w.station.tenant,pair:w.hosts.pair[0]};
const bad=[];
let frames=0,checks=0;
const output={};
for(const [name,f] of Object.entries(src)){
 if(process.env.ONLY&&!process.env.ONLY.includes(name))continue;
 const length=f.size??f.root.scale.x;
 const hull=[];
 if(f.size){
   // Convex support points along the thirty-two in-plane axes.
   for(const geo of [f.body.geometry,f.fins.geometry]){
     const pos=geo.attributes.position;
     const coords=Array.from({length:32},(_,i)=>[Math.cos(i*Math.PI/16),Math.sin(i*Math.PI/16)]);
     const edge=coords.map(()=>({max:-Infinity,id:-1}));
     for(let i=0;i<pos.count;i++){
       const x=pos.getX(i),y=pos.getY(i);
       for(let k=0;k<coords.length;k++){
         const d=x*coords[k][0]+y*coords[k][1];
         if(d>edge[k].max){edge[k].max=d;edge[k].id=i}
       }
     }
     for(const id of new Set(edge.map(o=>o.id)))hull.push(v().fromBufferAttribute(pos,id));
   }
 }else for(const x of [-.432,.429])for(const y of [-.036,.079])hull.push(v(x,y,0));
 let air=100,eye=100,miss=0,peak=0,worst=null,floor=10;
 for(let s=0;s<=phases;s++){
   const first=s?785.1813*s:stations[name];
   const camera=closeUp({w,e:first},name,true);
   w.yellowPerch=name==='yellow'?stations.yellow:null;
   for(let k=0;k<=duration*hz;k++){
     const e=first+k/hz,t=camera.cue(e);
     w.U.time.value=e;w.U.film.value=t;
     L.update(t,e,k?1/hz:0,!k,!k);
     if(!f.size)w.station.update(t,e,k?1/hz:0,!k);
     const ratio=k%2?390/844:16/9;
     const {pos,aim,fov}=camera.view(ratio,e,1/hz,false);
     air=Math.min(air,-clearance(w.U,pos));eye=Math.min(eye,d(pos));floor=Math.min(floor,gap(pos));
     cam.position.copy(pos);cam.lookAt(aim);cam.fov=fov;cam.aspect=ratio;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
     let distance=0;
     for(const q of hull){
       const p=delta.copy(q).multiplyScalar(length).applyQuaternion(f.q).add(f.p).project(cam);
       distance=Math.max(distance,Math.abs(p.x),Math.abs(p.y));
       checks++;
     }
     if(distance>peak){peak=distance;worst=[s,round(e-first),round(ratio)]}
     if(!(distance<=1))miss++;
     frames++;
   }
 }
 output[name]={eye:round(eye),floor:round(floor),air:round(air),miss,peak:round(peak),worst};
 if(eye<.028||floor<.045||air<.15||miss)bad.push(name);
}
console.log(JSON.stringify({frames,checks,hz,duration,phases,output,bad},null,2));
if(bad.length)process.exitCode=1;
