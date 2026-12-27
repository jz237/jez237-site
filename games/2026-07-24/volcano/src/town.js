// Port Ember: where everything stands, and the small meshes seen from its streets. Units are kilometres, so 0.001 is a metre.
export const TOWN = [2.45, 3.75];
const ta = Math.atan2(TOWN[1], TOWN[0]), A = ta + 0.3, cs = Math.cos(A), sn = Math.sin(A);
export const OUT = [Math.cos(ta), Math.sin(ta)], SIDE = [-OUT[1], OUT[0]]; // seaward, and along the shore
export const MAPW = 1.6, HMAX = 0.024; // town map: width covered, height stored as 1.0
export const TOWNDIR = ta;
const grid = (u, v) => [TOWN[0] + v * cs - u * sn, TOWN[1] + v * sn + u * cs]; // street grid to world
const shore = (o, s) => [TOWN[0] + OUT[0] * o + SIDE[0] * s, TOWN[1] + OUT[1] * o + SIDE[1] * s];
export const PIER = { from: 0.40, to: 0.76, half: 0.0055, top: 0.0032, arm: 0.10 };
// pier deck height under a point, or null
export function pierAt(x, z) {
  const dx = x - TOWN[0], dz = z - TOWN[1], o = dx * OUT[0] + dz * OUT[1], s = dx * SIDE[0] + dz * SIDE[1], P = PIER;
  return (o > P.from && o < P.to && Math.abs(s) < P.half) || (Math.abs(o - P.to + P.half) < P.half && s > -P.half && s < P.arm) ? P.top : null;
}
export const SPOTS = { pier: { at: shore(0.686, 0.0012), look: ta + Math.PI, up: 0 }, street: { at: grid(0.041, 0.17), look: ta + Math.PI + 0.10, up: 0 }, tower: { at: null, look: ta + Math.PI, up: 0.021 } }; // the tower is wherever the church is

const rng = s => () => ((s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0) >>> 0) / 4294967296;

// x z rot size | health burn seed height
export function houses() {
  const rnd = rng(1234567), h = [];
  for (let i = -9; i <= 9; i++) for (let j = -7; j <= 7; j++) for (let k = 0; k < 4; k++) {
    const u = i * 0.082 + ((k & 1) - 0.5) * 0.038 + (rnd() - 0.5) * 0.008, v = j * 0.074 + ((k >> 1) - 0.5) * 0.034 + (rnd() - 0.5) * 0.006; if (rnd() < 0.12) continue; const e = Math.hypot(u / 0.74, v / 0.5);
    if (e > 0.55 + rnd() * 0.45) continue;
    h.push(...grid(u, v), A + (rnd() < 0.5 ? 0 : Math.PI / 2) + (rnd() - 0.5) * 0.12, 0.0054 + rnd() * 0.0032, 1, 0, rnd(), -1);
  }
  // a row along the waterfront
  for (let s = -0.27; s <= 0.27; s += 0.026 + rnd() * 0.008) if (Math.abs(s) > 0.022) h.push(...shore(0.405 + rnd() * 0.02 - Math.abs(s) * 0.22, s), ta + (rnd() - 0.5) * 0.12, 0.0060 + rnd() * 0.0028, 1, 0, rnd(), -1);
  // lots under water, on ground too steep to build, or run into by the waterfront row. Redo this list if the ground or the layout changes
  const gone = new Set([26, 27, 76, 110, 146, 147, 216, 412, 417, 422]); return new Float32Array(h.filter((_, i) => !gone.has(i >> 3)));
}
export const houseSize = (s, r) => { const f = x => x - Math.floor(x); return [s, s * (0.75 + 0.75 * f(r * 7.3)), s * (1.0 + 0.5 * f(r * 3.1))]; }; // half width, wall height, half length: same as the shader

function lamps() {
  const o = [];
  for (let i = -9; i < 9; i++) for (let j = -7; j <= 7; j++) { const u = (i + 0.5) * 0.082, v = j * 0.074; if (Math.hypot(u / 0.70, v / 0.46) < 0.95 && (i + j) % 2 === 0) o.push([...grid(u + 0.0042, v), 1]); }
  for (let k = 0; k < 9; k++) o.push([...shore(PIER.from + 0.05 + k * 0.036, 0.0046), 0]);
  return o;
}

