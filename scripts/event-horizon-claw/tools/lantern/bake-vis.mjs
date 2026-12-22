// Bakes per-vertex sky visibility, bent direction, crevice/edge wear and sight of the filament for the brass.
// CPU only, on worker threads. node tools/lantern/bake-vis.mjs [high|low]   ->  assets/lantern/vis-<detail>.bin
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads'; import { writeFileSync, readFileSync } from 'node:fs'; import os from 'node:os'; import { readTin } from '../../src/lantern/build.js';
import { buildBrass, filamentPath } from '../../src/lantern/parts.js';
const { PI, sin, cos, sqrt, max, min, hypot } = Math;
function bvh(P, I) {
  const n = I.length / 3, C = new Float32Array(n * 3), id = new Uint32Array(n), B = []; const L = [];
  for (let t = 0; t < n; t++) { id[t] = t; for (let a = 0; a < 3; a++) C[3 * t + a] = (P[3 * I[3 * t] + a] + P[3 * I[3 * t + 1] + a] + P[3 * I[3 * t + 2] + a]) / 3; }
  const build = (s, e) => { const k = L.length; L.push(null); const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], cl = [1e9, 1e9, 1e9], ch = [-1e9, -1e9, -1e9];
    for (let i = s; i < e; i++) { const t = id[i]; for (let a = 0; a < 3; a++) { for (let v = 0; v < 3; v++) { const q = P[3 * I[3 * t + v] + a]; if (q < lo[a]) lo[a] = q; if (q > hi[a]) hi[a] = q; } const c = C[3 * t + a]; if (c < cl[a]) cl[a] = c; if (c > ch[a]) ch[a] = c; } }
    const node = { lo, hi, s, e, r: 0 }; L[k] = node; if (e - s <= 4) return k; const d = [0, 1, 2].map((a) => ch[a] - cl[a]), ax = d.indexOf(Math.max(...d)), m = (cl[ax] + ch[ax]) / 2; let i = s, j = e - 1; while (i <= j) { if (C[3 * id[i] + ax] < m) i++; else { const t = id[i]; id[i] = id[j]; id[j--] = t; } } if (i === s || i === e) i = (s + e) >> 1; build(s, i); node.r = build(i, e); node.e = -1; return k; };
  build(0, n); const box = new Float32Array(L.length * 6), meta = new Int32Array(L.length * 2); L.forEach((q, k) => { box.set([...q.lo, ...q.hi], 6 * k); meta[2 * k] = q.e < 0 ? -q.r : q.s; meta[2 * k + 1] = q.e < 0 ? 0 : q.e; }); 
  const T = new Float32Array(n * 9); for (let i = 0; i < n; i++) { const t = id[i]; for (let v = 0; v < 3; v++) for (let a = 0; a < 3; a++) T[9 * i + 3 * v + a] = P[3 * I[3 * t + v] + a]; }
  const st = new Int32Array(128);
  return (ox, oy, oz, dx, dy, dz, tm) => { // any hit within tm
    const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz; let sp = 0; st[sp++] = 0;
    while (sp) { const k = st[--sp], b = 6 * k; let a0 = (box[b] - ox) * ix, a1 = (box[b + 3] - ox) * ix, lo = min(a0, a1), hi = max(a0, a1); a0 = (box[b + 1] - oy) * iy; a1 = (box[b + 4] - oy) * iy; lo = max(lo, min(a0, a1)); hi = min(hi, max(a0, a1)); a0 = (box[b + 2] - oz) * iz; a1 = (box[b + 5] - oz) * iz; lo = max(lo, min(a0, a1)); hi = min(hi, max(a0, a1)); if (hi < max(lo, 0) || lo > tm) continue;
      const e = meta[2 * k + 1]; if (!e) { st[sp++] = -meta[2 * k]; st[sp++] = k + 1; continue; }
      for (let i = meta[2 * k]; i < e; i++) { const q = 9 * i, ax = T[q], ay = T[q + 1], az = T[q + 2], e1x = T[q + 3] - ax, e1y = T[q + 4] - ay, e1z = T[q + 5] - az, e2x = T[q + 6] - ax, e2y = T[q + 7] - ay, e2z = T[q + 8] - az, px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (det > -1e-16 && det < 1e-16) continue; const iv = 1 / det, tx = ox - ax, ty = oy - ay, tz = oz - az, u = (tx * px + ty * py + tz * pz) * iv; if (u < 0 || u > 1) continue; const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (dx * qx + dy * qy + dz * qz) * iv; if (v < 0 || u + v > 1) continue; const t = (e2x * qx + e2y * qy + e2z * qz) * iv; if (t > 1e-6 && t < tm) return true; } }
    return false; };
}
const NR = 160, dirs = Array.from({ length: NR }, (_, i) => { const u = (i + 0.5) / NR, f = i * 2.399963, r = sqrt(u); return [r * cos(f), r * sin(f), sqrt(1 - u)]; });
if (isMainThread) {
  for (const detail of (process.argv[2] ? [process.argv[2]] : ['high', 'low'])) {
    const t0 = Date.now(), rd = readFileSync(new URL(`../../assets/lantern/solder-${detail}.bin`, import.meta.url)), b = buildBrass(detail, readTin(rd.buffer.slice(rd.byteOffset, rd.byteOffset + rd.length))), sh = (A, T) => { const s = new SharedArrayBuffer(A.length * 4), v = new T(s); v.set(A); return v; }, P = sh(b.P, Float32Array), N = sh(b.N, Float32Array), I = sh(b.I, Uint32Array), out = new Uint8Array(new SharedArrayBuffer(b.n * 8)), next = new Int32Array(new SharedArrayBuffer(4));
    console.log(detail, 'verts', b.n, 'tris', b.I.length / 3, 'bad', b.P.filter((q) => !Number.isFinite(q)).length + b.N.filter((q) => !Number.isFinite(q)).length, 'build ms', Date.now() - t0);
    await Promise.all(Array.from({ length: max(1, min(14, os.cpus().length - 2)) }, () => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { P, N, I, out, next, I2: sh(b.I.filter((_, i) => b.M[4 * b.I[i - i % 3]] !== 3), Uint32Array), S: new Uint8Array(Array.from({ length: b.n }, (_, i) => b.M[4 * i] === 3 ? 1 : 0)) } }); w.on('exit', ok); w.on('error', no); })));
    // vertices buried inside a joint would smear black over their visible neighbours: give them those neighbours' values instead
    let dead = new Uint8Array(b.n); for (let i = 0; i < b.n; i++) dead[i] = out[8 * i] < 16 ? 1 : 0; let fixed = 0;
    for (let it = 0; it < 6; it++) { const sum = new Float32Array(b.n * 8), cnt = new Uint16Array(b.n), nx = dead.slice(); for (let t = 0; t < I.length; t += 3) for (let k = 0; k < 3; k++) { const a = I[t + k], c = I[t + (k + 1) % 3]; for (const [p, q] of [[a, c], [c, a]]) if (dead[p] && !dead[q]) { cnt[p]++; for (let m = 0; m < 8; m++) sum[8 * p + m] += out[8 * q + m]; } } for (let i = 0; i < b.n; i++) if (cnt[i]) { for (let m = 0; m < 8; m++) out[8 * i + m] = Math.round(sum[8 * i + m] / cnt[i]); nx[i] = 0; fixed++; } dead = nx; } console.log('healed', fixed);
    writeFileSync(new URL(`../../assets/lantern/vis-${detail}.bin`, import.meta.url), Buffer.from(out.buffer.slice ? Uint8Array.from(out) : out)); console.log('baked', detail, (out.length / 1e6).toFixed(2), 'MB', ((Date.now() - t0) / 1000).toFixed(1), 's');
  }
} else {
  const { P, N, I2, S, out, next } = workerData, hit = bvh(P, I2), // solder never shades the brass it is stuck to
     n = P.length / 3, fil = filamentPath().filter((_, i) => i % 2 === 0), u8 = (x) => max(0, min(255, Math.round(x * 255)));
  for (;;) { const s = Atomics.add(next, 0, 256); if (s >= n) break; for (let i = s; i < min(n, s + 256); i++) {
    const nx = N[3 * i], ny = N[3 * i + 1], nz = N[3 * i + 2], e = S[i] ? 2.5e-4 : 4e-5, ox = P[3 * i] + nx * e, oy = P[3 * i + 1] + ny * e, oz = P[3 * i + 2] + nz * e, sg = nz >= 0 ? 1 : -1, a = -1 / (sg + nz), bb = nx * ny * a, t = [1 + sg * nx * nx * a, sg * bb, -sg * nx], b = [bb, sg + ny * ny * a, -ny];
    let vis = 0, cav = 0, cvx = 0; const bd = [0, 0, 0], rot = (i * 0.754877) % 1 * 2 * PI, cr = cos(rot), sr = sin(rot);
    for (let k = 0; k < NR; k++) { const q = dirs[k], x = q[0] * cr - q[1] * sr, y = q[0] * sr + q[1] * cr, z = q[2], dx = t[0] * x + b[0] * y + nx * z, dy = t[1] * x + b[1] * y + ny * z, dz = t[2] * x + b[2] * y + nz * z;
      const near = hit(ox, oy, oz, dx, dy, dz, 0.0022); if (near) cav++; else if (!hit(ox, oy, oz, dx, dy, dz, 0.4)) { vis++; bd[0] += dx; bd[1] += dy; bd[2] += dz; }
      if (k % 2 === 0) { const w = 1.2e-4; if (!hit(P[3 * i] - nx * w, P[3 * i + 1] - ny * w, P[3 * i + 2] - nz * w, -dx, -dy, -dz, 0.0009)) cvx++; } }
    let fv = 0; for (const f of fil) { const d = [f[0] - ox, f[1] - oy, f[2] - oz], l = hypot(...d); if (d[0] * nx + d[1] * ny + d[2] * nz > 0 && !hit(ox, oy, oz, d[0] / l, d[1] / l, d[2] / l, l)) fv++; }
    const l = hypot(...bd) || 1; if (!vis) { bd[0] = nx; bd[1] = ny; bd[2] = nz; } out.set([u8(sqrt(vis / NR)), ...bd.map((q) => u8(q / l * 0.5 + 0.5)), u8(cav / NR), u8(cvx * 2 / NR), u8(fv / fil.length), 0], 8 * i); } }
  parentPort.postMessage(1);
}
