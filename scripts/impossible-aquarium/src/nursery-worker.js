import {restoreMesh,storeMesh} from './mesh-store.js';
import * as T from 'three';
import {skeleton} from './coquina.js';
import {aragonite} from './calcium.js';
import {grainMap} from './sclerites.js';
import {lattice} from './ridges.js';
import {scatterGeometry,packBeach} from './fragments.js';
import {stoneQueries,sediment} from './geology.js';
import {plant} from './coral.js';
import {makeModel} from './fish.js';
import {maxima} from './maxima.js';
import {diadema} from './diadema.js';

// Transfer the exact close-up surfaces, including the normals welded
// across the seams. Computing them during a camera cut can take 100+ ms.
async function readStock(atlas){
 const abort=new AbortController();
 let timer=setTimeout(()=>abort.abort(),2300);
 try{
   const resp=await fetch(atlas,{signal:abort.signal,priority:'low'});
   if(!resp.ok)return;
   // Allow a streaming transfer to finish when CPU pressure delays
   // decompression. A server that fails to respond still times out early.
   clearTimeout(timer);
   timer=setTimeout(()=>abort.abort(),4200);
   const buf=await new Response(resp.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
   const len=new DataView(buf).getUint32(0,true);
   const group=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,len)));
   const data=new Uint8Array(buf),arrays=[];
   let p=4+len;
   function block(spec){
     if(typeof spec==='number')return arrays[spec];
     const [index,type,bytes,step]=spec;
     if(arrays[index])return arrays[index];
     const T={Uint8Array,Uint16Array,Uint32Array,Int8Array,Int16Array,Float32Array}[type];
     if(!T||bytes>data.length-p||step<1||bytes%step)throw Error('Invalid stock');
     const dest=new Uint8Array(bytes);
     for(let c=0;c<step;c++){
       let sum=0;
       for(let j=c;j<bytes;j+=step)dest[j]=sum+=data[p++];
     }
     return arrays[index]=new T(dest.buffer);
   }
   function mesh(g){
     for(const item of Object.values(g.attributes))item.array=block(item.array);
     g.index=block(g.index);
   }
   mesh(group[0]);mesh(group[1]);
   for(const [,body,fin] of group[2]){mesh(body);mesh(fin)}
   if(p===data.length&&group[2].length===20)return [group[0],group[1],...group[2]];
 }catch{/* The procedural path also works offline. */}
 finally{clearTimeout(timer)}
}
async function ledge(skip,revision,atlas){
 const key='residents';
 function sendStock([clam,urchin,...stock],source){
   const transfers=new Set();
   for(const g of [clam,urchin,...stock.flatMap(r=>[r[1],r[2]])]){
     transfers.add(g.index.buffer);
     for(const a of Object.values(g.attributes))transfers.add(a.array.buffer);
   }
   self.postMessage(source?{models:[clam,urchin,stock],source}:[clam,urchin,stock],[...transfers]);
 }
 const saved=!skip&&await restoreMesh(key);
 if(saved?.revision===revision&&saved.rows?.length===22){
   sendStock(saved.rows,'cache');
   self.close();return;
 }
 if(atlas){
   const rows=await readStock(atlas);
   // The immutable response already lives in the HTTP cache.
   if(rows){sendStock(rows,'binary');self.close();return}
 }
 function pack(g){
   const attributes={};
   for(const [name,a] of Object.entries(g.attributes)){
     attributes[name]={array:a.array,size:a.itemSize};

   }

   return {attributes,index:g.index.array,sphere:g.boundingSphere};
 }
 const stock=[];
 function fish(kind,detail){
    const {body,fin,optic}=makeModel(kind,detail);
    stock.push([kind+':'+detail,pack(body),pack(fin),optic]);
 }
 for(const k of [0,1,2,3,7,9,10])fish(k,false);
 for(const k of [0,4,5,6,8])fish(k,true);
 for(const k of [0,1,4,5,6,7,8,9])fish(k,'portrait');
 const rows=[pack(maxima(true)),pack(diadema(true)),...stock];
 let sent=false;
 const send=()=>{if(!sent){sent=true;sendStock(rows)}};
 if(!skip)await storeMesh(key,{revision,rows},send);
 send();
 self.close();
}

// Ship the shared typed arrays once. Renderer objects, material uniforms and
// the fan's per-camera selection state belong to the rendering thread.
self.onmessage=async({data:{mobile,stone,section,hits,layout,revision,skip,beachRevision,atlas,atlasKey}})=>{
 if(section==='tiles'){
   const revision=typeof TILE_REV==='string'?TILE_REV:'';
   if(!skip&&revision){
     const saved=await restoreMesh('patterns');
     if(saved?.revision===revision&&saved.rows?.length===5){
       deliver({...saved,cached:true});self.close();return;
     }
   }
   const rows=[skeleton(),aragonite(),aragonite(true),grainMap(),lattice()].map(tile=>tile.image);
   const data={rows,revision};
   let sent=false;
   const send=()=>{if(!sent){sent=true;deliver(data)}};
   if(!skip&&revision)await storeMesh('patterns',data,send);
   send();self.close();return;
 }
 if(section==='beach'){
   const {high,index,raw}=stone;
   const {geometry,...surface}=sediment(stoneQueries(raw),stone.bed);
   const display=high?{nearIndex:{array:high.nearIndex},attributes:{
     position:new T.BufferAttribute(high.position,3),rounded:new T.BufferAttribute(high.rounded,3)}}:null;
   Object.assign(stone,stoneQueries(raw),surface,{geo:{index:{array:index}},display,
     sand:{geometry,material:{uniforms:{}}}});
   let pieces;
   try{pieces=scatterGeometry({mobile:false,hits},stone,layout)}
   catch(e){if(!hits)throw e;self.postMessage(null);self.close();return}
   const data=packBeach(stone,pieces,beachRevision);
   let sent=false;
   const send=()=>{if(!sent){sent=true;deliver(data)}};
   if(!skip)await storeMesh('settlers',data,send);
   send();self.close();return;
 }
 if(section==='ledge')return ledge(skip,atlasKey||revision,atlas);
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
