// Exercise the skinned sole, including heels, in the actual GLBs. A wrist
// position alone can look correct while a toe is entirely underground.
import assert from 'node:assert/strict';
import { AnimationMixer, BufferAttribute, Group, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'meshoptimizer';
import { checkTransitions, checkCycles } from './check-transitions.mjs';
import { checkSteps } from './check-steps.mjs';
import { Flex } from '../runtime/flex.js';
import { sculpt } from '../runtime/sculpt.js';
import { faces } from '../runtime/faces.js';
import { checkShape } from './check-growth.mjs';
import { Feet } from '../runtime/feet.js';

export async function checkStance(bytes, id, clips, dt, params, far) {
  globalThis.self = globalThis;
  globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene: model, animations } = await loader.parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    '',
  );
  checkCycles(animations, clips);
  const v = new Vector3(),
    root = new Group();
  root.add(model);
  root.updateMatrixWorld(true);
  let skin;
  model.traverse((o) => {
    if (o.isSkinnedMesh && /_skin/.test(o.material.name)) skin = o;
  });
  const g = skin.geometry,
    attr = g.attributes,
    bones = skin.skeleton.bones;
  const bind = new BufferAttribute(new Float32Array(attr.position.count * 3), 3);
  for (let i = 0; i < bind.count; i++) skin.getVertexPosition(i, v).toArray(bind.array, i * 3);
  g.setAttribute('aBind', bind);
  if (id === 'triceratops' || id === 'stegosaurus') {
    g.userData.jtSkin = params;
    sculpt(skin, id);
    const delta = new BufferAttribute(new Float32Array(bind.count * 3), 3);
    const [ex, ey, ez, radius] = faces[id].eye;
    const p = new Vector3();
    for (let i = 0; i < bind.count; i++) {
      p.fromBufferAttribute(bind, i);
      skin.getVertexPosition(i, v).sub(p);
      if (Math.hypot(Math.abs(p.x) - ex, p.y - ey, p.z - ez) < 1.35 * radius)
        assert.ok(v.length() < 0.0005, id + ' moved eyelid');
      assert.ok(v.length() < 0.06);
      v.toArray(delta.array, i * 3);
    }
    checkShape(bind, delta, g.index.array, far, 1, id);
  }
  checkLook(model, bones, id);
  const mixer = new AnimationMixer(model);
  const idle = mixer.clipAction(animations.find((a) => a.name === 'idle'));
  const scale = 1 / 5.5;
  model.scale.setScalar(scale);
  const field = { height: (x, z) => field.sx * x + field.sz * z };
  const feet = new Feet(model, root, field, { skin });
  assert.equal(feet.legs.length, id === 'trex' ? 2 : 4);
  const ids = feet.legs.map((l) => {
    assert.ok(l.pad?.points.length >= 3);
    const a = bones.indexOf(l.contact),
      b = bones.indexOf(l.c);
    const vs = [];
    for (let i = 0; i < bind.count; i++) {
      const k = attr.skinIndex.getX(i);
      if ((k === a || k === b) && bind.getY(i) * scale < feet.hipH * 0.08) vs.push(i);
    }
    assert.ok(vs.length > 10);
    return vs;
  });
  // An interrupted clip retains its last blend weight even after
  // stopAllAction. Keep the standalone stride tests at full weight.
  checkTransitions(new AnimationMixer(model), animations, bones, dt);
  checkSteps({ model, root, field, skin, ids, mixer, animations, id, clips, dt });
  for (const size of id === 'triceratops' ? [1, 0.14, 0.37] : [1]) {
    model.scale.setScalar(size * scale);
    for (const [sx, sz, yaw] of [
      [0, 0, 0.3],
      [0.21, -0.28, -1.27],
      [-0.36, 0.13, 2.7],
      [0.12, 0.21, 1.31],
    ]) {
      field.sx = sx;
      field.sz = sz;
      const fore = sx * Math.sin(yaw) + sz * Math.cos(yaw);
      const side = sx * Math.cos(yaw) - sz * Math.sin(yaw);
      root.rotation.set(-Math.atan(fore) * 0.85, yaw, Math.atan(side) * 0.52, 'YXZ');
      root.position.set(0, 0, 0);
      for (const leg of feet.legs) {
        leg.lock = leg.rel = null;
        leg.lockW = 0;
        leg.minY = undefined;
        leg.down = true;
      }
      idle.reset().play();
      mixer.setTime(0.86);
      feet.update(0, { initial: true, plant: true });
      root.updateMatrixWorld(true);
      feet.legs.forEach((leg, j) => {
        assert.equal(leg.lockW, 1);
        let gap = Infinity;
        for (const i of ids[j]) {
          skin.getVertexPosition(i, v).applyMatrix4(skin.matrixWorld);
          gap = Math.min(gap, v.y - field.height(v.x, v.z));
        }
        // A slight compression seats the pad. A floating heel or a
        // buried claw breaks contact even if the ankle height is right.
        const relative = gap / feet.hipH;
        assert.ok(
          relative > -0.012 && relative < 0.002,
          JSON.stringify({ id, leg: leg.contact.name, size, sx, sz, relative }),
        );
      });
      idle.stop();
    }
  }
}

// Abruptly swap targets. Test the actual world-space rotation of the
// skull, including the slower contribution from the neck.
function checkLook(model, bones, id) {
  const base = bones.map((b) => b.quaternion.clone());
  const reset = () => bones.forEach((b, i) => b.quaternion.copy(base[i]));
  for (const hz of [24, 60]) {
    const f = new Flex(model, {
      heavy: id === 'brachiosaurus',
      horned: id === 'triceratops',
      plated: id === 'stegosaurus',
      predator: id === 'trex',
    });
    const q = f.head.quaternion.clone();
    const prev = f.head.getWorldQuaternion(q.clone());
    const bend = { x: 0, y: 0 };
    let peak = 0;
    for (const sign of [1, -1]) {
      const look = { yaw: sign, pitch: sign * 0.28 };
      for (let frame = 0; frame < 2 * hz; frame++) {
        reset();
        f.update(1 / hz, { look, calm: 0 });
        f.head.getWorldQuaternion(q);
        f.compression(bend, 1 / hz);
        peak = Math.max(peak, q.angleTo(prev) * hz);
        prev.copy(q);
      }
      assert.ok(sign * bend.x > 0.5 && sign * bend.y < -0.12, JSON.stringify({ id, bend }));
      assert.ok(sign * f.neckYaw > 0.65 && Math.abs(f.yawVelocity) < 0.03, id + ' did not settle');
    }
    assert.ok(peak < 4.4, JSON.stringify({ id, hz, peak }));
    reset();
  }
}
