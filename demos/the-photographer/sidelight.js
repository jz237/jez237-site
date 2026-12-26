import {Frustum,Matrix4} from 'three';

// One immutable set of transforms for the whole frame. Visible instances
// lead each run. Render just the prefix on the main lens, but keep the
// complete row for the sun, the reflected pavement and borrowed lenses.
// Never rewrite a GPU buffer in between views of the same exposure.
export function onFilm(mesh,items,accept=()=>true){
 const clip=new Frustum(),vp=new Matrix4();
 const g=mesh.geometry;
 if(!g.boundingBox)g.computeBoundingBox();
 const row=items.map(item=>({
  item,which:-1,box:g.boundingBox.clone().applyMatrix4(item.matrix).expandByScalar(.013)
 }));
 let view,n=0,full=0;
 const prepare=mesh.onBeforeRender;
 mesh.onBeforeRender=function(renderer,scene,cam){
  prepare.call(this,renderer,scene,cam);
  mesh.count=cam===view?n:full
 };
 mesh.onAfterRender=()=>{mesh.count=full};
 return camera=>{
  view=camera;
  if(view)clip.setFromProjectionMatrix(vp.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse));
  let dirty=false;
  for(const value of row){
   const next=!accept(value.item)?0:!view||clip.intersectsBox(value.box)?1:2;
   if(next!==value.which){dirty=true;value.which=next}
  }
  if(!dirty)return;
  full=0;
  for(let pass=1;pass<=2;pass++){
   for(const {which,item} of row){
    if(which!==pass)continue;
    mesh.setMatrixAt(full,item.matrix);
    if(item.color)mesh.setColorAt(full,item.color);
    full++
   }
   if(pass===1)n=full
  }
  mesh.count=full;mesh.visible=full>0;
  if(!full)return;
  mesh.instanceMatrix.needsUpdate=true;
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  mesh.computeBoundingSphere()
 }
}
