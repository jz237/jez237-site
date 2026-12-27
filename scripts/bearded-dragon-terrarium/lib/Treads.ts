import * as THREE from 'three';
import {LIZARD_SCALE as K, type LizardModel} from './LizardModel';
import type {Footfall, SandTracks} from './SandTracks';

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/** Half the width of a toe at its base (m), and where along the model its place is counted from (sculpt cm). */
const TOE = .094 * K, ROOT = 4.1;

/** What is read of the animal: its bones and where its body is going, not how it walks. */
export interface Walker {
  readonly model: LizardModel;
  readonly inputs: {x: number; z: number; heading: number};
  tailPoint(i: number): THREE.Vector3;
}
export interface SandLevel {groundAt(x: number, z: number): number}
interface Paw {
  hand: number; front: boolean; side: number; palm: THREE.Vector3; forward: THREE.Vector3; along: number; across: number;
  toes: {bone: number; base: THREE.Vector3; tip: THREE.Vector3; was: THREE.Vector3; now: THREE.Vector3; foot: THREE.Vector3}[];
  was: THREE.Vector3; now: THREE.Vector3; stood: THREE.Vector3; down: boolean;
}
interface Rub {bone: number; local: THREE.Vector3; along: number; across: number; last: THREE.Vector3; pressed: number}

/**
 * Notices where the animal touches the sand by watching its finished pose after
 * each simulation step: paws coming to rest, claws scraping, the tail and the
 * belly lying on it. It only reads, so it serves any gait.
 */
export class Treads {
  /** Paws set down on sand in the last step. */
  readonly footfalls: Footfall[] = [];
  /** How far the parts of the tail lying on sand were drawn over it in the last step, on average over the whole tail (m). */
  rubbed = 0;
  private paws: Paw[];
  private belly: Rub[];
  /** `r`: from the axis to the tips of the scales, which is how the rig holds it off the ground; `half`: of the strip that marks the sand. */
  private tail: {r: number; half: number; was: THREE.Vector3; now: THREE.Vector3; touching: boolean; wasTouching: boolean}[];
  private body = new THREE.Vector2();
  private travel = new THREE.Vector2();
  private started = false;
  private insects = new WeakMap<object, {at: THREE.Vector3; side: number; flew: boolean}>();
  private p = new THREE.Vector3();
  private q = new THREE.Vector3();

  constructor(private animal: Walker, private sand: SandLevel, private tracks: SandTracks) {
    const {data, bind} = animal.model, local = (p: number[], bone: number) => new THREE.Vector3(...p as [number, number, number]).applyMatrix4(bind[bone].clone().invert());
    this.paws = data.limbs.map(l => ({
      hand: l.bones.hand, front: l.kind === 'front', side: l.side, palm: local(l.palm, l.bones.hand),
      forward: new THREE.Vector3(...l.forward as [number, number, number]).transformDirection(bind[l.bones.hand].clone().invert()),
      along: (l.kind === 'front' ? .36 : .50) * K, across: (l.kind === 'front' ? .31 : .33) * K,
      toes: l.digits.map((d, i) => ({bone: l.bones.digits[i], base: local(d.base, l.bones.digits[i]), tip: local(d.tip, l.bones.digits[i]), was: new THREE.Vector3(), now: new THREE.Vector3(), foot: new THREE.Vector3()})),
      was: new THREE.Vector3(), now: new THREE.Vector3(), stood: new THREE.Vector3(1e3, 0, 0), down: false,
    }));
    const outline = (x: number) => data.profile.reduce((best, q) => Math.abs(q[0] - x) < Math.abs(best[0] - x) ? q : best);
    this.belly = ['chest', 'spine2', 'spine1', 'pelvis'].map(name => {
      const bone = animal.model.bone(name), origin = data.bones[bone].origin, [, wide, , low, middle] = outline(origin[0]);
      return {bone, local: new THREE.Vector3(0, middle - low - origin[1], 0), along: 1.25 * K, across: wide * .56 * K, last: new THREE.Vector3(1e3, 0, 0), pressed: 0};
    });
    this.tail = Array.from({length: 11}, (_, i) => {
      const q = outline(i < 10 ? data.bones[animal.model.bone(`tail${i + 1}`)].origin[0] : data.profile[0][0]);
      return {r: Math.max(q[1], q[3]) * K * 1.06 + .0004, half: clamp(q[3] * K * .9, .0021, .0046), was: new THREE.Vector3(), now: new THREE.Vector3(), touching: false, wasTouching: false};
    });
  }

