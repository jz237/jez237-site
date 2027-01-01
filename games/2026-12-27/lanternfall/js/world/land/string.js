// THE OPEN STRING: a cello as large as a country, half sunk in dust, beside a canyon. The numbers of its outline, its dunes and its ways are in string-map.js and string-nodes.js; this file fits them to the form every land has.
// half, moon, az (the way to the sun, fixed for good), steps (degrees), world (where the planet stands), albedo, clouds [x, z, rx, rz], edge { out(x, z): metres past the end, roof }, height(x, z) everywhere, box, column(x, z), shape(x, y, z, sofar, column) metres + air - rock, rough(x, y, z), core(x, y, z): below 0 nothing breaks it, fine(x, z): is there anything here that must keep its small corners from afar
// No three.js and no page in here: the rock worker reads it too.
import * as M from './string-map.js'; import { PAGE, PATCH, EDGES } from './string-nodes.js'; import { clamp } from '../../core/noise.js';
const FLOOR = -62, HALF = 352, DEEP = -66, N = 384, S = 2 * 356 / (N - 1); let B = null; // distance to the outline of the instrument, once on a grid: the outline has 250 points and is asked for half a million times
const body = (x, z) => { if (Math.abs(x) > 355 || Math.abs(z) > 355) { const a = Math.abs(x) - 150, b = z > 0 ? z - 280 : -146 - z; return -Math.hypot(Math.max(a, 0), Math.max(b, 0)) - 4; } if (!B) { B = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) B[i + N * j] = M.body(i * S - 356, j * S - 356); } const u = clamp((x + 356) / S, 0, N - 1.001), v = clamp((z + 356) / S, 0, N - 1.001), i = u | 0, j = v | 0, q = i + N * j, a = u - i, b = v - j; return (B[q] * (1 - a) + B[q + 1] * a) * (1 - b) + (B[q + N] * (1 - a) + B[q + N + 1] * a) * b; };
M.setBody(body);
// Three kettle drums stand on the horizon where the sun goes down. They are not in the ground: whoever draws them, and whoever reckons their shade (one plane, see DESIGN), takes the numbers here. [x, z, radius, height]
const AZ = M.AZ * Math.PI / 180, DR = 900; export const DRUMS = [[-Math.sin(AZ) * DR, Math.cos(AZ) * DR, 108, 120], [-Math.sin(AZ + .30) * DR * 1.05, Math.cos(AZ + .30) * DR * 1.05, 96, 100], [-Math.sin(AZ - .30) * DR * 1.02, Math.cos(AZ - .30) * DR * 1.02, 92, 92]];
const dun = (x, z, b) => { if (b > 0) return -90; const r = Math.hypot(x, z); let y = 0; if (r < 800) y = M.stone(x, z, M.dunes(x, z, -b)); if (r > 400) y = M.far(x, z, r, y); return y - r * r / 26000; };
const seg = (px, py, pz, a, b, r, r2 = r) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], wx = px - a[0], wy = py - a[1], wz = pz - a[2], t = M.clamp((wx * dx + wy * dy + wz * dz) / (dx * dx + dy * dy + dz * dz)); return Math.hypot(wx - dx * t, wy - dy * t, wz - dz * t) - (r + (r2 - r) * t); };
const box = (dx, dy, dz) => Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dy, dz), 0);
// A shape cut out of a board: from any f(u, v) (above 0 is wood) the true distance to its outline, once on a grid of one metre. A formula that only knows its sign near the edge would come out of the volume with a melted rim. + inside
function board(f, u0, v0, u1, v1) {
  let G = null; const w = u1 - u0 + 1, h = v1 - v0 + 1, make = () => {
    const s = .5, L = [], W = (w - 1) / s, H = (h - 1) / s, A = new Float32Array((W + 1) * (H + 1)); for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) A[i + (W + 1) * j] = f(u0 + i * s, v0 + j * s);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const q = i + (W + 1) * j, c = [A[q], A[q + 1], A[q + W + 2], A[q + W + 1]], P = []; for (let e = 0; e < 4; e++) { const a = c[e], b = c[(e + 1) % 4]; if (a > 0 !== b > 0) { const t = a / (a - b), X = [0, 1, 1, 0], Y = [0, 0, 1, 1], n = (e + 1) % 4; P.push(u0 + (i + X[e] + (X[n] - X[e]) * t) * s, v0 + (j + Y[e] + (Y[n] - Y[e]) * t) * s); } } for (let k = 0; k + 3 < P.length; k += 4) L.push(P[k], P[k + 1], P[k + 2], P[k + 3]); }
    G = new Float32Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = u0 + i, y = v0 + j; let d = 1e9; for (let k = 0; k < L.length; k += 4) { const ex = L[k + 2] - L[k], ey = L[k + 3] - L[k + 1], wx = x - L[k], wy = y - L[k + 1], t = M.clamp((wx * ex + wy * ey) / (ex * ex + ey * ey + 1e-9)), a = wx - ex * t, b = wy - ey * t, q = a * a + b * b; if (q < d) d = q; } d = Math.sqrt(d); G[i + w * j] = f(x, y) > 0 ? d : -d; }
  };
  return (u, v) => { if (!G) make(); const a = clamp(u, u0, u1), b = clamp(v, v0, v1), over = Math.hypot(u - a, v - b), x = Math.min(a - u0, w - 1.001), y = Math.min(b - v0, h - 1.001), i = x | 0, j = y | 0, q = i + w * j, s = x - i, t = y - j; return (G[q] * (1 - s) + G[q + 1] * s) * (1 - t) + (G[q + w] * (1 - s) + G[q + w + 1] * s) * t - over; };
}
export const bridge2 = board((x, y) => M.bridge(x, y), 0, -4, 46, 94); // half of it: ask with |x|
export const scroll2 = board((z, y) => M.scroll(z, y), -330, -14, -250, 66);
const cs = Math.cos(PAGE.yaw), sn = Math.sin(PAGE.yaw), pn = PATCH.n;
// along the wall, up it: how far outside the patch in the mended side, metres, below 0 in it
const patch = (x, y, z) => Math.max(Math.abs((x - PATCH.pos[0]) * pn[2] - (z - PATCH.pos[2]) * pn[0]) - PATCH.w / 2, Math.abs(y - PATCH.pos[1]) - PATCH.h / 2);
function column(x, z) { const b = body(x, z); return { b, top: b > -8 ? M.wood(x, z, b) : -999, dune: dun(x, z, b), f: z > 8 && z < 136 && Math.abs(x) < 95 ? M.F(x, z) : 99, hill: b > 0 ? M.hill(x, z) : -1 }; }
// The ways that are cut through wood and stone alike, + inside the cut
function cuts(x, y, z, b) {
  let d = -99; if (z > 240) d = 11 - Math.hypot(x, y + 44, Math.max(0, z - 306)); // the button
  if (z > 100 && z < 240 && x < 0 && b > 0 && y > -40) d = Math.max(d, M.crack(x, z));
  if (x > -30 && x < 14 && z < 70 && y < 45) d = Math.max(d, 9.2 - along(WORM, x, y, z)); if (z < -156 && z > -224 && x < 0) for (const w of WINDOWS) d = Math.max(d, 4.2 - Math.hypot(y - w[1], z - w[2]));
  if (x > 100 && z > 150) d = Math.max(d, 11.5 - Math.hypot((x - 176) * .7, y + 6, z - 186)); // the eye of the frog
  if (x < -60 && x > -180 && Math.abs(z - 30) < 40) d = Math.max(d, 9.4 - along(CAVE, x, y, z)); return d;
}
const along = (P, x, y, z) => { let m = 20; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (z > Math.max(a[2], b[2]) + m || z < Math.min(a[2], b[2]) - m || y > Math.max(a[1], b[1]) + m || y < Math.min(a[1], b[1]) - m) continue; m = Math.min(m, seg(x, y, z, a, b, 0)); } return m; };
// Everything that has a name and never breaks: metres to it, negative inside
function named(c, x, y, z) {
  const { b, top } = c; let d = 99;
  if (b > -30) { const T = b < 7 && z > 230 && x < -60 ? 5 - 2.4 * M.smooth(1.4, 0, patch(x, y, z)) : 5; d = Math.min(Math.max(y - FLOOR, -b), Math.max(-b, b - T, y - top + 1), Math.max(-b, y - top, top - M.THICK - y, -c.f)); if (c.hill > 0) d = Math.min(d, Math.max(y - top - c.hill, top - 1 - y)); }
  if (Math.abs(z - 70) < 40 && Math.abs(x) < 80) d = Math.min(d, box((Math.abs(x) < 20 ? .45 + .9 * M.smooth(16, 12.5, Math.hypot(x, y - 40)) : .45) - bridge2(Math.abs(x), y), Math.abs(z - 70) - M.bridgeHalf(y), -99));
  if (z < 20 && z > -300) { const q = M.clamp(z, -222, -10), W = M.board(q); d = Math.min(d, box(Math.abs(x) - W.half, Math.max(y - W.top, W.top - 7 - y), Math.max(z + 10, -222 - z))); const t = M.smooth(-235, -128, z), hw = M.lerp(14, 17, t), yt = M.lerp(14, 56, t), yb = M.lerp(-11, -27, t); d = Math.min(d, box(Math.abs(x) - hw, Math.max(y - Math.min(yt, W.top - 5), yb - y), Math.max(-235 - z, z + 126))); }
  if (z < -210) { const ax = Math.abs(x); d = Math.min(d, box(Math.abs(ax - 10) - 3, Math.max(y - 18, -8 - y), Math.max(-276 - z, z + 232)), box(ax - 13, Math.max(y + 3.5, -8.5 - y), Math.max(-290 - z, z + 232)));
    for (const p of M.PEGS) { const u = x * p[0]; if (u < -14 || Math.abs(z - p[1]) > 30) continue; d = Math.min(d, seg(u, y, z, [-12, 8, p[1]], [40, 8, p[1]], 2.7, 3.3), box(Math.abs(u - 38.5) - .9, Math.hypot(y - 8, z - p[1]) - 4.6, -99)); const a = (u - 48) / 9, e = (y - 8) / 8.6, f = (z - p[1]) / 3.3, k = Math.hypot(a, e, f), g = Math.hypot(a / 9, e / 8.6, f / 3.3); d = Math.min(d, k < .02 ? -3 : k * (k - 1) / g); }
    if (z < -240) { const r = Math.hypot(y - 26, z + 290), w = M.scrollWide(r, y, z); let s = box(-scroll2(z, y), ax - w, -99); s = Math.max(s, Math.min(13 - r, x + w - 5)); d = Math.min(d, s); } }
  if (z > 130) { const T = M.tail(z), u = x / T.half; d = Math.min(d, box(Math.abs(x) - T.half + .5, Math.max(y - T.top + 5 * u * u + .4, T.low - y), Math.max(153 - z, z - 261)));
    const r = Math.hypot(x + M.CUP.x, z - M.CUP.z); if (r < 60) d = Math.min(d, Math.max(r - M.CUP.r + 11 * Math.pow(M.clamp((M.CUP.top - y) / 24), 1.6), y - M.cup(r), top - 4 - y)); if (z > 250) d = Math.min(d, seg(x, y, z, [0, -44, 277], [0, -44, 312], 14.5)); }
  if (z > -20 && z < 120) d = Math.min(d, seg(x, y, z, [34, -62, 48], [34, -3, 48], 3.5)); // the sound post
  if (x > 40 && z > 120) { const dx = x - PAGE.x, dz = z - PAGE.z, u = dx * cs + dz * sn, v = -dx * sn + dz * cs; d = Math.min(d, box(Math.abs(u) - 26, Math.abs(y - PAGE.y) - 28, Math.abs(v + 2.2 * Math.sin(u * .09)) - 1.9)); }
  if (x > 140) d = Math.min(d, seg(x, y, z, [232, -6, -235], [176, -4, 180], 3.6, 4.6), box(Math.abs(x - 176) - 6, Math.abs(y + 14) - 13, Math.abs(z - 186) - 17));
  if (x < -150) { const r = Math.hypot(x + 212, z - 110); d = Math.min(d, box(r - 40, Math.max(y + 6, -18 - y), -99)); }
  return d;
}
// The whole of it: what has a name, and the dust and the stone, which break
function shape(x, y, z, s, c) {
  const { b } = c; let d = Math.min(named(c, x, y, z), Math.max(b < -6 ? s : y - c.dune, b)); if (x < -165 && x > -280 && z < 60 && z > -10) for (const p of ARCH) if (Math.max(p[4] - x, x - p[5], p[6] - y, y - p[7]) - p[8] < d) d = Math.min(d, seg(x, y, z, p[0], p[1], p[2], p[3]));
  if (b > 4 && y < -40) for (const h of HEAPS) { const r = Math.hypot((x - h[0]) * h[4], z - h[1]); if (r < h[2] * 1.3) d = Math.min(d, (y - FLOOR - h[3] * Math.pow(Math.max(0, 1 - r / h[2]), 1.25)) * .8); }
  return Math.max(d, cuts(x, y, z, b));
}
const WORM = [[-20, -34, 60], [-4, -34, -40], [0, -30, -112], [0, -12, -146], [0, 1, -176], [0, 1.5, -222], [0, 14, -241], [0, 33, -256]], CAVE = [[-152, -24, 14], [-141, -46, 18], [-112, -47, 32], [-70, -44, 50]];
export const WINDOWS = [[-15, -3.5, -165], [-15, 1.2, -190], [-15, 1.5, -215]]; // the three windows of the Worm's Way, on the side of the sun, r 4.2
export const HEAPS = [[-52, 160, 25, 9, 1.5], [-62, 66, 21, 6, 1.3], [62, 70, 23, 7, 1.3]]; // dust that has come in through the crack and the two f-holes: x, z, radius, height, how long it lies
// The arch, and what stands of it: a curve through eight points [x, y, z, radius], in short pieces
const BEND = [[-262, -24, 36, 11.5], [-259, -2, 35, 9], [-249, 19, 32, 7.2], [-231, 30.5, 27, 6], [-209, 29.5, 22, 5.8], [-193, 15, 18, 7], [-186, -5, 15, 9.5], [-184, -24, 14, 12]];
export const ARCH = []; for (let i = 0; i + 1 < BEND.length; i++) for (let k = 0; k < 3; k++) { const at = t => BEND[i].map((b, a) => { const p = (BEND[i - 1] || BEND[i])[a], c = BEND[i + 1][a], e = (BEND[i + 2] || BEND[i + 1])[a]; return .5 * (2 * b + (c - p) * t + (2 * p - 5 * b + 4 * c - e) * t * t + (3 * b - p - 3 * c + e) * t * t * t); }), a = at(k / 3), b = at((k + 1) / 3); ARCH.push([a.slice(0, 3), b.slice(0, 3), a[3], b[3], Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1]), Math.max(a[3], b[3])]); } // the rest: a box round it, to pass it by
// The young firs: [x, z, height, y of the root]. Meshes, not in the volume. None stands within 11 m of a way
// What of each fir keeps the sun off: [foot x, y, z, top x, y, z, radius below, above]. The grove gives it to G.open.casts, open-check.mjs asks it for the posts that stand behind one
export const crowns = L => L.map(([x, z, h, y]) => [x, y, z, x, y + h * .86, z, h * .11, .3]);
let woods = null; export function trees() {
  if (woods) return woods; const f = (i, a, b) => { const v = Math.sin(i * a + b) * 43758.5; return v - Math.floor(v); }, ways = []; for (const e of EDGES) for (let i = 1; i < e[3].length; i++) { const a = e[3][i - 1], b = e[3][i]; if (Math.min(a[0], b[0]) < 10 && Math.max(a[0], b[0]) > -130 && Math.min(a[2], b[2]) < 20 && Math.max(a[2], b[2]) > -150) for (let k = 0; k <= 8; k++) ways.push(a.map((v, j) => v + (b[j] - v) * k / 8)); }
  woods = []; for (let i = 0; i < 900 && woods.length < 62; i++) { const x = -112 + 90 * f(i, 12.99, 1), z = -128 + 126 * f(i, 78.23, 2); if (body(x, z) < 9 || x > -25) continue; const y = M.wood(x, z), h = 15 + 15 * f(i, 39.3, 5); if (ways.some(p => Math.hypot(p[0] - x, p[2] - z, Math.max(0, p[1] - y - h)) < 11 + 2.5 * M.clamp((y + h - p[1]) / h))) continue; if (woods.some(t => Math.hypot(t[0] - x, t[1] - z) < 6)) continue; woods.push([x, z, h, y]); } return woods;
}
export default {
  half: HALF, moon: 13000, az: Math.atan2(Math.cos(AZ), -Math.sin(AZ)), steps: [20, 15, 12, 9.6, 4.5, -6], world: [.05, .30, -1], albedo: [.62, .52, .42],
  clouds: [[-70, -110, 34, 27], [-52, -196, 34, 27], [-150, 170, 34, 27], [-190, 60, 34, 27], [-120, 110, 34, 27]],
  edge: { out: (x, z) => Math.max(Math.abs(z) - 336, -Math.max(body(x, z), 32 - Math.hypot(x, z - M.clamp(z, -290, -130)), 62 - Math.hypot(x + 212, z - M.clamp(z, -30, 190)), 12 - Math.hypot(x - 204, z - M.clamp(z, -235, 186)), 52 - Math.hypot(x, z - 262)) - 60), roof: [88, 102] },
  height: (x, z) => { const b = body(x, z); return b > 0 ? M.wood(x, z, b) : dun(x, z, b) + (b < -6 && x > -118 && Math.abs(x) < 380 && Math.abs(z) < 380 ? M.ripples(x, z, -b) : 0); },
  box: [-HALF, -80, -HALF, HALF, 104, HALF], column, shape,
  rim: body, // what rough() wants to know of a column: asked once for each
  rough: (x, y, z, b = body(x, z)) => { return b > -14 || z < -120 && Math.abs(x) < 62 || x > 60 && z > 130 && x < 130 || x > 165 && x < 240 ? 0 : x < -150 && x > -325 ? Math.hypot(x + 212, z - 110) < 46 && y > -21 ? 0 : .55 * M.smooth(-14, -30, b) : 0; },
  ready: () => { body(0, 0); bridge2(0, 0); scroll2(-300, 0); }, // tables that are made when first asked for: asked for while the hollow loads
  // The last 26 metres, and the bottom, belong to the seam with the far ground
  core: (x, y, z, bare) => { const hem = Math.min(HALF - Math.abs(x), HALF - Math.abs(z)) - 26, base = Math.min(hem, y - DEEP); if (base < 0) return base; const c = column(x, z); if (bare) c.hill = -1; if (c.b > -1 && c.b < 8 && patch(x, y, z) < .8 && x < -60 && z > 230) return base; return Math.min(base, Math.max(named(c, x, y, z), cuts(x, y, z, c.b)) + (x > 60 && x < 130 && z > 140 && y > 2 ? .3 /* the page is thin */ : 1.2)); },
  fine: (x, z) => body(x, z) > -10 || z < -120 && Math.abs(x) < 64 || x > 160 && x < 240 && z < 210
};
