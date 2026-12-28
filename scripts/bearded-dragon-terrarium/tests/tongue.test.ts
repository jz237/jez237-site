import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {habitat, model} from './locomotion-fixture';
import {Cricket, Insects} from '../lib/Insects';
import {LIZARD_SCALE} from '../lib/LizardModel';
import {WATER_LEVEL, poolDistance} from '../lib/Ground';
import {PoseInterpolation} from '../lib/PoseInterpolation';

const ROUND = 28;
/** The rows of the tongue from root to tip, in the scene: middle, half its width, and the lowest point. */
function rows(mesh: THREE.Mesh) {
  const at = mesh.geometry.attributes.position as THREE.BufferAttribute, out: {middle: THREE.Vector3; half: number; low: number}[] = [];
  for (let i = 0; i < at.count; i += ROUND) {
    const ring = Array.from({length: ROUND}, (_, k) => new THREE.Vector3().fromBufferAttribute(at, i + k).applyMatrix4(mesh.matrix));
    out.push({middle: ring.reduce((a, b) => a.add(b), new THREE.Vector3()).divideScalar(ROUND), half: ring[0].distanceTo(ring[ROUND / 2]) / 2, low: Math.min(...ring.map(p => p.y))});
  }
  return out;
}
function posed(set: Partial<{out: number; reach: number; gape: number; target: THREE.Vector3}>) {
  const m = model(); m.gape = set.gape ?? 0; m.tongueOut = set.out ?? 0; m.tongueReach = set.reach ?? 0; m.tongueTarget = set.target ?? null;
  const jaw = m.bones[m.bone('jaw')].matrix; jaw.multiply(new THREE.Matrix4().makeRotationZ(-m.gape * .55)); m.syncAttachments(); return m;
}

test('the tongue is one broad piece from the back of the mouth to its tip', () => {
  for (const set of [{gape: .5}, {gape: .2, out: .3}, {gape: .2, out: .6}, {gape: .85, out: .7}, {gape: .24, out: 1}, {gape: .42, reach: .1}, {gape: .42, reach: .35}, {gape: .42, reach: .6}, {gape: .42, reach: .6, target: new THREE.Vector3(.215, .02, .015)}]) {
    const m = posed(set), line = rows(m.tongue), name = JSON.stringify(set), cm = LIZARD_SCALE; assert.ok(m.tongue.visible, name);
    assert.ok((m.tongue.geometry.attributes.position.array as Float32Array).every(Number.isFinite), name);
    assert.ok(Math.abs(line[0].middle.x - 10.2 * cm) < .12 * cm, `${name}: rooted at ${line[0].middle.x / cm}`);
    for (let i = 1; i < line.length; i++) assert.ok(line[i].middle.distanceTo(line[i - 1].middle) < .2 * cm, `${name}: a gap at row ${i}`);
    // About half as wide as the mouth at the lips, not a finger.
    for (const r of line.slice(0, 28)) assert.ok(r.half > .26 * cm && r.half < .5 * cm, `${name}: ${r.half / cm} wide`);
    const far = m.tongueShown.clone().applyMatrix4(m.bones[m.bone('jaw')].matrix.clone().invert()).x;
    if (!('out' in set) && !('reach' in set)) assert.ok(far < 2.2, 'it lies within the mouth'); else if ((set.out ?? 0) >= .6 || (set as any).reach >= .6) assert.ok(far > 2.75, `${name}: only ${far}`);
  }
  assert.equal(posed({}).tongue.visible, false, 'a shut mouth shows none');
});

test('it comes out between the jaws, whatever it goes for, and never through the snout', () => {
  for (const gape of [.3, .42, .6]) for (const reach of [.15, .35, .6]) for (const up of [-.03, 0, .02, .05]) for (const aside of [0, .02]) {
    const m = posed({gape, reach, target: new THREE.Vector3(.21, .038 + up, aside)}), at = m.tongue.geometry.attributes.position as THREE.BufferAttribute; m.tongueAim.set(-.004, up / 4, 0); m.syncAttachments();
    for (let i = 0; i < at.count; i++) {const x = at.getX(i), y = at.getY(i); if (x > 11.5 && x < 12.6) assert.ok(y < 2.47 + Math.tan(gape * .55) * (x - 10) + .09, `gape ${gape} reach ${reach} up ${up}: ${y} at ${x}`);}
  }
});

test('it lies on the ground before the mouth and does not enter it', () => {
  const m = posed({gape: .24, out: .85}), free = Math.min(...rows(m.tongue).map(r => r.low)); m.tongueFloor = free + .006; m.syncAttachments();
  assert.ok(Math.min(...rows(m.tongue).slice(20).map(r => r.low)) > m.tongueFloor - .0006);
});

test('for a lick the jaws part in the shown pose, and the solved pose stays what it was', () => {
  const m = posed({gape: .05, out: .7}), jaw = m.bones[m.bone('jaw')], solved = jaw.matrix.clone(), pose = new PoseInterpolation(m.bones, m.channels()); pose.capture(); pose.capture();
  let shown = 0; const turned = new THREE.Matrix4();
  pose.render(1, () => {shown = m.gape; turned.copy(jaw.matrix);}, is => {if (is) m.partForTongue(); m.syncAttachments();});
  assert.ok(shown > .2 && !turned.equals(solved)); assert.equal(m.gape, .05); assert.ok(jaw.matrix.equals(solved));
  // The chin on the ground: no room to open.
  m.tongueFloor = new THREE.Vector3(2.3, -.45, 0).applyMatrix4(solved).y; m.partForTongue(); assert.ok(m.gape < .06 && jaw.matrix.equals(solved));
});

