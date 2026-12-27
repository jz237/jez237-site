// The promises the simulation makes to a player: no endless deaths, no death in mid-air, rails that hold, shortcuts that
// never cost anything, no pocket without a way out, and a fair place to come back to. Runs in about twenty seconds.
import test from 'node:test'; import assert from 'node:assert/strict'; import RAPIER from '@dimforge/rapier3d-compat';
import { Sim, MARBLES, MODE } from '../src/sim/sim.mjs'; import { Pilot } from '../src/sim/pilot.mjs'; import { CourseBuilder } from '../src/sim/builder.mjs'; import { getCourse, ORDER, CLASSIC_ORDER } from '../src/courses/index.mjs'; import { HAND, handTime } from '../src/courses/beginner.mjs';
await RAPIER.init({});
const ALL = MARBLES.map((m) => m.id), rest = { x: 0, z: 0 }, show = (p) => p.map((v) => v.toFixed(1)).join(', ');
const make = (id, o = {}) => { const s = new Sim(RAPIER, typeof id === 'string' ? getCourse(id) : id, { timed: false, ...o }); s.start(); for (let k = 0; k < 3; k++) s.step(); s.drain(); return s; };
/** Puts marble 0 at p with velocity v, as if it had been rolling. */
const put = (s, p, v = [0, 0, 0]) => { const m = s.marbles[0]; m.mode = MODE.rolling; m.body.setEnabled(true); m.body.setTranslation({ x: p[0], y: p[1], z: p[2] }, true); m.body.setLinvel({ x: v[0], y: v[1], z: v[2] }, true); m.body.setAngvel({ x: v[2] * 2, y: 0, z: -v[0] * 2 }, true); Object.assign(m, { p: p.slice(), v: v.slice(), vBefore: v.slice(), peakY: p[1], air: 0, falls: 0, shield: 0, flight: 0, soft: 0, held: null, pinch: 0 }); return m; };
const run = (s, seconds, input = () => rest, stop = () => false) => { const m = s.marbles[0]; for (let k = 0; k < seconds * 120; k++) { s.step([input(m, s)]); if (stop(m, s)) return true; } return false; };

test('rolling hands off into either hole of Starglass costs one life at most', () => {
  const s = make('ultimate'); for (const [p, v] of [[[11, 30.1, 41], [6, 0, 0.6]], [[11, 30.1, 42.5], [6, 0, 0.6]], [[11, 30.1, 43.4], [4, 0, 0]], [[17, 30.1, 41], [5, 0, -2.4]], [[14, 30.1, 38.6], [7, 0, 0]], [[27, 30.1, 38.6], [-6, 0, 0]]]) { const m = put(s, p, v); run(s, 12); assert.ok(m.falls <= 1, `from ${show(p)}: died ${m.falls} times`); assert.equal(m.mode, MODE.rolling); }
  s.dispose();
});

test('the floating leap of Paper Sky lands on every lane of its ramp', () => {
  for (const marble of ['glass', 'steel', 'opal']) { const s = make('aerial', { marbles: [marble] }); for (const z of [72, 74.2, 76.4]) { const m = put(s, [54.5, 16.55, z], [-7, 0, 0]), home = run(s, 5, () => ({ x: m.v[0] > -7.5 ? -1 : 0, z: 0 }), () => m.falls > 0 || (m.p[0] < 37.5 && m.grounded)); assert.ok(home && !m.falls, `${marble} in lane ${z} was lost at ${show(m.p)}`); } s.dispose(); }
});

test('a real fall still ends quickly', () => { const s = make('aerial'), m = put(s, [25, 38.05, 4], [0, 0, 7]); assert.ok(run(s, 2.2, () => ({ x: 0, z: 1 }), () => m.falls > 0), 'still falling after 2.2 s'); s.dispose(); });

test('guard rails hold every marble at every speed', () => {
  const R = { practice: [['start tray', (t) => [2 + t * 5, 30.5, 8.2], [0, 1]]], beginner: [['apple gallery', (t) => [18 + t * 2.5, 28, 7], [0, 1]], ['orchard', (t) => [2, 22.5, 24 + t * 6], [-1, 0]]], intermediate: [['harbour', (t) => [11 + t * 6, 3.1, 68.6], [0, 1]], ['willow court', (t) => [71.6, 17.9, 22 + t * 6], [1, 0]]] }, over = [];
  for (const [id, rails] of Object.entries(R)) for (const marble of ALL) { const s = make(id, { marbles: [marble] }); for (const [name, at, d] of rails) for (const v of [2, 4, 5, 6, 7, 8, 10]) for (const t of [0.2, 0.7]) { const p = at(t), m = put(s, p, [d[0] * v, 0, d[1] * v]); if (run(s, 1.4, () => ({ x: d[0], z: d[1] }), () => m.falls > 0 || m.p[1] < p[1] - 1.5)) over.push(`${marble} ${name} at ${v}`); } s.dispose(); }
  assert.deepEqual(over, []);
});

