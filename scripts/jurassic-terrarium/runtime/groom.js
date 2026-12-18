// Solve on the pitched bird before the support plane tilts the entire
// rig. The axes in the imported neck joints do not follow the horizon.
import { Vector3, Quaternion, MathUtils } from 'three';
const axis = new Vector3(),
  tmp = new Quaternion();
const head = new Vector3(),
  arm = new Vector3(),
  end = new Vector3(),
  tip = new Vector3(),
  joint = new Vector3(),
  aim = new Vector3(),
  swing = new Quaternion(),
  orientation = new Quaternion();
const { smoothstep } = MathUtils;
function bend(b, angle, x, y, z) {
  axis.set(x, y, z).applyQuaternion(b.getWorldQuaternion(tmp).invert());
  b.rotateOnAxis(axis, angle);
}

// Work in the plane of the feet. seat() applies the slope after the
// pose solve, so undo it on the target vector before computing angles.
const eye = new Vector3(),
  sight = new Vector3(),
  path = new Vector3();
function direction(f, o) {
  o.headBone.getWorldPosition(sight).sub(eye);
  if (f.perch.base) sight.applyQuaternion(tmp.copy(f.perch.base.rotation).invert());
  const h = Math.atan2(sight.x, sight.z) - f.heading;
  return Math.atan2(Math.sin(h), Math.cos(h));
}
function bearing(f) {
  const perch = f.perch;
  eye.set(0.105 * Math.sin(f.heading), 0.218, 0.105 * Math.cos(f.heading));
  if (perch.base) {
    eye.applyQuaternion(perch.base.rotation);
    eye.y += perch.base.offset;
  }
  eye.add(f.pos);
}
function choose(f, act) {
  bearing(f);
  const mod = f.mod;
  let best = 0;
  for (const o of mod.dinos) {
    if (o === f || !o.headBone || !o.root.visible || o.leaving) continue;
    const yaw = direction(f, o),
      dist = sight.length();
    if (Math.abs(yaw) > 1.29 || dist > 5.7 || dist < 0.46 || Math.abs(sight.y) > dist * 0.77) continue;
    const score = ((o.sp.flyer ? 1.42 : o.sp.predator ? 1.12 : 1) * (1 - 0.19 * Math.abs(yaw))) / (dist + 0.47);
    if (score <= best) continue;
    const target = o.headBone.getWorldPosition(head);
    let clear = true;
    for (let t = 0.22; t < dist - 0.15; t += 0.19) {
      const { x, y, z } = path.lerpVectors(eye, target, t / dist);
      if (Math.max(mod.ctx.terrain.height(x, z), mod.ledgeHeight(x, z)) > y) {
        clear = false;
        break;
      }
    }
    if (clear) {
      act.target = o;
      best = score;
    }
  }
}
function track(f, act, dt) {
  const o = act.target;
  if (!o) return;
  bearing(f);
  const yaw = direction(f, o);
  const pitch = -Math.atan2(sight.y, Math.hypot(sight.x, sight.z));
  if (Math.abs(yaw) > 1.54 || sight.lengthSq() > 42 || o.leaving || !o.root.visible || !f.mod.dinos.includes(o)) {
    act.target = null;
    return;
  }
  const drag = 1 - Math.exp(-dt * 8);
  const follow = (v, goal) => (v === undefined ? goal : v + MathUtils.clamp((goal - v) * drag, -dt * 1.91, dt * 1.91));
  act.yaw = follow(act.yaw, MathUtils.clamp(yaw, -1.29, 1.29));
  act.pitch = follow(act.pitch, MathUtils.clamp(pitch, -0.54, 0.83));
}

