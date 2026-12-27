// The classics stand on the original boards: proof that nothing was lost or bent on the way here, and that they roll well.
// node --test tests/classic.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import RAPIER from '@dimforge/rapier3d-compat';
import { Sim } from '../src/sim/sim.mjs'; import { CourseBuilder } from '../src/sim/builder.mjs'; import { classic, BOARDS } from '../src/courses/classic/kit.mjs'; import { getCourse } from '../src/courses/index.mjs'; import { source, frame, build, NAMES } from '../tools/classic-convert.mjs'; import { readFile } from 'node:fs/promises'; import { shapeMesh } from '../src/sim/shapes.mjs';
await RAPIER.init({});
/** Compares the surface a marble rolls on with the original corner heights, five points on every tile. -> {points, worst, missing} */
function compare(sim, F, cells, skip = new Set()) {
  let worst = 0, points = 0, where = null; const bad = [], w = sim.world, ray = (x, y, z) => { const h = w.castRay(new RAPIER.Ray({ x, y: y + 0.3, z }, { x: 0, y: -1, z: 0 }), 0.6, true, undefined, undefined, undefined, sim.marbles[0].body, (o) => { const q = sim.info.get(o.handle); return !['rail', 'wall', 'pipe', 'metal', 'glass'].includes(q.mat) && (q.kind !== 'mover' || sim.movers[q.mover].m.shape.type === 'cells'); }); return h ? y + 0.3 - h.timeOfImpact : null; }, i = 0.04;
  for (const [c, r, ...raw] of cells) {
    if (skip.has(c + ',' + r)) continue; const h = raw.map((v) => (v === null ? null : F.Y(F.T.y + v)));
    for (const [u, v] of [[0.5, 0.5 - 1e-3], [0.5, 0.5 + 1e-3], [i, i + 1e-3], [i, i - 1e-3], [1 - i, 1 - i - 1e-3], [1 - i, 1 - i + 1e-3], [1 - i, i], [i, 1 - i]]) {
      const lower = v < u; if (lower ? h[1] === null : h[2] === null) continue; const y = lower ? h[0] + (h[1] - h[0]) * u + (h[3] - h[1]) * v : h[0] + (h[3] - h[2]) * u + (h[2] - h[0]) * v, got = ray(c + u, y, r + v); points++; const e = got === null ? 9 : Math.abs(got - y); if (e > worst) { worst = e; where = [c, r, u, v, y, got]; } if (e > 0.01) bad.push([c, r]);
    }
  }
  return { points, worst, where, bad: bad.length };
}
const near = (a, b, e = 0.01) => a.every((v, i) => Math.abs(v - b[i]) <= e), key = (c) => c[0] + ',' + c[1];

