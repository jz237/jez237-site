import * as THREE from 'three';
import type {TailCollision} from './TailContacts';

/** A tapered articulated tail: gravity, inertia, muscle stiffness and unilateral contacts. */
export class TailDynamics {
  readonly points: THREE.Vector3[];
  private previous: THREE.Vector3[];
  private before: THREE.Vector3[];
  private beforeSegments: THREE.Vector3[];
  private normals: THREE.Vector3[];
  private root = new THREE.Vector3();
  private anchor = new THREE.Vector3();
  private delta = new THREE.Vector3();
  private velocity = new THREE.Vector3();
  private baseTarget = new THREE.Vector3();
  private time = 0;
  private remainder = 0;
  private held: THREE.Vector3[];
  private heldPoint = new THREE.Vector3();
  private heldDirection = new THREE.Vector3();
  private tone = 0;
  private lifted = 0;
  private touching = false;

  constructor(readonly lengths: number[], readonly radii: number[], private collision: TailCollision) {
    this.held = lengths.map(() => new THREE.Vector3());
    this.points = lengths.map(() => new THREE.Vector3());
    this.previous = lengths.map(() => new THREE.Vector3());
    this.before = lengths.map(() => new THREE.Vector3());
    this.beforeSegments = lengths.map(() => new THREE.Vector3());
    this.normals = lengths.map(() => new THREE.Vector3());
  }

  /** Straight behind the hips, or along `laid`, where it was drawn to as the animal walked up. */
  reset(root: THREE.Vector3, back: THREE.Vector3, laid?: readonly THREE.Vector3[]) {
    this.root.copy(root); this.anchor.copy(root); this.time = 0; this.remainder = 0; this.tone = 0; this.lifted = 0; this.touching = false;
    let p = root;
    for (const direction of this.held) direction.copy(back);
    for (let i = 0; i < this.points.length; i++) {
      if (laid) this.points[i].copy(laid[i]); else this.points[i].copy(p).addScaledVector(back, this.lengths[i]);
      this.previous[i].copy(this.points[i]); p = this.points[i];
    }
    // Settle the initial pose with the same gravity/contact solver used during motion.
    for (let i = 0; i < 45; i++) this.update(1 / 120, root, back, 0);
    for (let i = 0; i < this.points.length; i++) this.previous[i].copy(this.points[i]);
  }

