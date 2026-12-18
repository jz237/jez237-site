// The meat stays where it dropped. Find a place for the feet first, then
// solve the distance from there to the cutting edge of the upper teeth.
import { MathUtils, Quaternion, Vector3 } from 'three';
import { groundY } from './soil.js';
import { worldPoint } from './landmarks.js';

const { clamp, smoothstep } = MathUtils;
const point = new Vector3(),
  other = new Vector3(),
  pivot = new Vector3(),
  local = new Quaternion();

// A bird discards scraps on the bank. At a steep bend the closest
// navigation cell can still intersect a rock, a stem or the wet edge.
export function setScrap(mod, f) {
  const d = mod.predator,
    ctx = mod.ctx;
  if (!d) return;
  const p = f.p;
  const clear = (x, z) => {
    if (mod.waterSurface(x, z) != null || !d.layer.walkable(x, z)) return false;
    const h = groundY(ctx, x, z);
    if (mod.footing.height(x, z) > h + 0.02) return false;
    for (const b of mod.trunks) {
      if (b.crownY < h + 0.043 || b.kind === 'log') continue;
      if ((b.x - x) ** 2 + (b.z - z) ** 2 < (b.r + 0.191) ** 2) return false;
    }
    return true;
  };
  if (!clear(p.x, p.z)) {
    // Pick the closest dry margin, before adding the scrap to the scene.
    const bank = d.layer.nearestOpen(p.x, p.z);
    if (bank) {
      const a = Math.atan2(bank.x - p.x, bank.z - p.z);
      search: for (let r = 0.06; r <= 0.96; r += 0.06) {
        for (let i = 0; i < 24; i++) {
          const t = a + ((i % 2 ? -1 : 1) * Math.ceil(i / 2) * Math.PI) / 12;
          const x = p.x + Math.sin(t) * r,
            z = p.z + Math.cos(t) * r;
          if (!clear(x, z)) continue;
          p.x = x;
          p.z = z;
          break search;
        }
      }
    }
  }
  p.y = groundY(ctx, p.x, p.z) + 0.037 * f.g.scale.x;
}

export function mealSite(d, f) {
  const T = d.mod.ctx.terrain;
  const a = Math.atan2(d.pos.x - f.p.x, d.pos.z - f.p.z);
  const base = T.height(f.p.x, f.p.z);
  let best = Infinity,
    site;
  // About a third of a body length on level ground. A held piece or an
  // uphill bite lets the jaws reach further. Include the last short step.
  for (let i = 0; i < 24; i++) {
    const yaw = a + ((i % 2 ? -1 : 1) * Math.ceil(i / 2) * Math.PI) / 12;
    const dx = Math.sin(yaw),
      dz = Math.cos(yaw);
    let radius = d.length * 0.294 + (f.held ? 0.039 : 0);
    let x = f.p.x + dx * radius,
      z = f.p.z + dz * radius;
    const rise = base - T.height(x, z);
    radius += clamp(rise * 0.49, -0.164, 0.105);
    x = f.p.x + dx * radius;
    z = f.p.z + dz * radius;
    if (!d.layer.walkable(x, z)) continue;
    // The body only needs room to face this meal. A full turning
    // circle would exclude the entire bank next to the front glass.
    const box = d.mod.ctx.box;
    const fits = (r, pad) => Math.abs(x + dx * r) < box.halfW - pad && Math.abs(z + dz * r) < box.halfD - pad;
    if (!fits(0, d.bodyRadius() + 0.08) || !fits(d.back, 0.105) || !fits(-d.front, 0.115)) continue;
    const slope = base - T.height(x, z);
    const distance = Math.hypot(x - d.pos.x, z - d.pos.z);
    let score = distance + Math.abs(slope) * 1.85 + Math.abs(yaw - a) * 0.08;
    score += Math.max(0, -slope - 0.17) * 2.5;
    if (f.missed) score += Math.max(0, 0.24 - Math.hypot(f.missed.x - x, f.missed.z - z)) * 2.09;
    if (distance < 0.56 && dx * (x - d.pos.x) + dz * (z - d.pos.z) > -0.5 * distance) score += 0.28;
    // Check space for both ends. A tree beside the tail can push the
    // planted animal forward until it is standing on the meal.
    for (const b of d.mod.trunks) {
      if (b.crownY < base + 0.18 || b.kind === 'log') continue;
      const ahead = clamp((x - b.x) * dx + (z - b.z) * dz, -d.back, d.front);
      const pad = ahead < 0 ? 0.223 + ahead * 0.093 : 0.139;
      if ((x - b.x - dx * ahead) ** 2 + (z - b.z - dz * ahead) ** 2 < (b.r + pad) ** 2)
        score += ahead > radius ? 0.37 : 0.74;
    }
    if (score >= best) continue;
    const ledge = d.mod.footing.height(x - dx * 0.48, z - dz * 0.48) - base;
    if (ledge > 0.155) continue;
    best = score;
    site = { x, z };
  }
  return site;
}

