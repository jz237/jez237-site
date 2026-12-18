// Resolve the actual skinned mouth against the support under it. A low head
// bone is a poor proxy on a horned skull. The tip and underside of the lower
// jaw exchange which is lowest as the animal moves from walking to grazing.
import { MathUtils, Quaternion, Vector3 } from 'three';
import { worldPoint } from './landmarks.js';

const { clamp, smoothstep } = MathUtils;
const nose = new Vector3(),
  chin = new Vector3(),
  head = new Vector3(),
  pivot = new Vector3(),
  axis = new Vector3(),
  local = new Vector3(),
  q = new Quaternion();
const up = new Vector3(0, 1, 0);

function chinVertex(geo) {
  const skin = geo.userData.jtSkin;
  if (skin.chinIdx != null) return skin.chinIdx;
  const pos = geo.attributes.aBind;
  const z = pos.getZ(skin.snoutIdx),
    near = pos.getZ(skin.nosIdx[0] ?? skin.snoutIdx);
  const front = near - (z - near) * 0.65;
  let best = skin.snoutIdx;
  for (let i = 0; i < pos.count; i++) if (pos.getZ(i) > front && pos.getY(i) < pos.getY(best)) best = i;
  return (skin.chinIdx = best);
}

function rotate(bone, world, angle) {
  if (!bone || !angle) return;
  local.copy(world).applyQuaternion(bone.getWorldQuaternion(q).invert());
  bone.rotateOnAxis(local, angle);
}

function sample(d) {
  const mesh = d.skinMesh,
    geo = mesh.geometry;
  worldPoint(mesh, geo.userData.jtSkin.snoutIdx, nose);
  worldPoint(mesh, chinVertex(geo), chin);
  d.headBone.getWorldPosition(head);
}

