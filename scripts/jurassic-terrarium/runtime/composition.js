// Fit the living pose in camera space. Each landmark contributes the lens
// distance needed for its own depth, including the two black bars. This also
// covers banked wings, standing calves and both sides of a confrontation.
import { silhouette, folded } from './flight-frame.js';
import { Vector3, MathUtils } from 'three';

const up = new Vector3(0, 1, 0);
const offset = new Vector3(),
  forward = new Vector3(),
  right = new Vector3(),
  vertical = new Vector3();
const temp = new Vector3();

export class Composition {
  constructor(mod) {
    this.mod = mod;
    this.guide = mod.guide.camera;
    this.centre = new Vector3();
    this.marks = [];
    this.cast = [];
  }

  point(p, radius) {
    const mark = (this.marks[this.count++] ||= { v: new Vector3() });
    mark.v.copy(p);
    mark.r = radius;
  }

  body(d) {
    const guide = this.guide,
      root = d.root.position;
    const { head, nose, hasNose } = guide.landmarksOf(d);
    const size = d.length * (d.grow || 1);
    if (d.sp.flyer) {
      const pose = silhouette(guide, d);
      for (let i = 0; i < pose.n; i++) {
        const { v, r } = pose.marks[i];
        this.point(v, r);
      }
      this.centre.add(pose.centre);
      return;
    }
    this.point(head, size * (d.sp.id === 'triceratops' ? 0.125 : 0.085));
    if (hasNose) this.point(nose, size * 0.049);
    const tail = d.flex?.tail;
    if (tail?.length) this.point(tail[tail.length - 1].getWorldPosition(temp), size * 0.067);
    for (const leg of d.feet?.legs || []) this.point(leg.contact.getWorldPosition(temp), size * 0.023);
    const h = d.height * (d.grow || 1);
    temp.copy(root);
    temp.y += h * (d.state === 'sleep' ? 0.42 : 0.54);
    this.point(temp, h * 0.5);
    this.centre.add(temp.lerp(head, d.sp.tooBig ? 0.22 : 0.13));
  }

  sample(story) {
    const { d, partner } = story;
    this.count = 0;
    this.cast.length = 0;
    this.centre.set(0, 0, 0);
    this.yaw = d.heading ?? 0;
    this.den = false;
    if (d.nest) {
      const nest = d.nest;
      d.root.getWorldPosition(this.centre);
      const amount = nest.closeFocus(temp);
      this.centre.lerp(temp, amount);
      this.nestZoom = amount;
      for (const egg of nest.eggs) {
        temp.copy(egg.p).lerp(this.centre, amount);
        this.point(temp, 0.05 * (1 - amount * 0.13));
      }
      this.span = d.length - (d.length - 0.216) * amount;
    } else if (d.owner) {
      d.root.getWorldPosition(this.centre);
      const { head } = this.guide.landmarksOf(d.owner);
      this.point(this.centre, 0.045);
      this.point(head, d.owner.length * 0.055);
      this.centre.lerp(head, 0.32);
      this.span = d.length;
    } else {
      if (d.duel) this.cast.push(d.duel.def, d.duel.rex);
      else {
        this.cast.push(d);
        if (partner?.root.visible) this.cast.push(partner);
      }
      for (const who of this.cast) this.body(who);
      this.centre.multiplyScalar(1 / this.cast.length);
      if (this.cast.length === 2) {
        const [a, b] = this.cast;
        temp.subVectors(b.root.position, a.root.position);
        this.span = Math.max(0.52, temp.length() + 0.44 * (a.length * a.grow + b.length * b.grow));
        this.yaw = Math.atan2(temp.x, temp.z);
      } else {
        this.den = this.guide.atEntrance(d);
        this.span = Math.max(0.32, d.length * (d.grow || 1));
        if (this.den) this.centre.lerp(this.guide.landmarksOf(d).head, 0.62);
      }
    }
  }

