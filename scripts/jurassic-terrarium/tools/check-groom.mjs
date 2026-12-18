import assert from 'node:assert/strict';
import { Vector3, Quaternion, Box3, Ray, Triangle, Group, MathUtils } from 'three';
import { smoothNeck, neckArcs, curveNeck } from '../runtime/cervical.js';
import { foldWings, seat } from '../runtime/perch.js';
import { advanceGroom, groom } from '../runtime/groom.js';
import { settleBill } from '../runtime/bill.js';

const ray = new Ray(),
  hit = new Vector3();
const crosses = (a, b) => {
  for (let i = 0; i < 3; i++) {
    ray.origin.copy(a[i]);
    ray.direction.subVectors(a[(i + 1) % 3], a[i]);
    const len = ray.direction.lengthSq();
    ray.direction.normalize();
    if (!ray.intersectTriangle(b[0], b[1], b[2], false, hit)) continue;
    const d = hit.distanceToSquared(a[i]);
    if (d > 1e-12 && d < len - 1e-12) return true;
  }
  return false;
};

// Sample the closed blades themselves. A ray through the middle of
// the grip misses long triangles that cross closer to the hinge or tip.
export function checkEdges(f, skin, far) {
  const { aBind: p, skinWeight: w } = skin.geometry.attributes;
  const vertex = [];
  settleBill(f, 0);
  f.root.updateMatrixWorld(true);
  for (const idx of [skin.geometry.index.array, far]) {
    const roof = [],
      chin = [];
    for (let j = 0; j < idx.length; j += 3) {
      if (Math.max(p.getZ(idx[j]), p.getZ(idx[j + 1]), p.getZ(idx[j + 2])) < 1.48) continue;
      const ids = [idx[j], idx[j + 1], idx[j + 2]];
      const tri = ids.map((i) => (vertex[i] ??= skin.getVertexPosition(i, new Vector3())));
      const list = ids.reduce((s, i) => s + w.getY(i), 0) > 1.5 ? chin : roof;
      list.push({ tri, box: new Box3().setFromPoints(tri) });
    }
    assert.ok(roof.length > 50 && chin.length > 50);
    for (const a of chin)
      for (const b of roof) {
        if (!a.box.intersectsBox(b.box) || a.tri.some((p) => b.tri.includes(p))) continue;
        assert.ok(!crosses(a.tri, b.tri) && !crosses(b.tri, a.tri), 'Closed bill intersects itself');
      }
  }
}