// ------------------------------------------------------------------ meshes: position + anchor mode | normal + glow | colour + material | anchor
// materials: 0 plain, 1 leaves, 2 lamp glass (after dark), 3 lighthouse lantern, 4 stone, 5 boat lights
class Mesh {
  constructor() { this.v = []; this.a = [0, 0]; this.mode = 0; }
  tri(a, b, c, col, mat = 0, glow = 0, n) {
    if (!n) { const u = b.map((x, i) => x - a[i]), w = c.map((x, i) => x - a[i]); n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...n) || 1; n = n.map(x => x / l); }
    for (const p of [a, b, c]) this.v.push(...p, this.mode, ...n, glow, ...col, mat, ...this.a, 0, 0);
  }
  quad(a, b, c, d, col, mat, glow, n) { this.tri(a, b, c, col, mat, glow, n); this.tri(a, c, d, col, mat, glow, n); }
  // box standing on y0, turned by r
  box(x, y0, z, hx, h, hz, r, col, mat = 0, glow = 0, bottom = false) {
    const c = Math.cos(r), s = Math.sin(r), p = (i, y, k) => [x + i * hx * c - k * hz * s, y, z + i * hx * s + k * hz * c], n = (i, k) => [i * c - k * s, 0, i * s + k * c], t = y0 + h;
    for (const [i, k] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i ? [i, -1] : [-1, k], b = i ? [i, 1] : [1, k]; this.quad(p(a[0], y0, a[1]), p(b[0], y0, b[1]), p(b[0], t, b[1]), p(a[0], t, a[1]), col, mat, glow, n(i, k)); }
    this.quad(p(-1, t, -1), p(1, t, -1), p(1, t, 1), p(-1, t, 1), col, mat, glow, [0, 1, 0]); if (bottom) this.quad(p(-1, y0, -1), p(1, y0, -1), p(1, y0, 1), p(-1, y0, 1), col, mat, glow, [0, -1, 0]);
  }
  tube(x, z, y0, y1, r0, r1, seg, col, mat = 0, glow = 0) {
    for (let i = 0; i < seg; i++) { const a = i / seg * 2 * Math.PI, b = (i + 1) / seg * 2 * Math.PI, m = (a + b) / 2, P = (t, r, y) => [x + Math.cos(t) * r, y, z + Math.sin(t) * r]; this.quad(P(a, r0, y0), P(b, r0, y0), P(b, r1, y1), P(a, r1, y1), col, mat, glow, [Math.cos(m), (r0 - r1) / Math.max(y1 - y0, 1e-6), Math.sin(m)]); }
  }
  data() { return new Float32Array(this.v); }
}

