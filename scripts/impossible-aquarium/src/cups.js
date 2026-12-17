// The small cups follow the spiral of a branch in instance order. Test
// contiguous groups against the camera, including the fully extended
// tentacles. Keep both the original order and the same level of detail.
import * as T from 'three';

const cache=new WeakMap(),stride=12;
function prepare(mesh){
 const matrices=mesh.instanceMatrix.array.slice(),colors=mesh.instanceColor.array.slice();
 const ranges=[],n=mesh.count,box=new T.Box3(),p=new T.Vector3();
 for(let i=0;i<n;i+=stride){
   const end=Math.min(i+stride,n);
   box.makeEmpty();
   let largest=0;
   for(let j=i;j<end;j++){
     const k=16*j;
     box.expandByPoint(p.fromArray(matrices,k+12));
     // Both the cup radius and rise are present in the instance matrix.
     for(let a=k;a<k+12;a+=4)largest=Math.max(largest,matrices[a]**2+matrices[a+1]**2+matrices[a+2]**2);
   }
   const sphere=box.getBoundingSphere(new T.Sphere());
   sphere.radius+=3.5*Math.sqrt(largest);
   ranges.push({sphere,i,end,on:true});
 }
 const record={matrices,colors,ranges};
 cache.set(mesh,record);
 return record;
}

export function trimCups(mesh,frustum){
 if(!frustum.intersectsSphere(mesh.boundingSphere))return;
 const {ranges,matrices,colors}=cache.get(mesh)||prepare(mesh);
 let dirty=false;
 for(const r of ranges){
   const on=frustum.intersectsSphere(r.sphere);
   if(on!==r.on){dirty=true;r.on=on}
 }
 if(!dirty)return;
 const ma=mesh.instanceMatrix,ca=mesh.instanceColor;
 let n=0;
 for(const r of ranges){
   if(!r.on)continue;
   const stop=r.end;
   for(let j=r.i;j<stop;j++,n++){
     for(let k=0;k<16;k++)ma.array[16*n+k]=matrices[16*j+k];
     for(let k=0;k<3;k++)ca.array[3*n+k]=colors[3*j+k];
   }
 }
 mesh.count=n;
 if(n){
   ma.clearUpdateRanges();ca.clearUpdateRanges();
   ma.addUpdateRange(0,16*n);ca.addUpdateRange(0,3*n);
   ma.needsUpdate=ca.needsUpdate=true;
 }
}
