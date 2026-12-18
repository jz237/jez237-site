// Where to put the feet for a bite. The baked grazing cycle reaches
// much farther past the forefeet of a Triceratops than a Stegosaurus.
// Estimate reach in the slope of the stance. The last few centimetres
// are handled by the neck, without sliding the planted animal.
import { MathUtils } from 'three';

const { clamp } = MathUtils;
const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function grazingRadius(d, f) {
  const tri = d.sp.id === 'triceratops';
  const size = d.k * d.grow;
  return (tri ? (f.held ? 0.901 : 0.864) : f.held ? 0.547 : 0.528) * size + (d.parent ? 0.05 * (1 - size) : 0);
}

export function fernSite(d, f) {
  const m = d.mod,
    T = m.ctx.terrain,
    box = m.ctx.box,
    s = d.k * d.grow;
  const base = grazingRadius(d, f),
    tri = d.sp.id === 'triceratops';
  const y = T.height(f.p.x, f.p.z);
  const facing = Math.atan2(f.p.x - d.pos.x, f.p.z - d.pos.z);
  const failed = f.visits?.get(d);
  const pad = d.bodyRadius() + 0.053;
  let best = Infinity,
    site;
  for (let i = 0; i < 24; i++) {
    const a = facing + ((i % 2 ? -1 : 1) * Math.ceil(i / 2) * Math.PI) / 12;
    const fx = Math.sin(a),
      fz = Math.cos(a);
    let x = f.p.x - fx * base,
      z = f.p.z - fz * base;
    const slope = y - T.height(x, z);
    const bias = clamp(slope * (f.held ? -0.24 : tri ? 0.224 : 0.63), -0.124 * s, 0.046 * s);
    const r = base + bias;
    x = f.p.x - fx * r;
    z = f.p.z - fz * r;
    if (!d.layer.walkable(x, z) || Math.abs(x) > box.halfW - pad || Math.abs(z) > box.halfD - pad) continue;
    if (Math.abs(x - fx * d.back) > box.halfW - 0.053 || Math.abs(z - fz * d.back) > box.halfD - 0.053) continue;
    const ground = T.height(x, z);
    const mid = T.height(x + fx * r * 0.54, z + fz * r * 0.54);
    const rise = y - ground;
    if (m.waterSurface(x, z) != null || Math.abs(rise) > 0.224 * s) continue;
    const distance = Math.hypot(x - d.pos.x, z - d.pos.z);
    let score = distance + Math.abs(angle(a - d.heading)) * 0.057 + Math.abs(a - facing) * 0.077;
    score += Math.abs(rise) * 1.84 + Math.abs(mid - (y + ground) * 0.5) * 2.45;
    score += Math.max(0, m.footing.height(x + fx * r * 0.81, z + fz * r * 0.81) - y - 0.054 * s) * 5;
    // Try another side if the previous stance left the beak out of reach.
    if (failed) score += Math.max(0, 0.34 * s - Math.hypot(failed.x - x, failed.z - z)) * 3.5;
    if (score >= best) continue;
    for (const o of f.eaters) {
      if (o === d) continue;
      const v = f.target?.get(o)?.stance || o.pos;
      const gap = Math.hypot(x - v.x, z - v.z);
      score += Math.max(0, 0.52 * (base + grazingRadius(o, f)) - gap) * 5.9;
    }
    if (score >= best) continue;
    // Test the path of the lowered skull and the forequarters, not just
    // the navigation cell beneath the pelvis.
    for (const b of m.trunks) {
      if (b.crownY < ground + 0.088 * s || b.kind === 'log') continue;
      const t = clamp((b.x - x) * fx + (b.z - z) * fz, -0.36 * s, r);
      const width = t > 0.72 * r ? 0.085 * s : tri ? 0.2 * s : 0.13 * s;
      if ((b.x - x - fx * t) ** 2 + (b.z - z - fz * t) ** 2 < (b.r + width) ** 2) score += 1.14;
    }
    if (score < best) {
      best = score;
      site = { x, z };
    }
  }
  return site;
}

export function beginVisit(d, f, then) {
  if (f.gone || d.leaving || d.state === 'flee') return;
  const face = Math.atan2(f.p.x - d.pos.x, f.p.z - d.pos.z);
  if (Math.abs(angle(face - d.heading)) < 0.084) {
    then();
    return;
  }
  d.state = 'turn';
  d.turnTo = face;
  d.turnThen = Object.assign(
    () => {
      if (!f.gone) then();
    },
    { greens: f },
  );
}

// Cancel the correct visit only. Moving a second offering, a predator
// alarm or a calf leaving a pile must never complete the old bite.
export function endVisit(d, f) {
  if (d.then?.greens === f) d.then = null;
  if (d.turnThen?.greens === f) d.turnThen = null;
  if (d._greens?.f === f) {
    const leaf = d._greens.leaf;
    if (leaf && !leaf.userData.taken) leaf.position.copy(leaf.userData.origin);
    d._greens = null;
    if (d._eating === f.kind) d._eating = null;
  }
  f.target?.delete(d);
  const i = f.eaters.indexOf(d);
  if (i >= 0) f.eaters.splice(i, 1);
}

export function nearFronds(d, f, wp, remaining) {
  if (f.gone || remaining > 0.16 * d.grow) return false;
  const r = Math.hypot(f.p.x - d.pos.x, f.p.z - d.pos.z);
  const diff = r - Math.hypot(f.p.x - wp.x, f.p.z - wp.z);
  return Math.abs(diff) < 0.023 * d.k * d.grow;
}
