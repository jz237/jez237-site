// Geometry kit for the town: growing buffers, a yaw frame, planar polygons with metre UVs, boxes, tubes, lofts.
export const L = { slate: 0, tin: 1, clap: 2, brick: 3, rubble: 4, harl: 5, asphalt: 6, setts: 7, concrete: 8, planks: 9, rust: 10, granite: 11, tiles: 12, gravel: 13, grass: 14, plain: 15 };
export function rng(seed) { let a = seed >>> 0; const f = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.r = (a, b) => a + (b - a) * f(); f.i = (a, b) => Math.floor(f.r(a, b + 1)); f.pick = (l) => l[Math.floor(f() * l.length)]; f.is = (p) => f() < p; return f; }
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, S = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), cache = new Map();
export function hex(h) { if (Array.isArray(h)) return h; let c = cache.get(h); if (!c) cache.set(h, (c = [1, 3, 5].map((i) => lin(parseInt(h.slice(i, i + 2), 16) / 255)))); return c; }
export const shade = (h, k) => hex(h).map((v) => v * k);

export class Buf {
  constructor(win = false) { this.win = win; this.nv = 0; this.ni = 0; this.cap = 256; this.icap = 512; this.P = new Float32Array(this.cap * 3); this.N = new Int8Array(this.cap * 4); this.U = new Float32Array(this.cap * 2); this.C = new Uint8Array(this.cap * 4); this.M = new Uint8Array(this.cap * 4); this.I = new Uint32Array(this.icap); if (win) { this.Z = new Float32Array(this.cap * 2); this.W = new Float32Array(this.cap * 4); } this.ox = this.oy = this.oz = 0; this.c = 1; this.s = 0; this.layer = 15; this.col = [0.5, 0.5, 0.5]; this.seed = 0; this.flag = 0; this.top = 1e9; this.room = 0; }
  grow(n, i) { if (this.nv + n > this.cap) { while (this.nv + n > this.cap) this.cap *= 2; for (const [k, m, T] of [['P', 3, Float32Array], ['N', 4, Int8Array], ['U', 2, Float32Array], ['C', 4, Uint8Array], ['M', 4, Uint8Array], ['Z', 2, Float32Array], ['W', 4, Float32Array]]) if (this[k]) { const a = new T(this.cap * m); a.set(this[k]); this[k] = a; } } if (this.ni + i > this.icap) { while (this.ni + i > this.icap) this.icap *= 2; const a = new Uint32Array(this.icap); a.set(this.I); this.I = a; } }
  frame(x, y, z, yaw) { this.ox = x; this.oy = y; this.oz = z; this.c = Math.cos(yaw); this.s = Math.sin(yaw); this.yaw = yaw; return this; }
  // run fn in a child frame
  at(x, y, z, yaw, fn) { const { ox, oy, oz, c, s } = this, y0 = this.yaw || 0; this.frame(ox + x * c + z * s, oy + y, oz - x * s + z * c, y0 + yaw); fn(this); this.ox = ox; this.oy = oy; this.oz = oz; this.c = c; this.s = s; this.yaw = y0; }
  world(x, y, z) { return [this.ox + x * this.c + z * this.s, this.oy + y, this.oz - x * this.s + z * this.c]; }
  ink(layer, col, seed = this.seed, flag = 0) { this.layer = layer; this.col = hex(col); this.seed = seed; this.flag = flag; return this; }
  v(x, y, z, nx, ny, nz, u, w) {
    const i = this.nv++, { c, s } = this; this.P[i * 3] = this.ox + x * c + z * s; this.P[i * 3 + 1] = this.oy + y; this.P[i * 3 + 2] = this.oz - x * s + z * c;
    this.N[i * 4] = (nx * c + nz * s) * 127; this.N[i * 4 + 1] = ny * 127; this.N[i * 4 + 2] = (-nx * s + nz * c) * 127; this.U[i * 2] = u; this.U[i * 2 + 1] = w;
    const k = this.col; this.C[i * 4] = Math.sqrt(clamp(k[0])) * 255 + 0.5; this.C[i * 4 + 1] = Math.sqrt(clamp(k[1])) * 255 + 0.5; this.C[i * 4 + 2] = Math.sqrt(clamp(k[2])) * 255 + 0.5; this.C[i * 4 + 3] = clamp((this.top - y) / 16) * 255;
    this.M[i * 4] = this.layer; this.M[i * 4 + 1] = this.seed * 255; this.M[i * 4 + 2] = this.flag; this.M[i * 4 + 3] = this.room; return i;
  }
  tri(a, b, c) { this.I[this.ni++] = a; this.I[this.ni++] = b; this.I[this.ni++] = c; }
  // convex planar polygon, counter-clockwise from outside: [[x,y,z],...]
  poly(p) {
    const n = p.length; this.grow(n, (n - 2) * 3); const a = p[0]; let nx = 0, ny = 0, nz = 0;
    for (let i = 1; i < n - 1; i++) { const b = p[i], c = p[i + 1], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; nx += uy * vz - uz * vy; ny += uz * vx - ux * vz; nz += ux * vy - uy * vx; }
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; let ex, ez; const h = Math.hypot(nx, nz); if (h > 0.02) { ex = nz / h; ez = -nx / h; } else { ex = 1; ez = 0; }
    const fx = ny * ez, fy = nz * ex - nx * ez, fz = -ny * ex, o = this.nv, g = this.grain; for (const q of p) { const u = q[0] * ex + q[2] * ez, v = q[0] * fx + q[1] * fy + q[2] * fz; if (g) { const a = q[0] * g[0] + q[1] * g[1] + q[2] * g[2], b = ny * (g[2] * q[0] - g[0] * q[2]) + nx * (g[1] * q[2] - g[2] * q[1]) + nz * (g[0] * q[1] - g[1] * q[0]); this.v(q[0], q[1], q[2], nx, ny, nz, b, a); } else this.v(q[0], q[1], q[2], nx, ny, nz, u, v); }
    for (let i = 1; i < n - 1; i++) this.tri(o, o + i, o + i + 1); return this;
  }
  // box by centre x, base y, centre z. faces: string of f(ront +z) b l r t u(nder)
  box(x, y, z, w, h, d, faces = 'fblrt') {
    const a = x - w / 2, b = x + w / 2, e = y + h, f = z + d / 2, g = z - d / 2, og = this.grain; if (this.layer === 9 && !og && h < 1.2) this.grain = w >= d && w >= h ? [1, 0, 0] : d >= h ? [0, 0, 1] : [0, 1, 0];
    for (const k of faces) this.poly(k === 'f' ? [[a, y, f], [b, y, f], [b, e, f], [a, e, f]] : k === 'b' ? [[b, y, g], [a, y, g], [a, e, g], [b, e, g]] : k === 'r' ? [[b, y, f], [b, y, g], [b, e, g], [b, e, f]] : k === 'l' ? [[a, y, g], [a, y, f], [a, e, f], [a, e, g]] : k === 't' ? [[a, e, f], [b, e, f], [b, e, g], [a, e, g]] : [[a, y, g], [b, y, g], [b, y, f], [a, y, f]]); this.grain = og; return this;
  }
  // rectangular bar between two points
  bar(p, q, w, h = w, caps = true) {
    let dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2]; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; let rx = dz, rz = -dx; const rl = Math.hypot(rx, rz); if (rl < 1e-3) { rx = 1; rz = 0; } else { rx /= rl; rz /= rl; }
    const og = this.grain; if (this.layer === 9) this.grain = [dx, dy, dz]; const ux = dy * rz, uy = dz * rx - dx * rz, uz = -dy * rx, W = w / 2, H = h / 2, k = (o, i, j) => [o[0] + rx * W * i + ux * H * j, o[1] + uy * H * j, o[2] + rz * W * i + uz * H * j], sg = uy < 0 ? -1 : 1;
    const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; if (sg < 0) c.reverse();
    for (let i = 0; i < 4; i++) { const [a, b] = c[i], [e, f] = c[(i + 1) % 4]; this.face([k(p, a, b), k(p, e, f), k(q, e, f), k(q, a, b)], [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]); }
    if (caps) { this.face(c.map(([a, b]) => k(p, a, b)), [q[0], q[1], q[2]]); this.face(c.map(([a, b]) => k(q, a, b)), [p[0], p[1], p[2]]); } this.grain = og; return this;
  }
  // polygon wound so it faces away from an inner point
  face(p, inn) { const [a, b, c] = p, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; const d = (uy * vz - uz * vy) * (a[0] - inn[0]) + (uz * vx - ux * vz) * (a[1] - inn[1]) + (ux * vy - uy * vx) * (a[2] - inn[2]); return this.poly(d < 0 ? [...p].reverse() : p); }
  // round tube along a list of points [x,y,z,(r)]
  tube(pts, r, n = 6, caps = true) {
    const m = pts.length; this.grow(m * (n + 1) + 2 * n, (m - 1) * n * 6 + 6 * n); const o = this.nv; let len = 0, px, py, pz;
    for (let i = 0; i < m; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(m - 1, i + 1)], p = pts[i]; let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2]; const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
      if (i === 0) { if (Math.abs(ty) < 0.9) { px = -tz; py = 0; pz = tx; } else { px = 1; py = 0; pz = 0; } } let k = px * tx + py * ty + pz * tz; px -= k * tx; py -= k * ty; pz -= k * tz; k = Math.hypot(px, py, pz) || 1; px /= k; py /= k; pz /= k;
      const qx = ty * pz - tz * py, qy = tz * px - tx * pz, qz = tx * py - ty * px, R = p[3] ?? r; if (i) len += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]);
      for (let j = 0; j <= n; j++) { const an = (j / n) * 6.28318, c = Math.cos(an), s = Math.sin(an), nx = px * c + qx * s, ny = py * c + qy * s, nz = pz * c + qz * s; this.v(p[0] + nx * R, p[1] + ny * R, p[2] + nz * R, nx, ny, nz, (j / n) * 6.283 * r, len); }
    }
    for (let i = 0; i < m - 1; i++) for (let j = 0; j < n; j++) { const a = o + i * (n + 1) + j, b = a + n + 1; this.tri(a, a + 1, b + 1); this.tri(a, b + 1, b); }
    if (caps) for (const [i, f] of [[0, -1], [m - 1, 1]]) { const p = pts[i], q = pts[f < 0 ? 1 : m - 2], nx = p[0] - q[0], ny = p[1] - q[1], nz = p[2] - q[2], l = Math.hypot(nx, ny, nz) || 1, e = this.nv; for (let j = 0; j < n; j++) { const s = o + i * (n + 1) + j; const w = this.nv++; this.P.copyWithin(w * 3, s * 3, s * 3 + 3); this.C.copyWithin(w * 4, s * 4, s * 4 + 4); this.M.copyWithin(w * 4, s * 4, s * 4 + 4); const X = nx / l, Y = ny / l, Z = nz / l; this.N[w * 4] = (X * this.c + Z * this.s) * 127; this.N[w * 4 + 1] = Y * 127; this.N[w * 4 + 2] = (-X * this.s + Z * this.c) * 127; this.U[w * 2] = Math.cos((j / n) * 6.283) * r; this.U[w * 2 + 1] = Math.sin((j / n) * 6.283) * r; } for (let j = 1; j < n - 1; j++) f > 0 ? this.tri(e, e + j, e + j + 1) : this.tri(e, e + j + 1, e + j); }
    return this;
  }
  // skin between rows of points (each row the same length); smooth normals; two = also draw the inside
  loft(rows, two = false, uvk = 1) {
    const m = rows.length, n = rows[0].length, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    for (const side of two ? [1, -1] : [1]) { this.grow(m * n, (m - 1) * (n - 1) * 6); const o = this.nv; let vl = 0;
      for (let i = 0; i < m; i++) { let ul = 0; if (i) { const d = sub(rows[i][n >> 1], rows[i - 1][n >> 1]); vl += Math.hypot(...d); } for (let j = 0; j < n; j++) { const p = rows[i][j], a = sub(rows[i][Math.min(n - 1, j + 1)], rows[i][Math.max(0, j - 1)]), b = sub(rows[Math.min(m - 1, i + 1)][j], rows[Math.max(0, i - 1)][j]); let nx = a[1] * b[2] - a[2] * b[1], ny = a[2] * b[0] - a[0] * b[2], nz = a[0] * b[1] - a[1] * b[0]; const l = (Math.hypot(nx, ny, nz) || 1) * side; if (j) ul += Math.hypot(...sub(p, rows[i][j - 1])); if (this.layer === 9) this.v(p[0], p[1], p[2], nx / l, ny / l, nz / l, ul * uvk, vl * uvk); else this.v(p[0], p[1], p[2], nx / l, ny / l, nz / l, vl * uvk, ul * uvk); } }
      for (let i = 0; i < m - 1; i++) for (let j = 0; j < n - 1; j++) { const a = o + i * n + j, b = a + n; if (side > 0) { this.tri(a, a + 1, b + 1); this.tri(a, b + 1, b); } else { this.tri(a, b + 1, a + 1); this.tri(a, b, b + 1); } } } return this;
  }
  // a window or door pane (win buffers only): centre, yaw of its outward normal in this frame
  pane(x, y, z, yaw, w, h, kind, on, off, seed, level, col) {
    this.grow(4, 6); const o = this.nv, c = Math.cos(yaw), s = Math.sin(yaw); this.col = hex(col); this.top = 1e9; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const lx = (i * w) / 2, ly = (j * h) / 2, k = this.v(x + lx * c, y + ly, z - lx * s, s, 0, c, lx, ly); this.Z[k * 2] = w; this.Z[k * 2 + 1] = h; this.W[k * 4] = on; this.W[k * 4 + 1] = off; this.W[k * 4 + 2] = seed; this.W[k * 4 + 3] = kind; this.C[k * 4 + 3] = clamp(level / 4) * 255; } this.tri(o, o + 1, o + 2); this.tri(o, o + 2, o + 3); return this;
  }
  get tris() { return this.ni / 3; }
  geometry(THREE) {
    const g = new THREE.BufferGeometry(), n = this.nv; g.setAttribute('position', new THREE.BufferAttribute(this.P.slice(0, n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.N.slice(0, n * 4), 4, true)); g.setAttribute('aUv', new THREE.BufferAttribute(this.U.slice(0, n * 2), 2)); g.setAttribute('aCol', new THREE.BufferAttribute(this.C.slice(0, n * 4), 4, true));
    if (this.win) { g.setAttribute('aSize', new THREE.BufferAttribute(this.Z.slice(0, n * 2), 2)); g.setAttribute('aWin', new THREE.BufferAttribute(this.W.slice(0, n * 4), 4)); } else g.setAttribute('aMat', new THREE.BufferAttribute(this.M.slice(0, n * 4), 4));
    g.setIndex(new THREE.BufferAttribute(n < 65536 ? new Uint16Array(this.I.subarray(0, this.ni)) : this.I.slice(0, this.ni), 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
  }
}
