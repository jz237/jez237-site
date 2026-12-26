// Silly and Ultimate: a hill the wrong way up, birds that come and go, roads that part, a path that vanishes with its beads, and nowhere to be caught for good.
// node --test tests/classic-su.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import RAPIER from '@dimforge/rapier3d-compat';
import { Sim, MARBLES } from '../src/sim/sim.mjs'; import { Pilot } from '../src/sim/pilot.mjs'; import { CourseBuilder } from '../src/sim/builder.mjs'; import { getCourse } from '../src/courses/index.mjs'; import { classic } from '../src/courses/classic/kit.mjs'; import { autorun } from '../tools/run.mjs';
await RAPIER.init({});
const put = (s, x, y, z, v = [0, 0, 0]) => { const m = s.marbles[0]; m.p = [x, y, z]; m.peakY = y; m.body.setTranslation({ x, y, z }, true); m.body.setLinvel({ x: v[0], y: v[1], z: v[2] }, true); return m; };
/** Runs t seconds with the same push all the time -> everything that happened. */
const go = (s, t, push = { x: 0, z: 0 }) => { const all = []; for (let k = 0; k < t * 120; k++) { s.step([push]); all.push(...s.drain()); } return all; };
/** A plain board w by d tiles, height by y(x, z), with whatever `more` adds. */
const board = (w, d, more = () => {}, y = () => 1, meta = {}) => { const b = new CourseBuilder({ id: 'board', spawn: [2, y(2, 2) + 0.6, 2], baseY: 0, killY: -9, ...meta }); b.cells({ cells: Array.from({ length: w * d }, (_, k) => { const x = k % w, z = Math.floor(k / w); return [x, z, y(x, z), y(x + 1, z), y(x, z + 1), y(x + 1, z + 1)]; }) }); more(b); b.goal({ box: { x: 900, y: 0, z: 0, w: 1, h: 1, d: 1 } }); return b.build(); };

test('slope: -0.5 draws a marble uphill with half the weight of slope: -1', () => {
  const run = (slope) => { const s = new Sim(RAPIER, board(40, 6, undefined, (x) => 1 + x * 0.2, { slope }), { timed: false }); s.start(); const m = put(s, 8, 1 + 8 * 0.2 + 0.55, 3); go(s, 1); const x = m.p[0]; s.dispose(); return x - 8; };
  const half = run(-0.5), full = run(-1), down = run(1); assert.ok(down < -0.5, `down ${down}`); assert.ok(half > 0.3 && full > half * 1.5, `half ${half} full ${full}`);
});

test('nobody is caught in the creases of the mazes, where two hills pull against each other', () => {
  const c = getCourse('classic-silly'); for (const { id } of MARBLES) for (const z of [-1, 1]) { const s = new Sim(RAPIER, c, { timed: false, marbles: [id] }); s.start(); const m = put(s, 82.5, 19.48, 73.07); let k = 0; while (k < 480 && Math.abs(m.p[2] - 73) < 1) { s.step([{ x: 0, z }]); k++; } assert.ok(k < 480, `${id} pushing ${z}`); s.dispose(); }
});

test('a bird with once flies one way, is away in between, and breaks a marble only on the wing', () => {
  const c = board(20, 6, (b) => b.actor({ kind: 'glider', look: 'bird', pos: [3, 1.6, 3], path: [[3, 1.6, 3], [15, 1.6, 3]], speed: 6, fatal: true, once: { rise: 1, sink: 1, rest: 2 } })), s = new Sim(RAPIER, c, { timed: false }); s.start(); put(s, 18, 1.55, 5); const g = s.actors[0], seen = [];
  for (let k = 0; k < 6 * 120; k++) { s.step([]); if (k % 12 === 0) seen.push([g.p[0], g.scale]); } const wing = seen.filter((q) => q[1] === 1); assert.ok(wing.length >= 18 && wing.length <= 21, `${wing.length} tenths on the wing`); assert.ok(wing.every((q, i) => !i || q[0] >= wing[i - 1][0]), 'never turns back'); assert.ok(seen.filter((q) => q[1] < 0.02).length >= 18, 'and stays away');
  put(s, 9, 1.55, 3); const e = go(s, 6.1).filter((q) => q.type === 'death'); assert.equal(e.length, 1); assert.equal(e[0].cause, 'shatter'); s.dispose();
});

