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
async function ledge(skip,revision){
 const key='residents';
 function sendStock([clam,urchin,...stock]){
   const transfers=new Set();
   for(const g of [clam,urchin,...stock.flatMap(r=>[r[1],r[2]])]){
     transfers.add(g.index.buffer);
     for(const a of Object.values(g.attributes))transfers.add(a.array.buffer);
   }
   self.postMessage([clam,urchin,stock],[...transfers]);
 }
 const saved=!skip&&await restoreMesh(key);
 if(saved?.revision===revision&&saved.rows?.length===22){
   sendStock(saved.rows);
   self.close();return;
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
self.onmessage=async({data:{mobile,stone,section,layout,revision,skip,beachRevision}})=>{
 if(section==='tiles'){
   const rows=[skeleton(),aragonite(),aragonite(true),grainMap(),lattice()].map(tile=>tile.image);
   deliver({rows});self.close();return;
 }
 if(section==='beach'){
   const {high,index,raw}=stone;
   const {geometry,...surface}=sediment(stoneQueries(raw));
   const display=high?{nearIndex:{array:high.nearIndex},attributes:{
     position:new T.BufferAttribute(high.position,3),rounded:new T.BufferAttribute(high.rounded,3)}}:null;
   Object.assign(stone,stoneQueries(raw),surface,{geo:{index:{array:index}},display,
     sand:{geometry,material:{uniforms:{}}}});
   const pieces=scatterGeometry({mobile:false},stone,layout);
   const data=packBeach(stone,pieces,beachRevision);
   let sent=false;
   const send=()=>{if(!sent){sent=true;deliver(data)}};
   if(!skip)await storeMesh('settlers',data,send);
   send();self.close();return;
 }
 if(section==='ledge')return ledge(skip,revision);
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
