// Where a marble is put back, what lets go of it, and what it rides on: nobody falls twice for one mistake.
// node --test tests/safe.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import RAPIER from '@dimforge/rapier3d-compat';
import { Sim, MODE } from '../src/sim/sim.mjs'; import { Pilot } from '../src/sim/pilot.mjs'; import { getCourse } from '../src/courses/index.mjs'; import { classic } from '../src/courses/classic/kit.mjs';
await RAPIER.init({});
const make = (id) => { const s = new Sim(RAPIER, getCourse(id), { timed: false }); s.start(); s.drain(); return s; };
const put = (s, x, y, z) => { const m = s.marbles[0]; m.p = [x, y, z]; m.v = [0, 0, 0]; m.vBefore = [0, 0, 0]; m.peakY = y; m.air = 0; m.mode = MODE.rolling; m.body.setEnabled(true); m.body.setTranslation({ x, y, z }, true); m.body.setLinvel({ x: 0, y: 0, z: 0 }, true); m.body.setAngvel({ x: 0, y: 0, z: 0 }, true); return m; };
/** Runs up to t seconds with one push all the time, until(m) ends it early -> what happened. */
const go = (s, t, push = { x: 0, z: 0 }, until = () => false) => { const all = [], m = s.marbles[0]; for (let k = 0; k < t * 120; k++) { s.step([push]); all.push(...s.drain()); if (until(m)) break; } return all; };
/** Does the game take this spot of the floor for a safe place? */
const safe = (s, floor, x, z) => { const f = floor(x, z); if (f === null || f === undefined) return false; const m = put(s, x, f + 0.5, z); go(s, 0.05); if (m.mode !== MODE.rolling) return false; m.history = []; s.remember(m); return m.history.length > 0; };

test('a marble put back on the tilted maze of Beginner stays there without a key', () => {
  const s = make('classic-beginner'), k = classic('beginner', { time: 9, par: {} }); s.actors.length = 0; let n = 0; /* the slope alone: the black guard may well push a marble that sits still */ for (let x = 20.5; x < 38; x++) for (let z = 5.5; z < 13; z++) { if (!safe(s, k.floor, x, z)) continue; n++; const m = s.marbles[0]; m.safe = { p: m.history[0].p, t: s.t }; m.history = [m.safe]; const was = m.falls; s.respawn(m); go(s, 6, undefined, () => m.falls > was); assert.equal(m.falls, was, `rolls off again from ${x}, ${z}`); }
  assert.ok(n > 20, `only ${n} safe places left`); s.dispose();
});

test('nobody is put back in the lane of the wave of Intermediate, but behind it once it is done', () => {
  const s = make('classic-intermediate'), k = classic('intermediate', { time: 9, par: {} }); for (let x = 75.5; x < 79; x++) for (let z = 73.5; z < 85; z++) assert.ok(!safe(s, k.floor, x, z), `${x}, ${z} counts as safe`);
  assert.ok(s.course.havens.some((c) => c.spawn[2] > 86 && c.spawn[2] < 89), 'no way back behind the lane'); s.dispose();
});

test('the pipes let go of a marble whatever key is held', () => {
  for (const [id, at, out, turns] of [['classic-intermediate', [71.5, 30, 73.5], (p) => p[2] < 66.6, [0, 2, 3]], ['classic-beginner', [57, 24, 65.5], (p) => p[0] > 63.2, [3, 4, 5]]]) for (const turbo of [false, true]) for (const d of turns) {
    const s = make(id), a = d * Math.PI / 4, m = put(s, ...at); go(s, 6, { x: Math.cos(a), z: Math.sin(a), turbo }, () => s.t > 0.5 && m.p[1] < at[1] - 3 && (out(m.p) || m.falls)); assert.ok(out(m.p) || m.falls, `${id}: held in the pipe by ${d * 45} degrees${turbo ? ' and turbo' : ''}`); s.dispose();
  }
});

test('the orange pipe of Intermediate pays two thousand, once', () => { const s = make('classic-intermediate'); let e = 0; for (let k = 0; k < 2; k++) { put(s, 71.5, 30, 73.5); e += go(s, 5).filter((q) => q.type === 'award' && q.points === 2000).length; } assert.equal(e, 1); s.dispose(); });

test('riding the train round the bend throws nobody off the board', () => {
  for (const [car, dx] of [['flatA', 0], ['flatB', 0.8]]) { const s = new Sim(RAPIER, getCourse('express'), { timed: false }); s.t = 26.8; s.step([]); s.start(); const o = s.movers.find((q) => q.m.id === car + '0'), p = o.pose.p, m = put(s, p[0] + dx, p[1] + 1.2, p[2] + 0.4); m.check = 2; let top = 0, q = null; go(s, 45, undefined, () => { top = Math.max(top, Math.hypot(...m.v)); const r = o.pose.q; if (q) assert.ok(r.reduce((a, v, i) => a + v * q[i], 0) > 0, 'the wagon turns the long way round'); q = r.slice(); return m.falls > 0; }); assert.ok(top < 40, `${car}: ${top.toFixed(0)} units a second`); s.dispose(); }
});

test('whoever falls off the rails of Aerial comes back where they cross, however fast they came', () => {
  for (const v of [5, 6, 7, 8, 9]) { const s = make('classic-aerial'), m = put(s, 9.5, 17, 15.5); m.body.setLinvel({ x: v, y: 0, z: 0 }, true); go(s, 3, { x: 0.3, z: 0 }, () => m.p[0] > 17); const e = go(s, 12, { x: 0.2, z: 1 }, () => m.falls && m.mode === MODE.rolling), r = e.find((q) => q.type === 'respawn'); assert.ok(r, 'never fell'); assert.ok(Math.hypot(r.pos[0] - 13.5, r.pos[2] - 15.5) < 0.6, `speed ${v}: back at ` + r.pos); go(s, 3); assert.equal(m.falls, 1, 'and stays there'); s.dispose(); }
});

test('creatures wait a little longer for a marble that keeps coming back to one place', () => { const s = make('classic-ultimate'), m = s.marbles[0], w = []; for (let k = 0; k < 6; k++) { s.respawn(m); w.push(+(m.shield - s.t).toFixed(2)); } assert.deepEqual(w, [1.5, 2.5, 3.5, 4.5, 4.5, 4.5]); m.safe = { p: [40, 11, 29], t: 0 }; s.respawn(m); assert.equal(+(m.shield - s.t).toFixed(2), 1.5, 'elsewhere it starts anew'); s.dispose(); });

test('Watch mode comes home on Ultimate without a scratch, whenever it sets off', () => { for (const d of [0, 0.7]) { const s = new Sim(RAPIER, getCourse('classic-ultimate'), {}), p = new Pilot(s); s.t = -3.8; while (s.t < -1e-6) s.step([]); s.t = 0; s.start(); while (s.phase === 'run') s.step([s.t < d ? { x: 0, z: 0 } : p.update()]); assert.equal(s.phase, 'done'); assert.equal(s.marbles[0].falls, 0); s.dispose(); } });
