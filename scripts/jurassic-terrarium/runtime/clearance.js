// A waypoint describes a footfall, not the direction of a long animal's
// shoulders. At a bend the front feet, frill and beak may already be around
// the corner while the hind feet are still on the approach.
import { MathUtils } from 'three';
const { clamp } = MathUtils;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const angles = [0, 0.11, -0.11, 0.22, -0.22, 0.34, -0.34, 0.47, -0.47, 0.63, -0.63, 0.8, -0.8, 1.03, -1.03, 1.28, -1.28];

function nearby(d, reach) {
  const p = d.pos;
  let memo = d.aisle;
  if (memo && (p.x - memo.x) ** 2 + (p.z - memo.z) ** 2 < 0.12 ** 2 && Math.abs(memo.size - reach) < 0.06) return memo;
  const list = [];
  for (const t of d.mod.trunks) {
    if (t.kind === 'stand' || t.kind === 'cycad') continue;
    if ((t.x - p.x) ** 2 + (t.z - p.z) ** 2 < (t.r + reach + 0.54) ** 2) list.push(t);
  }
  for (const t of d.mod.footing.blocks) {
    if (t.kind === 'log' || (t.x - p.x) ** 2 + (t.z - p.z) ** 2 > (t.r + reach + 0.54) ** 2) continue;
    list.push(t);
  }
  for (const wall of d.mod.solidBoxes || []) {
    const pad = reach + 0.54;
    if (p.x >= wall.x0 - pad && p.x <= wall.x1 + pad && p.z >= wall.z0 - pad && p.z <= wall.z1 + pad) list.push(wall);
  }
  return (d.aisle = { x: p.x, z: p.z, size: reach, list });
}

// Measure lateral room at several sections of a tapered body. A low log
// is a step for the feet or a cue to raise the muzzle. Trees need a turn.
function clearance(t, x, z, fx, fz, size, giant) {
  if (t.x0 != null) {
    // At the den, the root can already be at its goal with the tip of
    // the bill still a stride inside the rock. Turn alongside its face.
    const len = size * (giant ? 1.75 : 0.895);
    const u = x + fx * len,
      v = z + fz * len;
    const q = Math.max(t.x0 - u, u - t.x1, t.z0 - v, v - t.z1);
    return q / size - 0.132;
  }
  const dx = t.x - x,
    dz = t.z - z;
  const along = (dx * fx + dz * fz) / size;
  const across = (dx * fz - dz * fx) / size;
  if (giant) {
    // The hip can clear a tree while a forefoot is a stride beyond it.
    const q = along < -0.19 ? along + 0.19 : along > 0.83 ? along - 0.83 : 0;
    return Math.sqrt(q * q + across * across) - 0.286 - t.r / size;
  }
  const q = along < -0.17 ? along + 0.17 : along > 0.77 ? along - 0.77 : 0;
  const width = along < -0.22 ? 0.112 : along < 0.37 ? 0.182 : along < 0.72 ? 0.157 : 0.123;
  return Math.sqrt(q * q + across * across) - width - t.r / size;
}

export function shoulders(d, route, range) {
  const giant = d.sp.tooBig;
  if ((!giant && d.sp.id !== 'triceratops') || d.k * d.grow < 0.46 || d._trailWalk) return route;
  const p = d.pos,
    s = d.k * d.grow,
    m = nearby(d, (giant ? 1.18 : 0.94) * s);
  const box = d.mod.ctx.box;
  const front = d.front + 0.05;
  const glass = Math.min(box.halfW - Math.abs(p.x), box.halfD - Math.abs(p.z)) < front + 0.34;
  if (!glass && !m.list.length) return route;
  const step = Math.min(range, (0.105 + d.speed * 0.31) * s);
  const x = p.x + step * Math.sin(route),
    z = p.z + step * Math.cos(route);
  const old = m.face ?? d.heading;
  let best = Infinity,
    face = route,
    space = 9;
  for (const a of angles) {
    const h = route + a,
      fx = Math.sin(h),
      fz = Math.cos(h);
    let room = 2;
    if (glass) {
      // A lane beside the glass can be safe for the hips but too tight
      // to face the next waypoint head on. Approach it sideways.
      room = Math.min(box.halfW - Math.abs(x + fx * front), box.halfD - Math.abs(z + fz * front)) - 0.029;
    }
    for (const t of m.list) {
      if (t.crownY < d.root.position.y + (giant ? 0.24 : 0.135) * s) continue;
      room = Math.min(room, clearance(t, x, z, fx, fz, s, giant), clearance(t, p.x, p.z, fx, fz, s, giant) + 0.022);
    }
    if (!a && room > 0.126) break;
    const next = glass && d.path?.[d.pathIdx + 1];
    const nearTurn = next ? Math.abs(wrap(h - Math.atan2(next.x - x, next.z - z))) * 0.15 : 0;
    const cost =
      nearTurn +
      Math.abs(a) * 0.74 +
      Math.abs(wrap(h - old)) * 0.22 +
      Math.abs(wrap(h - d.heading)) * 0.09 +
      Math.max(0, 0.052 - room) * 3.9 +
      Math.max(0, 0.009 - room) * 15;
    if (cost < best) {
      best = cost;
      face = h;
      space = room;
    }
  }
  m.face = face;
  if (space < 0.116) {
    m.until = d.mod.clock + 0.25;
    m.look = clamp(wrap(face - d.heading) * 0.42 - d.yawRate * 0.105, -0.24, 0.24);
  }
  return face;
}

// A nearly sideways final footfall can end inside the turning circle.
// Choose a bearing for the shoulders at the entrance and at the last
// step, and keep it while the hips cross the opening.
export function finishBearing(d, waypoint, range, face) {
  if (d.sp.tooBig || !d.aisle || d.sp.id !== 'triceratops') return face;
  const scale = d.k * d.grow;
  const p = d.pos;
  const old = d.approachSlot;
  if (old?.goal === waypoint && Math.hypot(old.x - p.x, old.z - p.z) < 0.37 * scale) return old.h;
  const k = Math.max(0, 1 - (0.092 * scale) / range);
  const x = p.x + k * (waypoint.x - p.x),
    z = p.z + k * (waypoint.z - p.z);
  let best = -Infinity,
    heading = face;
  for (let i = -18; i <= 18; i++) {
    const a = (i * Math.PI) / 32;
    const h = d.heading + a;
    const u = Math.sin(h),
      v = Math.cos(h);
    let room = 0.15;
    for (const t of d.aisle.list) {
      if (t.x0 != null || t.crownY < d.root.position.y + 0.133 * scale) continue;
      for (let j = 0; j < 2; j++) {
        const dx = (t.x - (j ? x : p.x)) / scale,
          dz = (t.z - (j ? z : p.z)) / scale;
        const along = dx * u + dz * v,
          side = dx * v - dz * u;
        const width = along < -0.2 ? 0.116 : along < 0.38 ? 0.186 : along < 0.53 ? 0.169 : along < 0.75 ? 0.216 : 0.14;
        const past = along - clamp(along, -0.38, 0.862);
        room = Math.min(room, Math.sqrt(side * side + past * past) - width - t.r / scale + (j ? 0 : 0.056));
      }
    }
    const score = room - 0.036 * Math.abs(a) - 0.012 * Math.abs(wrap(h - face));
    if (score > best) {
      best = score;
      heading = h;
    }
  }
  d.approachSlot = { goal: waypoint, x: p.x, z: p.z, h: heading };
  return heading;
}
