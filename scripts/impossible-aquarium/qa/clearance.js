// Closest approach of the moving pectoral to each segment of a walking
// leg and to a swept volume enclosing the cleaner's abdomen and tail.
// Transform the bent upper fin rays into the shrimp's local coordinates.
import {paddlePoint} from './src/veils.js';
import {station} from './src/shrimp.js';
import {smooth,clamp} from './src/base.js';
const {update,gait,cleaner}=station(w);
const {tang}=L,{position,feature,mount}=tang.fins.geometry.attributes,U=tang.uniforms;
const ta=new T.Quaternion(),axis=v(),delta=v(),org=v(),point=v(),rays=[];
const body=[[v(.33,.04,0),v(.037,.02,0),.083],[v(.037,.02,0),v(-.222,-.016,0),.079],
 [v(-.222,-.016,0),v(-.426,-.104,0),.046],[v(-.426,-.104,0),v(-.56,-.18,0),.019]];
for(let i=0;i<position.count;i++){
 if(feature.getX(i)===8&&feature.getW(i)>0)rays.push([feature.getY(i),feature.getZ(i),v().fromBufferAttribute(position,i),v().fromBufferAttribute(mount,i)]);
}
let N=0,collide=0,legs=0,worst=100,hits=[],low=100;
const twist=(u,j,p,start,P,fold)=>{
 paddlePoint(P,U,1,u,j,p,start,fold);
 const {x,z}=P;
 if(x<.192){
   const ai=clamp((.192-x)*32.,0,23.999),a=ai|0,t=ai-a;
   const q=U.vertebrae.value,A=q[a],B=q[a+1];
   const X=mix(A.z,B.z,t),Z=mix(A.w,B.w,t),m=z/Math.sqrt(X*X+Z*Z);
   P.x=mix(A.x,B.x,t)-m*Z;P.z=mix(A.y,B.y,t)+m*X;
 }
 return P.multiplyScalar(tang.size/cleaner.root.scale.x).applyQuaternion(ta).add(org);
};
const base=body.map(([a,b])=>[a.clone(),b.clone()]);
const segments=body.slice();
for(const leg of gait.legs)for(let k=1;k<5;k++)segments.push([leg.points[k-1],leg.points[k],[0,.01,.007,.006,.003][k]]);
const shift=Number(process.env.BEAT)||0;
for(let i=0;i<=60*24;i++){
 const t=179+i/60,e=t+shift;
 w.U.time.value=e;w.U.film.value=t;
 L.update(t,e,1/60,i===0,true);update(t,e,1/60,i===0);
 if(t<181.45||t>200.32)continue;
 for(let k=0;k<body.length;k++)for(let j=0;j<2;j++)cleaner.tail.point(body[k][j].copy(base[k][j]));
 ta.copy(cleaner.q).invert();
 org.copy(tang.p).sub(cleaner.p).applyQuaternion(ta).divideScalar(cleaner.root.scale.x);
 ta.multiply(tang.q);
 let best=100,k0;
 const fold=Number.isFinite(U.care?.value)?U.care.value:0;
 for(const [u,j,p,start] of rays){
   twist(u,j,p,start,point,fold);
   if(point.y<-.49||point.x<-.707||point.x>.59||Math.abs(point.z)>.61)continue;
   for(let k=0;k<segments.length;k++){
     const [a,b,r]=segments[k];
     axis.subVectors(b,a);delta.subVectors(point,a);
     delta.addScaledVector(axis,-clamp(axis.dot(delta)/Math.max(.000001,axis.lengthSq()),0,1));
     const d=(delta.length()-r)*96;
     if(k<4)low=Math.min(low,d);
     if(d<best){best=d;k0=k}
   }
 }
 if(best<0){
   collide++;
   if(k0>=4)legs++;
 }
 if(best<worst){
   hits.push([round(t),round(best),k0]);worst=best;
 }
 N++;
}
console.log({frames:N,rays:rays.length,collide,legs,worst:round(worst),body:round(low),hits:hits.slice(-5)});
if(collide||!Number.isFinite(worst)||!rays.length)process.exitCode=1;
