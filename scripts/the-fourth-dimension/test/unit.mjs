import assert from 'node:assert/strict';
import { Cadence } from '../src/cadence.js';
import { V, Y, Q, X, Z, TAU, mod, seed } from '../src/math.js';
import { hypercube as A, cell24 as B, rotate4, section, model, projection } from '../src/polytope.js';
import { connect, stairTop } from '../src/gates.js';
const rnd = seed(17),
  len = (a) => Math.hypot(...a);
for (const [p, v, e, f, c, cp] of [
  [A, 16, 32, 24, 8, 8],
  [B, 24, 96, 96, 24, 6],
]) {
  assert.deepEqual([p.points.length, p.edges.length, p.faces.length, p.cells.length], [v, e, f, c]);
  assert(p.cells.every((v) => v.length === cp));
  for (const face of p.faces) assert(face.every((i) => Number.isInteger(i)));
  for (let j = 0; j < 128; j++) {
    let angles = [rnd() * 7, rnd() * 7, rnd() * 7],
      pts = p.points.map((x) => rotate4(x, angles));
    for (const q of pts) {
      assert(Math.abs(len(q) - 2) < 1e-8);
      assert(projection(q).length() < 2.684);
    }
    for (const [i, k] of p.edges) assert(Math.abs(len(pts[i].map((a, b) => a - pts[k][b])) - 2) < 1e-7);
    const sec = section(p, pts, rnd() * 2 - 1);
    assert.equal(sec.p.length - sec.e.length + sec.faces.length, 2, 'Euler');
    for (const [a, b] of sec.e)
      assert.equal(sec.faces.filter((f) => f.includes(a) && f.includes(b)).length, 2);
  }
  console.log(p.name, v, 'vertices', e, 'edges', f, 'faces', c, 'cells · 128 SO(4) + section tests OK');
}
for (const w of [-1, 0, 1]) {
  const c = section(A, A.points, w);
  assert.deepEqual([c.p.length, c.e.length, c.faces.length], [8, 12, 6]);
}
assert.equal(section(A, A.points, 1.1).p.length, 0);
const spaces = Object.fromEntries(
  ['C', 'N', 'O', 'F', 'R1', 'R2', 'R3'].map((id) => [id, { id, gates: [] }])
);
const gates = connect(spaces);
for (const g of Object.values(gates)) {
  assert(Math.abs(g.map.determinant() - 1) < 1e-10);
  assert(g.point(g.center).distanceTo(g.out.center) < 1e-8);
  assert(g.direction(g.n).dot(g.out.n) < -0.999999);
  for (let i = 0; i < 50; i++) {
    const p = V(rnd() * 27, rnd() * 10, rnd() * 19),
      q = Q(Y, rnd()).multiply(Q(X, rnd()));
    assert(g.out.point(g.point(p)).distanceTo(p) < 1e-7);
    assert(g.out.orientation(g.orientation(q)).angleTo(q) < 1e-6);
  }
  assert(g.hit(g.center.clone().add(g.n), g.center.clone().sub(g.n)));
}
assert(gates.hinge.direction(Z).dot(Y) > 0.99999);
assert(gates.crown.point(V(-2.6, stairTop, -14.4)).distanceTo(gates.foot.base) < 1e-7);
console.log(
  Object.keys(gates).length,
  'apertures · invertible, proper rotations, centring, sweep and round trips OK'
);

for (const hz of [24, 25, 29.97, 30, 48, 50, 59.94, 60, 120, 144]) {
  const c = new Cadence();
  let ms = 0;
  // Synthetic cadence inputs, not browser performance measurements.
  for (let i = 0; i < 48; i++) {
    ms += 1000 / hz + ((i % 3) - 1) * 0.08;
    c.tick(ms, true, true);
    c.free = i % 2 === 1;
  }
  const target = Math.min(60, Math.round(hz));
  assert.equal(c.hz, target);
  assert(c.limits().high < hz);
  assert(c.limits().low > target * 0.8);
  assert(c.limits().low < c.limits().high);
  for (let i = 0; i < 100; i++) c.tick((ms += 2000 / hz), true, false);
  assert.equal(c.hz, target, 'a slow film must not look like a slower screen');
  for (let i = 0; i < 20; i++) c.tick((ms += 1000 / 60), true, false);
  assert.equal(c.hz, 60, 'detect a return to a fast display');
}
console.log('10 synthetic screen cadences: idle estimate, overload, fast-display recovery OK');
