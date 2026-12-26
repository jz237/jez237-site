import {Box3,Frustum,Matrix4,StaticDrawUsage,Vector3} from 'three';

// A sphere enclosing the length of a streetcar is also six metres high.
// With a long lens it can cover the entire finder even if the picture
// only contains sky. Intersect the actual extents before building the
// draw list. This is a second rejection test, not a change of detail.
export function cutToFrame(scene){
 const stock=[],off=[],vp=new Matrix4(),clip=new Frustum();
 const bound=new Box3(),ray=new Vector3();
 function limits(cam){
  // A long flat pavement can survive all six planes even when every
  // ray goes upward. Include the three axes of the box as well.
  const p=cam.projectionMatrix.elements;
  if(!cam.isPerspectiveCamera||p[2]||p[6]||!Number.isFinite(cam.far))return false;
  bound.makeEmpty().expandByPoint(ray.setFromMatrixPosition(cam.matrixWorld));
  vp.invert();
  for(let i=0;i<4;i++){
   ray.set(i&1?1:-1,i&2?1:-1,1).applyMatrix4(vp);
   bound.expandByPoint(ray)
  }
  bound.expandByScalar(.12);
  return true
 }
 scene.traverse(o=>{
  if(!o.isMesh||!o.frustumCulled||o.isInstancedMesh||o.isSkinnedMesh||o.isBatchedMesh)return;
  const g=o.geometry,p=g.attributes.position;
  if(!p||p.count<1120||g.morphAttributes.position||o.material.isShaderMaterial)return;
  const sweep=o.userData.sweep;
  if(!sweep&&p.usage!==StaticDrawUsage)return;
  if(!sweep&&!g.boundingBox)g.computeBoundingBox();
  const local=sweep||g.boundingBox;
  if(!local||local.isEmpty())return;
  stock.push({o,local,m:new Matrix4().makeScale(0,0,0),bounds:new Box3(),g,
   version:sweep?-1:p.version,mask:0})
 });
 // Three updates object and lens matrices before this callback. Run
 // independently for a storefront, wet pavement and the final exposure.
 scene.onBeforeRender=(renderer,_,cam)=>{
  if(renderer.shadowMap.needsUpdate||renderer.shadowMap.autoUpdate)return;
  clip.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  const limited=limits(cam);
  for(const row of stock){
   const {o,m,bounds,g}=row;
   if(!o.visible||!o.layers.test(cam.layers)||o.geometry!==g||
      (row.version!==-1&&g.attributes.position.version!==row.version))continue;
   if(!m.equals(o.matrixWorld)){
    m.copy(o.matrixWorld);bounds.copy(row.local).applyMatrix4(m).expandByScalar(.048)
   }
   if((!limited||bound.intersectsBox(bounds))&&clip.intersectsBox(bounds))continue;
   // Mask the mesh alone. Its moving children still have their own bounds.
   row.mask=o.layers.mask;o.layers.mask=0;off.push(row)
  }
 };
 scene.onAfterRender=()=>{
  for(const {o,mask} of off)o.layers.mask=mask;
  off.length=0
 }
}