// A bend in the route can bring the jaws into range before the hips
// get to the chosen spot. A clear line for the snout is still required.
export function besideMeal(d, f, waypoint, distance) {
  const p = d.pos;
  if (distance > 0.62 || f.gone) return false;
  const dx = p.x - f.p.x,
    dz = p.z - f.p.z;
  const r = Math.hypot(dx, dz);
  const gap = r - Math.hypot(waypoint.x - f.p.x, waypoint.z - f.p.z);
  if (distance < 0.235 && Math.abs(gap) < 0.068) return true;
  if (gap < -0.026 || gap > 0.104 || r < 0.54 || r > 0.91) return false;
  const bottom = d.mod.ctx.terrain.height(p.x, p.z);
  const rise = d.mod.ctx.terrain.height(f.p.x, f.p.z) - bottom;
  // On a steep approach the first mouthful may be reachable here,
  // but the final smaller piece would be beyond the end of the arc.
  if (Math.abs(rise) > 0.063 || (!f.held && r > 0.78 + rise * 0.48)) return false;
  for (const b of d.mod.trunks) {
    if (b.crownY < bottom + 0.12 || b.kind === 'log') continue;
    const t = clamp(((p.x - b.x) * dx + (p.z - b.z) * dz) / (r * r), 0, 1);
    if ((p.x - dx * t - b.x) ** 2 + (p.z - dz * t - b.z) ** 2 < (b.r + 0.11) ** 2) return false;
  }
  return true;
}

function teeth(d, out) {
  const mesh = d.teeth,
    pair = mesh?.geometry.userData.bite;
  if (!pair) return worldPoint(d.skinMesh, d.skinMesh.geometry.userData.jtSkin.snoutIdx, out);
  worldPoint(mesh, pair[0], out);
  return out.lerp(worldPoint(mesh, pair[1], other), 0.5);
}

function start(d) {
  const chain = [...d.flex.spine, ...d.flex.neck, d.flex.head];
  return { k: 0, age: 0, open: 0, joints: chain.map((b) => ({ b, q: new Quaternion(), pitch: 0, yaw: 0 })) };
}

// A damped least-squares reach in the plane of the body. Each joint's
// pitch moves the tip forward by dy and down by dz. Yaw steers it sideways.
// Share the residual across the whole arc to avoid a kink at the skull.
const bias = [0.205, 0.142, 0.104, 0.27, 0.248, 0.18, 0.044];
const weight = [0.38, 0.28, 0.24, 1, 0.91, 0.8, 0.57];
function solve(d, P, R, dt) {
  const j = P.joints,
    f = R.f,
    t = R.aim;
  d.root.getWorldQuaternion(local).normalize().invert();
  const goal = t.y + 0.027 * f.g.scale.x + 0.004;
  const bend = clamp(1 - (goal - d.root.position.y - 0.06) * 1.3, 0.39, 1.33);
  for (let i = 0; i < j.length; i++) {
    const a = j[i];
    a.q.copy(a.b.quaternion);
    a.x = bias[i] * bend;
    a.y = 0;
  }
  for (let iter = 0; iter < 6; iter++) {
    for (const a of j) {
      a.b.quaternion.copy(a.q);
      d.turnBone(a.b, 'x', a.x);
      d.turnBone(a.b, 'y', a.y);
    }
    teeth(d, point);
    const err = pivot.set(t.x - point.x, goal - point.y, t.z - point.z).applyQuaternion(local);
    if (err.lengthSq() < 1e-7) break;
    const { x, y, z } = err;
    // Work in the tilted rig's frame. J consists of the pitch and yaw
    // columns (0,-z,y), (z,0,-x) at each pivot. Solve J W J^T + damping
    // directly. The side-to-up entry is zero and the first two diagonals match.
    let xy = 0.003,
      xz = 0,
      yz = 0,
      zz = 0.003;
    for (let i = 0; i < j.length; i++) {
      const a = j[i],
        w = weight[i];
      a.b.getWorldPosition(pivot);
      pivot.subVectors(point, pivot).applyQuaternion(local);
      a.dx = pivot.x;
      a.dy = pivot.y;
      a.dz = pivot.z;
      xy += a.dz * a.dz * w;
      xz -= a.dx * a.dz * w;
      yz -= a.dy * a.dz * w;
      zz += (a.dx * a.dx + a.dy * a.dy) * w;
    }
    const forward = (z - (x * xz + y * yz) / xy) / (zz - (xz * xz + yz * yz) / xy);
    const sideways = (x - xz * forward) / xy,
      up = (y - yz * forward) / xy;
    for (let i = 0; i < j.length; i++) {
      const a = j[i],
        w = weight[i];
      const pitch = (a.dy * forward - a.dz * up) * w;
      const yaw = (a.dz * sideways - a.dx * forward) * w;
      a.x = clamp(a.x + clamp(pitch, -0.16, 0.16), i < 3 ? -0.04 : -0.29, i < 3 ? 0.41 : 0.56);
      a.y = clamp(a.y + clamp(yaw, -0.14, 0.14), -0.26, 0.26);
    }
  }
  for (const a of j) {
    a.b.quaternion.copy(a.q);
    // A moving offering must never pull the head sideways in one frame.
    const turn = dt * (R.bow > 0.66 ? 0.845 : 1.65);
    a.pitch += clamp(a.x - a.pitch, -turn, turn);
    a.yaw += clamp(a.y - a.yaw, -turn, turn);
  }
}

