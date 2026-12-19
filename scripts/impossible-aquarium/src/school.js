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

// Each silverside occupies the four metre-wide cells touched by a
// half-metre margin in X and Z. The largest neighbour test is 47 cm.
// Bits retain the exact old traversal order even when a collision
// moves a fish into a new cell during the same pass.
export function neighbours(n){
 const stride=Math.ceil(n/32),bits=new Uint32Array(256*stride);
 const last=new Int16Array(n).fill(-1);
 function mark(i,cell){
   const offset=i>>>5,flag=1<<(i&31);
   const row=cell&240,x=(cell+1)&15;
   bits[cell*stride+offset]^=flag;
   bits[(row+x)*stride+offset]^=flag;
   bits[((cell+16)&255)*stride+offset]^=flag;
   bits[(((row+16)&255)+x)*stride+offset]^=flag;
 }
 function update(f){
   const {p,i}=f;
   const k=(Math.floor(p.x-.5)&15)|((Math.floor(p.z-.5)&15)<<4);
   if(last[i]===k)return;
   if(last[i]>=0)mark(i,last[i]);
   mark(i,k);last[i]=k;
 }
 function next(p,from,limit){
   const cell=(Math.floor(p.x)&15)|((Math.floor(p.z)&15)<<4);
   return nextBit(bits,cell*stride,from,limit);
 }
 return {update,next};
}

// Iterate in the same order whether we received an exact candidate
// row from the worker or use the synchronous spatial grid.
export function nextBit(bits,start,from,limit){
   let k=from>>>5;
   if(from>=limit)return limit;
   let word=bits[start+k]&(-1<<(from&31));
   while(!word){
     if((++k<<5)>=limit)return limit;
     word=bits[start+k];
   }
   return (k<<5)+31-Math.clz32(word&-word);
}

export function separate(w,group,actors,clear,snap,interpolate=false,pairs=null,tracks=null){
 const school=group.swimmers,radius=section[group.kind],grid=group.grid;
 const maxPass=snap?9:4;
 const stride=(school.length+31)>>5;
 // The worker swept an envelope larger than either fish's body.
 // Switch back to the live grid on any exceptional displacement.
 for(let pass=0;pass<maxPass;pass++){
   let any=false;
   for(let i=0;i<school.length;i++){
     const a=school[i];
     const broad=.475*a.size;
     const row=i*stride;
     for(let j=-actors.length;j<i;j=j< -1?j+1:pairs?nextBit(pairs,row,j+1,i):grid?grid.next(a.p,j+1,i):j+1){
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
         grid?.update(b);
       }
       if(pairs&&(tracks.moved(a)||(!fixed&&tracks.moved(b))))pairs=null;
       if(!snap&&pass===0){
         const toward=axis.dot(velocity.subVectors(a.vel,b.vel));
         if(toward<0.){
           const arrest=Math.min(-toward*.53,.21);
           a.vel.addScaledVector(axis,share*arrest);
           if(!fixed)b.vel.addScaledVector(axis,(share-1.)*arrest);
         }
       }
     }
     if(a.shifted)grid?.update(a);
   }
   if(!any)break;
   for(const f of school)if(f.shifted){
     clear(w,f.p,f.size*.37);
     if(pairs&&tracks.moved(f))pairs=null;
     f.shifted=false;
     grid?.update(f);
   }
 }
 // Change only the translation of the instance. Keep the instantaneous
 // roll of the silver shoal and the rate of the tail stroke independent.
 if(interpolate)return;
 const buffer=group.matrices;
 for(const f of school)f.p.toArray(buffer,16*f.i+12);
}
