import {Box3,Frustum,Matrix4} from 'three';
// The exposed side of Market runs between the two shop windows. Bake a
// second index run excluding faces that cannot face *any* eye in this box.
// No material changes and no re-upload while walking. The full original
// always casts the sun map and is also used by cameras outside the box.
const clip=new Frustum(),vp=new Matrix4();
const street=({x,y,z})=>Math.abs(x)<11&&Math.abs(y)<3.2&&z>-89&&z<16;
function side(co,axis){
 if(!axis)return 0;
 return axis>0?axis*(16-co):axis*(-89-co)
}
function prepare(mesh,marks){
 const g=mesh.geometry,p=g.attributes.position.array,n=g.attributes.normal.array;
 const ix=g.index.array,full=ix.length;
 const order=Array.from(ix);
 let cursor=0;
 for(const mark of marks){
  mark.first=order.length;
  for(;cursor<mark.limit;cursor+=3){
   const a=3*ix[cursor],b=3*ix[cursor+1],c=3*ix[cursor+2];
   const x=n[a],y=n[a+1],z=n[a+2];
   if(x===n[b]&&y===n[b+1]&&z===n[b+2]&&x===n[c]&&y===n[c+1]&&z===n[c+2]){
    const bound=11*Math.abs(x)-x*p[a]+3.2*Math.abs(y)-y*p[a+1]+side(p[a+2],z);
    if(bound<-.002)continue
   }
   order.push(a/3,b/3,c/3)
  }
  mark.last=order.length
 }
 if(cursor!==full)return;
 g.setIndex(order);g.setDrawRange(0,full);
 mesh.onBeforeShadow=()=>g.setDrawRange(0,full);
 mesh.onBeforeRender=(renderer,scene,eye)=>{
  clip.setFromProjectionMatrix(vp.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse));
  let lo=0,hi=marks.length-1;
  while(lo<=hi&&!clip.intersectsBox(marks[lo].box))lo++;
  if(lo>hi)return g.setDrawRange(0,0);
  while(hi>lo&&!clip.intersectsBox(marks[hi].box))hi--;
  if(!street(eye.position)){
   // An interior eye can still skip complete shops outside its frustum.
   // It needs both sides of the masonry on the elevations it can see.
   const start=lo===0?0:marks[lo-1].limit;
   return g.setDrawRange(start,marks[hi].limit-start)
  }
  g.setDrawRange(marks[lo].first,marks[hi].last-marks[lo].first)
 }
}

// Store only the extents and index offsets of the masonry from each
// consecutive shopfront. One contiguous draw even for a long diagonal.
export function elevation(batch){
 const marks=[];
 let previous=0;
 const flat=batch.flat;
 return {
  section(){
   const part=batch.parts.get(flat);
   if(!part||previous===part.p.length)return;
   const {p,ix}=part;
   const box=new Box3();
   for(;previous<p.length;previous+=3){
    const x=p[previous],y=p[previous+1],z=p[previous+2];
    box.min.x=Math.min(box.min.x,x);box.max.x=Math.max(box.max.x,x);
    box.min.y=Math.min(box.min.y,y);box.max.y=Math.max(box.max.y,y);
    box.min.z=Math.min(box.min.z,z);box.max.z=Math.max(box.max.z,z)
   }
   box.expandByScalar(.013);
   marks.push({box,limit:ix.length})
  },
  index(group){
   const mesh=group.children.find(o=>o.material===flat);
   if(mesh&&marks.length)prepare(mesh,marks)
  }
 }
}
