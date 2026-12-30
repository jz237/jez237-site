// The parts of open ground that both the page and the rock worker need: the far grid (height, and how high the shadow stands), the far mesh, and what light reaches the inside of the volume. No three.js.
import { Field } from './field.js'; import { clamp, smooth } from '../core/noise.js';
export const FAR = 2700, FN = 512; // metres from the middle to the end of the far grid, and its points each way
export const norm3 = v => { const l = Math.hypot(...v); return v.map(q => q / l); };
// The way of the sun over a country never leaves one upright plane (def.az): so one number, how high it must stand to reach a place, serves for every hour of the day
export const sunDir = (az, deg) => { const e = deg * Math.PI / 180; return [Math.cos(az) * Math.cos(e), Math.sin(e), Math.sin(az) * Math.cos(e)]; };
export const DEG = 32, STEPS = 14; // the bytes of the light volume count 0 to 32 degrees; the sun is asked at 14 heights, 2 to 28
export class Land {
  // g: height, and the tangent of the lowest sun that is seen from the ground there and from 60 m and from 120 m above it
  constructor(g) { this.g = g || new Float32Array(FN * FN * 4); this.s = 2 * FAR / (FN - 1); }
  at(x, z, k = 0) { const g = this.g, s = this.s; x = clamp((x + FAR) / s, 0, FN - 1.001); z = clamp((z + FAR) / s, 0, FN - 1.001); const i = x | 0, j = z | 0, q = 4 * (i + FN * j) + k; x -= i; z -= j; const a = g[q] + (g[q + 4] - g[q]) * x, b = g[q + 4 * FN] + (g[q + 4 * FN + 4] - g[q + 4 * FN]) * x; return a + (b - a) * z; }
  // Metres to the ground outside the volume. A little less than the drop, for a slope is nearer than what lies straight below
  sd(x, y, z) { const v = (y - this.at(x, z)) * .8; return v > 60 ? 60 : v; }
  // The tangent of the lowest sun that reaches a place outside the volume
  low(x, y, z) { const h = this.at(x, z), a = this.at(x, z, 1), b = this.at(x, z, 2), k = (y - h) / 60; return k > 1 ? b + (this.at(x, z, 3) - b) * Math.min(1.6, k - 1) : a + (b - a) * Math.max(0, k); }
  fill(def) {
    const g = this.g, s = this.s; for (let j = 0, q = 0; j < FN; j++) for (let i = 0; i < FN; i++, q += 4) g[q] = def.height(i * s - FAR, j * s - FAR);
    // a crest that runs askew to the grid is a saw: outside the volume the ground is drawn round before it is asked for its shade, and the shade is drawn soft
    const T = new Float32Array(FN), soft = (c, n, from) => { while (n--) for (const [w, r] of [[4, 4 * FN], [4 * FN, 4]]) for (let j = 0; j < FN; j++) { const z = Math.abs(j * s - FAR); for (let i = 0; i < FN; i++) T[i] = g[j * r + i * w + c]; for (let i = 1; i < FN - 1; i++) if (z > from || Math.abs(i * s - FAR) > from) g[j * r + i * w + c] = (T[i - 1] + 2 * T[i] + T[i + 1]) / 4; } };
    soft(0, 2, def.half + 24);
    const ux = Math.cos(def.az), uz = Math.sin(def.az); for (let j = 0, q = 1; j < FN; j++) for (let i = 0; i < FN; i++, q += 4) { const x = i * s - FAR, z = j * s - FAR, h = g[q - 1]; let a = -1, b = -1, c = -1, t = s * .5; for (let k = 0; k < 38 && t < 1700; k++) { const v = this.at(x + ux * t, z + uz * t) - h; a = Math.max(a, (v - 2) / t); b = Math.max(b, (v - 60) / t); c = Math.max(c, (v - 120) / t); t *= 1.13; } g[q] = a; g[q + 1] = b; g[q + 2] = c; }
    soft(1, 4, -1);
    return this;
  }
}
// The volume, and beyond its sides and its top the far ground
export class OpenField extends Field {
  constructor(n, vox, origin, data, cut, land) { super(n, vox, origin, data, cut); this.land = land; this.hi = n.map((v, a) => origin[a] + (v - 1.001) * vox); }
  sample(x, y, z) { const o = this.o, h = this.hi; return x < o[0] || z < o[2] || x > h[0] || z > h[2] || y > h[1] ? this.land.sd(x, y, z) : super.sample(x, y, z); }
}
// The far ground as one sheet in eight pieces: it begins ten metres inside the volume, a little below its rock, and ends behind the horizon
export function farMesh(def, half, low) {
  const U = low ? 256 : 512, P = 8, first = low ? 7 : 4.5, grow = low ? 1.12 : 1.085, rows = []; let d = -10, st = first; while (half + d < 2640) { rows.push(d); d += st; if (d > 8) st *= grow; } rows.push(2650 - half);
  const V = rows.length, H = (x, z) => def.height(x, z), out = [];
  // a square at the seam that becomes a circle further out
  const place = (a, d) => { const c = Math.cos(a), s = Math.sin(a), sq = half / Math.max(Math.abs(c), Math.abs(s)), k = smooth(0, 700, d), r = (sq * (1 - k) + half * 1.2 * k) + d * (1 + (1 - k) * (sq / half - 1)); return [c * r, s * r]; };
  for (let p = 0; p < P; p++) {
    const n = U / P + 1, pos = new Float32Array(n * V * 3), nor = new Int8Array(n * V * 4), dat = new Uint8Array(n * V * 4), ind = new Uint32Array((n - 1) * (V - 1) * 6);
    for (let j = 0; j < V; j++) for (let i = 0; i < n; i++) {
      const a = (p * U / P + i) / U * Math.PI * 2 + Math.PI / 4, [x, z] = place(a, rows[j]), q = i + n * j, e = Math.max(2, (j ? rows[j] - rows[j - 1] : first) * .55), X0 = H(x - e, z), X1 = H(x + e, z), Z0 = H(x, z - e), Z1 = H(x, z + e), hx = (X1 - X0) / (2 * e), hz = (Z1 - Z0) / (2 * e), l = Math.hypot(hx, 1, hz), round = smooth(4, 60, rows[j]) * .8 /* a crest narrower than the net is drawn round, or it would be a saw */, y = H(x, z) * (1 - round) + (X0 + X1 + Z0 + Z1) / 4 * round - (rows[j] < -5 ? 1.6 : rows[j] < 0 ? .5 : 0);
      pos.set([x, y, z], q * 3); nor.set([-hx / l * 127, 127 / l, -hz / l * 127, 0], q * 4); const wide = e * 5, bowl = (H(x + wide, z) + H(x - wide, z) + H(x, z + wide) + H(x, z - wide)) / 4 - y; dat.set([255 * clamp(1 - Math.max(0, bowl) / (wide * .7), .3, 1), 0, 0, 0], q * 4);
    }
    let k = 0; for (let j = 0; j < V - 1; j++) for (let i = 0; i < n - 1; i++) { const a = i + n * j, b = a + 1, c = a + n, e = c + 1; ind[k++] = a; ind[k++] = b; ind[k++] = c; ind[k++] = b; ind[k++] = e; ind[k++] = c; }
    out.push({ pos, nor, dat, ind });
  }
  return out;
}
// What of the sun and what of the sky reaches each place of the volume, on a grid twice as coarse as the rock. Four bytes: the sun is seen from a up to b and again from c on (b = c = 255: no gap), and how much of the sky is open
export function lightVolume(F, land, def, step = 2) {
  const n = F.n.map(v => Math.ceil(v / step)), s = F.vox * step, o = F.o, D = new Uint8Array(n[0] * n[1] * n[2] * 4), X = n[0], XY = n[0] * n[1], out = (x, y, z) => y > F.hi[1] || x < o[0] || z < o[2] || x > F.hi[0] || z > F.hi[2] || y < o[1];
  const N0 = F.nx, N1 = F.nx * F.ny, iv = 1 / F.vox, DD = F.d, pick = (x, y, z) => DD[((x - o[0]) * iv + .5 | 0) + N0 * ((y - o[1]) * iv + .5 | 0) + N1 * ((z - o[2]) * iv + .5 | 0)]; // the nearest voxel is near enough for a grid twice as coarse
  const sky = (x, y, z, d) => { let t = 1, r = 1; for (let i = 0; i < 40 && t < 130; i++) { const px = x + d[0] * t, py = y + d[1] * t, pz = z + d[2] * t; if (out(px, py, pz)) return r; const h = pick(px, py, pz); if (h < .05) return 0; r = Math.min(r, 5 * h / t); t += h < 2 ? 2 : h; } return r; };
  const sees = (x, y, z, d, tan) => { let t = 1; for (let i = 0; i < 90; i++) { const px = x + d[0] * t, py = y + d[1] * t, pz = z + d[2] * t; if (out(px, py, pz)) return tan > land.low(px, py, pz); const h = pick(px, py, pz); if (h < .05) return false; t += h < 2 ? 2 : h; } return true; };
  const UPS = []; for (let i = 0; i < 9; i++) { const u = Math.sqrt(1 - (i + .5) / 9 * .93), a = i * 2.39996, r = Math.sqrt(1 - u * u); UPS.push([Math.cos(a) * r, u, Math.sin(a) * r]); } const sum = UPS.reduce((a, d) => a + d[1], 0), E = Array.from({ length: STEPS }, (_, i) => 2 + 2 * i), SD = E.map(e => sunDir(def.az, e)), TN = E.map(e => Math.tan(e * Math.PI / 180));
  // the highest rock of every column, and the slope up to it: above the steepest of those nothing can stand before the sun, so most of the air is done with one look
  const { nx, ny, nz, d: R } = F, TOP = new Float32Array(X * n[2]).fill(-999); for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) { let y = ny - 1; while (y > 0 && R[i + nx * (y + ny * k)] > 0) y--; const c = (i / step | 0) + X * (k / step | 0), v = o[1] + (y + 1) * F.vox; if (v > TOP[c]) TOP[c] = v; }
  const ux = Math.cos(def.az), uz = Math.sin(def.az), most = Math.min(STEPS, Math.ceil(((def.steps?.[0] ?? 26) + 3) / 2)), steep = (x, y, z) => { let m = -1, t = 3; for (let i = 0; i < 60; i++) { const px = x + ux * t, pz = z + uz * t, a = (px - o[0]) / s | 0, b = (pz - o[2]) / s | 0; if (px < o[0] || pz < o[2] || a >= X || b >= n[2]) return Math.max(m, land.low(px, y, pz)); let v = TOP[a + X * b]; if (a + 1 < X) v = Math.max(v, TOP[a + 1 + X * b]); if (b + 1 < n[2]) v = Math.max(v, TOP[a + X * (b + 1)]); m = Math.max(m, (v - y) / Math.max(2, t - s)); t += s * 1.0; if (t > 60) t += t * .05; } return m; };
  const p = [0, 0, 0], place = (i, j, k) => { let x = o[0] + i * s, y = o[1] + j * s, z = o[2] + k * s; const d = F.sample(x, y, z); if (d < -s * 1.9) return -99; if (d < 2.2) { /* just inside the rock: what stands in front of it counts */ const h = F.vox; let gx = F.sample(x + h, y, z) - F.sample(x - h, y, z), gy = F.sample(x, y + h, z) - F.sample(x, y - h, z), gz = F.sample(x, y, z + h) - F.sample(x, y, z - h); const g = Math.hypot(gx, gy, gz) || 1, m = 2.4 - d; x += gx / g * m; y += gy / g * m; z += gz / g * m; } p[0] = x; p[1] = y; p[2] = z; return d; };
  let sureT = 9; const cut = (lo, hi, was) => { /* where between two heights does it change */ for (let i = 0; i < 2; i++) { const m = (lo + hi) / 2, v = Math.tan(m * Math.PI / 180) > sureT || sees(p[0], p[1], p[2], sunDir(def.az, m), Math.tan(m * Math.PI / 180)); if (v === was) lo = m; else hi = m; } return clamp((lo + hi) / 2 / DEG * 255, 0, 250); };
  // every second place first; one between them is only asked if those around it do not agree
  const near = [0, 0, 0, 0, 0, 0, 0, 0]; for (let turn = 0; turn < 2; turn++) for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) {
    const even = !(i & 1 || j & 1 || k & 1); if (even === !!turn) continue; const q = 4 * (i + X * j + XY * k);
    if (turn) { let c = 0, lo = 999, hi = -1, same = true; for (let z = k & ~1; z <= k + (k & 1); z += 2) for (let y = j & ~1; y <= j + (j & 1); y += 2) for (let x = i & ~1; x <= i + (i & 1); x += 2) { if (x >= n[0] || y >= n[1] || z >= n[2]) { same = false; continue; } const b = 4 * (x + X * y + XY * z), v = D[b]; if (D[b + 1] < 255) same = false; if (v === 255 && D[b + 3] === 1) same = false; lo = Math.min(lo, v); hi = Math.max(hi, v); c += v; near[0]++; } if (same && hi - lo < 9) { D[q] = (lo + hi) >> 1; D[q + 1] = D[q + 2] = 255; continue; } }
    const d = place(i, j, k); D[q] = D[q + 1] = D[q + 2] = 255; if (d < -90) { D[q + 3] = 1; continue; }
    let was = false, m = 0; const sure = sureT = steep(p[0], p[1], p[2]); for (let e = 0; e < most && m < 3; e++) { const v = TN[e] > sure || sees(p[0], p[1], p[2], SD[e], TN[e]); if (v !== was) { D[q + m++] = e ? cut(E[e - 1], E[e], was) : 0; was = v; } } if (m === 2) D[q + 2] = 255;
    if (!(i & 1) && !(j & 1) && !(k & 1)) { if (d >= 59.5) { D[q + 3] = 250; continue; } let v = 0; for (const u of UPS) v += u[1] * sky(p[0], p[1], p[2], u); D[q + 3] = 255 * v / sum; }
  }
  // the sky was asked at every second place; fill in the ones between
  for (const [a, w] of [[0, 1], [1, X], [2, XY]]) for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const c = [i, j, k]; if (!(c[a] & 1)) continue; if (c.some((v, b) => b > a && v & 1)) continue; const q = 4 * (i + X * j + XY * k) + 3, u = D[q - 4 * w], v = c[a] + 1 < n[a] ? D[q + 4 * w] : u; D[q] = (u + v) >> 1; }
  return { n, s, d: D };
}
