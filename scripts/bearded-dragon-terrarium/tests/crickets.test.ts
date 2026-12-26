import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {habitat} from './locomotion-fixture';
import {Cricket, SONG} from '../lib/Insects';
import {LEGS, MM, cricketGeometry, type CricketShape} from '../lib/CricketShape';
import {LOOSE_TOP} from '../lib/SandGround';
import {TANK} from '../lib/Case';
import {sand} from './places';

const material = new THREE.MeshBasicMaterial();
const shape = {male: cricketGeometry(true), female: cricketGeometry(false), material, shade: {geometry: new THREE.PlaneGeometry(), material},
  uniforms: {uTint: {value: new THREE.Color()}, uJaws: {value: 0}, uPixel: {value: 0}}} as CricketShape;
const world = habitat(), {surface} = world, nav = world.brain.nav;
/** Runs with dice that fall the same way each time. */
function seeded<T>(seed: number, run: () => T) {
  const original = Math.random; let s = seed >>> 0;
  Math.random = () => {s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296;};
  try {return run();} finally {Math.random = original;}
}
function cricket(at = sand(.05, .30), looks = true) {
  const c = new Cricket(new THREE.Vector3(at[0], surface.heightAt(at[0], at[1]), at[1]), looks ? shape : undefined) as any;
  c.airborne = false; return c;
}
const bone = (c: any, name: string) => {c.group.updateMatrixWorld(true); return new THREE.Vector3().setFromMatrixPosition(c.pose.bones.find((b: THREE.Bone) => b.name === name).matrixWorld);};

test('the sculpt is whole: finite, weighted to one, and the size of a house cricket', () => {
  for (const g of [shape.male, shape.female]) {
    for (const name of Object.keys(g.attributes)) assert.ok(Array.from(g.attributes[name].array as Float32Array).every(Number.isFinite), name);
    const w = g.attributes.skinWeight, n = g.attributes.normal;
    for (let i = 0; i < w.count; i++) {
      assert.ok(Math.abs(w.getX(i) + w.getY(i) + w.getZ(i) + w.getW(i) - 1) < 1e-5);
      assert.ok(Math.abs(Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) - 1) < 1e-3, `normal ${i}`);
    }
  }
  const trunk = Array.from({length: shape.male.attributes.position.count}, (_, i) => i).filter(i => shape.male.attributes.skinIndex.getX(i) < 5).map(i => shape.male.attributes.position.getX(i));
  const long = Math.max(...trunk) - Math.min(...trunk); assert.ok(long > .016 && long < .021, `${long}`);
});

test('its looks never change where it goes', () => {
  // (three.js throws dice for every object's name, so both start from the same throw once they exist.)
  const run = (looks: boolean) => {
    const c = cricket(undefined, looks), trail: number[] = []; Object.assign(c, {heading: 1, male: true, hopT: 6, walkT: .5, songT: 20});
    return seeded(5, () => {for (let i = 0; i < 60 * 60; i++) {c.update(1 / 60, surface, nav); trail.push(c.pos.x, c.pos.y, c.pos.z, c.heading);} return trail;});
  };
  const dressed = run(true), bare = run(false);
  assert.ok(Math.hypot(bare.at(-4)! - bare[0], bare.at(-2)! - bare[2]) > .01); assert.equal(dressed.findIndex((v, i) => v !== bare[i]), -1);
});

