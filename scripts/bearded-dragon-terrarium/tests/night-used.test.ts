import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {stage} from './stage-fixture';
import {arranged} from './arranged-fixture';
import {Arrange} from '../lib/Arrange';
import {LAYOUT} from '../lib/Layout';
import {copyOf} from '../lib/Places';

const LEDGE = [-.76, -.27, 0] as const;

test('a day that begins before it has got to bed: it turns round to the warm ledge and does not lie down first', async () => {
  for (const [seed, after] of [[3, 1], [4, 6], [5, 12], [6, 18]] as const) {
    const s = stage(seed, LEDGE), {b} = s, what = `seed ${seed}, after ${after} s`; await s.run(1);
    b.night = true; b.heat = 0; b.restInHide(); await s.run(after); assert.ok(b.mode === 'travel' && b.after === 'sleep', `${what}: on its way to bed`);
    b.night = false; b.heat = 1; b.turnBack(); let lay = false; assert.equal(b.status, 'Returning to the basking ledge', what);
    assert.ok(await s.run(60, () => {lay ||= b.mode === 'sleep'; return b.mode === 'bask';}), `${what}: it gets there, and is ${b.status}`); assert.ok(!lay, what); s.sound(what);
  }
});

test('whatever else it is about, the morning does not disturb it', async () => {
  const s = stage(7, LEDGE), {b} = s; await s.run(1); const {status, mode} = b; b.turnBack(); assert.deepEqual([b.status, b.mode], [status, mode]);
  b.setMode('sleep', 'Asleep'); b.turnBack(); assert.equal(b.mode, 'sleep');
});

test('furniture takes its lamp along by day, level as it was; by night the moon stays where it is', async () => {
  const {scene, dish} = await arranged(null), night = {moonlit: false}, a = Object.create(Arrange.prototype) as any;
  Object.assign(a, {app: {habitat: scene, dish, night, compile: async () => {}}, still: {matches: false}, home: new Map(), pieces: {}, plants: [], fresh: [], plan: copyOf(LAYOUT), held: null, chosen: null, keys: false, build() {},
    shown: Object.fromEntries(Object.entries(LAYOUT).map(([p, at]) => [p, {...at, up: 0}]))});
  a.gather(); scene.group.updateMatrixWorld(true);
  const at = () => [scene.warm, scene.daylight, scene.warm.target].flatMap(o => o.getWorldPosition(new THREE.Vector3()).toArray()), was = at(), near = (is: number[], to: number[], why: string) => is.forEach((v, i) => assert.ok(Math.abs(v - to[i]) < 1e-6, `${why}: ${is} for ${to}`));
  a.chosen = 'ledge'; a.held = {}; a.place(false, 1); a.place(false, 1); assert.ok(a.shown.ledge.up > .02, 'it is lifted'); near(at(), was, 'lifted');
  a.held = null; a.plan.ledge = {x: LAYOUT.ledge.x + .2, z: LAYOUT.ledge.z}; for (let i = 0; i < 9; i++) a.place(false, 1);
  near(at(), was.map((v, i) => i === 0 || i === 6 ? v + .2 : v), 'moved by day');
  night.moonlit = true; a.place(false, 1); near(at(), was, 'by night');
});
