// Skin thickness, nostril weights and muscle masks are invariant in the bind pose.
// Bake once for each topology. A separate coarse index buffer reuses the exact same
// vertices, UVs and skinning weights, so a distance change cannot reset a pose.
import { reduceBill } from './simplify-bill.mjs';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

globalThis.self=globalThis;
globalThis.location={search:''};
// No pixels are needed to calculate bind positions.
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}});
const {prepareSkinGeometry}=await import('../runtime/skin.js');
const dir=join(dirname(fileURLToPath(import.meta.url)),'../../../demos/jurassic-terrarium/models');
await Promise.all([MeshoptDecoder.ready,MeshoptEncoder.ready,MeshoptSimplifier.ready]);

const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
for(const path of [dir,join(dir,'light')]) {
  for(const id of ['trex','triceratops','brachiosaurus','pteranodon','stegosaurus']) {
    if(process.argv.length>2 && !process.argv.slice(2).includes(id))continue;
    const glb=readFileSync(join(path,id+'.glb'));
    const {scene}=await loader.parseAsync(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength),'');
    scene.updateMatrixWorld(true);
    let skin;
    scene.traverse(o=>{ if(o.isSkinnedMesh && /_skin/.test(o.material.name)) skin=o; });
    const params=prepareSkinGeometry(skin,id), geo=skin.geometry, a=geo.attributes, n=a.position.count;
    const src=new Uint8Array(n*8);
    for(let i=0;i<n;i++) {
      for (const [name,slot] of [['aSoft',0],['aThin',4],['aNeck',5],['aNos',6]]) {
        const attr=a[name];
        for(let k=0;k<attr.itemSize;k++) src[i*8+slot+k]=Math.round(Math.max(0,Math.min(1,attr.getComponent(i,k)))*255);
      }
    }
    const attrs=MeshoptEncoder.encodeVertexBuffer(src,n,8);
    const indices=Uint32Array.from(geo.index.array);
    const count=Math.round(indices.length*.27/3)*3;
    const [coarse]=id==='pteranodon'
      ? reduceBill(indices,a.aBind.array,3,count,.004)
      : MeshoptSimplifier.simplify(indices,a.aBind.array,3,count,.004);
    const far=MeshoptEncoder.encodeIndexBuffer(new Uint8Array(coarse.buffer,coarse.byteOffset,coarse.byteLength),coarse.length,4);
    const test=new Uint8Array(coarse.byteLength);
    MeshoptDecoder.decodeIndexBuffer(test,coarse.length,4,far);
    // Meshopt may cyclically rotate a triangle, but must preserve winding and vertex sets.
    const tri=new Uint32Array(test.buffer);
    for(let i=0;i<tri.length;i+=3) {
      const start=tri[i]===coarse[i]?0:tri[i]===coarse[i+1]?1:2;
      for(let j=0;j<3;j++) assert.equal(tri[i+j],coarse[i+(start+j)%3]);
    }
    const header=Buffer.from(JSON.stringify({n,count:indices.length,bytes:attrs.byteLength,lod:coarse.length,params}));
    const len=Buffer.alloc(4);
    len.writeUInt32LE(header.length);
    const blob=Buffer.concat([len,header,attrs,far]);
    writeFileSync(join(path,id+'.skin'),blob);
    console.log(`${id} ${indices.length/3} → ${coarse.length/3} faces · ${blob.length} bytes`);
  }
}
