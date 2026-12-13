// A stack of closed rings with separate index buffers for three distances.
// All three keep the same attachment, silhouette and local pigment coordinates.
import * as T from 'three';
import {v,put,up} from './base.js';

export function frame(n){
  const x=v().crossVectors(n,Math.abs(n.z)<.87?v(0,0,1):up).normalize();
  return [x,v().crossVectors(n,x).normalize()];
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
 index(level){
   const spans=this.table[level];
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
   return new T.BufferAttribute(target,1);
 }
 finish(root,shader,name,smallPixels,bigPixels,overflow=.04){
   if(this.count*3!==this.p.length)throw Error('Incorrect ring count in '+name);
   const g=new T.BufferGeometry();
   g.nearIndex=this.index(0);g.midIndex=this.index(1);g.farIndex=this.index(2);
   g.setIndex(g.nearIndex);
   g.setAttribute('position',new T.BufferAttribute(this.p,3));
   g.setAttribute('life',new T.Float16BufferAttribute(this.life,4));
   g.setAttribute('aCol',this.uv?new T.BufferAttribute(this.tint,3,true):new T.Float16BufferAttribute(this.tint,3));
   if(this.local)g.setAttribute('relief',new T.BufferAttribute(this.local,3,true));
   g.ranges=[smallPixels,bigPixels];
   g.computeVertexNormals();g.computeBoundingSphere();
   g.boundingSphere.radius+=overflow;
   const f=g.attributes.normal.array;
   const n=new Int8Array(f.length);
   for(let i=0;i<n.length;i++)n[i]=Math.round(f[i]*127);
   g.setAttribute('normal',new T.BufferAttribute(n,3,true));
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