export function scenery(H) {
  const m = new Mesh(), stone = [0.30, 0.275, 0.24], P = PIER;
  // stone pier with an arm, a lighthouse on its end
  const mid = shore((P.from + P.to) / 2, 0), arm = shore(P.to - P.half, P.arm / 2 + P.half / 2);
  m.box(mid[0], -0.09, mid[1], (P.to - P.from) / 2, 0.09 + P.top, P.half, ta, stone, 4); m.box(arm[0], -0.09, arm[1], P.half, 0.09 + P.top + 0.00002, P.arm / 2 - P.half / 2, ta, stone, 4);
  for (let k = 0; k < 15; k++) for (const s of [-1, 1]) { const b = shore(P.from + 0.07 + k * 0.02, s * P.half * 0.9); m.tube(b[0], b[1], P.top, P.top + 0.0007, 0.00022, 0.0003, 6, [0.035, 0.035, 0.04]); }
  for (const [o, s, h, r] of [[0.60, -0.0035, 0.0011, 0.2], [0.6022, -0.0038, 0.0008, 0.7], [0.705, 0.0036, 0.0012, 0.1], [0.7075, 0.0034, 0.0009, 0.5], [0.738, 0.018, 0.001, 0.3]]) { const b = shore(o, s); m.box(b[0], P.top, b[1], h * 0.6, h, h * 0.7, ta + r, [0.20, 0.13, 0.07]); }
  const L = shore(P.to - P.half, P.arm - 0.006); m.tube(L[0], L[1], P.top, P.top + 0.002, 0.0044, 0.0042, 14, stone, 4);
  for (let k = 0; k < 5; k++) m.tube(L[0], L[1], P.top + 0.002 + k * 0.0034, P.top + 0.0054 + k * 0.0034, 0.0030 - k * 0.00022, 0.00278 - k * 0.00022, 14, k % 2 ? [0.42, 0.06, 0.04] : [0.66, 0.63, 0.57]);
  m.tube(L[0], L[1], P.top + 0.019, P.top + 0.0195, 0.0029, 0.0029, 14, [0.06, 0.06, 0.07]); m.tube(L[0], L[1], P.top + 0.0195, P.top + 0.0217, 0.0014, 0.0014, 10, [1, 0.86, 0.6], 3, 1); m.tube(L[0], L[1], P.top + 0.0217, P.top + 0.0235, 0.0019, 0.0001, 10, [0.35, 0.05, 0.035]);
  // church where the houses leave most room, on the upper side of town
  let best = null, bd = 0; for (let u = -0.22; u <= 0.22; u += 0.006) for (let v = 0.0; v <= 0.24; v += 0.006) { const q = grid(u, v); let d = 1; for (let i = 0; i < H.length; i += 8) d = Math.min(d, Math.hypot(H[i] - q[0], H[i + 1] - q[1])); d -= Math.hypot(u, v) * 0.02; if (d > bd) { bd = d; best = q; } }
  m.mode = 1; m.a = best; const cw = [0.60, 0.55, 0.46], cr = [0.26, 0.085, 0.05], w = 0.0042, bx = (x, z) => [best[0] + x * cs - z * sn, best[1] + x * sn + z * cs]; let q = bx(0, 0); m.box(q[0], -0.006, q[1], w, 0.030, w, A, cw);
  const top = 0.024, ap = [q[0], top + 0.011, q[1]], cn = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, k]) => { const b = bx(i * w * 1.12, k * w * 1.12); return [b[0], top, b[1]]; }); for (let i = 0; i < 4; i++) { const a = cn[i], b = cn[(i + 1) % 4]; m.tri(a, b, ap, cr, 0, 0, (() => { const x = (a[0] + b[0]) / 2 - q[0], z = (a[2] + b[2]) / 2 - q[1], l = Math.hypot(x, z); return [x / l * 0.92, 0.4, z / l * 0.92]; })()); }
  for (const [i, k] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const b = bx(i * w * 1.01, k * w * 1.01); m.box(b[0], 0.0175, b[1], i ? 0.00012 : 0.0012, 0.0036, i ? 0.0012 : 0.00012, A, [1, 0.72, 0.36], 2, 0.5); }
  // street and pier lamps
  const poles = lamps(); for (const [x, z, g] of poles) { m.mode = g; m.a = [x, z]; const y = g ? 0 : P.top; m.box(x, y - 0.001, z, 0.00006, 0.0058, 0.00006, A, [0.03, 0.03, 0.035]); m.box(x, y + 0.0048, z, 0.00016, 0.00045, 0.00016, A, [1, 0.70, 0.36], 2, 1, true); m.box(x, y + 0.00525, z, 0.00024, 0.00008, 0.00024, A, [0.03, 0.03, 0.035]); }
  return { mesh: m.data(), poles, church: best };
}