  distance(cam, look, fov) {
    forward.subVectors(cam, look).normalize();
    right.crossVectors(up, forward).normalize();
    vertical.crossVectors(forward, right);
    const half = Math.tan((fov * Math.PI) / 360);
    const width = half * this.mod.ctx.camera.aspect * 0.89,
      height = half * 0.731;
    let min = 0;
    for (let i = 0; i < this.count; i++) {
      const { v, r } = this.marks[i];
      offset.subVectors(v, look);
      min = Math.max(
        min,
        offset.dot(forward) +
          Math.max((Math.abs(offset.dot(right)) + r) / width, (Math.abs(offset.dot(vertical)) + r) / height),
      );
    }
    return min;
  }

  aim(story, sh, pan = story.pan, rise = story.rise) {
    const { d, sideSign, lift, angle, heading } = story;
    const h = heading ?? this.yaw,
      L = this.span;
    const { camera, terrain, box } = this.mod.ctx;
    const look = this.centre.clone();
    const flyer = d.sp.flyer,
      portrait = camera.aspect < 1,
      pair = this.cast.length > 1;
    const cam = new Vector3();
    const advance = pair || d.nest || d.owner ? 0 : Math.min(0.08, sh.look || 0) * L;
    look.x += Math.sin(h) * advance;
    look.z += Math.cos(h) * advance;
    if (flyer && sh.orbit !== undefined) {
      // An orbit about the fold must keep the side of the head in view.
      const a = h + (0.594 + 0.434 * sh.orbit) * sideSign;
      cam.set(Math.sin(a) * sh.dist, sh.up + lift, Math.cos(a) * sh.dist);
    } else if (sh.orbit !== undefined) {
      const a = story.orbit0 + sh.orbit * sideSign;
      cam.set(Math.sin(a) * sh.dist, sh.up + lift, Math.cos(a) * sh.dist);
    } else {
      const rel = Math.atan2(sh.side * sideSign, sh.fwd);
      const a = h + rel,
        dist = Math.hypot(sh.side, sh.fwd);
      cam.set(Math.sin(a) * dist, sh.up + lift, Math.cos(a) * dist);
    }
    if (angle || pan) cam.applyAxisAngle(up, angle + pan);
    cam.y += rise * Math.hypot(cam.x, cam.z) * 0.58;
    if (this.den) {
      const den = this.mod.den;
      const a = Math.atan2(den.x - look.x, Math.max(0.35, den.mouth.z - look.z)) + (angle || 0);
      cam.set(Math.sin(a), 0.05 + lift * 0.19, Math.cos(a));
      sh.fov = 34;
    }
    if (d.nest) cam.y = Math.max(cam.y, Math.hypot(cam.x, cam.z) * 0.58);
    if (flyer) {
      sh.fov = Math.max(24, sh.fov);
      // A shot may have started in the treetops. Ease the lens into
      // profile as the head reaches the surface, then follow the climb.
      const run = d.dive;
      if (run) {
        const skim =
          run.leg === 0
            ? MathUtils.smoothstep(run.u, 0.25, 0.88)
            : run.leg === 1
              ? 1
              : 1 - MathUtils.smoothstep(run.u, 0.03, 0.64);
        const len = Math.hypot(cam.x, cam.z);
        const yaw = Math.atan2(cam.x, cam.z) - h;
        const delta = Math.atan2(Math.sin(yaw - pan), Math.cos(yaw - pan));
        // Leave room for a deliberate sidestep around shoreline cover.
        const a = h + MathUtils.lerp(delta, (delta < 0 ? -1 : 1) * 1.04, skim * 0.83) + pan;
        cam.x = Math.sin(a) * len;
        cam.z = Math.cos(a) * len;
        cam.y = MathUtils.lerp(cam.y, (0.189 + rise * 0.58) * len, skim * 0.89);
      }
      cam.y = Math.max(cam.y, Math.hypot(cam.x, cam.z) * 0.154);
    }
    if (portrait) sh.fov = Math.max(sh.fov, 42);
    const half = Math.tan((sh.fov * Math.PI) / 360);
    const horizontal = half * camera.aspect;
    const brace = flyer ? folded(d) : 0;
    const size = flyer ? MathUtils.lerp(portrait ? 0.884 : 1.034, 0.382, brace) : L;
    const macro = d.nest ? this.nestZoom : 0;
    const reserve = flyer ? MathUtils.lerp(0.417, 0.239, brace) : size * (pair ? 0.25 : 0.293);
    const minimum = Math.max(size / (1.93 * horizontal), reserve / half, 0.52 - macro * 0.165);
    const desired = Math.max(minimum, Math.min(cam.length() * L, minimum * (flyer ? 1.21 : 1.39)));
    cam.setLength(desired).add(look);
    const floor = sh.ground ?? 0.18 - macro * 0.053;
    const inside = Math.abs(cam.x) < box.halfW && Math.abs(cam.z) < box.halfD;
    cam.y = Math.max(cam.y, (inside ? Math.max(0.03, terrain.height(cam.x, cam.z)) : 0.08) + floor);
    const dist = Math.max(cam.distanceTo(look), this.distance(cam, look, sh.fov));
    cam.sub(look).setLength(dist).add(look);
    if (inside && Math.abs(cam.x) < box.halfW && Math.abs(cam.z) < box.halfD)
      cam.y = Math.max(cam.y, terrain.height(cam.x, cam.z) + floor);
    return { cam, look, sh };
  }

