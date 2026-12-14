// The school can compress against the cave roof and within a day shelter.
// Predict a neighbour entering the path of another, and let both fish
// steer. A final constraint keeps their trunks apart at the instant of a
// cut, when neither of them could have seen the other approach.
import {v,clamp} from './base.js';
const delta=v(),axis=v(),side=v(),velocity=v();
const section=[.063,.072,.094,.114,.097,.113,.113,.082,.126,.125,.087];

export function closest(a,b){
 // Closest pair on two finite, oriented centre lines. For nearly
 // parallel paths start around the midpoint of the shorter one.
 const left=a.heading,right=b.heading;
 delta.subVectors(a.p,b.p);
 const c=clamp(left.dot(right),-1,1);
 const h=delta.dot(left),g=delta.dot(right);
 const align=1-c*c;
 let t=align<.00042?.106*a.size:(g*c-h)/align;
 t=clamp(t,-.227*a.size,.392*a.size);
 const u=clamp(g+t*c,-.227*b.size,.392*b.size);
 t=clamp(u*c-h,-.227*a.size,.392*a.size);
 axis.copy(delta).addScaledVector(left,t).addScaledVector(right,-u);
 return axis.lengthSq();
}

export function anticipate(a,b,sep){
 // A speed-sensitive look-ahead makes the avoidance arc start early
 // enough to see in a close view. Leave the tail streamers free.
 const sx=section[a.kind]*a.size,sy=section[b.kind]*b.size;
 const radius=sx+sy;
 velocity.subVectors(a.vel,b.vel);
 delta.subVectors(a.p,b.p);
 const time=clamp(-velocity.dot(delta)/(.004+velocity.lengthSq()),0,b.root?.296:.214);
 side.copy(delta).addScaledVector(velocity,time);
 const gap=side.length();
 const margin=Math.max(radius*2.7,(a.size+b.size)*(b.root?.463:.389));
 if(gap>=margin||gap<=.00001)return;
 const alarm=1.-gap/margin;
 sep.addScaledVector(side,((b.root?.598:.286)+.071*Math.min(1.8,velocity.length()))*alarm*alarm/gap);
}

export function separate(w,group,actors,clear,snap){
 const school=group.swimmers,radius=section[group.kind];
 const maxPass=snap?9:4;
 for(let pass=0;pass<maxPass;pass++){
   let any=false;
   for(let i=0;i<school.length;i++){
     const a=school[i];
     const broad=.475*a.size;
     for(let j=-actors.length;j<i;j++){
       const fixed=j<0,b=fixed?actors[-j-1]:school[j];
       if(fixed&&!b.root.visible)continue;
       const loose=broad+.475*b.size;
       if(Math.abs(a.p.x-b.p.x)>loose||a.p.distanceToSquared(b.p)>loose*loose)continue;
       let gap=radius*a.size+section[b.kind]*b.size+.0028;
       const length2=closest(a,b);
       if(length2>gap*gap)continue;
       const length=Math.sqrt(length2);
       if(length>.00001)axis.multiplyScalar(1/length);
       else axis.set(.0,1,.037).normalize();
       const d=gap-length;
       if(d<.00014)continue;
       any=true;
       const share=fixed?1:b.size/(a.size+b.size);
       a.p.addScaledVector(axis,share*d);
       a.shifted=true;
       if(!fixed){
         b.p.addScaledVector(axis,(share-1.)*d);
         b.shifted=true;
       }
       if(!snap&&pass===0){
         const toward=axis.dot(velocity.subVectors(a.vel,b.vel));
         if(toward<0.){
           const arrest=Math.min(-toward*.53,.21);
           a.vel.addScaledVector(axis,share*arrest);
           if(!fixed)b.vel.addScaledVector(axis,(share-1.)*arrest);
         }
       }
     }
   }
   if(!any)break;
   for(const f of school)if(f.shifted){
     clear(w,f.p,f.size*.37);
     f.shifted=false;
   }
 }
 // Change only the translation of the instance. Keep the instantaneous
 // roll of the silver shoal and the rate of the tail stroke independent.
 const buffer=group.matrices;
 for(const f of school)f.p.toArray(buffer,16*f.i+12);
}
