// A stack of closed rings with separate index buffers for three distances.
// All three keep the same attachment, silhouette and local pigment coordinates.
import * as T from 'three';
import {v,put,up} from './base.js';

export function frame(n){
  const x=v().crossVectors(n,Math.abs(n.z)<.87?v(0,0,1):up).normalize();
  return [x,v().crossVectors(n,x).normalize()];
}

// The near mesh supplies smooth normals to the other two levels. Sum
// the same signed face areas in triangle order, with one temporary
// array, then write unit normals directly into signed bytes.
function bentNormals(points,faces){
 const f=new Float32Array(points.length),n=new Int8Array(points.length);
 for(let i=0;i<faces.length;i+=3){
   const a=3*faces[i],b=3*faces[i+1],c=3*faces[i+2];
   const x=points[b],y=points[b+1],z=points[b+2];
   const ax=points[a]-x,ay=points[a+1]-y,az=points[a+2]-z;
   const cx=points[c]-x,cy=points[c+1]-y,cz=points[c+2]-z;
   const dx=cy*az-cz*ay,dy=cz*ax-cx*az,dz=cx*ay-cy*ax;
   f[a]+=dx;f[a+1]+=dy;f[a+2]+=dz;
   f[b]+=dx;f[b+1]+=dy;f[b+2]+=dz;
   f[c]+=dx;f[c+1]+=dy;f[c+2]+=dz;
 }
 for(let i=0;i<n.length;i+=3){
   const x=f[i],y=f[i+1],z=f[i+2];
   const m=1/(Math.sqrt(x*x+y*y+z*z)||1);
   n[i]=Math.round(Math.fround(x*m)*127);
   n[i+1]=Math.round(Math.fround(y*m)*127);
   n[i+2]=Math.round(Math.fround(z*m)*127);
 }
 return new T.BufferAttribute(n,3,true);
}

// Allocate exactly one vertex stream per patch. The short storage formats
// leave positions in world metres for the map of open water.
export class Growth{
 constructor(capacity,uv=false,detail=false){
   this.p=new Float32Array(3*capacity);
   this.life=new Uint16Array(4*capacity);
   this.tint=new Uint16Array(3*capacity);
   this.count=0;
   this.table=Array.from({length:3},()=>[]);
   this.uv=uv;
   if(detail)this.local=new Int16Array(capacity*3);
 }
 sample(point,color,kind,t,motion,id,x=0,y=0,z=0){
   const half=T.DataUtils.toHalfFloat;
   const i=this.count++,j=i*3,k=i*4;
   const p=this.p,a=this.tint,f=this.life;
   p[j]=point.x;p[j+1]=point.y;p[j+2]=point.z;
   if(this.local){
     const local=this.local;
     local[j]=Math.round(32767*x);local[j+1]=Math.round(32767*y);local[j+2]=Math.round(32767*z);
   }
   if(this.uv){
     a[j]=65535*color.r;a[j+1]=65535*color.g;a[j+2]=65535*Math.min(1,color.b);
   }else{
     a[j]=half(color.r);a[j+1]=half(color.g);a[j+2]=half(color.b);
   }
   f[k]=half(kind);f[k+1]=half(t);f[k+2]=half(motion);f[k+3]=half(id);
 }
 close(start,around,medium,small){
   const height=(this.count-start)/around;
   // Leave an intentional open base where tissue overlaps its bony stalk.
   this.table[0].push([start,around,height,around]);
   this.table[1].push([start,around,height,...medium]);
   this.table[2].push([start,around,height,...small]);
 }
 index(level,cache){
   const spans=this.table[level];
   // Colonies can share the exact same ring connectivity even though
   // their living surfaces differ. The small key records every ring,
   // including selections of rows omitted at this viewing distance.
   const key=cache&&spans.length<96?this.count+' '+JSON.stringify(spans):null;
   if(key&&cache.has(key))return cache.get(key);
   const faces=spans.reduce((sum,[,,h,w,list])=>sum+6*w*((list?list.length:h)-1),0);
   const target=this.count<65535?new Uint16Array(faces):new Uint32Array(faces);
   let idx=0;
   for(const [start,around,height,width,list] of spans){
     const count=list?list.length:height;
     for(let j=1;j<count;j++){
       const a=start+(list?list[j-1]:j-1)*around,b=start+(list?list[j]:j)*around;
       for(let k=0;k<width;k++){
         const u=Math.round(k*around/width),t=Math.round((k+1)*around/width)%around;
         target[idx++]=a+u;target[idx++]=a+t;target[idx++]=b+t;
         target[idx++]=a+u;target[idx++]=b+t;target[idx++]=b+u;
       }
     }
   }
   const attribute=new T.BufferAttribute(target,1);
   if(key)cache.set(key,attribute);
   return attribute;
 }
 finish(root,shader,name,smallPixels,bigPixels,overflow=.04,cache){
   if(this.count*3!==this.p.length)throw Error('Incorrect ring count in '+name);
   const g=new T.BufferGeometry();
   g.nearIndex=this.index(0,cache);g.midIndex=this.index(1,cache);g.farIndex=this.index(2,cache);
   g.setIndex(g.nearIndex);
   g.setAttribute('position',new T.BufferAttribute(this.p,3));
   g.setAttribute('life',new T.Float16BufferAttribute(this.life,4));
   g.setAttribute('aCol',this.uv?new T.BufferAttribute(this.tint,3,true):new T.Float16BufferAttribute(this.tint,3));
   if(this.local)g.setAttribute('relief',new T.BufferAttribute(this.local,3,true));
   g.ranges=[smallPixels,bigPixels];
   g.setAttribute('normal',bentNormals(this.p,g.nearIndex.array));
   g.computeBoundingSphere();
   g.boundingSphere.radius+=overflow;
   const surface=put(root,g,shader,name);
   surface.userData.colony=true;
   g.setIndex(g.farIndex);
   return surface;
 }
}

// Projected diameter in pixels. The intermediate band keeps small mouths
// and thick corallite rims present while reducing the distant ring counts.
export function chooseGrowth(g,camera,pixels,quality,secondary){
 const sphere=g.boundingSphere;
 const d=Math.max(.053,camera.position.distanceTo(sphere.center)-.64*sphere.radius);
 const diameter=pixels*quality*sphere.radius/d;
 const [a,b]=g.ranges;
 let k=diameter>=(g.index===g.nearIndex?.874:1.)*b&&!secondary?2:
       diameter>=(g.index!==g.farIndex?.886:1.)*a?1:0;
 g.setIndex(k===2?g.nearIndex:k?g.midIndex:g.farIndex);
}
