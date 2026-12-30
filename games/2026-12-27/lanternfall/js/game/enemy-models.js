// The Choir's bodies. Every machine-organism is one merged mesh of blown glass, brass, bone china and light filament.
// Each vertex carries two joints (pivot + axis + gain) that the vertex shader bends, so a whole kind draws in one or two calls.
import * as THREE from '../../vendor/three.module.min.js';
import { make as makeB } from './enemy-models-b.js';
import { make as makeC } from './enemy-models-c.js';
import { make as makeD } from './enemy-models-d.js';
import { make as makeE } from './enemy-models-e.js';
import { make as makeF } from './enemy-models-f.js';
import { make as makeG } from './enemy-models-g.js';
import { make as makeH } from './enemy-models-h.js';
import { make as makeI } from './enemy-models-i.js';
import { make as makeJ } from './enemy-models-j.js';
import { make as makeK } from './enemy-models-k.js';
import { make as makeL } from './enemy-models-l.js'; import { make as makeM } from './enemy-models-m.js'; // the machines of the open ground
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, mix = (a, b, t) => a + (b - a) * t, sat = v => Math.min(1, Math.max(0, v)), step3 = (a, b, v) => { v = sat((v - a) / (b - a)); return v * v * (3 - 2 * v); };
// surface kinds (solid mesh)
export const BRASS = 0, CHINA = 1, IRON = 2, WIRE = 3, SILVER = 4, EMBER = 5, PETAL = 6, PIERCED = 7, DRILL = 8, TOOTH = 9, INNER = 10;
// surface kinds (see-through mesh)
export const GLASS = 0, GLOW = 1, FILM = 2;
// joints
export const J = { NONE: 0, OPEN: 1, SPIN: 2, SWING: 3, SWAY: 4, CHARGE: 5, SLIDE: 6, PUSH: 7, STREAM: 8, GAIT: 9 };

// ---- shape makers: all return {p, n, uv, idx} ----
// A sheet swept by f(u,v) -> [x,y,z], normals measured from the sheet itself (outward when u runs anticlockwise and v runs along the axis)
let fine = 1; // below 1 the makers turn out the same body with fewer facets, for machines seen from afar
function surf(nu, nv, f, flat) {
  if (fine < 1 && !flat) { nu = Math.max(Math.min(nu, 4), Math.round(nu * fine)); nv = Math.max(Math.min(nv, 4), Math.round(nv * fine)); }
  const p = [], n = [], uv = [], idx = [], e = 1e-3, a = new THREE.Vector3(), b = new THREE.Vector3();
  const nor = (u, v) => { v = Math.min(1 - e * 2, Math.max(e * 2, v)); const x0 = f(u - e, v), x1 = f(u + e, v), y0 = f(u, v - e), y1 = f(u, v + e); a.set(x1[0] - x0[0], x1[1] - x0[1], x1[2] - x0[2]); b.set(y1[0] - y0[0], y1[1] - y0[1], y1[2] - y0[2]); return a.cross(b).normalize(); };
  if (flat) { for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]], P = q.map(([s, t]) => f(s / nu, t / nv)); for (let k = 0; k < 6; k += 3) { a.set(P[k + 1][0] - P[k][0], P[k + 1][1] - P[k][1], P[k + 1][2] - P[k][2]); b.set(P[k + 2][0] - P[k][0], P[k + 2][1] - P[k][1], P[k + 2][2] - P[k][2]); a.cross(b); if (a.lengthSq() < 1e-12) continue; a.normalize(); for (let m = 0; m < 3; m++) { idx.push(p.length / 3); p.push(...P[k + m]); n.push(a.x, a.y, a.z); uv.push(q[k + m][0] / nu, q[k + m][1] / nv); } } } return { p, n, uv, idx }; }
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv; p.push(...f(u, v)); const q = nor(u, v); n.push(q.x || 0, q.y || 0, q.z || 0); uv.push(u, v); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * (nu + 1) + i; idx.push(k, k + 1, k + nu + 2, k, k + nu + 2, k + nu + 1); }
  return { p, n, uv, idx };
}
const crv = pts => { const n = pts.length - 1; return t => { t = sat(t) * n; const i = Math.min(n - 1, Math.floor(t)), f = t - i, a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(n, i + 2)]; return b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f)); }; };
const lin = pts => { const n = pts.length - 1; return t => { t = sat(t) * n; const i = Math.min(n - 1, Math.floor(t)), f = t - i; return pts[i].map((v, k) => mix(v, pts[i + 1][k], f)); }; };
// Turned on a lathe round Z. profile: [[radius, z], ...] with z rising
const lathe = (prof, seg = 20, nv = 16, o = {}) => { const c = (o.sharp ? lin : crv)(prof); return surf(seg, nv, (u, v) => { const [r, z] = c(v), t = u * TAU, k = Math.max(0, r) * (o.mod ? o.mod(t, v) : 1); return [cos(t) * k, sin(t) * k, z]; }, o.flat); };
const ball = (r, c = [0, 0, 0], seg = 14, nv = 10, o = {}) => { const R = Array.isArray(r) ? r : [r, r, r]; return surf(seg, nv, (u, v) => { const a = u * TAU, b = (v - .5) * Math.PI; return [c[0] + cos(a) * cos(b) * R[0], c[1] + sin(a) * cos(b) * R[1], c[2] + sin(b) * R[2]]; }, o.flat); };
const ringZ = (R, r, z = 0, seg = 32, tube = 8, o = {}) => surf(seg, tube, (u, v) => { const a = u * TAU, b = -v * TAU, q = R + cos(b) * r * (o.wide || 1); return [cos(a) * q, sin(a) * q, z + sin(b) * r * (o.tall || 1)]; }, o.flat);
// A tube along a curve. rad(v) is its thickness; flatten squashes it along one side
function tube(pts, rad, seg = 6, nv = 14, ref = [0, 1, 0], squash = 1) {
  const c = crv(pts), R = typeof rad === 'function' ? rad : () => rad, T = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), Rf = new THREE.Vector3(...ref);
  return surf(seg, nv, (u, v) => { const p = c(v), q0 = c(v - .01), q1 = c(v + .01); T.set(q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]).normalize(); A.crossVectors(Rf, T); if (A.lengthSq() < 1e-4) A.set(1, 0, 0).cross(T); A.normalize(); B.crossVectors(T, A); const t = u * TAU, r = R(v), x = cos(t) * r, y = sin(t) * r * squash; return [p[0] + A.x * x + B.x * y, p[1] + A.y * x + B.y * y, p[2] + A.z * x + B.z * y]; });
}

