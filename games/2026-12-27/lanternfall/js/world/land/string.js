// THE OPEN STRING, the country of place.md in the engine of ground.md. Heights, ways and solids are place's own (string-map.js, string-nodes.js, `solid`); this file only fits them to the form every land has (see outside.js)
import * as M from './string-map.js'; import { PAGE } from './string-nodes.js'; import { clamp, smooth } from '../../core/noise.js';
const FLOOR = -62, N = 384, S = 2 * 356 / (N - 1); let B = null; // distance to the outline of the instrument, once on a grid: the outline has 250 points and is asked for half a million times
const body = (x, z) => { if (Math.abs(x) > 355 || Math.abs(z) > 355) { const a = Math.abs(x) - 150, b = z > 0 ? z - 280 : -146 - z; return -Math.hypot(Math.max(a, 0), Math.max(b, 0)) - 4; } if (!B) { B = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) B[i + N * j] = M.body(i * S - 356, j * S - 356); } const u = clamp((x + 356) / S, 0, N - 1.001), v = clamp((z + 356) / S, 0, N - 1.001), i = u | 0, j = v | 0, q = i + N * j, a = u - i, b = v - j; return (B[q] * (1 - a) + B[q + 1] * a) * (1 - b) + (B[q + N] * (1 - a) + B[q + N + 1] * a) * b; };
// three kettle drums stand on the horizon where the sun goes down: their shade is what rises over the wood in the last phase. [x, z, radius, height]
const AZ = M.AZ * Math.PI / 180, DR = 900, DRUMS = [[-Math.sin(AZ) * DR, Math.cos(AZ) * DR, 108, 120], [-Math.sin(AZ + .30) * DR * 1.05, Math.cos(AZ + .30) * DR * 1.05, 96, 100], [-Math.sin(AZ - .30) * DR * 1.02, Math.cos(AZ - .30) * DR * 1.02, 92, 92]];
const dun = (x, z, b) => { let y = b > 0 ? -90 : M.stone(x, z, M.dunes(x, z)); const r = Math.hypot(x, z); if (r > 420) y += 26 * M.smooth(420, 1100, r) * (M.fbm(x * .0034, z * .0034, 4) - .35) * 3; if (r > 600) for (const d of DRUMS) { const q = Math.hypot(x - d[0], z - d[1]) / d[2]; if (q < 1.12) y = Math.max(y, y + (d[3] + 14 - 5 * q * q) * M.smooth(1.1, .97, q)); } return y - r * r / 26000; };
const seg = (px, py, pz, a, b, r, r2 = r) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], wx = px - a[0], wy = py - a[1], wz = pz - a[2], t = M.clamp((wx * dx + wy * dy + wz * dz) / (dx * dx + dy * dy + dz * dz)); return Math.hypot(wx - dx * t, wy - dy * t, wz - dz * t) - (r + (r2 - r) * t); };
const box = (dx, dy, dz) => Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dy, dz), 0);
const TREES = (() => { const o = []; for (let i = 0; i < 260 && o.length < 62; i++) { const f = (a, b) => { const v = Math.sin(i * a + b) * 43758.5; return v - Math.floor(v); }, x = -108 + 86 * f(12.99, 1), z = -122 + 112 * f(78.23, 2); if (body(x, z) < 9 || x > -26) continue; if (Math.hypot(x + 64, z + 62) < 15) continue; if (o.some(t => Math.hypot(t[0] - x, t[1] - z) < 7.5)) continue; o.push([x, z, 15 + 15 * f(39.3, 5), M.wood(x, z)]); } return o; })();
const cs = Math.cos(PAGE.yaw), sn = Math.sin(PAGE.yaw);
function column(x, z) { const b = body(x, z); return { b, top: b > -8 ? M.wood(x, z) : -999, dune: dun(x, z, b), f: z > 8 && z < 136 && Math.abs(x) < 95 ? M.F(x, z) : 99, hill: b > 0 ? M.hill(x, z) : -1, near: 0 && b > 6 && x < -10 && z < 0 ? TREES.filter(t => Math.hypot(t[0] - x, t[1] - z) < 14) : [] }; }
function solid(c, x, y, z, s) { // metres to the nearest solid thing, negative inside
  const { b, top } = c; let d = Math.max(b < -6 && s !== undefined ? s : y - c.dune, b);
  if (b > -30) { d = Math.min(d, Math.max(y - FLOOR, -b)); d = Math.min(d, Math.max(-b, b - 5, y - top + 1)); d = Math.min(d, Math.max(-b, y - top, top - M.THICK - y, -c.f)); if (c.hill > 0) d = Math.min(d, Math.max(y - top - c.hill, top - 1 - y)); }
  if (Math.abs(z - 70) < 40) d = Math.min(d, Math.max(-M.bridge(x, y), Math.abs(z - 70) - 4.5));
  if (z < 20 && z > -300) { const q = M.clamp(z, -222, -10), B = M.board(q); d = Math.min(d, box(Math.abs(x) - B.half, Math.max(y - B.top, B.top - 7 - y), Math.max(z + 10, -222 - z))); const t = M.smooth(-235, -128, z), hw = M.lerp(14, 17, t), yt = M.lerp(14, 56, t), yb = M.lerp(-11, -27, t); d = Math.min(d, box(Math.abs(x) - hw, Math.max(y - Math.min(yt, B.top - 5), yb - y), Math.max(-235 - z, z + 126))); }
  if (z < -210) { d = Math.min(d, box(Math.abs(Math.abs(x) - 10) - 3, Math.max(y - 18, -8 - y), Math.max(-270 - z, z + 232))); for (const [s, pz] of [[1, -242], [-1, -248], [1, -256], [-1, -262]]) d = Math.min(d, seg(x, y, z, [s * 10, 8, pz], [s * 40, 8, pz], 3, 3), seg(x, y, z, [s * 40, 8, pz], [s * 47, 8, pz], 6)); const r = Math.hypot(y - 26, z + 290), a = Math.atan2(y - 26, z + 290) / 6.283 + .5, w = 11 + 5 * (1 - r / 34); d = Math.min(d, Math.max(r - 30 + 4 * a, Math.abs(x) - w, 13 - r)); }
  if (z > 130) { const t = M.clamp((z - 152) / 110), hw = M.lerp(38, 20, t), yt = M.lerp(47, 10, t); d = Math.min(d, box(Math.abs(x) - hw, Math.max(y - yt, yt - 9 - y), Math.max(152 - z, z - 262))); d = Math.min(d, seg(x, y, z, [34, -62, 48], [34, -3, 48], 6)); { const r = Math.hypot(x + 86, z - 222); d = Math.min(d, Math.max(r - 27, y - 17 + 9 * M.smooth(24, 0, r), 4 - y)); } }
  if (z > -20 && z < 120) d = Math.min(d, seg(x, y, z, [34, -62, 48], [34, -3, 48], 6));
  if (x > 40 && z > 120) { const dx = x - PAGE.x, dz = z - PAGE.z, u = dx * cs + dz * sn, v = -dx * sn + dz * cs; d = Math.min(d, box(Math.abs(u) - 26, Math.abs(y - PAGE.y) - 28, Math.abs(v + 2.2 * Math.sin(u * .09)) - 1.9)); }
  if (x > 140) d = Math.min(d, seg(x, y, z, [232, -6, -235], [176, -4, 180], 3.6, 4.6), box(Math.abs(x - 176) - 6, Math.abs(y + 14) - 13, Math.abs(z - 186) - 17));
  if (x < -150) { const r = Math.hypot(x + 212, z - 110); d = Math.min(d, box(r - 40, Math.max(y + 6, -18 - y), -1)); for (const [a, b, r1, r2] of ARCH) d = Math.min(d, seg(x, y, z, a, b, r1, r2)); }
  for (const t of c.near || []) { const h = M.clamp((y - t[3]) / t[2]); d = Math.min(d, Math.hypot(x - t[0], z - t[1], Math.max(0, y - t[3] - t[2])) - 4.6 * (1 - h) - .6); }
  // ways cut through: the button, the crack in the lower bout
  if (z > 240) d = Math.max(d, 11 - Math.hypot(x, y + 44, Math.max(0, z - 306))); if (z > 120 && z < 210 && x < 0 && b > 0) d = Math.max(d, 8 - Math.hypot(x + 52, Math.max(0, Math.abs(z - 166) - 24)));
  if (x > -30 && x < 14 && z < 70 && y < 45) d = Math.max(d, 9.2 - Math.min(...WORM.slice(1).map((q, i) => seg(x, y, z, WORM[i], q, 0))));
  if (x > 100 && z > 150) d = Math.max(d, 11.5 - Math.hypot((x - 176) * .7, y + 6, z - 186));
  if (x < -60 && x > -180 && Math.abs(z - 30) < 40) d = Math.max(d, 9.4 - Math.min(...CAVE.slice(1).map((q, i) => seg(x, y, z, CAVE[i], q, 0))));
  return d;
}
const WORM = [[-20,-34,60],[-4,-34,-40],[0,-30,-112],[0,-12,-146],[0,1,-176],[0,1.5,-222],[0,14,-241],[0,33,-256]], CAVE = [[-152,-24,14],[-141,-46,18],[-112,-47,32],[-70,-44,50]];
const ARCH = [[[-262, -24, 36], [-250, 20, 32], 11, 7], [[-250, 20, 32], [-232, 31, 28], 7, 6], [[-232, 31, 28], [-206, 29, 22], 6, 6], [[-206, 29, 22], [-190, 14, 18], 6, 8], [[-190, 14, 18], [-184, -24, 14], 8, 12]];
export default {
  half: 352, moon: 13000, az: Math.atan2(Math.cos(AZ), -Math.sin(AZ)), steps: [20, 15, 12, 9.6, 4.5, -6], world: [.05, .30, -1], albedo: [.62, .52, .42],
  clouds: [[-70, -110, 34, 27], [-52, -196, 34, 27], [-150, 170, 34, 27], [-190, 60, 34, 27], [-120, 110, 34, 27]],
  edge: { out: (x, z) => -Math.max(body(x, z), 32 - Math.hypot(x, z - M.clamp(z, -290, -130)), 62 - Math.hypot(x + 212, z - M.clamp(z, -30, 190)), 12 - Math.hypot(x - 204, z - M.clamp(z, -235, 186)), 52 - Math.hypot(x, z - 262)) - 60, roof: [88, 102] },
  height: (x, z) => { const b = body(x, z); return b > 0 ? M.wood(x, z) : dun(x, z, b); },
  box: [-352, -80, -352, 352, 104, 352], column, shape: (x, y, z, s, c) => solid(c, x, y, z, s), rough: (x, y, z) => body(x, z) > -14 ? 0 : x < -150 && x > -325 && Math.hypot(x + 212, z - 110) > 46 ? .55 * smooth(-14, -30, body(x, z)) : .12,
  // what can never be blasted away: metres to it, + outside. The wood gives way two metres deep and no more, but for the patch in the mended side
  core: (x, y, z) => { const b = body(x, z); if (b < 3 || Math.hypot(x + 83, y + 30, z - 257) < 9) return 60; const t = M.wood(x, z); return Math.max(y - (t - 2.4), t - M.THICK + 2.4 - y, -M.F(x, z) + 2.4); }
};
