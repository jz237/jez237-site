import * as T from 'three';
import { strict as assert } from 'node:assert';
import { V, Q, Y, PI, TAU, seed } from '../src/math.js';
import { rotate4 } from '../src/polytope.js';
import { cell, bounds, projectLeaf, ports, pair, fit, turn } from '../src/slices.js';
import { gauge, thread } from '../src/lathe.js';
import { ranks } from '../src/harmonics.js';
import { motif } from '../src/score.js';
const random = seed(882221);
const near = (a, b, e = 1e-9) => assert(Math.abs(a - b) < e, a + ' vs ' + b);
for (let j = 0; j < 4096; j++) {
  const p = [random() * 3 - 1.5, random() - 0.5, random() - 0.5, random() - 0.5];
  const a = Array.from({ length: 3 }, () => random() * TAU);
  const v = rotate4(p, a);
  const q = V(...p).applyMatrix4(projectLeaf(a, 4.7, p[3]));
  const inv = 4.7 / (4.7 - v[3]);
  near(q.distanceTo(V(...v).multiplyScalar(inv)), 0);
  const h = random() * 3,
    x = 20 * random() - 10;
  const k = cell(x, h),
    [lo, hi] = bounds(k, h);
  assert(x >= lo && x < hi);
  const hand = j % 2 ? -1 : 1,
    theta = random() * TAU,
    t = random(),
    d = random() * 0.83;
  near(thread(t, theta, hand), thread(t - d, theta - (hand * TAU * d) / 0.166, hand));
}
const z = projectLeaf([PI, 0, 0]);
near(z.determinant(), -1);
for (let s of [-1, 1]) {
  const turn = s === 1 ? 0 : PI;
  const m = gauge(turn, s),
    opposite = gauge(turn, -s);
  assert(m.fits);
  near(m.spare, 0.009);
  assert(!opposite.fits && opposite.spare < -0.09);
  console.log(
    'winding',
    s,
    'spare mm',
    (1000 * m.spare).toFixed(2),
    'opposite interference mm',
    (-1000 * opposite.spare).toFixed(2)
  );
  for (let j = 1; j < 180; j++) assert(!gauge((PI * j) / 180, s).fits);
}
const rooms = {};
for (const id of ['C', 'E', 'G']) rooms[id] = { id, gates: [] };
const P = ports(rooms),
  { folio: a, frontispiece: b, inclusion: lens, meridian: door } = P;
for (let k = 1; k <= 300; k++) {
  const s = k / 300;
  fit(a, V(2.72, 1 - s + 0.01 * s, 2.18), 2.14 * s, 3.16 * s);
  pair(a, b);
  for (const g of Object.values(P)) {
    const p = V(random(), random(), random()),
      q = g.out.point(g.point(p));
    near(q.distanceTo(p), 0, 1e-8);
    const r = Q(Y, random() * TAU);
    near(1 - Math.abs(g.out.orientation(g.orientation(r)).dot(r)), 0);
    near(g.map.determinant(), g.ratio ** 3, 1e-4);
    near(g.point(g.center).distanceTo(g.out.center), 0);
    near(g.out.ratio * g.ratio, 1);
  }
}
near(lens.point(lens.center).distanceTo(V(0, 6.18, 0)), 0);
near(lens.direction(V(0, -1, 0)).distanceTo(V(0, -1, 0)), 0);
assert.equal(lens.hit(lens.center.clone().add(Y), lens.center.clone().sub(Y)), null);
assert.deepEqual(
  ranks.filter((r, i) => i % 2 === 0),
  motif
);
assert.equal(a.ratio, 3);
assert.equal(door.ratio, 1);
console.log(
  '4096 arbitrary SO(4) restrictions, cross sections and thread leads, 2100 gate pairs, signed bearings and score registration OK'
);