test('the railing of the moon bridge is real', () => { for (const side of [-1, 1]) for (const push of [0.4, 1]) { const s = make('intermediate'); s.t = 8 * 20 + 3.4; s.step(); const m = put(s, [47, 16.65, 44]); assert.ok(!run(s, 1.2, () => ({ x: 0, z: side * push }), () => m.p[1] < 15.2), `rolled off at ${show(m.p)}`); s.dispose(); } });

test('the wooden ball fits its gutter and no marble does', () => {
  for (const marble of ALL) {
    const s = make('practice', { marbles: [marble] }), ball = s.props.find((o) => o.p.look === 'runner').body; put(s, [18.5, 27.55, 4.5]); run(s, 11.5, (m) => (s.t < 0.8 ? { x: 1, z: 0 } : rest)); assert.ok(ball.translation().x < 15 && ball.translation().y < 21.5, 'the ball never reached the bell');
    for (const x of [24, 29, 31.6, 34]) for (const z of [0.5, 5]) for (const [v, turbo] of [[0, false], [8, true]]) { const l0 = Math.hypot(31.6 - x, 9.5 - z), m = put(s, [x, 27.55, z], [((31.6 - x) / l0) * v, 0, ((9.5 - z) / l0) * v]); /* real run-ups, up to 13 u/s with turbo */ const inside = run(s, 2.2, () => { const dx = 31.6 - m.p[0], dz = (m.p[2] > 9 ? 12 : 9.5) - m.p[2], l = Math.hypot(dx, dz) || 1; return { x: dx / l, z: dz / l, turbo }; }, () => m.p[2] > 11.6 && Math.abs(m.p[0] - 31.8) < 0.6 && m.grounded && m.ground.mat === 'metal'); assert.ok(!inside, `${marble} got in from ${x}, ${z}${turbo ? ' with turbo' : ''}`); }
    const m = put(s, [31.6, 27.5, 11.4]); // and should one ever hop in, the bell sends it back
     assert.ok(run(s, 15, undefined, () => m.falls > 0), 'a marble dropped into the gutter is never sent back'); s.dispose();
  }
});

