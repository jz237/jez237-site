import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {habitat} from './locomotion-fixture';
import {at, dish, sand, type Place} from './places';
import {Insects} from '../lib/Insects';
import type {PreyKind} from '../lib/Prey';
import {Ball, Blueberry, ballLook, berryLook} from '../lib/Round';
import {Hornworm, hornwormLook} from '../lib/Hornworm';
import {Roach, roachLook} from '../lib/Roach';
import {Crannies} from '../lib/Crannies';
import {Outline} from '../lib/Rolling';
import {TANK} from '../lib/Case';

/** A sheet of paper that nothing is drawn on: these tests run without pictures. */
const paper = {getContext: () => new Proxy({}, {get: () => () => ({addColorStop() {}}), set: () => true})};
const DT = 1 / 60, original = Math.random;
function seeded<T>(seed: number, run: () => T) {
  let s = seed >>> 0; Math.random = () => {s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296;};
  try {return run();} finally {Math.random = original;}
}
type Kind = Exclude<PreyKind, 'cricket'>;
/** The case, stepped in the order in which the app does it. */
function world(place?: Place, heading = 0) {
  const a = habitat(), insects = new Insects(a.surface, a.nav, null), b = a.brain as any, I = a.rig.inputs; b.insects = insects;
  if (place) {Object.assign(I, {...at(place), heading, clearance: .95, chestLift: .15, headPitch: .05}); a.rig.reset(); b.setMode('idle', 'Watching');}
  for (let i = 0; i < 30; i++) a.rig.update(DT);
  const outline = new Outline(a.rig);
  const drop = (kind: Kind, [x, z]: Place, high = .25) => {
    const p = new THREE.Vector3(x, a.surface.heightAt(x, z) + high, z);
    return insects.add(kind === 'ball' ? new Ball(p) : kind === 'blueberry' ? new Blueberry(p) : kind === 'roach' ? new Roach(p, a.surface) : new Hornworm(p)) as any;
  };
  const beside = (off = .09): Place => a.nav.nearestWalkable(a.rig.snout.x + off * Math.cos(I.heading), a.rig.snout.z + .065 - off * Math.sin(I.heading), a.nav.mainRegion)!;
  const step = () => {
    insects.dragon = a.rig.snout; insects.update(DT); b.update(DT); outline.follow(DT);
    for (const c of insects.others) {if (c instanceof Ball || c instanceof Blueberry) c.roll(DT, a.surface, outline.parts, a.rig.snout); if (c instanceof Hornworm) c.after(DT, a.surface);}
  };
  return {...a, b, I, insects, outline, drop, beside, step};
}
test('each kind is modelled whole: finite, weighted to one, the size of the real one', () => {
  (globalThis as any).document = {createElement: () => paper};
  try {
    for (const [look, long, wide] of [[hornwormLook(), .050, .014], [roachLook(), .055, .02], [berryLook(), .0155, .0155], [ballLook(), .047, .047]] as const) {
      const g = look.geometry; for (const name of Object.keys(g.attributes)) assert.ok(Array.from(g.attributes[name].array as Float32Array).every(Number.isFinite), name);
      const w = g.attributes.skinWeight; if (w) for (let i = 0; i < w.count; i++) assert.ok(Math.abs(w.getX(i) + w.getY(i) + w.getZ(i) + w.getW(i) - 1) < 1e-5);
      g.computeBoundingBox(); const size = g.boundingBox!.getSize(new THREE.Vector3()); assert.ok(size.x < long * 1.3 && size.x > long * .55 && size.z < wide * 1.6, `${size.toArray()}`);
    }
    // Dressed, they come and go without a trace in the shared parts.
    const w = world(sand(.4, .3)), worm = new Hornworm(new THREE.Vector3(0, .4, .3), hornwormLook()), roach = new Roach(new THREE.Vector3(.1, .4, .3), w.surface, roachLook());
    for (const c of [worm, roach]) {w.insects.add(c); assert.ok([...c.moves()].length > 5);} for (let i = 0; i < 300; i++) w.step();
    for (const c of [worm, roach]) c.group.traverse(o => assert.ok(o.position.toArray().concat(o.quaternion.toArray(), o.scale.toArray()).every(Number.isFinite), o.name));
  } finally {delete (globalThis as any).document;}
});

