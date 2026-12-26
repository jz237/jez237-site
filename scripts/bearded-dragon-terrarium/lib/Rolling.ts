import * as THREE from 'three';
import type {LizardRig} from './LizardRig';
import type {Surface} from './Surface';
import {SurfaceKind} from './Surface';

const G = 9.81;
const n = new THREE.Vector3(), t = new THREE.Vector3(), arm = new THREE.Vector3(), push = new THREE.Vector3(), before = new THREE.Vector3(), nearest = new THREE.Vector3(), free = new THREE.Vector3(), turn = new THREE.Quaternion();

/** A part of the dragon something can roll against, and how it moves. */
export interface Part {a: THREE.Vector3; b: THREE.Vector3; ra: number; rb: number; va: THREE.Vector3; vb: THREE.Vector3; head: boolean; /** So much flatter than wide. */ flat: number}

/** The dragon as a few round-ended rods, followed from step to step for its speed. */
export class Outline {
  readonly parts: Part[] = [];
  private fresh = true;
  constructor(private rig: LizardRig) {}
  /** Call once per step, after the dragon has moved. */
  follow(dt: number) {
    const {rig} = this, spine = rig.spinePoints(), {bones, data} = rig.model; let i = 0;
    const part = (a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number, head = false, flat = 1) => {
      const p = this.parts[i++] ??= {a: a.clone(), b: b.clone(), ra, rb, va: new THREE.Vector3(), vb: new THREE.Vector3(), head, flat};
      // (A dragon put somewhere else has not run there.)
      if (this.fresh || dt <= 0 || p.a.distanceTo(a) > .05) {p.va.set(0, 0, 0); p.vb.set(0, 0, 0);} else {p.va.subVectors(a, p.a).divideScalar(dt).clampLength(0, 1); p.vb.subVectors(b, p.b).divideScalar(dt).clampLength(0, 1);}
      p.a.copy(a); p.b.copy(b); p.ra = ra; p.rb = rb;
    };
    // The tip of the snout is a point on the skin: the rod ends a little behind it.
    part(t.copy(rig.snout).addScaledVector(rig.headForward, -.006), spine[0], .0065, .013, true);
    const wide = [.017, .021, .028, .032, .026, .018];
    for (let k = 0; k < 5; k++) part(spine[k], spine[k + 1], wide[k], wide[k + 1], false, 1.7);
    for (let k = 0; k < 10; k++) part(k ? rig.tailPoint(k - 1) : spine[5], rig.tailPoint(k), .015 * (1 - k / 11), .015 * (1 - (k + 1) / 11));
    for (const {bones: b} of data.limbs) {
      const at = (bone: number, out: THREE.Vector3) => out.setFromMatrixPosition(bones[bone].matrix);
      part(at(b.upper, n), at(b.lower, arm), .009, .007); part(at(b.lower, n), at(b.hand, arm), .007, .005);
      part(at(b.hand, n), at(b.digits[2], arm), .006, .005);
    }
    this.fresh = false;
  }
}

/**
 * Something round and light: it falls, bounces, turns as it rolls, runs down
 * into hollows and lies still there. The sand brakes it, stone and glass throw it
 * back, and it gives way to the dragon, which never feels it.
 */
export class Rolling {
  readonly at = new THREE.Vector3();
  readonly vel = new THREE.Vector3();
  /** Turning, in rad/s about each axis. */
  readonly spin = new THREE.Vector3();
  readonly turned = new THREE.Quaternion();
  /** The hardest knock against stone, wood or glass in the last step, and against sand (m/s). */
  knock = 0; thud = 0;
  /** Rolling over something, not flying. */
  grounded = false;
  onSand = false;
  /** Seconds it has lain still. */
  still = 0;
  /** Touched by the dragon in the last step, and by its head. */
  touched = false; nosed = false;
  /** How fast the two met, if they did (m/s). */
  struck = 0;
  private trapped = 0;

  /** `drag`: rolling friction on sand; `bounce`: share of the speed it leaves stone with. */
  constructor(readonly r: number, private drag: number, private bounce: number) {}

  get speed() {return this.vel.length();}

  step(dt: number, surface: Surface, parts: readonly Part[] = [], noHead = false) {
    this.knock = this.thud = 0; this.touched = this.nosed = false; this.struck = 0;
    const lying = this.still > .4 && !parts.some(p => (!p.head || !noHead) && this.gap(p) < .004);
    // (Sand may be dug from beneath it.)
    if (lying && Math.abs(surface.groundAt(this.at.x, this.at.z) + this.r - this.at.y) < .0012) {this.still += dt; return;}
    if (lying && !this.onSand) {this.still += dt; return;}
    const steps = Math.min(6, Math.max(1, Math.ceil(this.vel.length() * dt / (this.r * .4))));
    for (let i = 0; i < steps; i++) this.move(dt / steps, surface, parts, noHead);
    this.still = this.vel.length() < .004 && this.grounded ? this.still + dt : 0;
    if (this.still) {this.vel.set(0, 0, 0); this.spin.set(0, 0, 0);}
  }

