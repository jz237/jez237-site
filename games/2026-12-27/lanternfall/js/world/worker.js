// World builder: rasterises caverns and tunnels into a distance field, meshes it, scatters surface points, then remeshes on every edit.
import { noise, fbm, ridged, worley, hash3, seedNoise, rng, clamp, smooth } from '../core/noise.js';
import { Field } from './field.js';
import { LOOK } from './deep/index.js';
import { landOf } from './land/index.js'; import { Land, OpenField, farMesh, lightVolume, seamless, sureness } from './land.js'; import { makeForm, section } from './forms.js'; import { locate, outside } from './zones.js';
const CH = 32; let F, L, cn, Q = null, keep = null; // Q: the open ground of this hollow, if it has any: { def, land, h: height of each column, k: how rough its rock is }
 // keep: how much of the hollow's own sculpting a voxel gets (0..255), made only when rooms or passages have forms of their own
let top = 0; const say = (t, p) => postMessage({ type: 'progress', text: t, p: top = Math.max(top, p) }); // the bar never runs back

function smax(a, b, k) { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * .25; }
function primBox(p, pad) {
  const m = [], M = [];
  for (let a = 0; a < 3; a++) {
    if (p.k === 'tub') { m[a] = Math.min(p.a[a], p.b[a]) - p.r * 1.75 - pad; M[a] = Math.max(p.a[a], p.b[a]) + p.r * 1.75 + pad; }
    else if (p.k === 'cap') { m[a] = Math.min(p.a[a] - p.ra, p.b[a] - p.rb) - pad; M[a] = Math.max(p.a[a] + p.ra, p.b[a] + p.rb) + pad; }
    else { const r = p.k === 'box' ? Math.hypot(...p.r) : p.r[a]; m[a] = p.c[a] - r - pad; M[a] = p.c[a] + r + pad; }
  } return [m, M];
}
function primSd(p, x, y, z) { // positive inside the shape
  if (p.k === 'cap') {
    const ax = p.a[0], ay = p.a[1], az = p.a[2], bx = p.b[0] - ax, by = p.b[1] - ay, bz = p.b[2] - az, px = x - ax, py = y - ay, pz = z - az;
    const t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz + 1e-6));
    return p.ra + (p.rb - p.ra) * t - Math.hypot(px - bx * t, py - by * t, pz - bz * t);
  }
  if (p.k === 'tub') { // a passage with a cross-section: a = to the side, b = up, l = metres along
    const f = p.f || tub(p), px = x - p.a[0], py = y - p.a[1], pz = z - p.a[2], l = px * f.u[0] + py * f.u[1] + pz * f.u[2], over = l < 0 ? -l : l > f.L ? l - f.L : 0;
    return over > 9 ? -over : p.sec(px * f.s[0] + pz * f.s[2], px * f.v[0] + py * f.v[1] + pz * f.v[2], p.at + l) - over * 1.2;
  }
  let dx = x - p.c[0], dy = y - p.c[1], dz = z - p.c[2];
  if (p.yaw) { const c = Math.cos(p.yaw), s = Math.sin(p.yaw), q = dx * c - dz * s; dz = dx * s + dz * c; dx = q; }
  const r = p.r;
  if (p.box) { const e = Math.min(r[0], r[1], r[2]) * (1 - p.box) + 3, qx = Math.abs(dx) - r[0] + e, qy = Math.abs(dy) - r[1] + e, qz = Math.abs(dz) - r[2] + e; return cutBy(p, dx, dy, dz, e - Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) - Math.min(Math.max(qx, qy, qz), 0)); }
  if (p.k === 'box') { const e = p.e || 1, qx = Math.abs(dx) - r[0] + e, qy = Math.abs(dy) - r[1] + e, qz = Math.abs(dz) - r[2] + e; return -(Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - e); }
  const k0 = Math.hypot(dx / r[0], dy / r[1], dz / r[2]), k1 = Math.hypot(dx / (r[0] * r[0]), dy / (r[1] * r[1]), dz / (r[2] * r[2]));
  const s = k1 < 1e-9 ? Math.min(r[0], r[1], r[2]) : -k0 * (k0 - 1) / k1; return p.cut ? cutBy(p, dx, dy, dz, s) : s;
}
// Flat floors and slanting roofs: [normal, metres from the middle]
function cutBy(p, x, y, z, s) { for (const c of [p.cut, p.cut2]) if (c) s = Math.min(s, c[3] - x * c[0] - y * c[1] - z * c[2]); return s; }
function tub(p) { const d = [0, 1, 2].map(i => p.b[i] - p.a[i]), L = Math.hypot(...d) || 1, u = d.map(v => v / L), h = Math.hypot(u[0], u[2]), s = h > .05 ? [-u[2] / h, 0, u[0] / h] : [1, 0, 0]; p.sec = section(L0.tunnel, p.r); return p.f = { u, L, s, v: [u[1] * s[2], u[2] * s[0] - u[0] * s[2], -u[1] * s[0]] }; }
const L0 = {};
function raster(p, solid) {
  const k = p.blend ?? (solid ? 3 : 7), [m, M] = primBox(p, solid ? k + 4 : k + 12), v = F.vox, o = F.o;
  const x0 = Math.max(0, Math.floor((m[0] - o[0]) / v)), x1 = Math.min(F.nx - 1, Math.ceil((M[0] - o[0]) / v));
  const y0 = Math.max(0, Math.floor((m[1] - o[1]) / v)), y1 = Math.min(F.ny - 1, Math.ceil((M[1] - o[1]) / v));
  const z0 = Math.max(0, Math.floor((m[2] - o[2]) / v)), z1 = Math.min(F.nz - 1, Math.ceil((M[2] - o[2]) / v));
  for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) { let q = F.idx(x0, y, z); for (let x = x0; x <= x1; x++, q++) {
    let s = primSd(p, o[0] + x * v, o[1] + y * v, o[2] + z * v); const d = F.d[q];
    if (solid) { if (p.rough) s += p.rough * noise(x * .31, y * .31, z * .31); F.d[q] = -smax(-d, s, k); } else { F.d[q] = d < -500 ? s : smax(d, s, k); if (keep && !p.bore) { const to = p.k === 'tub' ? 1 : 0; if (to ? s > d : s > d - 3) keep[q] = to ? L0.rough : 255; } }
  } }
}
// Each biome sculpts the bare shapes in its own way. Returns metres: positive opens, negative closes.
const SCULPT = {
  geode(x, y, z, a) { const w = worley(x * .075, y * .075, z * .075), e = w[1] - w[0], c = (w[2] - .5) * 11 * smooth(.0, .16, e); const v = worley(x * .19 + 5, y * .19, z * .19), f = (v[2] - .5) * 4.2 * smooth(0, .12, v[1] - v[0]); return a * (2.6 * noise(x * .03, y * .03, z * .03) + c + f - .5); },
  nave(x, y, z, a) { const f = Math.abs(((x * .06 + z * .045) % 1 + 1) % 1 - .5) * 2; return a * (3 * noise(x * .03, y * .02, z * .03) + 3.4 * ridged(x * .06, y * .014, z * .06, 3) - 2.4 - 2.6 * smooth(.78, 1, f) + .7 * noise(x * .22, y * .1, z * .22)); },
  kiln(x, y, z, a) {
    const s = 5.2, q = x / s, r = (z / s) * 1.1547, a0 = Math.round(q - r * .5), b0 = Math.round(r); let bx = a0, bz = b0, bd = 9;
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const hz = b0 + j, hx = a0 + i, cx = hx + hz * .5, dx = q - cx, dz = (r - hz) * .866, d = dx * dx + dz * dz; if (d < bd) { bd = d; bx = hx; bz = hz; } }
    return a * (1.8 * noise(x * .03, y * .03, z * .03) + (hash3(bx, y > 0 ? 1 : 2, bz) - .5) * 7.5 + .6 * noise(x * .2, y * .2, z * .2));
  },
  rime(x, y, z, a) { return a * (3.2 * noise(x * .028, y * .012, z * .028) + 4.6 * Math.abs(noise(x * .09, y * .016, z * .09)) - 1.7 + .8 * noise(x * .06, y * .24, z * .06)); },
  heart(x, y, z, a) { const g = Math.sin(x * .16) * Math.cos(y * .16) + Math.sin(y * .16) * Math.cos(z * .16) + Math.sin(z * .16) * Math.cos(x * .16); return a * (1.3 * noise(x * .03, y * .03, z * .03) + g * 2.3); },
  rock(x, y, z, a) { return a * 3.2 * fbm(x * .035, y * .035, z * .035, 4); }
};
const TOOLS = { noise, fbm, ridged, worley, hash3, smooth, clamp };
function sculpt() {
  const f = LOOK[L.sculpt]?.sculpt?.(TOOLS, L) || SCULPT[L.sculpt] || SCULPT.rock, amp = L.sculptAmp ?? 1, v = F.vox, o = F.o, d = F.d, lim = 12 * amp + 3; let q = 0;
  for (let z = 0; z < F.nz; z++) { if (!(z % 24)) say('Growing the rock', .3 + .25 * z / F.nz); for (let y = 0; y < F.ny; y++) for (let x = 0; x < F.nx; x++, q++) { const s = d[q]; if (s > -lim && s < lim) { const own = (keep ? keep[q] / 255 : 1) * (Q ? roughAt(x, y, z) : 1); if (own > .02) d[q] = s + f(o[0] + x * v, o[1] + y * v, o[2] + z * v, 1) * amp * own * (1 - Math.abs(s) / (lim * 1.6)); } } }
}
// Rooms with a form of their own: worked out before the hollow's sculpting, which then keeps off them
function shapeRooms() {
  const v = F.vox, o = F.o, d = F.d, REACH = 14; for (const z of L.zones || []) { if (!z.form) continue;
    const mine = L.prims.filter(p => p.of === z.id && !p.solid), wall = (x, y, w) => { let s = -1e3; for (const p of mine) s = Math.max(s, primSd(p, x + z.pos[0], y + z.pos[1], w + z.pos[2])); return s; }, f = makeForm(z, wall), lo = [], hi = [], n = F.n;
    for (let a = 0; a < 3; a++) { lo[a] = Math.max(0, Math.floor((z.pos[a] - z.rad[a] - REACH - o[a]) / v)); hi[a] = Math.min(n[a] - 1, Math.ceil((z.pos[a] + z.rad[a] + REACH - o[a]) / v)); }
    for (let k = lo[2]; k <= hi[2]; k++) for (let j = lo[1]; j <= hi[1]; j++) { let q = F.idx(lo[0], j, k); for (let i = lo[0]; i <= hi[0]; i++, q++) { const s = d[q]; if (s < -20) continue; const x = o[0] + i * v, y = o[1] + j * v, w = o[2] + k * v, out = outside(z, x, y, w); if (out > REACH) continue; const m = 1 - smooth(6, REACH, out), g = f(s, x - z.pos[0], y - z.pos[1], w - z.pos[2], out); d[q] = s + (g - s) * m; keep[q] = Math.min(keep[q], 255 * (1 - m * (1 - z.form.rough))); } }
  }
}
// Open ground: the volume starts as what lies under a height, not as solid rock
// from, to: only these layers of it, so that somebody else can lay out the rest
function openGround(from = 0, to = F.nz) {
  const { nx, ny, nz, vox: v, o, d } = F, H = Q.h ||= new Float32Array(nx * nz), K = Q.k ||= new Uint8Array(nx * nz), f = (x, z) => Q.def.height(x, z); for (let z = Math.max(0, from - 1); z < Math.min(nz, to + 1); z++) { if (!(z % 24)) say('Laying out the land', .02 + .06 * (z - from) / (to - from)); for (let x = 0; x < nx; x++) H[x + nx * z] = f(o[0] + x * v, o[2] + z * v); }
  for (let z = from; z < to; z++) for (let x = 0; x < nx; x++) { const a = H[Math.min(nx - 1, x + 1) + nx * z] - H[Math.max(0, x - 1) + nx * z], b = H[x + nx * Math.min(nz - 1, z + 1)] - H[x + nx * Math.max(0, z - 1)], g = Math.hypot(a, b) / (2 * v), e = Math.min(x, z, nx - 1 - x, nz - 1 - z) * v, w = 1 / Math.sqrt(1 + g * g), h = H[x + nx * z]; K[x + nx * z] = 255 * smooth(6, 60, e) * (.22 + .78 * smooth(.45, 1.3, g)); for (let y = 0; y < ny; y++) d[x + nx * (y + ny * z)] = (o[1] + y * v - h) * w; }
  if (Q.def.rim) { const B = Q.b ||= new Float32Array(nx * nz); for (let z = from; z < to; z++) for (let x = 0; x < nx; x++) B[x + nx * z] = Q.def.rim(o[0] + x * v, o[2] + z * v); }
  // what no height can say: a plate with a hall under it, a wall with a hole in it. def.shape gets the distance so far and gives the new one, metres, + air
  if (Q.def.shape) { const [a0, b0, c0, a1, b1, c1] = Q.def.box, at = (q, a) => Math.max(0, Math.min([nx, ny, nz][a] - 1, Math.round((q - o[a]) / v))); for (let z = Math.max(from, at(c0, 2)); z <= Math.min(to - 1, at(c1, 2)); z++) { if (!(z % 12)) say('Laying out the land', .08 + .2 * (z - from) / (to - from)); for (let x = at(a0, 0); x <= at(a1, 0); x++) { const col = Q.def.column?.(o[0] + x * v, o[2] + z * v); /* far from everything a step may be as long as what is free: the numbers between are filled in, for only their sign and their neighbourhood of the surface are kept (redistance) */ for (let y = at(b0, 1), y1 = at(b1, 1); y <= y1;) { const q = x + nx * (y + ny * z), s = Q.def.shape(o[0] + x * v, o[1] + y * v, o[2] + z * v, d[q], col), n = Math.max(1, Math.min(y1 - y + 1, Math.floor(Math.abs(s) * .8 / v) - 1)); for (let i = 0; i < n; i++) d[q + i * nx] = s > 0 ? Math.max(v, s - i * v) : Math.min(-v, s + i * v); if (n === 1) d[q] = s; y += n; } } } }
}
// Loose dust lies smooth, a cliff is craggy, and toward the border all of it eases into the plain far ground. Deep under the surface it is a cave like any other
const roughAt = (x, y, z) => { const own = Q.def.rough?.(F.o[0] + x * F.vox, F.o[1] + y * F.vox, F.o[2] + z * F.vox, Q.b ? Q.b[x + F.nx * z] : undefined); if (own != null) return own; const c = x + F.nx * z, k = Q.k[c] / 255, deep = smooth(9, 20, Q.h[c] - F.o[1] - y * F.vox); return deep > 0 ? k + (1 - k) * deep * smooth(6, 40, Math.min(x, z, F.nx - 1 - x, F.nz - 1 - z) * F.vox) : k; };
// The outermost voxels are never measured by redistance(): they take what stands beside them, or the last strip of ground would be torn
function hem() { const { nx, ny, nz, d } = F; for (const [n, w, A, B] of [[nx, 1, [ny, nx], [nz, nx * ny]], [ny, nx, [nx, 1], [nz, nx * ny]], [nz, nx * ny, [nx, 1], [ny, nx]]]) for (let b = 0; b < B[0]; b++) for (let a = 0; a < A[0]; a++) { const q = a * A[1] + b * B[1]; d[q] = d[q + w]; d[q + (n - 1) * w] = d[q + (n - 2) * w]; } }
function seal() { const d = F.d; if (Q) { for (let z = 0; z < F.nz; z++) for (let y = 0; y < 4; y++) for (let x = 0; x < F.nx; x++) { const q = F.idx(x, y, z); d[q] = Math.min(d[q], (y - 4.5) * F.vox); } return; } for (let z = 0; z < F.nz; z++) for (let y = 0; y < F.ny; y++) for (let x = 0; x < F.nx; x++) { const e = Math.min(x, y, z, F.nx - 1 - x, F.ny - 1 - y, F.nz - 1 - z); if (e < 4) { const q = F.idx(x, y, z); d[q] = Math.min(d[q], (e - 4.5) * F.vox); } } }
// Two-pass chamfer transform, keeping the sculpted values next to the surface so the mesh stays smooth.
function redistance() {
  const { nx, ny, nz, d, vox: v } = F, X = nx, XY = nx * ny, near = new Uint8Array(d.length), CAP = 60;
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) { let q = F.idx(1, y, z); for (let x = 1; x < nx - 1; x++, q++) { const s = d[q] >= 0; if (d[q + 1] >= 0 !== s || d[q - 1] >= 0 !== s || d[q + X] >= 0 !== s || d[q - X] >= 0 !== s || d[q + XY] >= 0 !== s || d[q - XY] >= 0 !== s) near[q] = 1; } }
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) { let q = F.idx(1, y, z); for (let x = 1; x < nx - 1; x++, q++) if (near[q]) { const g = Math.hypot(d[q + 1] - d[q - 1], d[q + X] - d[q - X], d[q + XY] - d[q - XY]) / (2 * v); if (g > 1) d[q] /= g; const c = v * 1.2; d[q] = clamp(d[q], -c, c); } }
  for (let q = 0; q < d.length; q++) if (!near[q]) d[q] = d[q] >= 0 ? CAP : -CAP;
  const A = .93 * v, B = 1.34 * v, C = 1.65 * v;
  for (const s of [1, -1]) {
    say('Measuring the dark', s > 0 ? .56 : .62); const a1 = s, a2 = s * X, a3 = s * XY; // the thirteen that were measured before: three beside it, six over an edge, four over a corner
    for (let z0 = 1; z0 < nz - 1; z0++) { const z = s > 0 ? z0 : nz - 1 - z0; for (let y0 = 1; y0 < ny - 1; y0++) { const y = s > 0 ? y0 : ny - 1 - y0; for (let x0 = 1; x0 < nx - 1; x0++) {
      const q = F.idx(s > 0 ? x0 : nx - 1 - x0, y, z); if (near[q]) continue; let b = d[q]; const u = q - a2, w = q - a3, wu = w - a2, wo = w + a2;
      if (b >= 0) {
        let m = d[q - a1], e = d[u]; if (e < m) m = e; e = d[w]; if (e < m) m = e; m = (m > 0 ? m : 0) + A; if (m < b) b = m;
        m = d[u - a1]; e = d[u + a1]; if (e < m) m = e; e = d[wu]; if (e < m) m = e; e = d[wo]; if (e < m) m = e; e = d[w - a1]; if (e < m) m = e; e = d[w + a1]; if (e < m) m = e; m = (m > 0 ? m : 0) + B; if (m < b) b = m;
        m = d[wu - a1]; e = d[wu + a1]; if (e < m) m = e; e = d[wo - a1]; if (e < m) m = e; e = d[wo + a1]; if (e < m) m = e; m = (m > 0 ? m : 0) + C; if (m < b) b = m;
      } else {
        let m = d[q - a1], e = d[u]; if (e > m) m = e; e = d[w]; if (e > m) m = e; m = (m < 0 ? m : 0) - A; if (m > b) b = m;
        m = d[u - a1]; e = d[u + a1]; if (e > m) m = e; e = d[wu]; if (e > m) m = e; e = d[wo]; if (e > m) m = e; e = d[w - a1]; if (e > m) m = e; e = d[w + a1]; if (e > m) m = e; m = (m < 0 ? m : 0) - B; if (m > b) b = m;
        m = d[wu - a1]; e = d[wu + a1]; if (e > m) m = e; e = d[wo - a1]; if (e > m) m = e; e = d[wo + a1]; if (e > m) m = e; m = (m < 0 ? m : 0) - C; if (m > b) b = m;
      }
      d[q] = b;
    } } }
  }
}
// Drops sealed pockets the player could never reach: everything not connected to the start becomes rock.
function connect() {
  const { nx, ny, nz, d } = F, seen = new Uint8Array(d.length), S = L.start.pos, v = F.vox; const q0 = F.idx(Math.round((S[0] - F.o[0]) / v), Math.round((S[1] - F.o[1]) / v), Math.round((S[2] - F.o[2]) / v));
  // whole rows at a time: along the row as far as there is air, then the first of every stretch of air beside it
  let st = new Int32Array(1 << 16), m = 0; const XY = nx * ny; st[m++] = q0; while (m) {
    const q = st[--m]; if (seen[q] && q !== q0 || d[q] <= 0 && q !== q0) continue; const r = q - q % nx, e = r + nx; let a = q, b = q; while (a > r && d[a - 1] > 0 && !seen[a - 1]) a--; while (b + 1 < e && d[b + 1] > 0 && !seen[b + 1]) b++;
    for (let i = a; i <= b; i++) seen[i] = 1; if (m + 4 * nx > st.length) { const w = new Int32Array(st.length * 2 + 4 * nx); w.set(st); st = w; }
    for (const o of [nx, -nx, XY, -XY]) { let on = false; for (let i = a + o; i <= b + o; i++) { const f = !seen[i] && d[i] > 0; if (f && !on) st[m++] = i; on = f; } }
  }
  let air = 0; for (let q = 0; q < d.length; q++) if (d[q] > 0) { if (seen[q]) air++; else d[q] = -.8; } return air;
}
// A second list of triangles for a chunk seen from far away: the corners of each block of 2 x 2 x 2 cells are drawn together into one of them. The rim of the chunk keeps all of its own, so nothing gapes beside a neighbour with the full list
const hold = new Int32Array(17 ** 3); let same = new Int32Array(0);
function fewer(ind, n) {
  const S = CH + 2; if (same.length < n) same = new Int32Array(n * 2); hold.fill(-1); for (let k = 0; k < S; k++) for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const g = grid[i + S * (j + S * k)]; if (g < 0) continue; if (!i || !j || !k || i > CH - 1 || j > CH - 1 || k > CH - 1) { same[g] = g; continue; } const h = (i >> 1) + 17 * ((j >> 1) + 17 * (k >> 1)); if (hold[h] < 0) hold[h] = g; same[g] = hold[h]; }
  const out = []; for (let i = 0; i < ind.length; i += 3) { const a = same[ind[i]], b = same[ind[i + 1]], c = same[ind[i + 2]]; if (a !== b && b !== c && a !== c) out.push(a, b, c); } return out;
}
// Naive surface nets for one 32-cell chunk.
const grid = new Int32Array((CH + 2) ** 3);
function meshChunk(cx, cy, cz) {
  const { nx, ny, nz, d, vox: v, o } = F, S = CH + 2, pos = [], nor = [], dat = [], ind = []; grid.fill(-1);
  const X = nx, XY = nx * ny, x0 = cx * CH, y0 = cy * CH, z0 = cz * CH;
  for (let k = 0; k < S - 1; k++) for (let j = 0; j < S - 1; j++) for (let i = 0; i < S - 1; i++) {
    const x = x0 + i, y = y0 + j, z = z0 + k; if (x >= nx - 1 || y >= ny - 1 || z >= nz - 1) continue; const q = F.idx(x, y, z);
    const a = d[q], b = d[q + 1], c = d[q + X], e = d[q + X + 1], f = d[q + XY], g = d[q + XY + 1], h = d[q + XY + X], l = d[q + XY + X + 1];
    const m = (a < 0) + (b < 0) + (c < 0) + (e < 0) + (f < 0) + (g < 0) + (h < 0) + (l < 0); if (!m || m === 8) continue;
    let sx = 0, sy = 0, sz = 0, n = 0; const ed = (p, r, ax, ay, az, dx, dy, dz) => { if (p < 0 !== r < 0) { const t = p / (p - r); sx += ax + dx * t; sy += ay + dy * t; sz += az + dz * t; n++; } };
    ed(a, b, 0, 0, 0, 1, 0, 0); ed(c, e, 0, 1, 0, 1, 0, 0); ed(f, g, 0, 0, 1, 1, 0, 0); ed(h, l, 0, 1, 1, 1, 0, 0);
    ed(a, c, 0, 0, 0, 0, 1, 0); ed(b, e, 1, 0, 0, 0, 1, 0); ed(f, h, 0, 0, 1, 0, 1, 0); ed(g, l, 1, 0, 1, 0, 1, 0);
    ed(a, f, 0, 0, 0, 0, 0, 1); ed(b, g, 1, 0, 0, 0, 0, 1); ed(c, h, 0, 1, 0, 0, 0, 1); ed(e, l, 1, 1, 0, 0, 0, 1);
    const wx = o[0] + (x + sx / n) * v, wy = o[1] + (y + sy / n) * v, wz = o[2] + (z + sz / n) * v, H = v * .9;
    let gx = F.sample(wx + H, wy, wz) - F.sample(wx - H, wy, wz), gy = F.sample(wx, wy + H, wz) - F.sample(wx, wy - H, wz), gz = F.sample(wx, wy, wz + H) - F.sample(wx, wy, wz - H); const gl = Math.hypot(gx, gy, gz) || 1; gx /= gl; gy /= gl; gz /= gl;
    let ao = 0; for (const t of [2, 5, 11]) ao += clamp(F.sample(wx + gx * t, wy + gy * t, wz + gz * t) / t) / 3;
    grid[i + S * (j + S * k)] = pos.length / 3; pos.push(wx, wy, wz); nor.push(gx * 127, gy * 127, gz * 127, 0);
    let cut = 0; if (F.cut) for (const t of [q, q + 1, q + X, q + XY, q + X + 1, q + XY + 1, q + XY + X, q + XY + X + 1]) cut = Math.max(cut, F.cut[t]);
    if (L.zones?.length) { const Z = locate(L.zones, wx, wy, wz); dat.push(ao * 255, cut, Z.w * 255, Z.i); } else dat.push(ao * 255, cut, hash3(x, y, z) * 255, 0);
  }
  const Q = (a, b, c, e, flip) => { if (a < 0 || b < 0 || c < 0 || e < 0) return; if (flip) ind.push(a, c, b, b, c, e); else ind.push(a, b, c, b, e, c); };
  for (let k = 0; k < CH + 1; k++) for (let j = 0; j < CH + 1; j++) for (let i = 0; i < CH + 1; i++) {
    const x = x0 + i, y = y0 + j, z = z0 + k; if (x >= nx - 1 || y >= ny - 1 || z >= nz - 1) continue; const q = F.idx(x, y, z), g = i + S * (j + S * k), s = d[q] < 0;
    if (i < CH && j > 0 && k > 0 && d[q + 1] < 0 !== s) Q(grid[g - S - S * S], grid[g - S * S], grid[g - S], grid[g], !s);
    if (j < CH && i > 0 && k > 0 && d[q + X] < 0 !== s) Q(grid[g - 1 - S * S], grid[g - S * S], grid[g - 1], grid[g], s);
    if (k < CH && i > 0 && j > 0 && d[q + XY] < 0 !== s) Q(grid[g - 1 - S], grid[g - S], grid[g - 1], grid[g], !s);
  }
  const full = ind.length; if (L.land && full > 900) { const few = fewer(ind, pos.length / 3); for (const v of few) ind.push(v); }
  return ind.length ? { full, pos: new Float32Array(pos), nor: new Int8Array(nor), dat: new Uint8Array(dat.map(Math.round)), ind: new Uint32Array(ind) } : null;
}
function sendChunk(cx, cy, cz) { const m = meshChunk(cx, cy, cz), key = cx + ',' + cy + ',' + cz; if (!m) postMessage({ type: 'chunk', key, empty: true }); else postMessage({ type: 'chunk', key, ...m }, [m.pos.buffer, m.nor.buffer, m.dat.buffer, m.ind.buffer]); return m; }

