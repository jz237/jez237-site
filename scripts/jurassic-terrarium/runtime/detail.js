import { BufferAttribute, BufferGeometry, InterleavedBuffer, InterleavedBufferAttribute, Sphere, Vector3 } from 'three';
import { splitLips } from './palate.js';
import { sculpt } from './sculpt.js';
import { smoothNeck } from './cervical.js';
import { prepareFold } from './perch.js';
import { prepareCalf } from './growth.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { capLoaderTextures } from './skincap.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const temp = new Vector3(), scale = new Vector3();
const levels = new WeakMap();
export const skinFile = id => id + '.skin?v=' + (id === 'pteranodon' ? 3 : 2);

// This sidecar is an acceleration cache. Missing, stale and unsupported data all use
// the original live skin preparation and full index buffer.
export function bindSkin(mesh, payload) {
  if (!payload || payload.byteLength<8 || !MeshoptDecoder.supported) return false;
  const g=mesh.geometry;
  try {
    const len=new DataView(payload).getUint32(0,true);
    if(len>65536) return false;
    const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(payload,4,len)));
    const {n,count,bytes,lod,params}=meta;
    if(n!==g.attributes.position.count || count!==g.index.count || !(lod>0 && lod<count && lod%3===0)) return false;
    const weights=new Uint8Array(n*8), indices=new Uint32Array(lod);
    MeshoptDecoder.decodeVertexBuffer(weights,n,8,new Uint8Array(payload,4+len,bytes));
    MeshoptDecoder.decodeIndexBuffer(new Uint8Array(indices.buffer),lod,4,new Uint8Array(payload,4+len+bytes));
    if(indices.some(v=>v>=n)) return false;
    params.nostrils=params.nostrils.map(({x,y,z})=>new Vector3(x,y,z));
    const bind=new Float32Array(n*3);
    for(let i=0;i<n;i++) mesh.getVertexPosition(i,temp).toArray(bind,i*3);
    const data=new InterleavedBuffer(weights,8);
    g.setAttribute('aBind',new BufferAttribute(bind,3));
    g.setAttribute('aSoft',new InterleavedBufferAttribute(data,4,0,true));
    for(const [i,key] of ['aThin','aNeck','aNos'].entries())
      g.setAttribute(key,new InterleavedBufferAttribute(data,1,i+4,true));
    g.userData.jtSkin=params;
    const far=new BufferGeometry();
    far.attributes=g.attributes;
    far.morphAttributes=g.morphAttributes;
    far.morphTargetsRelative=true;
    far.userData=g.userData;
    far.setIndex(new BufferAttribute(n<65536?new Uint16Array(indices):indices,1));
    if (mesh.material.name?.startsWith('brachiosaurus_skin')) splitLips(far, false);
    levels.set(g,{full:g,far});
    levels.set(far,levels.get(g));
    return true;
  } catch { return false; }
}

export function shapeSkin(mesh,id) {
  sculpt(mesh,id,levels.get(mesh.geometry)?.far.index.array);
  if (id==='pteranodon') {
    prepareFold(mesh);
    smoothNeck(mesh);
  }
}

function compatible(a,b) {
  const A=a.skeleton, B=b.skeleton;
  if (A.bones.length!==B.bones.length) return false;
  return A.bones.every((bone,i)=>bone.name===B.bones[i].name &&
    A.boneInverses[i].elements.every((n,j)=>Math.abs(n-B.boneInverses[i].elements[j])<1e-5));
}

