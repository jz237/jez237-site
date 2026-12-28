// Tools the chime families are built with: a Shape that also carries motion data, and the turned, bent and scattered parts they share.
import * as THREE from '../../../vendor/three.module.min.js';
import { Shape } from '../props-geo.js';
export { THREE }; export { rng, clamp, lerp, smooth } from '../../core/noise.js';
export const TAU = Math.PI * 2, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
export const at = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), typeof s === 'number' ? V(s, s, s) : V(...s));
export const along = (p, d, s = 1, spin = 0) => new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(UP, spin)), typeof s === 'number' ? V(s, s, s) : V(...s));
const FREE = [0, 0, 0, 0];
// aM = motion: what a family's `move` shader needs to know about the part a vertex belongs to. aM.w is the kind of motion, 0 = stands still, 9 = the skirt of a gate.
export class Body extends Shape {
  constructor() { super(); this.m = []; this.aM = FREE; this.axis = true; }
  v(p, n, u = 0, w = 0, a = this.aA, b = this.aB, c = this.col) { super.v(p, n, u, w, a, b, c); const m = p.m || this.aM; this.m.push(m[0], m[1], m[2], m[3]); }
  // o keeps its own motion unless m is given
  add(o, M, m = null) { super.add(o, M); for (let i = 0, n = o.p.length / 3; i < n; i++) for (let j = 0; j < 4; j++) this.m.push(m ? m[j] : o.m ? o.m[i * 4 + j] : 0); return this; }
  // Everything f draws is moved by M, and by motion m
  put(M, f, m = null) { const o = new Body(); o.col = this.col; f(o); return this.add(o, M, m); }
  // a turned form: prof [[radius, y], ...]; col one colour or f(v)
  turn(prof, sides, col = this.col, o = {}) { return this.lathe(prof, sides, { ...o, ab: typeof col === 'function' ? v => ({ c: col(v) }) : () => ({ c: col }) }); }
  // a bent bar. col one colour or f(along, round)
  bar(pts, r, sides = 6, col = this.col, { seg = 0, ...o } = {}) { this.seg = seg; this.tube(pts, typeof r === 'function' ? r : () => r, sides, { ...o, ab: typeof col === 'function' ? (v, u) => ({ c: col(v, u) }) : () => ({ c: col }) }); this.seg = 0; return this; }
  // a closed profile [[R, y], ...] swept round the y axis; col(i) colours the i-th strip. wave(angle) scales the radius
  rim(prof, n, col, { flat = false, wave, a0 = 0, a1 = TAU, m } = {}) {
    const k = prof.length; for (let i = 0; i < k; i++) { const A = prof[i], B = prof[(i + 1) % k], c = typeof col === 'function' ? col(i) : col; this.grid(n, 1, (u, v) => { const a = -(a0 + u * (a1 - a0)), w = wave ? wave(-a, i + v) : 1, R = (A[0] + (B[0] - A[0]) * v) * w, p = V(Math.cos(a) * R, A[1] + (B[1] - A[1]) * v, Math.sin(a) * R); if (m) p.m = m; return { p, c }; }, { flat }); } return this;
  }
  // a hoop of round bar
  hoop(R, r, n = 48, sides = 6, col = this.col, { y = 0, wob, squash = 1 } = {}) { return this.grid(n, sides, (u, v) => { const a = -u * TAU, b = v * TAU, w = wob ? wob(-a, b) : 1, q = R + Math.cos(b) * r * w; return { p: V(Math.cos(a) * q, y + Math.sin(b) * r * squash * w, Math.sin(a) * q), c: typeof col === 'function' ? col(u, v) : col }; }); }
  ball(c, r, col = this.col, nu = 12, nv = 8, { sq = 1, wob } = {}) { return this.grid(nu, nv, (u, v) => { const a = -u * TAU, b = (v - .5) * Math.PI, w = r * (wob ? wob(a, b) : 1), p = V(Math.cos(a) * Math.cos(b) * w, Math.sin(b) * w * sq, Math.sin(a) * Math.cos(b) * w); return { p: p.add(c), c: typeof col === 'function' ? col(u, v) : col, fall: V(0, v > .5 ? 1 : -1, 0) }; }); }
  box(w, h, d, M, col = this.col, taper = 1) {
    const o = new Body(); o.col = col; const x = w / 2, y = h / 2, z = d / 2, k = taper, P = [[-x, -y, z], [x, -y, z], [x, -y, -z], [-x, -y, -z], [-x * k, y, z * k], [x * k, y, z * k], [x * k, y, -z * k], [-x * k, y, -z * k]].map(q => V(...q)); for (const [a, b, c, e] of [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7], [3, 2, 1, 0]]) o.quad(P[a], P[b], P[c], P[e]); return this.add(o, M, this.aM === FREE ? null : this.aM);
  }
  build() { const g = super.build(); g.setAttribute('aM', new THREE.BufferAttribute(new Float32Array(this.m), 4)); g.computeBoundingSphere(); return g; }
}
export const make = f => { const s = new Body(); f(s); return s; };
// The wall between a gate's frame and the rock, however far off that is: two lumpy sheets the shader stretches to fit. col(u, v) or one colour
export function skirt(s, col, { th = .11, lump = .05, n = 72, nv = 4, seed = 1 } = {}) {
  for (const q of [1, -1]) s.grid(n, nv, (u, v) => { const a = -u * TAU, R = 1 + v * .5, p = V(Math.cos(a) * R, q * (th + lump * (Math.sin(a * 5 + seed + v * 7) * .4 + Math.sin(a * 11 - v * 9 + seed * 3) * .35 + Math.sin(a * 23 + v * 17) * .25) * (v > 0 && u % 1 > 0 ? 1 : .6)), Math.sin(a) * R); p.m = [v, 0, 0, 9]; return { p, c: typeof col === 'function' ? col(u, v) : col }; }, { flip: q < 0 }); return s;
}
// round the clock: f(i, angle, matrix that turns +x to that angle)
export const around = (n, f, a0 = 0) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU; f(i, a, new THREE.Matrix4().makeRotationY(-a)); } };
export const curve = pts => new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .5);
