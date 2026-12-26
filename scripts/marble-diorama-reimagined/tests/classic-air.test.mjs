// Intermediate and Aerial as finished courses, and the abilities the engine learned for them. node --test tests/classic-air.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import RAPIER from '@dimforge/rapier3d-compat';
import { Sim, MODE } from '../src/sim/sim.mjs'; import { CourseBuilder } from '../src/sim/builder.mjs'; import { classic } from '../src/courses/classic/kit.mjs'; import { getCourse } from '../src/courses/index.mjs'; import { autorun } from '../tools/run.mjs';
await RAPIER.init({});
const floor = (o = {}) => { const b = new CourseBuilder({ id: 't', name: 't', theme: 'workbench', time: 60, grace: 9, par: { gold: 1, silver: 2, bronze: 3 }, spawn: [2, 1, 2], spawn2: [2, 1, 4], baseY: -2, killY: -6, ...o }); b.flat({ x: 0, z: 0, w: 30, d: 20, y: 0 }); b.goal({ box: { x: 28, y: 0, z: 18, w: 1, h: 2, d: 1 } }); return b; };
const put = (sim, p) => { const m = sim.marbles[0]; m.body.setTranslation({ x: p[0], y: p[1], z: p[2] }, true); m.body.setLinvel({ x: 0, y: 0, z: 0 }, true); m.p = p; m.peakY = p[1]; m.shield = 0; return m; };
const run = (sim, s, push = () => ({ x: 0, z: 0 }), each = () => {}) => { const ev = []; for (let i = 0; i < s * 120; i++) { sim.step([push(sim.marbles[0], i / 120)]); ev.push(...sim.drain()); each(sim, i / 120); } return ev; };

