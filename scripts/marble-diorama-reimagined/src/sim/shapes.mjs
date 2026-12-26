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
const ring = (n, r, off = 0) => Array.from({ length: n }, (_, k) => { const a = -((k + off) / n) * TAU; return [Math.cos(a) * r, Math.sin(a) * r]; });

/** shape -> {positions, normals, uvs, faces, indices}, centred on the origin.
 *  box {size:[x,y,z]} | cyl {r,h,seg?} | gear {r,h,teeth?} | ring {r,inner,h} | wedge {size} rises toward +x
 *  ball {r} | cone {r,h} | hammer {r,h,arm} | cross {r,w,h} (a plus-shaped rotor) | bar {len,w,h} */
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
  } else throw new Error('Unknown shape ' + s.type);
  return m.done();
}
