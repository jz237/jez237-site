// Meshes for moving pieces and props. The same triangles are used for drawing and,
// for anything that is not a plain box, ball or cylinder, for collision.
import { TAU, cross, norm, sub } from './math.mjs';

class Mesh {
  constructor() { this.p = []; this.n = []; this.uv = []; this.i = []; this.f = []; this.l = []; }
  // Planar polygon, counter-clockwise seen from outside. face: 0 top, 1 side, 2 underside
  poly(pts, face = 1, uv = null) {
    const n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]))), b = this.p.length / 3;
    const quad = pts.length === 4, W = quad ? Math.hypot(...sub(pts[1], pts[0])) : 2, D = quad ? Math.hypot(...sub(pts[2], pts[1])) : 2, L = [[0, 0], [W, 0], [W, D], [0, D]];
    pts.forEach((q, k) => {
      this.l.push(...(quad ? L[k] : [1, 1]), W, D);
      this.p.push(...q); this.n.push(...n); this.f.push(face);
      this.uv.push(...(uv ? uv[k] : Math.abs(n[1]) > 0.7 ? [q[0], q[2]] : Math.abs(n[0]) > Math.abs(n[2]) ? [q[2], q[1]] : [q[0], q[1]]));
    });
    for (let k = 1; k < pts.length - 1; k++) this.i.push(b, b + k, b + k + 1);
  }
  done() { return { positions: new Float32Array(this.p), normals: new Float32Array(this.n), uvs: new Float32Array(this.uv), faces: new Float32Array(this.f), locals: new Float32Array(this.l), builds: new Float32Array((this.p.length / 3) * 4).map((_, k) => (k % 4 === 3 ? -9 : 0)), indices: new Uint32Array(this.i) }; }
}
// Upright prism from a CCW-from-above outline [[x,z],...] between y0 and y1.
function prism(m, outline, y0, y1) {
  const top = outline.map(([x, z]) => [x, y1, z]), bot = outline.map(([x, z]) => [x, y0, z]);
  m.poly([...top], 0); m.poly([...bot].reverse(), 2);
  for (let k = 0; k < outline.length; k++) { const j = (k + 1) % outline.length; m.poly([bot[k], bot[j], top[j], top[k]], 1); }
}
// The moving block of tiles. Tops are triangles as on the board; every open edge gets a tiny chamfer and a wall.
function cellBlock(m, s) {
  const C = new Map(s.cells.map((c) => [c[0] + ',' + c[1], c])), at = s.at || [0, 0], lowest = Math.min(...s.cells.flatMap((c) => c.slice(2).filter((h) => h !== null))), low = s.floor !== undefined ? -s.floor : lowest - (s.depth ?? 1), g = 0.035;
  const open = (c, dx, dz, a, b, a2, b2) => { const n = C.get(c[0] + dx + ',' + (c[1] + dz)); return !n || n[a2 + 2] === null || n[b2 + 2] === null || Math.abs(n[a2 + 2] - c[a + 2]) > 1e-6 || Math.abs(n[b2 + 2] - c[b + 2]) > 1e-6; };
  const far = (c, dx, dz, ...e) => { let n = 0, q = c; while (n < 24 && !open(q, dx, dz, ...e)) { q = C.get(q[0] + dx + ',' + (q[1] + dz)); n++; } return n; }, W = [-1, 0, 0, 2, 1, 3], E = [1, 0, 1, 3, 0, 2], N = [0, -1, 0, 1, 2, 3], S = [0, 1, 2, 3, 0, 1];
  for (const c of s.cells) {
    const [x, z, ...h] = c, wo = open(c, ...W), eo = open(c, ...E), no = open(c, ...N), so = open(c, ...S), X = [x + (wo ? g : 0), x + 1 - (eo ? g : 0)], Z = [z + (no ? g : 0), z + 1 - (so ? g : 0)], full = h.every((v) => v !== null);
    const hh = (px, pz) => { const u = px - x, v = pz - z; return u > v ? h[0] + (h[1] - h[0]) * u + (h[3] - h[1]) * v : h[0] + (h[3] - h[2]) * u + (h[2] - h[0]) * v; }, p = full ? [[X[0], Z[0]], [X[1], Z[0]], [X[0], Z[1]], [X[1], Z[1]]].map(([a, b]) => [a, a - x === b - z || Math.abs(h[0] + h[3] - h[1] - h[2]) > 1e-6 ? hh(a, b) : hh(a, b), b]) : [[x, h[0], z], h[1] === null ? null : [x + 1, h[1], z], h[2] === null ? null : [x, h[2], z + 1], [x + 1, h[3], z + 1]];
    const wn = far(c, ...W), en = far(c, ...E), nn = far(c, ...N), sn = far(c, ...S), tri = (...k) => { const b = m.l.length; m.poly(k.map((i) => p[i]), 0, k.map((i) => [at[0] + p[i][0], at[1] + p[i][2]])); k.forEach((i, j) => { m.l[b + j * 4] = wn + p[i][0] - x; m.l[b + j * 4 + 1] = nn + p[i][2] - z; m.l[b + j * 4 + 2] = wn + 1 + en; m.l[b + j * 4 + 3] = nn + 1 + sn; }); };
    if (p[2]) tri(0, 2, 3); if (p[1]) tri(0, 3, 1);
    const edge = (a, b, A, B, along) => { // a, b: ends of the top edge, clockwise from above; A, B: the true corner on the ground plan, then a hair further in: the wall of the board stands in the very same plane and would flicker through it
      { const w = 0.01 / Math.hypot(B[0] - A[0], B[1] - A[1]), ox = (B[1] - A[1]) * w, oz = (A[0] - B[0]) * w; A = [A[0] + ox, A[1] + oz]; B = [B[0] + ox, B[1] + oz]; }
      const n = C, d = g, a1 = [A[0], a[1] - d, A[1]], b1 = [B[0], b[1] - d, B[1]], u = (q) => [along ? at[1] + q[2] : at[0] + q[0], q[1]], Q = (q) => { const k = m.l.length; m.poly(q, 1, q.map(u)); const L = Math.hypot(B[0] - A[0], B[1] - A[1]); q.forEach((v, j) => { m.l[k + j * 4] = Math.hypot(v[0] - A[0], v[2] - A[1]) + 9; m.l[k + j * 4 + 1] = Math.max(0, (Math.hypot(v[0] - A[0], v[2] - A[1]) < L / 2 ? a[1] : b[1]) - v[1]); m.l[k + j * 4 + 2] = 18 + L; m.l[k + j * 4 + 3] = a[1] - low; }); }; Q([b, a, a1, b1]); Q([b1, a1, [A[0], low, A[1]], [B[0], low, B[1]]]); };
    if (p[0] && p[2] && wo) edge(p[0], p[2], [x, z], [x, z + 1], true); if (p[1] && p[3] && eo) edge(p[3], p[1], [x + 1, z + 1], [x + 1, z], true); if (p[0] && p[1] && no) edge(p[1], p[0], [x + 1, z], [x, z], false); if (p[2] && p[3] && so) edge(p[2], p[3], [x, z + 1], [x + 1, z + 1], false);
    if (!full) p[1] ? edge(p[0], p[3], [x, z], [x + 1, z + 1], false) : edge(p[3], p[0], [x + 1, z + 1], [x, z], false);
    m.poly([[x, low, z], ...(p[1] ? [[x + 1, low, z]] : []), [x + 1, low, z + 1], ...(p[2] ? [[x, low, z + 1]] : [])], 2);
  }
}
const ring = (n, r, off = 0) => Array.from({ length: n }, (_, k) => { const a = -((k + off) / n) * TAU; return [Math.cos(a) * r, Math.sin(a) * r]; });

