import assert from 'node:assert/strict';
import { AnimationMixer, BufferAttribute, BufferGeometry, Matrix4, Vector3, MathUtils, Ray } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'meshoptimizer';
import { sculpt, gape } from '../runtime/sculpt.js';
import { splitLips } from '../runtime/palate.js';
import { crowns } from '../runtime/crowns.js';
import { checkShape } from './check-growth.mjs';

export async function checkBite(bytes, params, far, weights, id) {
  const leaf = id === 'brachiosaurus';
  globalThis.self = globalThis;
  globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene, animations } = await loader.parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    '',
  );
  scene.updateMatrixWorld(true);
  let skin, teeth;
  scene.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    if (/_skin/.test(o.material.name)) skin = o;
    if (/_tooth/.test(o.material.name)) teeth = o;
  });
  const g = skin.geometry;
  const bind = new BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3);
  const v = new Vector3(),
    n = new Vector3(),
    p = new Vector3();
  for (let i = 0; i < bind.count; i++) skin.getVertexPosition(i, v).toArray(bind.array, i * 3);
  g.setAttribute('aBind', bind);
  g.userData.jtSkin = params;
  const old = g.index.count;
  sculpt(skin, id);
  if (leaf) {
    const low = new BufferGeometry();
    low.setAttribute('aBind', bind);
    low.setIndex(new BufferAttribute(far, 1));
    splitLips(low, false);
    assert.ok(g.index.count < old && low.index.count < far.length, 'Fused tips of the jaws');
    far = low.index.array;
  }
  const movement = new BufferAttribute(new Float32Array(bind.count * 3), 3);
  for (const lip of [0, 1]) {
    skin.morphTargetInfluences[0] = lip;
    for (const flare of [0, 1]) {
      for (let i = 0; i < bind.count; i++) {
        n.fromBufferAttribute(g.attributes.normal, i).normalize();
        skin.getVertexPosition(i, v).sub(p.fromBufferAttribute(bind, i));
        if (v.lengthSq() < 1e-13) v.set(0, 0, 0);
        const nostril = weights[i * 8 + 6] / 255;
        v.addScaledVector(n, -flare * nostril * params.nostrilDepth * params.perUnit);
        if (
          leaf
            ? p.z < 9.8 || Math.hypot(p.y - 11.042, p.z - 10.283) < 0.053
            : p.z < 3.65 || Math.hypot(p.y - 3.98, p.z - 4.29) < 0.062
        )
          assert.ok(v.length() < 0.0005, 'Moved the body or eyelid');
        assert.ok(v.length() < 0.1);
        v.toArray(movement.array, i * 3);
      }
      checkShape(bind, movement, g.index.array, far, 1, id);
    }
  }
  // The nose and lip regions do not overlap. Interpolate each against
  // the sculpted head as well as checking the endpoints against the source.
  skin.morphTargetInfluences[0] = 0;
  const open = movement.clone();
  for (let i = 0; i < bind.count; i++) skin.getVertexPosition(i, v).toArray(open.array, i * 3);
  checkShape(open, g.morphAttributes.position[0], g.index.array, far, params.perUnit, 'lip', 1);

  crowns(teeth, id);
  const { bones } = skin.skeleton;
  const jaw = bones.find((b) => b.name === 'jaw'),
    head = bones.find((b) => b.name === 'head');
  const neutral = jaw.quaternion.clone(),
    fixed = head.matrixWorld.clone();
  const mixer = new AnimationMixer(scene);
  if (leaf)
    fixed.premultiply(new Matrix4().makeTranslation(0, -10.98, -10.05)).premultiply(new Matrix4().makeRotationX(-Math.PI / 6));
  const clip = animations.find((c) => c.name === (leaf ? 'idle' : 'roar'));
  mixer.clipAction(clip).reset().play();

  // A separating plane between two convex hulls proves the actual
  // crowns inside them cannot intersect, including between sampled tips.
  const length = teeth.geometry.userData.crownSize;
  const up = leaf ? 10 : 12,
    lo = leaf ? 8 : 10;
  const rows = Array.from({ length: 2 * (up + lo) }, () => Array.from({ length }, () => new Vector3()));
  const planes = [new Vector3(0, 1, 0), new Vector3(0, 0, 1), new Vector3(0, 0, -1)];
  for (const z of [-0.2, 0, 0.1, 0.18, 0.29, 0.5])
    for (const y of [0, 0.09, -0.16, 0.25]) planes.push(new Vector3(1, y, z).normalize());
  function apart(upper, lower) {
    return planes.some((d) => {
      let a = Infinity,
        b = -Infinity;
      for (const p of upper) a = Math.min(a, p.dot(d));
      for (const p of lower) b = Math.max(b, p.dot(d));
      return a - b > 0.002;
    });
  }
  mixer.setTime(0.1);
  const idle = jaw.quaternion.clone();
  let sealed = false;
  for (let i = 0; i <= 60; i++) {
    mixer.setTime((0.12 + (i * 0.15) / 60) * clip.duration);
    if (leaf) {
      jaw.quaternion.copy(idle);
      jaw.rotateX(-i * 0.0036);
    }
    scene.updateMatrixWorld(true);
    const oriented = fixed.clone().multiply(head.matrixWorld.clone().invert());
    const angle = gape(jaw, neutral, id);
    if (!i) assert.ok(Math.abs(angle) < 0.005);
    if (!sealed && angle >= (leaf ? 0.018 : 0.027)) {
      assert.ok(angle < 0.039);
      skin.morphTargetInfluences[0] = 1 - MathUtils.smoothstep(angle, leaf ? 0.024 : 0.009, leaf ? 0.117 : 0.248);
      assert.deepEqual(visibleTeeth(skin, teeth, oriented, leaf, up, lo), [0, 0], 'Exposed teeth during a quiet breath');
      sealed = true;
    }
    if (i === 60) {
      skin.morphTargetInfluences[0] = 0;
      assert.ok(
        sealed && visibleTeeth(skin, teeth, oriented, leaf, up, lo).every((n) => n > 80),
        'Missing teeth during opening',
      );
    }
    if (i === 60) assert.ok(angle > (leaf ? 0.209 : 0.59));
    rows.forEach((row, tooth) =>
      row.forEach((p, j) => {
        teeth
          .getVertexPosition(tooth * length + j, p)
          .applyMatrix4(teeth.matrixWorld)
          .applyMatrix4(oriented);
        if (tooth < up || (tooth >= 2 * up && tooth < 2 * up + lo)) p.x = -p.x;
        assert.ok(p.x > 0, 'Crossed the midline at ' + tooth + ' ' + p.x);
      }),
    );
    for (const s of [0, 1])
      for (let j = 0; j < up; j++)
        for (let k = 0; k < lo; k++)
          assert.ok(apart(rows[s * up + j], rows[2 * up + s * lo + k]), 'Crown contact at angle ' + angle + ' ' + j + ' ' + k);
  }
}

