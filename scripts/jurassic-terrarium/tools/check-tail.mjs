// A parked animal next to a boulder must be able to clear it without
// driving its hips (and therefore both feet) forward. Exercise the
// bend with a moving obstacle and keep the result consistent at 30–120 Hz.
import assert from 'node:assert/strict';
import { Object3D, Quaternion, Vector3 } from 'three';
import { bendTail, clearTail } from '../runtime/tail.js';

function experiment(hz, kind) {
  const root = new Object3D(),
    tail = [];
  const p = new Vector3(),
    q = new Quaternion(),
    up = new Vector3(0, 1, 0),
    right = new Vector3(1, 0, 0);
  let parent = root;
  for (let i = 0; i < 8; i++) {
    const b = new Object3D();
    b.position.set(0, i === 0 ? 0.42 : 0, i === 0 ? 0 : -0.16);
    parent.add(b);
    tail.push(b);
    parent = b;
  }
  const tip = tail.pop();
  const obstacle = { x: 0.074, z: -0.89, r: 0.097, crownY: kind === 'boulder' ? 0.53 : 1.5, kind };
  const layer = { height: () => 0 };
  const d = {
    _tailEnd: tip,
    root,
    model: root,
    skinMesh: {},
    flex: { tail },
    sp: {},
    k: 1,
    grow: 1,
    heading: 0,
    _caps: tail.map((_, i) => ({ tail: i, r: 0.07 - i * 0.008, down: 0.022 })),
    mod: { footing: layer, trunkGrid: new Map([['0,-2', [obstacle]]]) },
    turnBone(b, axis, value) {
      const v = (axis === 'x' ? right : up).clone().applyQuaternion(b.getWorldQuaternion(q).invert());
      b.rotateOnAxis(v, value);
    },
  };
  let min = Infinity,
    max = 0,
    previous = null;
  const samples = [];
  const dt = 1 / hz;
  for (let i = 0; i < 4 * hz; i++) {
    const t = i * dt;
    for (const b of tail) b.quaternion.identity();
    obstacle.x = 0.074 + Math.max(0, 0.52 - t, t - 2.15) * 0.72;
    root.position.y = 0;
    bendTail(d, dt);
    root.position.y = -0.045;
    clearTail(d, dt);
    tip.getWorldPosition(p);
    if (previous) max = Math.max(max, p.distanceTo(previous) / dt);
    previous = p.clone();
    if (i % (hz / 10) === 0) samples.push(previous);
    if (t > 1 && t < 2) {
      tail[6].getWorldPosition(p);
      min = Math.min(
        min,
        kind === 'boulder' ? p.y - obstacle.crownY : Math.hypot(p.x - obstacle.x, p.z - obstacle.z) - obstacle.r,
      );
    }
  }
  assert.ok(min > 0.016, kind + ' clearance ' + min);
  assert.ok(max < 4.2, kind + ' speed ' + max);
  assert.ok(previous.distanceTo(p.set(0, 0.375, -1.12)) < 0.004, 'tail did not relax');
  return samples;
}
for (const kind of ['boulder', 'tree']) {
  const fine = experiment(120, kind);
  for (const rate of [30, 60]) {
    const run = experiment(rate, kind);
    const delta = Math.max(...run.map((p, i) => p.distanceTo(fine[i])));
    assert.ok(delta < 0.054, kind + ' variation ' + delta);
  }
}