test('the nine tiny ones of Silly pay seconds and points', () => {
  const s = new Sim(RAPIER, getCourse('classic-silly')); s.start(); const A = s.actors.filter((a) => a.def.kind === 'mini'); assert.equal(A.length, 9); for (const l of ['steelie', 'acid', 'slinky']) assert.equal(A.filter((a) => a.def.look === 'mini-' + l).length, 3, l); const m = put(s, A[0].p[0], A[0].p[1] + 0.6, A[0].p[2]), was = m.score, e = go(s, 0.5); assert.ok(e.some((q) => q.type === 'squash')); assert.ok(m.score - was >= 500); assert.ok(e.some((q) => q.type === 'time')); s.dispose();
});

test('where a road parts the autopilot follows the way the marble has taken', () => {
  for (const [name, from, z, ends] of [['silly', [88.5, 11.98, 88.8], -1, [[85.5, 85], [91.5, 85]]], ['ultimate', [13, 7.5, 19], 0, [[24, 19], [24, 27]]]]) {
    const c = getCourse('classic-' + name), P = c.path, fork = P.map((w, i) => [w, i]).filter(([w]) => w.or !== undefined); assert.ok(fork.length >= 2, name); for (const [w, i] of fork) { assert.ok(P[w.or] && P[P[i].or].or === i, 'the two name each other'); }
    for (const e of ends) { const near = fork.map(([w, i]) => [Math.hypot(w.p[0] - e[0], w.p[2] - e[1]), i]).sort((a, b) => a[0] - b[0])[0]; assert.ok(near[0] < 3); const s = new Sim(RAPIER, c, { timed: false }), pilot = new Pilot(s, 0); s.start(); pilot.k = P[near[1]].or; const w = P[near[1]].p; put(s, w[0], w[1] + 0.55, w[2]); s.step([]); pilot.update(); assert.ok(pilot.k === near[1] || pilot.was === near[1], `${name}: set down at ${e}, heads for ${pilot.k}`); s.dispose(); }
  }
});

test('both transfers pay two thousand once, whichever way they spit the marble out', () => {
  for (const [name, group, exits] of [['silly', 'red-transfer', [[85.5, 20.1, 84.7], [91.5, 20.1, 84.7]]], ['ultimate', 'gold-transfer', [[23.3, 11.1, 19], [23.3, 11.1, 27]]]]) for (const p of exits) { const s = new Sim(RAPIER, getCourse('classic-' + name), { timed: false }); s.start(); put(s, ...p); let e = go(s, 0.4).filter((q) => q.type === 'award'); assert.deepEqual(e.map((q) => [q.points, q.group]), [[2000, group]], `${name} ${p}`); put(s, ...exits[0]); e = go(s, 0.4).filter((q) => q.type === 'award'); assert.equal(e.length, 0); s.dispose(); }
});

test('the quarters of the last path come and go in turn, and their beads with them', () => {
  const c = getCourse('classic-ultimate'), Q = c.movers.filter((m) => /^quarter\d$/.test(m.id)), beads = c.movers.filter((m) => m.look === 'bead'); assert.equal(Q.length, 4); assert.ok(beads.length > 40); for (const q of Q) assert.ok(beads.some((m) => m.id.startsWith(q.id + '-') && JSON.stringify(m.motion) === JSON.stringify(q.motion)));
  const comes = new Set(Q.flatMap((m) => m.shape.cells.map((q) => `${q[0] + m.pos[0]},${q[1] + m.pos[2]}`))); for (const r of c.statics.filter((q) => q.mat === 'rail')) for (let i = 0; i < r.positions.length; i += 3) if (r.positions[i + 1] > 5) { const [x, , z] = r.positions.slice(i, i + 3), u = (v) => Math.abs(v - Math.round(v)) < 0.02; assert.ok(u(x) || u(z) || !comes.has(`${Math.floor(x)},${Math.floor(z)}`), `a bead hangs in the air at ${x}, ${z}`); }
  const s = new Sim(RAPIER, c, { timed: false }); s.start(); const y = (id) => s.movers.find((o) => o.m.id === id).pose.p[1], low = Q.map((q) => q.pos[1] - 1);
  for (const t of [0.8, 2.3, 3.8, 5.3]) { while (s.t < t) s.step([]); const gone = Q.map((q, i) => y(q.id) < low[i]); assert.deepEqual(gone, Q.map((_, i) => i === Math.floor(t / 1.5)), `at ${t} s`); for (const m of beads.filter((_, i) => i % 7 === 0)) assert.equal(y(m.id) < m.pos[1] - 1, gone[+m.id[7]], m.id); } s.dispose();
});

