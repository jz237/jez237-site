// Stalactites and stalagmites that grow out of the rock they hang from (or stand on). Each one is shaped against the
// DRAWN rock: its root flares out like flowstone, every point round the rim is set on the roof above it and buried a
// little, and its colour starts as the roof's own colour there. They wear the cave's rock material, so the bedding,
// moss, frost, stains and lamp light run straight on from the roof into the spike. No rock over the root: no spike.
import * as THREE from '../vendor/three.module.min.js';

const RINGS = 15, SINK = 0.05;
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// one cone, added to `out` as an indexed surface; dir +1 hangs from a roof, -1 stands on a floor; `part`: 0 whole,
// 1 only the stub that stays in the roof, 2 only the spike that falls. false: there is no rock for its root.
function cone(cave, out, x, y, z, len, rb, flare, dir, seed, segs, part, cut) {
  const h01 = (n) => { const s = Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453; return s - Math.floor(s); };
  const cast = (px, pz, y0, far) => { const f = cave.vray(px, y0, pz, dir, far); return f > 0 ? cave.hy : f < 0 ? NaN : null; };
  const hc = cast(x, z, y - dir * 0.5, 1.4);
  if (hc === null || hc !== hc) return false;
  const base = cave.hitLook();
  // the rim: as wide as the rock allows on each side (it draws in where the roof ends or steps away)
  const reach = [], lift = [], rim = rb + flare;
  for (let k = 0; k < segs; k++) {
    const a = k / segs * Math.PI * 2, wide = 0.75 + 0.5 * h01(k % 5 + 20) * (0.6 + 0.4 * Math.sin(a * 2 + seed));
    let ok = false;
    for (const f of [1, 0.55, 0.2, 0]) {
      const r = rb + flare * wide * f, h = cast(x + Math.cos(a) * r, z + Math.sin(a) * r, hc - dir * 0.55, 1.0);
      if (h === null) continue;
      if (h === h && Math.abs(h - hc) > 0.25 + r * 0.7) continue;
      reach.push(r - rb); lift.push(h === h ? h - hc : 0); ok = true; break;   // (NaN: the wall is there, it runs into it)
    }
    if (!ok) return false;
  }
  const bend = [(h01(1) - 0.5) * 0.16 * len, (h01(2) - 0.5) * 0.16 * len], lobes = 3 + Math.floor(h01(3) * 3), ph = h01(4) * 6.28, ph2 = h01(5) * 6.28;
  const depths = [];
  for (let i = 0; i <= RINGS; i++) { const d = len * Math.pow(i / RINGS, 1.7); if (part === 1 && d > cut) break; if (part === 2 && d < cut) continue; depths.push(d); }
  if (part === 1) depths.push(cut); if (part === 2) depths.unshift(cut);
  const v0 = out.pos.length / 3, tip = base.col.map((c, i) => c * [1.32, 1.27, 1.18][i]);
  const ring = (d, squash, dy) => {
    const s = d / len, hold = 1 - smooth(0, Math.min(0.45, len * 0.4), d);
    for (let k = 0; k < segs; k++) {
      const a = k / segs * Math.PI * 2;
      let r = rb * Math.pow(1 - s, 1.15) + 0.012 * (1 - s) + reach[k] * Math.exp(-d / (0.05 + reach[k] * 0.55));
      const w = (1 - s * 0.7) * smooth(0, 0.12, d + 0.02);
      r *= 1 + w * (0.13 * Math.sin(a * lobes + ph + d * 1.3) + 0.06 * Math.sin(a * (lobes + 4) - ph2 + d * 3) + 0.055 * Math.sin(d * 17 + ph + Math.sin(a + ph2) * 1.2));   // flutes, and the rings it grew in
      r = Math.max(0.004, r) * squash;
      const px = x + Math.cos(a) * r + bend[0] * s * s, pz = z + Math.sin(a) * r + bend[1] * s * s;
      out.pos.push(px, hc + lift[k] * hold + dir * (SINK * (1 - smooth(0, 0.1, d)) - d + dy), pz);
      const t = smooth(0.05, 0.85, s) * 0.9, n = 1 - 0.12 * (0.5 + 0.5 * Math.sin(a * lobes + ph + Math.PI)) * w;
      out.col.push(...base.col.map((c, i) => (c + (tip[i] - c) * t) * n));
      out.mat.push(0, Math.min(1, base.mat[1] + 0.1 + 0.3 * s), base.mat[2] * (1 - s), base.mat[3] * (1 - smooth(0, 0.5, s)));
    }
  };
  const cap = part === 2, rings = [];
  if (cap) rings.push([depths[0], 0.02, 0.03], [depths[0], 0.7, 0.02]);      // the broken top of a falling one
  for (const d of depths) rings.push([d, 1, 0]);
  if (part === 1) rings.push([cut, 0.7, 0.03], [cut, 0.02, 0.05]);           // the scar it leaves
  for (const q of rings) ring(...q);
  for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < segs; k++) {
    const a = v0 + i * segs + k, b = v0 + i * segs + (k + 1) % segs, c = a + segs, d = b + segs;
    if (dir > 0) out.idx.push(a, b, c, b, d, c); else out.idx.push(a, c, b, b, c, d);
  }
  if (!cap) for (let k = 0; k < segs; k += 2) { const a = k / segs * Math.PI * 2, r = rb + reach[k]; out.feet.push([x + Math.cos(a) * r, hc + lift[k] + dir * SINK, z + Math.sin(a) * r]); }
  return hc;
}

