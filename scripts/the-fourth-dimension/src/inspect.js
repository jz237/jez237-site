// An optional hand lens for visitors standing beside a study. The lens
// follows a reversible path in the court. No model swaps or camera cuts.
import { V, Q, facing, smooth, mix, clamp, Y } from './math.js';
import { contact } from './contact.js';
export const plates = {
  vernier: {
    far: [8.1, 3.878, -1.899],
    near: [0.319, 0.738, 0.743],
    eye: [0.039, 0.067, 0.07],
    look: [0.129, 1.115, 0.189],
    d: 0,
    wide: 48,
    mid: 53,
    macro: 42,
  },
  winch: {
    far: [-7.327, 4.068, -4.584],
    near: [0.677, 0.471, 0.763],
    eye: [0.057, 0.044, 0.126],
    look: [-0.134, 1.145, 0.237],
    d: 0.2,
    wide: 49,
    mid: 51,
    macro: 43,
  },
  fossil: {
    far: [6.448, 3.32, 4.433],
    near: [0.223, 0.675, 0.699],
    eye: [0.026, 0.061, 0.144],
    look: [0.166, 1.139, 0.04],
    d: 0,
    wide: 48,
    mid: 52,
    macro: 44,
  },
};
export function nearby(room, pose) {
  if (room.id !== 'C') return null;
  const f = V(0, 0, -1).applyQuaternion(pose.q);
  for (const s of room.studies) {
    const d = V(...s.p)
      .addScaledVector(Y, 1.15)
      .sub(pose.p);
    const range = d.length();
    if (range < 1.08 || (range < 2.712 && d.dot(f) > 0.45 * range)) return s;
  }
  return null;
}
function clear(r, p, q) {
  if (r.gates.some((g) => g.hit(p, q, -0.044) || g.hit(q, p, -0.044))) return false;
  const n = Math.max(1, Math.ceil(p.distanceTo(q) / 0.023)),
    v = V();
  for (let i = 1; i <= n; i++) {
    v.lerpVectors(p, q, i / n);
    if (contact(r, v, v, 0.044, false)) return false;
  }
  return true;
}
function route(room, pose, s, e) {
  const p = pose.p.clone(),
    top = V(...s.p).addScaledVector(Y, 1.965);
  const high = p.clone().setY(Math.max(1.962, p.y));
  const variants = [
    [p, e],
    [p, top, e],
    [p, high, e],
    [p, high, top, e],
  ];
  // When the visitor is below a cornice, admit a rising, outboard path.
  for (const side of [1, -1]) {
    const d = p.clone().sub(top).setY(0).normalize();
    const around = top.clone().addScaledVector(d.applyAxisAngle(Y, side * 0.745), 0.866);
    variants.push([p, around, e], [p, around, top, e]);
  }
  return variants.find((path) => path.every((q, i) => !i || clear(room, path[i - 1], q)));
}
// Optional re-framing from *any* point in the gallery. Stay on the
// visitor's side of the solid and keep the laboratory panel clear of it.
export function instrumentView(walk, unit, occlusion) {
  const a = walk.pose,
    r = walk.rooms.O,
    p = a.p.clone(),
    q = a.q.clone(),
    fov = a.fov,
    focus = a.focus || 4;
  const radial = p.clone().setY(0);
  if (radial.lengthSq() < 0.017) radial.set(0, 0, 1);
  const center = V(0, 4.92, 0),
    eye = radial.normalize().multiplyScalar(8.41).setY(4.36);
  if (!clear(r, p, eye)) return null;
  const aim = facing(eye, center).multiply(Q(Y, -0.83 * occlusion));
  const time = Math.max(1.25, q.angleTo(aim) * 1.05, Math.sqrt(p.distanceTo(eye)) * 1.25);
  const plan = unit.plan || 0,
    scale = unit.scale;
  walk.walking = false;
  walk.lifted = true;
  walk.snap = false;
  walk.vel.setScalar(0);
  let elapsed = 0;
  return {
    frame(w, dt, gentle) {
      elapsed += dt * (gentle ? 0.64 : 1);
      const u = smooth(0, time, elapsed);
      a.p.lerpVectors(p, eye, u);
      a.q.copy(q).slerp(aim, u);
      a.fov = mix(fov, 63, u);
      a.focus = mix(focus, eye.distanceTo(center), u);
      if (plan && unit.plan > 0) {
        unit.plan = plan * (1 - u);
        unit.scale = mix(scale, 1.51, u);
      }
      w.record();
      if (elapsed >= time) w.inspect = null;
      return a;
    },
  };
}
export class Loupe {
  static start(walk, study) {
    const { pose, rooms } = walk,
      r = rooms[pose.room],
      v = plates[study.id];
    const root = V(...study.p);
    const mid = root.clone().addScaledVector(Y, 1.079 + v.d),
      macro = root.clone().add(V(...v.look));
    const reach = mid.clone().add(V(...v.near)),
      eye = macro.clone().add(V(...v.eye));
    const path = route(r, pose, study, reach);
    if (!path || !clear(r, reach, eye)) return null;
    const L = new Loupe();
    Object.assign(L, {
      study,
      mid,
      reach,
      eye,
      macro,
      v,
      path,
      at: 0,
      dir: 1,
      base: pose.q.clone(),
      lens: pose.fov,
      floor: walk.walking,
      lifted: walk.lifted,
      y: walk.y,
      focus: pose.focus,
      begin: 0,
    });
    for (let i = 1; i < path.length; i++) {
      const prev = path[i - 1],
        p = path[i];
      L.begin += 0.226 + prev.distanceTo(p) * 0.703;
    }
    L.arrive = Math.max(L.begin, 1.42, L.base.angleTo(facing(reach, mid)) * 0.91);
    L.end = L.arrive + 0.24 + 1.94;
    walk.walking = false;
    walk.snap = false;
    walk.vel.setScalar(0);
    walk.lifted = true;
    return L;
  }
  frame(walk, dt, gentle) {
    const { pose } = walk;
    const { path, mid, macro, reach, eye, v } = this;
    this.at = clamp(this.at + this.dir * dt * (gentle ? 0.629 : 1), 0, this.end);
    const step = this.at / this.arrive;
    if (this.at <= this.arrive) {
      let d = step * this.begin;
      for (let j = 1; j < path.length; j++) {
        const a = path[j - 1],
          b = path[j],
          h = 0.226 + a.distanceTo(b) * 0.703;
        if (d < h || j === path.length - 1) {
          pose.p.lerpVectors(a, b, smooth(0, h, d));
          break;
        }
        d -= h;
      }
      const ratio = smooth(0, 1, step);
      pose.q.copy(this.base).slerp(facing(reach, mid), ratio);
      pose.fov = mix(this.lens, v.mid, ratio);
      pose.focus = mix(this.focus || 4, reach.distanceTo(mid), ratio);
    } else {
      // Log-distance close-in. Keep the part being inspected centred as
      // the last few centimetres occupy more and more of the image.
      const k = smooth(this.arrive + 0.24, this.end, this.at);
      const u = (1 - Math.pow(0.09, k)) / 0.91;
      const target = mid.clone().lerp(macro, u);
      pose.p.lerpVectors(reach, eye, u);
      pose.q.copy(facing(pose.p, target));
      pose.fov = mix(v.mid, v.macro, k);
      pose.focus = pose.p.distanceTo(target);
    }
    walk.record();
    if (this.at === 0 && this.dir < 0) {
      walk.inspect = null;
      walk.walking = this.floor;
      walk.lifted = this.lifted;
      walk.y = this.y;
      pose.focus = this.focus;
    }
    return pose;
  }
}