  update(dt: number, root: THREE.Vector3, back: THREE.Vector3, twitch: number, carry = 0, raise = 0, aside = 0, steer = 0, lift = 0) {
    if (!(dt > 0) || !Number.isFinite(dt)) return;
    // A fixed physics clock keeps muscle/contact equilibrium independent of
    // render timing. Variable substeps made a resting tail repeatedly resettle.
    const h = 1 / 120, offset = h - this.remainder;
    const elapsed = dt + this.remainder, steps = Math.floor((elapsed + 1e-10) / h);
    this.remainder = Math.max(0, elapsed - steps * h);
    const start = this.root.clone();
    for (let s = 1; s <= steps; s++) {
      this.time += h;
      this.collision.beginStep?.();
      this.anchor.lerpVectors(start, root, Math.min(1, (offset + (s - 1) * h) / dt));
      const drag = Math.exp(-9 * h);
      for (let i = 0; i < this.points.length; i++) {
        const p = this.points[i]; this.before[i].copy(p); this.normals[i].set(0, 0, 0);
        this.velocity.subVectors(p, this.previous[i]).multiplyScalar(drag);
        this.velocity.clampLength(0, .8 * h);
        this.previous[i].copy(p); p.add(this.velocity); p.y -= 9.81 * h * h;
        if (twitch > 0 && i > 6) {
          const flick = Math.sin(this.time * 19 + i * 1.3) * twitch * .25 * h * h;
          p.x += -back.z * flick; p.z += back.x * flick;
        }
      }
      this.baseTarget.copy(this.anchor).addScaledVector(back, this.lengths[0]);
      // Each vertebra follows the one ahead of it a moment later, so the hips'
      // swing runs down the tail as a wave that fades toward the tip.
      const follow = 1 - Math.exp(-h * 26);
      this.held[0].copy(back);
      for (let i = 1; i < this.held.length; i++) this.held[i].lerp(this.held[i - 1], follow).normalize();
      this.contacts();
      // Muscles slacken in a tail that meets rock or glass, and take it up again
      // gradually: it must not spring off the surface the moment contact ends.
      const free = !this.touching && !this.collision.touchesSolid;
      const ease = (now: number, goal: number) => now + (goal - now) * (1 - Math.exp(-h / (goal > now ? .8 : .25)));
      this.tone = ease(this.tone, free ? carry : carry * .2); this.lifted = ease(this.lifted, free ? raise : raise * .1);
      for (let pass = 0; pass < 12; pass++) {
        // The thick base follows the hips; the thinner end has more freedom to sag.
        this.points[0].lerp(this.baseTarget, .12);
        if (this.tone > .001 || this.lifted > .001 || steer > .001) this.hold(this.tone, this.lifted, aside, steer, lift);
        for (let i = 0; i < this.points.length; i++) this.lengthConstraint(i);
        for (let i = this.points.length - 1; i >= 0; i--) this.lengthConstraint(i);
        for (let i = 0; i < this.points.length - 1; i++) {
          const a = i === 0 ? this.anchor : this.points[i - 1], b = this.points[i + 1];
          const straightness = .991 - i * .0014;
          const minimum = (this.lengths[i] + this.lengths[i + 1]) * straightness;
          this.delta.subVectors(b, a);
          const length = this.delta.length();
          if (length >= minimum || length < .000001) continue;
          this.delta.multiplyScalar((minimum - length) / length * (this.collision.touchesSolid ? .5 : .9));
          if (i === 0) b.add(this.delta);
          else {a.addScaledVector(this.delta, -.5); b.addScaledVector(this.delta, .5);}
        }
        this.stiffen();
        this.limitFold(back, h / 12);
        if (pass % 3 === 2) this.contacts();
      }
      // However it slips free, the tail swings round; it never whips.
      const reach = .7 * h;
      for (let i = 0; i < this.points.length; i++) {
        this.delta.subVectors(this.points[i], this.previous[i]);
        if (this.delta.lengthSq() > reach * reach) this.points[i].copy(this.previous[i]).addScaledVector(this.delta.normalize(), reach);
      }
      // Polish lengths after the bending constraints, then leave contacts as the
      // final operation so a length correction cannot put the skin inside wood.
      for (let pass = 0; pass < 30; pass++) {
        for (let i = this.points.length - 1; i >= 0; i--) this.lengthConstraint(i);
        for (let i = 0; i < this.points.length; i++) this.lengthConstraint(i);
        if (pass % 3 === 2) {
          this.contacts();
          const settled = this.points.every((p, i) => Math.abs(p.distanceTo(i === 0 ? this.anchor : this.points[i - 1]) - this.lengths[i]) < .001);
          if (settled) break;
        }
      }
      // Remove velocity into contacts and apply dry friction only where there is contact.
      for (let i = 0; i < this.points.length; i++) {
        const n = this.normals[i];
        this.velocity.subVectors(this.points[i], this.previous[i]).clampLength(0, .8 * h);
        if (n.lengthSq() > .000001) {
          n.normalize();
          this.velocity.addScaledVector(n, -Math.min(0, this.velocity.dot(n)));
          this.velocity.multiplyScalar(Math.exp(-24 * h));
        }
        this.previous[i].copy(this.points[i]).sub(this.velocity);
      }
      this.touching = !!this.collision.touchesSolid;
    }
    this.root.copy(root);
  }

  /** Muscle tone in a moving tail: strong at the base, none near the tip until
   * a fast run raises the whole length. An alert tail curves upward to its tip
   * instead. It adds no force at rest. In a tight turn it steers: drawn `aside`
   * (radians, + = toward the right flank) and pitched up by `lift` (radians). */
  private hold(carry: number, raise: number, aside: number, steer: number, lift: number) {
    this.heldPoint.copy(this.anchor);
    const count = this.points.length, active = count * (.35 + .65 * carry);
    for (let i = 0; i < count; i++) {
      const along = i / count;
      this.heldDirection.copy(this.held[i]);
      // Up from the hips, over a shallow arch, then level again toward the end.
      const arch = carry * (.30 - .62 * along + .22 * along * along);
      this.heldDirection.y += arch + (.12 + .55 * along - arch) * raise;
      if (steer > .001) {
        // Bent in its thick base, straight beyond, and carried just off the sand.
        const yaw = -aside * steer * Math.min(1, (i + 1) / 5), c = Math.cos(yaw), s = Math.sin(yaw), {x, y, z} = this.heldDirection;
        this.heldDirection.set(x * c - z * s, y * (1 - steer) + steer * Math.max(.2 * (1 - along), Math.tan(lift)), x * s + z * c);
      }
      this.heldPoint.addScaledVector(this.heldDirection.normalize(), this.lengths[i]);
      // Steering is gentle, so that glass and rock can still bend it; a lift takes strength.
      const effort = steer * (.4 + .4 * Math.min(1, Math.max(0, lift - .25) / .25));
      const tone = Math.max(Math.min(1, Math.max(0, 1 - i / active)) * carry, .6 * raise, effort);
      // Muscles pull no faster than a tail can swing, wherever it starts from,
      // and slack ones cannot hold it up against its own weight.
      this.delta.subVectors(this.heldPoint, this.points[i]).multiplyScalar(.16 * tone).clampLength(0, .8 * Math.min(1, tone * 1.2) / 1440);
      this.points[i].add(this.delta);
    }
  }

