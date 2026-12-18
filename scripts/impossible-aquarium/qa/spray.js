// Sample free-flying liquid along the radial line between two centres.
// The length of a projected semiaxis bounds each side of the gap. The
// nearly joined lobes at the waterline are allowed to merge.
import {sites} from './src/crests.js';
import {reservoir} from './src/water.js';
import {beads} from './src/beads.js';
import {altitude} from './src/surface.js';
const {U}=w,update=beads(U,new T.Group()),waves=reservoir(U);
const {mesh}=update.flow,{drops}=update;
const {neck,bend}=mesh.geometry.attributes;
const hz=Number(process.env.HZ)||24,duration=Number(process.env.DURATION)||180;
const stroke=!!process.env.STROKE,low=!!process.env.FLOOR,rapid=!!process.env.RAPID;
const target=!!process.env.TARGET;
const scratch=v(),axis=v(),buffer=[];
const m=new T.Matrix4(),q=new T.Quaternion(),s=v(),p=v();
const space=()=>({p:v(),i:0,x:v(),y:v(),z:v(),height:0});
function radius(row,dir){
 return Math.hypot(dir.dot(row.x),dir.dot(row.y),dir.dot(row.z));
}
let total=0,minimum=1000,edge=10,negative=0,sides=0,both=0,maxOverlap=0,closest=[],through=0;
for(let j=0;j<=duration*hz;j++){
 const t=j/hz;
 waves.update(t);U.time.value=t;
 if(stroke&&j%5===0){
   const theta=rapid?Math.sin(t*.51)*.671+1.419*t:.474*t+.614*Math.sin(t*1.93);
   axis.set(.9*Math.cos(theta),.36*Math.sin(t*.7),Math.sin(theta)).normalize();
   if(low)axis.set(.44409*Math.cos(theta),-.89598,.44409*Math.sin(theta)).normalize();
   if(target){
     // Aim directly at a breaking wave, then trace narrow loops across it.
     const o=sites.find(k=>(t+1.-k.start+k.cycle)%k.cycle<k.length+1.247)||sites[1];
     const width=.153*Math.sin(t*.863);
     axis.copy(o.n).addScaledVector(o.a,width*Math.cos(t*2.56))
       .addScaledVector(o.b,width*Math.sin(t*2.56)).normalize();
   }
   waves.strike(axis,.169+.046*Math.sin(t*1.373));
 }
 update();
 let count=0;
 for(const model of [mesh,drops]){
   const large=model===mesh;
   for(let i=0;i<model.count;i++){
     model.getMatrixAt(i,m);m.decompose(p,q,s);
     if(large){
       if(neck.getY(i)<neck.getW(i)+.86)continue;
       p.addScaledVector(axis.set(0,1,0).applyQuaternion(q),neck.getX(i)*neck.getY(i));
       s.set(bend.getX(i),neck.getZ(i),bend.getY(i)).multiplyScalar(neck.getX(i)*(1.+Math.abs(bend.getZ(i))));
     }else if(model.geometry.attributes.tension.getX(i)>.04)continue;
     const f=buffer[count]??=space();
     f.p.copy(p);
     f.x.set(s.x,0,0).applyQuaternion(q);f.y.set(0,s.y,0).applyQuaternion(q);f.z.set(0,0,s.z).applyQuaternion(q);
     f.i=i;f.large=large;
     f.range=Math.max(s.x,s.y,s.z);
     f.height=p.length()-6.-altitude(U,axis.copy(p).normalize())-radius(f,axis);
     if(f.height<.002)continue;
     edge=Math.min(edge,p.y+6.19-radius(f,axis.set(0,1,0)));
     count++;
   }
 }
 for(let i=0;i<count;i++)for(let k=0;k<i;k++){
   const a=buffer[i],b=buffer[k];
   const dist=axis.subVectors(a.p,b.p).length();
   if(dist>.51)continue;
   total++;
   axis.normalize();
   const sum=radius(a,axis)+radius(b,axis);
   const delta=dist-sum;
   if(!Number.isFinite(delta))throw Error('non-finite support');
   if(delta<0){
     if(process.env.DEBUG&&negative<6)console.log({t,sizes:[a.range,b.range],dist,drops:[a.i,b.i],indices:[a.large,b.large],user:U.ejections.value.filter(o=>o.point.distanceTo(scratch.copy(a.p).normalize())<.244).map(o=>[o.t,pt(o.point)])});
     negative++;
     if(a.large||b.large)sides++;else both++;
     if(dist<sum*.616)through++;
     maxOverlap=Math.max(maxOverlap,1.-dist/sum);
   }
   if(delta<minimum){
     closest=[round(t),a.i,b.i,pt(a.p),pt(b.p),a.large,b.large];minimum=delta;
   }
 }
}
console.log({hz,duration,stroke,target,total,edge,negative,sides,both,through,maxOverlap,minimum,closest});
if(!total||negative||edge<=0||!Number.isFinite(minimum))process.exitCode=1;