  private move(dt: number, surface: Surface, parts: readonly Part[], noHead: boolean) {
    const {at, vel, spin, r} = this;
    before.copy(at); vel.y -= G * dt; at.addScaledVector(vel, dt); this.grounded = this.onSand = false;
    for (const p of parts) if (!p.head || !noHead) this.yield(p);
    // The sand: as steep as it is over the width that carries it.
    const e = Math.min(.006, r * .6), h = surface.groundAt(at.x, at.z) + r;
    if (at.y < h && surface.kindAt(at.x, at.z) !== SurfaceKind.Water) {
      n.set(surface.groundAt(at.x - e, at.z) - surface.groundAt(at.x + e, at.z), 2 * e, surface.groundAt(at.x, at.z - e) - surface.groundAt(at.x, at.z + e)).normalize();
      at.y = h; const hit = -vel.dot(n); if (hit > .12) this.thud = Math.max(this.thud, hit);
      this.meet(n, hit > .25 ? this.bounce * .45 : 0, .5, dt); this.roll(this.drag, dt); this.grounded = this.onSand = true;
    }
    // Stone, wood, bowls and glass. (The rig keeps a note of its own there.)
    const {tailContacts} = surface, {touchesSolid} = tailContacts; t.copy(at); n.set(0, 0, 0);
    if (tailContacts.projectPoint(before, at, r, n)) {
      n.copy(at).sub(t);
      if (n.lengthSq() > 1e-14 && (n.normalize(), n.y < .999 || !this.onSand)) {
        const hit = -vel.dot(n); if (hit > .08) this.knock = Math.max(this.knock, hit);
        this.meet(n, hit > .1 ? this.bounce : 0, .35, dt);
        if (n.y > .5) {this.grounded = true; this.roll(this.drag * .35, dt);}
      }
    }
    tailContacts.touchesSolid = touchesSolid;
    // Between the dragon and a wall there may be no room for it: it slips out along the body, and up over it if it must.
    let deep = 0; for (const p of parts) if (!p.head || !noHead) {const g = -this.gap(p); if (g > deep) {deep = g; free.copy(at).sub(nearest);}}
    this.trapped = deep > r * .12 ? this.trapped + dt : 0;
    if (this.trapped > .05) {
      const along = Math.sign(-free.z * vel.x + free.x * vel.z) || 1, l = Math.hypot(free.x, free.z) || 1;
      vel.x += -free.z / l * along * 3 * dt; vel.z += free.x / l * along * 3 * dt;
      if (this.trapped > .25) vel.y = Math.max(vel.y, .5);
    }
    turn.setFromAxisAngle(push.copy(spin).normalize(), spin.length() * dt);
    if (spin.lengthSq() > 1e-10) this.turned.premultiply(turn).normalize();
  }

  /** From its surface to a part of the dragon; leaves the nearest point of that part's middle in `nearest`. */
  private gap(p: Part) {
    const {at} = this, d = push.subVectors(p.b, p.a), l = d.lengthSq(), k = l > 1e-12 ? THREE.MathUtils.clamp(arm.subVectors(at, p.a).dot(d) / l, 0, 1) : 0;
    nearest.copy(p.a).addScaledVector(d, k); this.share = k;
    return Math.hypot(at.x - nearest.x, (at.y - nearest.y) * p.flat, at.z - nearest.z) - this.r - p.ra - (p.rb - p.ra) * k;
  }
  private share = 0;

  private yield(p: Part) {
    const g = this.gap(p); if (g >= 0) return;
    n.subVectors(this.at, nearest);
    // It is pushed away over the ground, not into it.
    if (n.y < 0) n.y = 0;
    if (n.lengthSq() < 1e-10) n.set(1, 0, 0);
    n.normalize(); this.at.addScaledVector(n, Math.min(-g, .004)); this.touched = true; if (p.head) this.nosed = true;
    t.copy(p.va).lerp(p.vb, this.share);
    const closing = t.sub(this.vel).dot(n);
    this.struck = Math.max(this.struck, closing);
    if (closing > 0) this.vel.addScaledVector(n, closing * (p.head ? 1.6 : 1.1));
  }

  /** Thrown back by a surface, and set turning by it as far as it grips. */
  private meet(n: THREE.Vector3, bounce: number, grip: number, dt: number) {
    const {vel, spin, r} = this, into = -vel.dot(n), load = Math.max(0, into) * (1 + bounce) + G * dt * Math.max(0, n.y);
    if (into > 0) vel.addScaledVector(n, into * (1 + bounce));
    // Speed of its own surface where it touches.
    arm.copy(n).multiplyScalar(-r); push.crossVectors(spin, arm).add(vel); push.addScaledVector(n, -push.dot(n));
    push.multiplyScalar(-2 / 7).clampLength(0, grip * load);
    vel.add(push); spin.addScaledVector(arm.cross(push), 2.5 / (r * r));
    // It hardly turns about the point it lies on.
    const twist = spin.dot(n); spin.addScaledVector(n, -twist * Math.min(1, dt * 12));
  }

  /** Rolling friction: it stops for good where the slope no longer carries it on. */
  private roll(drag: number, dt: number) {
    const v = Math.hypot(this.vel.x, this.vel.z), less = drag * G * dt, k = v > less ? 1 - less / v : 0;
    this.vel.x *= k; this.vel.z *= k; this.spin.multiplyScalar(k); if (!k) this.vel.y = Math.min(0, this.vel.y);
  }
}