  /** Flesh and vertebrae resist sharp alternating bends: pushed from behind, a
   * tail bows into one smooth curve instead of crumpling. It gives more to sag. */
  private stiffen() {
    const count = this.points.length;
    for (let i = 0; i < count - 1; i++) {
      const a = i === 0 ? this.anchor : this.points[i - 1], p = this.points[i], b = this.points[i + 1];
      const k = .18 * (1 - .6 * i / count);
      const dx = ((a.x + b.x) / 2 - p.x) * k, dz = ((a.z + b.z) / 2 - p.z) * k;
      const dy = ((a.y + b.y) / 2 - p.y) * k * .35;
      p.x += dx; p.y += dy; p.z += dz; b.x -= dx / 2; b.y -= dy / 2; b.z -= dz / 2;
      if (i > 0) {a.x -= dx / 2; a.y -= dy / 2; a.z -= dz / 2;}
    }
  }

  private lengthConstraint(i: number) {
    const a = i === 0 ? this.anchor : this.points[i - 1], b = this.points[i];
    this.delta.subVectors(b, a); const distance = this.delta.length();
    if (distance < .000001) return;
    this.delta.multiplyScalar((distance - this.lengths[i]) / distance);
    if (i === 0) b.sub(this.delta);
    else {a.addScaledVector(this.delta, .5); b.addScaledVector(this.delta, -.5);}
  }

  private limitFold(back: THREE.Vector3, dt: number) {
    // Muscles keep the tail trailing the hips rather than curling underneath the
    // belly on a tight turn. This limits yaw only: an overhang remains free to sag.
    // It swings round at a natural pace: a tail that slips off a stone far to
    // one side must not jump behind the hips, and among furnishings it yields.
    const swing = (this.collision.touchesSolid ? 2.5 : 1.5) * dt;
    const yaw = Math.atan2(back.z, back.x);
    for (let i = 0; i < this.points.length; i++) {
      const a = i === 0 ? this.anchor : this.points[i - 1], b = this.points[i];
      const dx = b.x - a.x, dz = b.z - a.z;
      const angle = Math.atan2(dz, dx) - yaw;
      const wrapped = Math.atan2(Math.sin(angle), Math.cos(angle));
      if (Math.abs(wrapped) <= 1.5) continue;
      const limited = yaw + wrapped - Math.sign(wrapped) * Math.min(swing, Math.abs(wrapped) - 1.5), length = Math.hypot(dx, dz);
      b.x = a.x + Math.cos(limited) * length; b.z = a.z + Math.sin(limited) * length;
    }
  }

  private contacts() {
    for (let i = 0; i < this.points.length; i++) {
      this.collision.projectPoint(this.before[i], this.points[i], this.radii[i], this.normals[i]);
      this.beforeSegments[i].copy(this.points[i]);
    }
    if (this.collision.projectSegment) {
      const rootNormal = new THREE.Vector3();
      for (let i = 0; i < this.points.length; i++) {
        const a = i === 0 ? this.anchor : this.points[i - 1];
        this.collision.projectSegment(a, this.points[i], i === 0 ? this.radii[0] * .7 : this.radii[i - 1], this.radii[i], i === 0, i === 0 ? rootNormal : this.normals[i - 1], this.normals[i], i);
      }
    }
    for (let i = 0; i < this.points.length; i++) {
      this.collision.projectPoint(this.beforeSegments[i], this.points[i], this.radii[i], this.normals[i]);
      // Sweep from the last resolved position on the next constraint pass,
      // rather than repeatedly tethering a sliding contact to its old position.
      this.before[i].copy(this.points[i]);
    }
  }
}
