import * as THREE from 'three';

// Arc length spaces arrows evenly through bends. A shared time base lets the
// visitor pause or slow the scene without jumping to a different phase.
const up=new THREE.Vector3(0,1,0);
const cones=new THREE.ConeGeometry(1,1,12);
const point=new THREE.Vector3(),direction=new THREE.Vector3(),marker=new THREE.Object3D();

export function flow(parent,points,color,{radius=.015,spacing=.49,speed=.65,offset=0,arrow=.046,alpha=.72}={}){
 const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
 const length=curve.getLength(),count=Math.max(1,Math.round(length/spacing));
 const group=new THREE.Group();parent.add(group);
 const line=new THREE.Mesh(new THREE.TubeGeometry(curve,Math.max(24,Math.ceil(length*18)),radius,7),
  new THREE.MeshBasicMaterial({color,transparent:true,opacity:alpha,depthWrite:false,toneMapped:false}));
 group.add(line);
 const glow=new THREE.Mesh(new THREE.TubeGeometry(curve,Math.max(24,Math.ceil(length*18)),radius*2.7,6),
  new THREE.MeshBasicMaterial({color,transparent:true,opacity:alpha*.18,depthWrite:false,
   blending:THREE.AdditiveBlending,toneMapped:false}));
 group.add(glow);
 const arrows=new THREE.InstancedMesh(cones,new THREE.MeshBasicMaterial({color,toneMapped:false}),count);
 arrows.instanceMatrix.setUsage(THREE.DynamicDrawUsage);arrows.frustumCulled=false;
 group.add(arrows);
 function update(t,reverse=false){
  if(!group.visible)return;
  const phase=offset+t*speed/length;
  marker.scale.set(arrow,arrow*2.8,arrow);
  for(let i=0;i<count;i++){
   const u=(phase+i/count)%1,v=reverse?1-u:u;
   curve.getPointAt(v,point);curve.getTangentAt(v,direction);
   if(reverse)direction.negate();
   marker.position.copy(point);marker.quaternion.setFromUnitVectors(up,direction);
   marker.updateMatrix();arrows.setMatrixAt(i,marker.matrix);
  }
  arrows.instanceMatrix.needsUpdate=true;
 }
 function tint(c){
  for(const m of [line,glow,arrows])m.material.color.set(c);
 }
 return {group,update,tint};
}