for (const name of NAMES) test(`${name}: every tile stands exactly where it stood`, async () => {
  const old = await source(name), F = frame(old), T = F.T, make = () => { const k = classic(name); k.ground(); return k.b.build(); }, courses = [make()], real = getCourse('classic-' + name); if (real.palette === name) courses.push(real);
  for (const c of courses) {
    const sim = new Sim(RAPIER, c, { timed: false }), at = (t) => { while (sim.t < t - 1e-9) sim.step(); }, own = new Set((T.animation?.frames?.[0] || []).map(key)); for (const a of sim.actors) if (a.body) a.body.setEnabled(false);
    const q = compare(sim, F, T.cells, own); assert.ok(q.points > (T.cells.length - own.size) * 7, 'points'); assert.ok(q.worst < 0.01, `${c.id}: ${q.bad} points off, worst ${q.worst} at ${q.where}`); if (c === courses[0]) console.log(`  ${name}: ${T.cells.length} tiles, ${q.points} points, worst error ${q.worst.toFixed(6)}`);
    // holes stay holes: no floor of the board where the original has none
    const has = new Map(T.cells.map((k) => [key(k), k])); for (let x = 0; x < F.w; x++) for (let z = 0; z < F.d; z++) for (const [u, v, i] of [[0.7, 0.3, 3], [0.3, 0.7, 4]]) { const t = has.get(x + ',' + z); if (t && t[i] !== null) continue; const R = c.statics.filter((s) => s.kind === 'top' && s.mat !== 'pipe' && s.mat !== 'funnel'); for (const s of R) { if (!s.cellsAt) s.cellsAt = floorCells(s); assert.ok(!s.cellsAt.has(x + ',' + z + ',' + (u > v ? 1 : 0)), `${name}: a floor over the hole at ${x}, ${z}`); } }
    // finish and starts
    const g = old.goal, P = (o) => [F.X(o.x), F.Y(o.y), F.Z(o.z)]; assert.ok(near(c.spawn, P(old.starts[0])), 'start 1'); assert.ok(near(c.spawn2, P(old.starts[1])), 'start 2');
    const b = c.goal.box, mid = [b.x + b.w / 2, b.z + b.d / 2], G = P(g), turn = Math.abs(Math.abs(g.angle || 0) - Math.PI / 2) < 1e-6 || Math.abs(g.angle || 0) === 90; if (name === 'practice') assert.ok(b.x <= G[0] - 3.99 && b.x + b.w >= G[0] + 3.99 && b.z <= G[2] - 0.49 && b.z + b.d >= 61 - 0.01, 'finish'); /* everything beyond the flags */ else if (name === 'ultimate' && c !== courses[0]) assert.ok(b.x < G[0] && b.x + b.w > G[0] + 0.45 && b.z <= 75 && b.z + b.d >= 77 && b.x >= 76.99 && b.x + b.w <= 82.01 && b.z + b.d <= 85.01, 'finish: the flags and the platform behind them'); else assert.ok(near(mid, [G[0], G[2]]), 'finish'); if (name !== 'practice' && (name !== 'ultimate' || c === courses[0])) assert.ok(near(turn ? [b.d, b.w] : [b.w, b.d], [g.width / 1.1, g.depth / 1.1]), `finish size ${[b.w, b.d]} ${[g.width / 1.1, g.depth / 1.1]} ${g.angle}`); assert.ok(b.y < G[1] - 0.4 && b.y + b.h > G[1] + 1);
    // ground that moves: every state that lasts is the original one
    if (T.animation?.frames && c === courses[0]) { const A = T.animation, tl = A.timeline, times = tl ? tl.events.map(([t, f], i) => [f, t / tl.rate, (tl.events[i + 1]?.[0] ?? tl.durationTicks) / tl.rate]).filter(([, a, z]) => z - a > 0.6).map(([f, a, z]) => [f, (a + z) / 2]) : A.frames.map((_, i) => [i, (i + 0.5) * A.secondsPerFrame]); let n = 0; for (const [f, t] of times) { at(t); const r = compare(sim, F, A.frames[f]); assert.ok(r.worst < 0.01, `${name}: state ${f} at ${t} s, worst ${r.worst} at ${r.where}, ${r.bad} bad`); n++; } console.log(`  ${name}: ${n} states of the moving ground, exact`); assert.ok(n >= 2); }
    sim.dispose();
  }
});
function floorCells(s) { const o = new Set(), P = s.positions; if (s.mat === 'channel') return o; for (let k = 0; k < s.indices.length; k += 3) { const [a, b, c] = [0, 1, 2].map((j) => s.indices[k + j] * 3), x = (P[a] + P[b] + P[c]) / 3, z = (P[a + 2] + P[b + 2] + P[c + 2]) / 3; o.add(Math.floor(x) + ',' + Math.floor(z) + ',' + (x - Math.floor(x) > z - Math.floor(z) ? 1 : 0)); } return o; }

test('the data modules are up to date and small', async () => { for (const n of NAMES) { const t = (await readFile(new URL(`../src/courses/classic/data/${n}.mjs`, import.meta.url), 'utf8')).replaceAll('\r', ''); assert.equal(t, build(n, await source(n)), n); assert.ok(t.length < 30000, `${n}: ${t.length} bytes`); } });

