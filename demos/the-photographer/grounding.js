import * as T from 'three';
import {particle} from './batch.js';
import {smooth} from './grain.js';
import {level} from './footwork.js';

// Project the actual moving hem and elbows along the sun vector. Use the
// same skin and matrices; this doesn't change the static street shadow map.
export function contacts(root,figures,curb=false){
 const dot=new T.MeshBasicMaterial({map:particle(),transparent:true,opacity:.8,
  depthWrite:false,color:0x231714});
 const pools=new T.InstancedMesh(new T.PlaneGeometry(1,1),dot,6);
 pools.frustumCulled=false;pools.renderOrder=3;root.add(pools);
 const cast=figures.map(({mesh})=>{
  const floor={value:.15};
  const material=new T.MeshBasicMaterial({color:0x231815,transparent:true,
   opacity:.215,depthWrite:true,depthFunc:T.LessDepth});
  material.onBeforeCompile=s=>{
   s.uniforms.floorAt=floor;
   s.vertexShader='uniform float floorAt;\n'+s.vertexShader.replace('#include <project_vertex>',`
    vec4 pt=modelMatrix*vec4(transformed,1.);
    pt.xz+=vec2(.731,.538)*(pt.y-floorAt);
    pt.y=.006+.149*step(6.50,abs(pt.x));
    vec4 mvPosition=viewMatrix*pt;
    gl_Position=projectionMatrix*mvPosition;
   `)
  };
  const shape=new T.SkinnedMesh(mesh.geometry,material);
  shape.morphTargetInfluences=mesh.morphTargetInfluences;
  shape.bind(mesh.skeleton,mesh.bindMatrix);shape.renderOrder=1;
  shape.boundingSphere=new T.Sphere(new T.Vector3(.71,.08,.41),1.85);
  mesh.add(shape);
  return {shape,floor}
 });
 const anchor=new T.Object3D();anchor.rotation.x=-Math.PI/2;
 function patch(i,x,z,w,h,gain){
  anchor.position.set(x,(curb?0:level(x))+.009,z);anchor.scale.set(w*gain,h*gain,1);
  anchor.updateMatrix();pools.setMatrixAt(i,anchor.matrix)
 }
 return (c,gait,fadeA,fadeB,nearA,nearB)=>{
  cast[0].floor.value=curb?.15:.002+.148*smooth(6.29,6.77,Math.abs(c.x));
  cast[0].shape.visible=fadeA>.78&&nearA;
  cast[1].shape.visible=fadeB>.78&&nearB;
  for(const [i,f] of [gait.l,gait.r].entries()){
   const sign=i?1:-1;
   const touch=1-.68*smooth(.018,.13,f.lift);
   patch(i,f.x+.058,c.z+.098*sign,.53,.221,touch*fadeA);
   if(curb)patch(i+2,c.counter-.027-.008*sign,c.z-.067*sign,.445,.183,fadeB);
   else patch(i+2,c.counter-.064+.052*sign,c.z-.081*sign,.47,.207,fadeB)
  }
  patch(4,c.x,c.z,.89,.53,fadeA);
  patch(5,c.counter,c.z,.81,.54,fadeB);
  pools.instanceMatrix.needsUpdate=true
 }
}