// Cast rays outward from actual enamel samples. A quiet breath should
// leave a continuous lip in front of them, including from below the
// chin. An open jaw must expose the tips from both sides.
function visibleTeeth(skin, teeth, oriented, leaf, up, lo) {
  const q = new Vector3();
  const geometry = skin.geometry;
  const transform = (m, i) => m.getVertexPosition(i, new Vector3()).applyMatrix4(m.matrixWorld).applyMatrix4(oriented);
  const points = Array.from({ length: geometry.attributes.position.count }, (_, i) => transform(skin, i));
  const triangles = [];
  const index = geometry.index.array;
  for (let i = 0; i < index.length; i += 3) {
    const a = points[index[i]],
      b = points[index[i + 1]],
      c = points[index[i + 2]];
    if (Math.max(a.z, b.z, c.z) < (leaf ? 0.26 : 4.1) || Math.min(a.y, b.y, c.y) > (leaf ? 0.11 : 3.83)) continue;
    triangles.push([a, b, c]);
  }
  const ray = new Ray();
  const length = teeth.geometry.userData.crownSize;
  const seen = [0, 0];
  for (let j = 0; j < 2 * (up + lo); j++) {
    const side = j < up || (j >= 2 * up && j < 2 * up + lo) ? -1 : 1;
    for (const i of [24, 30, 48, 54, length - 2]) {
      ray.origin.copy(transform(teeth, j * length + i));
      for (const [x, y, z] of [
        [1, 0, 0],
        [1, -0.36, 0],
        [0.7, -0.32, 0.7],
        [0, -0.45, 1],
      ]) {
        ray.direction.set(side * x, y, z).normalize();
        if (!triangles.some(([a, b, c]) => ray.intersectTriangle(a, b, c, false, q))) seen[side < 0 ? 0 : 1]++;
      }
    }
  }
  return seen;
}
