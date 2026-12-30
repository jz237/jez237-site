// Three dust sheets of real linen: a net of points with weight, that hangs, streams and falls over things. Each is held by its gold corner, by the ship or by a draught, or by nothing.
// One mesh for all three. A sheet that has come to rest costs nothing more.
import * as THREE from '../../../vendor/three.module.min.js';
import { inView } from '../../world/props-batch.js';
export const N = 21, WIDE = 10.8, REST = WIDE / (N - 1); const NN = N * N, { sin, min, max, sqrt, abs } = Math, V = new THREE.Vector3();
const PAIRS = (() => { const L = [], at = (i, j) => i + j * N, add = (a, b, r) => L.push(a, b, r); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { if (i) add(at(i - 1, j), at(i, j), REST); if (j) add(at(i, j - 1), at(i, j), REST); if (i && j) { add(at(i - 1, j - 1), at(i, j), REST * Math.SQRT2); add(at(i, j - 1), at(i - 1, j), REST * Math.SQRT2); } if (i > 1) add(at(i - 2, j), at(i, j), -REST * 2); if (j > 1) add(at(i, j - 2), at(i, j), -REST * 2); } return Float32Array.from(L); })(); // a negative length only pushes apart: linen that bends, but not sharply
const SURF = /* glsl */`
vec2 u=vUv*${WIDE.toFixed(1)};vec3 n=s.normal;float nr=smoothstep(60.,12.,vDepth),e=min(min(vUv.x,1.-vUv.x),min(vUv.y,1.-vUv.y))*${WIDE.toFixed(1)};
float f=vnoise(vec3(u*.8,vCol.r*9.)),g=vnoise(vec3(u*vec2(2.1,1.3)+7.,vCol.r*5.)),cr=1.-abs(vnoise(vec3(u*.55,3.+vCol.r*9.))*2.-1.);
s.albedo=vec3(.585,.54,.455)*(.80+.16*f+.10*g);s.albedo*=1.-.16*smoothstep(.93,1.,cr)*nr;
float hem=smoothstep(.40,.36,e),st=smoothstep(.05,.03,abs(e-.38))*step(.45,fract((vUv.x+vUv.y)*70.))*nr;s.albedo*=1.-.12*hem;s.albedo=mix(s.albedo,vec3(.42,.34,.24),st*.7);
float band=smoothstep(.05,.03,abs(e-.85))+smoothstep(.05,.03,abs(e-1.05));s.albedo=mix(s.albedo,vec3(.60,.42,.16),sat(band)*.6);
s.albedo*=1.+.07*sin(u.x*42.)*sin(u.y*42.)*smoothstep(22.,6.,vDepth);s.rough=.92;s.sss=.55;s.normal=normalize(n+(vec3(f,g,cr)-.5)*.22*nr);
s.emissive=s.albedo*(giAt(vPos-n*1.5)*.30+vCol.g);`;
export class Sheets {
  constructor(G) {
    this.G = G; const g = this.geo = new THREE.BufferGeometry(), P = this.P = new Float32Array(NN * 9), M = this.M = new Float32Array(NN * 9), C = this.C = new Float32Array(NN * 9), U = new Float32Array(NN * 6), I = []; this.O = new Float32Array(NN * 9);
    for (let k = 0; k < 3; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = i + j * N + k * NN; U[q * 2] = i / (N - 1); U[q * 2 + 1] = j / (N - 1); C[q * 3] = k * .37 + .1; if (i && j) (i + j) % 2 ? I.push(q - N - 1, q - N, q, q - N - 1, q, q - 1) : I.push(q - N - 1, q - N, q - 1, q - N, q, q - 1); }
    const at = (n, a, w) => { const b = new THREE.BufferAttribute(a, w); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); return b; }; this.pa = at('position', P, 3); this.na = at('normal', M, 3); this.ca = at('color', C, 3); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(I);
    this.mesh = new THREE.Mesh(g, G.gfx.gMaterial({ name: 'site-sheet', side: THREE.DoubleSide, defines: { HAS_COLOR: 1 }, surface: SURF })); this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false; this.size = 1; this.wake = [0, 0, 0];
  }
  static take(G) { const s = spare.pop() || new Sheets(G); G.gfx.gScene.add(s.mesh); s.mesh.visible = true; s.free = false; return s; }
  give() { if (this.free) return; this.free = true; this.G.gfx.gScene.remove(this.mesh); spare.push(this); }
  show(at, r) { return this.mesh.visible = at.distanceTo(this.G.gfx.camera.position) < 130 && inView(at, r); }
  // spread out flat round a place: right and ahead are the ways its sides run
  lay(k, at, right, ahead) { const P = this.P, O = this.O, WD = WIDE * this.size; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = (i + j * N + k * NN) * 3, a = (i / (N - 1) - .5) * WD, b = (j / (N - 1) - .5) * WD; P[q] = O[q] = at.x + right.x * a + ahead.x * b; P[q + 1] = O[q + 1] = at.y + right.y * a + ahead.y * b + .10 * sin(i * 1.7 + j * .9) * sin(j * 1.3 - i * .4); P[q + 2] = O[q + 2] = at.z + right.z * a + ahead.z * b; } this.wake[k] = 1; }
  corner(k, o) { const q = k * NN * 3; return o.set(this.P[q], this.P[q + 1], this.P[q + 2]); }
  middle(k, o) { const q = (((N * N) >> 1) + k * NN) * 3; return o.set(this.P[q], this.P[q + 1], this.P[q + 2]); }
  // One step. hand: where its corner is held (or null), pushOut(p): moves a point out of what it lies on, guide: { at, right, ahead, k } pulls it flat over a place, air: how much it is held by the air, g: weight
  step(k, dt, { hand = null, pushOut = null, guide = null, air = 1.6, g = 9, flap = 0, turns = 6 } = {}) {
    const P = this.P, O = this.O, b = k * NN * 3, e = b + NN * 3, t = this.G.gfx.time, kv = Math.exp(-air * dt), gg = g * dt * dt; let move = 0;
    for (let q = b, n = 0; q < e; q += 3, n++) { let x = (P[q] - O[q]) * kv, y = (P[q + 1] - O[q + 1]) * kv, z = (P[q + 2] - O[q + 2]) * kv; const v = x * x + y * y + z * z; if (v > move) move = v; if (v > 4) { const c = 2 / sqrt(v); x *= c; y *= c; z *= c; } O[q] = P[q]; O[q + 1] = P[q + 1]; O[q + 2] = P[q + 2]; if (flap) { const i = n % N, j = (n / N) | 0, w = flap * dt * dt * (i + j) / N; x += w * sin(t * 7.3 - (i + j) * .55 + k); y += w * 1.3 * sin(t * 6.1 - (i + j) * .48 + 2 + i * .2); z += w * sin(t * 6.7 - (i + j) * .52 + 4); }
      if (guide) { const i = n % N, j = (n / N) | 0, a = (i / (N - 1) - .5) * WIDE * this.size, c = (j / (N - 1) - .5) * WIDE * this.size, w = guide.k * dt * dt; x += (guide.at.x + guide.right.x * a + guide.ahead.x * c - P[q]) * w; y += (guide.at.y - P[q + 1]) * w; z += (guide.at.z + guide.right.z * a + guide.ahead.z * c - P[q + 2]) * w; } P[q] += x; P[q + 1] += y - gg; P[q + 2] += z; }
    for (let r = 0; r < turns; r++) { if (hand) { P[b] = hand.x; P[b + 1] = hand.y; P[b + 2] = hand.z; } for (let i = 0; i < PAIRS.length; i += 3) { const l0 = PAIRS[i + 2] * this.size, l = abs(l0), p = b + PAIRS[i] * 3, q = b + PAIRS[i + 1] * 3, x = P[q] - P[p], y = P[q + 1] - P[p + 1], z = P[q + 2] - P[p + 2], d2 = x * x + y * y + z * z; if (l0 < 0 && d2 > l * l * .30) continue; const d = sqrt(d2) || 1e-4, m = l0 < 0 ? (d - l * .55) / d * .05 : (d - l) / d * .5; P[p] += x * m; P[p + 1] += y * m; P[p + 2] += z * m; P[q] -= x * m; P[q + 1] -= y * m; P[q + 2] -= z * m; } if (pushOut && (r % 2 || r === turns - 1)) for (let q = b; q < e; q += 3) { V.set(P[q], P[q + 1], P[q + 2]); if (pushOut(V)) { /* it drags on what it touches */ O[q] += (V.x - O[q]) * .35; O[q + 1] += (V.y - O[q + 1]) * .35; O[q + 2] += (V.z - O[q + 2]) * .35; P[q] = V.x; P[q + 1] = V.y; P[q + 2] = V.z; } } }
    if (hand) { P[b] = O[b] = hand.x; P[b + 1] = O[b + 1] = hand.y; P[b + 2] = O[b + 2] = hand.z; } this.wake[k] = 1; return sqrt(move) / max(dt, 1e-4);
  }
  // the light on the cloth, and off it goes to the card: only what has moved
  dress() { for (let k = 0; k < 3; k++) { if (!this.wake[k]) continue; this.wake[k] = 0; const P = this.P, M = this.M, b = k * NN; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = (b + i + j * N) * 3, l = (b + max(0, i - 1) + j * N) * 3, r = (b + min(N - 1, i + 1) + j * N) * 3, u = (b + i + max(0, j - 1) * N) * 3, d = (b + i + min(N - 1, j + 1) * N) * 3, ax = P[r] - P[l], ay = P[r + 1] - P[l + 1], az = P[r + 2] - P[l + 2], bx = P[d] - P[u], by = P[d + 1] - P[u + 1], bz = P[d + 2] - P[u + 2], x = by * az - bz * ay, y = bz * ax - bx * az, z = bx * ay - by * ax, m = 1 / (sqrt(x * x + y * y + z * z) || 1); M[q] = x * m; M[q + 1] = y * m; M[q + 2] = z * m; } for (const a of [this.pa, this.na]) { a.addUpdateRange(b * 3, NN * 3); a.needsUpdate = true; } } }
  // called when the picture has been drawn or not: the ranges must not pile up
  flushed() { for (const a of [this.pa, this.na]) if (a.updateRanges.length > 12) a.clearUpdateRanges(), a.needsUpdate = true; }
  glow(k, v) { const C = this.C, b = k * NN * 3; if (abs(C[b + 1] - v) < .004) return; for (let q = b + 1; q < b + NN * 3; q += 3) C[q] = v; this.ca.needsUpdate = true; }
}
const spare = [];
