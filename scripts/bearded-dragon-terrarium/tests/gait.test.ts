import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {Glide, bearableShare, timeToLimit} from '../lib/Gait';
import {LizardBrain} from '../lib/LizardBrain';
import {LizardRig} from '../lib/LizardRig';
import {Nav} from '../lib/Nav';
import {Surface} from '../lib/Surface';
import {Audit, habitat, model} from './locomotion-fixture';

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

function seeded(seed: number, run: () => void) {
  const random = Math.random;
  Math.random = () => {seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296;};
  try {run();} finally {Math.random = random;}
}

test('a planted leg knows how long it can still carry the body', () => {
  // A shoulder 30 mm up and 20 mm behind its wrist, limb 40 to 50 mm: walks to +40 mm.
  assert.ok(Math.abs(timeToLimit(-.02, .03, 0, .1, 0, .05, .01) - .6) < 1e-9);
  // Stretched already it is spent going on, but may be relieved going back.
  assert.equal(timeToLimit(.045, .03, 0, .1, 0, .05, .01), 0);
  assert.ok(timeToLimit(.045, .03, 0, -.1, 0, .05, .01) > 0);
  // Folding ends a stance as well, and at rest nothing does.
  assert.ok(Math.abs(timeToLimit(-.05, .03, 0, .1, 0, .07, .035) - (.05 - Math.sqrt(.035 ** 2 - .03 ** 2)) / .1) < 1e-9);
  assert.equal(timeToLimit(.01, .03, 0, 0, 0, .05, .01), Infinity);
});

test('the body eases off once for a leg that must wait, and otherwise not at all', () => {
  assert.equal(bearableShare([{time: .5, wait: 0}, {time: .4, wait: .2}]), 1);
  let time = .1, wait = .175;
  const first = bearableShare([{time, wait}]);
  assert.ok(Math.abs(first - .5) < 1e-9);
  for (let i = 0; i < 9; i++) {time -= first / 60; wait -= 1 / 60; assert.ok(Math.abs(bearableShare([{time, wait}]) - first) < 1e-9);}
});

test('a glide reaches the wanted speed without a jolt', () => {
  const glide = new Glide(2);
  let before = 0, push = 0;
  for (let i = 0; i < 60; i++) {
    const [v] = glide.follow([.2, 0], 1.2, .05, 1 / 60), change = (v - before) * 60;
    assert.ok(change <= 1.2 + 1e-9 && Math.abs(change - push) <= 1.2 / .05 / 60 + 1e-9);
    assert.ok(v < .205); before = v; push = change;
  }
  assert.ok(Math.abs(before - .2) < .002);
  // A contact that held the body back leaves no push behind.
  glide.settle([.05, 0]);
  assert.deepEqual([glide.rate[0], glide.push[0]], [.05, 0]);
});

/** Level sand from pane to pane. */
function sand() {
  const surface = new Surface(new THREE.Mesh(), []), nav = new Nav(surface, []), rig = new LizardRig(model(), surface);
  (nav as any).cost.fill(1); (nav as any).region.fill(0); nav.mainRegion = 0;
  (nav as any).path = (x: number, z: number, tx: number, tz: number) => [[x, z], [tx, tz]];
  const brain = new LizardBrain(rig, nav, surface, {nearest: () => null} as any) as any;
  brain.boredom = 1e6; brain.chooseActivity = () => brain.setMode('idle', 'Watching');
  return {surface, rig, brain};
}

