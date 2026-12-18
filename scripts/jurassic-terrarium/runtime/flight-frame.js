// The two wings sweep through a much larger volume than the body. Track
// actual skin landmarks, including the ends beyond the last finger joints.
import { MathUtils, Vector3 } from 'three';
import { worldPoint } from './landmarks.js';

const { clamp, smoothstep, lerp } = MathUtils;
const turn = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const posed = new WeakMap(),
  extremes = new WeakMap();
const scratch = new Vector3();
function limits(g) {
  let ix = extremes.get(g);
  if (ix) return ix;
  const a = g.attributes.aBind;
  let left = 0,
    right = 0,
    crest = 0;
  for (let j = 1; j < a.count; j++) {
    if (a.getX(j) > a.getX(left)) left = j;
    if (a.getX(j) < a.getX(right)) right = j;
    if (a.getY(j) > a.getY(crest)) crest = j;
  }
  ix = { left, right, crest };
  extremes.set(g, ix);
  return ix;
}

class Silhouette {
  constructor() {
    this.marks = [];
    this.centre = new Vector3();
  }
  add(p, r) {
    const a = (this.marks[this.n++] ??= { v: new Vector3() });
    a.v.copy(p);
    a.r = r;
  }
  sample(g, d) {
    const { bill: b, skinMesh: skin } = d;
    const { head, nose, hasNose } = g.landmarksOf(d);
    const ix = limits(skin.geometry);
    this.n = 0;
    this.add(head, 0.024);
    if (hasNose) this.add(nose, 0.009);
    this.add(b.jaw.localToWorld(scratch.copy(d.beak.brush)), 0.008);
    this.add(worldPoint(skin, ix.crest, scratch), 0.009);
    if (d.fish?.visible) this.add(d.fish.getWorldPosition(scratch), 0.042 * d.fish.scale.x);
    this.face = this.n;
    this.add(d.root.position, 0.031);
    for (const side of ['L', 'R']) {
      this.add(worldPoint(skin, side === 'L' ? ix.left : ix.right, scratch), 0.012);
      for (const joint of ['wingfinger1', 'wingfinger2', 'wingfinger3', 'hand', 'toe', 'forearm']) {
        this.add(b[joint + side].getWorldPosition(scratch), 0.019);
      }
    }
    this.centre.copy(d.root.position).lerp(head, 0.19);
    this.centre.y += 0.047 + 0.046 * folded(d);
    return this;
  }
}
export function silhouette(g, d) {
  let s = posed.get(d);
  if (!s) posed.set(d, (s = new Silhouette()));
  if (s.clock !== g.mod.clock || s.geometry !== d.skinMesh.geometry) {
    s.clock = g.mod.clock;
    s.geometry = d.skinMesh.geometry;
    s.sample(g, d);
  }
  return s;
}
// Ease in after touchdown. Begin moving out while both hands are still
// down so the first upstroke has the full width of the frame available.
export function folded(d) {
  const p = d.perch;
  if (!p) return 0;
  if (d.state === 'takeoff') return smoothstep(p.from, 0.38, 1) * (1 - smoothstep(p.spring, 0, 0.54));
  return smoothstep(p.fold, 0.38, 1);
}

// The phone's information card shares the vertical field with a
// raised crest. The projection shift alone cannot make both fit.
function heightLimit(g) {
  const guide = g.mod.guide,
    box = guide?.panelFrame?.bounds;
  if (
    !box ||
    !box.height ||
    guide.card.hidden ||
    document.body.classList.contains('no-ui') ||
    box.left + box.width * 0.5 > window.innerWidth * 0.64 ||
    box.bottom < window.innerHeight * 0.56
  )
    return 1;
  const top = Math.min(89, window.innerHeight * 0.14);
  return clamp((box.top - top) / window.innerHeight - 0.054, 0.204, 0.78);
}

