// A joint isn't a footprint. A rex has a long third toe, and a sauropod's
// wrist is well above its pad. Find the supporting edge in the actual bind
// pose once, before either the clips or the detail switch run.
import { Vector3, Quaternion } from 'three';

const P = new Vector3(),
  F = new Vector3(),
  U = new Vector3(),
  N = new Vector3(),
  D = new Vector3();
const Y = new Vector3(0, 1, 0);
const spin = new Quaternion();
const pose = new Quaternion(),
  change = new Quaternion();
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

export function measurePad(leg, mesh, scale) {
  const attrs = mesh?.geometry.attributes;
  if (!attrs?.aBind || !attrs.skinIndex) return;
  const a = mesh.skeleton.bones.indexOf(leg.c);
  const b = mesh.skeleton.bones.indexOf(leg.contact);
  const probes = [];
  for (let i = 0; i <= 16; i++) {
    const angle = (i * Math.PI) / 4;
    const grade = i > 8 ? 0.76 : i > 0 ? 0.27 : 0;
    probes.push({ x: grade * Math.sin(angle), z: grade * Math.cos(angle), score: Infinity, id: -1 });
  }
  // Support points of the lower convex hull. Don't bake a bounding box:
  // claws curl up off the floor and the rounded heel carries real weight.
  for (let i = 0; i < attrs.aBind.count; i++) {
    const bone = attrs.skinIndex.getX(i);
    if (bone !== a && bone !== b) continue;
    P.fromBufferAttribute(attrs.aBind, i);
    for (const p of probes) {
      const score = P.y + p.x * P.x + p.z * P.z;
      if (score < p.score) {
        p.id = i;
        p.score = score;
      }
    }
  }
  // Keep a second, bone-local copy for swing. A long heel follows the
  // metatarsus while the toe rolls away from it during push-off.
  const heel = [],
    tips = [];
  const base = leg.c.getWorldPosition(new Vector3()),
    end = leg.contact.getWorldPosition(new Vector3());
  const back = leg.c.getWorldQuaternion(new Quaternion()).invert();
  const front = leg.contact.getWorldQuaternion(new Quaternion()).invert();
  const points = [];
  for (const id of new Set(probes.map((p) => p.id))) {
    if (id < 0) continue;
    const v = new Vector3().fromBufferAttribute(attrs.aBind, id).multiplyScalar(scale);
    if (attrs.skinIndex.getX(id) === a) heel.push(v.clone().sub(base).applyQuaternion(back));
    else tips.push(v.clone().sub(end).applyQuaternion(front));
    v.x -= leg.neutral.x;
    v.z -= leg.neutral.z;
    points.push(v);
  }
  if (points.length < 3) return;
  const x0 = Math.min(...points.map((p) => p.x)),
    x1 = Math.max(...points.map((p) => p.x));
  const z0 = Math.min(...points.map((p) => p.z)),
    z1 = Math.max(...points.map((p) => p.z));
  const width = x1 - x0,
    length = z1 - z0;
  if (Math.min(width, length) < 1e-5) return;
  return {
    points,
    heel,
    tips,
    x: (x1 + x0) * 0.5,
    z: (z1 + z0) * 0.5,
    width,
    length,
    inverse: leg.contact.getWorldQuaternion(new Quaternion()).invert(),
    toes: leg.contact === leg.c ? null : leg.contact.quaternion.clone(),
    tilt: new Quaternion(),
    offset: new Vector3(),
  };
}

