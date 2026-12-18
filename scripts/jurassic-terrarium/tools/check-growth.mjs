import assert from 'node:assert/strict';
import { BufferAttribute, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'meshoptimizer';
import { sculpt } from '../runtime/sculpt.js';
import { prepareCalf } from '../runtime/growth.js';

// Check the actual compact and full meshes, including the sparse index
// buffers used at a distance. Position offsets interpolate linearly. Signed
// triangle area relative to the adult normal is quadratic, so testing its
// minimum on [0,1] covers every growth stage.
export async function checkGrowth(bytes, params, far) {
  globalThis.self = globalThis;
  globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene } = await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '');
  scene.updateMatrixWorld(true);
  let mesh;
  scene.traverse((o) => {
    if (o.isSkinnedMesh && /_skin/.test(o.material.name)) mesh = o;
  });
  const g = mesh.geometry;
  const count = g.attributes.position.count;
  const p = new BufferAttribute(new Float32Array(count * 3), 3);
  const base = new Vector3();
  for (let i = 0; i < count; i++) mesh.getVertexPosition(i, base).toArray(p.array, i * 3);
  g.setAttribute('aBind', p);
  g.userData.jtSkin = params;
  sculpt(mesh, 'triceratops');
  const adult = p.clone();
  for (let i = 0; i < count; i++) mesh.getVertexPosition(i, base).toArray(adult.array, i * 3);
  prepareCalf(mesh);
  const delta = g.morphAttributes.position[0],
    normal = g.morphAttributes.normal[0];
  assert.ok(g.morphTargetsRelative && mesh.morphTargetInfluences[0] === 0);
  assert.ok(delta.array.every(Number.isFinite) && normal.array.every(Number.isFinite));
  let reach = 0;
  for (let i = 0; i < count; i++) {
    const movement = base.fromBufferAttribute(delta, i).length() * params.perUnit;
    if (p.getZ(i) < 2.5) assert.equal(movement, 0);
    reach = Math.max(reach, movement);
  }
  assert.ok(reach > 0.62 && reach < 0.86, 'Unexpected brow horn length');

  checkShape(adult, delta, g.index.array, far, params.perUnit, 'calf', 900);
}

export function checkShape(p, delta, index, far, unit, label, minimum = 1) {
  const base = new Vector3();
  const u = new Vector3(),
    v = new Vector3(),
    du = new Vector3(),
    dv = new Vector3();
  const n = new Vector3(),
    temp = new Vector3();
  for (const idx of [index, far]) {
    let moved = 0;
    for (let k = 0; k < idx.length; k += 3) {
      const i = idx[k],
        j = idx[k + 1],
        l = idx[k + 2];
      base.fromBufferAttribute(delta, i);
      du.fromBufferAttribute(delta, j).sub(base).multiplyScalar(unit);
      dv.fromBufferAttribute(delta, l).sub(base).multiplyScalar(unit);
      if (!du.lengthSq() && !dv.lengthSq()) continue;
      moved++;
      base.fromBufferAttribute(p, i);
      u.fromBufferAttribute(p, j).sub(base);
      v.fromBufferAttribute(p, l).sub(base);
      n.crossVectors(u, v);
      const a = n.lengthSq();
      if (a < 1e-18) continue;
      const b = n.dot(temp.crossVectors(du, v)) + n.dot(temp.crossVectors(u, dv));
      const c = n.dot(temp.crossVectors(du, dv));
      const t = c > 0 ? Math.max(0, Math.min(1, -b / (2 * c))) : 0;
      const min = Math.min(a + b + c, a + t * (b + t * c));
      assert.ok(min > 0, `Reversed ${label} triangle ${k / 3} of ${idx.length / 3}`);
    }
    assert.ok(moved > minimum);
  }
}