// ---- shortcuts ----
const w = (p, o = {}) => ({ p, v: 8, r: 1.2, ...o }), find = (P, x, z) => { const k = P.findIndex((q) => Math.abs(q.p[0] - x) < 0.1 && Math.abs(q.p[2] - z) < 0.1); assert.ok(k >= 0, `no waypoint at ${x}, ${z}`); return k; }, high = (id, y) => (s) => s.movers.find((m) => m.m.id === id).pose.p[1] > y;
const PLATES = [[19.9, 16.1], [19.3, 19.4], [19.6, 22.7], [20.7, 25.8], [22.4, 28.6], [24.6, 31.1], [27.2, 33.2], [30, 35]].map(([x, z], k) => w([x, 22.9 - k * 1.13, z], { v: 3.4, r: 0.7 }));
const SHORT = {
  'the steel ruler': ['practice', (P) => [...P.slice(0, 2), w([18.4, 27, 5], { v: 5 }), w([19.45, 27, 9.6], { v: 4, r: 0.5 }), w([19.45, 24.5, 16.6], { v: 6, r: 0.8 }), w([19.45, 22, 22], { v: 7, r: 1 }), ...P.slice(find(P, 9.5, 25.6))]],
  'the two pencils': ['practice', (P) => [...P.slice(0, find(P, 22, 43) + 1), w([29.6, 16.6, 39.6], { v: 5 }), w([31.2, 16.6, 39.22], { v: 4, r: 0.4 }), w([42.4, 16.6, 39.22], { v: 5, r: 0.6 }), ...P.slice(find(P, 45.4, 46))]],
  'the pistons': ['beginner', (P) => [...P.slice(0, find(P, 41, 24)), w([41.6, 25, 24], { v: 6 }), w([42.3, 25, 29.6], { v: 4, r: 0.6, gate: high('piston1', 22) }), w([42.3, 24.6, 32.7], { v: 5, r: 0.7 }), w([39.6, 23.4, 34.8], { v: 5, r: 0.7, gate: high('piston2', 20.6) }), w([35.4, 21.7, 37.2], { v: 7 }), w([31, 20.3, 38.2]), w([27.2, 18.5, 38.4]), w([24.6, 17.3, 40], { v: 6 }), w([24.2, 16.5, 44], { v: 5 }), ...P.slice(find(P, 26.6, 44.6))]],
  'the vase tops': ['intermediate', (P) => [w([7, 27, 9], { v: 7 }), w([17, 24.2, 9], { v: 5, r: 0.6 }), w([19.6, 24, 9.4], { v: 3, r: 0.6 }), w([19.9, 24, 13], { v: 3, r: 0.6 }), ...PLATES, w([33, 14, 39], { v: 4, r: 0.6 }), ...P.slice(find(P, 30, 43))]],
  'the postage stamps': ['aerial', (P) => [...P.slice(0, 9), w([43, 29, 37.4], { v: 6, r: 0.9 }), w([44, 29, 39.2], { v: 6, r: 0.9 }), w([47.6, 28.7, 39.6], { v: 5, r: 0.9 }), w([50.9, 27.3, 40.6], { v: 5.5, r: 0.9 }), w([52.3, 25.6, 44.1], { v: 5.5, r: 0.9 }), w([52.6, 23.9, 47.7], { v: 5, r: 0.9 }), w([53, 22, 53], { v: 4, r: 0.9 }), w([53.6, 22, 57], { v: 5, r: 0.9 }), ...P.slice(find(P, 54, 60.6))]],
  'the wafer finger': ['silly', (P) => [...P.slice(0, find(P, 46.4, 39.6) + 1), w([50, 13.8, 36], { v: 5 }), w([51, 13.8, 34.4], { v: 4, r: 0.5 }), w([53, 13.8, 34.4], { v: 5, r: 0.6 }), w([69, 15, 34.4], { v: 6 }), ...P.slice(find(P, 75, 30))]],
  'the drop to the pulsar': ['ultimate', (P) => [...P.slice(0, 9), w([39.4, 36, 28], { v: 6 }), w([39.2, 36, 31], { v: 6, r: 0.8 }), w([39.2, 28.4, 36.5], { v: 5.5, r: 2 }), w([43.6, 28.4, 38.2], { v: 5, r: 1.4 }), w([45.4, 28.4, 41], { v: 5, r: 1 }), ...P.slice(find(P, 45.4, 41.6))], 'rubber'],
};
for (const [name, [id, cut, marble = 'glass']] of Object.entries(SHORT)) test(`shortcut: ${name} counts as far along and pays as much as the main road`, () => {
  const s = make(id, { marbles: [marble] }), own = s.path, path = cut(own), seen = new Proxy(s, { get: (t, k) => (k === 'path' ? path : Reflect.get(t, k, t)) }), pilot = new Pilot(seen), m = s.marbles[0], n = {}; let lag = 0, late = 0;
  while (s.phase === 'run' && s.t < 110) { s.step([pilot.update()]); for (const e of s.drain()) n[e.type] = (n[e.type] || 0) + 1; const k = own.indexOf(path[pilot.k - 1]); late = k > 0 && m.progress < k ? late + 1 : 0; if (late > 60) lag = Math.max(lag, k - m.progress); } // half a second after passing a waypoint of the road it must count
  assert.equal(s.phase, 'done'); assert.equal(m.progress, own.length); assert.equal(lag, 0, `progress was ${lag} waypoints behind the marble`);
  const road = m.score - 2500 - (m.falls ? 0 : 2000) - 1000 * ((n.crystal || 0) + (n.steelieFall || 0)) - 250 * (n.squash || 0); assert.ok(road >= 100 * own.length + 500 * s.course.checkpoints.length, `the road paid ${road}`); s.dispose();
});

test('on the main road nobody is credited with a place they have not reached', () => { for (const id of ORDER) { const s = make(id), p = new Pilot(s), m = s.marbles[0]; while (s.phase === 'run' && s.t < 110) { s.step([p.update()]); if (s.phase === 'run') assert.ok(m.progress <= p.k + 3, `${id}: at waypoint ${p.k}, credited with ${m.progress}`); } assert.equal(s.phase, 'done', id); assert.equal(m.falls, 0, id); assert.equal(m.score >= 100 * s.path.length, true); s.dispose(); } });