// Open ground is twice the work of a cave. Where there are hands two more workers of this same file share it: one makes the far ground while the other lays out half of the near one, and then both reckon the light while the rock is cut here. Without them, or if one fails, it is all done here.
// They have to be up before the work begins: a worker called by a worker only starts while the one that called it is not busy
// One that owes an answer and says nothing for half a minute is given up, or the loading picture would stand for ever. The second, short wait is for what it said while this one was busy and has not read yet
const SILENT = 3e4, hand = () => {
  const w = new Worker(import.meta.url, { type: 'module' }), due = [], fail = e => { clearTimeout(clock); bad = e || true; for (const q of due.splice(0)) q[1](bad); }, watch = () => { clearTimeout(clock); if (due.length) clock = setTimeout(() => { clock = setTimeout(() => fail('silent'), 400); }, SILENT); }; let bad = null, clock = 0;
  const c = { w, k: 0, end: () => { clearTimeout(clock); w.terminate(); }, ask: (m, t = []) => new Promise((res, rej) => { if (bad) return rej(bad); due.push([res, rej]); w.postMessage(m, t); watch(); }) };
  w.onmessage = e => { const m = e.data; if (m.type !== 'progress') due.shift()?.[0](m); else if (m.light) { c.k = m.light; c.told?.(); } watch(); }; w.onerror = e => { e.preventDefault?.(); fail(e); }; return c; };