// On an uphill step, lift a little in advance of the slope. Work in the
// animal's current plane of reach, even when it is looking over a shoulder.
export function clearBank(d, dt) {
  const neck = d.flex.neck,
    mesh = d.skinMesh;
  if (!neck.length || !d.headBone || !(mesh?.geometry.userData.jtSkin?.snoutIdx >= 0)) return;
  sample(d);
  const footing = d.mod.footing,
    s = d.k * d.grow;
  const drinking = d.currentName === 'drink' || d._sip > 0;
  const wet = d.swimming || drinking || d.state === 'sleep' || d.inWater > 0.15;
  const scale = Math.min(0.012, d.length * 0.007) * d.grow;
  const pad = drinking ? 0.0015 * s : scale;
  const throat = d.height * (d.sp.predator ? 0.135 : d.sp.tooBig ? 0.023 : d.sp.id === 'stegosaurus' ? 0.061 : 0.15) * d.grow;
  let raise = Math.max(
    footing.height(nose.x, nose.z) - nose.y + pad,
    footing.height(chin.x, chin.z) - chin.y + pad,
    footing.height(head.x, head.z) - head.y + throat,
  );
  if (wet) {
    const sy = d.mod.waterSurface(nose.x, nose.z);
    if (drinking) sipDepth(d, nose, sy, dt);
    if (sy != null) raise = Math.max(raise, sy - nose.y + (drinking ? -0.007 : 0.014) * s);
  }
  const previous = d.bankLift || 0;
  if (raise < -0.045 && previous < 0.0002 && !d.bankTurn) return;
  neck[0].getWorldPosition(pivot);
  const x = nose.x - pivot.x,
    z = nose.z - pivot.z;
  const span = Math.max(0.01, Math.hypot(x, z)),
    fx = x / span,
    fz = z / span;
  const lead = Math.min(0.11, Math.max(0, d.speed) * 0.16);
  if (lead > 0.003) raise = Math.max(raise, (footing.height(nose.x + fx * lead, nose.z + fz * lead) - nose.y + pad) * 0.68);
  const base = clamp(raise / (span * 0.91), 0, 0.79);
  let target = base;
  // Raising a bowed head also takes the beak forward. Predict its displaced
  // position before committing to the bend, including on the lip of a bank.
  if (base > 0.004) {
    const rise = nose.y - pivot.y,
      reach = span * Math.cos(base) - rise * Math.sin(base);
    const h = footing.height(pivot.x + reach * fx, pivot.z + reach * fz);
    const missing = h + pad - pivot.y - (span * Math.sin(base) + rise * Math.cos(base));
    target = clamp(base + Math.max(0, missing) / Math.max(0.04, reach), 0, 0.8);
  }
  // A high rock in front of the face calls for turning to its open side.
  let yaw = 0;
  const prev = d.bankTurn || 0;
  if (!drinking && (raise > span * 0.32 || Math.abs(prev) > 0.005)) {
    const a = 0.65,
      f = span * Math.cos(a),
      lateral = span * Math.sin(a);
    const ax = pivot.x + fx * f,
      az = pivot.z + fz * f;
    const left = footing.height(ax - lateral * fz, az + lateral * fx);
    const right = footing.height(ax + lateral * fz, az - lateral * fx);
    const dir = left - right + prev * 0.12;
    if (Math.min(left, right) < nose.y + raise - 0.018 * s) yaw = Math.sign(dir) * 0.84 * smoothstep(raise / span, 0.27, 0.87);
  }
  const turn = prev + clamp(yaw - prev, -dt * 2.6, dt * 2.6);
  d.bankTurn = Math.abs(turn) < 0.0001 ? 0 : turn;
  const lift = previous + clamp((target - previous) * (1 - Math.exp(-(target > previous ? 38 : 10) * dt)), -dt * 1.8, dt * 3.8);
  d.bankLift = lift < 0.0002 ? 0 : lift;
  if (!d.bankLift && !d.bankTurn) return;
  axis.set(-fz, 0, fx);
  // Only the cervical chain. Moving a chest bone would undo planted forefeet.
  if (d.bankTurn) rotate(neck[0], up, turn);
  if (d.bankTurn) axis.applyAxisAngle(up, turn);
  rotate(neck[0], axis, d.bankLift * 0.71);
  rotate(neck[1], axis, d.bankLift * 0.29);
  rotate(d.headBone, axis, -d.bankLift * 0.16);
  // Check once more after yaw and the distributed bend. Keep this small so
  // crossing a sharp cell boundary cannot produce a single-frame head snap.
  if (raise > 0 && lift < 0.78) {
    sample(d);
    const err = Math.max(footing.height(nose.x, nose.z) + pad - nose.y, footing.height(chin.x, chin.z) + pad - chin.y);
    if (err > 0) {
      const fine = Math.min(err / Math.max(0.025, Math.hypot(chin.x - pivot.x, chin.z - pivot.z)), 0.8 - lift, dt * 1.82);
      rotate(neck[0], axis, fine);
      d.bankLift += fine;
    }
  }
}

// A steep bank can be taller than the entire neck. Feed pressure from the
// shoulder and skull into the ordinary collision response and re-routing.
export function bankPressure(d, out, dt) {
  if (d.sp.tooBig || d.swimming || !d.flex.neck.length) return;
  d.headBone.getWorldPosition(head);
  d.flex.neck[0].getWorldPosition(pivot);
  const T = d.mod.footing;
  const scale = d.k * d.grow;
  const x0 = head.x + (head.x - pivot.x) * (d.sp.id === 'triceratops' ? 1.84 : 0.7);
  const z0 = head.z + (head.z - pivot.z) * (d.sp.id === 'triceratops' ? 1.84 : 0.7);
  const rise = Math.max(
    T.height(head.x, head.z) - head.y + 0.033 * scale,
    T.height(pivot.x, pivot.z) - pivot.y + 0.046 * scale,
    T.height(x0, z0) - head.y - 0.035 * scale,
  );
  if (rise <= 0) return;
  const h = 0.079 * scale;
  const x = T.height(head.x - h, head.z) - T.height(head.x + h, head.z);
  const z = T.height(head.x, head.z - h) - T.height(head.x, head.z + h);
  const norm = Math.hypot(x, z);
  // The same slope that deflects a lowered nose on level land is the
  // climb out of a ford. Prefer lifting the neck there. Keep the normal
  // barrier for steep rock where even the base of the neck is buried.
  const climbing = d.crossingBank && (d.state === 'walk' || d.state === 'flee' || d.state === 'hunt');
  const returning = d.state === 'walk' && d.then && d.then === d.bedTrip;
  const step = Math.max(0, dt * d.speed);
  const yieldBank = returning || d._edgeCell != null || (climbing && T.height(pivot.x, pivot.z) < pivot.y + 0.032 * scale);
  // Pressure must not cancel a short step uphill, especially for small
  // calves whose entire stride can be shorter than an adult toe.
  const amount = Math.min(0.18 * scale, rise * 0.72, yieldBank ? step * 0.15 : Infinity);
  out.x += amount * (norm > 0.005 ? x / norm : -Math.sin(d.heading));
  out.z += amount * (norm > 0.005 ? z / norm : -Math.cos(d.heading));
}

