// Build the mobile set from the published, rigged originals. This is an offline release step.
// Requires ffmpeg with libwebp. Never changes the masters or regenerates their animation clips.
import { billSimplifier } from './simplify-bill.mjs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { simplifyPrimitive, prune } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync, statSync } from 'node:fs';
import assert from 'node:assert/strict';

const dir = join(dirname(fileURLToPath(import.meta.url)), '../../../demos/jurassic-terrarium/models');
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
await Promise.all([MeshoptEncoder.ready,MeshoptDecoder.ready,MeshoptSimplifier.ready]);

const stats = doc => {
  const root=doc.getRoot();
  return {
    clips: root.listAnimations().map(a=>[a.getName(),a.listChannels().length]),
    joints: root.listSkins().map(s=>s.listJoints().map(n=>n.getName())),
    primitives: root.listMeshes().flatMap(m=>m.listPrimitives().map(p=>[p.getMaterial()?.getName(),p.listSemantics().sort()])),
  };
};
function resize(texture,max) {
  const [w,h]=texture.getSize();
  if(Math.max(w,h)<=max) return;
  const scale=max/Math.max(w,h);
  const dims=[w,h].map(v=>Math.max(2,2*Math.round(v*scale/2))).join(':');
  const quality=texture.getName()==='normal'?83:86;
  const out=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-i','pipe:0','-frames:v','1',
    '-vf','scale='+dims+':flags=lanczos','-an','-c:v','libwebp','-compression_level','5','-quality',String(quality),'-f','webp','pipe:1'],
    {input:texture.getImage(),maxBuffer:24*1024*1024,windowsHide:true});
  if(out.error || out.status!==0) throw out.error || new Error(String(out.stderr));
  texture.setImage(new Uint8Array(out.stdout)).setMimeType('image/webp');
}
const species=process.argv.slice(2);
const dest=join(dir,'light');
mkdirSync(dest,{recursive:true});
for(const id of species.length?species:['trex','triceratops','brachiosaurus','stegosaurus','pteranodon','den']){
  if (!/^[a-z]+$/.test(id)) throw new Error('Expected a model name');
  const file=id+'.glb', master=join(dir,file), output=join(dest,file);
  const doc=await io.read(master), root=doc.getRoot(), original=stats(doc);
  let before=0, after=0;
  for(const mesh of root.listMeshes()) for(const prim of mesh.listPrimitives()) {
    const count=prim.getIndices().getCount()/3;
    before+=count;
    // Keep the eyes, teeth and small details at source resolution.
    if(count>10000) {
      const simplifier=id==='pteranodon'?billSimplifier:MeshoptSimplifier;
      simplifyPrimitive(prim,{simplifier,ratio:id==='den'?.28:.43,error:.0015});
    }
    after+=prim.getIndices().getCount()/3;
  }
  for (const texture of root.listTextures()) resize(texture,/rough/.test(texture.getName())?512:1024);
  await doc.transform(prune({keepAttributes:true,keepLeaves:true}));
  // The input is already quantized. A second quantization pass changes joint transforms.
  doc.createExtension(EXTMeshoptCompression).setRequired(true)
    .setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});
  await io.write(output,doc);
  const result=await io.read(output);
  assert.deepEqual(stats(result),original);
  assert.ok(result.getRoot().listTextures().every(t=>Math.max(...t.getSize())<=1024));
  console.log(`${id}: ${before} → ${after} triangles, ${statSync(master).size} → ${statSync(output).size} bytes`);
}
