// Closest approach of the moving pectoral to each segment of a walking
// leg and to a swept volume enclosing the cleaner's abdomen and tail.
// Transform the bent upper fin rays into the shrimp's local coordinates.
import {station} from './src/shrimp.js';
import {smooth,clamp} from './src/base.js';
const {update,gait,cleaner}=station(w);
const {tang}=L,{position,feature}=tang.fins.geometry.attributes,U=tang.uniforms;
const ta=new T.Quaternion(),axis=v(),delta=v(),org=v(),point=v(),rays=[];
const body=[[v(.33,.04,0),v(.037,.02,0),.083],[v(.037,.02,0),v(-.222,-.016,0),.079],
 [v(-.222,-.016,0),v(-.426,-.104,0),.046],[v(-.426,-.104,0),v(-.56,-.18,0),.019]];
for(let i=0;i<position.count;i++){
 if(feature.getX(i)===8&&feature.getW(i)>0)rays.push([feature.getY(i),feature.getZ(i),v().fromBufferAttribute(position,i)]);
}
let N=0,collide=0,legs=0,worst=100,hits=[],low=100;
const twist=(u,j,p,P,fold)=>{
 const {sin,cos}=Math;
 const phase=U.finBeat.value,stop=U.brake.value,vel=U.speed.value,bend=U.bend.value;
 const y0=-.018+.049*(u-.5),pivot=.194-.00436-.39*(y0+.018);
 const angle=phase+.107+.312*stop+.97*bend-j*(.91+.673*(1.-u));
 const twist=cos(angle-.341),grip=.5+.5*twist;
 const spread=.021+.323*stop+.086*vel+.025+(.263+.189*stop+.17*vel)*sin(angle)+.19*bend;
 const cup=(.152+.241*grip)*(u-.537)*twist+.143*sin(angle+u*2.61)*j;
 const theta=mix(spread+cup,-.119+.119*sin(angle)+.51*cup,fold);
 const arm=Math.max(0,pivot-p.x),rise=arm*.358;
 const pitch=mix(.177*twist+.13*sin(angle+1.73*u)+.114*bend,-.564+.107*twist,fold);
 const dy=p.y-y0,feather=1.-j*(1.-grip)*(.283+.33*vel);
 const ahead=arm*cos(pitch)+dy*sin(pitch);
 const x=p.x+arm-ahead*cos(theta)+rise*sin(theta),z=p.z+ahead*sin(theta)+rise*(cos(theta)-1.);
 P.set(x,y0+dy*feather+arm*sin(pitch),z);
 if(x<.192){
   const ai=clamp((.192-x)*32.,0,23.999),a=ai|0,t=ai-a;
   const q=U.vertebrae.value,A=q[a],B=q[a+1];
   const X=mix(A.z,B.z,t),Z=mix(A.w,B.w,t),m=z/Math.sqrt(X*X+Z*Z);
   P.x=mix(A.x,B.x,t)-m*Z;P.z=mix(A.y,B.y,t)+m*X;
 }
 return P.multiplyScalar(tang.size/cleaner.root.scale.x).applyQuaternion(ta).add(org);
};
const segments=body.slice();
for(const leg of gait.legs)for(let k=1;k<5;k++)segments.push([leg.points[k-1],leg.points[k],[0,.01,.007,.006,.003][k]]);
const shift=Number(process.env.BEAT)||0;
for(let i=0;i<=60*24;i++){
 const t=179+i/60,e=t+shift;
 w.U.time.value=e;w.U.film.value=t;
 L.update(t,e,1/60,i===0,true);update(t,e,1/60,i===0);
 if(t<181.45||t>200.32)continue;
 ta.copy(cleaner.q).invert();
 org.copy(tang.p).sub(cleaner.p).applyQuaternion(ta).divideScalar(cleaner.root.scale.x);
 ta.multiply(tang.q);
 let best=100,k0;
 const fold=Number.isFinite(U.care?.value)?U.care.value:0;
 for(const [u,j,p] of rays){
   twist(u,j,p,point,fold);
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