// Look for a clear patch of water at the actual distance of the lips, not at
// the head joint. The bow brings the sauropod's face back towards her feet.
function sipReach(d) {
  return (d.sp.predator ? 0.84 : d.sp.tooBig ? 2.32 : d.sp.id === 'triceratops' ? 0.9 : 0.55) * d.k * d.grow;
}

function drinkScore(d, x, z, face, reach, g, robust) {
  const m = d.mod,
    sx = Math.sin(face),
    sz = Math.cos(face);
  const a = x + sx * reach,
    b = z + sz * reach;
  const y = m.waterSurface(a, b);
  if (y == null || (d.sp.tooBig && m.ctx.terrain.lakeMask(a, b) < 0.55)) return Infinity;
  const headroom = d.sp.tooBig ? 0.19 : d.sp.predator ? 0.118 : 0.076 * d.k * d.grow;
  const drop = g - y;
  if (drop > headroom || drop < -0.069 || m.footing.height(a, b) > y - 0.008) return Infinity;
  const foreY = m.footing.height(x + sx * reach * 0.56, z + sz * reach * 0.56);
  if (foreY > g + headroom || foreY < g - (d.sp.tooBig ? 0.43 : 0.185)) return Infinity;
  // Check the jaw and both banks. Low penalties leave room for the
  // animal to finish a step, turn, and sway without sipping dry soil.
  let score = Math.abs(drop - 0.008) * 3 + Math.abs(foreY - g) * 2;
  // Fast, steep channel sections are a poor place to lower the head.
  if (!d.sp.tooBig && m.ctx.terrain.lakeMask(a, b) < 0.55) score += 0.64;
  const l = (d.sp.tooBig ? 0.26 : d.sp.predator ? 0.125 : 0.11) * d.k * d.grow;
  for (const t of [-1, 1, -2, 2]) {
    const r = Math.abs(t) === 1 ? l * t : 0,
      w = Math.abs(t) === 2 ? l * t * 0.5 : 0;
    const px = a + sx * r + sz * w,
      pz = b + sz * r - sx * w;
    const sy = m.waterSurface(px, pz);
    if (sy == null || Math.abs(sy - y) > 0.053 || m.footing.height(px, pz) > y - 0.006) score += robust ? 0.46 : 0.13;
  }
  return score;
}

export function drinkSite(m, d, rand) {
  const nav = m.nav,
    T = m.ctx.terrain,
    reach = sipReach(d);
  const key = d.sp.id + '-' + Math.round(reach * 15);
  m._banks ||= new Map();
  let candidates = m._banks.get(key);
  if (!candidates) {
    candidates = [];
    m._banks.set(key, candidates);
    for (const k of d.layer.open) {
      if (nav.water[k] > 0.57 || nav.slope[k] > 0.28) continue;
      const c = d.layer.centre(k);
      if (!d.parent && !d.clearOfGlass(c.x, c.z)) continue;
      const g = T.height(c.x, c.z);
      let best = Infinity,
        face;
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8;
        const score = drinkScore(d, c.x, c.z, a, reach, g, true);
        if (score < best) {
          best = score;
          face = a;
        }
      }
      if (best < Infinity) candidates.push({ ...c, face, score: best });
    }
  }
  let best = Infinity,
    choice;
  for (const c of candidates) {
    const dist = Math.hypot(c.x - d.pos.x, c.z - d.pos.z);
    let score = dist + c.score * 2 + rand() * 0.25;
    if (score >= best) continue;
    for (const other of m.walkers) {
      if (other === d || other === d.parent) continue;
      if (Math.hypot(c.x - other.pos.x, c.z - other.pos.z) < other.bodyRadius() + d.bodyRadius() + 0.16) score += 1.2;
    }
    if (score < best) {
      best = score;
      choice = c;
    }
  }
  return choice ? { ...choice, water: true } : null;
}

