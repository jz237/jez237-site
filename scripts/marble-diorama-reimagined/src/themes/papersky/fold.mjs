// A tiny origami table: collects flat-shaded folded sheets into one geometry with colours, paper coordinates and motion data.
import { THREE } from '../../view/kit.mjs';
const tmp = new THREE.Color(), cache = new Map();
const rgb = (h) => { if (Array.isArray(h)) return h; let c = cache.get(h); if (!c) { tmp.set(h); cache.set(h, (c = [tmp.r, tmp.g, tmp.b])); } return c; };
export const shade = (h, k) => rgb(h).map((v) => Math.min(1, v * k));
export const blend = (a, b, t) => { const p = rgb(a), q = rgb(b); return p.map((v, i) => v + (q[i] - v) * t); };
const S = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], N = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
export class Fold {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.f = []; this.b = []; this.build = null; }
  vert(p, n, c, u, fx = [0, 0, 0, 0]) { this.p.push(...p); this.n.push(...n); this.c.push(...rgb(c)); this.u.push(...u); this.f.push(...fx); if (this.build) this.b.push(...this.build); }
  /** Flat polygon, counter-clockwise from its front. fx: one [a,b,c,d] for all corners or one per corner. col: one or per corner. */
  poly(pts, col, fx = [0, 0, 0, 0]) {
    const n = N(X(S(pts[1], pts[0]), S(pts[2], pts[0]))), ax = Math.abs(n[1]) > 0.6 ? [0, 2] : Math.abs(n[0]) > Math.abs(n[2]) ? [2, 1] : [0, 1], many = Array.isArray(fx[0]), cols = Array.isArray(col) && (Array.isArray(col[0]) || typeof col[0] === 'number' && col[0] > 1);
    for (let k = 1; k < pts.length - 1; k++) for (const i of [0, k, k + 1]) this.vert(pts[i], n, cols ? col[i] : col, [pts[i][ax[0]], pts[i][ax[1]]], many ? fx[i] : fx); return this;
  }
  tri(a, b, c, col, fx) { return this.poly([a, b, c], col, fx); }
  box([x0, y0, z0], [x1, y1, z1], col, sideCol = col) { const q = (a, b, c, d, k = sideCol) => this.poly([a, b, c, d], k); q([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], col); q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]); q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); q([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]); q([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]); q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]); return this; }
  /** Round rod between two points; r1 lets it taper. fx per end. */
  rod(a, b, r, col, { seg = 7, r1 = r, fx0, fx1, cap = false } = {}) {
    const d = N(S(b, a)), h = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], u = N(X(d, h)), v = X(d, u), L = Math.hypot(...S(b, a)), P = (o, R, k) => { const t = (k / seg) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), n = [0, 1, 2].map((i) => u[i] * c + v[i] * s); return [[0, 1, 2].map((i) => o[i] + n[i] * R), n]; };
    for (let k = 0; k < seg; k++) { const [p0, n0] = P(a, r, k), [p1, n1] = P(a, r, k + 1), [q0] = P(b, r1, k), [q1] = P(b, r1, k + 1), w = (Math.PI * 2 * r) / seg; for (const [p, n, uu, vv, f] of [[p0, n0, 0, k, fx0], [p1, n1, 0, k + 1, fx0], [q1, n1, L, k + 1, fx1], [p0, n0, 0, k, fx0], [q1, n1, L, k + 1, fx1], [q0, n0, L, k, fx1]]) this.vert(p, n, col, [uu, vv * w], f); }
    if (cap) for (const [o, R, s] of [[a, r, -1], [b, r1, 1]]) { const ring = Array.from({ length: seg }, (_, k) => P(o, R, s > 0 ? k : seg - k)[0]); this.poly(ring, col, s > 0 ? fx1 : fx0); } return this;
  }
  line(pts, r, col, o = {}) { for (let k = 1; k < pts.length; k++) this.rod(pts[k - 1], pts[k], r, col, { seg: 5, ...o }); return this; }
  /** Folded lathe: flat facets round the y axis. prof: [[r,y],...] from the bottom up, col(k, j) or a colour. pleat pushes every other rib inward. */
  lathe(prof, seg, col, { at = [0, 0, 0], pleat = 0, fx, smooth = false, twist = 0 } = {}) {
    const P = (k, j) => { const [r, y] = prof[j], a = ((k + twist * j) / seg) * Math.PI * 2, q = r * (k % 2 ? 1 - pleat : 1); return [at[0] + Math.cos(a) * q, at[1] + y, at[2] - Math.sin(a) * q]; };
    for (let j = 0; j < prof.length - 1; j++) for (let k = 0; k < seg; k++) { const c = typeof col === 'function' ? col(k, j) : col, a = P(k, j), b = P(k + 1, j), d = P(k + 1, j + 1), e = P(k, j + 1); if (!smooth) { if (prof[j][0] < 1e-4) this.poly([a, d, e], c, fx); else if (prof[j + 1][0] < 1e-4) this.poly([a, b, e], c, fx); else if (pleat) { this.poly([a, b, d], c, fx); this.poly([a, d, e], c, fx); } else this.poly([a, b, d, e], c, fx); } else { const nn = (kk) => { const [r0, y0] = prof[Math.max(0, j - 1)], [r1, y1] = prof[j], [r2, y2] = prof[j + 1], [r3, y3] = prof[Math.min(prof.length - 1, j + 2)], t = (kk / seg) * Math.PI * 2, f = (ra, ya, rb, yb) => { const l = Math.hypot(yb - ya, ra - rb) || 1; return [Math.cos(t) * (yb - ya) / l, (ra - rb) / l, -Math.sin(t) * (yb - ya) / l]; }; return [f(r0, y0, r2, y2), f(r1, y1, r3, y3)]; }, [n0, n1] = nn(k), [m0, m1] = nn(k + 1); for (const [p, n] of [[a, n0], [b, m0], [d, m1], [a, n0], [d, m1], [e, n1]]) this.vert(p, n, c, [k * 0.2, p[1]], fx); } } return this;
  }
  /** Sheet cut from a 2D outline [[x,y],..] (counter-clockwise), standing in the xy plane, thickness t centred on z. */
  cut(outline, t, col, edge = col, { at = [0, 0, 0], flat = false, holes = [], fx, colAt = null } = {}) {
    const V = (o) => o.map(([x, y]) => new THREE.Vector2(x, y)), T = THREE.ShapeUtils.triangulateShape(V(outline), holes.map(V)), all = [outline, ...holes].flat(), M = (x, y, z) => flat ? [at[0] + x, at[1] + z, at[2] - y] : [at[0] + x, at[1] + y, at[2] + z], h = t / 2;
    for (const [a, b, c] of T) { const f = [a, b, c].map((i) => M(all[i][0], all[i][1], h)), g = [c, b, a].map((i) => M(all[i][0], all[i][1], -h)), cc = (ix) => (colAt ? ix.map((i) => colAt(all[i][0], all[i][1])) : col); this.poly(f, cc([a, b, c]), fx); if (t > 0) this.poly(g, cc([c, b, a]), fx); }
    if (t > 0) for (const o of [outline, ...holes]) for (let k = 0; k < o.length; k++) { const a = o[k], b = o[(k + 1) % o.length]; this.poly([M(a[0], a[1], h), M(a[0], a[1], -h), M(b[0], b[1], -h), M(b[0], b[1], h)], edge, fx); } return this;
  }
  /** Add a transformed copy of another fold. */
  add(o, { pos = [0, 0, 0], yaw = 0, pitch = 0, roll = 0, scale = 1, fx = null, tint = null } = {}) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ')), Array.isArray(scale) ? new THREE.Vector3(...scale) : new THREE.Vector3(scale, scale, scale)), nm = new THREE.Matrix3().getNormalMatrix(m), v = new THREE.Vector3(), n = o.p.length / 3;
    for (let i = 0; i < n; i++) { v.fromArray(o.p, i * 3).applyMatrix4(m); const p = v.toArray(); v.fromArray(o.n, i * 3).applyMatrix3(nm).normalize(); const c = o.c.slice(i * 3, i * 3 + 3); this.vert(p, v.toArray(), tint ? tint(c) : c, [o.u[i * 2], o.u[i * 2 + 1]], fx || o.f.slice(i * 4, i * 4 + 4)); } return this;
  }
  get tris() { return this.p.length / 9; }
  geometry(kit) { const g = new THREE.BufferGeometry(), s = (k, a, n) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n)); s('position', this.p, 3); s('normal', this.n, 3); s('color', this.c, 3); s('uv', this.u, 2); s('aFx', this.f, 4); if (this.b.length) { s('aBuild', this.b, 4); } g.computeBoundingSphere(); kit.disposables.push(g); return g; }
}
