import {BufferAttribute,StaticDrawUsage} from 'three';
import {pauseForPaint} from './projector.js';

// Positions, skinning, controls and anything that can move stay in their
// native representation. For fixed UVs one step is 1/32 px on a 2K plate;
// we also keep 16 bits of *linear* colour so dark wool doesn't posterise.
function pack(geometry,key){
 const a=geometry.attributes[key],signed=key==='normal';
 if(!a||a.isInstancedBufferAttribute||a.usage!==StaticDrawUsage||
    a.normalized||a.version||!(a.array instanceof Float32Array))return;
 const source=a.array,n=source.length;
 const packed=signed?new Int16Array(n):new Uint16Array(n);
 const lo=signed?-1:0,k=signed?32767:65535;
 for(let i=0;i<n;i++){
  const x=source[i];
  // An entire repeating, emissive or over-range stream stays as floats.
  if(!(x>=lo&&x<=1))return;
  packed[i]=Math.round(x*k)
 }
 geometry.setAttribute(key,new BufferAttribute(packed,a.itemSize,true))
}

export async function binder(scene,guard){
 const meshes=new Set();
 scene.traverse(({geometry:g})=>{
  if(g?.attributes.position?.count>=96)meshes.add(g)
 });
 let start=performance.now();
 for(const g of meshes){
  for(const key of ['color','uv','normal']){
   pack(g,key);
   if(performance.now()-start<3.85)continue;
   await pauseForPaint(guard);
   start=performance.now()
  }
 }
}
