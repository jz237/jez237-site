import * as T from 'three';
import {inflate} from './unpack.js';
import {v,up} from './base.js';
import plots from './data/layout.json';
import {receiveModels} from './fish.js';
import {plant,coralSet} from './coral.js';
import {colonyShader,seedDetail} from './tissue.js';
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

function reunite(batches){
 if(batches.some(b=>!b))return null;
 const base=batches[0];
 // Restore the original order of both the scene graph and the
 // observation list, including links between skeletons and their buds.
 const nodes=[];
 for(const batch of batches){
   batch.rows.forEach((row,i)=>nodes.push({batch,i,row,plot:batch.plots[i]??Infinity}));
   batch.at=[];
 }
 nodes.sort((a,b)=>a.plot-b.plot);
 nodes.forEach(({batch,i},j)=>batch.at[i]=j);
 const order=[];
 for(const {batch,row} of nodes){
   if(row.props?.buds>=0)row.props.buds=batch.at[row.props.buds];
 }
 for(const batch of batches)for(const i of batch.order)order.push(batch.at[i]);
 order.sort((i,j)=>Number(!!nodes[j].row.props.colony)-Number(!!nodes[i].row.props.colony)||i-j);
 return {cached:batches.every(b=>b.cached),rows:nodes.map(x=>x.row),items:base.items,sites:base.sites,order};
}

// On the site the browser can share and cache the worker independently
// of the player. Offline, keep the self-contained blob for each owner.
function workerSource(){
 if(typeof HOSTED_WORKER!=='undefined'&&HOSTED_WORKER)return new URL(REEF_WORKER,location.href).href;
 return URL.createObjectURL(new Blob([REEF_WORKER],{type:'text/javascript'}));
}
function release(url){if(url.startsWith('blob:'))URL.revokeObjectURL(url)}