// Refine the angle *after* coming to rest. The route ends within a stride
// of the cell centre, which can leave the mouth over rocks at the shoreline.
export function faceWater(d, requested) {
  const reach = sipReach(d),
    { x, z } = d.pos,
    g = d.mod.ctx.terrain.height(x, z);
  let best = Infinity,
    face;
  for (let i = 0; i < 48; i++) {
    const offset = ((Math.ceil(i / 2) * Math.PI) / 24) * (i % 2 ? 1 : -1),
      a = requested + offset;
    const score = drinkScore(d, x, z, a, reach, g, false) + Math.abs(offset) * 0.18;
    if (score < best) {
      best = score;
      face = a;
    }
  }
  return face;
}

// Keep a smooth approach to a sip, a short hold at the surface, and a lift
// for the swallow. These start from the authored pose each frame.
export function sipPose(d, dt) {
  const rex = d.sp.predator && d.state === 'drinking';
  const active = d.currentName === 'drink' || rex;
  const u = rex ? 1 - d.timer / 5.2 : active ? d.current.time / d.current.getClip().duration : 0;
  const hold = active ? smoothstep(u, 0, 0.31) * (1 - smoothstep(u, 0.74, 0.98)) : 0;
  d._sip = (d._sip || 0) + clamp(hold - (d._sip || 0), -dt * 1.7, dt * 1.7);
  if (!d._peer && !d._tear) d.drinkDip = Math.max(0, (d.drinkDip || 0) - dt * 0.65);
  if (d._sip < 0.0001) {
    d._sip = 0;
    d._sipAdjust = 0;
    return;
  }
  const n = d.flex.neck;
  const bend = (d.sp.tooBig ? 0.76 : d.sp.predator ? 1.08 : 0) + (d._sipAdjust || 0);
  const angle = bend * d._sip;
  if (d.sp.predator) {
    for (const bone of d.flex.spine) d.turnBone(bone, 'x', angle * 0.098);
    for (const bone of n) d.turnBone(bone, 'x', angle * 0.29);
    d.turnBone(d.headBone, 'x', angle * 0.12);
    d.turnBone(d.flex.jaw, 'x', d._sip * (0.05 + 0.04 * Math.sin(u * 31)));
  } else {
    d.turnBone(n[0], 'x', angle * 0.63);
    d.turnBone(n[1], 'x', angle * (n[2] ? 0.25 : 0.37));
    d.turnBone(n[2], 'x', angle * 0.12);
    // The authored sauropod clip already points the snout down. Uncurl the
    // distal neck during the extra bow so the lips still reach *forward*.
    if (d.sp.tooBig) {
      d.turnBone(n[4], 'x', -0.17 * d._sip);
      d.turnBone(n[5], 'x', -0.27 * d._sip);
      d.turnBone(n[6], 'x', -0.32 * d._sip);
      d.turnBone(d.headBone, 'x', -angle - 0.19 * d._sip);
    } else d.turnBone(d.headBone, 'x', -angle * 0.16);
  }
}

function sipDepth(d, tip, water, dt) {
  if (!d._sip || d._sip < 0.52) return;
  const target = water ?? d.mod.ctx.terrain.height(tip.x, tip.z);
  const error = tip.y - target + 0.005 * d.k * d.grow;
  const range = d.sp.tooBig ? 1.05 : d.sp.predator ? 0.51 : 0.26 * d.k * d.grow;
  const gain = smoothstep(d._sip, 0.52, 0.95);
  d._sipAdjust = clamp((d._sipAdjust || 0) + clamp(error / Math.max(0.04, range), -0.24, 0.24) * dt * gain * 7, -0.59, 0.5);
}