const dismiss = crew => { for (const c of crew || []) c.end(); return null; };
async function hire() { if (typeof Worker === 'undefined' || !(self.navigator?.hardwareConcurrency > 3)) return null; const crew = []; try { crew.push(hand(), hand()); await Promise.race([Promise.all(crew.map(c => c.ask({ type: 'up' }))), new Promise((_, no) => setTimeout(no, 2500))]); return crew; } catch { return dismiss(crew); } }
// The north asks for more light than the south: the sun's rays have the whole country before them there
function send(crew) { const N = Math.ceil(L.n[2] / 2), half = Math.ceil(N * .19) * 2; for (const c of crew) { c.k = 0; c.told = () => say('Letting the sun in', .9 + .04 * (crew[0].k + crew[1].k)); } const all = crew.map((c, i) => { const field = F.d.slice(), grid = Q.land.g.slice(); return c.ask({ type: 'light', field, grid, n: L.n, vox: L.vox, origin: L.origin, land: L.land, from: i * half, to: i ? 1e9 : half }, [field.buffer, grid.buffer]); }); for (const p of all) p.catch(() => 0); return all; }
async function gather(crew, all) { try { const D = (await Promise.all(all)).map(m => m.d), n = L.n.map(v => Math.ceil(v / 2)), d = new Uint8Array(4 * n[0] * n[1] * n[2]); d.set(D[0]); d.set(D[1], D[0].length); return { n, s: F.vox * 2, d }; } catch { return lightVolume(F, Q.land, Q.def, 2, 0, 1e9, k => say('Letting the sun in', .9 + .08 * k)); } finally { dismiss(crew); } }
// What stands before the first cavern of an open country: its ground, near and far
async function country(alone) {
  const def = landOf(L), low = L.vox > 2.2; let crew = alone ? null : await hire(), far = null; T0 = performance.now(); Q = { def, land: new Land() }; F = new OpenField(L.n, L.vox, L.origin, null, null, Q.land); F.core = def.core || undefined;
  if (!crew) { openGround(); tick('land'); Q.land.fill(def); tick('grid'); return build(null, null); }
  const level = { n: L.n, vox: L.vox, origin: L.origin, land: L.land, seed: L.seed }, cut = Math.ceil(F.nz * .54), parts = [crew[0].ask({ type: 'far', level, low }), crew[1].ask({ type: 'ground', level, from: cut })]; for (const p of parts) p.catch(() => 0); openGround(0, cut); tick('land');
  try { const [a, b] = await Promise.all(parts), nx = F.nx; Q.land.g = a.grid; far = a.far; F.d.set(b.d, cut * nx * F.ny); Q.h.set(b.h, cut * nx); Q.k.set(b.k, cut * nx); Q.b?.set(b.b, cut * nx); tick('shared'); } catch { crew = dismiss(crew); far = null; say('Opening the caverns', .02); openGround(cut); Q.land.fill(def); }
  build(crew, far);
}
let T0 = 0, T = []; const tick = n => T.push(n + ' ' + (performance.now() - T0 | 0));

