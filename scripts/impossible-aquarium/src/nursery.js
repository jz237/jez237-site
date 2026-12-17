import * as T from 'three';
import {v} from './base.js';
import {plant,coralSet} from './coral.js';
import {colonyShader} from './tissue.js';
import {openFringe} from './pinnules.js';

function assemble(w,{rows,items,sites,order}){
 const root=new T.Group(),shader=colonyShader(w.U),patch={root,shader};
 const attributes=new Map();
 function attribute(a){
   if(!a)return null;
   if(!attributes.has(a)){
     const C=a.isInstancedBufferAttribute?T.InstancedBufferAttribute:a.isFloat16BufferAttribute?T.Float16BufferAttribute:T.BufferAttribute;
     // Float16BufferAttribute's constructor copies its input. Reuse
     // the already transferred half-float storage as for the other types.
     const b=new C(C===T.Float16BufferAttribute?0:a.array,a.itemSize,a.normalized);
     if(C===T.Float16BufferAttribute){b.array=a.array;b.count=a.count}
     if(a.gpuType)b.gpuType=a.gpuType;
     attributes.set(a,b);
   }
   return attributes.get(a);
 }
 const parts=rows.map(row=>{
   if(row.fringe){
     for(const r of row.fringe.ranges)r.center=v().copy(r.center);
     return openFringe(patch,row.fringe);
   }
   const g=new T.BufferGeometry();
   for(const [key,a] of Object.entries(row.attributes))g.setAttribute(key,attribute(a));
   for(const key of ['nearIndex','midIndex','farIndex'])if(row[key])g[key]=attribute(row[key]);
   g.setIndex(attribute(row.index));
   g.ranges=row.ranges;
   if(row.bounds)g.boundingSphere=new T.Sphere().copy(row.bounds);
   const m=row.instanceMatrix?new T.InstancedMesh(g,shader,0):new T.Mesh(g,shader);
   if(row.instanceMatrix){
     m.instanceMatrix=attribute(row.instanceMatrix);
     m.instanceColor=attribute(row.instanceColor);
     m.count=row.count;
     m.boundingSphere=new T.Sphere().copy(row.boundingSphere);
   }
   m.visible=row.visible;m.name=row.name;m.userData=row.props;
   const s=row.props.sheet;
   if(s){s.axis=v().copy(s.axis);s.strain=new T.Color().copy(s.strain)}
   root.add(m);
   return m;
 });
 for(const m of parts)if(typeof m.userData.buds==='number')m.userData.buds=parts[m.userData.buds];
 for(const item of items)for(const key of ['p','center','dir'])item[key]=v().copy(item[key]);
 const plants=coralSet(items,sites,order.map(i=>parts[i]));
 w.land.add(...root.children);
 return plants;
}

export function nursery(){
 if(typeof REEF_WORKER!=='string'||!globalThis.Worker)return ()=>null;
 let start=()=>null;
 const result=new Promise(resolve=>{
   const url=URL.createObjectURL(new Blob([REEF_WORKER],{type:'text/javascript'}));
   let worker,timer;
   function finish(data){
     clearTimeout(timer);
     URL.revokeObjectURL(url);
     worker?.terminate();
     resolve(data);
   }
   try{
     worker=new Worker(url);
     worker.onerror=e=>{e.preventDefault();finish(null)};
     worker.onmessageerror=()=>finish(null);
     worker.onmessage=e=>finish(e.data);
     start=(w,{pos,normals,ao,raw})=>{
       // A slow download isn't time spent growing coral. Don't discard
       // a nearly complete reef and repeat that work on the UI thread.
       timer=setTimeout(()=>finish(null),90000);
       try{worker.postMessage({mobile:w.mobile,stone:{pos,normals,ao,raw}})}catch{finish(null)}
       return result;
     };
   }catch{finish(null)}
 });
 return start;
}

export function transplant(w,data){
 if(data){
   try{return assemble(w,data)}catch(e){console.warn('Rebuilding colonies locally',e)}
 }
 return plant(w,w.reef);
}
