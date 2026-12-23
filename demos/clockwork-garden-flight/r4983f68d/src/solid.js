// Hard things: every wall, pot, rock and plank as triangles in boxes, for a small round body to come up against.
import { add, sub, mul, dot, len, cross } from './math.js';
export class Solid {
  // parts: [corners, three to a triangle, metres]
  constructor(parts, c = .08) {
    const n = parts.reduce((s, a) => s + a.length / 9, 0), T = this.T = new Float32Array(n * 9); let o = 0; for (const a of parts) { T.set(a, o); o += a.length; } this.c = c; this.lo = [-2.6, -4.5, -.1]; const N = this.n = [82, 324, 52], at = this.at = new Uint32Array(N[0] * N[1] * N[2] + 1), lo = this.lo;
    const each = (fn) => { for (let t = 0; t < n; t++) { const q = t * 9, a = [T[q], T[q + 1], T[q + 2]], u = [T[q + 3] - a[0], T[q + 4] - a[1], T[q + 5] - a[2]], v = [T[q + 6] - a[0], T[q + 7] - a[1], T[q + 8] - a[2]], m = cross(u, v), l = len(m); if (l < 1e-12) continue; const b = [], e = []; for (let k = 0; k < 3; k++) { const x = Math.min(a[k], a[k] + u[k], a[k] + v[k]), y = Math.max(a[k], a[k] + u[k], a[k] + v[k]); b.push(Math.max(0, Math.floor((x - lo[k]) / c))); e.push(Math.min(N[k] - 1, Math.floor((y - lo[k]) / c))); }
      const big = (e[0] - b[0]) * (e[1] - b[1]) + (e[1] - b[1]) * (e[2] - b[2]) + (e[0] - b[0]) * (e[2] - b[2]) > 1, r = c * .5 * (Math.abs(m[0]) + Math.abs(m[1]) + Math.abs(m[2])) / l + 1e-4; for (let z = b[2]; z <= e[2]; z++) for (let y = b[1]; y <= e[1]; y++) for (let x = b[0]; x <= e[0]; x++) { if (big && Math.abs((lo[0] + (x + .5) * c - a[0]) * m[0] + (lo[1] + (y + .5) * c - a[1]) * m[1] + (lo[2] + (z + .5) * c - a[2]) * m[2]) / l > r) continue; fn(x + N[0] * (y + N[1] * z), t); } } };
    each((k) => at[k + 1]++); for (let i = 1; i < at.length; i++) at[i] += at[i - 1]; const f = at.slice(), L = this.L = new Uint32Array(at[at.length - 1]); each((k, t) => (L[f[k]++] = t));
  }
  // the nearest touch within r: [distance, way out]
  touch(p, r) {
    const { T, at, L, lo, n: N, c } = this, b = [0, 0, 0], e = [0, 0, 0]; for (let k = 0; k < 3; k++) { b[k] = Math.max(0, Math.floor((p[k] - r - lo[k]) / c)); e[k] = Math.min(N[k] - 1, Math.floor((p[k] + r - lo[k]) / c)); } let best = r * r, X = 0, Y = 0, Z = 0, hit = false;
    for (let z = b[2]; z <= e[2]; z++) for (let y = b[1]; y <= e[1]; y++) for (let x = b[0]; x <= e[0]; x++) { const k = x + N[0] * (y + N[1] * z); for (let i = at[k], m = at[k + 1]; i < m; i++) {
      const q = L[i] * 9, ax = p[0] - T[q], ay = p[1] - T[q + 1], az = p[2] - T[q + 2], ux = T[q + 3] - T[q], uy = T[q + 4] - T[q + 1], uz = T[q + 5] - T[q + 2], vx = T[q + 6] - T[q], vy = T[q + 7] - T[q + 1], vz = T[q + 8] - T[q + 2], d1 = ux * ax + uy * ay + uz * az, d2 = vx * ax + vy * ay + vz * az, uu = ux * ux + uy * uy + uz * uz, uv = ux * vx + uy * vy + uz * vz, vv = vx * vx + vy * vy + vz * vz, D = uu * vv - uv * uv; if (D < 1e-16) continue; let s = (vv * d1 - uv * d2) / D, t = (uu * d2 - uv * d1) / D;
      if (s < 0 || t < 0 || s + t > 1) { let bd = 1e9; const s0 = s, t0 = t; for (let j = 0; j < 3; j++) { let a, b; if (j === 0) { a = Math.min(1, Math.max(0, d1 / uu)); b = 0; } else if (j === 1) { a = 0; b = Math.min(1, Math.max(0, d2 / vv)); } else { const w = uu - 2 * uv + vv; b = Math.min(1, Math.max(0, (d2 - uv - d1 + uu) / w)); a = 1 - b; } const dx = ax - ux * a - vx * b, dy = ay - uy * a - vy * b, dz = az - uz * a - vz * b, l = dx * dx + dy * dy + dz * dz; if (l < bd) { bd = l; s = a; t = b; } } }
      const dx = ax - ux * s - vx * t, dy = ay - uy * s - vy * t, dz = az - uz * s - vz * t, l = dx * dx + dy * dy + dz * dz; if (l < best) { best = l; X = dx; Y = dy; Z = dz; hit = true; } } }
    if (!hit) return null; const l = Math.sqrt(best) || 1e-6; return [l, [X / l, Y / l, Z / l]]; }
  hits(p, r) { return !!this.touch(p, r); }
  // from a to b, sliding along what it meets; vel loses what went into it
  move(a, b, vel, r = .0125) {
    const D = sub(b, a), l = len(D), n = Math.min(24, Math.max(1, Math.ceil(l / .005))), st = mul(D, 1 / n); let p = a; this.met = 0; for (let i = 0; i < n; i++) { let q = add(p, st), ok = false; for (let k = 0; k < 5; k++) { const h = this.touch(q, r); if (!h) { ok = true; break; } const [d, N] = h; q = add(q, N, r - d + 1e-5); const v = dot(vel, N); if (v < 0) { this.met = Math.max(this.met, -v); for (let j = 0; j < 3; j++) vel[j] -= N[j] * v * 1.1; } } if (!ok && this.hits(q, r * .7)) break; p = q; } return p; }
  // can a body of radius r get from a to b, or at least a metre away, through open air? (feeling its way, nearest to b first)
  open(a, b, r, st = .02) {
    if (this.hits(a, r)) return false; const seen = new Set(['0,0,0']), Q = [[0, 0, 0]], D = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], at = (q) => [a[0] + q[0] * st, a[1] + q[1] * st, a[2] + q[2] * st], far = (q) => len(sub(at(q), b));
    for (let n = 0; Q.length && n < 30000; n++) { const q = Q.pop(); if (Math.hypot(...q) * st > 1 || far(q) < .06) return true; for (const d of D.map((d) => [q[0] + d[0], q[1] + d[1], q[2] + d[2]]).sort((x, y) => far(y) - far(x))) { const k = d.join(); if (seen.has(k)) continue; seen.add(k); if (!this.hits(at(d), r)) Q.push(d); } }
    return false; }
  // straight on from o along d (a unit): how far to the first thing, and its facing
  ray(o, d, far) {
    const { T, at, L, lo, n: N, c } = this; let last = -1; for (let s = 0; s <= far + c; s += c * .45) {
      const x = Math.floor((o[0] + d[0] * s - lo[0]) / c), y = Math.floor((o[1] + d[1] * s - lo[1]) / c), z = Math.floor((o[2] + d[2] * s - lo[2]) / c); if (x < 0 || y < 0 || z < 0 || x >= N[0] || y >= N[1] || z >= N[2]) continue; const k = x + N[0] * (y + N[1] * z); if (k === last) continue; last = k; let b = 1e9, bn = null;
      for (let i = at[k], m = at[k + 1]; i < m; i++) { const q = L[i] * 9, u = [T[q + 3] - T[q], T[q + 4] - T[q + 1], T[q + 5] - T[q + 2]], v = [T[q + 6] - T[q], T[q + 7] - T[q + 1], T[q + 8] - T[q + 2]], h = cross(d, v), a = dot(u, h); if (Math.abs(a) < 1e-14) continue; const w = [o[0] - T[q], o[1] - T[q + 1], o[2] - T[q + 2]], f = dot(w, h) / a; if (f < 0 || f > 1) continue; const g = cross(w, u), e = dot(d, g) / a; if (e < 0 || f + e > 1) continue; const t = dot(v, g) / a; if (t > 1e-5 && t < b) { b = t; bn = cross(u, v); } }
      if (bn && b <= s + c * 1.8) { if (b > far) return null; const l = len(bn) * (dot(bn, d) > 0 ? -1 : 1); return [b, mul(bn, 1 / l)]; } }
    return null; }
}