test('a hornworm crawls in a wave, stays where the dragon can come, and digs itself in at last', () => {
  const w = world(dish(.1, 0));
  for (const seed of [1, 2, 3, 4]) seeded(seed, () => {
    const p = w.nav.randomPoint(Math.random)!, c = new Hornworm(new THREE.Vector3(p[0], w.surface.heightAt(p[0], p[1]) + .1, p[1])) as any; let slid = 0, far = 0, long = 0, short = 1, out = 0, i = 0;
    const was = c.rings.map(() => new THREE.Vector3()), start = new THREE.Vector3();
    for (; i < 60 * 700 && !c.eaten; i++) {
      c.rings.forEach((r: THREE.Vector3, k: number) => was[k].copy(r)); c.update(DT, w.surface, w.nav, null);
      if (c.airborne || c.curl || c.low) {start.copy(c.pos); continue;}
      far = Math.max(far, c.pos.distanceTo(start)); if (!w.nav.reachable(c.trail[0].x, c.trail[0].z) && w.nav.reachable(start.x, start.z)) out++;
      const l = c.rings.reduce((s: number, r: THREE.Vector3, k: number) => k ? s + r.distanceTo(c.rings[k - 1]) : 0, 0); long = Math.max(long, l); short = Math.min(short, l);
      // Rings that stand do not move; those that rear up are off the ground anyway.
      if (c.rear < .001 && c.crawling) for (let k = 5; k < 13; k++) if (c.lift[k] === 0) slid = Math.max(slid, Math.hypot(c.rings[k].x - was[k].x, c.rings[k].z - was[k].z));
      assert.ok(Math.abs(c.pos.x) < TANK.w / 2 && Math.abs(c.pos.z) < TANK.d / 2);
    }
    assert.ok(c.eaten && !c.caught, `seed ${seed} still there`); assert.ok(far > .1, `went ${far}`); assert.ok(out < 30, `${out} steps out of reach`); assert.ok(slid < .0012, `a standing ring slid ${slid}`);
    assert.ok(long < .056 && short > .028, `length ${short}..${long}`); assert.ok(i > 60 * 380);
  });
});

test('a roach runs for cover, is out of sight there, comes out again, and never runs through anything', () => {
  const w = world(dish(.1, 0)); let hid = 0, came = 0;
  for (const seed of [1, 2, 3, 4, 5]) seeded(seed, () => {
    const p = w.nav.randomPoint(Math.random)!, c = new Roach(new THREE.Vector3(p[0], w.surface.heightAt(p[0], p[1]) + .1, p[1]), w.surface) as any, was = c.pos.clone(), map = Crannies.of(w.surface); let i = 0, hidden = false;
    for (; i < 60 * 900 && !c.eaten; i++) {
      was.copy(c.pos); const air = c.airborne; c.update(DT, w.surface, w.nav, null);
      if (!air && !c.airborne) assert.ok(Math.hypot(c.pos.x - was.x, c.pos.z - was.z) < .36 / 60 + 1e-6 && Math.abs(c.pos.y - was.y) < .009, `seed ${seed} ${i}: ${was.toArray()} ${c.pos.toArray()}`);
      if (map.ready && !c.airborne && Math.abs(c.pos.y - w.surface.groundAt(c.pos.x, c.pos.z)) < .001 && map.passable(was.x, was.z)) assert.ok(map.passable(c.pos.x, c.pos.z), `seed ${seed}: in stone at ${c.pos.toArray()}`);
      if (c.hidden && !hidden) {hid++; assert.ok(map.covered(c.pos.x, c.pos.z));} if (!c.hidden && hidden) came++; hidden = c.hidden;
      assert.ok(Math.abs(c.pos.x) < TANK.w / 2 - .01 && Math.abs(c.pos.z) < TANK.d / 2 - .01);
    }
    assert.ok(c.eaten && !c.caught, `seed ${seed}: still there after ${i / 60} s, ${c.doing}`);
  });
  assert.ok(hid >= 8 && came >= 5, `hid ${hid}, came out ${came}`);
});

test('what is round rolls without slipping, stays between glass, stones and sand, and comes to rest', () => {
  const w = world(dish(.1, 0)), n = new THREE.Vector3();
  for (const kind of ['ball', 'blueberry'] as const) for (let seed = 1; seed <= 12; seed++) seeded(seed * 31, () => {
    const p = w.nav.randomPoint(Math.random)!, c = w.drop(kind, p), {body} = c; w.insects.others.length = 0; let rest = 0, slip = 0, rolled = 0;
    for (let flick = 0; flick < 4; flick++) {
      const a = Math.random() * 7; if (flick) {body.still = 0; body.vel.set(Math.cos(a) * 1.5, .3, Math.sin(a) * 1.5);}
      for (let i = 0; i < 60 * 9; i++) {
        const before = body.at.clone(); body.step(DT, w.surface, w.outline.parts); const {at: q, r} = body;
        assert.ok(Math.abs(q.x) < TANK.w / 2 - r * .8 && Math.abs(q.z) < TANK.d / 2 - r * .8, `${kind} ${seed}: outside at ${q.toArray()}`); assert.ok(q.y > w.surface.groundAt(q.x, q.z) + r * .75, `${kind} ${seed}: beneath the sand`);
        const out = q.clone(); w.surface.tailContacts.projectPoint(q.clone(), out, r * .5, n); assert.ok(out.distanceTo(q) < r * .4, `${kind} ${seed}: ${out.distanceTo(q)} deep at ${q.toArray()}`);
        rolled += q.distanceTo(before);
        if (body.grounded && body.onSand && body.speed > .1 && i > 60) slip = Math.max(slip, Math.abs(body.spin.length() * r - body.speed) / body.speed);
      }
      if (body.still > 0) rest++;
    }
    assert.ok(rest >= 3, `${kind} ${seed}: came to rest ${rest} of 4 times`); assert.ok(rolled > .3); assert.ok(slip < .6, `${kind} ${seed}: slipped ${slip}`);
  });
});