// one fishing boat, bow toward +x, waterline at 0
export function boat() {
  const m = new Mesh(), n = 9, LEN = 0.0085, st = i => { const t = i / n, x = -LEN + 2 * LEN * t, b = 0.0027 * Math.pow(Math.max(1 - Math.pow(t, 3.2), 0), 0.75) * (0.82 + 0.5 * t * (1 - t) * 1.6), y = 0.0014 + 0.0016 * t * t; return [x, b, y]; };
  const hull = [1, 1, 1], deck = [0.24, 0.15, 0.08];
  for (let i = 0; i < n; i++) { const [x0, b0, y0] = st(i), [x1, b1, y1] = st(i + 1); for (const s of [-1, 1]) { m.quad([x0, -0.0009, s * b0 * 0.62], [x1, -0.0009, s * b1 * 0.55], [x1, y1, s * b1], [x0, y0, s * b0], hull, 0, 0, [0.12, -0.12, s]); m.quad([x0, y0, s * b0], [x1, y1, s * b1], [x1, y1 + 0.00025, s * b1 * 1.02], [x0, y0 + 0.00025, s * b0 * 1.02], [0.10, 0.06, 0.035], 0, 0, [0, 0.3, s]); } m.quad([x0, y0 - 0.0004, -b0], [x1, y1 - 0.0004, -b1], [x1, y1 - 0.0004, b1], [x0, y0 - 0.0004, b0], deck, 0, 0, [0, 1, 0]); }
  const [xs, bs, ys] = st(0); m.quad([xs, -0.0009, -bs * 0.62], [xs, -0.0009, bs * 0.62], [xs, ys, bs], [xs, ys, -bs], hull, 0, 0, [-1, 0, 0]);
  m.box(-0.0022, 0.0010, 0, 0.0023, 0.0029, 0.0014, 0, [0.62, 0.60, 0.55]); m.box(-0.0020, 0.0039, 0, 0.0027, 0.0002, 0.0017, 0, [0.30, 0.07, 0.05]); for (let k = 0; k < 3; k++) m.box(-0.0036 + k * 0.0014, 0.0026, 0, 0.00048, 0.0008, 0.00142, 0, [1, 0.78, 0.46], 5, 0.8); for (const z of [-0.00068, 0.00068]) m.box(-0.0022, 0.0026, z, 0.00232, 0.0008, 0.00050, 0, [1, 0.78, 0.46], 5, 0.8);
  m.box(0.0022, 0.0012, 0, 0.00009, 0.0075, 0.00009, 0, [0.13, 0.08, 0.05]); m.box(0.0022, 0.0087, 0, 0.00018, 0.0003, 0.00018, 0, [1, 0.9, 0.7], 5, 2.2, true); m.quad([0.0021, 0.0075, 0], [-0.0068, 0.0030, 0], [-0.0068, 0.0031, 0], [0.0021, 0.0077, 0], [0.13, 0.08, 0.05], 0, 0, [0, 1, 0.2]);
  return m.data();
}
// mooring x z heading seed | delay lane size phase
export function boats() {
  const rnd = rng(9917), o = []; const put = (a, b, h, d) => { o.push(...shore(a, b), h, rnd(), d, 0.15 - rnd() * 1.25, 0.85 + rnd() * 0.45, rnd() * 6.28); };
  for (let k = 0; k < 6; k++) put(0.575 + k * 0.026, -PIER.half - 0.0045, ta, 5 + (5 - k) * 2.6 + rnd() * 1.5); // along the open side of the pier, bows to sea
  for (let k = 0; k < 4; k++) put(0.60 + k * 0.032, -PIER.half - 0.0135, ta, 2 + (3 - k) * 2.6 + rnd() * 1.5); // a second row outside them
  for (let k = 0; k < 6; k++) put(0.63 + rnd() * 0.05, -0.05 - k * 0.028, ta + 0.5 * (rnd() - 0.5) * 3, 1 + rnd() * 13); // at anchor
  return new Float32Array(o);
}