// Find a stable landing on a bank or at a stone edge. The stride still
// sets the destination. Only shift it within part of a pad when that
// puts substantially more of the heel and toes on the same surface.
function roughness(T, x, z, fx, fz, w, l) {
  const center = T.height(x, z);
  const left = T.height(x + fz * w, z - fx * w),
    right = T.height(x - fz * w, z + fx * w);
  const toe = T.height(x + fx * l, z + fz * l),
    heel = T.height(x - fx * l, z - fz * l);
  const range = Math.max(center, left, right, toe, heel) - Math.min(center, left, right, toe, heel);
  return range + 0.45 * (Math.abs(center * 2 - left - right) + Math.abs(center * 2 - toe - heel));
}
export function chooseStep(target, pad, T, yaw, ratio, H, weight = 1) {
  const fx = Math.sin(yaw),
    fz = Math.cos(yaw);
  const x = target.x + ratio * (pad.x * fz + pad.z * fx);
  const z = target.z + ratio * (pad.z * fz - pad.x * fx);
  const w = pad.width * 0.48 * ratio,
    l = pad.length * 0.48 * ratio;
  let best = roughness(T, x, z, fx, fz, w, l);
  if (best < H * 0.06) return;
  let dx = 0,
    dz = 0;
  for (let i = 0; i < 8; i++) {
    const a = yaw + i * Math.PI * 0.25;
    const step = Math.min(0.088 * H, (i % 4 === 0 ? l : w) * 0.93);
    const u = step * Math.sin(a),
      v = step * Math.cos(a);
    const score = roughness(T, x + u, z + v, fx, fz, w, l) + step * 0.54;
    if (score < best) {
      best = score;
      dx = u;
      dz = v;
    }
  }
  target.x += dx * weight;
  target.z += dz * weight;
}

// Check a free step before committing to it. A high stone at the front
// of the pad may require more elbow flexion than the entire leg has.
// Look for a nearby foothold clear of the lip, keeping to the same side
// of the animal. Never move a pad that is already bearing weight.
function highPoint(T, x, z, fx, fz, w, l, allowance) {
  const center = T.height(x, z);
  const edge = Math.max(
    T.height(x + fx * l, z + fz * l),
    T.height(x - fx * l, z - fz * l),
    T.height(x + fz * w, z - fx * w),
    T.height(x - fz * w, z + fx * w),
  );
  return Math.max(center, edge - allowance);
}
export function skirtLedge(leg, T, x, z, h, ratio, H, ceiling, rate) {
  const pad = leg.pad,
    fx = Math.sin(h),
    fz = Math.cos(h);
  const cx = x + ratio * (pad.x * fz + pad.z * fx);
  const cz = z + ratio * (pad.z * fz - pad.x * fx);
  const w = pad.width * 0.5 * ratio,
    l = pad.length * 0.5 * ratio;
  const allowance = 0.032 * H;
  let dx = 0,
    dz = 0;
  let best = highPoint(T, cx, cz, fx, fz, w, l, allowance) - ceiling;
  if (best > 0) {
    const step = clamp(best * 0.82 + 0.064 * H, H * 0.093, H * 0.22);
    for (let i = 0; i < 8; i++) {
      const theta = h + i * Math.PI * 0.25;
      const u = Math.sin(theta) * step,
        v = Math.cos(theta) * step;
      if ((u * fz - v * fx) * leg.side < -Math.abs(leg.neutral.x) * ratio * 0.64) continue;
      const score =
        Math.max(0, highPoint(T, cx + u, cz + v, fx, fz, w, l, allowance) - ceiling) +
        step * 0.13 +
        Math.hypot(u - (leg.avoidX || 0), v - (leg.avoidZ || 0)) * 0.22;
      if (score >= best) continue;
      dx = u;
      dz = v;
      best = score;
    }
  }
  leg.avoidX = (leg.avoidX || 0) * (1 - rate) + dx * rate;
  leg.avoidZ = (leg.avoidZ || 0) * (1 - rate) + dz * rate;
}

