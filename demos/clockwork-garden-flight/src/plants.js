// Plants as things with weight: leaves the bee cannot pass through, on stems that give, push back and swing when let go.
import { gl, tex } from './gl.js';
import { clamp, len, sub, dot, mul, add } from './math.js';
const FEEL = [[/pachira|potted/, .030, 1.5], [/shrub_01|shrub_04/, .065, 1.7], [/nettle/, .085, 1.5], [/fern|anthurium|calathea/, .080, 1.35], [/./, .075, 2.3]];      // how far the top gives (m), and how fast it swings (Hz)
let seed = 7; const rnd = () => { seed = Math.imul(seed ^ seed >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; return ((seed ^ seed >>> 13) >>> 0) / 4294967296; };
// a plant's leaves as points with a facing, sorted into boxes
function points(J, names) {
  const T = []; let area = 0; for (const n of names) { const e = J.mesh[n], p = J.arr(e.p), ix = J.arr(e.i); for (let i = 0; i < ix.length; i += 3) { const [a, b, c] = [ix[i] * 3, ix[i + 1] * 3, ix[i + 2] * 3], ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz); if (l < 1e-12) continue; area += l / 2; T.push([p[a], p[a + 1], p[a + 2], ux, uy, uz, vx, vy, vz, nx / l, ny / l, nz / l, l / 2]); } }
  const N = Math.round(clamp(area / 3.2e-5, 60, 3600)), step = area / N, P = []; let acc = step * .5; for (const t of T) { acc += t[12]; while (acc >= step) { acc -= step; let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } P.push([t[0] + t[3] * u + t[6] * v, t[1] + t[4] * u + t[7] * v, t[2] + t[5] * u + t[8] * v, t[9], t[10], t[11]]); } }
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const q of P) for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], q[a]); hi[a] = Math.max(hi[a], q[a]); } const c = Math.max(.02, Math.max(...hi.map((x, a) => x - lo[a])) / 22), n = hi.map((x, a) => Math.floor((x - lo[a]) / c) + 1), at = new Uint32Array(n[0] * n[1] * n[2] + 1), key = (q) => Math.floor((q[0] - lo[0]) / c) + n[0] * (Math.floor((q[1] - lo[1]) / c) + n[1] * Math.floor((q[2] - lo[2]) / c));
  for (const q of P) at[key(q) + 1]++; for (let i = 1; i < at.length; i++) at[i] += at[i - 1]; const f = at.slice(), d = new Float32Array(P.length * 6); for (const q of P) d.set(q, f[key(q)]++ * 6); return { d, at, lo, c, n, gap: Math.sqrt(step) };
}
const c0 = (L, p) => L.filter((q) => len(sub(q.C, p)) < q.R);
export class Plants {
  constructor(scene) {
    const J = scene.J; this.s = scene; const K = J.plants.map((k) => points(J, k.lod[1])); this.I = []; this.N = scene.P.length; this.H = Math.ceil(this.N / 256); this.d = new Float32Array(256 * this.H * 4); this.tex = scene.tLean;
    scene.P.forEach((p, i) => { if (p.C[0] < -2.5 || p.C[0] > 3.9 || p.C[1] < -4.4 || p.C[1] > 21.2) return; const M = p.M, s = Math.hypot(M[0], M[4], M[8]), f = FEEL.find((r) => r[0].test(J.plants[p.k].name)), hang = M[11] > .9; this.I.push({ i, C: p.C, R: p.R, K: K[p.k], M, s, i2: 1 / (s * s), hz: p.hz, h0: p.h0, T: [0, 0], V: [0, 0], max: f[1] * clamp(p.hz * s / .5, .35, 1.3) * (hang ? .5 : 1), w: 6.283 * f[2] / Math.sqrt(clamp(p.hz * s / .4, .5, 2)), on: false }); });
    this.near = []; this.at = [1e9, 0, 0]; this.live = new Set(); this.touch = 0; this.pots = []; for (const p of this.I) if (p.M[11] > 2.3 && Math.abs(Math.abs(p.M[3] - .7) - .95) < .06 && !this.pots.some((q) => Math.hypot(q[0] - p.M[3], q[1] - p.M[7]) < .1)) this.pots.push([p.M[3], p.M[7], p.M[11] - .06, .19]);
  }
  gather(p) { if (len(sub(p, this.at)) < .12) return; this.at = p; this.near = this.I.filter((q) => len(sub(q.C, p)) < q.R + .30); }
  // The worst breach of any leaf by a body of radius r going from a to b: [depth, normal, height on the plant]. Which side counts is where it came from.
  breach(q, a, b, r) {
    const { K, M, s, i2 } = q, X = b[0] - M[3], Y = b[1] - M[7], Z = b[2] - M[11]; let lz = (M[2] * X + M[6] * Y + M[10] * Z) * i2; const h = clamp((lz / q.hz - q.h0) / (1 - q.h0)), hh = h * h, x = X - q.T[0] * hh, y = Y - q.T[1] * hh, bx = (M[0] * x + M[4] * y + M[8] * Z) * i2, by = (M[1] * x + M[5] * y + M[9] * Z) * i2, bz = (M[2] * x + M[6] * y + M[10] * Z) * i2, dx = a[0] - b[0], dy = a[1] - b[1], dz = a[2] - b[2], ax = bx + (M[0] * dx + M[4] * dy + M[8] * dz) * i2, ay = by + (M[1] * dx + M[5] * dy + M[9] * dz) * i2, az = bz + (M[2] * dx + M[6] * dy + M[10] * dz) * i2;
    const wide = Math.max(.0075, K.gap * s * .62) / s, rl = r / s, rq = Math.max(wide, rl) + .010 / s, { lo, c, n, at, d } = K, x0 = Math.max(0, Math.floor((bx - rq - lo[0]) / c)), x1 = Math.min(n[0] - 1, Math.floor((bx + rq - lo[0]) / c)), y0 = Math.max(0, Math.floor((by - rq - lo[1]) / c)), y1 = Math.min(n[1] - 1, Math.floor((by + rq - lo[1]) / c)), z0 = Math.max(0, Math.floor((bz - rq - lo[2]) / c)), z1 = Math.min(n[2] - 1, Math.floor((bz + rq - lo[2]) / c)); let best = 0, k = -1, sd = 1;
    for (let zc = z0; zc <= z1; zc++) for (let yc = y0; yc <= y1; yc++) { const row = n[0] * (yc + n[1] * zc); for (let i = at[row + x0] * 6, e = at[row + x1 + 1] * 6; i < e; i += 6) {
      const u = bx - d[i], v = by - d[i + 1], w = bz - d[i + 2], h1 = u * d[i + 3] + v * d[i + 4] + w * d[i + 5], l2 = u * u + v * v + w * w - h1 * h1; if (l2 > wide * wide) continue; const h0 = (ax - d[i]) * d[i + 3] + (ay - d[i + 1]) * d[i + 4] + (az - d[i + 2]) * d[i + 5], sg = h0 < 0 ? -1 : 1, dp = rl - sg * h1; if (dp > best && h1 * sg > -.030 / s) { best = dp; k = i; sd = sg; } } }
    if (k < 0) return null; const u = d[k + 3] * sd / s, v = d[k + 4] * sd / s, w = d[k + 5] * sd / s; return [best * s, [M[0] * u + M[1] * v + M[2] * w, M[4] * u + M[5] * v + M[6] * w, M[8] * u + M[9] * v + M[10] * w], h];
  }
  // square metres of leaf in each cubic metre round a place
  growth(p, r = .055) {
    let a = 0; for (const q of this.near) { if (len(sub(q.C, p)) > q.R + r) continue; const { K, M, i2, s } = q, X = p[0] - M[3], Y = p[1] - M[7], Z = p[2] - M[11], x = (M[0] * X + M[4] * Y + M[8] * Z) * i2, y = (M[1] * X + M[5] * Y + M[9] * Z) * i2, z = (M[2] * X + M[6] * Y + M[10] * Z) * i2, R = r / s, { lo, c, n, at, d } = K; let m = 0;
      const x0 = Math.max(0, Math.floor((x - R - lo[0]) / c)), x1 = Math.min(n[0] - 1, Math.floor((x + R - lo[0]) / c)), y0 = Math.max(0, Math.floor((y - R - lo[1]) / c)), y1 = Math.min(n[1] - 1, Math.floor((y + R - lo[1]) / c)), z0 = Math.max(0, Math.floor((z - R - lo[2]) / c)), z1 = Math.min(n[2] - 1, Math.floor((z + R - lo[2]) / c)); if (x1 < x0) continue;
      for (let k = z0; k <= z1; k++) for (let j = y0; j <= y1; j++) { const w = n[0] * (j + n[1] * k); for (let i = at[w + x0] * 6, e = at[w + x1 + 1] * 6; i < e; i += 6) if ((d[i] - x) ** 2 + (d[i + 1] - y) ** 2 + (d[i + 2] - z) ** 2 < R * R) m++; } a += m * (K.gap * s) ** 2; } return a / (4.18879 * r * r * r); }
  clear(p, r = .012) { this.gather(p); for (const q of this.near) if (len(sub(q.C, p)) < q.R + r && this.breach(q, p, p, r)) return false; return this.pots.every((o) => Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]) > o[3] + r); }
  // Moves the bee from a towards b. Leaves give a little, then hold; vel loses what went into them.
  slide(a, b, vel, dt, r = .018) {
    this.gather(a); const D = sub(b, a), l = len(D), n = Math.min(24, Math.max(1, Math.ceil(l / .006))), st = mul(D, 1 / n); let p = a, hit = 0; const sp = len(vel);
    // caught under a leaf and trying to get out: it slips past
    const free = this.trap > .5 && this.open && dot(D, add(sub(this.open, a), [0, 0, 1], .05)) > 0; if (free) p = b;
    for (let j = free ? n : 0; j < n; j++) {
      let q = add(p, st), left = 0; const c = this.near.filter((o) => len(sub(o.C, q)) < o.R + .06);
      for (let it = 0; it < 4; it++) { left = 0; for (const o of c) { const B = this.breach(o, p, q, r); if (!B) continue; const [dp, N, h] = B; left = Math.max(left, dp); const T = Math.hypot(...o.T), g = .75 * h * Math.max(0, 1 - T / o.max), give = dp * g; o.T[0] -= N[0] * give; o.T[1] -= N[1] * give; const into = Math.min(0, dot(vel, N)); if (into < 0) { const k = (hit ? .02 : .10) * (.3 + h); o.V[0] += N[0] * into * k; o.V[1] += N[1] * into * k; vel[0] -= N[0] * into; vel[1] -= N[1] * into; vel[2] -= N[2] * into; } this.live.add(o); q = add(q, N, dp - give * h * h + .0002); hit = Math.max(hit, clamp(dp / .004)); } if (left < .0012) break; }
      if (left > .0035) { q = p; for (let k = 0; k < 3; k++) vel[k] *= .55; hit = 1; j = n; } p = q;
    }
    for (const o of this.pots) { const d = sub(p, o), m = len(d); if (m < o[3] + r && d[2] < .10) { const N = mul(d, 1 / (m || 1)), into = Math.min(0, dot(vel, N)); p = add(p, N, o[3] + r - m); for (let k = 0; k < 3; k++) vel[k] -= N[k] * into; } }
    // thick growth closes in: harder the deeper, but never against going back out or up
    const th = clamp((this.growth(p) - .5) / 2.4); this.thick = this.thick === undefined ? th : this.thick + (th - this.thick) * (1 - Math.exp(-dt * 14)); const t = this.thick; if (th < .04 && [.09, .18, .27].every((z) => this.growth([p[0], p[1], p[2] + z]) < .8)) this.open = p; else if (!this.open || len(sub(this.open, p)) > 1) this.open = [p[0] + (p[0] < 1.17 ? .2 : -.2), p[1], p[2] + .3];
    if (t > .04) { let o = sub(this.open, p); const m = len(o); o = add(mul(o, 1 / (m || 1)), [0, 0, 1], .9); o = mul(o, 1 / (len(o) || 1)); const v = dot(vel, o), k = Math.exp(-dt * 24 * t), side = Math.exp(-dt * 6 * t); for (let i = 0; i < 3; i++) vel[i] = (vel[i] - o[i] * v) * side + o[i] * (v < 0 ? v * k : v); const back = 4.2 * t * clamp(m / .10) * dt; for (let i = 0; i < 3; i++) vel[i] += o[i] * back; if (sp > .08) { hit = Math.max(hit, t * .5); for (const q of c0(this.near, p)) { q.V[0] -= o[0] * t * dt * 1.6; q.V[1] -= o[1] * t * dt * 1.6; this.live.add(q); } } }
    if (hit) { const k = Math.exp(-dt * 7 * hit); for (let i = 0; i < 3; i++) vel[i] *= k; } this.touch = Math.max(this.touch, hit * clamp(sp / .5, .15, 1)); this.trap = hit > .2 && len(sub(p, a)) < .10 * dt ? (this.trap || 0) + dt : free && hit > .05 ? this.trap : Math.max(0, (this.trap || 0) - dt * 3); return p;
  }
  // a passing breeze from the wings, and the swing back
  update(dt, pos, vel) {
    this.touch *= Math.exp(-dt * 9); const sp = len(vel); if (sp > .15) { this.gather(pos); for (const q of this.near) { const l = len(sub(q.C, pos)), m = q.R + .10; if (l < m) { const k = (1 - l / m) * dt * .55 * Math.min(sp, 2); q.V[0] += vel[0] * k; q.V[1] += vel[1] * k; this.live.add(q); } } }
    const d = this.d; for (const q of this.live) { const o = q.i * 4, h = Math.min(dt, 1 / 30); d[o + 2] = d[o]; d[o + 3] = d[o + 1]; for (const j of [0, 1]) { q.V[j] = clamp(q.V[j] + (-q.w * q.w * q.T[j] - .30 * q.w * q.V[j]) * h, -.9, .9); q.T[j] += q.V[j] * h; } const T = Math.hypot(...q.T); if (T > q.max) for (const j of [0, 1]) { q.T[j] *= q.max / T; q.V[j] *= .5; } d[o] = q.T[0]; d[o + 1] = q.T[1]; if (T < 2e-5 && Math.hypot(...q.V) < 2e-4) { d.fill(0, o, o + 4); q.T = [0, 0]; q.V = [0, 0]; this.live.delete(q); this.dirty = true; } }
    if (this.live.size || this.dirty) { this.dirty = false; gl.bindTexture(gl.TEXTURE_2D, this.tex.t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, this.H, gl.RGBA, gl.FLOAT, d); }
  }
}