export function flightRadius(g, d) {
  const { aspect, fov } = g.ctx.camera;
  const height = Math.tan((fov * Math.PI) / 360),
    width = height * aspect;
  const small = window.innerHeight <= 620 && aspect > 1.4;
  const w = width * (small ? 0.81 : 1);
  if (g.portrait) {
    const act = d.perch?.act;
    const stroke =
      act?.kind === 'preen'
        ? smoothstep(act.t / act.len, 0, 0.18) * (1 - smoothstep(act.t / act.len, 0.76, 1)) * (act.weight ?? 1)
        : 0;
    return Math.max(0.461, 0.19 / w, (0.151 + 0.058 * stroke) / height, (0.101 + 0.078 * stroke) / (height * heightLimit(g)));
  }
  const air = Math.max(0.508 / (0.848 * w), 0.444 / height, 1.26);
  const rest = Math.max(0.205 / (0.803 * w), 0.263 / height, 0.909);
  return lerp(air, rest, folded(d));
}

const right = new Vector3(),
  up = new Vector3(),
  back = new Vector3(),
  adjust = new Vector3(),
  lead = new Vector3();
const next = new Vector3();
export class FlightFrame {
  constructor() {
    this.trim = new Vector3();
    this.prev = new Vector3();
  }
  reset(g, d) {
    this.radius = g.rig.goal.radius;
    this.trim.set(0, 0, 0);
    this.prev.copy(g.focus);
    this.side = Math.sign(g.relativeAngle) || 1;
    this.turnRate = 0;
    this.lastHeading = d.heading;
    this.recheck = 0;
    this.returnAt = 0.44;
    this.allowance = g.rig.goal.phi;
  }
  // Look just ahead of the actual orbit and bank, including the rocks
  // above the height field. Let the operator lower the lens again when
  // a temporary overhead shot has passed the obstruction.
  elevation(g, d, dt) {
    const { rig, ctx, focus: at } = g;
    const normal = g.portrait ? 1.225 : 1.243;
    this.returnAt -= dt;
    this.recheck -= dt;
    if (this.recheck <= 0) {
      this.recheck = 0.072;
      const travel = d.velocity;
      const reach = Math.min(0.314 / Math.max(dt, 0.003), 0.332 / Math.max(0.001, travel.length()));
      let limit = normal;
      const steps = g.portrait ? 9 : 14;
      const radius = this.radius * Math.sin(normal);
      for (let k = 0; k < 3; k++) {
        const time = 0.5 * k;
        const h = rig.theta + this.turnRate * 0.24 * time;
        const dist = radius * (1 + 0.047 * time);
        const tx = at.x + time * reach * travel.x,
          tz = at.z + time * reach * travel.z;
        const ty = at.y + time * reach * travel.y;
        const dx = Math.sin(h),
          dz = Math.cos(h);
        for (let j = 2; j <= steps; j++) {
          const r = (dist * j) / steps;
          const x = tx + dx * r,
            z = tz + dz * r;
          if (Math.abs(x) > ctx.box.halfW || Math.abs(z) > ctx.box.halfD) continue;
          const y = Math.max(ctx.terrain.height(x, z), g.mod.ledgeHeight(x, z), 0.04);
          const room = lerp(0.02, g.portrait ? 0.124 : 0.19, j / steps);
          limit = Math.min(limit, Math.atan2(r, y + room - ty));
        }
      }
      this.allowance = clamp(limit, 0.58, normal);
    }
    const to = this.allowance;
    if (this.returnAt <= 0 || to < rig.goal.phi)
      rig.goal.phi = lerp(rig.goal.phi, to, 1 - Math.exp(-dt * (to < rig.goal.phi ? 11 : 2.16)));
  }
  update(g, d, dt) {
    const rig = g.rig,
      cam = g.ctx.camera,
      target = g.focus;
    const close = g.portrait;
    // Paused interactions do not advance the physics clock. Recompose
    // around the requested orbit when the card or orientation changes.
    const { theta, phi } = dt ? rig : rig.goal;
    const pace = (rate) => 1 - Math.exp(-dt * rate);
    if (g.manual) {
      rig.target.lerp(target, pace(close ? 20 : 13));
      return;
    }
    const brace = folded(d);
    const moving = !g.reduced;
    // Follow the body through a bank. The bill passes through vertical
    // while grooming, when its horizontal bearing ceases to be useful.
    if (moving && dt > 0) {
      const facing = close ? g.bearing : d.heading;
      const side = clamp(Math.abs(g.relativeAngle), 0.733, 1.14) * this.side;
      const anticipation = 0.235 * clamp(turn(d.heading, this.lastHeading) / dt, -1.23, 1.23);
      this.lastHeading = d.heading;
      const offset = turn(facing + anticipation + side, rig.goal.theta);
      const slack = close ? 0.105 : 0.151;
      const goal = clamp((offset - clamp(offset, -slack, slack)) * 3, -1.52, 1.52);
      this.turnRate += clamp(goal - this.turnRate, -dt * 4.9, dt * 4.9);
      rig.goal.theta += this.turnRate * dt;
      this.elevation(g, d, dt);
    }
    const pose = silhouette(g, d);
    const half = Math.tan((cam.fov * Math.PI) / 360);
    const small = window.innerHeight <= 620 && cam.aspect > 1.4;
    const hx = half * cam.aspect * (small ? 0.619 : 0.829);
    const hy = half * Math.min(heightLimit(g), small ? 0.569 : close ? 0.719 : 0.738);
    const c = Math.cos(theta),
      s = Math.sin(theta),
      sn = Math.sin(phi),
      cs = Math.cos(phi);
    back.set(s * sn, cs, c * sn);
    right.set(c, 0, -s);
    up.crossVectors(back, right);
    // Intersect the constraints of both sides of the frustum, including
    // each landmark's depth. Nearer tips need more room than the far one.
    let left = Infinity,
      bottom = Infinity,
      top = -Infinity,
      end = -Infinity;
    for (let j = 0; j < (close ? pose.face : pose.n); j++) {
      const { v, r } = pose.marks[j];
      scratch.subVectors(v, target);
      const z = back.dot(scratch),
        x = right.dot(scratch),
        y = up.dot(scratch);
      left = Math.min(left, x - z * hx - r);
      end = Math.max(end, x + z * hx + r);
      bottom = Math.min(bottom, y - z * hy - r);
      top = Math.max(top, y + z * hy + r);
    }
    const base = flightRadius(g, d);
    const idealX = 0.5 * (left + end),
      idealY = 0.5 * (bottom + top);
    const amount = close ? 0.78 : 0.53 + 0.22 * brace;
    adjust
      .copy(right)
      .multiplyScalar(idealX * amount)
      .addScaledVector(up, idealY * amount);
    this.trim.lerp(adjust, dt ? pace(close ? 10 : 6) : 1);
    const dx = this.trim.dot(right),
      dy = this.trim.dot(up),
      dz = this.trim.dot(back);
    const fit = Math.max((end - dx) / hx, (dx - left) / hx, (top - dy) / hy, (dy - bottom) / hy) - dz;
    const range = Math.max(base, fit);
    // Slowly release surplus space instead of breathing with every beat.
    this.radius = dt ? lerp(this.radius, range, pace(range > this.radius ? 20 : close ? 4 : 1.72 + brace * 1.5)) : range;
    rig.goal.radius = this.radius;
    lead
      .subVectors(target, this.prev)
      .multiplyScalar(0.031 / Math.max(dt, 0.008))
      .clampLength(0, 0.055);
    this.prev.copy(target);
    target.add(this.trim);
    rig.goalTarget.copy(target);
    next.copy(target).add(lead);
    const near = rig.target.distanceToSquared(target) < rig.goal.radius * rig.goal.radius * 0.3;
    rig.target.lerp(next, pace(near ? (close ? 22 : 18) : 3));
  }
}