// Hold the bearing of a weight-bearing pad through a turn. Release
// pitch, roll and toe bend during swing. Rotate about the sole,
// including any offset between the anatomical toe and the end of the IK.
export function seatPad(leg, T, contact, height, ratio, H, weight) {
  const pad = leg.pad,
    offset = pad.offset;
  offset.set(0, 0, 0);
  pad.tilt.identity();
  if (weight < 0.001) return offset;
  const x = contact.x + leg.cx,
    z = contact.z + leg.cz;
  // In swing a heel can roll around the toe. Once weight transfers,
  // flatten both bones as a unit or the heel dives through a bank.
  if (pad.toes) leg.contact.quaternion.slerp(pad.toes, weight);
  leg.contact.getWorldQuaternion(pose).multiply(pad.inverse);
  F.set(0, 0, 1).applyQuaternion(pose);
  const bearing = Math.atan2(F.x, F.z);
  const anchor = leg.lock || leg.rel;
  if (anchor && anchor.bearing == null) anchor.bearing = bearing;
  const delta = (anchor?.bearing ?? bearing) - bearing;
  const yaw = clamp(Math.atan2(Math.sin(delta), Math.cos(delta)), -0.34, 0.34);
  spin.setFromAxisAngle(Y, yaw * weight);
  F.applyQuaternion(spin);
  pose.premultiply(spin);
  F.y = 0;
  F.normalize();
  const sx = x + ratio * (F.z * pad.x + F.x * pad.z),
    sz = z + ratio * (F.z * pad.z - F.x * pad.x);
  const w = pad.width * 0.44 * ratio,
    l = pad.length * 0.44 * ratio;
  const side = clamp((T.height(sx + F.z * w, sz - F.x * w) - T.height(sx - F.z * w, sz + F.x * w)) / (2 * w), -0.5, 0.5);
  const fore = clamp((T.height(sx + F.x * l, sz + F.z * l) - T.height(sx - F.x * l, sz - F.z * l)) / (2 * l), -0.56, 0.56);
  N.set(-F.z * side - F.x * fore, 1, F.x * side - F.z * fore).normalize();
  U.set(0, 1, 0).applyQuaternion(pose);
  change.setFromUnitVectors(U, N);
  const angle = 2 * Math.acos(Math.min(1, change.w));
  pad.tilt.slerp(change, weight * Math.min(1, 0.63 / Math.max(1e-5, angle)));
  pose.premultiply(pad.tilt);
  U.applyQuaternion(pad.tilt);
  pad.tilt.multiply(spin);
  let edge = -Infinity,
    second = -Infinity;
  for (const p of pad.points) {
    P.copy(p).multiplyScalar(ratio).applyQuaternion(pose);
    const floor = T.height(x + P.x, z + P.z) - P.y;
    if (floor > edge) {
      second = edge;
      edge = floor;
    } else if (floor > second) second = floor;
  }
  // Let a small isolated stone compress a pad rather than kicking the leg
  // skyward. Include a centre support over crowns and steep convex banks.
  const floor = Math.max(height - pad.points[0].y * ratio, edge * 0.85 + second * 0.15);
  const h = leg.neutral.y * ratio;
  offset.copy(U).multiplyScalar(h * weight);
  offset.y += (clamp(floor - height, -0.04 * H, 0.317 * H) - h - 0.005 * H) * weight;
  if (leg.c !== leg.contact) {
    leg.c.getWorldPosition(D).sub(contact);
    offset.add(P.copy(D).applyQuaternion(pad.tilt)).sub(D);
  }
  return offset;
}

// Minimum ankle offset for all the supporting points after toe roll.
// Sample the actual slope along the swing, including the forward claw.
function clearance(points, bone, offset, leg, ratio, T) {
  let floor = -Infinity;
  if (!points.length) return floor;
  bone.getWorldQuaternion(pose).premultiply(leg.pad.tilt);
  for (const p of points) {
    P.copy(p).multiplyScalar(ratio).applyQuaternion(pose).add(offset);
    floor = Math.max(floor, T.height(P.x + leg.cx, P.z + leg.cz) - P.y);
  }
  return floor;
}
export function swingFloor(leg, T, ratio) {
  leg.c.getWorldPosition(D);
  const heel = clearance(leg.pad.heel, leg.c, D, leg, ratio, T);
  if (!leg.pad.tips.length) return heel;
  leg.contact.getWorldPosition(F).sub(D).applyQuaternion(leg.pad.tilt).add(D);
  return Math.max(heel, clearance(leg.pad.tips, leg.contact, F, leg, ratio, T));
}