export function checkGroom(f, skin, far) {
  const { model, bill, root } = f;
  f.skinU = { uCall: { value: 0 } };
  smoothNeck(skin);
  model.traverse((b) => {
    if (b.isBone) bill[b.name] = b;
  });
  neckArcs(f);
  const { aBind: p, skinWeight: w, skinIndex: k } = skin.geometry.attributes;
  const helper = skin.skeleton.bones.indexOf(f.arcs[0].via);
  const counts = [0, 0];
  const beak = [],
    hand = [[], []],
    surface = [];
  // The wrist spans larger triangles at a distance. A nearest-vertex
  // test mistakes the centre of such a triangle for empty space.
  for (const idx of [skin.geometry.index.array, far]) {
    const end = [],
      left = [],
      right = [];
    for (let j = 0; j < idx.length; j += 3) {
      if (p.getZ(idx[j]) > 1.912) {
        end.push([0, 1, 2].map((k) => (surface[idx[j + k]] ??= new Vector3())));
        continue;
      }
      if (Math.abs(p.getX(idx[j])) < 1.16 || Math.abs(p.getX(idx[j])) > 1.64) continue;
      const [a, b, c] = [0, 1, 2].map((k) => (surface[idx[j + k]] ??= new Vector3()));
      (p.getX(idx[j]) > 0 ? left : right).push(new Triangle(a, b, c));
    }
    beak.push(end);
    hand[0].push(right);
    hand[1].push(left);
  }
  const box = new Box3();
  const samples = Object.keys(surface).map(Number);
  let tip = -1;
  for (let i = 0; i < p.count; i++) {
    if (k.getZ(i) >= helper) {
      counts[k.getZ(i) - helper]++;
      assert.ok(Math.abs(w.getX(i) + w.getY(i) + w.getZ(i) - 1) < 1e-5);
    }
    if (p.getZ(i) > 1.85 && w.getY(i) > 0.99 && (tip < 0 || p.getZ(i) > p.getZ(tip))) tip = i;
  }
  assert.ok(tip >= 0 && counts.every((n) => n > 10));
  const rest = Object.values(bill).map((b) => [b, b.quaternion.clone()]);
  const v = new Vector3(),
    nose = new Vector3(),
    prev = new Vector3(),
    q = new Quaternion();
  const pos = (f.pos = new Vector3(-1.13, 2.05, 0.8)),
    scale = model.scale.x;
  const setPose = (act, fold = 1) => {
    for (const [b, quat] of rest) b.quaternion.copy(quat);
    root.position.copy(pos);
    root.rotation.set(-0.5, f.heading, 0, 'YXZ');
    f.perch.fold = fold;
    f.perch.act = act;
    settleBill(f, 0);
    foldWings(f, fold);
    groom(f, act);
    seat(f);
    curveNeck(f);
    root.updateMatrixWorld(true);
    skin.localToWorld(skin.getVertexPosition(tip, nose));
  };
  for (const side of [-1, 1]) {
    f.state = 'perch';
    f.heading = side * 2.18;
    f.perch = { base: { rotation: new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 0.107 * side), offset: 0.001 } };
    const act = { kind: 'preen', side, t: 0, len: 2.94, rate: 14.6 };
    for (let i = 0; i <= 90; i++) {
      act.t = (act.len * i) / 90;
      setPose(act);
      if (i) assert.ok(nose.distanceTo(prev) < 0.21 * scale, 'Jump in bill during preening');
      prev.copy(nose);
      if (i < 31 || i > 59) continue;
      for (const j of samples) skin.localToWorld(skin.getVertexPosition(j, surface[j]));
      for (const [tier, triangles] of hand[+(side > 0)].entries()) {
        let gap = Infinity;
        for (const tri of triangles) {
          const dist = tri.closestPointToPoint(nose, v).distanceTo(nose) / scale;
          gap = Math.min(gap, dist);
          if (dist > 0.18) continue;
          const palm = [tri.a, tri.b, tri.c];
          box.setFromPoints(palm);
          for (const point of beak[tier]) {
            if (!box.intersectsTriangle(new Triangle(...point))) continue;
            assert.ok(!crosses(palm, point) && !crosses(point, palm), 'Bill passed through the wrist');
          }
        }
        assert.ok(gap < 0.012, 'Missed the wrist surface by ' + gap);
      }
    }
    // A tap during a nip must release the wrist before the first downstroke.
    act.t = act.len * 0.52;
    f.state = 'takeoff';
    for (let i = 0; i <= 27; i++) {
      f.perch.spring = i / 60;
      advanceGroom(f, 1 / 60, () => 0.5);
      setPose(f.perch.act, 1 - 0.44 * MathUtils.smoothstep(i / 60, 0, 0.54));
      if (i) assert.ok(nose.distanceTo(prev) < 0.212 * scale, 'Abrupt release');
      prev.copy(nose);
    }
    assert.equal(f.perch.act, null);

    // Locate a neighbour even when looking across the heading wrap.
    const other = { headBone: new Group(), root: new Group(), sp: { flyer: true } };
    f.mod = { ctx: { terrain: { height: () => 0 } }, ledgeHeight: () => 0, dinos: [other, f] };
    f.state = 'perch';
    f.heading = side * 3.12;
    f.perch.preen = 0;
    for (let i = 0; i < 50; i++) {
      other.headBone.position.set(-side * (1.24 - i * 0.005), -0.74, -2.36).add(pos);
      advanceGroom(f, 1 / 30, () => 0.85);
      setPose(f.perch.act);
    }
    assert.equal(f.perch.act.target, other);
    bill.head.getWorldQuaternion(q).multiply(f.beak.orientation);
    const delta = other.headBone.position.clone().sub(bill.head.getWorldPosition(v));
    assert.ok(v.set(0, 0, 1).applyQuaternion(q).angleTo(delta) < 0.068, 'Lost sight of neighbour');
    other.leaving = true;
    advanceGroom(f, 1 / 30, () => 0.85);
    assert.equal(f.perch.act.target, null);
  }
}