class Model {
  constructor() { this.solid = this.bin(); this.clear = this.bin(); this.k = 0; }
  bin() { return { p: [], n: [], uv: [], p1: [], x1: [], p2: [], x2: [], mt: [], idx: [] }; }
  // o: {mat, clear, m: Matrix4, j1:[joint,pivot,axis,gain], j2, ph, along:'u'|'v'|number, ao, c: part centre}
  add(g, o = {}) {
    const B = o.clear ? this.clear : this.solid, base = B.p.length / 3, N = g.p.length / 3, m = o.m || new THREE.Matrix4(), nm = new THREE.Matrix3().getNormalMatrix(m), flip = m.determinant() < 0, V = new THREE.Vector3(), ph = o.ph ?? (this.k = (this.k + .618) % 1);
    const P = new Float32Array(N * 3), C = new THREE.Vector3(); for (let i = 0; i < N; i++) { V.fromArray(g.p, i * 3).applyMatrix4(m); V.toArray(P, i * 3); C.add(V); } C.multiplyScalar(1 / N); if (o.c) C.set(...o.c).applyMatrix4(m);
    const joint = j => { if (!j) return [C.x, C.y, C.z, 0, 0, 1, 0, 0]; const p = new THREE.Vector3(...j[1]).applyMatrix4(m), a = new THREE.Vector3(...j[2]).transformDirection(m); return [p.x, p.y, p.z, j[0], a.x, a.y, a.z, j[3] ?? 1]; }, a = joint(o.j1), b = joint(o.j2);
    for (let i = 0; i < N; i++) { B.p.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); V.fromArray(g.n, i * 3).applyMatrix3(nm).normalize(); B.n.push(V.x, V.y, V.z); const u = g.uv[i * 2], v = g.uv[i * 2 + 1]; B.uv.push(u, v); B.p1.push(a[0], a[1], a[2], a[3]); B.x1.push(a[4], a[5], a[6], a[7]); B.p2.push(b[0], b[1], b[2], b[3]); B.x2.push(b[4], b[5], b[6], b[7]); B.mt.push(o.mat || 0, ph, o.along === 'u' ? u : typeof o.along === 'number' ? o.along : v, typeof o.ao === 'function' ? o.ao(u, v) : o.ao ?? 1); }
    for (let i = 0; i < g.idx.length; i += 3) flip ? B.idx.push(base + g.idx[i], base + g.idx[i + 2], base + g.idx[i + 1]) : B.idx.push(base + g.idx[i], base + g.idx[i + 1], base + g.idx[i + 2]); return this;
  }
  // n copies turned round Z (or another axis)
  round(n, make, axis = 'Z', off = 0) { for (let i = 0; i < n; i++) make(new THREE.Matrix4()['makeRotation' + axis](off + i * TAU / n), i); return this; }
  geo(B, cap) {
    if (!B.p.length) return null; const g = new THREE.InstancedBufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n)); f('position', B.p, 3); f('normal', B.n, 3); f('uv', B.uv, 2); f('aP1', B.p1, 4); f('aX1', B.x1, 4); f('aP2', B.p2, 4); f('aX2', B.x2, 4); f('aMt', B.mt, 4); g.userData.parts = ['aP1', 4]; g.setIndex(B.p.length / 3 > 65535 ? B.idx : new THREE.BufferAttribute(new Uint16Array(B.idx), 1)); g.instanceCount = 0; return g;
  }
}
const T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z), RX = a => new THREE.Matrix4().makeRotationX(a), RY = a => new THREE.Matrix4().makeRotationY(a), RZ = a => new THREE.Matrix4().makeRotationZ(a), S = (x, y = x, z = x) => new THREE.Matrix4().makeScale(x, y, z), X = (...m) => m.reduce((a, b) => a.multiply(b), new THREE.Matrix4());