test('at every pace, straight or in a bend, the body glides evenly over the stepping feet', () => {
  for (const [speed, turn] of [[.05, 0], [.12, 0], [.12, .5], [.2, 0], [.3, 0], [.35, 0], [-.045, 0]]) {
    const {surface, rig} = sand(), I = rig.inputs, audit = new Audit(), name = `${speed} m/s, ${turn} rad/s`;
    Object.assign(I, {x: speed > 0 ? -.45 : .2, z: turn ? .2 : 0, heading: 0, clearance: .95, chestLift: .3}); rig.reset();
    for (let i = 0; i < 60; i++) rig.update(1 / 60);
    let x = I.x, z = I.z, vx = 0, vz = 0, w = 0, heading = I.heading, moved = -1, low = Infinity, high = -Infinity;
    const steps = Math.min(240, Math.floor(.75 / Math.abs(speed) * 60));
    for (let i = 0; i < steps; i++) {
      I.speed = speed; I.turnRate = turn; I.heading += turn / 60;
      I.x += Math.cos(I.heading) * speed / 60; I.z -= Math.sin(I.heading) * speed / 60;
      rig.update(1 / 60); audit.sample(rig, surface);
      const nx = (I.x - x) * 60, nz = (I.z - z) * 60, nw = wrap(I.heading - heading) * 60, v = Math.hypot(nx, nz);
      assert.ok(Math.hypot(nx - vx, nz - vz) < .025, `${name}: jumps by ${Math.hypot(nx - vx, nz - vz)} m/s at ${i / 60} s`);
      assert.ok(Math.abs(nw - w) < .3, `${name}: twists by ${nw - w} rad/s at ${i / 60} s`);
      if (moved < 0 && v > .02) moved = i / 60;
      if (i > 18) assert.ok(v > Math.abs(speed) / 2, `${name}: down to ${v} m/s at ${i / 60} s`);
      if (i > 90) {low = Math.min(low, (rig as any).bodyY); high = Math.max(high, (rig as any).bodyY);}
      x = I.x; z = I.z; vx = nx; vz = nz; w = nw; heading = I.heading;
    }
    assert.ok(moved >= 0 && moved < .3, `${name}: starts after ${moved} s`);
    if (steps > 120) assert.ok(high - low < .004, `${name}: heaves by ${high - low} m`);
    assert.ok(audit.maxSlide < 1e-5 && audit.maxLimbError < .00015, `${name}: feet planted, limbs their own length`);
  }
});

test('on open sand it walks off, pauses and goes on without once backing up', () => {
  for (const seed of [3, 8, 21]) seeded(seed, () => {
    const {rig, brain} = sand(), I = rig.inputs;
    for (const [from, to] of [[[-.4, -.1], [.35, .15]], [[.3, .2], [-.35, .1]], [[0, -.2], [.3, .1]]]) {
      Object.assign(I, {x: from[0], z: from[1], heading: seed, clearance: .35, chestLift: .9, speed: 0, turnRate: 0}); rig.reset();
      brain.speed = brain.turn = 0; for (let i = 0; i < 40; i++) brain.update(1 / 60);
      assert.ok(brain.goTo(to[0], to[1], 'idle'));
      let i = 0, back = 0, still = 0, pushed = 0;
      for (; i < 45 * 60 && brain.mode === 'travel'; i++) {
        brain.update(1 / 60);
        if (brain.speed < -.003) back++;
        pushed = Math.abs(brain.speed) > .02 ? pushed + 1 : 0;
        if (pushed > 18 && Math.abs(rig.motion.speed) < .003) still++;
      }
      assert.ok(Math.hypot(I.x - to[0], I.z - to[1]) < .05, `seed ${seed}: arrives`);
      assert.equal(back, 0, `seed ${seed}: backs up for ${back / 60} s`);
      assert.equal(still, 0, `seed ${seed}: stands for ${still / 60} s while it means to walk`);
    }
  });
});

test('backing out of the hide and turning beside its posts, a caught paw finds its place and the walk goes on', () => {
  for (const [x, z] of [[.40, .36], [.36, .30], [0, .355]]) for (const seed of [11, 5]) seeded(seed, () => {
    const a = habitat(), b = a.brain as any, r = a.rig as any, I = r.inputs, up = [0, 0, 0, 0];
    b.chooseActivity = () => b.setMode('idle', 'Watching'); b.boredom = 1e6;
    Object.assign(I, {x: .485, z: .036, heading: Math.PI / 2, clearance: .35, chestLift: .9}); r.reset();
    assert.ok(b.goTo(x, z, 'idle')); b.hurry = true;
    let out = false, again = 0, longest = 0;
    for (let i = 0; i < 45 * 60 && b.mode === 'travel'; i++) {
      b.update(1 / 60);
      out ||= I.z > .20;
      // Once on its way out it does not walk in again to sort out a foot.
      if (out && I.z < .30 && Math.abs(wrap(I.heading - Math.PI / 2)) < .4 && b.speed > .01) again += 1 / 60;
      r.legs.forEach((leg: any, k: number) => {up[k] = leg.swing ? up[k] + 1 / 60 : 0; longest = Math.max(longest, up[k]);});
    }
    assert.ok(Math.hypot(I.x - x, I.z - z) < .06, `reaches ${x},${z}`);
    assert.ok(again < .3, `to ${x},${z}: back in for ${again} s`);
    assert.ok(longest < 2, `to ${x},${z}: a paw in the air for ${longest} s`);
  });
});
