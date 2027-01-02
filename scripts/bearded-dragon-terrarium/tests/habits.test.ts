import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {Audit, SkinAudit, habitat} from './locomotion-fixture';
import {sand} from './places';
import type {Habit} from '../lib/Habits';
import {Roach} from '../lib/Roach';
import {Insects} from '../lib/Insects';

const ALL: Habit[] = ['yawn', 'sneeze', 'stretch', 'scratch', 'wipe'];
const seeded = (seed: number) => {const was = Math.random; let s = seed * 7919 >>> 0; Math.random = () => {s = Math.imul(s, 1664525) + 1013904223 >>> 0; return s / 4294967296;}; return () => {Math.random = was;};};
/** Lying on the ledge under the lamp, warm. */
function resting(seconds = 3) {
  const a = habitat(), b = a.brain as any; b.heat = 1; b.habits.on = false;
  for (let i = 0; i < seconds * 60; i++) b.update(1 / 60);
  assert.equal(b.mode, 'bask'); b.habits.on = true; b.habits.wait = 1e9; return {...a, b, r: a.rig as any};
}

test('each habit runs its course on the basking ledge without a foot sliding, and ends as it began', () => {
  const back = seeded(3);
  try {
    for (const what of ALL) {
      const {b, r, rig, lizard, surface} = resting(), audit = new Audit(), skin = new SkinAudit(lizard, true), says = b.status; let blows = 0, gusts = 0, wide = 0, shut = 1, aloft = 0, t = 0;
      b.habits.onSneeze = (at: THREE.Vector3, dir: THREE.Vector3) => {blows++; assert.ok(at.distanceTo(rig.snout) < .02 && Math.abs(dir.length() - 1) < 1e-6);};
      // What flies out leaves the nose where that is in this very step, forward and down.
      b.habits.onBlow = (at: THREE.Vector3, dir: THREE.Vector3, k: number) => {gusts++; assert.ok(at.distanceTo(rig.snout) < .01 && dir.dot(rig.headForward) > .7 && dir.y < rig.headForward.y && k > 0 && k <= 1);};
      assert.ok(b.habits.begin(what), what);
      for (; b.habits.doing && t < 20; t += 1 / 60) {
        b.update(1 / 60); audit.sample(rig, surface); skin.sample(rig, surface, t * 60); wide = Math.max(wide, rig.inputs.jaw); shut = Math.min(shut, rig.inputs.lid);
        if (r.dig) aloft += 1 / 60;
        assert.ok(b.mode === 'bask', what);
      }
      assert.ok(t > 1.8 && t < 10, `${what} took ${t}`);
      assert.ok(skin.maxPenetration < .003, `${what} ${JSON.stringify(skin.worst)}`);
      assert.equal(b.status, says); assert.ok(!rig.digging);
      assert.ok(audit.maxSlide < 1e-6 && audit.maxPenetration < 1e-6 && audit.maxLimbError < 1e-6, `${what} ${audit.maxSlide} ${audit.maxPenetration} ${audit.maxLimbError}`);
      assert.ok(audit.maxJump < .004 && audit.maxHeadJump < .02, `${what} ${audit.maxJump} ${audit.maxHeadJump}`);
      if (what === 'yawn') assert.ok(wide > 1.1 && shut < .1);
      if (what === 'sneeze') assert.ok(blows === 2 && gusts > 8 && gusts < 40 && shut < .2 && wide < .5); else assert.equal(gusts, 0);
      if (what !== 'yawn' && what !== 'sneeze') assert.ok(aloft > 1.2, `${what} ${aloft}`);
      for (let i = 0; i < 60; i++) b.update(1 / 60);
      assert.ok(rig.inputs.jaw < .05 && Math.abs(rig.inputs.lid - .85) < .15 && r.legs.every((l: any) => !l.swing), what);
    }
  } finally {back();}
});

