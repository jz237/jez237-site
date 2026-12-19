import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {edges,stock,samples} from '../../bake.mjs';
import {gunzipSync} from 'node:zlib';
import {build} from 'esbuild';
globalThis.location={search:'',protocol:'file:'};globalThis.self=globalThis;globalThis.close=()=>{};
let bundle=await build({stdin:{contents:`import './src/nursery-worker.js';
import {decode,sediment} from './src/geology.js';
globalThis.makeBed=sediment;
import {erode} from './src/erosion.js';
import {reservations} from './src/nursery.js';globalThis.layout=reservations;import {lip} from './src/lip.js';
globalThis.compute=async()=>{const a=await decode();return {...a,rock:(order)=>lip(erode(a.geo,order))}};`, resolveDir:process.cwd()},plugins:[{name:'expose',setup(b){b.onLoad({filter:/geology.js$/},({path})=>({contents:read(path,'utf8')+'\nexport {decode};'}))}}],alias:{three:'three/src/Three.Core.js'},bundle:true,write:false,format:'iife',loader:{'.gz':'base64','.webp':'empty'}});
eval(bundle.outputFiles[0].text);
const input=await compute();
const {pos,normals,ao,raw,rock,geo}=input;
const bed=makeBed(input).geometry;
let baked;
const table=await samples(x=>baked=gunzipSync(x));
const surface=makeBed(input,null,baked);
for(const [key,a] of Object.entries(bed.attributes))assert.deepEqual(a.array,surface.geometry.attributes[key].array);
assert.deepEqual(bed.index.array,surface.geometry.index.array);
const shared=Object.fromEntries(['position','normal','underside'].map(k=>[k,bed.attributes[k].array]));
console.log('Bed geometry matches',bed.attributes.position.count,'vertices',bed.index.count,'indices');

let emitted;
globalThis.postMessage=x=>emitted=x;
await self.onmessage({data:{section:'ledge',revision:'test',skip:true}});
const original=emitted,bytes=await stock();
globalThis.fetch=async()=>new Response(bytes);
await self.onmessage({data:{section:'ledge',revision:'test',skip:true,atlas:'baked'}});
assert.equal(emitted.source,'binary');
function equal(a,b){
 for(const name in a.attributes)assert.deepEqual(a.attributes[name].array,b.attributes[name].array);
 assert.deepEqual(a.index,b.index);
}
equal(original[0],emitted.models[0]);equal(original[1],emitted.models[1]);
for(const [i,fish] of original[2].entries())for(const part of [1,2])equal(fish[part],emitted.models[2][i][part]);
console.log('Matched 40 fish meshes, clam and urchin');
let a=rock(),b=rock(gunzipSync(edges()));
for(const key in a.attributes)assert.deepEqual(a.attributes[key].array,b.attributes[key].array);
assert.deepEqual(a.nearIndex.array,b.nearIndex.array);
console.log('Matched refined reef',a.nearIndex.count,'indices');

const stone={pos,normals,ao,raw,index:geo.index.array,high:{nearIndex:a.nearIndex.array,position:a.attributes.position.array,rounded:a.attributes.rounded.array}};
const data={stone,layout:layout({reef:stone}),section:'beach',skip:true,beachRevision:'test'};
await self.onmessage({data});
const slow=emitted;
const hits=new Float64Array(gunzipSync(table).buffer);
await self.onmessage({data:{...data,stone:{pos,normals,ao,raw,bed:shared},hits}});
assert.deepEqual(emitted.contacts,slow.contacts);
assert.equal(emitted.rows.length,slow.rows.length);
for(const [i,r] of emitted.rows.entries()){
 const old=slow.rows[i];
 assert.equal(r.name,old.name);
 for(const k in r.attributes)assert(Buffer.from(r.attributes[k].buffer).equals(Buffer.from(old.attributes[k].buffer)),r.name+' '+k);
 for(const k of ['near','far'])assert(Buffer.from(r[k].buffer).equals(Buffer.from(old[k].buffer)));
}
console.log('Matched',hits.length/6,'samples,',emitted.rows.length,'regions and',emitted.contacts.length,'shadow texels');
