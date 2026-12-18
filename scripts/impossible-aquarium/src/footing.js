// Distances are millimetres in a frame tangent to the colony. A rock
// tile and all the planted feet use the same pair of triangles per cell.
import * as T from 'three';
import {v,up,TAU,col,smooth,rng} from './base.js';
const {sin,cos,sqrt,atan2}=Math;
export function foothold(w,bed,brush,material,index){
 const R=rng(4561+index),frame=new T.Group();
 const angle=index?5.52:3.23;
 frame.rotation.y=angle;
 frame.position.set(.034*cos(angle),0,-.034*sin(angle));
 frame.scale.setScalar(.001);
 bed.add(frame);
 const b=brush(w,'Coralline ledge',frame,material),N=36,heights=new Float32Array((N+1)**2);
 function level(x,z){
   const a=Math.floor(x),d=Math.floor(z),u=x-a,t=z-d;
   const k=a+18+(d+18)*(N+1);
   return u+t<=1?heights[k]*(1-u-t)+heights[k+1]*u+heights[k+N+1]*t:
    heights[k+N+2]*(u+t-1)+heights[k+1]*(1-t)+heights[k+N+1]*(1-u);
 }
 b.set(13,v(),.3+index);
 b.grid(N,N,(u,t)=>col(0x986864).multiplyScalar(R(.67,1.08)),(u,t)=>{
   const x=u*N-18,z=t*N-18,r=sqrt(x*x*.64+z*z);
   const skirt=smooth(10.2,14.8,r);
   const rim=r+.59*sin(x*.84)+.47*cos(z)+.35*sin(.37*z+.21*x);
   const rise=1.94*Math.exp(-.053*(x+5)**2-.103*(z-4)**2)+1.39*Math.exp(-.072*(x-6)**2-.066*(z+4)**2);
   const h=10.4+rise+.76*cos(.34*x+.58*z)+.38*sin(.53*x-.24*z)+R(-.21,.21)
      +skirt*(.62*sin(2.1*x+.81*z)+.67*cos(1.47*z-.42*x)+R(-.68,.68))
      -12.3*smooth(10.37,16.65,rim)-7.6*smooth(15.,18.,Math.max(Math.abs(x),Math.abs(z)));
   heights[Math.round(u*N)+Math.round(t*N)*(N+1)]=h;
   return v(x,h,z);
 },t=>t);
 b.finish();
 const body=brush(w,'Shore amphipod',frame,material);
 // The last three plates curl underneath the thorax.
 body.set(6,v(),.62+index);
 const ink=index?0x7e432c:0xaa6841;
 for(let j=0;j<9;j++){
   const t=j/8,h=1.29-.54*t;
   const center=v(1.84-5.43*t+.71*t**6,.18-1.43*t**3,.0);
   body.oval(center,.74-.17*t,h,.93-.42*t,ink,0,.07+.99*t*t,15);
   for(const d of [-1,1]){
     body.tube(s=>v(center.x-.34+.39*s*s,center.y+h*cos(s*2.37),d*(.91-.42*t)*sin(s*2.37)),.034,0xc59867,0,10,5);
     body.oval(v(center.x,.48-.76*t*t,d*(.89-.39*t)),.102,.088,.052,0x643c21,0,0,6);
   }
 }
 body.oval(v(2.53,.08,0),1.02,1.02,.934,ink,0,0,17);
 for(const side of [-1,1]){
   const eye=v(2.81,.4,.838*side);
   body.oval(eye,.37,.42,.171,0x281817,0,-.46,14);
   for(let j=0;j<25;j++){
     const r=sqrt(j/25);
     body.oval(v(eye.x+.29*cos(j*2.4)*r,eye.y+.32*sin(j*2.4)*r,(.84+.16*sqrt(1-r*r))*side),.069,.067,.043,j===4?0xf8e8c3:0x0f1211,0,0,5);
   }
   body.tube(t=>v(3.11+5.12*t,.28+2.1*t-2.6*t*t,side*(.41+2.49*t)),t=>.109-.091*t,0xffd694,t=>t*t,15,5);
   body.tube(t=>v(3.06+3.89*t,-.32-1.98*t,side*(.43+1.71*t)),t=>.096-.075*t,0xf0bc73,t=>t*t,10,5);
   body.tube(t=>v(-3.02-1.37*t,-1.18-.48*t,side*(.19+.64*t)),t=>.19-.156*t,ink,t=>t,5,6);
   for(let j=0;j<3;j++)body.tube(t=>v(-.69-.5*j-1.36*t,-.48-.38*Math.sin(t*2.46)-.52*t,side*(.41+.67*t)),t=>.124-.056*t,0xe7a368,t=>t,8,4);
 }
 // Feeding appendages fold inward in pairs beneath the head.
 for(const side of [-1,1]){
   body.set(6,v(),.62+index,side);
   for(let j=0;j<3;j++){
     body.tube(t=>v(2.51+.25*j+(.46+.34*j)*t,-.44-.27*j-(1.12-.16*j)*t+.31*t**3,
       side*(.52-.38*t*t+.13*j)),t=>(.156-.03*j)*(1.-.81*t),j===2?0xffcf8c:0x995838,t=>t*t,9,6);
   }
 }
 const shell=body.finish();
 // One dynamic mesh for all fourteen legs. The geometry has four short
 // tubular sections per leg with shared joint rings.
 const legs=[],limbs=brush(w,'Walking appendages',frame,material),sides=6;
 limbs.set(15,v(),0);
 for(let d of [-1,1])for(let j=0;j<7;j++){
   const x=2.04-.612*j;
   legs.push({x,d,j,lead:x*.512+(j<2?.4:0),points:Array.from({length:5},()=>v())});
   limbs.grid(sides,4,(u,t)=>col(t===.5?0xaa6534:t===1?0x774224:0xcd9c67),(u,t)=>v(cos(u*TAU),t,sin(u*TAU)),0);
 }
 const feet=limbs.finish(),g=feet.geometry;
 const {position,normal}=g.attributes;
 position.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage);
 g.boundingSphere.radius=30;
 const a=v(),b1=v(),axis=v(),temp=v(),before=v(),after=v(),dir=v(),centre=v();
 const ring=Array.from({length:sides+1},(_,i)=>[cos(i*TAU/sides),sin(i*TAU/sides)]);
 const width=[.133,.126,.104,.063,.031];
 function path(p,e){
   const time=e*(index?.53:.607)+index*2.67;
   const theta=time+.376*sin(time*2.0)+.062*sin(time*4.71);
   p.x=8.09*cos(theta);p.z=5.94*sin(theta);
   p.y=level(p.x,p.z);
   return p;
 }
 function pose(e){
   path(centre,e);
   dir.subVectors(path(after,e+.105),path(before,e-.105));dir.y=0;dir.normalize();
 }
 function step(p,e,l){
   pose(e);
   const forward=l.x+l.lead,side=l.d*(2.52+.33*cos(l.j));
   p.x=centre.x+forward*dir.x-side*dir.z;
   p.z=centre.z+forward*dir.z+side*dir.x;
   p.y=level(p.x,p.z);
 }
 const back=v(),next=v(),toes=legs.map(l=>l.points[4]);
 const shade=material.uniforms.podShade.value.image.data;
 function update(e){
   frame.visible=w.camera.position.distanceToSquared(bed.position)<.118;
   if(!frame.visible)return;
   const pace=3.63+.36*index;
   pose(e);
   shell.position.copy(centre);shell.position.y+=2.92+.12*sin(e*pace*TAU);
   shell.rotation.y=atan2(-dir.z,dir.x);
   shell.rotation.z=Math.atan2(after.y-before.y,Math.max(2.,before.distanceTo(after)))*.47;
   // Rasterize a tiny local contact map. It follows the planted legs
   // and softens under the raised thorax. The other reefs share the map.
   const offset=index*4096;
   shade.fill(0,offset,offset+4096);
   function occlude(x,z,spread,weight){
     const cx=(x+18)*64/36-.5,cz=(z+18)*64/36-.5;
     const r=spread*64/36;
     for(let y=Math.max(0,Math.floor(cz-r));y<=Math.min(63,cz+r);y++){
       for(let i=Math.max(0,Math.floor(cx-r));i<=Math.min(63,cx+r);i++){
         const f=1-((i-cx)**2+(y-cz)**2)/(r*r);
         if(f<=0)continue;
         const k=offset+y*64+i;
         shade[k]=Math.min(208,shade[k]+weight*f*f);
       }
     }
   }
   for(let j=-3;j<=3;j++)occlude(shell.position.x+j*dir.x,shell.position.z+j*dir.z,3.19,73);
   let k=0;
   for(const l of legs){
     const {d,j,x,points}=l,[hip,knee,ankle,wrist,toe]=points;
     const phase=e*pace+j*.413+d*.25,frac=phase-Math.floor(phase);
     const stride=smooth(.59,1,frac),lift=sin(Math.PI*stride);
     const at=e-frac/pace;
     step(back,at+.295/pace,l);step(next,at+1.295/pace,l);
     toe.lerpVectors(back,next,stride);
     toe.y=level(toe.x,toe.z)+lift*.94;
     occlude(toe.x,toe.z,1.28,179*(1.-.78*lift));
     l.contact=frac<.59;l.gap=toe.y-level(toe.x,toe.z);
     hip.set(x,-.45,d*.61).applyQuaternion(shell.quaternion).add(shell.position);
     knee.set(x+.41*l.lead,.04+.33*lift,d*1.74).applyQuaternion(shell.quaternion).add(shell.position);
     ankle.lerpVectors(knee,toe,.51);
     temp.set(l.lead*.49,.26,d*.73).applyQuaternion(shell.quaternion);
     ankle.add(temp);
     wrist.lerpVectors(ankle,toe,.62);wrist.y+=.17;
     for(let i=0;i<5;i++){
       axis.subVectors(points[Math.min(i+1,4)],points[Math.max(0,i-1)]).normalize();
       a.set(1,0,0).applyQuaternion(shell.quaternion);
       b1.crossVectors(axis,a).normalize();a.crossVectors(b1,axis);
       const q=points[i];
       for(const [c,s] of ring){
         temp.copy(a).multiplyScalar(c).addScaledVector(b1,s);
         normal.setXYZ(k,temp.x,temp.y,temp.z);
         position.setXYZ(k++,q.x+width[i]*temp.x,q.y+width[i]*temp.y,q.z+width[i]*temp.z);
       }
     }
   }
   material.uniforms.podShade.value.needsUpdate=true;
   normal.needsUpdate=position.needsUpdate=true;
 }
 function focus(p,t){
   path(p,t);p.y+=2.9;
   return p.multiplyScalar(.001).applyQuaternion(frame.quaternion).add(frame.position);
 }
 return {frame,legs,toes,focus,update,level};
}
