// Offline regression test. Run after rebuilding the page and before publishing.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';
import { MeshoptDecoder } from 'meshoptimizer';
import './check-canopy.mjs';
import './check-tail.mjs';
import './check-ledges.mjs';
import './check-eyes.mjs';
import { checkStance } from './check-stance.mjs';
import { checkBill } from './check-bill.mjs';
import { checkBite } from './check-bite.mjs';
import { checkGrowth } from './check-growth.mjs';
import { forestFloor } from '../runtime/litter.js';
import { surfaceWorker } from './surface-worker.mjs';
import { terrainWorker } from './terrain-worker.mjs';

const dir=join(dirname(fileURLToPath(import.meta.url)),'../../../demos/jurassic-terrarium');
const html=readFileSync(join(dir,'index.html'),'utf8');
const runtime=readFileSync(join(dir,'dinos.js'));
const worker=readFileSync(join(dir,'terrain.worker.js'),'utf8').replaceAll('\r','');
const hash=(algo,data,n)=>createHash(algo).update(data).digest('hex').slice(0,n);
assert.ok(html.includes('dinos.js?v='+hash('md5',runtime.toString().replaceAll('\r',''),10)));
assert.ok(html.includes('terrain.worker.js?v='+hash('sha256',worker,12)));
assert.equal(worker,terrainWorker(html));
const surface=readFileSync(join(dir,'surface.worker.js'),'utf8').replaceAll('\r','');
assert.ok(html.includes('surface.worker.js?v='+hash('sha256',surface,12)));
assert.equal(surface,surfaceWorker(html));
const messages=[];
const receiver={postMessage:packet=>messages.push(packet)};
runInNewContext(surface,{self:receiver});
receiver.onmessage({data:{size:8,raised:false}});
assert.equal(messages[0].voxels.length,8**3*4);
assert.ok(messages[0].voxels.some(x=>x>0 && x<255));
assert.equal(messages[1].floor.length,512*512*4);
assert.deepEqual(Buffer.from(messages[1].floor),Buffer.from(forestFloor()));
assert.equal(messages[1].leaves,undefined,'A worker without OffscreenCanvas must fall back');
function bake(tiles) {
  const field=new Float32Array(384*256*4);
  for(let k=0;k<tiles;k++){
    const start=Math.floor(k*256/tiles),rows=Math.floor((k+1)*256/tiles)-start;
    const self={postMessage:m=>field.set(m.data,m.start*384*4)};
    runInNewContext(worker,{self});
    self.onmessage({data:{start,rows}});
  }
  return field;
}
const single=bake(1);
assert.ok(single.every(Number.isFinite));
assert.deepEqual(bake(3),single);
assert.deepEqual(bake(4),single);
let backdrops=0;
for(const name of ['backdrop-far.webp','backdrop-near.webp']){
  const atlas=readFileSync(join(dir,'models/light',name));
  assert.equal(atlas.toString('ascii',8,12),'WEBP');
  const info=atlas.toString('ascii',12,16);
  const extended=info==='VP8X';
  const width=extended ? atlas.readUIntLE(24,3)+1 : (atlas.readUInt16LE(26)&16383);
  assert.equal(width,2048);
  if(name.includes('near')) assert.ok(extended && (atlas[20]&16),'Missing tree-line transparency');
  backdrops+=atlas.length;
}
assert.ok(backdrops<600000);
await MeshoptDecoder.ready;
let bytes=0,compact=0;
for(const id of ['trex','triceratops','brachiosaurus','stegosaurus','pteranodon','den']){
  let reference;
  for(const sub of ['','light']){
    const stem=join(dir,'models',sub,id);
    const b=readFileSync(stem+'.glb');
    if(sub) compact+=b.length;
    else bytes+=b.length;
    const json=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
    const rig={
      clips:json.animations?.map(a=>[a.name,a.channels.length]),
      bones:json.skins?.map(s=>s.joints.map(i=>json.nodes[i].name)),
    };
    if(!sub) reference=rig;
    else assert.deepEqual(rig,reference);
    if(id==='den') continue;
    const skin=json.meshes.flatMap(m=>m.primitives).find(p=>/_skin/.test(json.materials[p.material].name));
    const data=readFileSync(stem+'.skin');
    const head=4+data.readUInt32LE(0);
    const meta=JSON.parse(data.subarray(4,head));
    assert.equal(meta.n,json.accessors[skin.attributes.POSITION].count);
    assert.equal(meta.count,json.accessors[skin.indices].count);
    assert.ok(meta.lod>0 && meta.lod<meta.count && meta.lod%3===0);
    const weights=new Uint8Array(meta.n*8);
    const idx=new Uint32Array(meta.lod);
    MeshoptDecoder.decodeVertexBuffer(weights,meta.n,8,data.subarray(head,head+meta.bytes));
    MeshoptDecoder.decodeIndexBuffer(new Uint8Array(idx.buffer),meta.lod,4,data.subarray(head+meta.bytes));
    assert.ok(idx.every(i=>i<meta.n));
    if(id!=='pteranodon') {
      const clips=JSON.parse(readFileSync(join(dir,'models',id+'.json'),'utf8')).clips;
      await checkStance(b,id,clips,sub ? 1/30 : 1/60,meta.params,idx);
    }
    if(id==='trex'||id==='brachiosaurus') await checkBite(b,meta.params,idx,weights,id);
    if(id==='pteranodon') await checkBill(b,meta.params,idx,weights);
    if(id==='triceratops') await checkGrowth(b,meta.params,idx);
    assert.ok(meta.params.dripIdx.every(i=>i>=0&&i<meta.n));
    const { nostrils, nosIdx }=meta.params;
    assert.equal(nostrils.length,2);
    assert.equal(new Set(nosIdx).size,2);
    for (const i of nosIdx) assert.ok(i>=0 && i<meta.n && weights[8*i+6]>0, id+' nostril must have a flare weight');
    assert.equal(nostrils[0].x,-nostrils[1].x);
    assert.equal(nostrils[0].z,nostrils[1].z);
  }
}
assert.ok(compact<bytes*.25);
console.log('Runtime version, terrain seams, growth, bite, bill grip and closure, preening, gaze, wingbeats, perch contacts, tail clearance, foot placement, stride transitions, rigs, clips and packed skin data passed.', {bytes,compact,backdrops});