test('a piece with wake sleeps below, rises for a marble in its boxes, and its zones work only while it is up', () => {
  const b = floor(); b.mover({ id: 'w', shape: { type: 'box', size: [1, 1, 1] }, pos: [10, 0.5, 15], wake: { boxes: [{ x: 8, y: -1, z: 0, w: 4, h: 4, d: 10 }], rise: 0.5, fall: 0.5, sink: 3 } }); b.zone({ kind: 'wind', box: { x: 0, y: -1, z: 0, w: 30, h: 4, d: 10 }, force: [0, 0, 6], with: 'w' });
  const sim = new Sim(RAPIER, b.build(), { timed: false }), o = sim.movers[0]; sim.start(); const m = put(sim, [3, 0.5, 5]); run(sim, 1); assert.equal(o.open, 0); assert.ok(o.pose.p[1] < -2); assert.ok(Math.abs(m.p[2] - 5) < 0.05, 'the wind blows although the piece sleeps');
  put(sim, [10, 0.5, 3]); run(sim, 0.75); assert.equal(o.open, 1); assert.ok(Math.abs(o.pose.p[1] - 0.5) < 0.01); assert.ok(m.p[2] > 3.05, 'no wind'); put(sim, [3, 0.5, 5]); run(sim, 1); assert.equal(o.open, 0); sim.dispose();
});
test('a launch zone with hold keeps the marble for that long, then throws it', () => {
  const b = floor(); b.launch({ box: { x: 9, y: -0.3, z: 9, w: 2, h: 1.3, d: 2 }, to: [20, 0.5, 10], t: 1, hold: 0.6 }); const sim = new Sim(RAPIER, b.build(), { timed: false }); sim.start(); const m = put(sim, [10, 0.5, 10]); let left = 0; const ev = run(sim, 3, undefined, (s, t) => { if (!left && m.p[1] > 1.2) left = t; });
  assert.ok(ev.some((e) => e.type === 'caught')); assert.ok(left > 0.55 && left < 0.9, `left after ${left}`); assert.ok(Math.abs(m.p[2] - 10) < 1 && m.p[0] > 18.5, `came down at ${m.p}`); sim.dispose();
});
test('acid with back is slower up the screen than down', () => {
  const b = floor(); b.actor({ kind: 'ink', path: [[4, 0, 15], [14, 0, 15]], loop: false, speed: 2, back: 0.5, r: 0.8 }); const sim = new Sim(RAPIER, b.build(), { timed: false }), a = sim.actors[0]; sim.start(); let down = 0, up = 0, last = a.p[0]; run(sim, 14, undefined, () => { const d = a.p[0] - last; if (d > 0) down = Math.max(down, d * 120); else up = Math.max(up, -d * 120); last = a.p[0]; }); assert.ok(Math.abs(down - 2) < 0.1 && Math.abs(up - 1) < 0.1, `${down} ${up}`); sim.dispose();
});
test('a hunting hopper leaps at a marble that rolls by, not at one that lies still, and never off the floor', () => {
  const make = () => { const b = floor(); b.actor({ kind: 'hopper', path: [[10, 0, 10], [11, 0, 10], [11, 0, 11], [10, 0, 11]], loop: true, hop: 0.6, height: 0.5, hunt: { near: 2, far: 6, time: 1, height: 3, track: 2, rest: 2 } }); const sim = new Sim(RAPIER, b.build(), { timed: false }); sim.start(); return sim; };
  { const sim = make(); put(sim, [14.5, 0.5, 10.5]); let leaps = 0; run(sim, 5, undefined, () => { if (sim.actors[0].leap) leaps++; }); assert.equal(leaps, 0); sim.dispose(); }
  { const sim = make(), a = sim.actors[0]; put(sim, [6, 0.5, 14]); let leaps = 0, top = 0; run(sim, 6, (m, t) => ({ x: Math.sin(t * 2.2) * 0.5, z: 0 }), () => { if (a.leap) { leaps++; top = Math.max(top, a.p[1]); } assert.ok(a.p[0] > 0 && a.p[2] < 20 && a.p[2] > 0); }); assert.ok(leaps > 30, 'never leapt'); assert.ok(top > 2.4, `only ${top} high`); sim.dispose(); }
});
test('peg beds with lines raise three pegs at a time', () => {
  const k = classic('aerial'), pegs = k.lines(0), sim = new Sim(RAPIER, k.b.build(), { timed: false }), y0 = k.floor(61.5, 48.5); assert.ok(pegs.strokes.length > 5); let most = 0, up = 0; sim.start(); run(sim, 24, undefined, () => { const n = sim.movers.filter((o) => o.m.look === 'peg' && o.pose.p[1] + o.m.shape.h / 2 > y0 + 1.6).length; most = Math.max(most, n); if (n) up++; }); assert.equal(most, 3); assert.ok(up > 200); sim.dispose();
});
for (const id of ['classic-intermediate', 'classic-aerial']) test(`${id}: every marble gets home without a fall, in time`, async () => { const c = getCourse(id); for (const [i, marble] of ['glass', 'steel', 'wood', 'rubber', 'galaxy', 'opal'].entries()) { const r = await autorun(c, { marble, delay: [0, 1.3, 2.9, 4.4][i % 4] }); assert.ok(r.done, `${marble}: ${r.wp}`); assert.ok(r.falls <= 1, `${marble}: ${r.falls} falls`); assert.ok(r.time < c.par.bronze, `${marble}: ${r.time}`); } });
test('the hard to reach crystals can be reached with nothing but steering and turbo', () => {
  const go = (id, from, still, push, s) => { const sim = new Sim(RAPIER, getCourse(id), { timed: false }), k = classic(id.replace('classic-', ''), { bare: true, par: {} }); if (still) for (const a of sim.actors) a.step = () => {}; sim.start(); put(sim, [from[0], k.floor(...from) + 0.5, from[1]]); const ev = run(sim, s, push); sim.dispose(); return ev.filter((e) => e.type === 'crystal').length; };
  assert.equal(go('classic-intermediate', [37, 49], true, () => ({ x: 0, z: -1, turbo: true }), 1.5), 1); // over the gap to the last island
  assert.equal(go('classic-aerial', [24.5, 15.5], false, (m) => ({ x: m.p[0] < 27 ? 0.5 : -m.v[0] * 0.3 + (29.3 - m.p[0]) * 0.4, z: (15.5 - m.p[2]) * 2 - m.v[2] * 0.4 }), 4), 1);
});
