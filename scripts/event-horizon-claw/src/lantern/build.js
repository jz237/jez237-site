// Small mesh-building kit for lantern 8. Everything is in metres.
// Each vertex carries a tangent T (the direction tool marks run in) and a UV measured in metres:
// uv.x along T, uv.y along B = N x T. The shaders rely on that to draw marks at true scale.
const { PI, sin, cos, sqrt, hypot, abs, max, min, ceil, round, atan2 } = Math;
export const TILE = 0.048; // every detail map repeats on this length (or a whole fraction of it)
const norm = (v) => { const l = hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const vec = { norm, cross, add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] };

export const at = (phi, r, y) => [r * sin(phi), y, r * cos(phi)];
// local frames: columns X, Y, Z and origin
export const wallFrame = (phi, r, y) => ({ X: [cos(phi), 0, -sin(phi)], Y: [0, 1, 0], Z: [sin(phi), 0, cos(phi)], O: at(phi, r, y) });
export const studFrame = (phi, r, y) => ({ X: [cos(phi), 0, -sin(phi)], Y: [sin(phi), 0, cos(phi)], Z: [0, -1, 0], O: at(phi, r, y) });
const xd = (f, v) => f ? [0, 1, 2].map((i) => f.X[i] * v[0] + f.Y[i] * v[1] + f.Z[i] * v[2]) : v;
const xp = (f, v) => { if (!f) return v; const q = xd(f, v); return [q[0] + f.O[0], q[1] + f.O[1], q[2] + f.O[2]]; };

export class Builder {
  constructor() { this.P = []; this.N = []; this.T = []; this.U = []; this.M = []; this.I = []; this.f = null; this.bend = null; this.n = 0; }
  vert(p, n, t, u, v, m) {
    if (this.bend) { const e = 2e-5, q = this.bend(p), a = this.bend(vec.add(p, t, e)), b = cross(n, t), c = this.bend(vec.add(p, b, e)); const T = norm(vec.add(a, q, -1)), B = norm(vec.add(c, q, -1)); p = q; t = T; n = norm(cross(T, B)); }
    p = xp(this.f, p); n = xd(this.f, n); t = xd(this.f, t);
    this.P.push(p[0], p[1], p[2]); this.N.push(n[0], n[1], n[2]); this.T.push(t[0], t[1], t[2]); this.U.push(u, v);
    this.M.push(m[0], m[1] || 0, m[2] || 0, m[3] || 0); return this.n++;
  }
  grid(base, rows, cols) { for (let i = 0; i < rows - 1; i++) for (let j = 0; j < cols - 1; j++) { const a = base + i * cols + j; this.I.push(a, a + 1, a + cols + 1, a, a + cols + 1, a + cols); } }

  // Surface of revolution about local Y. prof: output of profile(). disp(p,n) moves the skin along its normal.
  lathe(prof, { seg = 192, mat = [0], disp = null, wrap = null } = {}) {
    const rm = prof.reduce((a, q) => max(a, q.r), 0), k = wrap ?? max(1, round(2 * PI * rm / TILE)), R = k * TILE / (2 * PI), base = this.n;
    const small = 2 * PI * rm < TILE * 0.7 ? rm : R;
    for (const q of prof) for (let j = 0; j <= seg; j++) {
      const f = -PI + 2 * PI * j / seg, s = sin(f), c = cos(f); let p = [q.r * s, q.y, q.r * c], n = [q.nr * s, q.ny, q.nr * c]; const t = [c, 0, -s];
      if (disp) { const e = 1e-4, b = cross(n, t), h = disp(p, n, f), ht = (disp(vec.add(p, t, e), n, f + e / max(q.r, 1e-4)) - h) / e, hb = (disp(vec.add(p, b, e), n, f) - h) / e; p = vec.add(p, n, h); n = norm(vec.add(vec.add(n, t, -ht), b, -hb)); }
      this.vert(p, n, t, f * small, q.s, mat);
    }
    this.grid(base, prof.length, seg + 1);
  }