test('lying low on open sand no toe of a working foot goes into the ground', () => {
  const back = seeded(5);
  try {
    const {lizard, brain, rig, surface} = habitat(), b = brain as any, [x, z] = sand(0, .3);
    for (const heading of [.4, 3.5]) for (const what of ['stretch', 'scratch', 'wipe'] as Habit[]) {
      Object.assign(rig.inputs, {x, z, heading, clearance: .95, chestLift: .15, headPitch: .05}); (rig as any).dig = null; rig.reset();
      b.setMode('idle', 'Watching'); b.holdFor = 1e9; b.habits.on = false; for (let i = 0; i < 40; i++) b.update(1 / 60);
      b.habits.on = true; assert.ok(b.habits.begin(what), what); const skin = new SkinAudit(lizard, true);
      for (let i = 0; b.habits.doing || i % 60; i++) {b.update(1 / 60); if (i % 2 === 0) skin.sample(rig, surface, i);}
      assert.ok(skin.maxPenetration < .002, `${what} ${JSON.stringify(skin.worst)}`);
    }
  } finally {back();}
});

test('left alone it does a little of everything, a minute or so apart, and never two at once', () => {
  const back = seeded(5);
  try {
    const {brain, rig} = habitat(), b = brain as any, did: Habit[] = []; b.heat = 1; b.habits.shuffle(5); let was: Habit | null = null, since = 0, longest = 0;
    for (let i = 0; i < 60 * 330; i++) {
      b.update(1 / 60); const d: Habit | null = b.habits.doing;
      if (d && d !== was) {assert.ok(was === null); did.push(d);}
      since = d ? since + 1 / 60 : 0; longest = Math.max(longest, since); was = d;
      if (d) assert.ok(b.mode === 'idle' || b.mode === 'bask' || !b.habits.busy);
    }
    assert.ok(did.length >= 4 && did.length <= 16, did.join()); assert.ok(new Set(did).size >= 3, did.join()); assert.ok(longest < 11, `${longest}`); assert.ok(rig);
  } finally {back();}
});

test('after digging it sneezes, and on waking it yawns', () => {
  const back = seeded(7);
  try {
    for (const [mode, expected] of [['dig', 'sneeze'], ['sleep', 'yawn']] as const) {
      let first = 0;
      for (let seed = 1; seed <= 4; seed++) {
        const {b} = resting(); b.habits.shuffle(seed); b.habits.wait = 60; const own = b.mode;
        b.mode = mode; b.habits.after(1 / 60); b.mode = own;
        for (let i = 0; i < 300 && !b.habits.doing; i++) b.update(1 / 60);
        if (b.habits.doing === expected) first++;
      }
      assert.ok(mode === 'sleep' ? first === 4 : first >= 1, `${mode} ${first}`);
    }
  } finally {back();}
});

test('it drops everything for prey, for a walk and for the night, and puts its foot down', () => {
  const back = seeded(9);
  try {
    for (const what of ['stretch', 'scratch', 'wipe', 'yawn'] as Habit[]) for (const why of ['away', 'night', 'food'] as const) {
      const {b, r, rig, nav, surface} = resting(), audit = new Audit(), insects = new Insects(surface, nav, null); b.insects = insects; assert.ok(b.habits.begin(what));
      for (let i = 0; i < 100; i++) b.update(1 / 60);
      assert.equal(b.habits.doing, what);
      if (why === 'night') b.night = true;
      else if (why === 'away') assert.ok(b.goTo(.1, .2, 'idle'));
      else {const p = rig.snout.clone().addScaledVector(rig.headForward.clone().setY(0).normalize(), .05); p.y = surface.heightAt(p.x, p.z) + .01; insects.add(new Roach(p, surface));}
      let wait = 0; for (; b.habits.doing && wait < 90; wait++) {insects.dragon = rig.snout; insects.update(1 / 60); b.update(1 / 60); audit.sample(rig, surface);}
      assert.ok(wait < (why === 'food' ? 80 : 3), `${what} ${why} ${wait}`); assert.notEqual(b.status, 'Yawning');
      for (let i = 0; i < 150; i++) {b.update(1 / 60); audit.sample(rig, surface);}
      assert.ok(!r.dig, `${what} ${why}`); assert.ok(audit.maxSlide < 1e-6 && audit.maxLimbError < 1e-6 && audit.maxJump < .008, `${what} ${why} ${audit.maxSlide} ${audit.maxLimbError} ${audit.maxJump}`);
    }
  } finally {back();}
});

test('what it does next does not depend on its habits being thrown for', () => {
  const back = seeded(11);
  try {
    const {b} = resting(); let thrown = 0; const own = Math.random; Math.random = () => {thrown++; return own();};
    const before = thrown; b.habits.shuffle(4); for (const what of ALL) {b.habits.begin(what); b.habits.end();}
    assert.equal(thrown, before);
  } finally {back();}
});