test('walking, feet stand still while the body passes over them, and limbs keep their lengths', () => {
  let slip = 0, stretch = 0, fewest = 6, walked = 0, off = 0;
  for (let seed = 1; seed <= 6; seed++) seeded(seed, () => {
    const c = cricket(); c.hopT = 1e9;
    const before: (THREE.Vector3 | null)[] = [];
    for (let i = 0; i < 60 * 20; i++) {
      const x = c.pos.x, z = c.pos.z; c.update(1 / 60, surface, nav); walked += Math.hypot(c.pos.x - x, c.pos.z - z);
      const legs = c.pose.legs; let standing = 0;
      legs.forEach((l: any, k: number) => {
        const side = l.side < 0 ? 'L' : 'R', scale = c.group.scale.x * MM, hip = bone(c, `femur${side}${l.index}`), knee = bone(c, `tibia${side}${l.index}`), ankle = bone(c, `tarsus${side}${l.index}`);
        stretch = Math.max(stretch, Math.abs(hip.distanceTo(knee) / scale - LEGS[l.index].femur), Math.abs(knee.distanceTo(ankle) / scale - LEGS[l.index].tibia));
        const cleaning = l.index === 0 && c.pose.groom.left > 0 && c.pose.groom.side === l.side, stands = l.swing === 1 && !cleaning;
        if (stands || cleaning) standing++;
        if (stands && before[k]) {slip = Math.max(slip, before[k]!.distanceTo(ankle)); off = Math.max(off, Math.abs(ankle.y - surface.heightAt(ankle.x, ankle.z) - LOOSE_TOP));}
        before[k] = stands ? ankle.clone() : null;
      });
      fewest = Math.min(fewest, standing);
    }
  });
  assert.ok(walked > .3, `walked ${walked}`); assert.ok(slip < .0004, `slip ${slip}`); assert.ok(stretch < .05, `stretch ${stretch} mm`);
  assert.ok(fewest >= 3, `${fewest} feet`); assert.ok(off < .0012, `off the ground by ${off}`);
});

test('it stays inside the glass and off the water, and never pops up on to a stone', () => {
  let leap = 0, hops = 0, dry = 0;
  for (let seed = 1; seed <= 14; seed++) seeded(seed * 77, () => {
    const p = nav.randomPoint(Math.random)!, c = cricket([p[0], p[1]] as any, false); let low = 0;
    for (let i = 0; i < 60 * 120; i++) {
      const y = c.pos.y, air = c.airborne; c.update(1 / 60, surface, nav); if (c.hopped) hops++;
      if (!air && !c.airborne) leap = Math.max(leap, Math.abs(c.pos.y - y));
      if (air && !c.airborne) low = Math.max(low, c.pos.y - y);
      assert.ok(Math.abs(c.pos.x) <= TANK.w / 2 - .0099 && Math.abs(c.pos.z) <= TANK.d / 2 - .0099);
      if (!c.airborne && !nav.isWet(c.pos.x, c.pos.z)) dry++;
    }
    assert.ok(low < .03, `popped up ${low}`);
  });
  assert.ok(leap < .0045, `${leap}`); assert.ok(hops > 90, `${hops} hops`); assert.ok(dry > 14 * 60 * 100);
});

test('it folds its legs before a hop, sooner when frightened, and flees what frightened it', () => seeded(3, () => {
  for (const scared of [false, true]) {
    const c = cricket(), from = c.pos.clone().add(new THREE.Vector3(-.05, 0, 0)); c.walkT = 1e9; c.hopT = scared ? 1e9 : 0;
    if (scared) c.startle(from);
    let wait = 0; while (!c.airborne) {c.update(1 / 60, surface, nav); wait++;}
    assert.ok(scared ? wait <= 4 : wait >= 6 && wait <= 9, `${wait}`);
    const at = c.pos.clone(); while (c.airborne) c.update(1 / 60, surface, nav);
    assert.ok(c.pos.distanceTo(at) > .02); if (scared) assert.ok(c.pos.distanceTo(from) > .06);
  }
}));

test('only a male at rest sings, a few strokes to a chirp, and a fright silences him', () => seeded(9, () => {
  let sang = 0;
  for (let k = 0; k < 24; k++) {
    const c = cricket(undefined, false); c.hopT = 1e9; const starts: number[] = [];
    for (let i = 0; i < 60 * 120; i++) {c.update(1 / 60, surface, nav); if (c.chirped) {assert.ok(c.male && !c.walking && c.speed === 0); starts.push(i / 60);}}
    if (!c.male) {assert.equal(starts.length, 0); continue;}
    sang++; assert.ok(starts.length > 5);
    const gaps = starts.slice(1).map((t, i) => t - starts[i]).filter(g => g < 2); for (const g of gaps) assert.ok(g > SONG.pulses * SONG.period && Math.abs(g - SONG.every) < .06, `${g}`);
  }
  assert.ok(sang > 5);
  const c = cricket(undefined, false); c.male = true; c.singing = true; c.startle(new THREE.Vector3()); assert.equal(c.singing, false);
}));