  private over(p: THREE.Vector3) {return p.y - this.sand.groundAt(p.x, p.z);}

  /** Marks everything that touched the sand during the last `dt` seconds. */
  step(dt: number) {
    const {inputs, model: {bones}} = this.animal;
    this.footfalls.length = 0;
    this.p.set(inputs.x, 0, inputs.z);
    // A placement is not a stride.
    if (Math.hypot(inputs.x - this.body.x, inputs.z - this.body.y) > .05) this.started = false;
    if (this.started) {
      const follow = 1 - Math.exp(-dt / .12);
      this.travel.x += ((inputs.x - this.body.x) / dt - this.travel.x) * follow; this.travel.y += ((inputs.z - this.body.y) / dt - this.travel.y) * follow;
    } else this.travel.set(0, 0);
    this.body.set(inputs.x, inputs.z);
    for (const paw of this.paws) this.watchPaw(paw, bones);
    this.watchTail();
    if (this.started) this.watchBelly(bones, dt);
    this.started = true;
  }

  private watchPaw(paw: Paw, bones: THREE.Bone[]) {
    const {tracks} = this, hand = bones[paw.hand].matrix;
    paw.was.copy(paw.now); paw.now.copy(paw.palm).applyMatrix4(hand);
    for (const t of paw.toes) {t.was.copy(t.now); t.now.copy(t.tip).applyMatrix4(bones[t.bone].matrix); t.foot.copy(t.base).applyMatrix4(bones[t.bone].matrix);}
    const height = this.over(paw.now), moved = paw.was.distanceTo(paw.now);
    if (paw.down && (height > .4 * K || paw.stood.distanceTo(paw.now) > .003)) paw.down = false;
    if (!this.started) return;
    if (paw.down) return;
    if (moved < .0004 && height < .2 * K && height > -.003) {
      paw.down = true;
      // Set down again exactly where it stood: the print is there already.
      if (paw.stood.distanceTo(paw.now) < .0008) return;
      paw.stood.copy(paw.now);
      const f = this.footfall(paw, hand);
      this.footfalls.push(f); tracks.print(f);
    } else for (const t of paw.toes) {
      // Claws working in the sand leave the furrow they scrape.
      if (this.over(t.now) < .0008 && this.over(t.was) < .0014 && t.was.distanceTo(t.now) < .03) tracks.drag(t.was.x, t.was.z, t.now.x, t.now.z, .0009, .55);
    }
  }

  private footfall(paw: Paw, hand: THREE.Matrix4): Footfall {
    const f = this.p.copy(paw.forward).transformDirection(hand), speed = this.travel.length(), hurry = clamp(speed / .4, 0, 1);
    return {
      front: paw.front, side: paw.side, x: paw.now.x, z: paw.now.z, heading: Math.atan2(-f.z, f.x), along: paw.along, across: paw.across,
      // A toe hanging over an edge or resting on a pebble's flank does not reach the sand.
      toes: paw.toes.filter(t => this.over(t.now) < .26 * K).map(t => ({bx: t.foot.x, bz: t.foot.z, tx: t.now.x, tz: t.now.z, r: TOE})),
      load: 1 + .55 * hurry, push: clamp(.25 * (speed > .02 ? 1 : 0) + .75 * hurry, 0, 1) * (paw.front ? .6 : 1),
      back: speed > .02 ? Math.atan2(this.travel.y, -this.travel.x) : this.animal.inputs.heading + Math.PI,
    };
  }

  /** The print of paw `i` (in the order of the model's limbs) set down flat with its palm at (x, z), in a walk of `speed` that goes `way`: what `footfall` reads off the finished pose, without a pose. */
  imprint(i: number, x: number, z: number, heading: number, speed = 0, way = heading): Footfall {
    const {data} = this.animal.model, limb = data.limbs[i], paw = this.paws[i], hurry = clamp(speed / .4, 0, 1);
    const flat = this.flat[i] ??= (() => {
      const [fx, , fz] = limb.forward, long = Math.hypot(fx, fz), at = (p: number[]) => {const a = (p[0] - limb.palm[0]) * K, b = (p[2] - limb.palm[2]) * K; return [(a * fx + b * fz) / long, (b * fx - a * fz) / long];};
      return limb.digits.map(d => [...at(d.base), ...at(d.tip)]);
    })();
    const c = Math.cos(heading), s = -Math.sin(heading);
    return {
      front: paw.front, side: paw.side, x, z, heading, along: paw.along, across: paw.across,
      toes: flat.map(([bx, bz, tx, tz]) => ({bx: x + bx * c - bz * s, bz: z + bx * s + bz * c, tx: x + tx * c - tz * s, tz: z + tx * s + tz * c, r: TOE})),
      load: 1 + .55 * hurry, push: clamp(.25 * (speed > .02 ? 1 : 0) + .75 * hurry, 0, 1) * (paw.front ? .6 : 1), back: way + Math.PI,
    };
  }
  private flat: number[][][] = [];

