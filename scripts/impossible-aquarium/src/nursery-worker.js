import * as T from 'three';
import {stoneQueries} from './geology.js';
import {plant} from './coral.js';

// Ship the shared typed arrays once. Renderer objects, material uniforms and
// the fan's per-camera selection state belong to the rendering thread.
self.onmessage=({data:{mobile,stone}})=>{
 const land=new T.Group();
 const {items,sites,list}=plant({land,mobile,packing:true},{...stone,...stoneQueries(stone.raw)});
 const slot=m=>land.children.indexOf(m);
 const rows=land.children.map(m=>{
   if(m.userData.packed)return {fringe:m.userData.packed};
   const {name,visible,instanceMatrix,instanceColor,count,boundingSphere}=m;
   const {attributes,index,nearIndex,midIndex,farIndex,ranges,boundingSphere:bounds}=m.geometry;
   return {name,visible,instanceMatrix,instanceColor,count,boundingSphere,
     attributes,index,nearIndex,midIndex,farIndex,ranges,bounds,
     props:{...m.userData,buds:slot(m.userData.buds)}};
 });
 const transfers=new Set();
 function collect(x){
   if(ArrayBuffer.isView(x))transfers.add(x.buffer);
   else if(x&&typeof x==='object')for(const value of Object.values(x))collect(value);
 }
 collect(rows);
 self.postMessage({rows,items,sites,order:list.map(slot)},[...transfers]);
};