// Build the two dense foreground animals while the limestone is loading.
// No extra download. A worker failure uses the same builders at setup.
export async function detailMaps(){
 if(typeof REEF_WORKER!=='string'||!globalThis.Worker||navigator.hardwareConcurrency<6)return null;
 const url=workerSource();
 try{
   const data=await task(url)({section:'tiles'});
   if(data?.rows?.length!==5)return null;
   const tiles=data.rows.map(({data,width,height},i)=>{
     const tile=new T.DataTexture(data,width,height,T.RGBAFormat);
     if(i!==4)tile.wrapS=tile.wrapT=T.RepeatWrapping;
     tile.magFilter=T.LinearFilter;tile.minFilter=T.LinearMipmapLinearFilter;
     tile.generateMipmaps=true;tile.anisotropy=i<3?2:1;tile.needsUpdate=true;
     return tile;
   });
   seedDetail(tiles[3],tiles[4]);
   return tiles;
 }catch{return null}finally{release(url)}
}
export async function ledgeModels(){
 if(typeof REEF_WORKER!=='string'||!globalThis.Worker)return null;
 const url=workerSource();
 try{
   const link=navigator.connection;
   const script=performance.getEntriesByType('resource').find(r=>r.name.includes('/load/reef-'));
   const quick=script&&(script.transferSize===0||script.transferSize>5700*Math.max(1,script.responseEnd-script.responseStart));
   const bake=typeof BAKED_STOCK==='string'&&BAKED_STOCK&&!link?.saveData&&!matchMedia('(pointer: coarse)').matches&&
     !location.search.includes('procedural')&&(quick||location.search.includes('prebake'))&&
     (!link?.effectiveType||link.effectiveType==='4g');
   const packet=await task(url)({section:'ledge',atlasKey:typeof BAKED_STOCK==='string'?BAKED_STOCK:'',atlas:bake?new URL(BAKED_STOCK,location.href).href:''});
   const pair=packet?.models||packet;
   if(pair?.length!==3)return null;
   function unpack({attributes,index,sphere}){
     const g=new T.BufferGeometry();
     for(const [key,a] of Object.entries(attributes))g.setAttribute(key,new T.BufferAttribute(a.array,a.size));
     g.setIndex(new T.BufferAttribute(index,1));
     if(sphere)g.boundingSphere=new T.Sphere(v().copy(sphere.center),sphere.radius);
     return g;
   }
   receiveModels(pair[2],unpack);
   const meshes=[unpack(pair[0]),unpack(pair[1])];
   meshes.source=packet?.source||'procedural';
   return meshes;
 }catch{return null}finally{release(url)}
}
// The close-up shell builder needs both the original triangles and the
// rounded surface for its ray tests. Clone only the arrays it samples.
export async function buildBeach(reef,occupied,samples=false){
 if(typeof REEF_WORKER!=='string'||!globalThis.Worker||
    navigator.hardwareConcurrency<6||(navigator.deviceMemory??8)<4)return null;
 const url=workerSource();
 try{
   const {pos,normals,ao,geo,raw,display}=reef;
   const hits=samples?new Float64Array(await inflate(HIT_TABLE)):null;
   const high=!samples&&display.nearIndex&&{nearIndex:display.nearIndex.array,
     position:display.attributes.position.array,rounded:display.attributes.rounded.array};
   return await task(url)({section:'beach',hits,layout:occupied,beachRevision:BEACH_REV,
     stone:{pos,normals,ao,raw,index:samples?null:geo.index.array,high,
       bed:reef.bedAttributes&&Object.fromEntries(['position','normal','underside'].map(k=>[k,reef.bedAttributes[k].array]))}});
 }catch{return null}finally{release(url)}
}
function anchorSamples(layout,stone){
 const pos=new Float32Array(layout.length*3),normals=new Float32Array(pos.length);
 for(let j=0;j<layout.length;j++){
   if(stone){
     const i=layout[j][1];
     pos.set(stone.pos.subarray(i,i+3),j*3);
     normals.set(stone.normals.subarray(i,i+3),j*3);
   }else{
     const i=j*5,a=REEF_ANCHORS;
     for(let k=0;k<3;k++)pos[j*3+k]=a[i+k]/5200;
     let x=a[i+3]/127,y=a[i+4]/127,z=1-Math.abs(x)-Math.abs(y),t=Math.max(0,-z);
     x+=x<0?t:-t;y+=y<0?t:-t;
     const l=1/Math.hypot(x,y,z);
     normals.set([x*l,y*l,z*l],j*3);
   }
 }
 return {pos,normals};
}

export function nursery(){
 if(typeof REEF_WORKER!=='string'||!globalThis.Worker)return ()=>null;
 const url=workerSource();
 const early=typeof REEF_ANCHORS!=='undefined'&&REEF_ANCHORS&&plots.both&&
   navigator.hardwareConcurrency>=8&&(navigator.deviceMemory??8)>=8&&
   !matchMedia('(pointer: coarse)').matches;
 const seeds=early?anchorSamples(plots.both,null):null;
 const first=early?['bed','fan','twig'].map(section=>task(url)({section,layout:plots.both,mobile:false,stone:seeds})):null;
 const base=task(url);
 return (w,stone)=>{
   const mobile=w.mobile,layout=plots.both||(mobile?plots.phone:plots.desk);
   const {pos,normals}=seeds||anchorSamples(layout,stone);
   if(first&&!mobile){
     const hosts=base({mobile,layout,section:'hosts',stone:{pos,normals,raw:stone.raw}});
     return Promise.all([...first,hosts]).then(reunite).catch(()=>null).finally(()=>release(url));
   }
   const fork=!mobile&&navigator.hardwareConcurrency>=6&&(navigator.deviceMemory??8)>=4;
   const split=fork&&navigator.hardwareConcurrency>=8&&(navigator.deviceMemory??8)>=8;
   const parts=split?['bed','hosts','fan','twig']:fork?['base','branches']:[null];
   const jobs=parts.map((section,i)=>(i?task(url):base)({mobile,section,layout,
     stone:{pos,normals,raw:(!section||section==='hosts'||section==='base')?stone.raw:null}}));
   return (fork?Promise.all(jobs).then(reunite):jobs[0])
     .catch(()=>null).finally(()=>release(url));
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
