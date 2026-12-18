// Inspect both real flight rigs, including the sparse distance shells.
// Sampling a transform at the jaw's origin would miss a crossed tip.
import assert from 'node:assert/strict';
import { Ray, Group, BufferAttribute, MathUtils, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'meshoptimizer';
import { sculpt } from '../runtime/sculpt.js';
import { measureBill, openBill, billCentre, settleBill, holdCatch } from '../runtime/bill.js';
import { checkEdges, checkGroom } from './check-groom.mjs';
import { checkPerch } from './check-perch.mjs';
import { checkWings } from './check-wing.mjs';
import { checkShape } from './check-growth.mjs';

export async function checkBill(bytes, params, far, weights) {
  globalThis.self = globalThis;
  globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene: model, animations } = await loader.parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    '',
  );
  const rig = { root: new Group(), model, bill: {}, fish: new Group() };
  rig.root.add(model, rig.fish);
  rig.root.updateMatrixWorld(true);
  let skin;
  model.traverse((o) => {
    if (o.isBone) rig.bill[o.name] = o;
    if (o.isSkinnedMesh && /_skin/.test(o.material.name)) skin = o;
  });
  const g = skin.geometry;
  const bind = new BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3);
  const v = new Vector3(),
    n = new Vector3(),
    p = new Vector3();
  for (let i = 0; i < bind.count; i++) skin.getVertexPosition(i, v).toArray(bind.array, i * 3);
  g.setAttribute('aBind', bind);
  g.userData.jtSkin = params;
  sculpt(skin, 'pteranodon', far);
  const delta = new BufferAttribute(new Float32Array(bind.count * 3), 3);
  for (const flare of [0, 1]) {
    for (let i = 0; i < bind.count; i++) {
      n.fromBufferAttribute(g.attributes.normal, i).normalize();
      skin.getVertexPosition(i, v).sub(p.fromBufferAttribute(bind, i));
      if (v.lengthSq() < 1e-13) v.set(0, 0, 0);
      v.addScaledVector(n, ((-flare * weights[i * 8 + 6]) / 255) * params.nostrilDepth * params.perUnit);
      if (p.z < 0.38 || Math.abs(p.x) > 0.15) assert.ok(v.length() < 0.0005, 'Moved a wing or the body');
      assert.ok(v.length() < 0.05, 'Excessive beak displacement');
      v.toArray(delta.array, i * 3);
    }
    checkShape(bind, delta, g.index.array, far, 1, 'bill', 80);
  }
  measureBill(rig);
  checkEdges(rig, skin, far);
  // Intersect the *skinned* bill at the grip, including both sparse
  // index buffers. The four hits are the bottom, floor, roof and top.
  // Allow the rounding on the inside of the compact shell.
  const a = new Vector3(),
    b = new Vector3(),
    c = new Vector3();
  const ray = new Ray(new Vector3(0.0001, 0.14, 1.821), new Vector3(0, 1, 0));
  for (const indices of [g.index.array, far]) {
    const triangles = [];
    for (let k = 0; k < indices.length; k += 3) {
      const tri = indices.subarray(k, k + 3);
      if (tri.some((i) => bind.getZ(i) > 1.72)) triangles.push(tri);
    }
    for (const angle of [0.0006, 0.09, 0.186, 0.27]) {
      openBill(rig, angle);
      rig.root.updateMatrixWorld(true);
      const hits = [];
      for (const [i, j, k] of triangles) {
        skin.getVertexPosition(i, a);
        skin.getVertexPosition(j, b);
        skin.getVertexPosition(k, c);
        if (ray.intersectTriangle(a, b, c, false, v)) hits.push(v.y);
      }
      hits.sort((a, b) => a - b);
      assert.equal(hits.length, 4);
      const gap = hits[2] - hits[1];
      const mid = (hits[2] + hits[1]) * 0.5;
      assert.ok(Math.abs(gap - 0.721 * Math.tan(angle)) < 0.007, 'Bent the hard part of the bill');
      assert.ok(Math.abs(mid - billCentre(rig, p).y) < 0.005, 'Grip outside the moving edges');
    }
  }
  model.scale.setScalar(1 / 5.5);
  rig.root.position.set(1.2, 2.15, -0.62);
  rig.root.rotation.set(0.19, -1.51, 0.47);
  rig.root.updateMatrixWorld(true);
  // Keep the original bind-space calibration when the parent moves.
  // Re-measuring here would bake the preceding open pose into the jaw.
  const { jaw, head } = rig.bill;
  const roof = new Vector3(),
    chin = new Vector3();
  const { smoothstep } = MathUtils;
  let last = -1;
  for (let frame = 0; frame <= 60; frame++) {
    const angle = 0.005 * frame;
    openBill(rig, angle);
    const gap = head.localToWorld(roof.copy(rig.beak.roof)).distanceTo(jaw.localToWorld(chin.copy(rig.beak.chin)));
    assert.ok(gap > last && gap < 0.04);
    assert.ok(Math.abs(gap - (2 * Math.sin(angle / 2) * 0.721) / 5.5) < 0.0002);
    last = gap;
  }
  for (const size of [0.76, 0.83, 1]) {
    rig.catchSize = size;
    for (let frame = 0; frame <= 172; frame++) {
      const left = Math.max(0, 2.86 - frame / 60);
      const display = smoothstep(left, 0.02, 0.47);
      const gulp = smoothstep(left, 0.14, 0.48) * (1 - smoothstep(left, 0.54, 0.83));
      rig.root.rotation.z = Math.sin(left * 4) * 0.81;
      rig.root.updateMatrixWorld(true);
      openBill(rig, 0.26);
      holdCatch(rig, left, display, gulp);
      const centre = billCentre(rig, v).lerp(jaw.getWorldPosition(p), 1 - display);
      assert.ok(rig.fish.getWorldPosition(n).distanceTo(centre) < 1e-6, 'Lost the catch on a bank');
      assert.ok(Math.abs(rig.fish.quaternion.lengthSq() - 1) < 1e-5);
      const pose = jaw.quaternion.clone();
      holdCatch(rig, left, display, gulp);
      assert.ok(pose.equals(jaw.quaternion), 'Double gape');
    }
  }
  settleBill(rig, 0);
  const closed = jaw.quaternion.clone();
  rig.croakT = 0.38;
  settleBill(rig, 0);
  assert.ok(closed.angleTo(jaw.quaternion) > 0.1);
  settleBill(rig, 0.5);
  assert.ok(closed.equals(jaw.quaternion));
  rig.perch = { act: { kind: 'preen', t: 0.56, len: 1.14 } };
  settleBill(rig, 0);
  assert.ok(closed.angleTo(jaw.quaternion) > 0.065);
  checkWings(rig, skin, animations);
  checkPerch(rig, skin, far);
  checkGroom(rig, skin, far);
}
