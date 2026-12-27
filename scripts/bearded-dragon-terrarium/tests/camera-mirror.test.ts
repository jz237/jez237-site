import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {habitat} from './locomotion-fixture';
import {sand} from './places';
import {Director} from '../lib/Director';
import {Sightlines} from '../lib/Sightlines';
import {MirrorStand} from '../lib/MirrorStand';
import {View} from '../lib/View';
import {mulberry32} from '../lib/Textures';

/** Its head, neck and trunk as rods. */
const trunk = (a: any) => {const s = a.rig.spinePoints(); return [{a: a.rig.snout, b: s[0], r: .013}, {a: s[0], b: s[1], r: .018}, {a: s[1], b: s[2], r: .019}, {a: s[2], b: s[3], r: .022}];};

/** What the film shows of a dragon before the mirror, from its first drawing itself up (or crouching) on. */
export function meeting(seed: number, answer: 'threat' | 'yield', aspect: number) {
  const was = Math.random; Math.random = mulberry32(seed);
  try {
    const a = habitat(), b = a.brain as any, I = a.rig.inputs, stand = new MirrorStand(a.brain), home = new View(new THREE.PerspectiveCamera(33, 1.6, .004, 30), new THREE.Vector3()); home.begin(0); home.fit(1280, 800);
    const [x, z] = sand(-.2 + .4 * Math.random(), .29); b.trust = .3; b.bodyTemp = b.envTemp = .6; b.needs.prey = 0; b.setMode('idle', ''); b.holdFor = 60; Object.assign(I, {x, z, heading: 6 * Math.random(), clearance: .95, chestLift: .15}); a.rig.reset();
    const at = stand.bring(null, {x: 0, z: 2.6})!, sight = new Sightlines(a.surface), body = a.rig;
    const d = new Director({surface: a.surface, sight, rig: body as any, act: () => b.act, prey: () => null, way: () => b.path.slice(b.pathI), crickets: () => [], home: (p, t) => home.home(p, t), glass: () => b.act === 'display' ? {x: at.x, z: at.z, yaw: at.yaw, waves: answer === 'yield'} : null}, seed);
    const cam = new THREE.PerspectiveCamera(), p = new THREE.Vector3(), shots: string[] = []; const hand = new THREE.Vector3(), high: number[][] = []; let up = 0, shown = 0, on = 0, good = 0, image = 0, first = '', began = false;
    for (let t = 0; t < 90 * 60; t++) {
      if (b.rival) b.rival.answer = answer;
      b.update(1 / 60); stand.step(); const r = b.rival; if (!r) break;
      const shows = ['place', 'bob', 'hold', 'cower'].includes(r.phase);
      if (!began && shows) {began = true; d.start();}
      if (!began) continue;
      if (r.phase === 'off' || r.phase === 'done') break;
      if (d.step(1 / 60, aspect)) {shots.push(d.shot!.kind.name); first ||= shots[0];}
      if (!shows) continue;
      cam.position.copy(d.shown.position); cam.quaternion.copy(d.shown.quaternion); cam.fov = d.shown.fov; cam.aspect = aspect; cam.near = .004; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      const seen = (q: THREE.Vector3, edge = 1) => {p.copy(q).project(cam); return p.z < 1 && Math.abs(p.x) < edge && Math.abs(p.y) < edge;};
      const head = a.rig.spinePoints()[0].clone().lerp(a.rig.snout, .5), front = a.rig.headForward.dot(cam.position.clone().sub(head).normalize());
      on++; if (d.shot!.kind.name !== 'case' && seen(head, .97) && sight.sees(cam.position, head) && front > -.1) good++;
      // The waving hand, while it is up.
      const dig = a.rig.digging;
      if (dig?.kind === 'wave') {
        const s = a.rig.spinePoints(), f = s[1].clone().sub(s[3]).setY(0).normalize(), o = new THREE.Vector3(-f.z, 0, f.x), limbs = a.rig.model.data.limbs.map((l: any) => new THREE.Vector3().setFromMatrixPosition(a.rig.model.bones[l.bones.hand].matrix));
        hand.copy(limbs.filter((h: THREE.Vector3) => h.distanceTo(s[1]) < h.distanceTo(s[5])).sort((h: THREE.Vector3, k: THREE.Vector3) => k.y - h.y)[0]);
        if (hand.y > a.surface.heightAt(hand.x, hand.z) + .03) {up++; const d = hand.clone().sub(s[1]); high.push([d.dot(f), Math.abs(d.dot(o)), d.y]); if (seen(hand, .97) && sight.sees(cam.position, hand, trunk(a))) shown++;}
      }
      if (seen(p.clone().set(at.x, at.y + .1, at.z).clone())) image++;
    }
    return {on: on / 60, good: good / on, image: image / on, first, shots, up: up / 60, hand: up ? shown / up : 1, high: [0, 1, 2].map(k => +(high.reduce((n, h) => n + h[k], 0) / Math.max(1, high.length)).toFixed(3))};
  } finally {Math.random = was;}
}

for (const [name, aspect] of [['wide', 1.6], ['tall', .46]] as const) test(`the film shows the dragon before the mirror from the front, on a ${name} screen`, {timeout: 100000}, t => {
  let good = 0, on = 0, wide = 0, up = 0, shown = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const m = meeting(seed * 17, seed % 2 ? 'threat' : 'yield', aspect); assert.ok(m.on > 4, `${seed}: ${m.on}`);
    good += m.good * m.on; on += m.on; wide += +(m.first === 'case'); t.diagnostic(`${seed} ${m.on.toFixed(0)} s, face ${(m.good * 100).toFixed(0)} %, mirror ${(m.image * 100).toFixed(0)} %: ${m.shots}${m.up ? ` | hand up ${m.up.toFixed(1)} s, seen ${(m.hand * 100).toFixed(0)} %, at ${m.high}` : ''}`); up += m.up; shown += m.up * m.hand;
  }
  assert.ok(up > 2 && shown / up > .75, `the waving hand can be seen ${(100 * shown / up).toFixed(0)} % of ${up.toFixed(1)} s`);
  assert.equal(wide, 0, 'never begins with the whole case'); assert.ok(good / on > .85, `its face can be seen ${(100 * good / on).toFixed(0)} % of the time`);
});