  /** The hollow its belly leaves where it has lain a while. */
  lain(x: number, z: number, heading: number) {
    const {model} = this.animal, c = Math.cos(heading), s = Math.sin(heading);
    for (const b of this.belly) {
      const ahead = (model.data.bones[b.bone].origin[0] - ROOT) * K;
      this.tracks.flatten(x + c * ahead, z - s * ahead, heading, b.along, b.across, .46, .95);
    }
  }

  private watchTail() {
    const {tail} = this;
    let moved = false;
    tail.forEach((t, i) => {
      t.wasTouching = t.touching; const p = this.animal.tailPoint(i);
      if (!this.started) t.was.copy(p);
      t.now.copy(p); const h = this.over(p); t.touching = h - t.r < .0009 && h > 0;
      if (t.now.distanceTo(t.was) > Math.max(.0008, this.tracks.texel * .6)) moved = true;
    });
    this.rubbed = 0;
    if (!moved) return;
    tail.forEach((t, i) => {
      if (!t.touching) return;
      this.rubbed += t.was.distanceTo(t.now) / tail.length;
      const next = tail[i + 1], depth = .8 + t.half * 110;
      if (!next?.touching) {
        if (t.wasTouching) this.tracks.drag(t.was.x, t.was.z, t.now.x, t.now.z, t.half, depth);
        return;
      }
      // A quick sweep wipes the whole strip between two poses instead of combing it.
      const half = (t.half + next.half) / 2, swept = t.wasTouching && next.wasTouching ? Math.min(8, Math.ceil(Math.max(t.was.distanceTo(t.now), next.was.distanceTo(next.now)) / (half * 1.1))) : 1;
      for (let n = 1; n <= swept; n++) {
        const u = n / swept, a = this.p.lerpVectors(t.was, t.now, u), b = this.q.lerpVectors(next.was, next.now, u);
        this.tracks.drag(a.x, a.z, b.x, b.z, half, n < swept ? depth * .6 : depth);
      }
    });
    for (const t of tail) t.was.copy(t.now);
  }

  private watchBelly(bones: THREE.Bone[], dt: number) {
    for (const b of this.belly) {
      const p = this.p.copy(b.local).applyMatrix4(bones[b.bone].matrix), h = this.over(p);
      // Lying, the skeleton holds the skin a few millimetres up; a real belly sags the rest of the way.
      if (h > .5 * K || h < -.01) {b.pressed = 0; continue;}
      if (b.last.distanceTo(p) > .003) {b.last.copy(p); b.pressed = 0;}
      if (b.pressed > 1.2) continue;
      b.pressed += dt;
      this.tracks.flatten(p.x, p.z, this.animal.inputs.heading, b.along, b.across, .9 - .5 * Math.max(0, h) / (.5 * K), 1 - Math.exp(-dt / .4));
    }
  }

  /** Crickets weigh next to nothing: a speck beside the last one every few steps, a dimple where one lands. */
  insect(c: {pos: THREE.Vector3; airborne: boolean; heading: number}) {
    const {tracks} = this;
    let s = this.insects.get(c);
    if (!s) this.insects.set(c, s = {at: c.pos.clone(), side: 1, flew: true});
    if (c.airborne || Math.abs(this.over(c.pos)) > .002) {s.flew = true; return;}
    if (s.flew) {s.flew = false; s.at.copy(c.pos); tracks.speck(c.pos.x, c.pos.z, .0016, .35); return;}
    if (s.at.distanceTo(c.pos) < .0045) return;
    s.at.copy(c.pos); s.side = -s.side;
    tracks.speck(c.pos.x + Math.sin(c.heading) * .005 * s.side, c.pos.z + Math.cos(c.heading) * .005 * s.side, .0005, .28);
  }
}
