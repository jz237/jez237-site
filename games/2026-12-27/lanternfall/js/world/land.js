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
  // Above its top the solids in it still count (render/outdoors.js says the same line), or a ray from the sky would go through the bridge
  sample(x, y, z) { const o = this.o, h = this.hi; if (x < o[0] || z < o[2] || x > h[0] || z > h[2]) return this.land.sd(x, y, z); return y > h[1] ? Math.min(this.land.sd(x, y, z), y - h[1] + super.sample(x, h[1], z)) : super.sample(x, y, z); }
}
// The far ground as one sheet in eight pieces: it begins ten metres inside the volume, a little below its rock, and ends behind the horizon.
// Every spoke has the same number of corners, but lays them where its own ground bends: they lie close at a crest and wide on a slope, and as the crest wanders from spoke to spoke they wander with it
export function farMesh(def, half, low) {
  const U = low ? 224 : 384, V = low ? 26 : 39, P = 8, K = low ? 110 : 180, SEAM = low ? [-10, -3, 5] : [-10, -5, 0, 6], S = SEAM.length, END = 2650 - half, from = SEAM[S - 1], out = [], H = (x, z) => def.height(x, z);
  // a square at the seam that becomes a circle further out
  const place = (a, d) => { const c = Math.cos(a), s = Math.sin(a), sq = half / Math.max(Math.abs(c), Math.abs(s)), k = smooth(0, 700, d), r = (sq * (1 - k) + half * 1.2 * k) + d * (1 + (1 - k) * (sq / half - 1)); return [c * r, s * r]; }, ang = i => i / U * Math.PI * 2 + Math.PI / 4;
  const T = new Float32Array(K), base = new Float32Array(K); for (let k = 0; k < K; k++) T[k] = from + 60 * (Math.exp(k / (K - 1) * Math.log(1 + (END - from) / 60)) - 1);
  for (let k = 1; k < K; k++) base[k] = (T[k] - T[k - 1]) / (7 + (T[k] + T[k - 1]) * .05); // how close they lie with nothing to see there
  const B = new Float32Array(U * K), y = new Float32Array(K); for (let i = 0; i < U; i++) { for (let k = 0; k < K; k++) { const [x, z] = place(ang(i), T[k]); y[k] = H(x, z); } for (let k = 1; k < K - 1; k++) { const l = T[k] - T[k - 1], m = T[k + 1] - T[k]; B[i * K + k] = Math.min(1, Math.abs((y[k + 1] - y[k]) / m - (y[k] - y[k - 1]) / l)) * smooth(2300, 900, T[k]); } }
  const D = new Float32Array(U * V), sum = new Float32Array(K), bend = low ? .5 : .85; for (let i = 0; i < U; i++) {
    sum[0] = 0; for (let k = 1; k < K; k++) { let c = 0; for (let a = -4; a <= 4; a++) for (let b = -1; b <= 1; b++) { const q = Math.min(K - 1, Math.max(0, k + b)); c += B[((i + a + U) % U) * K + q] * (5 - Math.abs(a)) * (2 - Math.abs(b)); } sum[k] = sum[k - 1] + base[k] + bend * c / 100; }
    for (let j = 0; j < V; j++) { if (j < S) { D[i * V + j] = SEAM[j]; continue; } const w = (j - S + 1) / (V - S) * sum[K - 1]; let k = 1; while (k < K - 1 && sum[k] < w) k++; D[i * V + j] = j === V - 1 ? END : T[k - 1] + (T[k] - T[k - 1]) * (w - sum[k - 1]) / (sum[k] - sum[k - 1]); }
  }
  for (let p = 0; p < P; p++) {
    const n = U / P + 1, pos = new Float32Array(n * V * 3), nor = new Int8Array(n * V * 4), dat = new Uint8Array(n * V * 4), ind = new Uint32Array((n - 1) * (V - 1) * 6);
    for (let j = 0; j < V; j++) for (let i = 0; i < n; i++) {
      const u = (p * U / P + i) % U, R = u * V, d = D[R + j], [x, z] = place(ang(u), d), q = i + n * j, e = Math.max(2.5, Math.min(j ? d - D[R + j - 1] : 9, j < V - 1 ? D[R + j + 1] - d : 1e9) * .5), X0 = H(x - e, z), X1 = H(x + e, z), Z0 = H(x, z - e), Z1 = H(x, z + e), hx = (X1 - X0) / (2 * e), hz = (Z1 - Z0) / (2 * e), l = Math.hypot(hx, 1, hz), round = smooth(4, 60, d) * .5 /* a crest narrower than the net is drawn round, or it would be a saw */, y = H(x, z) * (1 - round) + (X0 + X1 + Z0 + Z1) / 4 * round - (d < -4 ? 1.6 : d < 1 ? .5 : 0);
      pos.set([x, y, z], q * 3); nor.set([-hx / l * 127, 127 / l, -hz / l * 127, 0], q * 4); const wide = Math.min(60, e * 5), bowl = (H(x + wide, z) + H(x - wide, z) + H(x, z + wide) + H(x, z - wide)) / 4 - y; dat.set([255 * clamp(1 - Math.max(0, bowl) / (wide * .7), .3, 1), 0, 0, 0], q * 4);
    }
    // each four corners are split along the shorter way over the ground, so that the edge follows the crest
    const Y = q => pos[q * 3 + 1]; let k = 0; for (let j = 0; j < V - 1; j++) for (let i = 0; i < n - 1; i++) { const a = i + n * j, b = a + 1, c = a + n, e = c + 1; if (Math.abs(Y(b) - Y(c)) <= Math.abs(Y(a) - Y(e))) { ind[k++] = a; ind[k++] = b; ind[k++] = c; ind[k++] = b; ind[k++] = e; ind[k++] = c; } else { ind[k++] = a; ind[k++] = b; ind[k++] = e; ind[k++] = a; ind[k++] = e; ind[k++] = c; } }
    out.push({ pos, nor, dat, ind });
  }
  return out;
}
// What of the sun and what of the sky reaches each place of the volume, on a grid twice as coarse as the rock. Four bytes: the sun is seen from a up to b and again from c on (b = c = 255: no gap), and how much of the sky is open. from, to: only these layers of it (even numbers), so that two workers can share it. said(k): how much of it is done, 0..1
export function lightVolume(F, land, def, step = 2, from = 0, to = 1e9, said = null) {
  const n = F.n.map(v => Math.ceil(v / step)), s = F.vox * step, o = F.o, D = new Uint8Array(n[0] * n[1] * n[2] * 4), X = n[0], XY = n[0] * n[1], out = (x, y, z) => y > F.hi[1] || x < o[0] || z < o[2] || x > F.hi[0] || z > F.hi[2] || y < o[1];
  const N0 = F.nx, N1 = F.nx * F.ny, iv = 1 / F.vox, DD = F.d, pick = (x, y, z) => DD[((x - o[0]) * iv + .5 | 0) + N0 * ((y - o[1]) * iv + .5 | 0) + N1 * ((z - o[2]) * iv + .5 | 0)]; // the nearest voxel is near enough for a grid twice as coarse
  const sky = (x, y, z, d) => { let t = 1, r = 1; for (let i = 0; i < 40 && t < 130; i++) { const px = x + d[0] * t, py = y + d[1] * t, pz = z + d[2] * t; if (out(px, py, pz)) return r; const h = pick(px, py, pz); if (h < .05) return 0; r = Math.min(r, 5 * h / t); t += h < 2 ? 2 : h; } return r; };
  const o0 = o[0], o1 = o[1], o2 = o[2], ex = (F.hi[0] - o0) * iv + .5, ey = (F.hi[1] - o1) * iv + .5, ez = (F.hi[2] - o2) * iv + .5; // the same walk for the sun, reckoned in voxels, for it is asked some millions of times. Far from rock it reads a small copy, a byte for each eight voxels, which stays at hand; near it the volume
  const c0 = F.nx + 1 >> 1, c1 = c0 * (F.ny + 1 >> 1), SM = new Uint8Array(c1 * (F.nz + 1 >> 1)); for (let k = 0, q = 0; k < F.nz; k += 2) for (let j = 0; j < F.ny; j += 2) for (let i = 0, r = N0 * j + N1 * k; i < F.nx; i += 2) SM[q++] = Math.max(0, Math.min(255, DD[r + i] * 4 - 2 * F.vox * 4));
  const sees = (x, y, z, d, tan) => { const ax = (x - o0) * iv + .5, ay = (y - o1) * iv + .5, az = (z - o2) * iv + .5, dx = d[0] * iv, dy = d[1] * iv, dz = d[2] * iv; let t = 1; for (let i = 0; i < 120; i++) { const px = ax + dx * t, py = ay + dy * t, pz = az + dz * t; if (py > ey || px < .5 || pz < .5 || px > ex || pz > ez || py < .5) return tan > land.low(x + d[0] * t, y + d[1] * t, z + d[2] * t); const f = SM[(px >> 1) + c0 * (py >> 1) + c1 * (pz >> 1)]; if (f > 16) { t += f * .25; continue; } const h = DD[(px | 0) + N0 * (py | 0) + N1 * (pz | 0)]; if (h < .05) return false; t += h < 2 ? 2 : h; } return true; };
  const UPS = []; for (let i = 0; i < 9; i++) { const u = Math.sqrt(1 - (i + .5) / 9 * .93), a = i * 2.39996, r = Math.sqrt(1 - u * u); UPS.push([Math.cos(a) * r, u, Math.sin(a) * r]); } const sum = UPS.reduce((a, d) => a + d[1], 0), E = Array.from({ length: STEPS }, (_, i) => 2 + 2 * i), SD = E.map(e => sunDir(def.az, e)), TN = E.map(e => Math.tan(e * Math.PI / 180));
  // the highest rock of every column, and the slope up to it: above the steepest of those nothing can stand before the sun, so most of the air is done with one look
  const { nx, ny, nz, d: R } = F, TOP = new Float32Array(X * n[2]).fill(-999); for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) { let y = ny - 1; while (y > 0 && R[i + nx * (y + ny * k)] > 0) y--; const c = (i / step | 0) + X * (k / step | 0), v = o[1] + (y + 1) * F.vox; if (v > TOP[c]) TOP[c] = v; }
  const ux = Math.cos(def.az), uz = Math.sin(def.az), most = Math.min(STEPS, Math.ceil(((def.steps?.[0] ?? 26) + 3) / 2)), steep = (x, y, z) => { let m = -1, t = 3; for (let i = 0; i < 60; i++) { const px = x + ux * t, pz = z + uz * t, a = (px - o[0]) / s | 0, b = (pz - o[2]) / s | 0; if (px < o[0] || pz < o[2] || a >= X || b >= n[2]) return Math.max(m, land.low(px, y, pz)); let v = TOP[a + X * b]; if (a + 1 < X) v = Math.max(v, TOP[a + 1 + X * b]); if (b + 1 < n[2]) v = Math.max(v, TOP[a + X * (b + 1)]); m = Math.max(m, (v - y) / Math.max(2, t - s)); t += s * 1.0; if (t > 60) t += t * .05; } return m; };
  const p = [0, 0, 0], place = (i, j, k) => { let x = o[0] + i * s, y = o[1] + j * s, z = o[2] + k * s; const d = F.sample(x, y, z); if (d < -s * 1.9) return -99; if (d < 2.2) { /* just inside the rock: what stands in front of it counts */ const h = F.vox; let gx = F.sample(x + h, y, z) - F.sample(x - h, y, z), gy = F.sample(x, y + h, z) - F.sample(x, y - h, z), gz = F.sample(x, y, z + h) - F.sample(x, y, z - h); const g = Math.hypot(gx, gy, gz) || 1, m = 2.4 - d; x += gx / g * m; y += gy / g * m; z += gz / g * m; } p[0] = x; p[1] = y; p[2] = z; return d; };
  let sureT = 9; const cut = (lo, hi, was) => { /* where between two heights does it change */ for (let i = 0; i < 2; i++) { const m = (lo + hi) / 2, v = Math.tan(m * Math.PI / 180) > sureT || sees(p[0], p[1], p[2], sunDir(def.az, m), Math.tan(m * Math.PI / 180)); if (v === was) lo = m; else hi = m; } return clamp((lo + hi) / 2 / DEG * 255, 0, 250); };
  // every second place first; one between them is only asked if those around it do not agree
  const near = [0, 0, 0, 0, 0, 0, 0, 0]; const end = Math.min(n[2], to + 1); for (let turn = 0; turn < 2; turn++) for (let k = from; k < end; k++) { if (said && !(k & 7)) said((turn ? .4 : 0) + (turn ? .6 : .4) * (k - from) / (end - from)); for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) {
    const even = !(i & 1 || j & 1 || k & 1); if (even === !!turn) continue; const q = 4 * (i + X * j + XY * k);
    if (turn) { let c = 0, lo = 999, hi = -1, same = true; for (let z = k & ~1; z <= k + (k & 1); z += 2) for (let y = j & ~1; y <= j + (j & 1); y += 2) for (let x = i & ~1; x <= i + (i & 1); x += 2) { if (x >= n[0] || y >= n[1] || z >= n[2]) { same = false; continue; } const b = 4 * (x + X * y + XY * z), v = D[b]; if (D[b + 1] < 255) same = false; if (v === 255 && D[b + 3] === 1) same = false; lo = Math.min(lo, v); hi = Math.max(hi, v); c += v; near[0]++; } if (same && hi - lo < 9) { D[q] = (lo + hi) >> 1; D[q + 1] = D[q + 2] = 255; continue; } }
    const d = place(i, j, k); D[q] = D[q + 1] = D[q + 2] = 255; if (d < -90) { D[q + 3] = 1; continue; }
    let was = false, m = 0; const sure = sureT = steep(p[0], p[1], p[2]); for (let e = 0; e < most && m < 3; e++) { const v = TN[e] > sure || sees(p[0], p[1], p[2], SD[e], TN[e]); if (v !== was) { D[q + m++] = e ? cut(E[e - 1], E[e], was) : 0; was = v; } } if (m === 2) D[q + 2] = 255;
    if (!(i & 1) && !(j & 1) && !(k & 1)) { if (d >= 59.5) { D[q + 3] = 250; continue; } let v = 0; for (const u of UPS) v += u[1] * sky(p[0], p[1], p[2], u); D[q + 3] = 255 * v / sum; }
  } }
  // the sky was asked at every second place; fill in the ones between
  for (const [a, w] of [[0, 1], [1, X], [2, XY]]) for (let k = from; k < end; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const c = [i, j, k]; if (!(c[a] & 1)) continue; if (c.some((v, b) => b > a && v & 1)) continue; const q = 4 * (i + X * j + XY * k) + 3, u = D[q - 4 * w], v = c[a] + 1 < n[a] ? D[q + 4 * w] : u; D[q] = (u + v) >> 1; }
  return { n, s, d: from || to < n[2] ? D.slice(4 * XY * from, 4 * XY * Math.min(to, n[2])) : D };
}
// The heights a place sees the sun between, made ready to be mixed. A place without a gap says 255 for both its ends; mixed with a neighbour that has one, somewhere between the two a gap opens that neither of them knows, and a thin
// dark line crawls over sunlit dust. So whoever stands next to a gap gets one of no width, in the middle of it. Only the picture reads this copy; the rule reads whole cells
export function seamless(d, [X, Y, Z]) {
  const o = new Uint8Array(d), XY = X * Y, sum = new Uint16Array(XY * Z), num = new Uint8Array(XY * Z); for (let k = 0, n = 0; k < Z; k++) for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++, n++) { const b = d[4 * n + 1], c = d[4 * n + 2]; if (b >= c || c === 255) continue; const m = b + c >> 1;
    for (let z = k ? k - 1 : 0; z <= k + 1 && z < Z; z++) for (let y = j ? j - 1 : 0; y <= j + 1 && y < Y; y++) for (let x = i ? i - 1 : 0, p = x + X * y + XY * z; x <= i + 1 && x < X; x++, p++) if (d[4 * p + 1] === 255) { sum[p] += m; num[p]++; } }
  for (let p = 0; p < num.length; p++) if (num[p]) o[4 * p + 1] = o[4 * p + 2] = Math.round(sum[p] / num[p]); return o;
}
// What the volume is sure of (sureAt() in render/outdoors.js asks it): for every place the worst and the best of the eight cells round it. What lies in the rock says nothing and is not asked (rock: the distance in each of these places), or a plank would know the dark on its other side. Four bytes: how high the sun has to stand till all see it (a gap counts as not yet), till the first one sees it, how much sky the closest one has, and whether any of them stands in the air
export function sureness(d, [X, Y, Z], rock) {
  const n = X * Y * Z, XY = X * Y; let a = new Uint8Array(n * 4), b = new Uint8Array(n * 4); for (let i = 0, q = 0; i < n; i++, q += 4) { const deep = rock(i) < -1; a[q] = deep ? 0 : d[q + 1] < d[q + 2] ? d[q + 2] : d[q]; a[q + 1] = deep ? 255 : d[q]; a[q + 2] = deep ? 255 : d[q + 3]; a[q + 3] = deep ? 0 : 1; }
  // for the worst one place more is asked to each side: the shadow of a stick falls between two of them
  for (const [step, len] of [[4, X], [4 * X, Y], [4 * XY, Z]]) { const wide = step !== 4 * X; for (let k = 0, q = 0; k < Z; k++) for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++, q += 4) { const at = step === 4 ? i : step === 4 * X ? j : k, r = at < len - 1 ? q + step : q; let w = Math.max(a[q], a[r]); if (wide) { if (at > 0) w = Math.max(w, a[q - step]); if (at < len - 2) w = Math.max(w, a[r + step]); } b[q] = w; b[q + 1] = Math.min(a[q + 1], a[r + 1]); b[q + 2] = Math.min(a[q + 2], a[r + 2]); b[q + 3] = a[q + 3] | a[r + 3]; } [a, b] = [b, a]; }
  for (let q = 0; q < a.length; q += 4) if (!a[q + 3]) { a[q] = 255; a[q + 1] = a[q + 2] = 0; } return a; // all in the rock: nobody knows
}
