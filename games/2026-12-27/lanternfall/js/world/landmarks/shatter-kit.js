// What the landmarks of the Glass Sea are built with: a small modeller, a way to find the quiet side of a room, and the shader pieces they share.
import * as THREE from '../../../vendor/three.module.min.js';
export { THREE };
export const TAU = Math.PI * 2, V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); }, col = a => new THREE.Color(...a);
const A = V3(), B = V3(), C = V3(), N = V3(), T = V3(), U = V3(), W = V3();
// One mesh out of many pieces. Every vertex carries three numbers of its own (vCol in the shader), usually [how far along, what it is made of, how much light it holds]
export class Mold {
  constructor() { this.p = []; this.n = []; this.c = []; this.t = []; this.i = []; }
  // a sheet: f(u, v, out) sets the place, c(u, v) the three numbers. wrap: its two sides meet. The normals come from the shape itself
  grid(nu, nv, f, c = () => [0, 0, 0], { wrap = false, flip = false } = {}) {
    const o = this.p.length / 3, P = [], at = (i, j) => P[(wrap ? (i + nu) % nu : clamp(i, 0, nu)) * (nv + 1) + clamp(j, 0, nv)];
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const q = V3(); f(i / nu, j / nv, q); P.push(q); }
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const q = P[i * (nv + 1) + j]; A.subVectors(at(i + 1, j), at(i - 1, j)); B.subVectors(at(i, j + 1), at(i, j - 1)); N.crossVectors(A, B); if (N.lengthSq() < 1e-12) N.set(0, 1, 0); N.normalize(); if (flip) N.negate(); this.p.push(q.x, q.y, q.z); this.n.push(N.x, N.y, N.z); this.t.push(i / nu, j / nv); this.c.push(...c(i / nu, j / nv)); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = o + i * (nv + 1) + j, b = a + nv + 1; if (flip) this.i.push(a, a + 1, b, b, a + 1, b + 1); else this.i.push(a, b, a + 1, b, b + 1, a + 1); } return this;
  }
  // a pipe along points. r(t, a) is its radius t of the way along and a round it, c(t) the three numbers
  tube(pts, r, sides = 7, c = () => [0, 0, 0], { squash = 1 } = {}) {
    const n = pts.length, L = [0]; for (let i = 1; i < n; i++) L.push(L[i - 1] + pts[i].distanceTo(pts[i - 1])); const F = []; U.set(0, 1, 0); T.subVectors(pts[1], pts[0]).normalize(); if (Math.abs(T.y) > .9) U.set(1, 0, 0);
    for (let i = 0; i < n; i++) { T.subVectors(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize(); U.addScaledVector(T, -U.dot(T)).normalize(); W.crossVectors(T, U); F.push([U.clone(), W.clone()]); }
    return this.grid(sides, n - 1, (u, v, out) => { const i = Math.round(v * (n - 1)), a = u * TAU, t = L[i] / L[n - 1], R = r(t, a); out.copy(pts[i]).addScaledVector(F[i][0], Math.cos(a) * R).addScaledVector(F[i][1], Math.sin(a) * R * squash); }, (u, v) => c(L[Math.round(v * (n - 1))] / L[n - 1], u), { wrap: true });
  }
  // a ready-made geometry, moved into place
  add(g, m, c = [0, 0, 0]) { const o = this.p.length / 3, p = g.attributes.position, n = g.attributes.normal, t = g.attributes.uv, M = m || new THREE.Matrix4(), Q = new THREE.Matrix3().getNormalMatrix(M); for (let i = 0; i < p.count; i++) { A.fromBufferAttribute(p, i).applyMatrix4(M); N.fromBufferAttribute(n, i).applyMatrix3(Q).normalize(); this.p.push(A.x, A.y, A.z); this.n.push(N.x, N.y, N.z); this.t.push(t ? t.getX(i) : 0, t ? t.getY(i) : 0); this.c.push(...(typeof c === 'function' ? c(A) : c)); } if (g.index) for (const k of g.index.array) this.i.push(o + k); else for (let i = 0; i < p.count; i++) this.i.push(o + i); g.dispose(); return this; }
  build() { const g = new THREE.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); f('position', this.p, 3); f('normal', this.n, 3); f('uv', this.t, 2); f('color', this.c, 3); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
}
const E3 = new THREE.Euler(), Q4 = new THREE.Quaternion(), S3 = V3(), P3 = V3();
export const place = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(P3.set(x, y, z), Q4.setFromEuler(E3.set(rx, ry, rz)), S3.set(sx, sy, sz));
// The direction (radians, round y) in which the ground between R0 and R1 is farthest from every flight line
export function quiet(K, R0, R1, ys = [0]) { let best = -1, at = 0; for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; let m = 1e9; for (const R of [R0, (R0 + R1) / 2, R1]) for (const y of ys) m = Math.min(m, K.lane(Math.cos(a) * R, y, Math.sin(a) * R)); if (m > best) { best = m; at = a; } } quiet.gap = best; return at; }
// A corner of the room with axes of its own: a is where its +x looks (radians round y). g for solid things, f for light and glass, to() turns its places into the landmark's
export function corner(K, x, y, z, a) { const c = Math.cos(a), s = Math.sin(a), F = { g: new THREE.Group(), f: new THREE.Group(), to: (u, v, w) => [x + u * c - w * s, y + v, z + u * s + w * c], put(m, fx) { (fx ? F.f : F.g).add(m); return m; } }; for (const g of [F.g, F.f]) { g.position.set(x, y, z); g.rotation.y = -a; } K.add(F.g); K.add(F.f, { fx: true }); return F; }
// Smooth line through points
export const spline = (pts, n) => new THREE.CatmullRomCurve3(pts, false, 'centripetal').getPoints(n);
// env: what a polished surface sees of the room. grit: small unevenness. spectrum: 0 red .. 1 violet
export const HEAD = /* glsl */`
vec3 env(vec3 p,vec3 n,vec3 V){vec3 r=reflect(-V,n);return giAt(p+r*6.)*.7+giAt(p+r*17.)*.6;}
vec3 grit(vec3 p){return vec3(vnoise(p),vnoise(p+19.),vnoise(p+41.))-.5;}
vec3 spectrum(float t){float x=1.-t;vec3 c=sat3(vec3(1.5-abs(4.*x-3.),1.5-abs(4.*x-2.05),1.5-abs(4.*x-.9)));c.r+=.30*smoothstep(.80,1.,t);return c*c;}`;
