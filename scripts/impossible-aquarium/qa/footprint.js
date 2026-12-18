// Independent check against the actual triangle positions. Use only the
// outward flank and the gill plate on the cleaning side of the animal.
import {station} from './src/shrimp.js';
import {smooth} from './src/base.js';
const {gait,update}=station(w),F=L.tang,U=F.uniforms;
const geo=F.body.geometry,{position,feature}=geo.attributes;
const tris=[],moved=new Float32Array(3*position.count),anchors=[];
for(let i=0;i<position.count;i++){
 const f=feature.getX(i),x=position.getX(i),y=position.getY(i),z=position.getZ(i);
 if(![0,2,14].includes(f)||x<-.089||x>.384||z<.0||y<-.052)continue;
 anchors.push(i);
}
const tags=new Set(anchors);
for(let i=0;i<geo.index.count;i+=3){
  const list=Array.from(geo.index.array.subarray(i,i+3));
  if(list.every(k=>tags.has(k)))tris.push(list);
}
const beam=new T.Ray(v(),v(0,0,-1)),a=v(),b=v(),c=v(),q=v();
const gaps=[],extreme=[],byLeg={},worst={};
let bad=0,loss=0,peak=0;
const begin=performance.now();
for(let i=0;i<=25*60;i++){
 const t=178+i/60,e=t;
 w.U.time.value=e;w.U.film.value=t;
 L.update(t,e,1/60,i===0,true);update(t,e,1/60,i===0);
 if(t<183.45||t>198.4)continue;
 const variant=U.variant.value,phase=e*5.73+7.36*variant+.526*Math.sin(1.687*e+11.12*variant)+.24*Math.sin(e*.713+2);
 const vent=.5+.5*Math.sin(phase-1.93),draw=.5+.5*Math.sin(phase);
 const amount=.0006+.0139*vent*vent*(2.2-1.2*vent);
 for(const k of anchors){
   const f=feature.getX(k),u=feature.getY(k),h=feature.getZ(k);
   q.fromBufferAttribute(position,k);
   if(f===0){
      const cheek=smooth(.187,.35,q.x)*(1.-smooth(.404,.475,q.x))*(1.-smooth(-.06,.061,q.y))*(1.-smooth(.422,.482,q.x));
      q.z+=.0021*cheek*(.18+draw)*(1.-smooth(.41,.47,q.x));
      q.y-=cheek*.0021*draw;
   }else{
      const stroke=amount*Math.max(0,Math.sin(Math.PI*h))**.73;
      q.z+=stroke*(1-u)**2;
      q.x+=stroke*(.315+.17*vent)*(1-u);q.y-=.189*stroke*(1-u);
   }
   if(q.x<.192){
      const t=Math.min(23.999,(.192-q.x)*32),j=Math.floor(t),grid=U.vertebrae.value;
      const a=grid[j],b=grid[j+1],k=t-j;
      const c=a.z+(b.z-a.z)*k,s=a.w+(b.w-a.w)*k,r=q.z/Math.hypot(c,s);
      q.x=a.x+(b.x-a.x)*k-s*r;
      q.z=a.y+(b.y-a.y)*k+c*r;
   }
   q.multiplyScalar(F.size).toArray(moved,k*3);
 }
 for(const [index,leg] of gait.legs.entries()){
   if(leg.lift>.0001)continue;
   beam.origin.copy(leg.touch);beam.origin.z=.25;
   let surface=-10;
   for(const [i,j,k] of tris){
      a.fromArray(moved,3*i);b.fromArray(moved,3*j);c.fromArray(moved,3*k);
      if(beam.intersectTriangle(a,b,c,false,q))surface=Math.max(surface,q.z);
   }
   if(surface===-10){loss++;continue}
   const dz=(leg.touch.z-surface)*1000;
   if(!Number.isFinite(dz))throw Error('Lost finite position of the foot');
   gaps.push(Math.abs(dz));
   if(Math.abs(dz)>.49){
     bad++;byLeg[index]=(byLeg[index]||0)+1;
   }
   if(!worst[index]||Math.abs(dz)>Math.abs(worst[index][0]))worst[index]=[round(dz),round(t),...pt(leg.touch)];
   if(Math.abs(dz)>peak){
      extreme.push([round(dz),round(t),index,pt(leg.touch)]);
      peak=Math.abs(dz);
   }
 }
}
gaps.sort((a,b)=>a-b);
console.log('Absolute error in mm',Object.fromEntries([.5,.9,.95,.99,.999,1].map(k=>[k,round(gaps[Math.floor(k*(gaps.length-1))])])));
console.log(byLeg,JSON.stringify(worst));
console.log({samples:gaps.length,over:bad,missing:loss,seconds:round((performance.now()-begin)*.001),worst:extreme.slice(-4)});
if(loss||bad||gaps.length<4000)process.exitCode=1;
