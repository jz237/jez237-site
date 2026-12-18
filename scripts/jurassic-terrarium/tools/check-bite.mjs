import assert from 'node:assert/strict';
import { AnimationMixer, BufferAttribute, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'meshoptimizer';
import { sculpt, gape } from '../runtime/sculpt.js';
import { crowns } from '../runtime/crowns.js';
import { checkShape } from './check-growth.mjs';

export async function checkBite(bytes, params, far, weights) {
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
  sculpt(skin, 'trex');
  const movement = new BufferAttribute(new Float32Array(bind.count * 3), 3);
  for (const lip of [0, 1]) {
    skin.morphTargetInfluences[0] = lip;
    for (const flare of [0, 1]) {
      for (let i = 0; i < bind.count; i++) {
        n.fromBufferAttribute(g.attributes.normal, i).normalize();
        skin.getVertexPosition(i, v).sub(p.fromBufferAttribute(bind, i));
        const nostril = weights[i * 8 + 6] / 255;
        v.addScaledVector(n, -flare * nostril * params.nostrilDepth * params.perUnit);
        if (p.z < 3.65 || Math.hypot(p.y - 3.98, p.z - 4.29) < 0.062)
          assert.ok(v.length() < 0.0005, 'Moved the body or eyelid');
        assert.ok(v.length() < 0.1);
        v.toArray(movement.array, i * 3);
      }
      checkShape(bind, movement, g.index.array, far, 1, 'tyrannosaur');
    }
  }
  // The nose and lip regions do not overlap. Interpolate each against
  // the sculpted head as well as checking the endpoints against the source.
  skin.morphTargetInfluences[0] = 0;
  const open = movement.clone();
  for (let i = 0; i < bind.count; i++) skin.getVertexPosition(i, v).toArray(open.array, i * 3);
  checkShape(open, g.morphAttributes.position[0], g.index.array, far, params.perUnit, 'lip', 1);

  crowns(teeth);
  const { bones } = skin.skeleton;
  const jaw = bones.find((b) => b.name === 'jaw'),
    head = bones.find((b) => b.name === 'head');
  const neutral = jaw.quaternion.clone(),
    fixed = head.matrixWorld.clone();
  const mixer = new AnimationMixer(scene);
  const clip = animations.find((c) => c.name === 'roar');
  mixer.clipAction(clip).reset().play();

  // A separating plane between two convex hulls proves the actual
  // crowns inside them cannot intersect, including between sampled tips.
  const length = teeth.geometry.attributes.position.count / 44;
  const rows = Array.from({ length: 44 }, () => Array.from({ length }, () => new Vector3()));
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
  for (let i = 0; i <= 60; i++) {
    mixer.setTime((0.12 + (i * 0.15) / 60) * clip.duration);
    scene.updateMatrixWorld(true);
    const oriented = fixed.clone().multiply(head.matrixWorld.clone().invert());
    const angle = gape(jaw, neutral);
    if (!i) assert.ok(Math.abs(angle) < 0.005);
    if (i === 60) assert.ok(angle > 0.59);
    rows.forEach((row, tooth) =>
      row.forEach((p, j) => {
        teeth
          .getVertexPosition(tooth * length + j, p)
          .applyMatrix4(teeth.matrixWorld)
          .applyMatrix4(oriented);
        if (tooth < 12 || (tooth >= 24 && tooth < 34)) p.x = -p.x;
        assert.ok(p.x > 0, 'Crossed the midline');
      }),
    );
    for (const s of [0, 1])
      for (let j = 0; j < 12; j++)
        for (let k = 0; k < 10; k++)
          assert.ok(apart(rows[s * 12 + j], rows[24 + s * 10 + k]), 'Crown contact at angle ' + angle);
  }
}
