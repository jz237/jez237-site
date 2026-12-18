// Support is measured at the actual claw and toe surfaces. A collapsed
// wing finger can otherwise look correct in a test of bone origins alone.
import assert from 'node:assert/strict';
import { MathUtils, Vector3 } from 'three';
import { foldWings, perchRig, prepareFold } from '../runtime/perch.js';

export function checkPerch(f, skin, far) {
  const { model, root, bill } = f,
    g = skin.geometry;
  f.skinMesh = skin;
  prepareFold(skin);
  perchRig(f);
  const rest = Object.values(bill).map((b) => ({ b, q: b.quaternion.clone(), s: b.scale.clone() }));
  const bind = g.attributes.aBind;
  const scale = model.scale.x;
  const support = [[], [], [], []];
  let tip = 0;
  for (let i = 0; i < bind.count; i++) {
    const x = bind.getX(i),
      span = Math.abs(x);
    if (x > bind.getX(tip)) tip = i;
    if (span > 1.38 && span < 1.66) support[x > 0 ? 0 : 1].push(i);
    if (span > 0.21 && span < 0.35 && bind.getZ(i) < -0.49) support[x > 0 ? 2 : 3].push(i);
  }
  assert.ok(g.morphTargetsRelative);
  for (const attribute of ['position', 'normal']) assert.ok(g.morphAttributes[attribute][0].array.every(Number.isFinite));
  const surface = new Vector3(),
    last = new Vector3();
  const plane = new Vector3(1.16, 2.23, 0.42);
  const restore = () => {
    for (const { b, q } of rest) b.quaternion.copy(q);
  };
  f.heading = -2.14;
  f.perch = { target: plane };
  for (let j = 0; j <= 90; j++) {
    restore();
    const w = j / 90;
    root.rotation.set(-0.5 * MathUtils.smoothstep(w, 0.04, 0.61), f.heading, 0, 'YXZ');
    root.position.copy(plane);
    foldWings(f, w);
    root.updateMatrixWorld(true);
    skin.localToWorld(skin.getVertexPosition(tip, surface));
    assert.ok(surface.y > plane.y + 0.08 * scale, 'Wingtip through landing surface');
    if (j) assert.ok(surface.distanceTo(last) < 0.26 * scale, 'Wingtip jumped');
    last.copy(surface);
  }
  assert.equal(skin.morphTargetInfluences[0], 1);
  for (const { b, s } of rest) assert.ok(b.scale.equals(s), 'Bone length changed');
  for (const used of [null, new Set(far)])
    for (const points of support) {
      let low = Infinity;
      for (const i of points) {
        if (used && !used.has(i)) continue;
        low = Math.min(low, skin.localToWorld(skin.getVertexPosition(i, surface)).y);
      }
      assert.ok(Math.abs(low - plane.y) < 0.015 * scale, 'A foot missed the perch by ' + (low - plane.y) / scale);
    }
  restore();
  foldWings(f, 0);
  assert.equal(skin.morphTargetInfluences[0], 0);
}