// From the bare field to the finished rock
function build(crew, far) {
  cn = L.n.map(n => Math.ceil((n - 1) / CH)); L0.tunnel = L.tunnel; L0.rough = 255 * (L.tunnel?.rough ?? .22); keep = L.tunnel || L.zones?.some(z => z.form) ? new Uint8Array(F.d.length).fill(255) : null;
  say('Opening the caverns', .02); const air = L.prims.filter(p => !p.solid), sol = L.prims.filter(p => p.solid); 
  air.forEach((p, i) => { raster(p, false); if (!(i % 8)) say('Opening the caverns', .02 + .26 * i / air.length); });
  tick('caves'); if (keep) shapeRooms(); sculpt(); tick('sculpt'); for (const p of sol) raster(p, true); for (const p of L.clear || []) raster({ ...p, blend: 2, bore: 1 }, false); keep = null; seal(); connect(); redistance(); if (Q) hem(); const lit = crew && send(crew); tick('distance');
  F.cut = new Uint8Array(F.d.length);
  const r = rng(L.seed ^ 0x5eed), pts = []; let i = 0; const total = cn[0] * cn[1] * cn[2];
  for (let z = 0; z < cn[2]; z++) for (let y = 0; y < cn[1]; y++) for (let x = 0; x < cn[0]; x++) {
    if (!(i++ % 10)) say('Cutting the stone', .66 + (Q ? .24 : .32) * i / total); const M = meshChunk(x, y, z); if (!M) continue;
    const nv = M.pos.length / 3; for (let q = 0; q < nv; q++) if (r() < (L.scatter ?? .06)) pts.push(M.pos[q * 3], M.pos[q * 3 + 1], M.pos[q * 3 + 2], M.nor[q * 4] / 127, M.nor[q * 4 + 1] / 127, M.nor[q * 4 + 2] / 127, M.dat[q * 4] / 255, r());
    postMessage({ type: 'chunk', key: x + ',' + y + ',' + z, ...M }, [M.pos.buffer, M.nor.buffer, M.dat.buffer, M.ind.buffer]);
  }
  tick('mesh'); const ready = open => { const copy = F.d.slice(), P = new Float32Array(pts); postMessage({ type: 'ready', field: copy, points: P, open }, [copy.buffer, P.buffer, ...(open ? [open.light.d.buffer, open.light.soft.buffer, open.light.sure.buffer, open.grid.buffer, ...open.far.flatMap(f => [f.pos.buffer, f.nor.buffer, f.dat.buffer, f.ind.buffer])] : [])]); };
  if (!Q) return ready(null); say('Letting the sun in', .9); far ||= farMesh(Q.def, Q.def.half, L.vox > 2.2); const last = light => { tick('light'); const { n, s, d } = light, X = n[0], XY = X * n[1], e = Math.round(s / F.vox); light.soft = seamless(d, n); light.sure = sureness(d, n, i => F.d[e * (i % X) + F.nx * (e * ((i / X | 0) % n[1]) + F.ny * e * (i / XY | 0))]); tick('veil'); const grid = Q.land.g.slice(); Q.h = Q.k = Q.b = null; same = new Int32Array(0); ready({ light, far, grid, times: T }); }; if (crew) gather(crew, lit).then(last); else last(lightVolume(F, Q.land, Q.def, 2, 0, 1e9, k => say('Letting the sun in', .9 + .08 * k)));
}

