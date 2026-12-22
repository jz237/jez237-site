// Makes the soft-solder repair as an implicit surface.  node tools/lantern/solder.mjs -> assets/lantern/solder-<detail>.bin
import { writeFileSync } from 'node:fs'; import { DIM } from '../../src/lantern/parts.js'; import { at, vec } from '../../src/lantern/build.js';
const { sin, cos, hypot, max, min, sqrt, abs, ceil } = Math, { norm } = vec, smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k / 4; };
// Surface nets for an implicit solid f<0, in a box; returns positions, normals, indices
export function surfaceNets(f, lo, hi, h) {
  const N = [0, 1, 2].map((i) => ceil((hi[i] - lo[i]) / h) + 1), [nx, ny, nz] = N, F = new Float32Array(nx * ny * nz), id = (x, y, z) => x + nx * (y + ny * z);
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) F[id(x, y, z)] = f([lo[0] + x * h, lo[1] + y * h, lo[2] + z * h]);
  const V = new Int32Array(nx * ny * nz).fill(-1), P = [], Nn = [], I = [];
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    let m = 0; const c = []; for (let k = 0; k < 8; k++) { const q = F[id(x + (k & 1), y + (k >> 1 & 1), z + (k >> 2))]; c.push(q); if (q < 0) m++; } if (m === 0 || m === 8) continue;
    let s = [0, 0, 0], e = 0; for (let k = 0; k < 8; k++) for (const b of [1, 2, 4]) if (!(k & b)) { const a = c[k], d = c[k | b]; if ((a < 0) !== (d < 0)) { const t = a / (a - d); s[0] += (k & 1) + (b === 1 ? t : 0); s[1] += (k >> 1 & 1) + (b === 2 ? t : 0); s[2] += (k >> 2) + (b === 4 ? t : 0); e++; } }
    let p = [lo[0] + (x + s[0] / e) * h, lo[1] + (y + s[1] / e) * h, lo[2] + (z + s[2] / e) * h]; const g = (q) => { const d = h * 0.4; return norm([0, 1, 2].map((i) => { const a = q.slice(), b = q.slice(); a[i] += d; b[i] -= d; return f(a) - f(b); })); };
    let n = g(p); for (let k = 0; k < 2; k++) { p = vec.add(p, n, -f(p) * 0.8); } n = g(p); V[id(x, y, z)] = P.length; P.push(p); Nn.push(n);
  }
  const quad = (a, b, c, d, fl) => { if (min(a, b, c, d) < 0) return; fl ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c); };
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) { const a = F[id(x, y, z)] < 0;
    if (a !== F[id(x + 1, y, z)] < 0) quad(V[id(x, y - 1, z - 1)], V[id(x, y, z - 1)], V[id(x, y, z)], V[id(x, y - 1, z)], a);
    if (a !== F[id(x, y + 1, z)] < 0) quad(V[id(x - 1, y, z - 1)], V[id(x - 1, y, z)], V[id(x, y, z)], V[id(x, y, z - 1)], a);
    if (a !== F[id(x, y, z + 1)] < 0) quad(V[id(x - 1, y - 1, z)], V[id(x, y - 1, z)], V[id(x, y, z)], V[id(x - 1, y, z)], a); }
  return { P, N: Nn, I };
}
// Somebody's soft-solder repair: a cold, lumpy run around one upright's foot, along the rim and over its edge.
// The skin is a smooth union of blobs with the plate itself, so its margin feathers onto the brass at a real contact angle.
export function solder(hi) {
  const f0 = DIM.solderPhi, c = cos(f0), s = sin(f0), nz = (x, y) => 0.5 * sin(x * 1500 + 2 * sin(y * 800)) * sin(y * 1250 + 1.3) + 0.32 * sin(x * 760 + y * 980 + 2) + 0.22 * sin(x * 2900 + 1.5 * sin(y * 1700)) * sin(y * 2500 + 0.6);
  // plate section as a rounded slab in (r, y); its skin is parametrised by arc length so tin can wet round the rim
  const slab = (r, y, g = 0) => { const px = r - 0.0568 + 0, py = abs(y + 0.05825) - 0.00055; return hypot(max(px, 0), max(py, 0)) + min(max(px, py), 0) - 0.0012 - g; };
  // One wetted patch. q runs over the plate's skin: inward along the top (negative), round the rim, down the front, under.
  const exp = Math.exp, g = (x, m, d) => exp(-(((x - m) / d) ** 2));
  const wrap = (r, y) => { const C = 0.0012, h = 0.0011, k = C * Math.PI / 2; if (r < 0.0568) return y > -0.05825 ? r - 0.0568 : 2 * k + h + 0.0568 - r; if (y > -0.0577) return C * Math.atan2(r - 0.0568, y + 0.0577); if (y > -0.0588) return k - 0.0577 - y; return k + h + C * Math.atan2(-0.0588 - y, r - 0.0568); };
  const thick = (x, r, y) => { const E = 1 - ((x - 0.0030) / 0.0112) ** 2; if (E <= 0) return 0; const e = sqrt(E), q = wrap(r, y);
    const q0 = -e * (0.0021 + 0.0029 * g(x, 0, 0.0036) + 0.0004 * sin(x * 1300)), q1 = e * (0.0011 + 0.0026 * g(x, 0.0026, 0.0034) + 0.0011 * g(x, 0.0083, 0.0017) + 0.0002 * sin(x * 1700 + 1)), u = (q - q0) / (q1 - q0); if (u <= 0 || u >= 1) return 0;
    return (0.00062 * g(x, 0.0008, 0.0042) + 0.00030 * g(x, 0.0075, 0.0055) + 0.00012) * e * Math.pow(4 * u * (1 - u), 1.2) * (1 + 0.45 * u); };
  const f = (w) => { const r = hypot(w[0], w[2]), lx = w[0] * c - w[2] * s, lz = w[0] * s + w[2] * c, x = Math.atan2(lx, lz) * 0.0545, h = thick(x, r, w[1]); const skin = h * (1 + 0.10 * nz(x, r - w[1])) - 0.00005; return smin(slab(r, w[1], skin), hypot(lx - 0.00004, lz - 0.0543) - DIM.wireR + 0.00005, 0.0031 + 0.0005 * sin(Math.atan2(lx, lz - 0.0543) * 2 + 1)); };
  const mid = at(f0 + 0.045, 0.0552, -0.0570), h = hi ? 0.00018 : 0.0006, e = 0.0145, raw = surfaceNets(f, [mid[0] - e, mid[1] - 0.0052, mid[2] - e], [mid[0] + e, mid[1] + 0.0065, mid[2] + e], h);
  const out = (w) => min(slab(hypot(w[0], w[2]), w[1]), hypot(w[0] * c - w[2] * s - 0.00004, w[0] * s + w[2] * c - 0.0543) - DIM.wireR), od = raw.P.map(out), I = [];
  for (let i = 0; i < raw.I.length; i += 3) { const t = [raw.I[i], raw.I[i + 1], raw.I[i + 2]]; if (max(...t.map((q) => od[q])) > -0.00002 && t.every((q) => hypot(raw.P[q][0], raw.P[q][2]) > 0.046)) I.push(...t); }
  const map = new Map(), P = [], N = [], J = I.map((i) => { if (!map.has(i)) { map.set(i, P.length); P.push(raw.P[i]); N.push(raw.N[i]); } return map.get(i); });
  return { P, N, I: J };
}

for (const d of ['high', 'low']) { const { P, N, I } = solder(d === 'high'), nv = P.length, b = new ArrayBuffer(8 + nv * 24 + I.length * 4); new Uint32Array(b, 0, 2).set([nv, I.length]); new Float32Array(b, 8, nv * 3).set(P.flat()); new Float32Array(b, 8 + nv * 12, nv * 3).set(N.flat()); new Uint32Array(b, 8 + nv * 24).set(I); writeFileSync(new URL(`../../assets/lantern/solder-${d}.bin`, import.meta.url), Buffer.from(b)); console.log('solder', d, nv, 'verts', I.length / 3, 'tris'); }
