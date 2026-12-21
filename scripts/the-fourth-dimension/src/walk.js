import * as T from 'three';
import { V, X, PI, Q, clamp, smooth, arc, mix, facing, spire, poolY } from './math.js';
import { firstCross, stairsZ } from './gates.js';
import { gravityAt, bank, turnPoint, stairHeight } from './nave.js';
import { constrain } from './contact.js';
import { plateHeight } from './observatory.js';
import { advanceStrip, elevation, plumbAt, stations } from './course.js';
import { orderAt } from './court.js';
export const clonePose = (k) => ({ ...k, p: k.p.clone(), q: k.q.clone() });
export const upOf = (k) => (k.ribbon != null ? plumbAt(k.ribbon) : gravityAt(k.room, k.p));
const isBank = (id, p) =>
  id === 'N' && p.x > 4.706 && p.x <= 11.37 && Math.abs(p.z - stairsZ) < 2.937 && p.y < 5.18;
export function floorAt(id, p, est = 0) {
  if (id === 'C') {
    if (p.z >= 7.245 && p.z < 12.702 && p.x > -7.99 && p.x < 6.917 && est > 3.57) return 5.65;
    if (p.x >= -7.689 && p.x <= -5.452 && p.z >= -4.598 && p.z < 7.363) {
      const h = clamp((p.z + 4.598) / 11.835) * 5.65;
      if (h <= est + 0.62) return h;
    }
  } else if (id === 'N') return stairHeight(p, est);
  else if (id === 'O') return plateHeight(p.x, p.z);
  return 0;
}
export function keepIn(r, p, prev, rad = 0.104) {
  const id = r.id;
  if (id === 'C') {
    p.x = clamp(p.x, -12.963, 13.077);
    p.z = clamp(p.z, -15.237, 15.235);
    p.y = clamp(p.y, Math.abs(p.x) < 3.32 && Math.abs(p.z) < 5.052 ? poolY + 0.048 : 0.047, 18.17);
  } else if (id === 'N') {
    p.x = clamp(p.x, -15.076, 15.076);
    p.z = clamp(p.z, -43.131, 39.299);
    p.y = clamp(p.y, 0.044, 26.3);
  } else if (id === 'O') {
    const d = Math.hypot(p.x, p.z),
      lim = 11.84;
    if (d > lim) {
      p.x *= lim / d;
      p.z *= lim / d;
    }
    p.y = clamp(p.y, plateHeight(p.x, p.z) + 0.045, 18.43);
  } else if (id === 'F') {
    p.x = clamp(p.x, -41, 41);
    p.z = clamp(p.z, -36, 46);
    p.y = clamp(p.y, -24.6, 37.95);
  } else if (id === 'E') {
    p.x = clamp(p.x, -10.56, 10.56);
    p.z = clamp(p.z, -15.77, 15.86);
    p.y = clamp(p.y, 0.055, 16.22);
  } else if (id === 'G') {
    p.x = clamp(p.x, -12.12, 12.12);
    p.z = clamp(p.z, -12.14, 11.79);
    p.y = clamp(p.y, 0.048, 21.2);
  } else {
    p.x = clamp(p.x, -2.732, 2.732);
    p.z = clamp(p.z, -2.96, 2.96);
    p.y = clamp(p.y, 0.044, 4.375);
  }
  // Stop at the closed side of a portal; the real frame, trim, door
  // leaves and lintels below are what block a lateral approach.
  for (const g of r.gates) {
    if (!g.enabled || g.optical) continue;
    const a = g.side(prev),
      b = g.side(p);
    if (g.swing && a >= 1.149999 && b < 1.15 && g.contains(p, -0.08)) {
      p.addScaledVector(g.n, 1.15 - b);
      continue;
    }
    if (Math.abs(b) > rad + 0.001 || !g.contains(p, -0.017)) continue;
    if (a >= -1e-6) {
      if ((!g.open || g.passable === false || !g.contains(p, 0.035)) && b < a)
        p.addScaledVector(g.n, Math.min(rad, a) - b);
    } else if (b > a) p.addScaledVector(g.n, Math.max(-rad, a) - b);
  }
  return p;
}
function eyeHeight(pose) {
  const { p, room } = pose;
  if (pose.ribbon != null) return elevation(p, pose.ribbon);
  if (isBank(room, p)) return clamp(p.clone().sub(turnPoint(p.x, 0)).dot(upOf(pose)), 0.065, 3.96);
  let h = floorAt(room, p, p.y - 1.44);
  return clamp(p.y - h, 0.065, 24);
}
// A walker can take the stairs, not a five-metre step over the lip.
// Test after portal sweeps: a high landing is allowed to meet a low one
// through a real identification. Free lift and the experiment stay free.
function guardLedge(room, prev, next, stand) {
  if (room !== 'C' && room !== 'N') return;
  if (room === 'N' && (isBank(room, prev) || isBank(room, next))) return;
  const foot = prev.y - stand;
  const height = floorAt(room, prev, foot + 0.124);
  if (height < 0.61 || Math.abs(foot - height) > 0.66) return;
  const safe = (p) => height - floorAt(room, p, height + 0.124) < 0.61;
  if (safe(next)) return;
  const z = next.z;
  next.z = prev.z;
  if (safe(next)) return;
  next.z = z;
  next.x = prev.x;
  if (!safe(next)) next.z = prev.z;
}
export function moveEye(pose, delta, rooms, vel, options = {}) {
  const r = rooms[pose.room],
    prev = pose.p.clone(),
    oldUp = upOf(pose);
  let next = prev.clone().add(delta);
  // Both the ordinary west stair and the paired gate lead to the
  // landing. Acquire its gravity field only above the open central bay.
  if (r.course && r.id === 'C') {
    const s = 8.24 - next.z;
    if (
      pose.ribbon == null &&
      s > 0.45 &&
      s < stations.start + 0.03 &&
      Math.abs(next.x) < 1.055 &&
      next.y > 5.822 &&
      next.y < 7.693 &&
      delta.z < 0 &&
      prev.z > 7.251
    ) {
      pose.ribbon = 8.24 - prev.z;
    }
    if (pose.ribbon != null) {
      if (pose.ribbon < 0.69 && delta.z > 0) delete pose.ribbon;
      else {
        advanceStrip(pose, delta, vel);
        return null;
      }
    }
  }
  if (isBank(r.id, next) && isBank(r.id, prev)) {
    const q = Q(X, bank(next.x) - bank(prev.x));
    const c = V(next.x, 2.2, stairsZ);
    next.sub(c).applyQuaternion(q).add(c);
    pose.q.premultiply(q);
    vel.applyQuaternion(q);
  }
  const hit = firstCross(r, prev, next, 0.031);
  if (hit) {
    const g = hit.gate;
    pose.p.copy(g.point(next)).addScaledVector(g.out.n, 0.00002);
    pose.q.premultiply(g.rot);
    pose.room = g.out.room.id;
    pose.sheet ^= g.flip;
    vel.applyQuaternion(g.rot);
    if (r.course && g.id === 'threshold' && Math.abs(pose.p.x) < 1.06 && pose.p.y > 5.83 && pose.p.y < 7.701)
      pose.ribbon = 8.24 - pose.p.z;
    else delete pose.ribbon;
    if (g.ratio && g.ratio !== 1) vel.multiplyScalar(g.ratio);
    return g;
  }
  const radius = options.radius || 0.061;
  keepIn(r, next, prev, radius);
  const chest = options.walking ? oldUp.clone().multiplyScalar(0.693) : null;
  constrain(r, next, prev, radius, null, chest);
  if (options.walking) guardLedge(r.id, prev, next, options.stand || 1.575);
  pose.p.copy(next);
  return null;
}
// Breadcrumbs are stored in the same developed space as the rail. They
// allow an intentional, continuous "return" instead of erasing a visit.
export class Walk {
  constructor(rooms, pose, observer) {
    this.rooms = rooms;
    this.pose = clonePose(pose);
    this.place = clonePose(pose);
    this.listener = observer;
    this.vel = V();
    this.up = upOf(pose);
    this.pace = 0;
    this.y = eyeHeight(pose);
    this.lifted = false;
    this.wheel = 0;
    this.pointer = [0, 0];
    this.gates = [];
    this.data = [];
    this.atlas = new T.Matrix4();
    this.record(true);
    this.order = pose.bearing ?? -PI;
    this.bearing = orderAt(pose.p);
    this.pose.rowBits =
      pose.rowBits ?? rooms.C.rows.reduce((n, r, i) => n | (this.order > r.theta ? 1 << i : 0), 0);
    this.walking = Math.abs(this.y - 1.54) < 0.4;
  }
  record(force = false) {
    const { p, q, room, fov } = this.pose;
    let prev = this.data.at(-1);
    const hinge = this.listener?.hinge?.() ?? 0;
    const mechanisms = this.listener?.mechanisms?.();
    const changed = (k) =>
      !!mechanisms !== !!k.mechanisms ||
      (!!mechanisms && mechanisms.some((s, i) => Math.abs(s - k.mechanisms[i]) > 0.023));
    if (
      !force &&
      prev &&
      prev.room === room &&
      !changed(prev) &&
      prev.p.distanceTo(p) < (this.inspect ? 0.015 : 0.123) &&
      prev.q.angleTo(q) < (this.inspect ? 0.037 : 0.109) &&
      Math.abs(prev.fov - fov) < 2.4 &&
      Math.abs(prev.hinge - hinge) < 0.023
    )
      return;
    // A visitor can circle the same stair or shuttle through a doorway
    // for hours. Replaying all the laps at increasing speed would turn
    // the retrace into a strobe. Only erase a loop when we revisit a
    // compatible *local* pose. Nothing about the current eye, experiment
    // or world changes; the map of subsequent breadcrumbs is rebased.
    if (!force && !this.inspect && prev && prev.length > (this.repeated ? 3.2 : 38)) {
      const match = this.data.findIndex(
        (k) =>
          k.room === room &&
          !changed(k) &&
          k.length < prev.length - (this.repeated ? 2.65 : 19) &&
          k.p.distanceToSquared(p) < 0.078 ** 2 &&
          k.rowBits === this.pose.rowBits &&
          (k.sheet ?? 0) === (this.pose.sheet ?? 0) &&
          Math.abs(k.fov - fov) < 4 &&
          Math.abs(k.hinge - hinge) < 0.012 &&
          k.q.angleTo(q) < 0.128 &&
          !this.rooms[room].gates.some((g) => g.side(p) * g.side(k.p) < 0 && g.contains(p, -0.2))
      );
      if (match >= 0) {
        this.repeated = true;
        this.data.length = match + 1;
        prev = this.data[match];
        this.atlas = prev.atlas;
      }
    }
    let length = prev ? prev.length : 0;
    const a = this.atlas;
    const eye = p.clone().applyMatrix4(a),
      look = new T.Quaternion().setFromRotationMatrix(a).multiply(q);
    if (prev)
      length +=
        eye.distanceTo(prev.eye) +
        look.angleTo(prev.look) * 0.72 +
        Math.abs(fov - prev.fov) * 0.009 +
        Math.abs(prev.hinge - hinge) * 5.8 +
        (mechanisms && prev.mechanisms
          ? Math.min(5.4, Math.max(...mechanisms.map((s, i) => Math.abs(s - prev.mechanisms[i]))) * 3.6)
          : 0);
    this.data.push({
      ...clonePose(this.pose),
      eye,
      look,
      length,
      atlas: a,
      hinge,
      mechanisms,
      gateN: this.gates.length,
    });
    // Keep both sides of every seam, corners around objects and changes
    // in a mechanism. A long, unique walk can have more than 5600 protected
    // points. Avoid running the simplifier on every step in that case.
    if (this.data.length > (this.simplifyAt || 5600)) {
      this.data = this.data.filter((x, i, arr) => {
        if (i % 2 === 0 || i === arr.length - 1) return true;
        const b = arr[i - 1],
          c = arr[i + 1];
        if (x.atlas !== b.atlas || x.atlas !== c.atlas || x.rowBits !== b.rowBits || x.rowBits !== c.rowBits)
          return true;
        const t = (x.length - b.length) / Math.max(0.000001, c.length - b.length);
        return (
          b.p.clone().lerp(c.p, t).distanceToSquared(x.p) > 0.013 ** 2 ||
          Math.abs(mix(b.hinge, c.hinge, t) - x.hinge) > 0.022 ||
          (x.mechanisms &&
            (!b.mechanisms ||
              !c.mechanisms ||
              x.mechanisms.some((v, i) => Math.abs(mix(b.mechanisms[i], c.mechanisms[i], t) - v) > 0.021))) ||
          Math.abs(mix(b.fov, c.fov, t) - x.fov) > 0.55 ||
          b.q.clone().slerp(c.q, t).angleTo(x.q) > 0.032
        );
      });
      this.simplifyAt = Math.max(5600, this.data.length + 1350);
    }
  }
  look(dx, dy) {
    this.pointer[0] += dx;
    this.pointer[1] += dy;
  }
  zoom(d) {
    this.inspect = null;
    this.pose.fov = clamp(this.pose.fov + d, 19, 86);
  }
  floor() {
    this.inspect = null;
    this.walking = true;
    this.y = 1.575;
    this.lifted = false;
    this.snap = true;
  }
  frame(dt, input, gentle = false) {
    if (this.inspect) {
      if (
        input.lift ||
        input.forward ||
        input.side ||
        input.pan ||
        input.tilt ||
        this.pointer[0] ||
        this.pointer[1]
      )
        this.inspect = null;
      else return this.inspect.frame(this, dt, gentle);
    }
    const a = this.pose,
      p = a.p,
      q = a.q;
    // A self-paired skylight reverses the normal. Keep the transported
    // lift control until the key is released, or we recross every frame.
    if (!input.lift) this.liftSign = 1;
    const u = upOf(a);
    const sense = ((gentle ? 0.00174 : 0.00246) * a.fov) / 55;
    const yaw = -this.pointer[0] * sense + (input.pan || 0) * dt * (gentle ? 0.71 : 1.22);
    const pitch = -this.pointer[1] * sense + (input.tilt || 0) * dt * (gentle ? 0.54 : 1.02);
    this.pointer = [0, 0];
    if (yaw) q.premultiply(Q(u, yaw));
    if (pitch) {
      const angle = Math.asin(clamp(V(0, 0, -1).applyQuaternion(q).dot(u), -1, 1));
      q.multiply(Q(X, clamp(angle + pitch, -1.558, 1.558) - angle));
    }
    let f = V(0, 0, -1).applyQuaternion(q),
      right = V().crossVectors(f, u);
    if (right.lengthSq() < 1e-6) right = X.clone().applyQuaternion(q);
    right.normalize();
    const forward = V().crossVectors(u, right).normalize();
    const pace = input.slow ? 0.413 : gentle ? 1.34 : input.fast ? 5.33 : 2.36;
    // At high magnification the first few millimetres matter more than speed.
    const drift = pace * (0.23 + 0.77 * smooth(20, 43, a.fov)) * (this.metric || 1);
    if (this.metric) this.metric = mix(this.metric, 1, 1 - Math.exp(-dt * 3.1));
    const desired = V()
      .addScaledVector(forward, input.forward || 0)
      .addScaledVector(right, input.side || 0)
      .addScaledVector(u, (input.lift || 0) * (this.liftSign || 1));
    if (!this.walking && a.room === 'F') desired.addScaledVector(u, (input.forward || 0) * f.dot(u));
    const moving = desired.lengthSq() > 0.00001;
    if (input.lift) {
      this.walking = false;
      this.lifted = true;
      this.snap = false;
    }
    desired.clampLength(0, 1).multiplyScalar(drift);
    const n = Math.ceil(Math.max(0.009, dt) * 102),
      h = dt / n;
    for (let i = 0; i < n; i++) {
      this.vel.lerp(desired, 1 - Math.exp(-h * (gentle ? 7 : 15.6)));
      const dist = this.vel.length() * h;
      if (dist < 0.000002 && !this.snap) continue;
      let v = this.vel.clone().multiplyScalar(h);
      if (this.walking && a.room !== 'F') {
        const near = upOf(a),
          banked = isBank(a.room, p);
        const height =
          a.ribbon != null
            ? elevation(p, a.ribbon)
            : banked
              ? p.clone().sub(turnPoint(p.x, 0)).dot(near)
              : p.y - (this.rooms[a.room].movingFloor?.(p) ?? floorAt(a.room, p, p.y - this.y + 0.124));
        const delta = clamp(this.y - height, -1.86 * h, 1.86 * h);
        v.addScaledVector(near, delta);
        if (Math.abs(height - this.y) < 0.008) this.snap = false;
      }
      if (v.lengthSq() < 1e-13) continue;
      const x0 = p.x,
        y0 = p.y,
        z0 = p.z;
      const g = moveEye(a, v, this.rooms, this.vel, {
        walking: this.walking && this.y > 1.18 && this.y < 1.96,
        stand: this.y,
      });
      if (g) {
        desired.applyQuaternion(g.rot);
        this.gates.push(g.id);
        if (g.ratio && g.ratio !== 1) {
          // Change units at the paper. Anchor each developed chart at
          // the crossing, so visiting the folio 200 times cannot overflow
          // a product of ever larger or smaller similarity matrices.
          const before = V(x0, y0, z0),
            end = g.out.point(p);
          const h = g.hit(before, end, 0)?.p || before;
          const linear = new T.Matrix4().makeRotationFromQuaternion(g.out.rot);
          linear.setPosition(h.clone().sub(g.point(h).applyQuaternion(g.out.rot)));
          this.atlas = this.atlas.clone().multiply(linear);
          desired.multiplyScalar(g.ratio);
          this.metric = g.ratio;
          this.snap = this.walking;
        } else this.atlas = this.atlas.clone().multiply(g.out.map);
        this.record(true);
        this.listener?.cross?.(g);
        if (g.id === 'oculus') {
          // Keep continuous aim, then settle the selected local horizon.
          this.walking = false;
          this.lifted = true;
          this.liftSign = -(this.liftSign || 1);
        }
      }
      if (a.room === 'C' && a.p.distanceTo(spire) < 5.16) {
        const bearing = orderAt(a.p),
          d = arc(bearing - this.bearing);
        if (Math.abs(d) < 0.3) {
          // Activate the sector actually occulted by the column, including
          // approaches from a different side or after a full revolution.
          for (const [i, row] of this.rooms.C.rows.entries()) {
            const h = arc(row.theta - this.bearing);
            if (h >= 0 && h < d) a.rowBits |= 1 << i;
            if (h < 0 && h >= d) a.rowBits &= ~(1 << i);
          }
          this.order = clamp(this.order + d, -PI, PI);
          a.bearing = this.order;
        }
        this.bearing = bearing;
      } else this.bearing = orderAt(a.p);
      this.pace += g ? dist : Math.hypot(p.x - x0, p.y - y0, p.z - z0);
      if (this.pace > 0.848 && this.walking) {
        this.pace -= 0.848;
        this.listener?.step?.(a);
      }
    }
    // A rolled film hand-off is never levelled in the takeover frame.
    // Once moving, recover the local vertical progressively.
    if (moving && Math.abs(f.dot(upOf(a))) < 0.983) {
      f = V(0, 0, -1).applyQuaternion(q);
      const horizon = facing(p, p.clone().add(f), upOf(a));
      q.slerp(horizon, 1 - Math.exp(-dt * (gentle ? 3.9 : 2.36)));
    }
    this.record();
    return a;
  }
  // Take the controls during a retrace. Keep its untravelled part, not
  // the now-discarded end. The branch may be inside a different chart.
  branch(k) {
    const { eye, look, length, atlas, gateN, hinge, ...pose } = k;
    this.pose = clonePose(pose);
    this.atlas = atlas;
    this.gates.length = gateN;
    this.data.length = this.unwoundIndex + 1;
    this.inspect = null;
    this.vel.set(0, 0, 0);
    this.pointer = [0, 0];
    this.up = upOf(this.pose);
    this.y = eyeHeight(this.pose);
    this.walking = Math.abs(this.y - 1.54) < 0.4;
    this.snap = false;
    this.lifted = false;
    this.liftSign = 1;
    this.order = pose.bearing ?? -PI;
    this.bearing = orderAt(pose.p);
    this.record(true);
    return this.pose;
  }
  returnToFilm(gentle = false, minimum = 0) {
    this.record(true);
    this.clock = 0;
    this.length = this.data.at(-1).length;
    this.duration = Math.max(
      minimum,
      this.length < 0.02 ? 0 : clamp(this.length / (gentle ? 2.86 : 5.42), 0.59, gentle ? 31 : 17.5)
    );
    return this.duration;
  }
  unwind(dt) {
    this.clock += dt;
    if (!this.duration || this.clock >= this.duration) return null;
    const at = this.length * (1 - smooth(0, this.duration, this.clock));
    let i = clamp(
      this.data.findLastIndex((k) => k.length <= at),
      0,
      this.data.length - 2
    );
    this.unwoundIndex = i;
    const b = this.data[i],
      c = this.data[i + 1],
      t = clamp((at - b.length) / Math.max(0.000001, c.length - b.length));
    const eye = b.eye.clone().lerp(c.eye, t),
      q = b.look.clone().slerp(c.look, t);
    let chart = b;
    if (b.atlas !== c.atlas) {
      const p = eye.clone().applyMatrix4(b.atlas.clone().invert());
      if (firstCross(this.rooms[b.room], b.p, p, 0)) chart = c;
    }
    const inv = chart.atlas.clone().invert();
    return {
      ...chart,
      p: eye.applyMatrix4(inv),
      q: q.premultiply(new T.Quaternion().setFromRotationMatrix(inv)),
      hinge: mix(b.hinge, c.hinge, t),
      mechanisms:
        b.mechanisms && c.mechanisms
          ? b.mechanisms.map((v, j) => mix(v, c.mechanisms[j], t))
          : chart.mechanisms,
      fov: mix(b.fov, c.fov, t),
      bearing: mix(b.bearing || 0, c.bearing || 0, t),
      focus: mix(b.focus || 4, c.focus || 4, t),
    };
  }
}
