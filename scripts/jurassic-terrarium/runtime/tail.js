// The last tail bone starts an entire segment short of the tip. Extend
// it to the end of the weighted skin. Without this point a capsule fit
// treated that whole length as the tail's thickness.
import { MathUtils, Object3D, Vector3 } from 'three';
import { clearanceFloor } from './nest.js';
import { worldPoint } from './landmarks.js';

const { clamp, smoothstep } = MathUtils;

export function tailEnd(d) {
  if (d._tailEnd) return d._tailEnd;
  const bone = d.flex.tail.at(-1);
  const skin = d.skinMesh;
  if (!bone || !skin) return null;
  const g = skin.geometry;
  const p = g.attributes.aBind;
  if (g.userData.tailEnd == null) {
    let z = Infinity;
    for (let i = 0; i < p.count; i++) {
      const score = p.getZ(i) + 0.4 * Math.abs(p.getX(i));
      if (score < z) {
        z = score;
        g.userData.tailEnd = i;
      }
    }
  }
  const tip = new Object3D();
  tip.name = 'Tail end';
  bone.worldToLocal(worldPoint(skin, g.userData.tailEnd, tip.position));
  bone.add(tip);
  return (d._tailEnd = tip);
}

// First try to clear a rock or pass a trunk with the flexible part
// of the tail. The usual whole-body collision response still handles
// contacts near the pelvis and situations that need another footstep.
function chain(d) {
  const bones = d.flex.tail;
  const nodes = bones.map((bone, j) => {
    const c = d._caps.find((a) => a.tail === j);
    return {
      bone,
      p: new Vector3(),
      r: c?.r || 0.09,
      low: c?.down || 0,
      yaw: 0,
      pitch: 0,
      trim: 0,
      probe: new Vector3(),
      w: Math.min(1, 0.54 + j * 0.23),
      max: j === 0 ? 0.201 : 0.219,
    };
  });
  nodes.push({ bone: tailEnd(d), p: new Vector3(), probe: new Vector3() });
  return { nodes, x: 0, z: 0 };
}

// Share the displacement over all the vertebrae nearer the pelvis.
// The signed lever measures the change at the point of contact for
// one radian of bend. Reuse the bend from earlier contacts on this arc.
function push(s, i, x, z, distance, nx, nz, vertical) {
  const nodes = s.nodes;
  let rem = distance,
    norm = 0.0005;
  for (let j = 0; j <= i; j++) {
    const a = nodes[j],
      dx = x - a.p.x,
      dz = z - a.p.z;
    const g = vertical ? -dx * s.x - dz * s.z : dz * nx - dx * nz;
    a.g = g;
    rem -= g * (vertical ? a.up : a.side);
    norm += g * g * a.w;
  }
  if (rem <= 0) return;
  for (let j = 0; j <= i; j++) {
    const a = nodes[j],
      q = (rem * a.w * a.g) / norm;
    if (vertical) a.up = clamp(a.up + q, 0, a.limit);
    else a.side = clamp(a.side + q, -a.max, a.max);
  }
}