for (const name of ['silly', 'ultimate']) test(`${name}: every marble gets home without a fall, whenever it sets off, and inside the silver mark`, { timeout: 240000 }, async () => {
  const c = getCourse('classic-' + name); for (const { id } of MARBLES) for (const delay of [0, 1.3, 2.9, 4.4]) { const r = await autorun(c, { marble: id, delay }); assert.ok(r.done, `${id} ${delay} stopped at ${r.wp}`); assert.equal(r.falls, 0, `${id} ${delay} ${JSON.stringify(r.deaths)}`); assert.ok(r.time < c.par.silver, `${id} ${delay}: ${r.time} s`); }
});

test('nowhere on either board is a marble caught for good', { timeout: 240000 }, () => {
  for (const [name, every] of [['silly', 23], ['ultimate', 17]]) { const c = getCourse('classic-' + name), k = classic(name, { bare: true, par: {} }), caught = [];
    k.cells.filter((q, i) => i % every === 0 && k.floor(q[0] + 0.5, q[1] + 0.3) !== null).forEach(([x, z]) => { // eight ways to push, one after another, until it has gone somewhere
      let far = 0; for (let d = 0; d < 8 && far < 2.5; d++) { const s = new Sim(RAPIER, c, { timed: false }); s.start(); const p = [x + 0.5, k.floor(x + 0.5, z + 0.3) + 0.62, z + 0.3], m = put(s, ...p); for (let i = 0; i < 480 && far < 2.5; i++) { s.step([{ x: Math.cos((d * Math.PI) / 4), z: Math.sin((d * Math.PI) / 4) }]); far = Math.max(far, Math.hypot(m.p[0] - p[0], m.p[2] - p[2])); if (s.drain().some((e) => e.type === 'death' || e.type === 'goal')) far = 9; } s.dispose(); }
      if (far < 2.5) caught.push([x, z]); }); assert.deepEqual(caught, [], name); }
});

test('all six crystals can be fetched by steering alone, from the road and without a fall', () => {
  // from: where on the road the marble turns off; then the places it steers to, [x, z, speed]
  for (const [name, i, from, ...way] of [['silly', 0, [96.4, 95], [99.4, 95.5, 3]], ['silly', 1, [28.6, 34], [32, 33, 4], [37, 31, 4], [40.4, 29.1, 3]], ['silly', 2, [38.4, 43.2], [38.6, 39.5, 5], [41.4, 38.5, 5]], ['ultimate', 0, [7.4, 6.4], [9, 3, 5], [17.5, 3, 5], [18.6, 12.6, 4]], ['ultimate', 1, [70, 70], [71.6, 68, 3], [72.4, 66.8, 3]], ['ultimate', 2, [95, 91.4], [94.6, 94, 3], [95.3, 96.3, 2.5]]]) {
    const c = getCourse('classic-' + name), k = classic(name, { bare: true, par: {} }), w0 = c.path.find((w) => Math.hypot(w.p[0] - from[0], w.p[2] - from[1]) < 0.3); assert.ok(w0, `${name} ${from}`);
    const s = new Sim(RAPIER, c, { timed: false }); s.start(); const m = put(s, w0.p[0], w0.p[1] + 0.55, w0.p[2]); let n = 0, got = false, fell = 0;
    for (let t = 0; t < 14 * 120 && !got; t++) { const [x, z, v] = way[Math.min(n, way.length - 1)], d = [x - m.p[0], z - m.p[2]], l = Math.hypot(...d) || 1; if (l < 0.6 && n < way.length - 1) n++; const f = Math.min(v, l * 2.5); s.step([{ x: Math.max(-1, Math.min(1, ((d[0] / l) * f - m.v[0]) * 0.6)), z: Math.max(-1, Math.min(1, ((d[1] / l) * f - m.v[2]) * 0.6)) }]); for (const e of s.drain()) { if (e.type === 'crystal') got = true; if (e.type === 'death') fell++; } }
    assert.ok(got && !fell, `${name} crystal ${i} at ${c.crystals[i].map((v) => v.toFixed(1))}: ${got ? 'fetched' : 'not fetched'}, ${fell} falls, stands at ${m.p.map((v) => v.toFixed(1))}, step ${n}`); s.dispose();
  }
});