// ---- the eight ---- forward is +Z ----
const make = {
  // A glass seed with a burning kernel, three sycamore vanes and a brass thorn
  mote() {
    const M = new Model();
    M.add(lathe([[0, -.62], [.26, -.52], [.44, -.2], [.46, .1], [.32, .45], [.12, .8], [.02, 1.0]], 16, 14), { clear: 1, mat: GLASS });
    M.add(lathe([[0, -.36], [.13, -.26], [.2, -.02], [.14, .24], [.03, .5], [0, .56]], 10, 9), { mat: EMBER });
    M.add(lathe([[.1, .72], [.09, .8], [.045, 1.0], [.012, 1.55], [0, 1.7]], 8, 8), { mat: BRASS });
    M.add(lathe([[0, -.86], [.07, -.8], [.05, -.7], [.2, -.62], [.31, -.5], [.35, -.4], [.33, -.37]], 14, 9), { mat: CHINA });
    M.add(ringZ(.35, .035, -.38, 20, 6), { mat: BRASS });
    M.round(3, m => {
      // each vane: a rib of brass, a sail of film
      const rib = [[0, .3, -.45], [0, .72, -.72], [0, 1.02, -1.2], [0, 1.08, -1.85], [0, .92, -2.5]], c = crv(rib), hinge = [0, .3, -.45];
      M.add(tube(rib, v => .045 * (1 - v * .85), 5, 12, [1, 0, 0]), { m, mat: BRASS, j1: [J.CHARGE, hinge, [1, 0, 0], -.55], j2: [J.SPIN, [0, 0, 0], [0, 0, 1], 1] });
      M.add(surf(5, 12, (u, v) => { const p = c(v), w = .42 * sin(Math.PI * Math.pow(sat(v), .7)) * (1 - v * .25) + .01; return [p[0] + u * w, p[1] - u * w * .55, p[2] + u * u * .1]; }), { m, clear: 1, mat: FILM, j1: [J.CHARGE, hinge, [1, 0, 0], -.55], j2: [J.SPIN, [0, 0, 0], [0, 0, 1], 1] });
      M.add(ball(.055, [0, .92, -2.52], 6, 5), { m, mat: WIRE, along: 1, j1: [J.CHARGE, hinge, [1, 0, 0], -.55], j2: [J.SPIN, [0, 0, 0], [0, 0, 1], 1] });
    });
    return M;
  },
  // A hanging bell that opens like a lily. The mouth is +Z
  cantor() {
    const M = new Model(), rib = (t, v) => 1 + .035 * Math.pow(Math.abs(cos(t * 4)), 14) * step3(.05, .3, v);
    M.add(lathe([[.16, -2.35], [.42, -2.28], [.95, -2.0], [1.32, -1.45], [1.42, -.8], [1.46, -.2], [1.62, .3], [1.86, .62]], 48, 18, { mod: rib }), { mat: CHINA });
    M.add(lathe([[1.78, .6], [1.5, .25], [1.34, -.2], [1.28, -.9], [1.1, -1.5], [.6, -2.0], [0, -2.1]], 24, 10), { mat: INNER, along: 'v' });
    M.add(ringZ(1.84, .075, .62, 48, 8), { mat: BRASS }); M.add(ringZ(1.47, .05, -.5, 40, 6), { mat: BRASS }); M.add(ringZ(1.0, .055, -1.95, 32, 6), { mat: BRASS });
    // crown: three loops and a spire
    M.add(lathe([[.44, -2.32], [.36, -2.44], [.17, -2.52], [.13, -2.75], [.24, -2.92], [.1, -3.1], [.05, -3.5], [0, -3.95]], 12, 18), { mat: BRASS });
    M.round(3, m => M.add(tube([[.12, 0, -2.5], [.55, 0, -2.6], [.66, 0, -2.95], [.34, 0, -3.2], [.06, 0, -3.1]], v => .055 * (1.15 - .5 * v), 6, 14, [0, 1, 0]), { m, mat: BRASS }));
    M.add(ball(.13, [0, 0, -2.96], 8, 6), { mat: WIRE, along: 1 });
    // eight petals: outside china, gilt lip, a vein of light down each
    const petal = (w, L, curl) => (u, v) => { const s = u * 2 - 1, W = w * Math.pow(sin(Math.PI * (.16 + .84 * sat(v)) * .97), .62) * (1 - .1 * v), a = s * W; return [a, -.30 * a * a / w + .42 * sin(v * Math.PI * .5) * curl - v * v * 1.28, v * L]; };
    M.round(8, (m, i) => {
      const at = X(m, T(0, 1.78, .62)), big = i % 2, f = petal(big ? .88 : .74, big ? 2.75 : 2.2, 1), j = [J.OPEN, [0, 0, 0], [1, 0, 0], big ? -1.75 : -1.28], sway = [J.SWAY, [0, 0, 0], [1, 0, 0], .045];
      M.add(surf(8, 12, f), { m: at, mat: PETAL, j1: j, j2: sway, ph: i / 8 });
      M.add(tube([0, .25, .5, .75, .94].map(v => { const q = f(.5, v); return [q[0], q[1] - .03, q[2]]; }), v => .028 * (1.2 - v), 4, 10, [1, 0, 0]), { m: at, mat: WIRE, j1: j, j2: sway, ph: i / 8 });
    }, 'Z', .2);
    // the singing heart: a pistil and three notes on stalks
    M.add(lathe([[.1, -1.9], [.12, -.9], [.18, -.4], [.42, -.05], [.5, .3], [.34, .66], [0, .82]], 16, 14), { mat: EMBER, j1: [J.SLIDE, [0, 0, 0], [0, 0, 1], .75] });
    M.round(3, m => { M.add(tube([[.12, 0, -.7], [.62, 0, -.2], [.72, 0, .7]], .028, 5, 8, [0, 1, 0]), { m, mat: BRASS, j1: [J.SLIDE, [0, 0, 0], [0, 0, 1], .7] }); M.add(ball(.17, [.72, 0, .78], 10, 8), { m, mat: WIRE, along: 1, j1: [J.SLIDE, [0, 0, 0], [0, 0, 1], .7] }); }, 'Z', .5);
    // glass throat and long hanging hairs
    M.add(lathe([[1.5, .5], [1.2, .9], [1.0, 1.3], [1.15, 1.7], [1.42, 1.95]], 28, 10), { clear: 1, mat: GLASS, j1: [J.SLIDE, [0, 0, 0], [0, 0, 1], .5] });
    M.round(6, (m, i) => { const l = 3.4 + (i % 3) * .9; M.add(tube([[1.3, 0, .5], [1.15, 0, 1.6], [.95, 0, .5 + l * .6], [1.0, 0, .5 + l]], v => .022 * (1.3 - v), 4, 18, [0, 1, 0]), { m, mat: WIRE, j1: [J.STREAM, [1.3, 0, .5], [1, 0, 0], 1], ph: i / 6 }); }, 'Z', .1);
    return M;
  },
  // A flying tuning fork: two tines with a strung filament, crescent wings
  shrike() {
    const M = new Model();
    for (const s of [1, -1]) { // a mirrored wing turns the other way, hence the * s
      const m = S(s, 1, 1), wing = [J.CHARGE, [.35, 0, -.1], [0, 1, 0], .5 * s], flap = [J.SWAY, [.3, 0, 0], [0, 0, 1], .10 * s];
      M.add(tube([[.02, 0, -.35], [.3, 0, -.2], [.52, 0, .25], [.5, 0, 1.1], [.44, 0, 2.3], [.47, 0, 3.9]], v => mix(.19, .055, Math.pow(v, 1.3)), 8, 26, [0, 1, 0], 1.45), { m, mat: IRON });
      M.add(tube([[.5, .19, .5], [.47, .15, 1.5], [.45, .1, 2.6], [.47, .05, 3.7]], .026, 4, 14, [1, 0, 0]), { m, mat: BRASS });
      M.add(lathe([[.075, 0], [.11, .08], [.05, .3], [0, .75]], 8, 7), { m: X(m, T(.47, 0, 3.8)), mat: BRASS });
      // the wing: a scythe of china, thick at the root, with a film trailing edge
      const lead = crv([[.3, 0, .35], [1.0, .10, .62], [1.9, .22, .3], [2.75, .22, -.65], [3.3, .02, -2.0]]), chord = v => .95 * Math.pow(1 - v * .94, .8) * (1 + .25 * sin(v * 3));
      const blade = (u, v) => { const p = lead(v), w = chord(v), a = u * TAU, x = .5 - .5 * cos(a), th = .085 * (1 - v * .7) * sin(a) * (1.1 - x); return [p[0] - x * w * .18, p[1] + th - x * x * .06, p[2] - x * w]; };
      M.add(surf(14, 18, blade), { m, mat: CHINA, along: 'v', j1: wing, j2: flap, ph: 0 });
      M.add(tube([0, .25, .5, .75, 1].map(v => { const p = lead(v); return [p[0], p[1], p[2] + .02]; }), v => .045 * (1.1 - v), 5, 16), { m, mat: BRASS, j1: wing, j2: flap, ph: 0 });
      M.add(surf(6, 16, (u, v) => { const p = lead(v * .97 + .02), w = chord(v), L = w * .9 + u * (.75 + .35 * sin(v * 22)) * (1 - v * .55); return [p[0] - w * .17 - u * .22, p[1] - .06 - u * .08, p[2] - L]; }), { m, clear: 1, mat: FILM, j1: wing, j2: flap, ph: 0 });
      M.add(ball(.07, [3.31, .02, -2.02], 7, 5), { m, mat: WIRE, along: 1, j1: wing, j2: flap, ph: 0 });
      M.add(tube([[.13, 0, -1.6], [.3, .05, -2.6], [.36, .02, -3.8], [.25, 0, -5.2]], v => .032 * (1.1 - v), 4, 18, [0, 1, 0]), { m, mat: WIRE, j1: [J.STREAM, [.13, 0, -1.6], [1, 0, 0], .8], ph: s * .2 + .3 });
    }
    // stem, collar and the lens at the fork's root
    M.add(lathe([[0, -2.35], [.1, -2.3], [.17, -2.1], [.08, -1.9], [.1, -1.5], [.2, -1.0], [.3, -.5], [.26, -.1], [.1, .12]], 14, 20), { mat: IRON }); M.add(ringZ(.27, .05, -.62, 20, 6), { mat: BRASS }); M.add(ringZ(.2, .04, -1.12, 18, 6), { mat: BRASS });
    M.add(lathe([[0, 0], [.1, .32], [.5, .9], [.46, 1.6], [.03, 2.1]], 3, 8), { m: X(T(0, .05, -1.9), RX(-.5), S(.12, .7, .8)), mat: CHINA }); // dorsal fin
    M.add(ball([.2, .17, .24], [0, .02, .16], 12, 9), { mat: EMBER }); M.add(ringZ(.23, .04, .14, 20, 6), { mat: BRASS });
    for (let i = 0; i < 6; i++) { const z = .75 + i * .52, w = .5 - i * .008; M.add(tube([[-w, 0, z], [0, 0, z], [w, 0, z]], .016, 4, 4, [0, 1, 0]), { mat: WIRE, along: 1, ph: i / 6 }); }
    M.add(lathe([[0, -.2], [.3, .0], [.34, .3], [.2, .62], [0, .75]], 14, 9), { m: X(T(0, .02, .02), S(1, .8, 1)), clear: 1, mat: GLASS });
    return M;
  },
  // A censer on three chains of light under a turning canopy. Up is +Y; it swings from y = 4.2
  thurible() {
    const M = new Model(), up = RX(-Math.PI / 2), top = [0, 4.2, 0], sw = [J.SWING, top, [1, 0, 0], 1], spin = [J.SPIN, top, [0, 1, 0], 1];
    M.add(lathe([[0, 3.75], [.16, 3.85], [.34, 4.1], [.3, 4.35], [.13, 4.55], [.2, 4.75], [.07, 4.95], [.03, 5.4], [0, 5.9]], 16, 22), { m: up, mat: BRASS });
    M.add(ringZ(.62, .05, 4.18, 30, 6), { m: up, mat: BRASS }); M.add(ball(.24, [0, 3.72, 0], 12, 8), { mat: EMBER });
    M.round(5, m => { // canopy leaves
      const leaf = (u, v) => { const s = u * 2 - 1, w = .78 * sin(Math.PI * Math.pow(sat(v * .96 + .03), .75)), r = .28 + v * 2.55; return [s * w, 4.42 + .30 * sin(v * 2.6) - v * v * 1.05 - s * s * w * .28, r]; };
      M.add(surf(7, 12, leaf), { m, mat: PETAL, j1: spin }); M.add(tube([.02, .3, .6, .85, 1].map(v => { const q = leaf(.5, v); return [q[0], q[1] + .02, q[2]]; }), v => .045 * (1.1 - v), 5, 12, [1, 0, 0]), { m, mat: BRASS, j1: spin }); M.add(ball(.06, leaf(.5, 1), 6, 5), { m, mat: WIRE, along: 1, j1: spin });
    }, 'Y');
    // chains
    M.round(3, m => { for (let i = 0; i < 9; i++) { const t = i / 8, x = mix(.6, 1.02, t), y = mix(3.98, 1.02, t), k = i % 2; M.add(ringZ(.115, .026, 0, 10, 4, { wide: .9 }), { m: X(m, T(x, y, 0), RZ(-.14), RY(k ? Math.PI / 2 : 0), S(1, 1.75, 1)), mat: k ? BRASS : WIRE, along: 1 - t, j1: sw, ph: .1 }); } }, 'Y');
    // the globe: pierced brass over an ember, with a lid that lifts
    const shell = lathe([[.28, -1.42], [.72, -1.2], [1.22, -.66], [1.4, -.05], [1.3, .42]], 40, 16), lid = lathe([[1.28, .5], [1.12, .82], [.78, 1.08], [.5, 1.2], [.42, 1.36], [.2, 1.5], [.1, 1.72], [0, 2.05]], 32, 18);
    M.add(shell, { m: up, mat: PIERCED, j1: sw }); M.add(lid, { m: up, mat: PIERCED, j1: [J.SLIDE, [0, 0, 0], [0, 0, 1], .42], j2: sw });
    M.add(ringZ(1.33, .085, .43, 40, 8, { tall: .8 }), { m: up, mat: BRASS, j1: sw }); M.add(ringZ(1.27, .05, .54, 36, 6), { m: up, mat: BRASS, j1: [J.SLIDE, [0, 0, 0], [0, 0, 1], .42], j2: sw });
    M.add(lathe([[0, -2.35], [.07, -2.2], [.16, -1.98], [.06, -1.84], [.2, -1.68], [.62, -1.52], [.5, -1.42], [.28, -1.36]], 20, 16), { m: up, mat: BRASS, j1: sw });
    M.add(ball([.92, .92, .8], [0, -.12, 0], 14, 10), { mat: EMBER, j1: sw });
    M.round(3, m => { M.add(ringZ(.17, .045, 0, 14, 6), { m: X(m, T(1.32, .78, 0)), mat: BRASS, j1: sw }); M.add(lathe([[.1, 0], [.17, .12], [.06, .3], [0, .62]], 8, 8), { m: X(m, T(1.36, -.1, 0), RY(Math.PI / 2)), mat: CHINA, j1: sw }); }, 'Y');
    return M;
  },
  // An armoured drill, blind in front, soft and glowing behind
  lithic() {
    const M = new Model(), tw = [J.SPIN, [0, 0, 0], [0, 0, 1], 1], anti = [J.SPIN, [0, 0, 0], [0, 0, 1], -.6];
    const flute = (u, v) => { const r = 1.95 * Math.pow(1 - v, .82) + .015, a = u * TAU, q = (u * 5 + v * 3.6) % 1, k = 1 + .26 * (Math.pow(1 - q, 1.6) - .35) * step3(0, .1, v) * (1 - v * .4); return [cos(a) * r * k, sin(a) * r * k, 1.35 + v * 3.6]; };
    M.add(surf(60, 26, flute), { mat: DRILL, j1: tw }); M.add(lathe([[1.7, .95], [2.05, 1.05], [2.16, 1.25], [2.0, 1.42]], 36, 8), { mat: BRASS });
    M.round(12, m => M.add(lathe([[0, 0], [.18, .05], [.14, .35], [0, .85]], 4, 5, { flat: 1 }), { m: X(m, T(0, 2.12, 1.15), RX(-.75)), mat: IRON, j1: anti }));
    M.add(lathe([[.4, -2.3], [1.0, -2.1], [1.5, -1.2], [1.68, 0], [1.66, 1.0]], 28, 12), { mat: IRON });
    // three rows of shingled armour, each plate hinged at its front edge
    for (let r = 0; r < 3; r++) { const z = .95 - r * 1.05, R = [2.08, 2.12, 1.9][r]; M.round(8, (m, i) => {
      const w = .92 - r * .04, L = 1.55, f = (u, v) => { const s = u * 2 - 1, W = w * (1 - .35 * Math.pow(v, 3)), x = s * W; return [x, R + .24 * v - x * x * .20 + .10 * sin(v * 3.1) - (r === 2 ? v * v * .35 : 0), z - v * L]; }, j = [J.OPEN, [0, R, z], [1, 0, 0], .34 + r * .20];
      M.add(surf(6, 8, f), { m, mat: r === 1 ? CHINA : IRON, j1: j }); M.add(surf(6, 8, (u, v) => { const p = f(1 - u, v); p[1] -= .09; return p; }), { m, mat: IRON, j1: j, ao: .5 });
      M.add(tube([0, .25, .5, .75, 1].map(u => f(u, 1)), .055, 5, 10, [0, 0, 1]), { m, mat: BRASS, j1: j }); M.add(ball([.1, .07, .1], [0, R + .13, z - .35], 6, 4), { m, mat: BRASS, j1: j });
    }, 'Z', r * TAU / 16); }
    // the heart behind: glass blister, coils, six guarding claws
    M.add(ball([1.02, 1.02, .95], [0, 0, -2.55], 18, 12), { mat: EMBER }); M.add(ball([1.36, 1.36, 1.25], [0, 0, -2.6], 24, 14), { clear: 1, mat: GLASS });
    for (let i = 0; i < 3; i++) M.add(ringZ(1.12 - i * .16, .035, -2.35 - i * .42, 28, 5), { mat: WIRE, along: i / 3, j1: anti });
    M.round(6, m => M.add(tube([[0, 1.5, -1.5], [0, 1.85, -2.3], [0, 1.72, -3.2], [0, 1.1, -4.0], [0, .55, -4.35]], v => .15 * (1.12 - v), 6, 16, [1, 0, 0], .6), { m, mat: BRASS, j1: [J.OPEN, [0, 1.5, -1.5], [1, 0, 0], .62], j2: [J.SWAY, [0, 1.5, -1.5], [1, 0, 0], .05] }), 'Z', .3);
    return M;
  },
  // A cut mirror the size of a door. The leaves fold back to let the eye look out
  mirror() {
    const M = new Model(), n = 8, R = 2.35, roll = [J.SPIN, [0, 0, 0], [0, 0, 1], .35];
    M.round(n, (m, i) => {
      const h = Math.PI / n * .985, prof = [[.05, .52], [.62, .5], [1.25, .34], [1.85, .16], [2.3, .02]], j = [J.OPEN, [0, R - .04, .05], [1, 0, 0], -1.95 - (i % 2) * .2], F = (k, s) => { const [r, z] = prof[k], odd = k % 2, a = s * h; return [sin(a) * r, cos(a) * r * (1 + (s === 0 ? .03 : 0)), z + (s === 0 ? (odd ? .05 : -.045) : 0)]; };
      const front = { p: [], n: [], uv: [], idx: [] }, V = new THREE.Vector3(), W = new THREE.Vector3(), tri = (a, b, c) => { V.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); W.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]); V.cross(W).normalize(); if (V.z < 0) { [b, c] = [c, b]; V.negate(); } for (const q of [a, b, c]) { front.idx.push(front.p.length / 3); front.p.push(...q); front.n.push(V.x, V.y, V.z); front.uv.push(.5 + q[0] * .2, Math.hypot(q[0], q[1]) / R); } };
      for (let k = 0; k < 4; k++) for (const s of [-1, 0]) { const a = F(k, s), b = F(k, s + 1), c = F(k + 1, s), d = F(k + 1, s + 1); (k + i) % 2 ? (tri(a, c, d), tri(a, d, b)) : (tri(a, c, b), tri(b, c, d)); }
      M.add(front, { m, mat: SILVER, j1: j }); M.add({ ...front, p: front.p.map((v, q) => q % 3 === 2 ? v - .07 : v) }, { m, mat: IRON, j1: j });
      M.add(tube([F(0, -1), F(1, -1), F(2, -1), F(3, -1), F(4, -1)].map(p => [p[0], p[1], p[2] + .012]), .02, 4, 8, [0, 0, 1]), { m, mat: BRASS, j1: j });
    });
    M.add(ringZ(R + .06, .15, 0, 8, 6, { flat: 1, wide: 1.15, tall: 1.6 }), { m: RZ(Math.PI / 8 + Math.PI / 2), mat: BRASS }); M.add(ringZ(R + .02, .05, .2, 48, 6), { mat: BRASS });
    // compass points turning slowly round the rim
    M.round(16, (m, i) => { const L = i % 4 ? (i % 2 ? .5 : .85) : 1.75; M.add(lathe([[.0, -.1], [i % 2 ? .1 : .15, .05], [.07, L * .45], [0, L]], 4, 6, { flat: 1 }), { m: X(m, T(0, R + .22, 0), RX(-Math.PI / 2)), mat: i % 2 ? BRASS : CHINA, j1: roll }); if (!(i % 4)) M.add(ball(.06, [0, R + .24 + L, 0], 6, 5), { m, mat: WIRE, along: 1, j1: roll }); });
    // behind the glass: the eye, its housing, a cage of ribs and the exposed coil
    M.add(ball(.62, [0, 0, -.35], 18, 12), { mat: EMBER }); M.add(ringZ(.78, .07, -.2, 30, 6), { mat: BRASS }); M.add(ball([.8, .8, .72], [0, 0, -.38], 20, 12), { clear: 1, mat: GLASS });
    M.round(8, m => M.add(tube([[0, R - .05, -.05], [0, 1.95, -.7], [0, 1.1, -1.5], [0, .3, -2.1], [0, .06, -2.9]], v => .075 * (1.15 - v * .8), 5, 16, [1, 0, 0]), { m, mat: BRASS }), 'Z', Math.PI / 8);
    for (let i = 0; i < 5; i++) M.add(ringZ(1.5 - i * .27, .032, -.95 - i * .3, 30, 5), { mat: WIRE, along: i / 5 }); M.add(lathe([[0, -2.1], [.32, -1.75], [.5, -1.3], [.4, -.95], [.2, -.8]], 14, 10), { mat: EMBER }); M.add(lathe([[0, -3.6], [.05, -3.3], [.14, -3.0], [.07, -2.8], [.12, -2.6]], 8, 10), { mat: BRASS });
    return M;
  },
  // A lantern that learned to walk
  weaver() {
    const M = new Model(), up = RX(-Math.PI / 2);
    M.add(lathe([[.62, -.95], [.86, -.5], [.92, 0], [.84, .5], [.6, .82]], 6, 8, { flat: 1 }), { m: up, clear: 1, mat: GLASS });
    M.round(6, m => { M.add(tube([[.62, -.95, 0], [.88, -.5, 0], [.94, 0, 0], [.86, .5, 0], [.62, .84, 0]], .042, 5, 12, [0, 0, 1]), { m, mat: BRASS }); M.add(ball(.075, [.95, 0, 0], 6, 5), { m, mat: BRASS }); }, 'Y');
    M.add(ringZ(.66, .07, .84, 30, 6), { m: up, mat: BRASS }); M.add(ringZ(.66, .07, -.97, 30, 6), { m: up, mat: BRASS });
    // roof: a china onion with a spire; keel: the spinneret
    M.add(lathe([[.72, .84], [1.02, .96], [.86, 1.22], [.42, 1.46], [.2, 1.75], [.26, 1.95], [.1, 2.15], [.03, 2.6], [0, 3.1]], 28, 24, { mod: (t, v) => 1 + .06 * Math.abs(cos(t * 3)) * (1 - v) }), { m: up, mat: CHINA }); M.add(ringZ(1.0, .045, .95, 36, 6), { m: up, mat: BRASS });
    M.add(lathe([[0, -2.1], [.07, -1.9], [.14, -1.62], [.34, -1.35], [.5, -1.1], [.62, -.95]], 18, 12), { m: up, mat: BRASS }); M.round(4, m => M.add(tube([[.2, -1.35, 0], [.42, -1.65, 0], [.3, -2.0, 0], [.1, -2.25, 0]], v => .05 * (1.1 - v), 5, 9, [0, 0, 1]), { m, mat: IRON, j1: [J.OPEN, [.2, -1.35, 0], [0, 0, 1], .5] }), 'Y'); M.add(ball(.11, [0, -2.16, 0], 8, 6), { mat: WIRE, along: 1 });
    M.add(lathe([[0, -.7], [.16, -.5], [.3, -.1], [.2, .3], [.05, .62], [0, .7]], 12, 12), { m: up, mat: EMBER }); M.round(3, m => M.add(tube([[.42, -.75, 0], [.5, -.1, .1], [.36, .7, 0]], .018, 4, 10, [0, 0, 1]), { m, mat: WIRE }), 'Y');
    // eight legs, longer fore and aft, two joints each
    for (let i = 0; i < 8; i++) {
      const side = i < 4 ? 1 : -1, k = i % 4, a = (k - 1.5) * .56 * -side + (side > 0 ? 0 : Math.PI), l = k === 0 || k === 3 ? 1.22 : 1, m = RY(a), hip = [.62, .55, 0], knee = [1.95 * l, 1.95, 0], heel = [3.35 * l, -.35, 0], foot = [3.72 * l, -2.35, 0], ph = ((k % 2) * .5 + (side > 0 ? 0 : .5) + k * .07) % 1, h = [J.GAIT, hip, [0, 1, .35], .24], kn = [J.OPEN, knee, [0, 0, 1], .62];
      M.add(tube([hip, [1.2 * l, 1.42, 0], knee], v => .15 - .05 * v, 6, 10, [0, 0, 1]), { m, mat: BRASS, j2: h, ph }); M.add(ball(.17, knee, 8, 6), { m, mat: CHINA, j2: h, ph });
      M.add(tube([knee, [2.75 * l, 1.05, 0], heel], v => .125 - .05 * v, 6, 10, [0, 0, 1]), { m, mat: IRON, j1: kn, j2: h, ph }); M.add(ball(.11, heel, 7, 5), { m, mat: BRASS, j1: kn, j2: h, ph });
      M.add(tube([heel, [3.62 * l, -1.3, 0], foot], v => .075 * (1.1 - v), 5, 9, [0, 0, 1]), { m, mat: BRASS, j1: kn, j2: h, ph }); M.add(ball(.075, foot, 6, 4), { m, mat: WIRE, along: 1, j1: kn, j2: h, ph });
      M.add(tube([[knee[0], knee[1] + .17, 0], [2.7 * l, 1.24, 0], [heel[0] + .02, heel[1] + .17, 0]], .022, 4, 8, [0, 0, 1]), { m, mat: WIRE, j1: kn, j2: h, ph });
    }
    return M;
  },
  // Nothing at all, inside a ring of teeth
  hush() {
    const M = new Model();
    M.round(30, (m, i) => { const L = 1.75 + .55 * Math.abs(sin(i * 2.4)), r = 2.25; M.add(tube([[0, r, -.3], [0, r + .16, .2], [0, r - .02, .3 + L * .4], [0, r - .62, .3 + L * .85]], v => .115 * Math.pow(1 - v * .985, .75), 6, 12, [1, 0, 0], .7), { m, mat: TOOTH, ph: i / 30, j1: [J.OPEN, [0, r, -.25], [1, 0, 0], -.95], j2: [J.SWAY, [0, r, -.25], [1, 0, 0], .16] }); });
    M.round(18, (m, i) => { const r = 1.35; M.add(tube([[0, r, -.6], [0, r + .1, -.1], [0, r - .2, .5], [0, r - .75, .85]], v => .075 * (1 - v * .97), 5, 9, [1, 0, 0], .7), { m, mat: TOOTH, ph: i / 18, j1: [J.OPEN, [0, r, -.6], [1, 0, 0], -.7], j2: [J.SPIN, [0, 0, 0], [0, 0, 1], -.4] }); });
    M.round(9, (m, i) => M.add(tube([[0, 1.9, -.5], [0, 2.5, -1.6], [0, 2.1, -3.2], [0, 1.5, -5.4]], v => .03 * (1.1 - v), 4, 16, [1, 0, 0]), { m, mat: TOOTH, ph: i / 9, j1: [J.STREAM, [0, 1.9, -.5], [1, 0, 0], 1.3] }), 'Z', .3);
    return M;
  }
};
const cache = {};
// Geometry is built once per kind and kept for the whole session. detail < 1 is the cheap body
export function bodyOf(type, detail = 1) { const id = type + detail; if (cache[id]) return cache[id]; fine = detail; const M = (make[type] || makeB[type] || makeC[type] || makeD[type] || makeE[type] || makeF[type] || makeG[type] || makeH[type] || makeI[type] || makeJ[type] || makeK[type] || makeL[type] || makeM[type])(KIT); fine = 1; return cache[id] = { solid: M.geo(M.solid), clear: M.geo(M.clear) }; }

// Handed to the makers in enemy-models-b.js and -c.js
export const KIT = { THREE, Model, surf, crv, lin, lathe, ball, ringZ, tube, T, RX, RY, RZ, S, X, J, BRASS, CHINA, IRON, WIRE, SILVER, EMBER, PETAL, PIERCED, DRILL, TOOTH, INNER, GLASS, GLOW, FILM, mix, sat, step3, TAU };