test('a male left to himself sings, though he hops now and then', () => seeded(11, () => {
  let sang = 0, males = 0;
  for (let k = 0; k < 24; k++) {
    const c = cricket(undefined, false); if (!c.male) continue;
    males++; let chirps = 0; for (let i = 0; i < 60 * 180; i++) {c.update(1 / 60, surface, nav); if (c.chirped) chirps++;}
    if (chirps > 5) sang++;
  }
  assert.ok(males > 5 && sang >= males * .8, `${sang} of ${males}`);
}));

test('it turns before it leaps, never from one step to the next, and leaps the way it faces', () => seeded(12, () => {
  let hops = 0;
  for (let k = 0; k < 30; k++) {
    const c = cricket(undefined, false);
    for (let i = 0; i < 60 * 40; i++) {
      const was = c.heading, air = c.airborne;
      if (i % 600 === 599) c.startle(new THREE.Vector3(c.pos.x + Math.cos(k), 0, c.pos.z + Math.sin(k)));
      c.update(1 / 60, surface, nav);
      const turned = Math.abs(Math.atan2(Math.sin(c.heading - was), Math.cos(c.heading - was)));
      if (!air) assert.ok(turned < .55, `${turned}`);
      if (c.hopped && !air) {hops++; const off = Math.atan2(-c.vel.z, c.vel.x) - c.heading; assert.ok(Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) < .01, `${off}`);}
    }
  }
  assert.ok(hops > 90, `${hops}`);
}));

test('feelers are cleaned above the sand, and what is thickened from afar has its outside out', () => seeded(13, () => {
  const c = cricket(); c.hopT = c.walkT = c.songT = 1e9; c.walking = false; c.pose.groom.next = 0;
  let cleaning = 0;
  for (let i = 0; i < 60 * 20; i++) {
    c.update(1 / 60, surface, nav); if (!(c.pose.groom.left > 0)) continue;
    cleaning++; c.group.updateMatrixWorld(true);
    for (const f of c.pose.feelers) for (const b of f.bones) {const p = new THREE.Vector3().setFromMatrixPosition(b.matrixWorld); assert.ok(p.y > surface.heightAt(p.x, p.z) - .001, `${(p.y - surface.heightAt(p.x, p.z)) * 1000}`);}
  }
  assert.ok(cleaning > 60);
  for (const g of [shape.male, shape.female]) {
    // Volume of the thin parts, whose vertices and triangles are their own; it is negative if a tube is inside out.
    const p = g.attributes.position, x = g.index!.array, parent = new Map<number, number>(), root = (a: number): number => {let r = a; while (parent.has(r)) r = parent.get(r)!; return r;};
    const tris: number[][] = [];
    for (let k = 0; k < x.length; k += 3) if ([0, 1, 2].some(q => g.attributes.aux.getY(x[k + q]) > 0)) {tris.push([x[k], x[k + 1], x[k + 2]]); for (const q of [1, 2]) {const a = root(x[k]), b = root(x[k + q]); if (a !== b) parent.set(b, a);}}
    const volume = new Map<number, number>(), v = (i: number) => new THREE.Vector3().fromBufferAttribute(p as THREE.BufferAttribute, i);
    for (const [a, b, d] of tris) {const o = v(root(a)), r = root(a); volume.set(r, (volume.get(r) ?? 0) + v(a).sub(o).dot(v(b).sub(o).cross(v(d).sub(o))));}
    assert.ok(volume.size >= 2); for (const n of volume.values()) assert.ok(n > 0, `${n}`);
  }
}));

test('held in the jaws it is drawn in bite by bite until nothing shows', () => seeded(4, () => {
  const c = cricket(); c.caught = true; let last = Infinity;
  for (const consumed of [0, .2, .4, .6, .85, 1]) {
    const out = (.006 + .004 * (1 - consumed)) * (1 - consumed * .7); // as the dragon holds it
    c.consumed = consumed; c.jaws = out; c.group.position.set(0, 0, 0); c.group.quaternion.identity();
    for (let i = 0; i < 10; i++) c.update(1 / 60, surface, nav);
    const brow = c.pose.body.x + 8.4 + out / MM; // mm of cricket outside the lips' middle
    assert.ok(brow < last, `${consumed}: ${brow}`); last = brow;
  }
  assert.ok(last < 0, `${last}`);
}));