export function bendTail(d, dt) {
  const n = d.flex.tail.length;
  if (!n || !dt || !d.skinMesh) return;
  const sweep = (d._sweep ||= chain(d)),
    nodes = sweep.nodes;
  const scale = d.model.scale.x;
  sweep.x = Math.sin(d.heading);
  sweep.z = Math.cos(d.heading);
  for (const a of nodes) {
    a.bone.getWorldPosition(a.p);
    a.side = a.up = 0;
    a.limit = a.max;
  }
  sweep.press = 0;
  const k = d.k * d.grow,
    pad = 0.036 * k,
    grid = d.mod.trunkGrid;
  for (let i = 1; i < n; i++) {
    const a = nodes[i],
      p = a.p,
      b = nodes[i + 1].p;
    const radius = a.r * scale,
      down = Math.max(radius, a.low * scale);
    const ex = b.x - p.x,
      ez = b.z - p.z,
      len = ex * ex + ez * ez;
    const h = clearanceFloor(d, b.x, b.z) + down + 0.012 * k - b.y;
    if (h > 0) {
      push(sweep, i, b.x, b.z, h, 0, 0, true);
      // A sheer face behind the hips cannot be solved by ever more
      // vertical curvature. Leave space to turn beside the ridge.
      const excess = h - 0.47 * Math.hypot(b.x - nodes[0].p.x, b.z - nodes[0].p.z) - 0.052 * k;
      if (excess > sweep.press && !d.swimming && d._edgeCell == null && !d.crossingBank) {
        sweep.press = excess;
        const f = d.mod.footing,
          e = 0.075 * k;
        const dx = f.height(b.x - e, b.z) - f.height(b.x + e, b.z);
        const dz = f.height(b.x, b.z - e) - f.height(b.x, b.z + e);
        const length = Math.hypot(dx, dz);
        const nx = length > 0.01 ? dx / length : sweep.x,
          nz = length > 0.01 ? dz / length : sweep.z;
        sweep.dx = 0.53 * sweep.x + 0.47 * nx;
        sweep.dz = 0.53 * sweep.z + 0.47 * nz;
      }
    }
    const gx = Math.floor(p.x + b.x),
      gz = Math.floor(p.z + b.z);
    for (let u = gx - 1; u <= gx + 1; u++)
      for (let v = gz - 1; v <= gz + 1; v++) {
        const cell = grid.get(u + ',' + v);
        if (!cell) continue;
        for (const t of cell) {
          if (t.kind === 'cycad' && d.sp.tooBig) continue;
          const m = len > 1e-8 ? clamp(((t.x - p.x) * ex + (t.z - p.z) * ez) / len, 0, 1) : 0;
          const x = p.x + ex * m,
            z = p.z + ez * m,
            dx = x - t.x,
            dz = z - t.z;
          const reach = t.r + radius + 0.012 + pad;
          const gap = dx * dx + dz * dz;
          if (gap >= reach * reach) continue;
          const y = p.y + (b.y - p.y) * m;
          const raise = t.crownY + down + pad - y;
          if (raise <= 0) continue;
          const r = Math.sqrt(gap) || 0.00001;
          const span = Math.hypot(x - nodes[0].p.x, z - nodes[0].p.z);
          if (raise < 0.43 * span && (t.kind === 'boulder' || t.kind === 'log' || raise < 0.18 * span)) {
            push(sweep, i, x, z, raise * smoothstep(reach - r, 0, pad), 0, 0, true);
          } else {
            push(sweep, i, x, z, reach - r, dx / r, dz / r, false);
          }
        }
      }
  }
  for (let i = 0; i < n; i++) {
    const a = nodes[i];
    a.yaw = settle(a.yaw, a.side, dt, 1.24);
    a.pitch = settle(a.pitch, a.up, dt, 1.53);
    if (a.pitch) d.turnBone(a.bone, 'x', a.pitch);
    if (a.yaw) d.turnBone(a.bone, 'y', a.yaw);
  }
}

export function tailPressure(d, out) {
  const s = d._sweep;
  if (!(s?.press > 0)) return;
  const k = Math.min(0.071 * d.k * d.grow, 0.66 * s.press);
  out.x += s.dx * k;
  out.z += s.dz * k;
}

function settle(value, goal, dt, limit) {
  const rate = Math.abs(goal) > Math.abs(value) ? 16 : 5.7;
  const q = value + clamp((goal - value) * (1 - Math.exp(-rate * dt)), -dt * limit, dt * limit);
  return Math.abs(q) < 1e-5 ? 0 : q;
}

// A tail can still skim a ridge after the hips drop onto bent legs,
// or after the sideways sweep has taken the tip over different ground.
// Check the final joint positions and release the extra lift gradually.
export function clearTail(d, dt) {
  const sweep = d._sweep;
  if (!sweep || dt <= 0) return;
  const nodes = sweep.nodes,
    sc = d.model.scale.x,
    k = d.k * d.grow;
  for (const a of nodes) {
    a.bone.getWorldPosition(a.p);
    a.up = 0;
    a.limit = Math.max(0, 0.271 - a.pitch);
  }
  let rise = 0;
  for (let i = 2; i < nodes.length; i++) {
    const a = nodes[i],
      p = a.p,
      prev = a.probe;
    const dx = p.x - prev.x,
      dz = p.z - prev.z;
    const lead = Math.min(0.084 / dt, (0.09 * k) / (Math.hypot(dx, dz) || 1e-6));
    const h = clearanceFloor(d, p.x, p.z);
    const next =
      sweep.active && lead > 0 && Math.abs(dx) + Math.abs(dz) > 0.01 * dt * k
        ? clearanceFloor(d, p.x + lead * dx, p.z + lead * dz)
        : h;
    const r = nodes[i - 1].r * sc;
    const lift = h + clamp((next - h) * 0.74, 0, 0.09 * k) + r + 0.014 * k - p.y;
    prev.copy(p);
    if (lift > 0) push(sweep, i - 1, p.x, p.z, lift, 0, 0, true);
  }
  sweep.active = true;
  for (let i = 0; i < nodes.length - 1; i++) {
    const a = nodes[i];
    a.trim = settle(a.trim, a.up, dt, 1.15);
    const extra = clamp(a.trim, 0, Math.max(0, 1.18 - rise - a.pitch));
    rise += a.pitch + extra;
    if (extra) d.turnBone(a.bone, 'x', extra);
  }
}