test('it comes down on the back of a cricket, and brings it in by the back', {timeout: 200000}, () => {
  const original = Math.random, dt = 1 / 60; let caught = 0;
  try {
    for (let seed = 1; seed <= 8; seed++) {
      let s = seed * 7919 >>> 0; Math.random = () => {s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296;};
      const a = habitat(), insects = new Insects(a.surface, a.nav, null), b = a.brain as any, m = a.lizard; b.insects = insects; b.heat = 1;
      const [x, z] = a.nav.nearestWalkable(a.rig.snout.x + .15, .25, a.nav.mainRegion)!, c = new Cricket(new THREE.Vector3(x, .1, z)); insects.crickets.push(c);
      const was = new THREE.Vector3(); let held = 0;
      for (let i = 0; i < 60 * 40 && !(c.caught && !b.onTongue); i++) {
        b.needs.prey = 1; was.copy(c.group.position); insects.dragon = a.rig.snout; insects.update(dt); b.update(dt); if (!b.onTongue) continue;
        const gap = m.tongueShown.distanceTo(c.group.position); held++;
        assert.ok(c.group.position.distanceTo(was) < .016, `${seed}: it leapt ${c.group.position.distanceTo(was)}`);
        if (b.phaseT > .27) assert.ok(Math.abs(gap - .0065) < .0004, `${seed}: ${gap} from the tongue that carries it`);
        else assert.ok(gap < .02, `${seed}: held ${gap} away`);
      }
      if (held > 5) caught++;
    }
  } finally {Math.random = original;}
  assert.ok(caught >= 5, `${caught} of 8 were taken with the tongue`);
});

test('it drinks with its head bowed over the bowl, the tongue in the water', {timeout: 120000}, () => {
  const original = Math.random, dt = 1 / 60;
  try {
    let s = 7919; Math.random = () => {s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296;};
    const {lizard, rig, brain} = habitat(), b = brain as any, [x, z, heading] = b.drinkSpot(); Object.assign(rig.inputs, {x, z, heading, clearance: .95, chestLift: .15, headPitch: .05}); rig.reset();
    b.after = 'drink'; b.faceHeading = heading; b.setMode('drink', 'Drinking'); let wet = 0, laps = 0, best = Infinity, was = 0;
    for (let i = 0; i < 60 * 11 && b.act === 'drink'; i++) {
      b.needs.thirst = 1; b.update(dt); const out = rig.inputs.tongue; if (b.modeT < 2.5) continue;
      if (out > .3) best = Math.min(best, lizard.tongueShown.y);
      if (was > .3 && out <= .3) {laps++; if (best < WATER_LEVEL + .001) wet++; best = Infinity;} was = out;
    }
    assert.ok(laps >= 8 && wet >= laps * .8, `${wet} of ${laps} laps reached the water`); assert.ok(poolDistance(lizard.tongueShown.x, lizard.tongueShown.z) < -.2, 'over the bowl');
  } finally {Math.random = original;}
});

test('it goes round the lips to either side and up over the nose, in one piece and outside the mouth', () => {
  const cm = LIZARD_SCALE, tipOf = (m: ReturnType<typeof model>) => m.tongueShown.clone().applyMatrix4(m.bones[m.bone('head')].matrix.clone().invert());
  for (const side of [-1, -.6, -.2, 0, .2, .6, 1]) for (const curl of [0, .5, 1]) {
    const m = model(); m.gape = .13; m.bones[m.bone('jaw')].matrix.multiply(new THREE.Matrix4().makeRotationZ(-m.gape * .55)); m.tongueOut = .85; m.tongueSide = side; m.tongueCurl = curl; m.syncAttachments();
    const line = rows(m.tongue), name = `${side} ${curl}`; for (let i = 1; i < line.length; i++) assert.ok(line[i].middle.distanceTo(line[i - 1].middle) < .24 * cm, `${name}: a gap at row ${i}`);
    assert.ok((m.tongue.geometry.attributes.position.array as Float32Array).every(Number.isFinite), name);
    const tip = tipOf(m); if (side) assert.equal(Math.sign(tip.z), Math.sign(side) * Math.sign(tip.z * side), name); if (Math.abs(side) === 1) assert.ok(Math.abs(tip.z) > .5, `${name}: only ${tip.z} aside`);
  }
  const at = (curl: number) => {const m = posed({gape: .13, out: .85}); m.tongueCurl = curl; m.syncAttachments(); return tipOf(m).y;}; assert.ok(at(1) > at(0) + .15, 'curled it reaches higher');
});

test('after a drink it licks its lips to both sides, and then the tongue is still', {timeout: 120000}, () => {
  const {brain, rig} = habitat(), b = brain as any, I = rig.inputs; b.heat = 1; b.needs.prey = 0; b.preyT = 1e9; b.setMode('idle', ''); b.boredom = 0; for (let i = 0; i < 90; i++) b.update(1 / 60);
  b.wipeT = 0; let left = 0, right = 0, up = 0; for (let i = 0; i < 160 && b.mode === 'idle'; i++) {b.update(1 / 60); if (I.tongue > .3) {left = Math.min(left, I.tongueSide); right = Math.max(right, I.tongueSide); up = Math.max(up, I.tongueCurl);}}
  assert.ok(left < -.6 && right > .6 && up > .7, `${left} ${right} ${up}`); for (let i = 0; i < 90; i++) b.update(1 / 60); assert.ok(I.tongue < .02 && I.tongueSide === 0 && I.tongueCurl === 0);
});