  // Test the real ridge under the sight line. Broad collision shapes
  // around cliffs do not describe the saddle between two spires.
  flightCost(d, cam, head) {
    const eyes = this.guide.landmarksOf(d).eyes;
    let visible = -1;
    for (const eye of eyes || []) visible = Math.max(visible, temp.subVectors(cam, eye.point).normalize().dot(eye.axis));
    const rise = temp.subVectors(cam, head).normalize().y;
    const slope = MathUtils.smoothstep(rise, 0.59, 0.91);
    const alignment = 1 - MathUtils.smoothstep(visible, 0.13, 0.75);
    let glare = 0;
    if (d.dive) {
      const sun = this.mod.ctx.uniforms.uLightDir.value;
      const spec = temp.y * sun.y - temp.x * sun.x - temp.z * sun.z;
      glare = 5 * MathUtils.smoothstep(spec, 0.85, 0.98) + 3.7 * MathUtils.smoothstep(rise, 0.31, 0.59);
    }
    const count = Math.min(54, Math.ceil(cam.distanceTo(head) / 0.074));
    for (let j = 0; j < count; j++) {
      const { x, y, z } = temp.lerpVectors(cam, head, j / count);
      if (this.mod.ledgeHeight(x, z) > y - 0.012) return 29;
    }
    return 6.75 * alignment + 4 * slope + glare;
  }

  cost(story, cam, look, moving = false) {
    const guide = this.guide,
      { d } = story;
    if (d.nest) {
      // Evaluate the shell that is cracking. An already hatched calf or
      // a parent leaning over the nest can quite naturally cover its centre.
      const nest = d.nest;
      if (this.nestZoom > 0.55) {
        const i = nest.eggs.findIndex((e) => nest.t - e.at < 1.75 && e.done);
        const calf = this.mod.family?.young[i];
        return guide.obstruction(cam, look, calf || d, moving, true);
      }
      const egg = nest.eggs.find((e) => !e.done);
      if (egg) return guide.obstruction(cam, temp.copy(egg.p).addScaledVector(up, 0.035), d, moving, true);
      return guide.obstruction(cam, look, d, moving, true);
    }
    if (d.owner) {
      const a = guide.landmarksOf(d.owner);
      return guide.obstruction(cam, a.head, d, moving, true) + guide.obstruction(cam, look, d, moving, true);
    }
    let worst = 0,
      extra = 0;
    for (const who of this.cast) {
      const { head, nose, hasNose } = guide.landmarksOf(who);
      const eyes = guide.obstruction(cam, head, who, moving, true);
      const bill = hasNose ? guide.obstruction(cam, nose, who, moving, true) : 0;
      const chest = who.pushBones?.[0]?.getWorldPosition(temp) || who.root.position;
      const body = guide.obstruction(cam, chest, who, moving, true);
      const c =
        eyes + Math.min(12, bill) * 0.48 + Math.min(12, body) * 0.41 + (who.sp.flyer ? this.flightCost(who, cam, head) : 0);
      worst = Math.max(c, worst);
      extra += c * 0.14;
    }
    return worst + extra;
  }
}