test('the gem at the tip of the minute hand can be fetched', () => {
  const s = make('beginner'), P = s.path, across = HAND.cycle - HAND.rest, line = (a, b) => (q) => { const x = handTime(q.t); return x > a && x < b; };
  const path = [...P.slice(0, find(P, 41, 15.7)), { ...P[find(P, 41, 15.7)], gate: line(across - 0.15, across + 0.5) }, w([47.2, 25, 15.7], { v: 4.5, r: 0.3 }), { ...P[find(P, 41, 15.7)], v: 6, r: 1.2, gate: line(HAND.swing, 6) }, ...P.slice(find(P, 41, 24))], pilot = new Pilot(new Proxy(s, { get: (t, k) => (k === 'path' ? path : Reflect.get(t, k, t)) }));
  while (s.t < 40 && !s.taken[2]) s.step([pilot.update()]); assert.equal(s.taken[2], 1); while (s.phase === 'run' && s.t < 90) s.step([pilot.update()]); assert.equal(s.phase, 'done'); assert.equal(s.marbles[0].falls, 0); s.dispose();
});

// ---- coming back ----
test('nobody comes back inside a gravity well or in the path of a moving piece', () => {
  for (const id of ORDER) {
    const s = make(id), pilot = new Pilot(s), m = s.marbles[0], q = [], spots = new Map(); while (s.phase === 'run' && s.t < 60) { q.push(pilot.update()); const i = q.length > 24 ? q.shift() : rest, a = Math.sin(s.t * 1.7); s.step([{ x: i.x * Math.cos(a) - i.z * Math.sin(a), z: i.x * Math.sin(a) + i.z * Math.cos(a), turbo: i.turbo }]); for (const p of [m.safe.p]) spots.set(show(p), p.slice()); s.drain(); } s.dispose();
    for (const c of getCourse(id).checkpoints) spots.set(show(c.spawn), c.spawn);
    const t = make(id); for (const p of spots.values()) { for (const z of t.course.zones) if (z.kind === 'well' && z.r < 6) assert.ok(Math.hypot(...z.pos.map((v, k) => v - p[k])) > z.r, `${id}: ${show(p)} is inside a well`); assert.ok(!t.swept([p[0], p[1] - 0.35, p[2]]), `${id}: something swings through ${show(p)}`); } t.dispose();
  }
});
test('coming back on the round of the ink is safe, waiting or rolling on, and only until you have left it', () => {
  const s = make('intermediate'), m = put(s, [61.5, 15.55, 44]), back = () => { m.safe = { p: [61.5, 15.7, 44], t: s.t }; m.history = [m.safe]; m.falls = 0; s.respawn(m); };
  for (const t0 of [0, 1.5, 3, 4.5]) { s.t = 30 + t0; back(); run(s, 8); assert.equal(m.falls, 0, 'dissolved while waiting'); }
  put(s, [66.5, 15.55, 44]); run(s, 1); assert.ok(m.shield <= s.t, 'the shield outlived its use'); put(s, [61.5, 15.55, 44]); assert.ok(run(s, 8, undefined, () => m.falls > 0), 'the ink has stopped being dangerous'); s.dispose();
});
test('the weights of Paper Sky never hit a marble that has just come back', () => {
  const s = make('aerial'), m = put(s, [35, 29.55, 36.5]), spots = []; for (let x = 35; x > 20.6; x -= 0.35) { put(s, [x, 29.55, 36.5]); for (let k = 0; k < 40; k++) s.step(); const p = m.safe.p; if (p[0] > 20 && p[0] < 36 && !spots.some((q) => Math.abs(q[0] - p[0]) < 0.2)) spots.push(p.slice()); }
  assert.ok(spots.length > 0); for (const p of spots) for (const t0 of [0, 0.8, 1.6, 2.4]) { s.t = 32 + t0; put(s, p); run(s, 4.1); assert.ok(Math.hypot(m.p[0] - p[0], m.p[2] - p[2]) < 0.7, `knocked away from ${show(p)}`); } s.dispose();
});