  // Swept section along a path of points. up(i) optional fixed frame normal.
  sweep(path, sec, { closed = false, up = null, mat = [1], bevel = 0, caps = true } = {}) {
    const n = path.length, tan = [], S = [], U = [], L = [0];
    for (let i = 0; i < n; i++) { const a = path[closed ? (i - 1 + n - 1) % (n - 1) : max(0, i - 1)], b = path[closed ? (i + 1) % (n - 1) : min(n - 1, i + 1)]; tan.push(norm(vec.add(b, a, -1))); if (i) L.push(L[i - 1] + hypot(...vec.add(path[i], path[i - 1], -1))); }
    let u = up ? (typeof up === 'function' ? up(0) : up) : (abs(tan[0][1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]);
    for (let i = 0; i < n; i++) { if (up) u = typeof up === 'function' ? up(i) : up; const t = tan[i], d = vec.dot(u, t); u = norm(vec.add(u, t, -d)); S.push(norm(cross(u, t))); U.push(u); }
    if (closed && !up) { // take out the frame twist so the seam meets
      const a = atan2(vec.dot(U[n - 1], S[0]), vec.dot(U[n - 1], U[0])); for (let i = 0; i < n; i++) { const w = a * i / (n - 1), c = cos(w), s = sin(w), s0 = S[i], u0 = U[i]; S[i] = vec.add(s0.map((q) => q * c), u0, s); U[i] = vec.add(u0.map((q) => q * c), s0, -s); } }
    const ring = (i, inset, along, tilt) => { const c = cos(tilt), s = sin(tilt); for (const q of sec) { const nn = vec.add(S[i].map((v) => v * q.nx), U[i], q.ny), p = vec.add(vec.add(vec.add(path[i], S[i], q.x - q.nx * inset), U[i], q.y - q.ny * inset), tan[i], along); this.vert(p, norm(vec.add(nn.map((v) => v * c), tan[i], s)), tan[i], L[i] + along, -q.s, mat); } };
    const base = this.n; let rows = 0; const bs = bevel ? 4 : 0;
    if (!closed && caps) for (let k = bs; k > 0; k--) { const a = k / bs * PI / 2; ring(0, bevel * (1 - cos(a)), bevel * (1 - sin(a)), -a); rows++; }
    for (let i = 0; i < n; i++) { const al = !closed && bevel ? (i === 0 ? bevel : i === n - 1 ? -bevel : 0) : 0; ring(i, 0, al, 0); rows++; }
    if (!closed && caps) for (let k = 1; k <= bs; k++) { const a = k / bs * PI / 2; ring(n - 1, bevel * (1 - cos(a)), -bevel * (1 - sin(a)), a); rows++; }
    this.grid(base, rows, sec.length);
    if (!closed && caps) for (const e of [0, 1]) { const i = e ? n - 1 : 0, t = tan[i], nn = t.map((v) => v * (e ? 1 : -1)), c = this.vert(path[i], nn, S[i], 0, 0, mat), st = this.n; for (const q of sec) this.vert(vec.add(vec.add(path[i], S[i], q.x - q.nx * bevel), U[i], q.y - q.ny * bevel), nn, S[i], q.x, q.y, mat); for (let j = 0; j < sec.length - 1; j++) e ? this.I.push(c, st + j, st + j + 1) : this.I.push(c, st + j + 1, st + j); }
  }

  // Vertical wall pierced by real holes with rounded lips and thickness. hole = {a: half width, l: half straight length}
  pierced({ r, y0, y1, n, hole, t = 0.0011, lip = 0.00028, per = 48, rings = 6, mat = [0], back = [4], phase = 0, cy = 0 }) {
    const H = y1 - y0, W = 2 * PI * r / n, k = max(1, round(2 * PI * r / TILE)), us = k * TILE / (2 * PI * r), yc = (y0 + y1) / 2 + cy;
    const out = []; const ph = max(4, 2 * round(per * W / (W + H) / 4)), pv = max(4, 2 * round(per * H / (W + H) / 4));
    for (let i = 0; i < ph; i++) out.push([-W / 2 + W * i / ph, y0]); for (let i = 0; i < pv; i++) out.push([W / 2, y0 + H * i / pv]);
    for (let i = 0; i < ph; i++) out.push([W / 2 - W * i / ph, y1]); for (let i = 0; i < pv; i++) out.push([-W / 2, y1 - H * i / pv]); out.push(out[0]);
    const rho = (c, s, g) => { const a = hole.a + g, l = hole.l; return abs(c) > 1e-6 && abs(a * s / c) <= l ? a / abs(c) : l * abs(s) + sqrt(max(0, a * a - l * l * c * c)); };
    const put = (fc, u, y, d, nu, ny, nd) => { const f = fc + u / r, s = sin(f), c = cos(f), q = r - d, n3 = norm([nd * s + nu * c, ny, nd * c - nu * s]); let tt = [c, 0, -s]; tt = norm(vec.add(tt, n3, -vec.dot(tt, n3) + 1e-5)); this.vert([q * s, y, q * c], n3, tt, (fc + u / r) * r * us, y - y0, nd < -0.5 || d > t * 0.6 ? back : mat); };
    for (let h = 0; h < n; h++) {
      const fc = phase + 2 * PI * h / n, base = this.n, m = out.length; let rows = 0;
      const row = (fn) => { for (const o of out) { const dx = o[0], dy = o[1] - yc, l = hypot(dx, dy), c = dx / l, s = dy / l; fn(o, c, s); } rows++; };
      for (let i = 0; i <= rings; i++) row((o, c, s) => { const w = (1 - i / rings) ** 1.6, q = rho(c, s, lip); put(fc, c * q * (1 - w) + o[0] * w, yc + s * q * (1 - w) + (o[1] - yc) * w, 0, 0, 0, 1); });
      for (let i = 1; i <= 4; i++) row((o, c, s) => { const a = i / 4 * PI / 2, q = rho(c, s, lip * (1 - sin(a))); put(fc, c * q, yc + s * q, lip * (1 - cos(a)), -c * sin(a), -s * sin(a), cos(a)); });
      for (let i = 1; i <= 3; i++) row((o, c, s) => { const a = PI / 2 * (1 + i / 3), q = rho(c, s, lip * (1 - sin(a))); put(fc, c * q, yc + s * q, t - lip + lip * -cos(a), -c * sin(a), -s * sin(a), cos(a)); });
      for (let i = 1; i <= 2; i++) row((o, c, s) => { const w = i / 2, q = rho(c, s, lip); put(fc, c * q * (1 - w) + o[0] * w, yc + s * q * (1 - w) + (o[1] - yc) * w, t, 0, 0, -1); });
      this.grid(base, rows, m);
    }
  }
  // An arbitrary triangle soup with normals (used for the solder)
  mesh(P, N, I, mat) { const b = this.n; for (let i = 0; i < P.length; i++) { const n = N[i]; let t = cross([0, 1, 0], n); t = hypot(...t) < 0.05 ? [1, 0, 0] : norm(t); t = norm(vec.add(t, n, -vec.dot(t, n))); const p = P[i]; this.vert(p, n, t, atan2(p[0], p[2]) * 0.0535, p[1] + hypot(p[0], p[2]), mat); } for (const i of I) this.I.push(b + i); }
}

// Profile in the (r, y) plane from corner points [r, y, fillet]. Travel up the outside, inward over the top.
export function profile(pts, { step = 0.0016, da = 0.2, closed = false } = {}) {
  const o = [], put = (r, y, nr, ny) => { const q = o[o.length - 1]; if (q && hypot(q.r - r, q.y - y) < 1e-7 && abs(q.nr - nr) + abs(q.ny - ny) < 1e-3) return; o.push({ r: max(r, 0), y, nr, ny, s: q ? q.s + hypot(q.r - r, q.y - y) : 0 }); };
  const n = pts.length, seg = (a, b) => { const l = hypot(b[0] - a[0], b[1] - a[1]); return { d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], l }; };
  const line = (a, b, d) => { const l = hypot(b[0] - a[0], b[1] - a[1]), k = max(1, ceil(l / step - 1e-6)); for (let i = 0; i <= k; i++) put(a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k, d[1], -d[0]); };
  const corner = (i) => { const p = pts[(i - 1 + n) % n], q = pts[i], r = pts[(i + 1) % n], A = seg(p, q), B = seg(q, r), cr = A.d[0] * B.d[1] - A.d[1] * B.d[0], dt = A.d[0] * B.d[0] + A.d[1] * B.d[1], ang = atan2(cr, dt), f = q[2] ?? 0.0003; let tl = abs(Math.tan(ang / 2)) * f; tl = min(tl, A.l * 0.499, B.l * 0.499); return { q, A, B, ang, tl, R: abs(ang) < 1e-4 ? 0 : tl / abs(Math.tan(ang / 2)) }; };
  const cs = pts.map((_, i) => (closed || (i > 0 && i < n - 1)) ? corner(i) : null);
  const inp = (i) => cs[i] ? [pts[i][0] - cs[i].A.d[0] * cs[i].tl, pts[i][1] - cs[i].A.d[1] * cs[i].tl] : pts[i], outp = (i) => cs[i] ? [pts[i][0] + cs[i].B.d[0] * cs[i].tl, pts[i][1] + cs[i].B.d[1] * cs[i].tl] : pts[i];
  const arc = (i) => { const c = cs[i]; if (!c || !c.R) return; const s = Math.sign(c.ang), a = inp(i), d = c.A.d, ctr = [a[0] - d[1] * c.R * s, a[1] + d[0] * c.R * s], k = max(2, ceil(abs(c.ang) / da - 1e-6), ceil(abs(c.ang) * c.R / step - 1e-6)); for (let j = 0; j <= k; j++) { const w = c.ang * j / k, dx = d[0] * cos(w) - d[1] * sin(w), dy = d[0] * sin(w) + d[1] * cos(w); put(ctr[0] + dy * c.R * s, ctr[1] - dx * c.R * s, dy, -dx); } };
  const N = closed ? n : n - 1; if (closed) arc(0);
  for (let i = 0; i < N; i++) { const j = (i + 1) % n, a = outp(i), b = inp(j); if (hypot(a[0] - b[0], a[1] - b[1]) > 1e-8) line(a, b, seg(pts[i], pts[j]).d); if (j !== 0) arc(j); }
  return o;
}
export const circle = (r, k = 14) => Array.from({ length: k + 1 }, (_, i) => { const a = 2 * PI * i / k; return { x: r * cos(a), y: r * sin(a), nx: cos(a), ny: sin(a), s: r * a }; });
export function rrect(w, h, r, k = 3, sub = 6) { // rounded rectangle section, width along S, height along U
  const o = []; let s = 0; const put = (x, y, nx, ny) => { const q = o[o.length - 1]; if (q) s += hypot(q.x - x, q.y - y); o.push({ x, y, nx, ny, s }); };
  const cx = w / 2 - r, cy = h / 2 - r, C = [[cx, cy, 0], [-cx, cy, 1], [-cx, -cy, 2], [cx, -cy, 3]];
  for (const [x, y, q] of C) { const a0 = q * PI / 2; for (let i = 0; i <= k; i++) { const a = a0 + PI / 2 * i / k; put(x + r * cos(a), y + r * sin(a), cos(a), sin(a)); } const nx = C[(q + 1) % 4], a = a0 + PI / 2, e = [nx[0] + r * cos(a), nx[1] + r * sin(a)], b = [x + r * cos(a), y + r * sin(a)]; for (let i = 1; i < sub; i++) put(b[0] + (e[0] - b[0]) * i / sub, b[1] + (e[1] - b[1]) * i / sub, cos(a), sin(a)); }
  const f = o[0]; put(f.x, f.y, f.nx, f.ny); return o;
}
// Catmull–Rom through points, resampled
export function spline(pts, k = 12, closed = false) {
  const o = [], n = pts.length, g = (i) => closed ? pts[(i + n) % n] : pts[max(0, min(n - 1, i))];
  for (let i = 0; i < (closed ? n : n - 1); i++) for (let j = 0; j < k; j++) { const t = j / k, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); o.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); }
  o.push(closed ? o[0].slice() : pts[n - 1].slice()); return o;
}
// Binary solder mesh: counts, positions, normals, indices
export function readTin(buf) { const [nv, ni] = new Uint32Array(buf, 0, 2), p = new Float32Array(buf, 8, nv * 3), n = new Float32Array(buf, 8 + nv * 12, nv * 3), tri = (a) => Array.from({ length: nv }, (_, i) => [a[3 * i], a[3 * i + 1], a[3 * i + 2]]); return { P: tri(p), N: tri(n), I: new Uint32Array(buf, 8 + nv * 24, ni) }; }
