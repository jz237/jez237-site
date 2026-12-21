// The ogee is developed by distance, not by an interpolated camera roll.
import { strict as assert } from 'node:assert';
import { V, Q, X, Y, PI, doorA, doorB, seed } from '../src/math.js';
import {
  put,
  finish,
  stations,
  bankAt,
  track,
  advanceStrip,
  plumbAt,
  forwardAt,
  elevation,
  onStrip,
  shoe,
} from '../src/course.js';
import { DriveTrain, Spring } from '../src/inertia.js';
const near = (a, b, eps = 1e-8) => assert(Math.abs(a - b) < eps, a + ' vs ' + b);
const unit = (v) => near(v.length(), 1);
const random = seed(72889);
near(bankAt(finish), PI);
near(bankAt(stations.vertical), PI / 2);
near(onStrip(-1e-7).distanceTo(onStrip(0).sub(doorB).add(doorA)), 0, 2e-7);
near(track(-1e-7).p.distanceTo(track(0).p.sub(doorB).add(doorA)), 0, 2e-7);
for (let i = 0; i < 8192; i++) {
  const s = put + (finish - put) * random();
  const up = plumbAt(s),
    f = forwardAt(s),
    t = track(s);
  unit(up);
  unit(f);
  unit(t.normal);
  unit(t.tangent);
  near(up.dot(f), 0);
  near(t.normal.dot(t.tangent), 0);
  near(t.tangent.clone().cross(t.normal).normalize().dot(X), Math.hypot(t.tangent.y, t.tangent.z));
  const h = 0.193 + 1.815 * random();
  near(elevation(onStrip(s, 0.1, h), s), h);
  near(footing(s), 0);
  function footing(x) {
    return shoe(x, 0).distanceTo(onStrip(x));
  }
  const d = track(s + 1e-6).p.sub(t.p);
  if (Math.abs(s) > 1e-5) assert(d.length() < 1.9e-6);
}
for (let i = 0; i < 256; i++) {
  const s = random() * 0.69,
    h = 0.87 + 1.12 * random(),
    x = random() * 1.51 - 0.75;
  const k = { ribbon: s, q: Q(X, random() - 0.5), p: onStrip(s, x, h) };
  const p = k.p.clone(),
    q = k.q.clone(),
    vel = V(0.02, 0.018, -1.73),
    inertia = vel.clone();
  const spans = [],
    len = finish - 0.13;
  while (k.ribbon < len - 1e-8) {
    const step = Math.min(0.016 + random() * 0.085, len - k.ribbon);
    spans.push(step);
    advanceStrip(k, forwardAt(k.ribbon).multiplyScalar(step), vel);
    near(elevation(k.p, k.ribbon), h);
    near(vel.length(), inertia.length());
  }
  near(vel.z, -inertia.z);
  near(vel.y, -inertia.y);
  for (const step of spans.reverse()) advanceStrip(k, forwardAt(k.ribbon).multiplyScalar(-step), vel);
  near(k.ribbon, s);
  near(k.p.distanceTo(p), 0);
  near(Math.abs(k.q.dot(q)), 1);
  near(vel.distanceTo(inertia), 0);
}
const rates = [12, 24, 30, 50, 60, 90, 120, 144, 240],
  trials = [];
for (const fps of rates) {
  const d = new DriveTrain(),
    f = new Spring(),
    dt = 1 / fps;
  let x = 0,
    t = 0,
    peak = 0;
  while (x < 1 && t < 5) {
    const y = d.advance(x, 1, 0.838, dt, 8.71, 0.317);
    const flex = f.sample(dt, -d.force * 0.000181, 24, 0.392);
    peak = Math.max(peak, Math.abs(flex));
    assert(y > x && y <= 1 && d.v < 0.839);
    x = y;
    t += dt;
  }
  assert(x === 1 && d.v === 0 && peak > 0.00015 && peak < 0.003);
  trials.push(+t.toFixed(5));
  for (let i = 0; i < fps * 4; i++) {
    x = d.advance(x, 0, 0.838, dt, 8.71, 0.317);
    f.sample(dt, 0, 24, 0.392);
  }
  assert(x === 0 && d.v === 0 && f.x === 0 && f.v === 0);
  for (let i = 0; i < Math.floor(0.67 * fps); i++) x = d.advance(x, 1, 0.838, dt, 8.71, 0.317);
  assert(d.advance(x, 0, 0.838, 1 / 240, 8.71, 0.317) > x, 'a direction reversal cannot erase momentum');
}
assert(Math.max(...trials) - Math.min(...trials) < 0.12);
console.log('Ogee: 8192 moving frames • 256 complete retraces • drive/spring closure at 12–240 Hz:', trials);
