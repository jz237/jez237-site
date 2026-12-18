// One additional ring of triangles is enough to round the sharp seams
// left by decimation. The original surface stays available for placement,
// collision tests, the shadow bake and every distant view.
import * as T from 'three';
import {v,rng} from './base.js';
export function erode(raw,order){
 const idx=raw.index.array,base=raw.attributes.position.count;
 // Each edge of the two closed shells occurs twice.
 const count=base+idx.length/2,p=new Float32Array(count*3),n=p.slice();
 p.set(raw.attributes.position.array);n.set(raw.attributes.normal.array);
 const ao=new Uint8Array(count);ao.set(raw.attributes.occ.array);
 const sum=new Float32Array(count*3),valence=new Uint8Array(base);
 const fine=new Uint32Array(idx.length*4);
 const bound=new Float32Array(count).fill(.0057);
 const track=new Map(),r=rng(294);
 let next=base,byte=0;
 function divide(i,j,k){
   const key=i<j?i*base+j:j*base+i;
   let t;
   if(order){
     let scale=1,d=0,value;
     do{
       value=order[byte++];
       if(value===undefined||scale>2097152)throw Error('Bad edge stream');
       d+=(value&127)*scale;scale*=128;
     }while(value&128);
     if(d)t=next-d;
   }else t=track.get(key);
   if(t===undefined){
     t=next++;
     if(!order)track.set(key,t);
     for(let axis=0;axis<3;axis++){
       p[3*t+axis]=.5*(p[3*i+axis]+p[3*j+axis]);
       n[3*t+axis]=.5*(n[3*i+axis]+n[3*j+axis]);
     }
     ao[t]=(ao[i]+ao[j]+1)>>1;
   }
   for(let a=0;a<3;a++){
     sum[3*t+a]+=p[3*k+a]-p[3*t+a];
     sum[3*i+a]+=p[3*j+a]-p[3*i+a];
   }
   valence[i]++;
   return t;
 }
 const a=v(),b=v(),c=v(),e=v(),f=v(),normal=v();
 for(let j=0;j<idx.length;j+=3){
   const x=idx[j],y=idx[j+1],z=idx[j+2];
   const u=divide(x,y,z),v=divide(y,z,x),w=divide(z,x,y);
   const o=j*4;
   fine[o]=x;fine[o+1]=u;fine[o+2]=w;
   fine[o+3]=u;fine[o+4]=y;fine[o+5]=v;
   fine[o+6]=v;fine[o+7]=z;fine[o+8]=w;
   fine[o+9]=u;fine[o+10]=v;fine[o+11]=w;
   // Limit all six displacements using the narrowest height of the
   // smaller faces. Extremely short edges can then never fold over.
   a.fromArray(p,3*x);b.fromArray(p,3*y);c.fromArray(p,3*z);
   e.subVectors(a,c);f.subVectors(b,c);
   const maxSide=Math.sqrt(Math.max(e.lengthSq(),f.lengthSq(),a.distanceToSquared(b)));
   const cap=.197*normal.crossVectors(e,f).length()/Math.max(1e-8,maxSide);
   for(const i of [x,y,z,u,v,w])bound[i]=Math.min(bound[i],cap);
 }
 if(next!==count)throw Error('Unpaired reef edges');
 const moved=new Float32Array(count*3);
 for(let i=0;i<count;i++){
   const j=3*i;
   normal.fromArray(n,j).normalize();
   a.fromArray(sum,j).multiplyScalar(i<base?.328/Math.max(1,valence[i]):.117);
   // A small irregularity breaks long rows of otherwise even facets.
   a.addScaledVector(normal,r(-.001163,.001163));
   const len=a.length();
   if(len>bound[i])a.multiplyScalar(bound[i]/len);
   a.toArray(sum,j);
   a.add(b.fromArray(p,j)).toArray(moved,j);
 }
 const soft=new Float32Array(count*3);
 for(let j=0;j<fine.length;j+=3){
    const x=3*fine[j],y=3*fine[j+1],z=3*fine[j+2];
    a.fromArray(moved,x);b.fromArray(moved,y);c.fromArray(moved,z);
    normal.crossVectors(b.sub(a),c.sub(a));
    normal.multiplyScalar(1/Math.sqrt(Math.max(1e-9,normal.length())));
    for(const i of [x,y,z]){soft[i]+=normal.x;soft[i+1]+=normal.y;soft[i+2]+=normal.z}
 }
 const detail=new Int8Array(count*3);
 for(let i=0;i<count;i++){
    const j=i*3;
    a.fromArray(n,j).normalize();
    normal.fromArray(soft,j).normalize();
    if(a.dot(normal)>.41)normal.lerp(a,.346).normalize();
    normal.multiplyScalar(127).round().toArray(detail,j);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(p,3));
 g.setAttribute('normal',new T.BufferAttribute(n,3));
 g.setAttribute('occ',new T.BufferAttribute(ao,1,true));
 g.setAttribute('rounded',new T.BufferAttribute(sum,3));
 g.setAttribute('refined',new T.BufferAttribute(detail,3,true));
 g.nearIndex=new T.BufferAttribute(fine,1);
 g.farIndex=raw.index;
 g.valence=valence;
 g.setIndex(g.farIndex);
 g.computeBoundingSphere();g.boundingSphere.radius+=.007;
 return g;
}
