// Load the packed release. Cast back along each decoded animal's own
// axis at the distant stone and through four states of erosion.
import assert from 'node:assert/strict';
import {waveforms} from './src/polypary.js';
const {patches,room,count}=w.garden;
const fine=r.display;
const unit=.177,cell=(x,y,z)=>x*65536+y*256+z;
const a=v(),b=v(),c=v(),low=v(),high=v(),scratch=v();
const floor=x=>Math.floor(x/unit);
// Each refinement has its own triangle ordering. In particular, the
// ledge by the nudibranch has extra subdivisions and transition faces.
// Bound both ends of the deformation on the triangles actually drawn.
function indexSurface(mesh,indices){
 const boxes=new Map();
 const {position,rounded}=mesh.attributes;
 const triangles=indices.array;
 function load(p,i,f){
    p.fromBufferAttribute(position,i);
    if(rounded&&f)p.addScaledVector(scratch.fromBufferAttribute(rounded,i),f);
    return p;
 }
 for(let i=0;i<triangles.length;i+=3){
    low.setScalar(Infinity);high.setScalar(-Infinity);
    for(let j=i;j<i+3;j++){
       load(a,triangles[j],0);
       low.min(a);high.max(a);
       if(rounded){
          load(a,triangles[j],1);
          low.min(a);high.max(a);
       }
    }
    low.addScalar(-.019);high.addScalar(.019);
    for(let x=floor(low.x);x<=floor(high.x);x++)for(let y=floor(low.y);y<=floor(high.y);y++)for(let z=floor(low.z);z<=floor(high.z);z++){
       const k=cell(x,y,z);
       let box=boxes.get(k);
       if(!box)boxes.set(k,box=[]);
       box.push(i);
    }
 }
 return {boxes,load,idx:triangles};
}
const far=indexSurface(r.geo,r.geo.index);
const near=indexSurface(fine,fine.nearIndex||fine.index);
const weights=fine.nearIndex?[0,.25,.5,.75,1]:[0,1];
const q=v(),base=v(),axis=v(),ray=new T.Ray();
const scale=new T.Vector3(),turn=new T.Quaternion(),mat=new T.Matrix4();
let checks=0,detached=0,lost=0,hidden=0,between=0,min=1,max=-1;
for(let k=0;k<patches.length;k++){
 const patch=patches[k];
 let off=0,hole=0,from=1,to=-1;
 const cloud=patch.levels[0].m.geometry.attributes.position;
 let foot=0,tip=0;
 for(let j=0;j<cloud.count;j++){
    foot=Math.min(foot,cloud.getY(j));
    tip=Math.max(tip,cloud.getY(j));
 }
 for(const {m} of patch.levels){
   for(const attr of ['position','normal','tissue','dye','cord','rest','gauze']){
     const a=m.geometry.attributes[attr];if(a)assert.ok(a.array.every(Number.isFinite));
   }
 }
 for(let j=0;j<patch.count;j++){
   mat.fromArray(patch.full,j*16).decompose(base,turn,scale);
   axis.set(0,1,0).applyQuaternion(turn);
   const key=cell(floor(base.x),floor(base.y),floor(base.z));
   const radius=patch.centres[4*j+3],burial=Math.min(.0037,radius*.077);
   ray.origin.copy(base).addScaledVector(axis,.025);
   ray.direction.copy(axis).negate();
   for(const weight of weights){
     let gap=Infinity;
     const {boxes,load,idx}=weight?near:far;
     const bin=boxes.get(key);
     assert.ok(bin);
     for(const t of bin){
        load(a,idx[t],weight);load(b,idx[t+1],weight);load(c,idx[t+2],weight);
        if(!ray.intersectTriangle(a,b,c,true,q))continue;
        const dist=q.sub(base).dot(axis);
        if(Math.abs(dist-burial)<Math.abs(gap-burial))gap=dist;
     }
     checks++;
     if(!Number.isFinite(gap)){lost++;hole++;continue}
     if(weight===0&&Math.abs(gap-burial)>.00092)between++;
     const contact=gap-foot*scale.y;
     if(contact<0){detached++;off++;if(detached<=7)console.log('open',k,j,pt(base),weight,round(contact*1000))}
     if(gap>tip*scale.y)hidden++;
     const local=gap-burial;
     from=Math.min(from,local);to=Math.max(to,local);
   }
   q.fromArray(patch.centres,4*j);
   assert.ok(room(q,.075)<0,'broad-phase omission');
 }
 console.log(waveforms[k],patch.count,'height error mm',round(from*1000),round(to*1000),'off',off,'misses',hole);
 min=Math.min(min,from);max=Math.max(max,to);
}
console.log({count,checks,detached,lost,hidden,between,min,max});
assert.equal(checks,count*weights.length);
assert.equal(detached+lost+hidden+between,0);