// Lower the hips into a downhill bite before solving the planted legs.
// The shorter final pieces take a little more knee flexion too.
export function braceMeal(d, dt) {
  const R = d._tear;
  const amount = R ? R.bow * clamp(0.034 + (d.root.position.y - R.aim.y) * 0.62, 0, d.feet.hipH * 0.274) : 0;
  d._braceMeal = (d._braceMeal || 0) + clamp(amount - (d._braceMeal || 0), -dt * 0.235, dt * 0.31);
  d.root.position.y -= d._braceMeal;
}

export function mealPose(d, dt) {
  const R = d._tear;
  if (!R && !d._mouthful) return;
  const P = (d._mouthful ||= start(d));
  if (R) {
    solve(d, P, R, dt);
    P.k = R.bow;
    P.age = 0;
  } else {
    P.age += dt;
    if (P.age >= 0.86) {
      d._mouthful = null;
      return;
    }
  }
  const k = P.k * (1 - smoothstep(P.age, 0, 0.86));
  for (const a of P.joints) {
    d.turnBone(a.b, 'x', a.pitch * k);
    d.turnBone(a.b, 'y', a.yaw * k);
  }
  // Aim the upper row first. Close the lower jaw as the tips settle,
  // then keep the grip while the neck draws back.
  const closing = smoothstep(R?.press || 0, 0, 0.094);
  const opening = R && (!R.next || R.t >= R.next - 0.79)
    ? smoothstep(R.bow, 0.56, 0.82) * (0.267 - 0.086 * smoothstep(R.bow, 0.95, 1)) * (1 - closing)
    : 0;
  P.open += clamp(opening - P.open, -dt * 2.93, dt * 2.42);
  d.turnBone(d.flex.jaw, 'x', P.open);
  if (P.tug > 0) {
    P.tug = Math.max(0, P.tug - dt);
    const u = 1 - P.tug / 0.64;
    const tug = Math.sin(Math.PI * u) ** 2;
    d.turnBone(d.flex.head, 'y', 0.235 * tug * Math.sin(11 * u) * P.sign);
    d.turnBone(d.flex.neck[0], 'x', -0.135 * tug);
  }
}

export function leanIn(d, R, dt) {
  const f = R.f;
  R.t += dt;
  // Track a moving hand at neck speed. The contact test below still
  // measures the real food position, so a missed bite earns no energy.
  const target = f.held || f.landed ? f.g.position : f.p;
  const aim = (R.aim ||= target.clone());
  const step = Math.min(1 - Math.exp(-15 * dt), (dt * 0.65) / Math.max(0.001, aim.distanceTo(target)));
  aim.lerp(target, step);
  const turn = Math.atan2(aim.x - d.pos.x, aim.z - d.pos.z) - d.heading;
  d.heading += clamp(Math.atan2(Math.sin(turn), Math.cos(turn)), -dt * 1.25, dt * 1.25);
  d.timer = 99;
  if (!R.next) R.bow = smoothstep(R.t, 0, 1.13);
  else {
    const lift = smoothstep(R.t, 0, 0.44) * (1 - smoothstep(R.t, R.next - 0.79, R.next));
    R.bow = 1 - lift * 0.48;
  }
}

export function grip(d, R, dt) {
  const f = R.f;
  if (R.bow < 0.999 || (!f.landed && !f.held)) return false;
  const a = teeth(d, point),
    b = f.g.position;
  const scale = f.g.scale.x;
  const near = Math.hypot(a.x - b.x, a.z - b.z) < 0.049 * scale + 0.008 && Math.abs(a.y - b.y) < 0.045 * scale + 0.01;
  R.press = near ? (R.press || 0) + dt : 0;
  if (R.press < 0.078 || d._mouthful.open > 0.072) return false;
  R.press = 0;
  const P = d._mouthful;
  P.tug = 0.64;
  P.sign = f.bites % 2 ? -1 : 1;
  R.next = 1.55 + Math.random() * 0.29;
  R.t = 0;
  return true;
}