// a spike of `len` metres at (x, y, z), y the cell's roof (floor) line, with a few small ones round its root.
// Returns { pos, nrm, col, mat, code, x, y, z, r, feet } in world space, not indexed, or null
export function rootedSpike(cave, x, y, z, len, o = {}) {
  const dir = o.up ? -1 : 1, seed = o.seed || 1, part = o.part || 0, cut = 0.34;
  const h = (n) => { const s = Math.sin(seed * 3.71 + n * 41.17) * 9631.7; return s - Math.floor(s); };
  const out = { pos: [], col: [], mat: [], idx: [], feet: [] };
  const rb = (0.075 + 0.085 * Math.sqrt(len)) * (o.up ? 1.3 : 1.2) * (0.85 + h(0) * 0.35), flare = rb * (1.1 + h(1) * 0.9);
  const hc = cone(cave, out, x, y, z, len, rb, flare, dir, seed, o.segs || 14, part, cut);
  if (hc === false) return null;
  if (part !== 2) for (let k = 0, n = Math.floor(h(2) * 4.6); k < n; k++) {
    const a = h(k + 3) * 6.28, d = rb * (1.5 + h(k + 9) * 1.5), l = len * (0.1 + h(k + 15) * 0.32);
    cone(cave, out, x + Math.cos(a) * d, y, z + Math.sin(a) * d, l, 0.03 + l * 0.09, 0.04 + l * 0.1, dir, seed + k * 7.3 + 1, 8, 0, 0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(out.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(out.col, 3)); g.setAttribute('aMat', new THREE.Float32BufferAttribute(out.mat, 4));
  g.setIndex(out.idx); g.computeVertexNormals();
  const q = g.toNonIndexed(), A = q.attributes; g.dispose();
  return { pos: A.position.array, nrm: A.normal.array, col: A.color.array, mat: A.aMat.array, code: new Float32Array(A.position.count), x, y: hc - dir * len * 0.45, z, r: Math.max(len * 0.55, rb + flare), feet: out.feet, dir };
}

// one as a mesh of its own, its origin at (x, y, z): for the ones that shake loose and fall in the lane
export function spikeMesh(cave, mat, x, y, z, len, o) {
  const s = rootedSpike(cave, x, y, z, len, o); if (!s) return null;
  for (let i = 0; i < s.pos.length; i += 3) { s.pos[i] -= x; s.pos[i + 1] -= y; s.pos[i + 2] -= z; }
  const g = new THREE.BufferGeometry();
  for (const [k, a, n] of [['position', s.pos, 3], ['normal', s.nrm, 3], ['color', s.col, 3], ['aMat', s.mat, 4], ['aCode', s.code, 1]]) g.setAttribute(k, new THREE.BufferAttribute(a, n));
  g.computeBoundingSphere();
  const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true;
  return m;
}