/** shape -> {positions, normals, uvs, faces, indices}, centred on the origin.
 *  box {size:[x,y,z]} | cyl {r,h,seg?} | gear {r,h,teeth?} | ring {r,inner,h} | wedge {size} rises toward +x
 *  ball {r} | cone {r,h} | hammer {r,h,arm} | cross {r,w,h} (a plus-shaped rotor) | bar {len,w,h}
 *  cells {cells:[[x, z, h00, h10, h01, h11], ...], depth, at:[x, z]}: a block of tiles as in builder.cells(), moving as one. Corner heights are
 *    relative to the origin, the block reaches `depth` below its lowest corner (or `floor` below the origin); at = where its origin
 *    stands in the world, so that its grid lines go on from the board around it. Its rim is chamfered, so a joint with the board is smooth.
 *  ridge {w, len, h, n?}: a wave crest lying across x that runs along z; it stands on y = 0 and reaches `skirt` below
 *  hood {w, h, d}: a vacuum cleaner's mouth, stands on y = 0, opens toward +z; its lip bends over
 *  mallet {len, w, h}: lies along -x from its pivot at the origin, head at the far end */
export function shapeMesh(s) {
  const m = new Mesh();
  if (s.type === 'box' || s.type === 'bar') {
    const [x, y, z] = (s.size || [s.len, s.h, s.w]).map((v) => v / 2);
    prism(m, [[-x, z], [x, z], [x, -z], [-x, -z]], -y, y);
  } else if (s.type === 'cyl') prism(m, ring(s.seg || 40, s.r), -s.h / 2, s.h / 2);
  else if (s.type === 'cross') {
    const w = s.w / 2, r = s.r;
    // three convex boxes make a plus
    const box = (x, z) => prism(m, [[-x, z], [x, z], [x, -z], [-x, -z]], -s.h / 2, s.h / 2);
    box(r, w); prism(m, [[-w, r], [w, r], [w, w], [-w, w]], -s.h / 2, s.h / 2); prism(m, [[-w, -w], [w, -w], [w, -r], [-w, -r]], -s.h / 2, s.h / 2);
  } else if (s.type === 'gear') {
    const t = s.teeth || Math.round(s.r * 5), body = s.r * 0.9;
    prism(m, ring(t * 4, body), -s.h / 2, s.h / 2);
    for (let k = 0; k < t; k++) {
      const a = (k / t) * TAU, w = (Math.PI / t) * 0.52, w2 = w * 0.62;
      const P = (ang, r) => [Math.cos(ang) * r, Math.sin(ang) * r];
      prism(m, [P(a + w, body * 0.985), P(a + w2, s.r), P(a - w2, s.r), P(a - w, body * 0.985)], -s.h / 2, s.h / 2);
    }
  } else if (s.type === 'ring') {
    const n = s.seg || 48, y = s.h / 2, A = ring(n, s.r), B = ring(n, s.inner);
    for (let k = 0; k < n; k++) {
      const j = (k + 1) % n, a = A[k], b = A[j], c = B[j], d = B[k], v = (q, h) => [q[0], h, q[1]];
      m.poly([v(a, y), v(b, y), v(c, y), v(d, y)], 0); m.poly([v(d, -y), v(c, -y), v(b, -y), v(a, -y)], 2);
      m.poly([v(a, -y), v(b, -y), v(b, y), v(a, y)], 1); m.poly([v(c, -y), v(d, -y), v(d, y), v(c, y)], 1);
    }
  } else if (s.type === 'wedge') {
    const [x, y, z] = s.size.map((v) => v / 2);
    m.poly([[-x, -y, z], [x, y, z], [x, y, -z], [-x, -y, -z]], 0);
    m.poly([[-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z]], 2);
    m.poly([[x, -y, z], [x, -y, -z], [x, y, -z], [x, y, z]], 1);
    m.poly([[-x, -y, z], [x, -y, z], [x, y, z]], 1); m.poly([[x, -y, -z], [-x, -y, -z], [x, y, -z]], 1);
  } else if (s.type === 'cone') {
    const n = 24, b = ring(n, s.r);
    m.poly([...b].map(([x, z]) => [x, -s.h / 2, z]).reverse(), 2);
    for (let k = 0; k < n; k++) { const j = (k + 1) % n; m.poly([[b[k][0], -s.h / 2, b[k][1]], [b[j][0], -s.h / 2, b[j][1]], [0, s.h / 2, 0]], 1); }
  } else if (s.type === 'ball') {
    const U = 24, V = 16, P = (u, v) => { const a = (u / U) * TAU, b = (v / V) * Math.PI; return [Math.cos(a) * Math.sin(b) * s.r, Math.cos(b) * s.r, -Math.sin(a) * Math.sin(b) * s.r]; };
    for (let v = 0; v < V; v++) for (let u = 0; u < U; u++) { const q = [P(u, v), P(u, v + 1), P(u + 1, v + 1), P(u + 1, v)]; if (v === 0) m.poly([q[0], q[1], q[2]]); else if (v === V - 1) m.poly([q[0], q[1], q[3]]); else m.poly(q); }
    const g = m.done(); for (let k = 0; k < g.normals.length; k++) g.normals[k] = g.positions[k] / s.r; return g;
  } else if (s.type === 'hammer') {
    // head hangs below the origin; the origin is the pivot
    prism(m, ring(28, s.r), -s.arm - s.h / 2, -s.arm + s.h / 2); prism(m, ring(12, 0.16), -s.arm + s.h / 2, 0);
  } else if (s.type === 'cells') cellBlock(m, s);
  else if (s.type === 'ridge') {
    const n = s.n || 24, x = s.w / 2, y0 = -(s.skirt ?? 0.4), a0 = 0.15, P = Array.from({ length: n + 1 }, (_, k) => { const t = (k / n) * 2 - 1, u = 1 - Math.abs(t); return [(t * s.len) / 2, s.h * (u < a0 ? (u * u) / (2 * a0) : u > 1 - a0 ? 1 - a0 - ((1 - u) * (1 - u)) / (2 * a0) : u - a0 / 2) / (1 - a0)]; }); // straight flanks, rounded foot and top
    for (let k = 0; k < n; k++) { const [z0, h0] = P[k], [z1, h1] = P[k + 1]; m.poly([[-x, h0, z0], [-x, h1, z1], [x, h1, z1], [x, h0, z0]], 0); m.poly([[x, y0, z0], [x, h0, z0], [x, h1, z1], [x, y0, z1]], 1); m.poly([[-x, y0, z1], [-x, h1, z1], [-x, h0, z0], [-x, y0, z0]], 1); }
    const [a, b] = [P[0][0], P[n][0]]; m.poly([[-x, y0, a], [-x, 0, a], [x, 0, a], [x, y0, a]], 1); m.poly([[x, y0, b], [x, 0, b], [-x, 0, b], [-x, y0, b]], 1); m.poly([[-x, y0, a], [x, y0, a], [x, y0, b], [-x, y0, b]], 2);
  } else if (s.type === 'mallet') {
    const box = (x0, x1, z, y0, y1, c) => prism(m, [[x0 + c, z], [x1 - c, z], [x1, z - c], [x1, -z + c], [x1 - c, -z], [x0 + c, -z], [x0, -z + c], [x0, z - c]], y0, y1), H = s.h; // like the old game's: a stem and a chamfered head, lying flat with the pivot at the origin
    box(-s.len * 0.62, 0.1, s.w * 0.17, H * 0.15, H * 0.7, 0.03); box(-s.len, -s.len * 0.55, s.w / 2, 0, H, 0.09);
  } else if (s.type === 'hood') { // a bent slab: thick back, two cheeks, a lip over the opening
    const bx = (a, b, c, d, e, f) => prism(m, [[a, d], [b, d], [b, c], [a, c]], e, f), w = s.w / 2, d = s.d, t = 0.16; bx(-w, w, -d, -d + t * 1.6, 0, s.h); bx(-w, -w + t, -d + t * 1.6, 0, 0, s.h); bx(w - t, w, -d + t * 1.6, 0, 0, s.h); bx(-w + t, w - t, -d + t * 1.6, 0, s.h - t, s.h);
  } else throw new Error('Unknown shape ' + s.type);
  return m.done();
}
