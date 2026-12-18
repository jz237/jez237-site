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
  return (d.aisle = { x: p.x, z: p.z, size: reach, list });
}

// Measure lateral room at several sections of a tapered body. A low log
// is a step for the feet or a cue to raise the muzzle. Trees need a turn.
function clearance(t, x, z, fx, fz, size) {
  const dx = t.x - x,
    dz = t.z - z;
  const along = (dx * fx + dz * fz) / size;
  const across = (dx * fz - dz * fx) / size;
  const q = along < -0.17 ? along + 0.17 : along > 0.77 ? along - 0.77 : 0;
  const width = along < -0.22 ? 0.112 : along < 0.37 ? 0.182 : along < 0.72 ? 0.157 : 0.123;
  return Math.sqrt(q * q + across * across) - width - t.r / size;
}

export function shoulders(d, route, range) {
  if (d.sp.id !== 'triceratops' || d.k * d.grow < 0.46 || d._trailWalk) return route;
  const p = d.pos,
    s = d.k * d.grow,
    m = nearby(d, 0.94 * s);
  if (!m.list.length) return route;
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
    for (const t of m.list) {
      if (t.crownY < d.root.position.y + 0.135 * s) continue;
      room = Math.min(room, clearance(t, x, z, fx, fz, s), clearance(t, p.x, p.z, fx, fz, s) + 0.022);
    }
    if (!a && room > 0.126) break;
    const cost =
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
