import { PLACES, dir } from './places.js';
export const rng = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const CELLS = 384;
const frame = (n) => { const h = Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], u = x(h, n), m = Math.hypot(...u), U = u.map((q) => q / m); return [U, x(n, U)]; };
export const cellOf = (d) => { const a = d.map(Math.abs); let f, u, v, m; if (a[0] >= a[1] && a[0] >= a[2]) { m = a[0]; f = d[0] > 0 ? 0 : 1; u = d[0] > 0 ? -d[2] : d[2]; v = -d[1]; } else if (a[1] >= a[2]) { m = a[1]; f = d[1] > 0 ? 2 : 3; u = d[0]; v = d[1] > 0 ? d[2] : -d[2]; } else { m = a[2]; f = d[2] > 0 ? 4 : 5; u = d[2] > 0 ? d[0] : -d[0]; v = -d[1]; } const q = (w) => Math.min(CELLS - 1, Math.max(0, Math.floor((w / m + 1) * 0.5 * CELLS))); return [f, q(u), q(v)]; };
// Each star: direction, temperature, and the solid angle it would need as a blackbody (its true size on the sky).
export function catalogue(extra = []) {
  const R = rng(74400), S = [], add = (d, T, lum) => S.push([d[0], d[1], d[2], T, lum]);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.2831853 * R());
  // lum = visible brightness at rest, in arbitrary magnitudes flux units; converted to size below
  const field = () => { const m = 9.2 * Math.pow(R(), 0.42); return 90 * Math.pow(10, -0.4 * m); };
  const n = [0.35, 0.42, 0.84], nl = Math.hypot(...n), N = n.map((q) => q / nl);
  let k = 0; while (k < 62000) { const z = 2 * R() - 1, f = 6.2831853 * R(), s = Math.sqrt(1 - z * z), d = [s * Math.cos(f), s * Math.sin(f), z], y = d[0] * N[0] + d[1] * N[1] + d[2] * N[2]; if (R() > 0.16 + 0.84 * Math.exp(-(y * y) / 0.05)) continue; k++;
    const q = R(), T = q < 0.42 ? 2900 + 1500 * R() : q < 0.8 ? 4400 + 2600 * R() : q < 0.95 ? 7000 + 5000 * R() : 12000 + 22000 * R() ** 2; add(d, T, field() * (T > 9000 ? 1.8 : 1)); }
  // the cluster: 40,000 stars, King-like profile, an honest old population with blue stragglers and red giants
  const c = PLACES.cluster, [cu, cv] = frame(c);
  for (let i = 0; i < 40000; i++) { const u = R(), rad = 0.0105 * Math.sqrt(Math.pow(1 - u * 0.985, -0.95) - 1), f = 6.2831853 * R(), x = rad * Math.cos(f), y = rad * Math.sin(f) * 0.93; const d = c.map((q, j) => q + x * cu[j] + y * cv[j]), m = Math.hypot(...d), t = R(); let T, L;
    if (t < 0.012) { T = 3500 + 900 * R(); L = 1.1 + 3 * R() ** 3; } else if (t < 0.02) { T = 8500 + 9000 * R(); L = 0.55 + 0.4 * R(); } else if (t < 0.028) { T = 7500 + 4000 * R(); L = 0.25 * R() + 0.1; } else { const w = R() ** 0.5; T = 6300 - 2600 * w; L = 0.13 * Math.pow(10, -1.9 * w); }
    add(d.map((q) => q / m), T, L * 1.15); }
  // the cluster's unresolved light, spread over many faint members
  for (let i = 0; i < 9000; i++) { const u = R(), rad = 0.0085 * Math.sqrt(-Math.log(1 - u * 0.97)), f = 6.2831853 * R(); const x = rad * Math.cos(f), y = rad * Math.sin(f) * 0.93, d = c.map((q, j) => q + x * cu[j] + y * cv[j]), m = Math.hypot(...d); add(d.map((q) => q / m), 4300 + 1500 * R(), 0.035); }
  // a few dozen bright, named-in-spirit stars
  for (let i = 0; i < 46; i++) { const z = 2 * R() - 1, f = 6.2831853 * R(), s = Math.sqrt(1 - z * z); const T = [3300, 3900, 4800, 5900, 7600, 9800, 14000, 24000][Math.floor(R() * 8)]; add([s * Math.cos(f), s * Math.sin(f), z], T, 60 + 260 * R() ** 3); }
  for (const e of extra) add(e.d, e.T, e.lum);
  return S;
}
const c2 = 1.4388e7, vis = (T) => 1 / Math.expm1(c2 / (555 * T)); // brightness of a surface near 555 nm
export function packStars(S) {
  const V6 = vis(6000), cells = CELLS * CELLS * 6, count = new Uint32Array(cells), id = new Uint32Array(S.length);
  S.forEach((s, i) => { const [f, u, v] = cellOf(s), c = f * CELLS * CELLS + v * CELLS + u; id[i] = c; count[c]++; });
  const start = new Uint32Array(cells); for (let i = 1; i < cells; i++) start[i] = start[i - 1] + count[i - 1];
  const order = Uint32Array.from(S.keys()).sort((a, b) => id[a] - id[b] || S[b][4] - S[a][4]);
  const W = 1024, H = Math.ceil((S.length * 2) / W), data = new Float32Array(W * H * 4), index = new Uint32Array(cells);
  order.forEach((s, i) => { const q = S[s]; data.set([q[0], q[1], q[2], q[3]], i * 8); data.set([(q[4] * V6) / vis(q[3]), q[4], q[5] || 0, 0], i * 8 + 4); });
  for (let i = 0; i < cells; i++) index[i] = (start[i] << 8) | Math.min(255, count[i]);
  return { W, H, data, index, max: count.reduce((a, b) => Math.max(a, b), 0) };
}
// mean starlight for places where a pixel holds many stars: three temperature bins, per steradian
export const BINS = [3700, 5800, 12000];
export function meanStars(S, n) {
  const px = new Float32Array(n * n * 6 * 4), V6 = vis(6000), k = n / CELLS; // solid angle of a texel varies over the face
  for (const s of S) { const a = Math.max(Math.abs(s[0]), Math.abs(s[1]), Math.abs(s[2])), om = (4 / (n * n)) * a ** 3; const [f, u0, v0] = cellN(s, n); const T = s[3], b = T < 4600 ? 0 : T < 8000 ? 1 : 2; px[(f * n * n + v0 * n + u0) * 4 + b] += s[4] * (V6 / vis(BINS[b])) / om; }
  return px;
}
function cellN(d, n) { const a = d.map(Math.abs).slice(0, 3); let f, u, v, m; if (a[0] >= a[1] && a[0] >= a[2]) { m = a[0]; f = d[0] > 0 ? 0 : 1; u = d[0] > 0 ? -d[2] : d[2]; v = -d[1]; } else if (a[1] >= a[2]) { m = a[1]; f = d[1] > 0 ? 2 : 3; u = d[0]; v = d[1] > 0 ? d[2] : -d[2]; } else { m = a[2]; f = d[2] > 0 ? 4 : 5; u = d[2] > 0 ? d[0] : -d[0]; v = -d[1]; } const q = (w) => Math.min(n - 1, Math.max(0, Math.floor((w / m + 1) * 0.5 * n))); return [f, q(u), q(v)]; }