// Automatic and Balanced start with the compact GLBs. Upgrade the animal that fills
// the frame in place. The rig, actions, identity and current pose stay entirely live.
async function sharpen(mod,id) {
  const loader=capLoaderTextures(new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),mod.ctx.quality.tier>1?0:2048);
  const base=new URL('models/',document.baseURI);
  const [master,cache]=await Promise.all([
    loader.loadAsync(new URL(id+'.glb',base).href),
    fetch(new URL(skinFile(id),base)).then(r=>r.ok?r.arrayBuffer():null),
  ]);
  master.scene.updateMatrixWorld(true);
  let src;
  master.scene.traverse(o=>{ if(o.isSkinnedMesh && /_skin/.test(o.material?.name)) src=o; });
  if(!src || !bindSkin(src,cache)) return false;
  shapeSkin(src,id);
  if(id==='triceratops') prepareCalf(src);
  const template=mod.assets[id].gltf.scene;
  let baseMesh;
  template.traverse(o=>{ if(o.isSkinnedMesh && /_skin/.test(o.material?.name)) baseMesh=o; });
  if(!baseMesh || !compatible(baseMesh,src)) return false;
  const maps=['map','normalMap','roughnessMap','metalnessMap'];
  const uploaded=new Set();
  for(const key of maps) {
    const tex=src.material[key];
    if(tex && !uploaded.has(tex)) {
      await new Promise(resolve=>requestAnimationFrame(resolve));
      mod.ctx.renderer.initTexture(tex);
      uploaded.add(tex);
    }
  }
  const old=new Set(), prev=levels.get(baseMesh.geometry);
  const swap=mesh=>{
    if(!mesh) return;
    mesh.geometry=src.geometry;
    for (const key of maps) if(src.material[key]) {
      if(mesh.material[key]) old.add(mesh.material[key]);
      mesh.material[key]=src.material[key];
    }
  };
  swap(baseMesh);
  for (const d of mod.dinos) if(d.sp.id===id && d.skinMesh) {
    swap(d.skinMesh);
    d.skinU.uNosDepth.value=src.geometry.userData.jtSkin.nostrilDepth;
    d.skinU.uInvUnit.value=1/src.geometry.userData.jtSkin.perUnit;
  }
  for(const tex of old) tex.dispose();
  prev?.full.dispose();
  prev?.far.dispose();
  performance.mark('jt-detail-'+id);
  return true;
}

function requestDetail(mod,id) {
  if(mod.upgrading || mod.assets[id].requested) return;
  const asset=mod.assets[id];
  mod.upgrading=id;
  asset.requested=true;
  sharpen(mod,id).then(ok=>{asset.sharp=ok;}).catch(()=>{asset.sharp=false;})
    .finally(()=>{mod.upgrading=null;});
}

// The model's bind-pose bounds cannot cover a bending neck, banking wings or a tail sweep.
// Maintain a conservative sphere in each mesh's space and let Three test it separately
// against the main, shadow and reflection cameras. Behaviour continues off screen.
export function updateDetail(mod) {
  const {camera,quality}=mod.ctx;
  const lens=1/Math.tan(camera.fov*Math.PI/360);
  const story=mod.interact?.docu?.story,film=story?.d;
  let farCount=0, priority=0, subject;
  const upgrade=window.__jtBoot?.detail && quality.tier>0 && mod.loadDone && mod.clock>.45;
  for(const d of mod.dinos) {
    if (!d.detailMeshes) {
      d.detailMeshes=[];
      d.model.traverse(o=>{
        if(!o.isSkinnedMesh) return;
        o.boundingSphere=new Sphere();
        o.frustumCulled=true;
        d.detailMeshes.push(o);
      });
    }
    const p=d.root.position;
    const span=d.sp.flyer ? Math.max(1.12,d.length*2.6) : d.length;
    const dist=Math.max(.01,camera.position.distanceTo(p));
    const screen=span*lens/(2*dist);
    const limit=quality.pick(.24,.18,.125);
    const featured=(!film && d===mod.guide?.follow) || d===story?.partner || d===film || d===film?.owner || d===film?.duel?.def || d===film?.duel?.rex;
    if (upgrade && !mod.assets[d.sp.id]?.requested && (featured || screen>.38)) {
      const score=featured ? 5 : screen;
      if (score>priority) { subject=d.sp.id; priority=score; }
    }
    const low=!featured && screen < limit*(d.lowDetail?1.13:.88);
    d.lowDetail=low;
    d.root.updateWorldMatrix(true,true);
    for(const mesh of d.detailMeshes) {
      const bounds=mesh.boundingSphere;
      bounds.center.copy(p);
      if(!d.sp.flyer) bounds.center.y+=.4*d.height;
      mesh.worldToLocal(bounds.center);
      scale.setFromMatrixScale(mesh.matrixWorld);
      bounds.radius=(span*.87+.08)/Math.max(.00001,Math.min(scale.x,scale.y,scale.z));
      const pair=levels.get(mesh.geometry);
      if(pair) {
        mesh.geometry=low?pair.far:pair.full;
        if(low) farCount++;
      }
    }
  }
  if(subject) requestDetail(mod,subject);
  mod.distant=farCount;
}
