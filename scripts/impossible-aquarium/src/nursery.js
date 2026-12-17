import * as T from 'three';
import {v,up} from './base.js';
import plots from './data/layout.json';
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

// Keep the full placement algorithm as the fallback. The seed table
// selects the same sites without scanning every rock vertex for each
// large coral. Only the anchor samples and the contact field are needed.
function task(url){
 let send=()=>{},done=false;
 const result=new Promise(resolve=>{
   let worker,timer;
   function finish(data){
     if(done)return;
     done=true;
     clearTimeout(timer);
     if(!data)worker?.terminate();
     resolve(data);
   }
   try{
     worker=new Worker(url);
     worker.onerror=e=>{e.preventDefault();finish(null)};
     worker.onmessageerror=()=>finish(null);
     worker.onmessage=e=>finish(e.data);
     send=data=>{
       if(done)return;
       timer=setTimeout(()=>finish(null),90000);
       try{worker.postMessage({...data,revision:typeof CORAL_REV==='string'?CORAL_REV:0,skip:location.protocol==='file:'||location.search.includes('nocache')})}catch{finish(null)}
     };
   }catch{finish(null)}
 });
 return data=>{send(data);return result};
}

function reunite([base,branches]){
 if(!base||!branches)return null;
 // Restore the original order of both the scene graph and the
 // observation list, including links between skeletons and their buds.
 const nodes=[];
 for(const batch of [base,branches]){
   batch.rows.forEach((row,i)=>nodes.push({batch,i,row,plot:batch.plots[i]??Infinity}));
   batch.at=[];
 }
 nodes.sort((a,b)=>a.plot-b.plot);
 nodes.forEach(({batch,i},j)=>batch.at[i]=j);
 const order=[];
 for(const {batch,row} of nodes){
   if(row.props?.buds>=0)row.props.buds=batch.at[row.props.buds];
 }
 for(const batch of [base,branches])for(const i of batch.order)order.push(batch.at[i]);
 order.sort((i,j)=>Number(!!nodes[j].row.props.colony)-Number(!!nodes[i].row.props.colony)||i-j);
 return {cached:base.cached&&branches.cached,rows:nodes.map(x=>x.row),items:base.items,sites:base.sites,order};
}

function workerSource(){return URL.createObjectURL(new Blob([REEF_WORKER],{type:'text/javascript'}))}

// Build the two dense foreground animals while the limestone is loading.
// No extra download. A worker failure uses the same builders at setup.
export async function ledgeModels(){
 if(typeof REEF_WORKER!=='string'||!globalThis.Worker)return null;
 const url=workerSource();
 try{
   const pair=await task(url)({section:'ledge'});
   if(pair?.length!==2)return null;
   return pair.map(({attributes,index,sphere})=>{
     const g=new T.BufferGeometry();
     for(const [key,a] of Object.entries(attributes))g.setAttribute(key,new T.BufferAttribute(a.array,a.size));
     g.setIndex(new T.BufferAttribute(index,1));
     g.boundingSphere=new T.Sphere(v().copy(sphere.center),sphere.radius);
     return g;
   });
 }catch{return null}finally{URL.revokeObjectURL(url)}
}
export function nursery(){
 if(typeof REEF_WORKER!=='string'||!globalThis.Worker)return ()=>null;
 const url=workerSource();
 const base=task(url);
 return (w,stone)=>{
   const mobile=w.mobile,layout=plots.both||(mobile?plots.phone:plots.desk);
   const pos=new Float32Array(layout.length*3),normals=new Float32Array(pos.length);
   for(let j=0;j<layout.length;j++){
     const i=layout[j][1];
     pos.set(stone.pos.subarray(i,i+3),j*3);
     normals.set(stone.normals.subarray(i,i+3),j*3);
   }
   const fork=!mobile&&navigator.hardwareConcurrency>=6&&(navigator.deviceMemory??8)>=4;
   const side=fork?task(url)({mobile,layout,section:'branches',stone:{pos,normals}}):null;
   const primary=base({mobile,layout,section:fork?'base':null,stone:{pos,normals,raw:stone.raw}});
   return (fork?Promise.all([primary,side]).then(reunite):primary)
     .catch(()=>null).finally(()=>URL.revokeObjectURL(url));
 };
}

export function transplant(w,data){
 if(data){
   try{w.coralCache=!!data.cached;return assemble(w,data)}catch(e){console.warn('Rebuilding colonies locally',e)}
 }
 return plant(w,w.reef);
}

// Scatter small encrusting animals while the worker grows the large
// colonies. Reserve the same space around each larger animal as before.
export function reservations(w){
 const layout=plots.both||(w.mobile?plots.phone:plots.desk);
 return layout.map(([type,i,size])=>({
   type,size,p:v().fromArray(w.reef.pos,i),
   dir:v().fromArray(w.reef.normals,i).lerp(up,type==='fan'?.57:type==='twig'?.59:.32).normalize()
 }));
}