/** One marble on a small board made of height(x, z) per corner, driven along +x at a steady speed. */
function roll(h, { v = 9, from = 1.5, to = 28, z = 3.5, w = 30, d = 7, dz = 0, step = null } = {}) {
  { const l = Math.hypot(1, dz); v /= l; }
  const full = v * Math.hypot(1, dz), b = new CourseBuilder({ id: 'roll', spawn: [from, h(from, z) + 0.52, z], baseY: 0, killY: -9 }), cells = []; for (let x = 0; x < w; x++) for (let q = 0; q < d; q++) cells.push([x, q, h(x, q), h(x + 1, q), h(x, q + 1), h(x + 1, q + 1)]);
  b.cells({ cells: step ? cells.map(step) : cells }); b.goal({ box: { x: 90, y: 0, z: 0, w: 1, h: 1, d: 1 } }); const s = new Sim(RAPIER, b.build(), { timed: false }); s.start(); const m = s.marbles[0]; for (let k = 0; k < 30; k++) s.step(); m.body.setLinvel({ x: v, y: 0, z: dz * v }, true); m.body.setAngvel({ x: dz * v * 2, y: 0, z: -v * 2 }, true); s.drain();
  const log = []; let hits = 0; while (m.p[0] < to && m.p[2] < d - 1 && log.length < 1200) { const sp = Math.hypot(m.v[0], m.v[2]); s.step([{ x: sp < full ? 0.5 : 0, z: sp < full ? 0.5 * dz : 0 }]); hits += s.drain().filter((e) => e.type === 'impact').length; const c = cells[Math.floor(m.p[0]) * d + Math.floor(m.p[2])]; log.push({ p: m.p, v: Math.hypot(...m.v), gap: m.p[1] - 0.5 - h(m.p[0], m.p[2]) }); } s.dispose(); return { log, hits };
}
test('a marble at 9 units a second does not feel the joints between flat tiles', () => {
  for (const [dz, z] of [[0, 3.5], [0, 3], [0, 3.02], [0.35, 1.2], [1, 0.6]]) { const { log, hits } = roll(() => 3, { z, dz, d: dz ? 14 : 7 }), body = log.slice(6); const hop = Math.max(...body.map((q) => Math.abs(q.gap))), slow = Math.min(...body.map((q) => q.v)) / 9; assert.ok(hop < 0.012, `hop ${hop}, dz ${dz}`); assert.ok(slow > 0.9, `slowest ${slow}`); assert.equal(hits, 0); }
});
test('slopes, joints of slopes and ramps across the way roll as they should', () => {
  for (const s of [0.125, 0.25, 0.5]) { // flat, up, flat, down, flat
    const line = [[0, 3], [8, 3], [8 + 1 / s, 4], [8 + 1 / s + 5, 4], [8 + 2 / s + 5, 3], [60, 3]], h = (x) => { let k = 1; while (line[k][0] < x) k++; const [a, b] = [line[k - 1], line[k]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); }, end = 8 + 2 / s + 5, { log } = roll(h, { w: Math.ceil(end) + 8, to: end + 6 });
    const up = log.filter((q) => q.p[0] > 8.6 && q.p[0] < 8 + 1 / s - 0.4), start = log.filter((q) => q.p[0] > 6 && q.p[0] < 7.2).at(-1), lean = 0.5 * (Math.sqrt(1 + s * s) - 1), hop = Math.max(...up.map((q) => q.gap)) - lean; assert.ok(hop < 0.05, `slope ${s}: hops ${hop} on the way up`);
    assert.ok(up[0].v > start.v * Math.cos(Math.atan(s)) * 0.93, `slope ${s}: ${start.v} -> ${up[0].v}`); const after = log.filter((q) => q.p[0] > 8 + 1 / s + 1.2), sink = Math.min(...log.map((q) => q.gap)); assert.ok(sink > -0.02, `slope ${s}: sinks ${sink}`); assert.ok(Math.min(...after.map((q) => q.v)) > 5.5, `slope ${s}: caught at the top or bottom`);
  }
  const { log } = roll((x, z) => 3 + z * 0.25, { z: 3.5, d: 14, w: 20, to: 18, dz: 0 }); const lean = 0.5 * (Math.sqrt(1 + 0.0625) - 1); assert.ok(Math.max(...log.slice(6).map((q) => q.gap)) - lean < 0.02, 'across a slope'); // along a slope, over all its cross joints
});
test('steps stop or let climb, whatever their height: nothing falls through', () => {
  for (const h of [0.125, 0.25, 0.375, 0.5, 0.625, 1, 3]) for (const v of [2, 6, 11]) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [1, 0.4]]) {
    const b = new CourseBuilder({ id: 'step', spawn: [7.5, 2.5, 7.5], baseY: 0, killY: -5 }), cells = [], f = (x, z) => (Math.max(Math.abs(x - 7), Math.abs(z - 7)) > 4 ? 2 + h : 2); for (let x = 0; x < 15; x++) for (let z = 0; z < 15; z++) cells.push([x, z, ...Array(4).fill(f(x, z))]); b.cells({ cells }); b.goal({ box: { x: 90, y: 0, z: 0, w: 1, h: 1, d: 1 } });
    const s = new Sim(RAPIER, b.build(), { timed: false }); s.start(); const m = s.marbles[0]; for (let k = 0; k < 10; k++) s.step(); m.body.setLinvel({ x: dx * v, y: 0, z: dz * v }, true); for (let k = 0; k < 200; k++) { s.step([{ x: dx, z: dz }]); const [x, y, z] = m.p; if (x < 0.5 || z < 0.5 || x > 14.5 || z > 14.5) break; const over = y - f(Math.floor(x), Math.floor(z)); assert.ok(over > -0.02, `step ${h}, speed ${v}: ${over} inside the block`); } if (h > 0.55) assert.ok(Math.max(Math.abs(m.p[0] - 7.5), Math.abs(m.p[2] - 7.5)) < 4.6, `step ${h} did not stop it`); s.dispose();
  }
});
/** Puts a marble down (centre) with a speed and lets it go for some seconds: push = drive input or a function of the sim. */
function drop(name, setup, p, { v = [0, 0, 0], secs = 5, push = null, marble = 'glass', start = 0 } = {}) {
  const k = classic(name); setup(k); const c = k.b.build(); c.spawn = p; const s = new Sim(RAPIER, c, { timed: false, marbles: [marble] }); const m = s.marbles[0]; m.body.setEnabled(false); while (s.t < start) s.step(); m.body.setEnabled(true); m.body.setTranslation({ x: p[0], y: p[1], z: p[2] }, true); m.peakY = p[1]; s.start(); m.body.setLinvel({ x: v[0], y: v[1], z: v[2] }, true);
  const log = { min: p.slice(), max: p.slice(), events: [], path: [] }; while (s.t - start < secs) { const i = typeof push === 'function' ? push(m, s) : push; s.step([i || { x: 0, z: 0 }]); for (let j = 0; j < 3; j++) { log.min[j] = Math.min(log.min[j], m.p[j]); log.max[j] = Math.max(log.max[j], m.p[j]); } log.events.push(...s.drain()); if (s.frame % 12 === 0) log.path.push(m.p.map((q) => +q.toFixed(2))); if (log.until?.(m)) break; if (typeof push === 'function' && push.done?.(m, s)) break; } log.p = m.p; log.m = m; log.falls = m.falls; log.dizzy = log.events.some((e) => e.type === 'dizzy'); s.dispose(); return log;
}
const towards = (x, z, v = 5) => (m) => { const d = [x - m.p[0], z - m.p[2]], l = Math.hypot(...d) || 1; return { x: ((d[0] / l) * v - m.v[0]) * 0.4, z: ((d[1] / l) * v - m.v[2]) * 0.4 }; };
test('pipes carry every marble through, unhurt, and set it down on the floor', () => {
  const pipes = (k) => k.pipes(), ways = [
    ['beginner', [55, 23.4, 65], [57, 66], (p) => p[0] > 62.4 && p[1] > 12 && p[1] < 13.6 && p[2] > 64 && p[2] < 68], ['beginner', [57.4, 23.6, 67.6], [57, 65.5], (p) => p[0] > 62.4 && p[1] > 12],
    ['beginner', [74, 12.4, 72], [74.5, 78], (p) => p[2] > 84.3 && p[1] > 6.2 && p[1] < 7], ['beginner', [80.9, 12.4, 72], [80.5, 78], (p) => p[2] > 84.3 && p[1] > 6.2 && p[1] < 7],
    ['intermediate', [68.5, 30.1, 74], [71.5, 73.5], (p) => p[2] < 67 && p[1] > 14.3 && p[1] < 15], ['intermediate', [71.5, 30.1, 78], [71.5, 73.5], (p) => p[2] < 67 && p[1] > 14.3 && p[1] < 15],
    ['silly', [89, 12.1, 93], [88.5, 88.5], (p) => p[2] < 84.6 && p[1] > 19.8 && p[1] < 20.7], ['ultimate', [10.6, 11.1, 17.5], [13, 19], (p) => p[0] > 21 && p[1] > 9.8 && p[1] < 11.3]];
  for (const [name, from, to, there] of ways) { const seen = new Set(); let slow = 0; for (const marble of ['glass', 'steel', 'wood', 'rubber', 'galaxy', 'opal']) for (const start of [0, 0.9, 1.7, 2.6]) {
    let t = null; const go = towards(to[0], to[1], 4), f = (m, s) => { if (name === 'silly' && m.p[1] > 18.9 && m.p[2] < 87) return { x: 0, z: -0.3 }; if (name === 'ultimate' && m.p[0] > 18.6) return { x: 0.4, z: 0 }; return Math.hypot(m.p[0] - to[0], m.p[2] - to[1]) > 0.8 && t !== 1 ? go(m) : ((t = 1), { x: 0, z: 0 }); }; f.done = (m) => there(m.p); const r = drop(name, pipes, from, { secs: 9, push: f, marble, start });
    assert.ok(there(r.p), `${name} ${from} ${marble} at ${start}: ended at ${r.p.map((q) => q.toFixed(1))}, way ${JSON.stringify(r.path.filter((_, i) => i % 5 === 0))}`); assert.equal(r.falls, 0); assert.ok(!r.dizzy, 'dizzy'); seen.add(name === 'ultimate' ? (r.p[2] > 23 ? 1 : 0) : name === 'silly' ? (r.p[0] > 88 ? 1 : 0) : 0); slow = Math.max(slow, r.path.length / 10);
  } if (name === 'silly' || name === 'ultimate') assert.equal(seen.size, 2, `${name}: both branches are used`); console.log(`  ${name} pipe from ${from}: 24 runs, slowest ${slow.toFixed(1)} s${seen.size > 1 ? ', both branches' : ''}`); }
});
test('ground that rises lifts a marble and never swallows it', () => {
  const g = (k) => k.ground();
  for (const x of [9.5, 10.2, 11.5]) { const r = drop('practice', g, [x, 8.4, 10.5], { start: 7, secs: 1.6 }), f = classic('practice').floor; assert.equal(r.falls, 0); for (const p of r.path) { const y = f(p[0], p[2]); assert.ok(p[1] > y + 0.4, `under the slope at ${p}`); } assert.ok(r.p[0] - x > (x < 11 ? 1.5 : 0.3), `not tipped off: ${r.p}`); }
  for (const z of [45.6, 47, 48.4]) { const r = drop('beginner', g, [57, 23.4, z], { start: 0, secs: 2.2 }), f = classic('beginner').floor; assert.equal(r.falls, 0); for (const p of r.path) assert.ok(p[1] > f(p[0], p[2]) + 0.4, `under the floor at ${p}`); assert.ok(r.p[2] - z > 1, `stays on the wedge: ${r.p}`); }
  for (const [x, z, s] of [[75, 70.5, 1.0], [79, 70.5, 2.5], [83, 70.5, 4.1], [87, 91.9, 5.6]]) { const r = drop('ultimate', g, [x, 7.7 + (x > 84 ? 1.2 : 0), z], { start: s, secs: 6 }); assert.equal(r.falls, 0, `quarter at ${x}`); assert.ok(!r.dizzy, `dizzy at ${x}`); assert.ok(r.min[1] < 3 && r.path.at(-1)[1] > 2.3, `it should ride down and up: ${r.min[1]}, ${r.p}`); }
});
test('the wave runs a marble down the lane without rolling over it', () => {
  for (const marble of ['glass', 'steel', 'rubber']) for (const start of [0, 0.15, 2.4, 2.55]) for (const x of [75.7, 77, 78.4]) { const r = drop('intermediate', (k) => k.waves(), [x, 8.6, 78], { start: start + 5, secs: 4, marble }); for (const p of r.path) if (p[2] < 90.5) assert.ok(p[1] > 8.3 && p[0] > 75 && p[0] < 79.6, `squeezed out at ${p}`); assert.ok(r.max[2] > 86, `${marble} ${start} ${x}: not carried along, ${r.p}`); }
});
test('machines of Aerial do their work and hold nobody for good', () => {
  const all = (k) => { for (const m of k.machines('hammer')) k.hammer(m); k.machines('vacuum').forEach((m, i) => k.vacuum(m, { phase: i / 6 })); for (const b of [0, 1, 2]) k.pegs(b, { pattern: ['row', 'column', 'zigzag'][b] }); k.paddle(); };
  { const r = drop('aerial', all, [54, 8.6, 62], { secs: 2.4 }); assert.equal(r.falls, 0); assert.ok(!r.dizzy); assert.ok(r.p[1] > 11.4 && r.p[2] < 56, `thrown to ${r.p}`); }
  { let off = 0; for (const z of [94.5, 96.5, 98.5, 100.5]) for (const x of [95.6, 96.4]) { const r = drop('aerial', all, [x, 2.6, z], { secs: 6 }), P = r.path; off += r.falls; let still = 0, t = 0; for (let i = 1; i < P.length; i++) { const under = P[i][1] < 2.4 && Math.abs(P[i][2] - z) < 0.5 && P[i][1] > 1.5; t = under ? t + 1 : 0; still = Math.max(still, t); } assert.ok(still < 8, `held under a hammer at ${x}, ${z}`); } console.log(`  hammers: ${off} of 8 marbles that stood under them went over the edge`); }
  { let off = 0; for (const m of classic('aerial').machines('vacuum')) { const p = [m.pos[0] + m.dir[0] * 1.6, 11.6, m.pos[2] + m.dir[2] * 1.6]; off += drop('aerial', all, p, { secs: 6 }).falls > 0 ? 1 : 0; } console.log(`  vacuums: ${off} of 6 took a marble that lay still in front of them`); assert.ok(off >= 5); }
  for (const [x, z, y] of [[61.5, 49, 11.6], [61.5, 57, 9.1], [68.5, 68, 9.1]]) for (const marble of ['glass', 'steel']) { const dz = 1, r = drop('aerial', all, [x, y, z - 2.6], { secs: 9, marble, push: (m) => ({ x: (x - m.p[0]) * 0.6 - m.v[0] * 0.3, z: (4 * dz - m.v[2]) * 0.4 }) }); assert.ok(r.max[2] > z + 2.4, `pegs at ${x}, ${z} let nobody by: ${r.p}`); }
});
test('the new shapes are closed and face outwards, the pipes too', () => {
  const vol = (P, I) => { let v = 0; for (let k = 0; k < I.length; k += 3) { const [a, b, c] = [0, 1, 2].map((j) => [0, 1, 2].map((q) => P[I[k + j] * 3 + q])); v += (a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6; } return v; }, turned = (P, N, I) => { let n = 0; for (let k = 0; k < I.length; k += 3) { const [a, b, c] = [0, 1, 2].map((j) => I[k + j] * 3), u = [0, 1, 2].map((q) => P[b + q] - P[a + q]), v = [0, 1, 2].map((q) => P[c + q] - P[a + q]), x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (Math.hypot(...x) > 1e-7 && x[0] * (N[a] + N[b] + N[c]) + x[1] * (N[a + 1] + N[b + 1] + N[c + 1]) + x[2] * (N[a + 2] + N[b + 2] + N[c + 2]) < 0) n++; } return n; };
  for (const [s, want] of [[{ type: 'cells', cells: [[0, 0, 1, 1, 1, 1], [1, 0, 1, 2, 1, 2]], depth: 2 }, 4.5], [{ type: 'cells', cells: [[0, 0, 0, null, 0, 0]], depth: 1 }, 0.5], [{ type: 'ridge', w: 4, len: 4, h: 3 }, 30], [{ type: 'mallet', len: 2, w: 1, h: 0.5 }, 0.6], [{ type: 'hood', w: 3, h: 3, d: 1 }, 3]]) { const g = shapeMesh(s), v = vol(g.positions, g.indices); assert.equal(turned(g.positions, g.normals, g.indices), 0, s.type); assert.ok(v > want * 0.75 && v < want * 1.3, `${s.type}: volume ${v}`); }
  for (const n of ['beginner', 'intermediate', 'silly', 'ultimate']) { const k = classic(n); k.pipes(); for (const s of k.b.build().statics) assert.ok(turned(s.positions, s.normals, s.indices) <= s.indices.length / 3 * 0.004, `${n} ${s.mat}|${s.kind}: ${turned(s.positions, s.normals, s.indices)} of ${s.indices.length / 3}`); }
});

test('every machine lands within the assembly of its board', () => {
  const k = classic('aerial'); for (const m of k.machines('hammer')) k.hammer(m); for (const m of k.machines('vacuum')) k.vacuum(m); k.pegs(0); k.paddle(); const c = k.b.build(), [lo, hi] = c.orderRange; assert.ok(c.movers.length > 10); for (const m of c.movers) assert.ok(m.order >= lo && m.order <= hi, m.look + ' ' + m.order);
});

// ---------- what a death and a reward say about themselves ----------
/** A marble on a wide floor with these creatures: every event of `secs` seconds, and the marbles afterwards. */
function meet(actors, { secs = 2, marbles = ['glass'], at = [10, 0.5, 10], input = [] } = {}) {
  const b = new CourseBuilder({ id: 'meet', name: 'Meet', theme: 'classic', blurb: '', time: 60, spawn: at, baseY: -4, thick: 1 }); b.flat({ x: 0, y: 0, z: 0, w: 30, d: 30 }); for (const a of actors) b.actor(a); b.goal({ box: { x: 27, y: 0, z: 27, w: 2, h: 2, d: 2 } }); b.wp(at); b.wp([28, 0.5, 28]);
  const s = new Sim(RAPIER, b.build(), { players: marbles.length, marbles, timed: true }), all = []; s.start(); for (let k = 0; k < secs * 120; k++) { s.step(marbles.map((_, i) => input[i] || { x: 0, z: 0 })); all.push(...s.drain()); } const M = s.marbles.map((m) => ({ score: m.score, time: m.time, p: m.p })); s.dispose(); return { all, M, of: (t) => all.filter((e) => e.type === t) };
}
test('a death by acid, by a bird and by ink each go by their own name', () => {
  const pool = { kind: 'ink', path: [[10, 0, 10], [10.1, 0, 10]], speed: 0.1, r: 1 }, acid = meet([{ ...pool, look: 'acid' }]).of('death')[0], ink = meet([pool]).of('death')[0]; assert.equal(acid.cause, 'ink'); assert.equal(acid.as, 'acid'); assert.equal(ink.cause, 'ink'); assert.equal(ink.as, undefined);
  const lane = [[4, 0.5, 10], [16, 0.5, 10]], bird = meet([{ kind: 'glider', look: 'bird', tint: 0xb06cf0, path: lane, speed: 8, fatal: true, once: { rise: 0.2, sink: 0.3, rest: 0 } }]).of('death')[0]; assert.equal(bird.cause, 'shatter'); assert.equal(bird.as, 'bird'); assert.equal(bird.tint, 0xb06cf0);
  const kind = meet([{ kind: 'glider', path: lane, speed: 8, shove: 4 }]); assert.equal(kind.of('death').length, 0); assert.ok(kind.of('gust').length);
  for (const id of ['intermediate', 'ultimate']) { const A = getCourse('classic-' + id).actors.filter((a) => a.kind === 'ink'); assert.ok(A.length && A.every((a) => a.look === 'acid'), id); } for (const id of ['beginner', 'practice', 'intermediate', 'aerial', 'silly', 'ultimate', 'express']) for (const a of getCourse(id).actors) assert.ok(a.look !== 'acid' && !(a.kind === 'glider' && a.fatal), id);
});
test('a squashed mini and a fallen black marble say what they paid, and to whom', () => {
  const area = { x: 9.9, z: 9.9, w: 0.2, d: 0.2 }, way = (o) => meet([], o).M.map((m) => m.score) /* what the road itself pays */, [plain] = way({ secs: 0.2 }), r = meet([{ kind: 'mini', look: 'mini-acid', pos: [10, 0, 10], area, bonus: 3, points: 500 }], { secs: 0.2 }), [q] = r.of('squash'), [t] = r.of('time'); assert.deepEqual([q.i, q.s, q.points, q.look], [0, 3, 500, 'mini-acid']); assert.deepEqual([t.s, t.why], [3, 'squash']); assert.equal(r.M[0].score - plain, 500); assert.ok(Math.abs(r.M[0].time - 63) < 0.3); assert.equal(meet([{ kind: 'mini', pos: [10, 0, 10], area }], { secs: 0.2 }).M[0].score - plain, 250);
  const off = { kind: 'steelie', pos: [-3, 0.5, 10], area: { x: -9, z: 5, w: 8, d: 10 }, speed: 1 }, both = { secs: 1.6, marbles: ['glass', 'steel'], at: [4, 0.5, 10] }, two = meet([off], both), [f] = two.of('steelieFall'); assert.equal(f.points, 1000); assert.deepEqual(f.paid, [0, 1]); assert.deepEqual(two.M.map((m, i) => m.score - way(both)[i]), [1000, 1000]);
  const [far] = meet([{ ...off, pos: [-3, 0.5, 28] }], { secs: 1.6, at: [20, 0.5, 4] }).of('steelieFall'); assert.deepEqual(far.paid, []);
});
