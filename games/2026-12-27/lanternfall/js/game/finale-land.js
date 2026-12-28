// The country above the first hollow: a hanging meadow with a hole in it, and the long valley that opens toward the sunrise. Numbers only; finale-look.js paints it.
// North, toward the sun, is -z. The hole is at 0, 0. Everything is worked out once, in slices, so the game can do it behind another scene.
import { noise, fbm, clamp, lerp, smooth, rng } from '../core/noise.js';
export const X0 = -900, Z0 = -1900, W = 1800, D = 2420, NX = 360, NZ = 484, HOLE = 12.5, SUNS = [.004, .045, .10, .19]; // SUNS: how steep the light falls (tangent of the sun's height) in each of the four shadow maps
const CX = W / (NX - 1), CZ = D / (NZ - 1);
export const mid = z => 95 * Math.sin(z * .0044 + .6) * smooth(-90, -460, z), river = z => mid(z) + 34 * Math.sin(z * .0125 + 1) * smooth(-260, -480, z);
const deep = z => smooth(20, -340, z), bed = z => lerp(0, -56 - Math.max(0, -z - 300) * .016, deep(z));
export const water = z => bed(z) - 3.2;
export const hole = a => HOLE + 1.3 * Math.sin(a * 3 + 1) + .8 * Math.sin(a * 5 + 2.2) + .35 * Math.sin(a * 11);
function rise(x, z) {
  const s = deep(z), d = Math.abs(x - mid(z)), w = 78 + 40 * noise(z * .0042, 3, 7), up = smooth(w, w + 400, d), big = fbm(x * .0023, z * .0023, 5, 3); let y = bed(z) + up * (lerp(34, 128, s) + 96 * big) + smooth(50, 430, z) * 44;
  y += fbm(x * .0085, z * .0085, 1, 3) * 15 * (.22 + up) * lerp(.55, 1, s) + noise(x * .034, z * .034, 9) * .9; const r = Math.abs(x - river(z)); if (r < 40) y = lerp(y, bed(z) - 6.5, smooth(15, 4, r) * smooth(-300, -400, z)); const q = Math.hypot(x, z); if (q < 130) y = lerp(y, .02 * z, Math.exp(-(q * q) / 3000)); return y;
}
export function* makeLand() {
  const n = NX * NZ, h = new Float32Array(n), grow = new Float32Array(n), occ = new Float32Array(n), r = rng(4711);
  for (let j = 0; j < NZ; j++) { for (let i = 0; i < NX; i++) h[j * NX + i] = rise(X0 + i * CX, Z0 + j * CZ); if (j % 24 === 23) yield; }
  // height of the ground anywhere, exactly as the graphics card reads it from the map
  const at = (x, z) => { const a = clamp((x - X0) / CX, 0, NX - 1.001), b = clamp((z - Z0) / CZ, 0, NZ - 1.001), i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * NX + i; return (h[k] * (1 - u) + h[k + 1] * u) * (1 - v) + (h[k + NX] * (1 - u) + h[k + NX + 1] * u) * v; }, steep = (x, z) => Math.hypot(at(x + 4, z) - at(x - 4, z), at(x, z + 4) - at(x, z - 4)) / 8;
  // ---- ten villages, one for each hollow, each on its own side of the water and a little farther off than the last
  const towns = Array.from({ length: 10 }, (_, i) => { const z = [-292, -402, -520, -632, -768, -906, -1050, -1210, -1390, -1590][i], s = i % 2 ? 1 : -1, off = [62, 74, 58, 92, 66, 104, 72, 118, 84, 60][i]; const x = river(z) + s * off, y = at(x, z); return { x, y, z, i, tall: [25, 22, 30, 24, 28, 23, 33, 26, 30, 36][i], yaw: r() * 6.28 }; });
  yield; const houses = []; for (const t of towns) { const want = 9 + Math.floor(r() * 5); for (let k = 0, tries = 0; k < want && tries < 90; tries++) { const a = r() * 6.28, q = 11 + Math.sqrt(r()) * 31, x = t.x + Math.cos(a) * q * 1.25, z = t.z + Math.sin(a) * q; if (Math.abs(x - river(z)) < 19 || steep(x, z) > .4 || houses.some(b => Math.hypot(b.x - x, b.z - z) < 9.5)) continue; const big = r.range(.85, 1.35); houses.push({ x, z, y: at(x, z) - .4, yaw: a + (r() < .5 ? 0 : 1.57) + (r() - .5) * .3, sx: big * r.range(.9, 1.25), sy: big * r.range(.85, 1.2), sz: big, tone: r(), town: t.i }); k++; } }
  // ---- trees: a wood behind the hole, hedges between the fields, poplars by the water, orchards round the houses, and dark woods on the heights
  const trees = [], tree = (x, z, s, slim = 1, tone = r()) => { if (Math.hypot(x, z) < 34 || Math.abs(x - river(z)) < 11 || x < X0 + 8 || x > X0 + W - 8 || z < Z0 + 8 || z > Z0 + D - 8) return; const near = Math.min(...towns.map(t => Math.hypot(t.x - x, t.z - z))); if (near < 12 || houses.some(b => Math.abs(b.x - x) + Math.abs(b.z - z) < 8)) return; trees.push({ x, z, y: at(x, z) - .3, s, slim, tone, yaw: r() * 6.28 }); };
  for (let i = 0; i < 150; i++) { const a = r() * Math.PI, q = 62 + Math.pow(r(), .7) * 250, x = Math.cos(a) * q * 1.5, z = 26 + Math.sin(a) * q; if (fbm(x * .012, z * .012, 21, 2) > -.12 + .3 * (1 - q / 310)) tree(x, z, r.range(.85, 1.5)); }
  yield; for (let i = 0; i < 26; i++) { const z = -360 - i * 46 + r() * 20, s = r() < .5 ? 1 : -1; for (let k = 0, m = 3 + r() * 5; k < m; k++) tree(river(z - k * 7) + s * (15 + r() * 3), z - k * 7, r.range(.75, 1.15), .42); }
  for (let i = 0; i < 40; i++) { const z = -230 - Math.pow(r(), 1.2) * 1350, s = r() < .5 ? 1 : -1, x = mid(z) + s * r.range(70, 230), a = r() < .5 ? r() * .4 : 1.57 + r() * .4; for (let k = 0, m = 5 + r() * 8; k < m; k++) tree(x + Math.cos(a) * k * 9 + r() * 3, z + Math.sin(a) * k * 9 + r() * 3, r.range(.45, .95)); }
  yield; for (let i = 0; i < 900 && trees.length < 760; i++) { const z = r.range(-1800, -140), s = r() < .5 ? 1 : -1, x = mid(z) + s * r.range(210, 620); if (fbm(x * .006, z * .006, 40, 3) > .06) tree(x, z, r.range(.9, 1.7), r() < .3 ? .62 : 1, r() * .6); }
  for (const [x, z, s] of [[-44, -52, 1.25], [52, -76, 1.05], [-88, -118, 1.4], [96, -30, 1.3], [66, -168, .9], [-27, -205, 1.1]]) tree(x, z, s, 1, .8); yield;
  // ---- where grass may grow, and how tall
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = X0 + i * CX, z = Z0 + j * CZ, k = j * NX + i; let g = .75 + .7 * fbm(x * .02, z * .02, 13, 2); const wild = smooth(-300, -190, z); g = lerp(.34, g, wild); g *= smooth(12, 22, Math.abs(x - river(z))) * smooth(-300, -400, z) + smooth(-400, -300, z); g *= 1 - smooth(.55, .95, steep(x, z)); grow[k] = clamp(g, 0, 1.5); }
  for (const t of towns) for (let j = 0; j < NZ; j++) { const z = Z0 + j * CZ; if (Math.abs(z - t.z) > 46) continue; for (let i = 0; i < NX; i++) { const x = X0 + i * CX, q = Math.hypot((x - t.x) / 1.25, z - t.z); if (q < 46) grow[j * NX + i] *= smooth(28, 46, q); } } yield;
  // ---- the long shadows. What stands on the ground is part of the ground here; walking away from the sun, the shadow's height falls with the steepness of the light
  const stand = (x, z, y, w) => { const a = (x - X0) / CX, b = (z - Z0) / CZ; for (let j = Math.floor(b - w / CZ); j <= b + w / CZ + 1; j++) for (let i = Math.floor(a - w / CX); i <= a + w / CX + 1; i++) if (i >= 0 && j >= 0 && i < NX && j < NZ) { const f = 1 - Math.hypot((i - a) * CX, (j - b) * CZ) / (w + 3.2); if (f > 0) occ[j * NX + i] = Math.max(occ[j * NX + i], y * Math.min(1, f * 1.7)); } };
  for (const t of trees) stand(t.x, t.z, t.s * (t.slim < .6 ? 17 : 11), 3.2 * t.s * t.slim + .5); for (const b of houses) stand(b.x, b.z, 6.4 * b.sy, 3); for (const t of towns) stand(t.x, t.z, t.tall, 1.6);
  const shade = new Float32Array(n * 4); for (let e = 0; e < 4; e++) { const fall = SUNS[e] * CZ; for (let i = 0; i < NX; i++) { let s = -999; for (let j = 0; j < NZ; j++) { const k = j * NX + i; shade[k * 4 + e] = s; s = Math.max(s, h[k] + occ[k]) - fall; } } yield; }
  return { h, grow, shade, at, towns, houses, trees, steep };
}
// ---- the way the ship drifts when nobody steers it: [x, z, metres above the ground]. From LOOP on it goes round for ever
export const WAY = [[0, 0, 4], [0, -7, 24], [-2, -44, 25], [-9, -96, 11], [-14, -146, 4.4], [-10, -200, 3.6], [4, -256, 5.5], [34, -322, 15], [58, -400, 18], [40, -486, 13], [-14, -560, 12], [-74, -618, 20], [-142, -606, 34], [-188, -530, 40], [-184, -430, 36], [-150, -330, 28], [-118, -232, 10], [-74, -152, 4.4], [-34, -92, 12], [22, -52, 16], [84, -66, 11], [100, -140, 4.6], [74, -214, 4]], LOOP = 6;