onmessage = e => {
  const m = e.data;
  if (m.type === 'up') postMessage({ type: 'up' });
  else if (m.type === 'far') { const def = landOf(m.level), land = new Land().fill(def), far = farMesh(def, def.half, m.low); postMessage({ type: 'far', grid: land.g, far }, [land.g.buffer, ...far.flatMap(f => [f.pos.buffer, f.nor.buffer, f.dat.buffer, f.ind.buffer])]); }
  else if (m.type === 'ground') { L = m.level; seedNoise(L.seed); Q = { def: landOf(L) }; F = new Field(L.n, L.vox, L.origin); openGround(m.from); const w = m.from * F.nx, d = F.d.slice(w * F.ny), h = Q.h.slice(w), k = Q.k.slice(w), b = Q.b?.slice(w); F = Q = null; postMessage({ type: 'ground', d, h, k, b }, [d.buffer, h.buffer, k.buffer, ...(b ? [b.buffer] : [])]); }
  else if (m.type === 'light') { const land = new Land(m.grid), r = lightVolume(new OpenField(m.n, m.vox, m.origin, m.field, null, land), land, landOf(m), 2, m.from, m.to, k => postMessage({ type: 'progress', light: k })); postMessage({ type: 'light', d: r.d }, [r.d.buffer]); }
  else if (m.type === 'build') { top = 0; T = []; L = m.level; seedNoise(L.seed); Q = null; if (L.land) country(m.alone).catch(e => setTimeout(() => { throw e; })); /* so that the page hears of it */ else { F = new Field(L.n, L.vox, L.origin); build(null, null); } }
  else if (m.type === 'edit') {
    const set = new Set(); for (const op of m.ops) { const b = F.edit(op); if (!b) continue; for (let z = Math.floor((b.lo[2] - 2) / CH); z <= Math.floor((b.hi[2] + 1) / CH); z++) for (let y = Math.floor((b.lo[1] - 2) / CH); y <= Math.floor((b.hi[1] + 1) / CH); y++) for (let x = Math.floor((b.lo[0] - 2) / CH); x <= Math.floor((b.hi[0] + 1) / CH); x++) if (x >= 0 && y >= 0 && z >= 0 && x < cn[0] && y < cn[1] && z < cn[2]) set.add(x + ',' + y + ',' + z); }
    for (const k of set) sendChunk(...k.split(',').map(Number)); postMessage({ type: 'edited', id: m.id });
  } else if (m.type === 'protect') F.protect = m.list;
};
