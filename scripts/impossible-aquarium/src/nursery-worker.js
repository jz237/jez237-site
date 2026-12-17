import {restoreMesh,storeMesh} from './mesh-store.js';
import * as T from 'three';
import {stoneQueries} from './geology.js';
import {plant} from './coral.js';
import {maxima} from './maxima.js';
import {diadema} from './diadema.js';

// Transfer the exact close-up surfaces, including the normals welded
// across the seams. Computing them during a camera cut can take 100+ ms.
function ledge(){
 const buffers=[];
 function pack(g){
   const attributes={};
   for(const [name,a] of Object.entries(g.attributes)){
     attributes[name]={array:a.array,size:a.itemSize};
     buffers.push(a.array.buffer);
   }
   buffers.push(g.index.array.buffer);
   return {attributes,index:g.index.array,sphere:g.boundingSphere};
 }
 const result=[pack(maxima(true)),pack(diadema(true))];
 self.postMessage(result,buffers);
 self.close();
}

// Ship the shared typed arrays once. Renderer objects, material uniforms and
// the fan's per-camera selection state belong to the rendering thread.
self.onmessage=async({data:{mobile,stone,section,layout,revision,skip}})=>{
 if(section==='ledge')return ledge();
 const key=(mobile?'phone':'desktop')+'-'+(section||'all');
 const saved=skip?null:await restoreMesh(key);
 if(saved?.revision===revision&&saved.rows?.length){
   deliver({...saved,cached:true});
   self.close();return;
 }
 const land=new T.Group(),plots=[];
 const field=stone.raw?stoneQueries(stone.raw):{};
 const {items,sites,list}=plant({land,mobile,section,layout,plots,packing:true},{...stone,...field});
 const slot=m=>land.children.indexOf(m);
 const rows=land.children.map(m=>{
   if(m.userData.packed)return {fringe:m.userData.packed};
   const {name,visible,instanceMatrix,instanceColor,count,boundingSphere}=m;
   const {attributes,index,nearIndex,midIndex,farIndex,ranges,boundingSphere:bounds}=m.geometry;
   return {name,visible,instanceMatrix,instanceColor,count,boundingSphere,
     attributes,index,nearIndex,midIndex,farIndex,ranges,bounds,
     props:{...m.userData,buds:slot(m.userData.buds)}};
 });
 const data={rows,items,sites,plots,order:list.map(slot),revision};
 // IndexedDB clones its inputs when put() returns. Transfer immediately
 // after the last clone. Keep this worker alive to finish the transaction.
 let sent=false;
 const send=()=>{if(!sent){sent=true;deliver(data)}};
 if(!skip)await storeMesh(key,data,send);
 send();
 self.close();
};
function deliver(data){
 const {rows}=data;
 const transfers=new Set();
 function collect(x){
   if(ArrayBuffer.isView(x))transfers.add(x.buffer);
   else if(x&&typeof x==='object')for(const value of Object.values(x))collect(value);
 }
 collect(rows);
 self.postMessage(data,[...transfers]);
};
