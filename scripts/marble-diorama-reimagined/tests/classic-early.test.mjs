// Practice and Beginner: the numbered shelves, the pay for the pipes, the black guards on their rounds, both roads down, and the frames nobody may be caught in.
// node --test tests/classic-early.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import RAPIER from '@dimforge/rapier3d-compat';
import { Sim, MODE } from '../src/sim/sim.mjs'; import { Pilot } from '../src/sim/pilot.mjs'; import { CourseBuilder } from '../src/sim/builder.mjs'; import { getCourse } from '../src/courses/index.mjs';
await RAPIER.init({});
const put = (s, x, y, z, v = [0, 0, 0]) => { const m = s.marbles[0]; m.peakY = y; m.body.setTranslation({ x, y, z }, true); m.body.setLinvel({ x: v[0], y: v[1], z: v[2] }, true); return m; };
/** Runs t seconds with the same push all the time -> everything that happened. */
const go = (s, t, push = { x: 0, z: 0 }) => { const all = []; for (let k = 0; k < t * 120; k++) { s.step([push]); all.push(...s.drain()); } return all; };

test('a shelf of numbers pays for a landing, once, and not for rolling on to it', () => {
  const c = getCourse('classic-practice'); let s = new Sim(RAPIER, c, { timed: false }); s.start(); let m = put(s, 42, 7, 56), was = m.score, e = go(s, 1.5).filter((q) => q.type === 'award'); assert.equal(e.length, 1); assert.ok([3000, 3500, 4000, 4500, 5000, 5500, 6000].includes(e[0].points)); assert.ok(m.score >= was + e[0].points); m = put(s, 42, 7, 56); assert.equal(go(s, 1.5).filter((q) => q.type === 'award').length, 0, 'paid twice'); s.dispose();
  const b = new CourseBuilder({ id: 'shelf', spawn: [3, 1.5, 3], baseY: 0, killY: -9 }); b.cells({ cells: Array.from({ length: 180 }, (_, k) => [k % 30, Math.floor(k / 30), 1, 1, 1, 1]) }); b.award({ box: { x: 10, y: 0.5, z: 0, w: 8, h: 3, d: 6 }, points: [3000], group: 'shelf' }); b.award({ box: { x: 22, y: 0.5, z: 0, w: 2, h: 3, d: 6 }, points: 4000, pass: true, group: 'pipe' }); b.goal({ box: { x: 90, y: 0, z: 0, w: 1, h: 1, d: 1 } });
  s = new Sim(RAPIER, b.build(), { timed: false }); s.start(); go(s, 0.5); e = go(s, 6, { x: 0.35, z: 0 }).filter((q) => q.type === 'award'); assert.deepEqual(e.map((q) => q.points), [4000], 'rolling on pays only where passing is enough'); s.dispose();
});

test('the black guards of Beginner walk their rounds on the slope, and one that is knocked off stays away', () => {
  const s = new Sim(RAPIER, getCourse('classic-beginner'), { timed: false }); s.start(); const A = s.actors.filter((a) => a.def.kind === 'steelie'); assert.equal(A.length, 2); put(s, 106, 4.9, 85); const seen = A.map(() => new Set());
  for (let k = 0; k < 120 * 75; k++) { s.step([]); if (k % 600 === 0) put(s, 106, 4.9, 85); A.forEach((a, i) => a.def.patrol.forEach((q, j) => { if (Math.hypot(q[0] - a.p[0], q[2] - a.p[2]) < 1) seen[i].add(j); })); s.drain(); }
  A.forEach((a, i) => assert.equal(seen[i].size, a.def.patrol.length, `guard ${i} saw ${[...seen[i]]}`));
  A[1].body.setTranslation({ x: 40, y: 12, z: 70 }, true); let falls = go(s, 12).filter((q) => q.type === 'steelieFall').length; assert.equal(falls, 1); assert.equal(A[1].mode, 0, 'it came back'); s.dispose();
});

test('Beginner has two ways down, and both pipes pay', () => {
  const c = getCourse('classic-beginner'), drive = (path) => { const s = new Sim(RAPIER, { ...c, path }, { timed: false }); s.start(); const p = new Pilot(s), pay = []; while (s.t < 90 && s.phase !== 'done') { s.step([p.update()]); for (const e of s.drain()) if (e.type === 'award') pay.push(e.points); } const r = { done: s.phase === 'done', falls: s.marbles[0].falls, pay, t: s.t }; s.dispose(); return r; };
  const P = c.path, i = P.findIndex((q) => q.p[0] === 57 && q.p[2] === 47), j = P.findIndex((q) => q.p[0] === 77.5), w = (x, y, z, v, r = 1.1, o = {}) => ({ p: [x, y, z], v, r, ...o }), long = drive(P);
  const short = drive([...P.slice(0, i + 1), w(55, 22.8, 52.6, 5.5), w(54.6, 22.8, 62, 6), w(55, 22.8, 65.8, 4, 0.8), w(57.2, 22.8, 65.7, 4, 0.7, { strict: true }), w(64.6, 11.8, 65.6, 4.5), w(64.6, 11.8, 68.3, 4.5), w(69.9, 11.8, 68.3, 4.5), w(70, 11.8, 65.6, 4.5), w(74.5, 11.8, 65.6, 4.5), w(74.5, 11.8, 72.8, 5), ...P.slice(j)]);
  assert.deepEqual([long.done, long.falls, long.pay], [true, 0, [2000]]); assert.deepEqual([short.done, short.falls, short.pay], [true, 0, [4000, 2000]]); assert.ok(short.t < long.t - 3, `${short.t} against ${long.t}`);
});

test('a marble that lands inside one of the five frames gets out again', () => {
  for (const [x, z] of [[11, 8], [21, 8], [6, 16], [16, 16], [26, 16]]) for (const marble of ['glass', 'steel', 'rubber']) { const s = new Sim(RAPIER, getCourse('classic-beginner'), { timed: false, marbles: [marble] }); s.start(); const m = put(s, x, 38.2, z); let out = 0; for (let k = 0; k < 120 * 6 && !out; k++) { s.step([{ x: 0, z: 1 }]); s.drain(); if (m.mode === MODE.rolling && m.grounded && m.p[2] > z + 2.2) out = s.t; } assert.ok(out, `${marble} caught at ${x}, ${z}: ${m.p.map((v) => v.toFixed(1))}`); s.dispose(); }
});
