// Locate a substrate for each member of a small cluster. A group
// arranged on one tangent plane can hover several centimetres above
// a sloping ledge. Bin only the triangles within reach of the holdfast.
import * as T from 'three';
import {v} from './base.js';

export function footholds(stone){
 const {pos,normals}=stone,faces=stone.geo.index.array;
 const boxes=new Map(),span=.188,reach=.041;
 const cell=(x,y,z)=>x*16384+y*128+z;
 const ij=x=>Math.floor(x/span);
 const a=v(),b=v(),c=v(),lo=v(),hi=v();
 for(let i=0;i<faces.length;i+=3){
   a.fromArray(pos,faces[i]*3);b.fromArray(pos,faces[i+1]*3);c.fromArray(pos,faces[i+2]*3);
   lo.copy(a).min(b).min(c).addScalar(-reach).multiplyScalar(1/span).floor();
   hi.copy(a).max(b).max(c).addScalar(reach).multiplyScalar(1/span).floor();
   for(let x=lo.x;x<=hi.x;x++)for(let y=lo.y;y<=hi.y;y++)for(let z=lo.z;z<=hi.z;z++){
      const key=cell(x,y,z);
      let bin=boxes.get(key);
      if(!bin)boxes.set(key,bin=[]);
      bin.push(i);
   }
 }
 const beam=new T.Ray(),q=v(),p=v(),n=v(),axis=v(),bary=v(),scratch=v();
 const high=stone.display,indices=high?.nearIndex?.array,probe=new T.Ray();
 function rounded(out,i,k){
   return out.fromBufferAttribute(high.attributes.position,i)
      .addScaledVector(scratch.fromBufferAttribute(high.attributes.rounded,i),k);
 }
 function supported(bin,k){
   probe.origin.copy(p).addScaledVector(n,.013);probe.direction.copy(n).negate();
   for(let j=0;j<bin.length;j++){
     const offset=4*bin[j];
     for(let i=offset;i<offset+12;i+=3){
       rounded(a,indices[i],k);rounded(b,indices[i+1],k);rounded(c,indices[i+2],k);
       if(probe.intersectTriangle(a,b,c,true,q)&&p.distanceToSquared(q)<.0076**2)return true;
     }
   }
   return false;
 }
 return function settle(pt,normal,limit=reach,inside=false){
   const bin=boxes.get(cell(ij(pt.x),ij(pt.y),ij(pt.z)));
   if(!bin)return null;
   beam.origin.copy(pt).addScaledVector(normal,reach+.00001);
   beam.direction.copy(normal).negate();
   let best=limit*limit,found=false;
   for(let j=0;j<bin.length;j++){
     const i=bin[j],x=faces[i]*3,y=faces[i+1]*3,z=faces[i+2]*3;
     a.fromArray(pos,x);b.fromArray(pos,y);c.fromArray(pos,z);
     if(!beam.intersectTriangle(a,b,c,true,q))continue;
     const d=q.distanceToSquared(pt);
     if(d>=best)continue;
     T.Triangle.getNormal(a,b,c,axis);
     if(axis.dot(normal)<.216)continue;
     if(inside){
       const area=scratch.subVectors(a,c).cross(bary.subVectors(b,c)).length();
       const longest=Math.sqrt(Math.max(a.distanceToSquared(b),a.distanceToSquared(c),b.distanceToSquared(c)));
       if(area<longest*.0098)continue;
     }
     p.copy(q);best=d;found=true;
     T.Triangle.getBarycoord(q,a,b,c,bary);
     // A vertex is often shared by two sides of a very narrow cleft.
     // Root the animal slightly inside the chosen face in that case.
     if(inside&&Math.min(bary.x,bary.y,bary.z)<.027){
       p.lerp(scratch.addVectors(a,b).add(c).multiplyScalar(1/3),.192);
     }
     n.fromArray(normals,x).multiplyScalar(bary.x);
     n.addScaledVector(scratch.fromArray(normals,y),bary.y);
     n.addScaledVector(scratch.fromArray(normals,z),bary.z);
     n.lerp(axis,.382).normalize().lerp(normal,.228).normalize();
     if(n.dot(axis)<.892)n.lerp(axis,.64).normalize();
   }
   // Test the same axis against the rounded patch before rooting. This
   // rejects the few places where erosion takes away the supporting lip.
   if(found&&inside&&indices&&(!supported(bin,1)||!supported(bin,.5)))return null;
   return found?{p,n}:null;
 };
}