// ---- never stuck ----
const jar = () => { const b = new CourseBuilder({ id: 'jar', spawn: [0, 1, 0], baseY: null }); b.flat({ x: -8, z: -8, w: 16, d: 16, y: 0 }); b.edge({ x: -8, z: -8, w: 16, d: 16, y: 0 }); b.mover({ id: 'jar', shape: { type: 'ring', r: 1.95, inner: 1.7, h: 2.2 }, pos: [0, 5.64, 0], mat: 'glass', motion: { type: 'slam', drop: 4.5, period: 3.2 } }); b.goal({ box: { x: 90, y: 0, z: 0, w: 1, h: 1, d: 1 } }); return b.build(); };
test('a marble caught in the wall of a falling bell jar is let go', () => { let freed = 0; const s = make(jar()); for (let k = 0; k < 36; k++) { const a = (k * 0.7) % 6.28, r = 1.7 + (k % 7) * 0.06; s.t = 1.2; const m = put(s, [Math.cos(a) * r, 0.55, Math.sin(a) * r]); run(s, 3); let far = 0; for (const e of s.drain()) if (e.type === 'freed' || e.type === 'respawn') freed++; run(s, 5, () => ({ x: Math.cos(a + Math.floor(s.t) * 1.6), z: Math.sin(a + Math.floor(s.t) * 1.6) }), () => (far = Math.hypot(m.p[0], m.p[2])) > 3); assert.ok(far > 3, `still held at ${show(m.p)}`); s.drain(); } assert.ok(freed > 0, 'the jar never caught anything, so nothing was proved'); s.dispose(); });
test('a marble walled in on every side is put back, one that waits is left alone', () => {
  const pit = () => { const b = new CourseBuilder({ id: 'pit', spawn: [-6, 1, 0], baseY: null }); b.flat({ x: -8, z: -8, w: 16, d: 16, y: 0 }); b.edge({ x: -8, z: -8, w: 16, d: 16, y: 0 }); b.wall({ pts: [[-0.85, 0, -0.85], [0.85, 0, -0.85], [0.85, 0, 0.85], [-0.85, 0, 0.85]], h: 1.6, closed: true }); b.goal({ box: { x: 90, y: 0, z: 0, w: 1, h: 1, d: 1 } }); return b.build(); };
  const s = make(pit()), m = put(s, [0, 0.55, 0]), all = (t) => { const a = (Math.floor(t / 0.8) % 4) * Math.PI / 2; return { x: Math.cos(a), z: Math.sin(a) }; }; run(s, 15); assert.ok(Math.hypot(m.p[0], m.p[2]) < 0.5, 'waiting is allowed'); run(s, 15, () => ({ x: 1, z: 0 })); assert.ok(Math.hypot(m.p[0], m.p[2]) < 0.8, 'leaning on a wall is allowed'); assert.ok(run(s, 9, () => all(s.t), () => m.p[0] < -4), 'never let out'); assert.equal(m.falls, 0); s.dispose();
  for (const id of ORDER) { const q = make(id), o = q.marbles[0]; run(q, 20); assert.ok(!q.drain().some((e) => e.type === 'freed' || e.type === 'respawn'), id); assert.equal(o.falls, 0, id); q.dispose(); }
});

/** Home after so many seconds, on a clock that also holds what was brought along. */
const home = (id, took, carry) => { const c = getCourse(id), s = new Sim(RAPIER, c, { seconds: c.time + carry, carry }); s.start(); const m = s.marbles[0]; m.time -= took; m.falls = 1; s.finish(m); const r = { left: m.left, paid: m.paid, score: m.score, start: c.time + carry, own: c.time, saved: Math.max(0, c.time - took - (c.grace || 0)) }; s.dispose(); return r; };
test('a Campaign pays for every saved second once, however far it is carried on', () => {
  const times = [15.15, 44.49, 49.91, 49.15, 53.81, 64.04]; let carry = 0, paid = 0, saved = 0, points = 0; for (const [k, id] of CLASSIC_ORDER.entries()) { const r = home(id, times[k], carry), alone = home(id, times[k], 0); assert.ok(r.start <= r.own + 60 + 1e-9, `${id} starts with ${r.start}`); assert.ok(Math.abs(r.paid - r.saved) < 1e-6, `${id} pays ${r.paid} for ${r.saved}`); assert.equal(r.score, alone.score, id); paid += r.paid; saved += r.saved; points += r.score - home(id, 1e6, 0).score; carry = Math.min(60, r.left); }
  assert.ok(saved > 100, String(saved)); assert.ok(Math.abs(paid - saved) < 1e-6); assert.ok(Math.abs(points - saved * 100) <= 6, `${points} points for ${saved} s`); assert.equal(carry, 60);
  const slow = home('classic-silly', 130, 40); assert.deepEqual([slow.paid, slow.left > 0], [0, true], 'whoever lives on what was brought along is paid nothing, and keeps the rest');
});
