import assert from 'node:assert/strict';
import * as THREE from 'three';
import {Attention} from '../lib/Attention';
import {FRONT} from '../lib/Layout';
import {Audit, SkinAudit, habitat} from './locomotion-fixture';

export const DT = 1 / 60;
/** A warm dragon at rest, somebody outside the glass, and a step that watches paws, trunk and what is felt. */
export function visit(seed: number, {trust = .1, x = .02, z = .3, heading = 2.8, temp = .6} = {}) {
  const random = Math.random; let s = seed * 7919;
  Math.random = () => {s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296;};
  const a = habitat(), b = a.brain as any, I = a.rig.inputs, felt: string[] = [], audit = new Audit(), skin = new SkinAudit(a.lizard), hisses = {n: 0};
  Object.assign(I, {x, z, heading, clearance: .4, chestLift: .5}); a.rig.reset(); b.bodyTemp = b.envTemp = temp; b.boredom = 0; b.trust = trust; b.cameraPos.set(0, .45, 2);
  b.setMode('idle', 'Watching'); b.holdFor = 300;
  for (let i = 0; i < 60; i++) a.rig.update(DT);
  const guest = b.guest = new Attention(b); guest.onFeel = w => felt.push(w); b.onHiss = () => hisses.n++;
  let t = 0; const hand = new THREE.Vector3();
  const step = (p: THREE.Vector3 | null = null, moved = true) => {if (p) hand.copy(p); guest.sees(p && hand, moved); b.update(DT); audit.sample(a.rig, a.surface); if (t++ % 45 === 0) skin.sample(a.rig, a.surface, t);};
  const wait = (seconds: number, p: THREE.Vector3 | null = null) => {for (let i = 0; i < seconds * 60; i++) step(p, false);};
  /** Straight from one place to the other, at `speed`. */
  const glide = (from: THREE.Vector3, to: THREE.Vector3, speed: number, each?: () => void) => {const n = Math.ceil(from.distanceTo(to) / speed * 60), p = new THREE.Vector3(); for (let i = 1; i <= n; i++) {step(p.lerpVectors(from, to, i / n)); each?.();}};
  const knock = (n: number, every = .4) => {for (let i = 0; i < n; i++) {guest.knock(new THREE.Vector3(a.rig.snout.x, .16, FRONT + .01)); wait(every);}};
  const sound = () => {
    const r = audit.report(); assert.ok(r.slide < 1e-3, `paws slide ${r.slide}`); assert.ok(r.jump < .012, `trunk jumps ${r.jump}`); assert.ok(r.headJump < .025, `head jumps ${r.headJump}`);
    assert.ok(r.penetration < .004, `paws sink in ${r.penetration}`); assert.ok(skin.maxPenetration < .006, `skin in the ground ${JSON.stringify(skin.worst)}`);
  };
  return {...a, b, I, guest, felt, hisses, step, wait, glide, knock, sound, seconds: () => t / 60, done: () => {Math.random = random;}};
}
export const pane = (x: number, y = .2) => new THREE.Vector3(x, y, FRONT + .03);
/** The angle between an eye and what it is meant to look at (rad): the better of the two. */
export function aim(h: ReturnType<typeof visit>) {
  const at = h.rig.inputs.gaze; if (!at) return null;
  return Math.min(...h.lizard.eyes.map(e => {const c = new THREE.Vector3().setFromMatrixPosition(e.group.matrix); return new THREE.Vector3(0, 1, 0).applyEuler(e.look).transformDirection(e.group.matrix).angleTo(at.clone().sub(c));}));
}
