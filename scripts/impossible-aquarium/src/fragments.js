import * as T from 'three';
import {v,up,col,put,sat,TAU,rng,clamp,mix} from './base.js';
import {MeshBatch,colonyShader} from './tissue.js';
import {bed} from './geology.js';
import {beach} from './shells.js';
export function scatter(engine,stone){
 let B;
 const denPoint=v(-2.84,-2.57,2.17);
 const R=rng(28142),{pos,normals,ao}=stone;
 const groups=[],zones=new Map(),shader=colonyShader(engine.U);
 function zone(x,z,h){
   const key=[Math.floor((x+4.5)/3),z<0?0:1,h].join('_');
   if(!zones.has(key))zones.set(key,new MeshBatch(true));
   B=zones.get(key);
 }
 const shellPaint=[0xf6ddab,0xffe8c9,0x90654c,0xbd957e,0x836453,0xf1c795,0xceb19f].map(col);
 const polypPaint=[0xdd5e35,0x98bd4e,0xeca35e,0xe26474,0x8a4576,0xb9572d,0xcb3938,0x285c5b].map(col);
 const lay=beach(stone,engine.mobile);
 function vase(root,upward,width,height,color,wide,seed){
   const U=v().crossVectors(upward,Math.abs(upward.x)<.79?v(1,0,0):v(0,0,1)).normalize();
   const V=v().crossVectors(upward,U).normalize();
   const wall=col(0xf7c895),throat=color.clone().multiplyScalar(.034);
   const N=wide?14:7;
   const rings=wide?[[0,.57],[.38,.74],[.77,.93],[.961,1],[1,.89],[.98,.58],[.81,.45],[.53,.0]]:[[0,.62],[.8,.99],[1,.85],[1,.62],[.72,.0]];
   const radial=v(),p=v(),q=v();
   for(let j=0;j<rings.length;j++){
     const [h,r]=rings[j],m=B.count;
     const lip=j>=rings.length-4&&j<rings.length-2;
     for(let f=0;f<N;f++){
       let az=f*TAU/N,flute=Math.cos(6*az+seed*2.73);
       radial.copy(U).multiplyScalar(Math.cos(az)).addScaledVector(V,Math.sin(az));
       p.copy(root).addScaledVector(radial,r*width*(1.+.069*flute)).addScaledVector(upward,(h+.029*h*flute)*height);
       p.addScaledVector(V,width*.41*h*h*Math.cos(seed*6.28));
       q.copy(radial).multiplyScalar(j>=rings.length-3?-1:1);
       q.addScaledVector(upward,lip?2.01:-.17).normalize();
       const hue=j>=rings.length-2?throat:color.clone().lerp(wall,lip?.49:.093).multiplyScalar(.62+.41*h+.096*flute);
       B.vertex(p,q,hue,6,h,0,seed);
     }
     if(j)B.join(m-N,N);
   }
 }
 for(let i=0;i<1220;i++){
   const x=R(-4.21,4.21),z=R(-3.19,2.69);
   if(x*x+z*z>13.||z>2.4&&Math.abs(x)<1.2)continue;
   const y=stone.sandTop(x,z),gap=stone.distance(x,y,z);
   if(gap<.0||gap>.5&&R()<.69)continue;
   zone(x,z,0);
   const p=v(x,y,z),size=R(.012,.057)*clamp(1.15-gap,.35,1);
   const color=shellPaint[Math.floor(R(0,shellPaint.length))];
   lay(B,i,p,size,color);
   // Keep subsequent colonies independent of the grain model.
   R();R();R();if(i%5&&i%6)R();
 }
 // On the quieter lee of the shelf small fragments collect in curves
 // left by the previous tide. Keep their random sequence independent.
 const bedR=rng(312035);
 for(let i=0;i<114;i++){
   const t=bedR(0,1.),z=-3.25+t*1.56+bedR(-.18,.18);
   const x=(i%3===0?.275:-.964)+.17*Math.cos(t*10)+bedR(-.21,.22);
   const y=stone.sandTop(x,z);
   if(stone.distance(x,y,z)<.02||Math.hypot(x,y,z)>5.628)continue;
   zone(x,z,0);
   const size=.008+bedR()**2*.043;
   lay(B,i+3171,v(x,y,z),size,shellPaint[i%shellPaint.length]);
 }
 // Colonial tunicates and small calcareous tubes occupy cracks between the show colonies.
 for(let k=0;k<1190;k++){
   const i=stone.siteIndex(R);
   if(ao[i/3]<96||normals[i+1]<-.65)continue;
   const p=v().fromArray(pos,i),n=v().fromArray(normals,i);
   if(p.y<bed(p.x,p.z)-.02)continue;
   zone(p.x,p.z,p.y<-1.6?0:1);
   const color=polypPaint[Math.floor(R(0,polypPaint.length))],S=R(.026,.148);
   const u=v().crossVectors(n,v(.16,.98,-.17)).normalize(),w=v().crossVectors(n,u);
   const rot=new T.Quaternion().setFromUnitVectors(up,n);
   const d=Math.min(1.,Math.max(.087,ao[i/3]/255));
   let count=R(4,13),type=k%4;
   for(let j=0;j<count;j++){
     let s=S*R(.093,.302),t=j*2.41;
     const pt=p.clone().addScaledVector(u,Math.sin(t)*.64*S*Math.sqrt(j/count)).addScaledVector(w,Math.cos(t)*.66*S*Math.sqrt(j/count));
     const c=color.clone().multiplyScalar(R(.55,1.46)*d);
     const inCleft=pt.distanceToSquared(denPoint)<.76;
     const detailed=inCleft||Math.abs(pt.x-1.361)<.616&&Math.abs(pt.y+1.841)<.58&&Math.abs(pt.z-1.37)<.565||Math.abs(pt.z+3.277)<.37&&Math.abs(pt.y+1.426)<.34&&Math.abs(pt.x-1.4)<.48;
     // Keep the small clear patch of goniopora free of competitors.
     const garden=Math.hypot(pt.x-1.34,pt.y+1.857,pt.z-1.34);
     const cleft=inCleft&&pt.distanceToSquared(denPoint)<.169;
     const crevice=cleft||pt.x<-.96&&pt.x>-1.72&&Math.hypot(pt.y+3.34,pt.z-2.762)<.204;
     if(type===0||type===3){
       let L=R(.9,2.71);
       if(garden<.192||crevice)continue;
       if(detailed)vase(pt,n,s*.81,s*L,c,true,j*.17);
       else B.oval(pt,v(s,s*L,s*.88),c,4,j*.04,7,4,rot);
     }else{
       const h=s*R(1.04,2.9);
       if(garden<.192||crevice)continue;
       vase(pt,n,s*.71,h,c,detailed,j*.15);
     }
   }
 }
 for(const [k,batch] of zones){
   groups.push(put(engine.land,batch.make(),shader,'Shell fragments and settlers '+k));
 }
 return groups;
}