function glance(f, act, weight) {
  const { neck1, neck2, neck3, head } = f.bill;
  const yaw = act.yaw ?? act.side * (1.03 + 0.088 * Math.sin(act.t * 5.48));
  const pitch = act.pitch ?? 0.34 - 0.13 * Math.cos(act.t * 4.28);
  const c = Math.cos(f.heading),
    s = Math.sin(f.heading);
  const angle = yaw * weight,
    tilt = (pitch - 0.23) * weight;
  bend(neck1, 0.18 * angle, 0, 1, 0);
  bend(neck1, 0.14 * tilt - 0.05 * weight, c, 0, -s);
  bend(neck2, 0.236 * angle, 0, 1, 0);
  bend(neck2, 0.21 * tilt + 0.04 * weight, c, 0, -s);
  bend(neck3, 0.264 * angle, 0, 1, 0);
  bend(neck3, 0.24 * tilt, c, 0, -s);
  // Complete the turn using the true axis of the bill. The glide
  // animation still contributes its small roll and breathing motion.
  head.getWorldQuaternion(orientation);
  tip.set(0, 0, 1).applyQuaternion(f.beak.orientation).applyQuaternion(orientation);
  const h = f.heading + yaw;
  aim.set(Math.sin(h) * Math.cos(pitch), -Math.sin(pitch), Math.cos(h) * Math.cos(pitch));
  swing.setFromUnitVectors(tip, aim).multiply(orientation);
  swing.premultiply(head.parent.getWorldQuaternion(tmp).invert());
  head.quaternion.slerp(swing, weight);
}
export function groom(f, act) {
  if (!act) return;
  const b = f.bill,
    t = Math.min(1, act.t / act.len),
    side = act.side;
  const c = Math.cos(f.heading),
    s = Math.sin(f.heading);
  const weight = act.weight ?? 1;
  const e = smoothstep(t, 0, 0.297) * (1 - smoothstep(t, 0.719, 1)) * weight;
  const look = (bone, dx, dy) => {
    bend(bone, dx * side * e, 0, 1, 0);
    bend(bone, dy * e, c, 0, -s);
  };
  if (act.kind === 'look') return glance(f, act, e);
  const bob = Math.sin((act.rate ?? 14) * act.t);
  look(b.neck1, 0.24, -0.407 + 0.059 * bob);
  look(b.neck2, 0.34, 0.396);
  look(b.neck3, 0.437, 1.071 + 0.012 * bob);
  const hand = side > 0 ? b.handL : b.handR;
  const finger = side > 0 ? b.wingfinger1L : b.wingfinger1R;
  hand.getWorldPosition(arm);
  finger.getWorldPosition(end);
  b.head.getWorldPosition(head);
  // Follow the front edge of the long metacarpal to the point the bill
  // can reach. The bill stays rigid. Flexing the neck moves the contact.
  b.jaw.localToWorld(tip.copy(f.beak.brush));
  const reach = tip.sub(head).length(),
    scale = f.model.scale.x;
  arm.sub(end).normalize();
  const forward = 0.0291 + 0.023 * (1 - smoothstep(t, 0.265, 0.346) + smoothstep(t, 0.644, 0.715));
  end.x += scale * (s * forward + side * c * 0.012);
  end.z += scale * (c * forward - side * s * 0.012);
  joint.subVectors(head, end);
  const along = joint.dot(arm);
  const near = Math.sqrt(Math.max(0, reach * reach - joint.lengthSq() + along * along));
  aim
    .copy(end)
    .addScaledVector(arm, along - near)
    .sub(head)
    .normalize();
  swing.setFromUnitVectors(tip.normalize(), aim);
  b.head.parent.getWorldQuaternion(tmp);
  swing.multiply(b.head.getWorldQuaternion(orientation)).premultiply(tmp.invert());
  b.head.quaternion.slerp(swing, smoothstep(t, 0.055, 0.338) * (1 - smoothstep(t, 0.666, 0.956)) * weight);
}
// Keep a single clock for the glance, the cervical bend and each nip.
// If startled, lift the bill free during the crouch before pushing off.
export function advanceGroom(f, dt, rand) {
  const p = f.perch;
  if (!p) return;
  if (f.state === 'perch' || (f.state === 'takeoff' && !p.u)) {
    const decay = Math.exp(-dt * 11);
    f.eyeX = (f.eyeX || 0) * decay;
    f.eyeY = (f.eyeY || 0) * decay;
  }
  if (f.state !== 'perch') {
    if (p.act) {
      p.act.weight = 1 - smoothstep(p.spring ?? 0, 0, 0.384);
      if (p.act.weight <= 0) p.act = null;
    }
    return;
  }
  p.preen -= dt;
  if (p.preen <= 0 && !p.act && !(f.croakT > 0)) {
    const len = 2.2 + rand() * 1.5;
    const side = rand() < 0.5 ? -1 : 1;
    const kind = rand() < 0.65 - 0.14 * (f.mind?.curious ?? 0.5) ? 'preen' : 'look';
    p.act = { t: 0, len, side, kind, rate: 12.32 + 2.28 * (f.mind?.temper ?? 0.5) + 0.97 * (len - 2.2) };
    if (kind === 'look') choose(f, p.act);
  }
  if (p.act) {
    const a = p.act;
    a.t += dt;
    if (a.kind === 'look') track(f, a, dt);
    const t = a.t / a.len;
    const lead = smoothstep(t, 0, 0.074) * (1 - smoothstep(t, 0.67, 0.893));
    const settle = 1 - 0.66 * smoothstep(t, 0.075, 0.32);
    f.eyeX = (a.yaw ?? a.side) * 0.184 * lead * settle;
    f.eyeY = (a.kind === 'preen' ? -0.103 : -0.24 * ((a.pitch ?? 0.33) - 0.23)) * lead;
    if (p.act.t >= p.act.len) {
      p.act = null;
      p.preen = 2.5 + rand() * 5;
    }
  }
}
