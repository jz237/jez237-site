import * as THREE from 'three';
import {Audit, SkinAudit, habitat} from './locomotion-fixture';
import {HandVisit} from '../lib/HandVisit';
import {Stage} from '../lib/Stage';
import {Trust} from '../lib/Trust';
import type {Place} from './places';

/** The visitor's hands in the real case, without pictures: `run` lets time pass and keeps an eye on paws, skin and leaps. */
export function visit(seed: number, level: number, from: Place, heading = 0) {
  Math.random = () => {seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296;};
  for (let i = 0; i < 9; i++) Math.random();
  const h = habitat(), b = h.brain as any, I = h.rig.inputs, said: string[] = []; let now = 0;
  [I.x, I.z] = from; I.heading = heading; h.rig.reset(); b.setMode('idle', 'Watching'); b.heat = 1; b.bodyTemp = b.trust = .6;
  const trust = Object.assign(new Trust(null, () => now * 1000), {level}), host = {...h, trust, said, insects: {crickets: [], scatter() {}}, raised: new THREE.Vector3(), stage: null! as Stage, say: (t: string) => {said.push(t);}};
  host.stage = new Stage(host);
  const hands = new HandVisit(host), audit = new Audit(), skin = new SkinAudit(h.lizard, true); hands.prepare();
  let still = new THREE.Vector3(), lastLift = 0;
  const seen = {phases: [] as string[], lift: 0, jerk: 0, nearest: Infinity, movedAloft: 0};
  const run = (seconds: number, until: () => boolean = () => false) => {
    const end = now + seconds;
    for (let i = 0; now < end; i++) {
      now += 1 / 60; b.cameraPos.set(.1, .35, 1.3); b.envTemp = .6;
      host.stage.before(1 / 60); hands.before(1 / 60); b.update(1 / 60); audit.sample(h.rig, h.surface); if (i % 10 === 0) skin.sample(h.rig, h.surface, i);
      const p = hands.manners.phase, up = host.raised.y; if (p && seen.phases.at(-1) !== p) seen.phases.push(p);
      // Lifted it lies still in the simulation: whatever it did there would be seen in the air.
      if (up > .004 && lastLift > .004) seen.movedAloft = Math.max(seen.movedAloft, Math.hypot(I.x - still.x, I.z - still.z)); else still.set(I.x, 0, I.z);
      seen.jerk = Math.max(seen.jerk, Math.abs(up - lastLift)); lastLift = up; seen.lift = Math.max(seen.lift, up);
      if (hands.here) seen.nearest = Math.min(seen.nearest, Math.hypot(h.rig.snout.x - hands.place.x, h.rig.snout.z - hands.place.z + .06));
      if (until()) return true;
    }
    return false;
  };
  const sound = () => {
    const q = audit.report(), bad: string[] = [], check = (name: string, x: number, most: number) => {if (!(x <= most)) bad.push(`${name} ${x}`);};
    check('a planted paw slides', q.slide, .001); check('a sole leaves its place', q.anchor, .001); check('the body leaps', q.jump, .012); check('the head leaps', q.headJump, .018);
    check('a sole sinks in', q.penetration, .002); check('a sole floats', q.float, .004); check('skin in something solid', skin.maxPenetration, .006); check('a limb comes apart', q.limbError, .002); check('the hands jerk', seen.jerk, .003);
    return bad;
  };
  return {...host, hands, seen, run, sound, b, I};
}
