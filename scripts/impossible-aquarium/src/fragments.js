import * as T from 'three';
import {v,up,col,put,sat,TAU,rng,clamp,mix} from './base.js';
import {MeshBatch,colonyShader} from './tissue.js';
import {bed} from './geology.js';
export function scatter(engine,stone){
 const B=new MeshBatch(),R=rng(28142),{pos,normals,ao}=stone;
 const groups=[],spawns=[],shader=colonyShader(engine.U);
 const shellPaint=[0xf6ddab,0xffe8c9,0x90654c,0xbd957e,0x836453,0xf1c795,0xceb19f].map(col);
 const polypPaint=[0xdd5e35,0x98bd4e,0xeca35e,0xe26474,0x8a4576,0xb9572d,0xcb3938,0x285c5b].map(col);
 const small=v(),a=v(),w=v(),n=v();
 for(let i=0;i<1220;i++){
   const x=R(-4.21,4.21),z=R(-3.19,2.69);
   if(x*x+z*z>13.||z>2.4&&Math.abs(x)<1.2)continue;
   const y=bed(x,z),gap=stone.distance(x,y,z);
   if(gap<.0||gap>.5&&R()<.69)continue;
   const p=v(x,y,z),size=R(.012,.057)*clamp(1.15-gap,.35,1);
   const color=shellPaint[Math.floor(R(0,shellPaint.length))];
   const rot=new T.Quaternion().setFromEuler(new T.Euler(R(-.37,.45),R(0,TAU),R(-.32,.26)));
   if(i%5===0){
     const m=14;
     for(let j=0;j<5;j++){
       const o=B.count;
       for(let k=0;k<m;k++){
         const t=j/4,l=.173*k-1.1;
         a.set(Math.sin(l)*t,(1-t*t)*.29+.059*(k%2)*t,Math.cos(l)*t-.4).multiplyScalar(1.51*size).applyQuaternion(rot).add(p);
         n.set(.31*Math.sin(l),.81+.16*(k%2),t*.77).applyQuaternion(rot).normalize();
         B.vertex(a,n,color,7,t,0,.5);
       }
       if(j)B.join(o-m,m,true);
     }
   }else if(i%6===0){
     const q=p.clone().add(v(size*.86,size*.34,size*1.7));
     B.tube([p,q,q.clone().addScaledVector(up,size*.35)],[size*.42,size*.33,size*.2],color,color,7,0,5);
   }else B.oval(p,v(size,size*.61,size*R(.51,1.67)),color,7,.1,5,3,rot);
 }
 // Colonial tunicates and small calcareous tubes occupy cracks between the show colonies.
 for(let k=0;k<1190;k++){
   const i=(R(0,pos.length/3)|0)*3;
   if(ao[i/3]<96||normals[i+1]<-.65)continue;
   const p=v().fromArray(pos,i),n=v().fromArray(normals,i);
   if(p.y<bed(p.x,p.z)-.02)continue;
   const color=polypPaint[Math.floor(R(0,polypPaint.length))],S=R(.026,.148);
   const u=v().crossVectors(n,v(.16,.98,-.17)).normalize(),w=v().crossVectors(n,u);
   const rot=new T.Quaternion().setFromUnitVectors(up,n);
   const d=Math.min(1.,Math.max(.087,ao[i/3]/255));
   let count=R(4,13),type=k%4;
   for(let j=0;j<count;j++){
     let s=S*R(.093,.302),t=j*2.41;
     const pt=p.clone().addScaledVector(u,Math.sin(t)*.64*S*Math.sqrt(j/count)).addScaledVector(w,Math.cos(t)*.66*S*Math.sqrt(j/count));
     const c=color.clone().multiplyScalar(R(.55,1.46)*d);
     if(type===0||type===3){
       let L=R(.9,2.71);
       B.oval(pt,v(s,s*L,s*.88),c,4,j*.04,5,3,rot);
     }else{
       const end=pt.clone().addScaledVector(n,s*R(1.04,2.9));
       B.tube([pt,end,end.clone().addScaledVector(n,s*.3)],[s*.62,s*.76,s*.57],c,c.clone().lerp(col(0xeee6b9),.54),6,0,5);
     }
   }
 }
 groups.push(put(engine.land,B.make(),shader,'Shell fragments and settlers'));
 return groups;
}