// a lumpy crown on a trunk; the shader picks round or tall from the seed
export function tree(detail) {
  const m = new Mesh(), U = detail ? 10 : 7, V = detail ? 7 : 5, P = (i, j) => { const a = i / U * 2 * Math.PI, b = j / V * Math.PI; return [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; };
  for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1); for (const t of [[a, b, c], [a, c, d]]) for (const p of t) m.v.push(...p, 0, ...p, 0, 0.055, 0.085, 0.030, 1, 0, 0, 0, 0); }
  m.tube(0, 0, 0, 1, 0.09, 0.05, 5, [0.075, 0.055, 0.042]); return m.data();
}
// x z turn size | seed
export function trees(H, n) {
  const rnd = rng(40961), o = []; let guard = 0;
  while (o.length < n * 8 && guard++ < n * 40) {
    const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 1.75, u = Math.cos(a) * r * 0.80, v = Math.sin(a) * r * 0.62, [x, z] = grid(u, v), in_ = Math.hypot(u / 0.74, v / 0.5) < 1; if (in_ && rnd() < 0.25) continue;
    let d = 1; for (let i = 0; i < H.length; i += 8) d = Math.min(d, Math.hypot(H[i] - x, H[i + 1] - z)); if (d < 0.0145 || pierAt(x, z) !== null) continue; const fu = Math.abs(((u / 0.082) % 1 + 1) % 1 - 0.5) * 0.082; if (in_ && fu < 0.007) continue;
    o.push(x, z, rnd() * 6.283, 0.0042 + rnd() * 0.0048, rnd(), rnd(), 0, 0);
  }
  return new Float32Array(o);
}

// map of the town for the ground shader: wall height, lamp light, paving, church footprint aside
export function townMap(H, poles, church, n = 1024) {
  const px = new Uint8Array(n * n * 4), at = (x, z) => [((x - TOWN[0]) / MAPW + 0.5) * n, ((z - TOWN[1]) / MAPW + 0.5) * n], k = MAPW / n;
  const lx = new Float32Array(n * n); for (const [x, z] of poles) { const [cx, cz] = at(x, z), R = 0.028 / k; for (let j = Math.max(0, cz - R | 0); j < Math.min(n, cz + R); j++) for (let i = Math.max(0, cx - R | 0); i < Math.min(n, cx + R); i++) { const d2 = ((i + 0.5 - cx) ** 2 + (j + 0.5 - cz) ** 2) * k * k, h = 0.0047; lx[j * n + i] += Math.pow(h * h / (h * h + d2), 1.35) * Math.max(0, 1 - d2 / (0.028 * 0.028)); } }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * k - MAPW / 2, z = (j + 0.5) * k - MAPW / 2, v = x * cs + z * sn, u = -x * sn + z * cs, o = (j * n + i) * 4; const e = Math.hypot(u / 0.74, v / 0.5); px[o + 1] = Math.min(255, lx[j * n + i] * 235);
    px[o + 3] = 255; if (e < 1.02) { const fu = Math.abs(((u / 0.082) % 1 + 1) % 1 - 0.5) * 0.082, fv = Math.abs(((v / 0.074) % 1 + 1) % 1 - 0.5) * 0.074; const w = Math.max(1 - Math.max(0, fu - 0.0038) / 0.0016, (1 - Math.max(0, fv - 0.0028) / 0.0016) * 0.9); px[o + 2] = Math.max(0, Math.min(1, w)) * Math.min(1, (1.02 - e) * 5) * 255; }
  }
  const put = (x, z, r, hx, hz, h) => { const [cx, cz] = at(x, z), R = Math.hypot(hx, hz) / k + 1, c = Math.cos(r), s = Math.sin(r); for (let j = Math.max(0, cz - R | 0); j < Math.min(n, cz + R); j++) for (let i = Math.max(0, cx - R | 0); i < Math.min(n, cx + R); i++) { const dx = (i + 0.5 - cx) * k, dz = (j + 0.5 - cz) * k, a = Math.abs(dx * c + dz * s), b = Math.abs(-dx * s + dz * c); if (a < hx + k * 0.3 && b < hz + k * 0.3) px[(j * n + i) * 4] = Math.max(px[(j * n + i) * 4], Math.min(255, (h + (1 - Math.min(1, a / hx)) * hx * 0.6) / HMAX * 255)); } };
  for (let i = 0; i < H.length; i += 8) { const [hx, h, hz] = houseSize(H[i + 3], H[i + 6]); put(H[i], H[i + 1], H[i + 2], hx, hz, h); } put(church[0], church[1], A, 0.0042, 0.0042, HMAX);
  return px;
}
