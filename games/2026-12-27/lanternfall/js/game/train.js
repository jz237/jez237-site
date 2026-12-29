// The train of the Night Line: an engine of black iron whose wheels and rods really turn, a tender, and carriages with glass roofs over lit tables. One model for all three who drive it:
// the 11:40 (twists/rails.js), the toy round the shunted chime (sites/shunt.js, small) and the Last Engine (warden-engine.js, with iron wagons instead of the carriages).
// createTrain(G, {scale, line, cars, consist}): line is anything with at(s, o), dir(s, o), wrap(s), length and, if it lies on its side, up(s, o). s is where the front stands.
// The caller owns s and speed and calls update(dt) once a frame. +Z is forward, the top of the rails is y = 0. Three draws: iron, glass with light, steam.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, rng } from '../core/noise.js';
import { at, box, lathe, sheet, rod, torus } from './warden-kit.js';
import { inView } from '../world/props-batch.js';
const TAU = Math.PI * 2, v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), A = v3(), B = v3(), D = v3(), N = v3(), S = v3(), R = v3(), W = v3(), Q = new THREE.Quaternion();
// What the skin is made of
const IRON = 0, STEEL = 1, RED = 2, CREAM = 3, CLOTH = 4, SHADE = 5, PLUSH = 6, WOOD = 7, EYE = 8, FIRE = 9, COAL = 10, LINK = 11, TAIL = 12;
// How a piece moves: it stays, it is a wheel, a rod between the wheels, the long rod to the piston, the piston itself
const STILL = 0, WHEEL = 1, ROD = 2, LONG = 3, PISTON = 4, CRANK = .45, REACH = 4.1;
export const LEN = { engine: 14.4, tender: 6.4, coach: 10.6, wagon: 7.6 }, GAP = 1.15, BOGIE = { engine: 4.7, tender: 1.9, coach: 3.7, wagon: 2.4 };
// ---------------------------------------------------------------- building
class Works {
  constructor() { this.list = []; this.car = 0; this.spans = []; }
  add(g, k = 0, q = 0, m = null, mo = STILL, a = 0, b = 0) { if (m) g.applyMatrix4(m); this.list.push({ g, k, q, c: this.car, mo, a, b }); return this; }
  both(f) { f(1); f(-1); return this; }
  build() {
    let nv = 0, ni = 0; for (const { g } of this.list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const P = new Float32Array(nv * 3), Nn = new Float32Array(nv * 3), U = new Float32Array(nv * 2), K = new Float32Array(nv * 2), M = new Float32Array(nv * 4), I = new Uint32Array(ni), spans = []; let v = 0, i = 0;
    for (const { g, k, q, c, mo, a, b } of this.list) {
      const p = g.attributes.position.array, n = g.attributes.normal.array, u = g.attributes.uv?.array, N0 = p.length / 3, ix = g.index?.array, m = ix ? ix.length : N0; P.set(p, v * 3); Nn.set(n, v * 3); if (u) U.set(u, v * 2); for (let j = 0; j < N0; j++) { K.set([k, q], (v + j) * 2); M.set([c, mo, a, b], (v + j) * 4); }
      const span = spans[c] ||= { from: i, to: i }; for (let j = 0; j < m; j += 3) { const x = ix ? ix[j] : j, y = ix ? ix[j + 1] : j + 1, z = ix ? ix[j + 2] : j + 2; A.fromArray(p, x * 3); B.fromArray(p, y * 3).sub(A); D.fromArray(p, z * 3).sub(A); B.cross(D); const f = B.x * (n[x * 3] + n[y * 3] + n[z * 3]) + B.y * (n[x * 3 + 1] + n[y * 3 + 1] + n[z * 3 + 1]) + B.z * (n[x * 3 + 2] + n[y * 3 + 2] + n[z * 3 + 2]) >= 0; I[i++] = v + x; I[i++] = v + (f ? y : z); I[i++] = v + (f ? z : y); } span.to = i; v += N0;
    }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); o.setAttribute('uv', new THREE.BufferAttribute(U, 2)); o.setAttribute('aK', new THREE.BufferAttribute(K, 2)); o.setAttribute('aM', new THREE.BufferAttribute(M, 4)); o.setIndex(new THREE.BufferAttribute(I, 1)); o.userData.spans = spans; this.list.length = 0; return o;
  }
}
const barrel = (r, l, seg = 20, r1 = r) => new THREE.CylinderGeometry(r1, r, l, seg, 1).rotateX(Math.PI / 2), disc = (pts, seg) => lathe(pts, seg).rotateZ(-Math.PI / 2), band = (r, w, t, seg = 20) => new THREE.CylinderGeometry(r + t, r + t, w, seg, 1, true).rotateX(Math.PI / 2);
// a wheel on its rail: rim with a flange inside, hub, spokes, and on the big ones the weight against the rod
function wheel(w, x, z, r, spokes, fine) {
  const s = Math.sign(x), seg = r > .7 ? fine ? 24 : 14 : fine ? 12 : 8, put = (g, k, q = 0) => w.add(g, k, q, at(x, r, z, 0, s > 0 ? 0 : Math.PI, 0), WHEEL, r, z);
  if (r < .7) { put(disc([[r * .82, .05], [r * .82, .13], [r, .13], [r, -.10], [r * 1.09, -.14]], seg), STEEL, .4); put(disc([[0, .22], [r * .22, .20], [r * .30, .06], [r * .84, .05]], seg), RED); return; }
  put(disc([[r * .80, -.12], [r * .80, .13], [r, .13], [r, -.10], [r * 1.08, -.12], [r * 1.08, -.17], [r * .80, -.17]], seg), STEEL, .4); put(disc([[0, .22], [r * .16, .20], [r * .20, .02], [r * .2, -.12]], 10), STEEL, .2);
  for (let i = 0; i < spokes; i++) { const a = i / spokes * TAU; put(box(.10, r * .66, .12).translate(0, r * .50, 0).rotateX(a), RED); } put(sheet((u, v) => { const a = -.75 + 1.5 * u, q = r * (.55 + .27 * v); return [.10, -Math.cos(a) * q, Math.sin(a) * q]; }, 6, 1, 1), IRON, .3); put(barrel(.11, .40, 8).rotateY(Math.PI / 2).translate(.18, CRANK, 0), STEEL, 1);
}
const GLYPH = { 1: [[.5, .5, 1]], 4: [[0, .75, .5], [.5, .5, 1], [.25, .5, 0]], 0: [[0, .5, 1], [.5, .5, 1], [.25, 1, 0], [.25, 0, 0]] };
function clock(w, x, y, z, h, turn, k) { let u = -1.28 * h; const m = at(x, y, z, 0, turn, 0); for (const c of '11:40') { if (c === ':') { for (const q of [.28, .72]) w.add(box(.13 * h, .13 * h, .04).translate(u + .12 * h, (q - .5) * h, 0), k, .5, m); u += .34 * h; continue; } for (const [a, b, l] of GLYPH[c]) w.add((l ? box(.13 * h, l * h + .13 * h, .04) : box(.5 * h + .13 * h, .13 * h, .04)).translate(u + a * h, (b - .5) * h, 0), k, .5, m); u += c === '1' ? .56 * h : .78 * h; } }
function engine(w, o) {
  const f = o.fine, DR = [2.35, 0, -2.35], sg = f ? 26 : 14;
  // the frames, the running boards with a red line, the beam in front
  w.add(box(1.9, .42, 12.6), IRON, .2, at(0, 1.05, -.2)); w.both(s => { w.add(box(.86, .10, 10.4), IRON, .5, at(s * 1.72, 2.16, .9)).add(box(.05, .16, 10.4), RED, 0, at(s * 2.16, 2.14, .9)).add(box(.07, .06, 10.2), STEEL, .3, at(s * 2.10, 2.86, .9)); for (let i = 0; i < 6; i++) w.add(box(.05, .68, .05), STEEL, .3, at(s * 2.10, 2.54, -3.9 + i * 1.95)); });
  w.add(box(4.3, .62, .34), RED, 0, at(0, 1.30, 6.45)); w.both(s => w.add(barrel(.13, .6, 10), IRON, 0, at(s * 1.45, 1.32, 6.8)).add(disc([[0, .05], [.36, .03], [.38, -.05], [0, -.05]], 14).rotateY(-Math.PI / 2), STEEL, .6, at(s * 1.45, 1.32, 7.14)));
  // a comb of iron in front of the wheels, bent like the jaw of something that sieves the dark
  for (let i = 0; i < 11; i++) { const x = (i - 5) * .36, q = 1 - Math.abs(x) / 3.2; w.add(sheet((u, v) => { const a = u * TAU, t = v, c = [x * (1 - .25 * t), 1.05 - .86 * Math.pow(t, .8), 6.5 + (1.05 * q) * Math.sin(t * 1.9)]; return [c[0] + Math.cos(a) * .055, c[1] + Math.sin(a) * .03, c[2] + Math.sin(a) * .055]; }, 5, f ? 6 : 3), i % 5 ? IRON : STEEL, .4); }
  w.add(box(3.2, .10, .12), STEEL, .4, at(0, .20, 7.42));
  // the boiler: skirt, bands, dome, the chimney with its crown, the door with the eye
  w.add(barrel(1.36, 8.6, sg), IRON, 1, at(0, 3.02, 1.5)); for (const z of [-2.5, -.7, 1.1, 2.9, 4.4]) w.add(band(1.36, .10, .045, sg), STEEL, .35, at(0, 3.02, z)); w.add(barrel(1.44, 1.7, sg), IRON, .2, at(0, 3.02, 5.35)); w.add(box(2.2, 1.0, 1.6), IRON, .3, at(0, 1.75, 5.3));
  w.add(disc([[1.44, 0], [1.40, .12], [1.12, .16], [1.08, .30], [.80, .42], [.74, .42]], sg).rotateY(-Math.PI / 2), IRON, .5, at(0, 3.02, 6.2)); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; w.add(box(.13, .22, .14).translate(0, 1.26, 0).rotateZ(a), STEEL, .4, at(0, 3.02, 6.38)); }
  w.add(disc([[.74, .3], [.76, .72], [.66, .80], [.60, .76], [.58, .5]], sg).rotateY(-Math.PI / 2), STEEL, .8, at(0, 3.02, 6.2)); w.add(disc([[.60, .56], [.42, .68], [.2, .74], [0, .76]], sg).rotateY(-Math.PI / 2), EYE, 1, at(0, 3.02, 6.2));
  w.add(lathe([[.52, 0], [.40, .16], [.36, .5], [.40, .86], [.62, 1.06], [.64, 1.16], [.50, 1.18], [.42, 1.0]], sg), IRON, .4, at(0, 4.36, 5.35)); w.add(lathe([[.655, 1.02], [.68, 1.09], [.655, 1.17]], sg), STEEL, .8, at(0, 4.36, 5.35));
  w.add(lathe([[.78, 0], [.62, .10], [.58, .42], [.46, .66], [.2, .78], [0, .80]], f ? 18 : 10), STEEL, .7, at(0, 4.28, 1.9)); w.add(lathe([[.66, 0], [.5, .1], [.48, .34], [.3, .5], [0, .54]], f ? 18 : 10), IRON, .6, at(0, 4.28, -.4)); w.both(s => w.add(lathe([[.1, 0], [.08, .34], [.17, .40], [.17, .46], [.05, .56], [0, .56]], 8), STEEL, 1, at(s * .22, 4.36, -2.0)));
  w.both(s => { w.add(rod([s * 1.18, 3.95, -2.6], [s * 1.18, 3.95, 5.6], .045, .045, 6), STEEL, .8).add(rod([s * 1.30, 2.45, -2.4], [s * 1.42, 2.45, 4.8], .09, .09, 6), IRON, .8); for (const z of [-2.2, 1.6, 5.2]) w.add(ballish(.08), STEEL, .8, at(s * 1.18, 3.95, z)); });
  // the firebox and what glows through its floor and its door
  w.add(box(2.7, 2.1, 2.9), IRON, .4, at(0, 2.55, -3.6)); w.add(box(1.7, .16, 2.2), FIRE, 1, at(0, .80, -3.55)); w.both(s => w.add(box(.05, .26, 1.9), FIRE, .7, at(s * 1.36, 1.72, -3.5)));
  // the cab: warm inside, open at the back
  w.both(s => { w.add(box(.10, 1.32, 2.5), IRON, .3, at(s * 2.08, 2.12, -5.75)).add(box(.12, .14, 2.5), RED, 0, at(s * 2.09, 1.52, -5.75)).add(box(.12, 1.30, .22), IRON, .3, at(s * 2.08, 3.4, -4.6)).add(box(.12, 1.30, .22), IRON, .3, at(s * 2.08, 3.4, -5.75)).add(box(.12, 1.30, .22), IRON, .3, at(s * 2.08, 3.4, -6.9)).add(box(.12, .34, 2.5), IRON, .3, at(s * 2.08, 4.12, -5.75)).add(box(.14, .10, 1.0), STEEL, .6, at(s * 2.10, 2.82, -5.2)).add(box(.14, .10, 1.0), STEEL, .6, at(s * 2.10, 2.82, -6.3)); });
  w.add(box(4.1, 1.5, .10), IRON, .3, at(0, 2.2, -4.55)).add(box(4.0, .1, 2.5), WOOD, .3, at(0, 1.46, -5.75)).add(disc([[0, .06], [.42, .05], [.5, 0], [.5, -.05]], 12).rotateY(Math.PI / 2), FIRE, 1.2, at(0, 2.35, -5.04)); for (const x of [-1.2, 1.2]) w.add(disc([[0, .05], [.16, .04], [.2, 0]], 10).rotateY(Math.PI / 2), SHADE, .5, at(x, 3.1, -4.62)); w.add(box(4.0, .9, .1), IRON, .3, at(0, 3.9, -4.55));
  w.add(sheet((u, v) => { const a = (u - .5) * 2.0; return [Math.sin(a) * 2.75, 1.85 + Math.cos(a) * 3.3, -4.2 - v * 3.0]; }, f ? 12 : 6, 1, 1), IRON, .5).add(sheet((u, v) => { const a = (u - .5) * 2.0; return [Math.sin(a) * 2.68, 1.78 + Math.cos(a) * 3.3, -4.2 - v * 3.0]; }, 6, 1, -1), IRON, .1);
  // what turns
  for (const z of DR) w.both(s => wheel(w, s * 1.25, z, 1, 12, f)); for (const z of [4.35, 5.75]) w.both(s => wheel(w, s * 1.22, z, .5, 0, f));
  w.both(s => { const ph = s > 0 ? 0 : 1.5708, T = .13; w.add(box(T, .24, 4.7), RED, 0, at(s * 1.58, 1, 0), ROD, 1, ph); for (const z of DR) w.add(barrel(.19, .2, 10).rotateY(Math.PI / 2), STEEL, .8, at(s * 1.60, 1, z), ROD, 1, ph); w.add(box(T, .22, REACH), STEEL, .7, at(s * 1.78, 0, REACH / 2), LONG, 1, ph).add(barrel(.22, .18, 10).rotateY(Math.PI / 2), STEEL, .9, at(s * 1.78, 0, 0), LONG, 1, ph).add(box(.32, .38, .5), STEEL, .7, at(s * 1.78, 1, REACH), PISTON, 1, ph).add(barrel(.08, 1.3, 8), STEEL, 1, at(s * 1.78, 1, REACH + .8), PISTON, 1, ph);
    w.add(barrel(.52, 1.35, f ? 16 : 10), IRON, .4, at(s * 1.72, 1.05, 5.55)).add(band(.52, .12, .04, f ? 16 : 10), STEEL, .7, at(s * 1.72, 1.05, 4.95)).add(band(.52, .12, .04, f ? 16 : 10), STEEL, .7, at(s * 1.72, 1.05, 6.15)).add(barrel(.27, 1.4, 10), IRON, .6, at(s * 1.72, 1.78, 5.55)); w.add(box(.18, .09, 1.7), STEEL, .3, at(s * 1.78, 1.26, 4.1)).add(box(.18, .09, 1.7), STEEL, .3, at(s * 1.78, .74, 4.1)); });
  if (o.sign) { w.add(sheet((u, v) => { const a = (u - .5) * 1.7, r = 1.62 + .62 * v; return [Math.sin(a) * r, 3.02 + Math.cos(a) * r, 6.28]; }, 10, 1, 1), CREAM, 0).add(sheet((u, v) => { const a = (u - .5) * 1.7, r = 1.62 + .62 * v; return [Math.sin(a) * r, 3.02 + Math.cos(a) * r, 6.24]; }, 10, 1, -1), IRON, .3).add(sheet((u, v) => { const a = (u - .5) * 1.78, r = 2.24 + .06 * v; return [Math.sin(a) * r, 3.02 + Math.cos(a) * r, 6.29]; }, 10, 1, 1), RED, 0); clock(w, 0, 4.92, 6.33, .44, 0, IRON); w.both(s => clock(w, s * 2.15, 2.16, -5.75, .42, s * Math.PI / 2, CREAM)); }
}
const ballish = r => new THREE.IcosahedronGeometry(r, 1);
function buffers(w, L, tail) { w.both(s => w.add(barrel(.10, .42, 6), IRON, 0, at(s * 1.35, 1.25, L / 2 + .18)).add(barrel(.26, .07, 10), STEEL, .4, at(s * 1.35, 1.25, L / 2 + .40)).add(barrel(.10, .42, 6), IRON, 0, at(s * 1.35, 1.25, -L / 2 - .18)).add(barrel(.26, .07, 10), STEEL, .4, at(s * 1.35, 1.25, -L / 2 - .40))); if (tail) w.both(s => w.add(ballish(.17), TAIL, 1, at(s * 1.7, 2.3, -L / 2 - .12))); }
function bogies(w, z, f) { for (const q of [z, -z]) { w.add(box(2.1, .22, 2.3), IRON, .2, at(0, .74, q)); w.both(s => w.add(box(.14, .30, 2.4), IRON, .5, at(s * 1.50, .56, q)).add(barrel(.13, .16, 8).rotateY(Math.PI / 2), STEEL, .5, at(s * 1.60, .5, q + .72)).add(barrel(.13, .16, 8).rotateY(Math.PI / 2), STEEL, .5, at(s * 1.60, .5, q - .72))); for (const a of [-.72, .72]) w.both(s => wheel(w, s * 1.22, q + a, .5, 0, f)); } }
function tender(w, o) {
  const L = LEN.tender; w.add(box(3.9, .30, L), IRON, .3, at(0, 1.18, 0)); w.both(s => w.add(box(.12, 2.0, L - .2), IRON, 1, at(s * 1.98, 2.30, 0)).add(box(.06, .12, L - .2), RED, 0, at(s * 2.05, 1.62, 0)).add(box(.20, .10, L - .1), STEEL, .4, at(s * 1.98, 3.32, 0))); w.add(box(3.9, 2.0, .12), IRON, .4, at(0, 2.3, -L / 2 + .1)).add(box(3.9, 1.2, .12), IRON, .4, at(0, 1.9, L / 2 - .1));
  const r = rng(77), g = new THREE.PlaneGeometry(3.8, L - .3, 9, 14).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 2.75 + .85 * Math.exp(-x * x * .35) * Math.exp(-Math.pow((z + .8) / 2.6, 2)) + r() * .24); } const q = g.toNonIndexed(); q.computeVertexNormals(); w.add(q, COAL, 1); bogies(w, 1.75, o.fine); buffers(w, L);
}
export const TABLES = [-2.85, -.95, .95, 2.85];
function coach(w, o, last) {
  const L = LEN.coach, f = o.fine, H = L / 2, RIB = [-3.8, -1.9, 0, 1.9, 3.8];
  w.add(box(3.9, .26, L), IRON, .3, at(0, 1.02, 0)).add(box(1.0, .04, 7.6), PLUSH, .8, at(0, 1.20, 0)).add(box(3.9, .05, L - .2), WOOD, .4, at(0, 1.17, 0)); w.both(s => {
    w.add(box(.12, 1.18, L), IRON, 1, at(s * 2.0, 1.72, 0)).add(box(.05, .09, L), RED, 0, at(s * 2.07, 1.42, 0)).add(box(.14, .30, L), CREAM, .2, at(s * 2.01, 2.38, 0)).add(box(.05, 1.0, 7.7), WOOD, .6, at(s * 1.92, 1.72, 0)).add(box(.16, .26, L), CREAM, .2, at(s * 1.99, 3.66, 0)).add(box(.20, .06, L), STEEL, .5, at(s * 1.98, 3.80, 0));
    for (const z of RIB) w.add(box(.14, 1.12, z % 3.8 ? .16 : .24), CREAM, .1, at(s * 2.0, 3.05, z)); for (const z of [-1, 1]) w.add(box(.13, 1.12, 1.4), IRON, .8, at(s * 2.0, 3.05, z * 4.6)).add(box(.05, 2.0, .78), RED, .5, at(s * 2.055, 2.55, z * 4.62)).add(box(.05, .74, .54), CREAM, .5, at(s * 2.07, 3.06, z * 4.62)).add(box(.05, .10, .5), STEEL, 1, at(s * 2.10, 2.4, z * 4.62)); });
  // ribs over the glass, a ridge, and the dark ends with their door and lamp
  for (const z of RIB) w.add(sheet((u, v) => { const a = (u - .5) * Math.PI; return [Math.sin(a) * 2.04, 3.80 + Math.cos(a) * 1.36, z + (v - .5) * .16]; }, f ? 14 : 8, 1, 1), IRON, .8).add(sheet((u, v) => { const a = (u - .5) * Math.PI; return [Math.sin(a) * 1.94, 3.78 + Math.cos(a) * 1.28, z + (v - .5) * .16]; }, f ? 10 : 6, 1, -1), CREAM, .5); w.add(box(.16, .10, 7.8), IRON, .8, at(0, 5.18, 0)); w.both(s => w.add(box(.06, .06, 7.8), IRON, .8, at(s * 1.42, 4.76, 0)));
  for (const z of [-1, 1]) { w.add(sheet((u, v) => { const a = (u - .5) * Math.PI, e = v * 1.5; return [Math.sin(a) * 2.05, 3.79 + Math.cos(a) * 1.38, z * (3.8 + e)]; }, f ? 14 : 8, 1, z), IRON, 1); w.add(sheet((u, v) => { const a = (u - .5) * Math.PI; return [Math.sin(a) * 2.03 * (.03 + .97 * v), 3.79 + Math.cos(a) * 1.36 * (.03 + .97 * v), z * H]; }, f ? 12 : 8, 1, z), IRON, .4).add(box(4.0, 2.66, .10), IRON, .4, at(0, 2.48, z * (H - .05))).add(box(1.3, 2.3, .34), IRON, .1, at(0, 2.35, z * (H + .16))).add(box(1.0, 2.0, .10), z < 0 && last ? RED : IRON, .2, at(0, 2.32, z * (H + .33))); for (const s of [-1, 1]) w.add(box(1.36, 2.5, .08), WOOD, .5, at(s * 1.25, 2.42, z * 3.86)); w.add(sheet((u, v) => { const a = (u - .5) * Math.PI; return [Math.sin(a) * 1.92 * (.03 + .97 * v), 3.67 + Math.cos(a) * 1.3 * (.03 + .97 * v), z * 3.84]; }, 8, 1, -z), WOOD, .8); }
  if (last) { w.add(box(1.9, .74, .10), CREAM, 0, at(0, 4.16, -H - .10)).add(box(2.04, .88, .08), IRON, .4, at(0, 4.16, -H - .07)).add(box(.62, .62, .06), CREAM, 0, at(0, 2.86, -H - .40)); if (o.sign) clock(w, 0, 4.16, -H - .17, .46, Math.PI, IRON); }
  // tables laid for nobody in particular, two chairs to each, a pink lamp on every one
  for (const z of TABLES) for (const s of [-1, 1]) {
    const x = s * 1.28; w.add(box(1.10, .05, .92), CLOTH, 0, at(x, 1.98, z)); w.add(sheet((u, v) => { const a = u * TAU, c = Math.cos(a), n = Math.sin(a), k = Math.max(Math.abs(c), Math.abs(n)), e = 1 + .10 * v * (1 + .5 * Math.sin(a * 8)); return [x + c / k * .55 * e, 1.98 - .52 * v, z + n / k * .46 * e]; }, f ? 16 : 8, 1, -1), CLOTH, .3); if (f) w.add(barrel(.09, 1.0, 6).rotateX(Math.PI / 2), STEEL, .2, at(x, 1.6, z));
    w.add(lathe([[.13, 0], [.04, .05], [.03, .26]], f ? 8 : 6), STEEL, .9, at(x + s * .34, 2.0, z)).add(lathe([[.23, .22], [.13, .50], [.0, .51]], f ? 12 : 7), SHADE, 1, at(x + s * .34, 2.0, z)); if (f) for (const q of [-.25, .25]) w.add(lathe([[.01, .022], [.16, .045]], 8), CREAM, 1, at(x - s * .16, 2.005, z + q)).add(lathe([[.012, .0], [.02, .12], [.055, .24]], 4), STEEL, 1, at(x + s * .06, 2.005, z + q * .5));
    for (const q of [-1, 1]) w.add(box(.82, .16, .46), PLUSH, .3, at(x, 1.58, z + q * .62)).add(box(.82, .92, .12), PLUSH, .5, at(x, 1.98, z + q * .86, q * .12)).add(box(.86, .07, .15), WOOD, .9, at(x, 2.46, z + q * .92, q * .12));
  }
  bogies(w, BOGIE.coach, f); buffers(w, L, last);
}
// a wagon of the Last Engine: a bin of black plate with live coals in it, and before it the link that can be broken
function wagon(w, o, last) {
  const L = LEN.wagon, f = o.fine; w.add(box(3.4, .36, L), IRON, .3, at(0, 1.10, 0)); w.both(s => { w.add(sheet((u, v) => [s * (1.45 + .85 * v), 1.3 + 2.0 * v, (u - .5) * (L - .3 + .5 * v)], 6, 2, -s), IRON, 1).add(sheet((u, v) => [s * (1.30 + .85 * v), 1.3 + 2.0 * v, (u - .5) * (L - .5 + .5 * v)], 4, 1, s), IRON, .2); w.add(box(.20, .16, L + .4), STEEL, .4, at(s * 2.28, 3.32, 0)).add(box(.06, .10, L + .1), RED, 0, at(s * 1.72, 1.62, 0)); for (let i = 0; i < 5; i++) w.add(box(.14, 2.1, .16), IRON, .6, at(s * 1.95, 2.3, (i - 2) * 1.6, 0, 0, -s * .40)); });
  for (const z of [-1, 1]) w.add(sheet((u, v) => [(u - .5) * 2 * (1.45 + .85 * v), 1.3 + 2.0 * v, z * (L / 2 - .15 + .25 * v)], 2, 1, z), IRON, .6).add(box(4.6, .16, .2), STEEL, .4, at(0, 3.32, z * (L / 2 + .1)));
  const r = rng(31), g = new THREE.PlaneGeometry(3.9, L - .4, 8, 14).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 2.9 + .75 * Math.exp(-x * x * .4) * Math.exp(-z * z * .08) + r() * .34); } const q = g.toNonIndexed(); q.computeVertexNormals(); w.add(q, COAL, 2); bogies(w, BOGIE.wagon, f); buffers(w, L, last);
  w.add(torus(.40, .14, 6, 14).rotateY(Math.PI / 2), LINK, 1, at(0, 1.35, L / 2 + .55)).add(torus(.34, .12, 6, 12), LINK, .8, at(0, 1.35, L / 2 + .15, Math.PI / 2)).add(box(.5, .5, .4), LINK, .6, at(0, 1.35, L / 2 + .05));
}
const MAKE = { engine, tender, coach, wagon };
// glass, beam and halos: aK = kind (0 pane, 1 beam, 2 halo that faces you), aM.y brightness
function shine(list, o) {
  const w = new Works(); list.forEach((k, i) => { w.car = i; const n = o.fine ? 14 : 8;
    if (k === 'coach') { w.add(sheet((u, v) => { const a = (u - .5) * Math.PI; return [Math.sin(a) * 2.0, 3.80 + Math.cos(a) * 1.33, (v - .5) * 7.6]; }, n, 4, 1), 0, 0); w.both(s => w.add(sheet((u, v) => [s * 2.0, 2.5 + 1.1 * v, (u - .5) * 7.8], 4, 1, s), 0, 1)); for (const z of TABLES) for (const s of [-1, 1]) w.add(new THREE.PlaneGeometry(1, 1), 2, 0, at(s * 1.62, 2.34, z, 0, 0, 0, .001), STILL, 1.5, .30); }
    if (k === 'engine') { w.add(sheet((u, v) => { const a = u * TAU, q = .5 + v * 4.6; return [Math.cos(a) * q, 3.02 + Math.sin(a) * q * .9 - v * v * 1.6, 7.0 + v * 27]; }, 18, 8, 1), 1, 1); w.add(new THREE.PlaneGeometry(1, 1), 2, 1, at(0, 3.02, 7.25, 0, 0, 0, .001), STILL, 4.6, 1); }
    if (i === list.length - 1) w.both(s => w.add(new THREE.PlaneGeometry(1, 1), 2, 2, at(s * 1.7, 2.3, -LEN[k] / 2 - .2, 0, 0, 0, .001), STILL, 1.5, .7)); }); return w.build();
}
const CACHE = new Map();
function parts(list, o) { const key = list.join() + (o.fine ? 1 : 0) + (o.sign ? 1 : 0); let c = CACHE.get(key); if (c) return c; const w = new Works(); list.forEach((k, i) => { w.car = i; MAKE[k](w, o, i === list.length - 1); }); c = { iron: w.build(), light: shine(list, o) }; CACHE.set(key, c); return c; }
// ---------------------------------------------------------------- skins
const MOVE = /* glsl */`
int ci=int(aM.x+.5); M=uCar[ci]; vK=aK; vS=uState[ci]; vCar=aM.x; vW=aM.y>.5&&aM.y<1.5&&aM.z>.9&&aM.x<.5?uWheel[(position.x>0.?0:3)+int(1.5-aM.w*.42)]:0.;
if(aM.y>.5){ float th=uRoll/aM.z; if(aM.y<1.5){ float c=cos(th),q=sin(th); vec2 a=pos.yz-aM.zw; pos.yz=aM.zw+vec2(a.x*c-a.y*q,a.x*q+a.y*c); nrm.yz=vec2(nrm.y*c-nrm.z*q,nrm.y*q+nrm.z*c); }
 else { vec2 k=${CRANK.toFixed(2)}*vec2(cos(th+aM.w),sin(th+aM.w)); if(aM.y<2.5) pos.yz+=k; else if(aM.y<3.5){ float t=clamp(pos.z/${REACH.toFixed(1)},0.,1.); pos.y+=1.+k.x*(1.-t); pos.z+=k.y; } else pos.z+=k.y; } }`;
const SKIN = /* glsl */`
float k=vK.x,q=vK.y; vec3 p=vObj+vCar*13.7,n=s.normal; float g1=vfbm(p*.9),g2=vnoise(p*7.),far=smoothstep(90.,25.,vDepth),lamp=0.; vec3 tea=vec3(1.,.44,.24);
if(k<3.5||(k>5.5&&k<7.5)||k==4.){ // the light of the little lamps, felt on everything inside a carriage
 if(k>2.5&&q>-.5){ float zc=clamp(floor(vObj.z/1.9)*1.9+.95,-2.85,2.85); for(int i=0;i<2;i++){ vec3 L=vec3(i==0?1.62:-1.62,2.44,zc)-vObj; float d=dot(L,L); lamp+=(.35+.65*sat(dot(n,normalize(L))))/(d*1.3+.22); } lamp*=step(abs(vObj.x),1.99)*step(abs(vObj.z),3.95)*step(vObj.y,5.2)*vS.w; } }
if(k<.5){ // black iron, wet; q: how much of it is lacquer
 float w=smoothstep(.56,.72,g1+.15*g2),wet=smoothstep(.42,.6,vnoise(p*vec3(1.3,.35,1.3)+3.)); s.albedo=mix(vec3(.018,.018,.021),vec3(.050,.046,.045),w*(1.-.6*q)); s.metal=.55; s.rough=mix(.42,.20,q)-.10*wet+.10*(g2-.5); s.normal=normalize(n+(vec3(g2,vnoise(p*7.+5.),vnoise(p*7.+9.))-.5)*(.16-.10*q)*far);
}
else if(k<1.5){ s.albedo=mix(vec3(.30,.30,.32),vec3(.60,.58,.55),q)*(.7+.5*g1); s.metal=1.; s.rough=.20+.22*g1; s.normal=normalize(n+(vec3(g2,vnoise(p*9.+5.),vnoise(p*9.+9.))-.5)*.08*far); }
else if(k<2.5){ float w=smoothstep(.60,.74,g1+.2*g2); s.albedo=mix(vec3(.36,.016,.010),vec3(.05,.035,.03),w*.8); s.metal=0.; s.rough=.26+.3*w; s.emissive+=vec3(1.,.07,.03)*.010; }
else if(k<3.5){ float w=smoothstep(.62,.80,vfbm(p*2.4)+.25*g2); s.albedo=mix(vec3(.52,.46,.35),vec3(.24,.20,.15),w*.6); s.metal=0.; s.rough=.30; s.emissive+=s.albedo*tea*lamp*.45; }
else if(k<4.5){ s.albedo=vec3(.80,.77,.72); s.rough=.8; s.emissive+=vec3(1.,.56,.34)*lamp*.62*(.85+.15*g2); }
else if(k<5.5){ float r=sat(dot(n,V)); s.albedo=vec3(.6,.2,.25); s.rough=.7; s.emissive+=mix(vec3(1.,.16,.20),vec3(1.,.46,.40),r)*(5.+3.*r)*q*vS.w; }
else if(k<6.5){ float t=.8+.2*sin(vObj.z*22.)*sin(vObj.x*22.); s.albedo=vec3(.30,.018,.022)*t; s.rough=.9; s.emissive+=vec3(1.,.09,.06)*lamp*.42*t; }
else if(k<7.5){ float gr=vfbm(vec3(vObj.x*9.,vObj.y*1.4,vObj.z*9.)); s.albedo=mix(vec3(.070,.026,.012),vec3(.17,.070,.028),gr); s.rough=.35; s.emissive+=s.albedo*tea*lamp*1.5; }
else if(k<8.5){ float r=length(vObj.xy-vec2(0.,3.02))/.6,ring=.75+.25*cos(r*38.); s.albedo=vec3(.1); s.rough=.08; s.emissive+=uEye2.rgb*uEye2.a*mix(9.,2.4,sat(r*.7))*ring; }
else if(k<9.5){ float f=vfbm(vObj*2.3-vec3(0.,uTime*1.8,uTime*.7)); s.albedo=vec3(.02); s.emissive+=blackbody(.52+.42*f)*(1.2+2.6*f*f)*q*uFire; }
else if(k<10.5){ s.albedo=vec3(.012)*(.6+g1); s.metal=.2; s.rough=.36+.3*g2; if(q>1.5){ float e=smoothstep(.44,.72,vfbm(vObj*1.6+vec3(0.,-uTime*.12,vCar*7.))); s.emissive+=blackbody(.40+.34*e)*e*e*(1.1+.5*sin(uTime*2.+vObj.z))*vS.w*1.5; } }
else if(k<11.5){ s.albedo=vec3(.05); s.metal=.9; s.rough=.35; s.emissive+=mix(vec3(1.,.10,.03),vec3(1.,.55,.25),vS.y*vS.y)*vS.y*(3.2+1.2*sin(uTime*11.))*q; }
else { s.albedo=vec3(.2,.01,.01); s.rough=.2; s.emissive+=vec3(1.,.05,.03)*5.*vS.w; }
if(vS.z>0.){ float t=vnoise(vObj*.9)*.7+vnoise(vObj*3.1)*.3; if(t<vS.z*1.12-.06)discard; s.emissive+=vec3(1.,.30,.08)*smoothstep(.10,0.,t-vS.z*1.12+.06)*12.; }
if(abs(vCar-uGild)<.5&&(k<.5||k>1.5&&k<4.5)){ vec3 gd=vec3(1.,.60,.16); s.albedo=mix(s.albedo,gd*(.55+.4*g1),k>2.5?.9:.35); s.emissive+=gd*(k>3.5?1.7:k>2.5?.55:.05)*(.85+.15*sin(uTime*3.)); }
if(vW>0.) s.emissive+=mix(vec3(1.,.07,.02),vec3(1.,.42,.14),sat(vW-1.))*vW*(k>.5&&k<1.5?2.6:.9)*(.75+.25*sin(uTime*7.));
s.emissive+=vec3(1.,.72,.55)*vS.x*(.35+1.6*pow(1.-sat(dot(n,V)),2.));`;
const PANE = /* glsl */`
float k=vK.x; if(k<.5){ vec3 n=normalize(vNrm); n=dot(n,V)<0.?-n:n; float nv=sat(dot(n,V)),fr=.04+.96*pow(1.-nv,4.); vec3 r=reflect(-V,n),e=giAt(vPos+r*5.)*2.; float drop=smoothstep(.70,.86,vnoise(vObj*vec3(5.,5.,5.)))*smoothstep(40.,8.,vDepth),run=smoothstep(.62,.8,vnoise(vec3(vObj.x*6.,vObj.y*1.2,vObj.z*6.)));
 c.rgb=(e+vec3(.010,.011,.014))*fr*1.5+vec3(.9,.95,1.)*(drop*.05+run*fr*.05)+vec3(1.,.34,.20)*.016*vS.w+vec3(1.,.56,.14)*.22*sat(vS.w-1.6)*(1.-vS.z); c.a=(.05+.40*fr+.08*drop)*(1.-vS.z); c.rgb*=1.-vS.z; }
else if(k<1.5){ float v=vUv.y,e=pow(abs(dot(normalize(vNrm),V)),2.2); float d=vfbm(vPos*.35+vec3(0.,uTime*.25,0.)); c.rgb=uEye2.rgb*uEye2.a*uBeam*e*pow(1.-v,2.2)*(.35+1.1*d)*.34*soft(2.5)*smoothstep(1.,6.,vDepth); }
else { vec2 u=vUv*2.-1.; float r=length(u); float h=sat(1.-r); vec3 col=vK.y<.5?vec3(1.,.30,.28)*vS.w:vK.y<1.5?uEye2.rgb*uEye2.a*(1.+.35*pow(sat(1.-abs(u.y)*7.),2.)*h)*(1.+uGlare*(.9+1.6*pow(vnoise(vec3(normalize(u+1e-4)*5.,uTime*.35)),3.)*3.)):vec3(1.,.05,.03)*vS.w; c.rgb=col*vFace*(h*h*h*1.3+.9*pow(h,14.))*soft(1.2)*smoothstep(.6,3.,vDepth)*(1.-vS.z); }`;
const PMOVE = /* glsl */`int ci=int(aM.x+.5); M=uCar[ci]; vK=aK; vS=uState[ci]; vFace=1.; if(aK.x>.5&&aK.x<1.5){ vec3 o=vec3(0.,3.02,7.),x=normalize(cross(vec3(0.,1.,0.),uAim)),y=cross(uAim,x),l=pos-o; pos=o+x*l.x+y*l.y+uAim*l.z*uFar; nrm=x*nrm.x+y*nrm.y+uAim*nrm.z; } if(aK.x>1.5){ vec3 dz=normalize(mat3(M)*(aK.y>.5&&aK.y<1.5?uAim:vec3(0.,0.,1.))); vec3 ce=(M*vec4(pos,1.)).xyz; vFace=aM.w*(aK.y<.5?1.:aK.y<1.5?smoothstep(-.35,.75,dot(dz,normalize(uEye-ce))):smoothstep(.2,-.5,dot(dz,normalize(uEye-ce)))); }`;
const PWORLD = 'if(aK.x>1.5){ float sz=aM.z*length(mat3(M)[0])*(aK.y>.5&&aK.y<1.5?1.+uGlare:1.); vec2 u=uv*2.-1.; w.xyz+=(vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])*u.x+vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1])*u.y)*sz*.5; }';
const STEAM = /* glsl */`vec2 u=vUv*2.-1.; float r=length(u); if(r>1.)discard; float z=sqrt(1.-r*r); vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),n=normalize(rt*u.x+up*u.y+V*z); float age=vI.x,k=vI.z; vec3 q=vec3(u*1.3,vI.y*31.)+vec3(0.,-age*.7,age*.35); float f=vfbm(q*1.6)*.65+vfbm(q*3.7+4.)*.35; float d=smoothstep(.30,.72,f+.55*z-.38)*sat(z*1.6);
float a=d*vI.w*soft(2.)*smoothstep(1.5,7.,vDepth); vec3 amb=giAt(vPos+n*1.5)*3.2+vec3(.022,.023,.026); float un=sat(.5-.62*n.y); vec3 fire=mix(vec3(1.,.30,.09),vec3(1.,.62,.42),k)*un*un*exp(-age*3.6)*uFire*.95; c.rgb=(amb*(.65+.5*f)+fire*(.5+f)+vec3(1.,.95,.86)*uFlood*un*.10)*a; c.a=a*.80;`;
const PUFFS = 44;
// ---------------------------------------------------------------- the train
export function createTrain(G, { scale = 1, line = null, cars = 6, consist = null, sign = scale > .7, fine = scale > .7, steam = true } = {}) {
  const gfx = G.gfx, list = consist || ['engine', 'tender', ...Array(cars).fill('coach')], n = list.length, geo = parts(list, { fine, sign }), mats = Array.from({ length: n }, () => new THREE.Matrix4()), state = Array.from({ length: n }, () => new THREE.Vector4(0, 0, 0, 1));
  const U = { uCar: { value: mats }, uState: { value: state }, uRoll: { value: 0 }, uEye2: { value: new THREE.Vector4(1, .93, .80, 1) }, uFire: { value: 1 }, uBeam: { value: 1 }, uFlood: { value: 0 }, uAim: { value: v3(0, 0, 1) }, uFar: { value: 1 }, uGlare: { value: .2 }, uGild: { value: -1 }, uWheel: { value: [0, 0, 0, 0, 0, 0] } }, decl = `uniform mat4 uCar[${n}]; uniform vec4 uState[${n}]; uniform vec4 uEye2; uniform float uWheel[6]; uniform float uRoll,uFire,uBeam,uFar,uGlare,uGild; uniform vec3 uAim;`;
  const iron = new THREE.Mesh(geo.iron, gfx.gMaterial({ name: 'train', attributes: 'in vec2 aK; in vec4 aM;', varyings: 'vec2 vK; vec4 vS; float vCar; float vW;', uniformsGLSL: decl, uniforms: U, vertex: MOVE, surface: SKIN })), light = new THREE.Mesh(geo.light, gfx.fxMaterial({ name: 'train-light', attributes: 'in vec2 aK; in vec4 aM;', varyings: 'vec2 vK; vec4 vS; float vFace;', uniformsGLSL: decl, uniforms: U, vertex: PMOVE, world: PWORLD, fragment: PANE }));
  iron.userData.keep = true; // stays as it is on low: it is one draw
  const q = new THREE.InstancedBufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); q.setIndex([0, 1, 2, 0, 2, 3]); const iP = new THREE.InstancedBufferAttribute(new Float32Array(PUFFS * 4), 4), iQ = new THREE.InstancedBufferAttribute(new Float32Array(PUFFS * 4), 4); iP.setUsage(THREE.DynamicDrawUsage); iQ.setUsage(THREE.DynamicDrawUsage); q.setAttribute('iP', iP); q.setAttribute('iQ', iQ); q.instanceCount = 0;
  const cloud = new THREE.Mesh(q, gfx.fxMaterial({ name: 'train-steam', attributes: 'in vec4 iP; in vec4 iQ;', varyings: 'vec4 vI;', uniformsGLSL: 'uniform float uFire,uFlood;', uniforms: U, vertex: 'vI=iQ;', world: 'w.xyz=iP.xyz+(vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])*position.x+vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1])*position.y)*iP.w;', fragment: STEAM }));
  for (const m of [iron, light, cloud]) { m.frustumCulled = false; m.visible = false; m.matrixAutoUpdate = false; } light.renderOrder = 2; cloud.renderOrder = 3; gfx.gScene.add(iron); gfx.fScene.add(light, cloud);
  // where each vehicle's middle is behind the front, and how far its two trucks stand from it
  const back = [], carsOut = list.map(kind => ({ kind, len: 0, pos: v3(), dir: v3(0, 0, 1), up: v3(0, 1, 0), vel: v3(), s: 0, free: false, shown: true, seen: false })), size = k => { let x = 0; scale = k; for (let i = 0; i < n; i++) { const L = LEN[list[i]]; back[i] = (x + L / 2) * scale; x += L + GAP; carsOut[i].len = L * scale; } back.total = (x - GAP) * scale; }; size(scale);
  const pp = new Float32Array(PUFFS * 9), warm = new THREE.Color(1, .50, .34), white = new THREE.Color(1, .95, .86), hot = new THREE.Color(1, .30, .09), r = rng(9); let pn = 0, puffT = 0, sideT = 0;
  const puff = (p, v, size, life, k, a) => { if (pn >= PUFFS) return; const o = pn++ * 9; pp[o] = p.x; pp[o + 1] = p.y; pp[o + 2] = p.z; pp[o + 3] = v.x; pp[o + 4] = v.y; pp[o + 5] = v.z; pp[o + 6] = 0; pp[o + 7] = size; pp[o + 8] = Math.floor(r() * 64) + clamp(a, 0, .99); puffs[pn - 1] = life; heat[pn - 1] = k; }, puffs = new Float32Array(PUFFS), heat = new Float32Array(PUFFS);
  const T = {
    get scale() { return scale; }, resize(k) { size(k); T.length = back.total; }, line, s: 0, speed: 0, roll: 0, on: false, cars: carsOut, back, length: back.total, state, mats, U, meshes: { iron, light, cloud }, steam: 1, lights: 1, eye: 1, beam: 1, fire: 1, visible: false, stoke: 0, cast: null /* the colour of the light it throws, when that is not the colour of its lamp */,
    show(on) { T.on = on; if (!on) { iron.visible = light.visible = cloud.visible = false; T.visible = false; pn = 0; q.instanceCount = 0; } for (const c of carsOut) c.seen = false; },
    // sets a vehicle down by hand: its middle, forward, up
    set(i, p, dir, up) { const c = carsOut[i]; c.pos.copy(p); c.dir.copy(dir); N.crossVectors(up, dir); if (N.lengthSq() < 1e-6) N.set(1, 0, 0); N.normalize(); c.up.crossVectors(dir, N); const k = scale * (c.shown ? 1 : 0), e = mats[i].elements; e[0] = N.x * k; e[1] = N.y * k; e[2] = N.z * k; e[4] = c.up.x * k; e[5] = c.up.y * k; e[6] = c.up.z * k; e[8] = dir.x * k; e[9] = dir.y * k; e[10] = dir.z * k; e[12] = p.x; e[13] = p.y; e[14] = p.z; },
    // a point of the model (metres of the great train) of vehicle i, out in the world
    point(i, x, y, z, o) { return o.set(x, y, z).applyMatrix4(mats[i]); },
    // one vehicle on a line, its middle m metres along: carried by its two trucks, so it bends with the rails
    place(i, m, dt, L = T.line) {
      const c = carsOut[i], b = BOGIE[list[i]] * scale; c.s = L.wrap(m); L.at(L.wrap(m + b), A); L.at(L.wrap(m - b), B); D.subVectors(A, B); const l = D.length(); if (l < .01) L.dir(c.s, D); else D.multiplyScalar(1 / l); A.add(B).multiplyScalar(.5);
      if (L.up) L.up(c.s, S); else { S.set(0, 1, 0); if (l > .01) { L.dir(L.wrap(m + b), N); L.dir(L.wrap(m - b), R); const turn = (R.z * N.x - R.x * N.z) / (2 * b), a = clamp(turn * T.speed * Math.abs(T.speed) * .010, -.09, .09) + Math.sin(T.roll / scale * .9 + i * 2.1) * .006 * Math.min(1, Math.abs(T.speed) / 12); /* it leans into its bends and nods over the joints */ S.x += D.z * a; S.z -= D.x * a; } }
      if (dt > 0) { if (c.seen) { c.vel.subVectors(A, c.pos).multiplyScalar(1 / dt); if (c.vel.lengthSq() > 1e4) c.vel.set(0, 0, 0); } c.seen = true; } T.set(i, A, D, S);
    },
    pose(dt) { if (T.line) for (let i = 0; i < n; i++) if (!carsOut[i].free) T.place(i, T.s - back[i], dt); },
    // metres from a point to the middle line of vehicle i; o: the way out of it. Nearer than 2.5 * scale is inside
    gap(p, i, o) { const c = carsOut[i]; W.copy(c.pos).addScaledVector(c.up, 2.62 * scale); const h = c.len * .5 - 1.6 * scale, t = clamp((p.x - W.x) * c.dir.x + (p.y - W.y) * c.dir.y + (p.z - W.z) * c.dir.z, -h, h); W.addScaledVector(c.dir, t); o.subVectors(p, W); const d = o.length(); if (d > 1e-4) o.multiplyScalar(1 / d); else o.copy(c.up); return d; },
    // the size of the picture it makes: which vehicles are in it
    cull(far = 260) { const eye = gfx.camera.position; let a = -1, b = -1; for (let i = 0; i < n; i++) { const c = carsOut[i]; if (!c.shown) continue; W.copy(c.pos).addScaledVector(c.up, 2.7 * scale); if (W.distanceToSquared(eye) < far * far && inView(W, c.len * .5 + 3.4 * scale)) { if (a < 0) a = i; b = i; } } T.visible = a >= 0; for (const [m, g] of LAY) { m.visible = T.visible; if (T.visible) { const sp = g.userData.spans; let f = 1e9, t = 0; for (let i = a; i <= b; i++) if (sp[i]) { f = Math.min(f, sp[i].from); t = Math.max(t, sp[i].to); } if (t <= f) m.visible = false; else ranges(m, f, t - f); } } },
    update(dt) {
      if (!T.on) return; T.roll = (T.roll + T.speed * dt) % (TAU * scale * 1000); U.uRoll.value = T.roll / scale; U.uEye2.value.w = damp(U.uEye2.value.w, T.eye, 9, dt); U.uBeam.value = T.beam; U.uFire.value = T.fire * (.9 + .1 * Math.sin(gfx.time * 13)) + T.stoke; T.pose(dt); T.cull(); const e = carsOut[0], near = e.pos.distanceToSquared(gfx.camera.position) < 150 * 150;
      if (steam && T.steam > 0 && near) { // four beats of the chimney to a turn of the wheels; white breath from the cylinders
        const beat = Math.PI * scale * .5; puffT -= Math.abs(T.speed) * dt + dt * .6; if (puffT < 0) { puffT = Math.max(beat, 2.6 * scale); T.point(0, 0, 5.6, 5.35, A); B.copy(e.vel).multiplyScalar(.42).addScaledVector(e.up, (4.5 + r() * 2) * scale); puff(A, B, (.75 + r() * .3) * scale, 1.5 + r() * .7, 0, .62 * T.steam); T.beat = 1; }
        sideT -= dt; if (sideT < 0) { sideT = .20 + r() * .12; const s = r() < .5 ? -1 : 1; T.point(0, s * 1.9, .7, 6.0, A); B.copy(e.vel).multiplyScalar(.5); N.crossVectors(e.up, e.dir); B.addScaledVector(N, s * 3.4 * scale).addScaledVector(e.up, .8 * scale); puff(A, B, .40 * scale, .8 + r() * .4, 1, .34 * T.steam); } }
      for (let i = pn - 1; i >= 0; i--) { const o = i * 9; pp[o + 6] += dt / puffs[i]; if (pp[o + 6] >= 1) { pn--; if (i !== pn) { pp.copyWithin(o, pn * 9, pn * 9 + 9); puffs[i] = puffs[pn]; heat[i] = heat[pn]; } } }
      const P0 = iP.array, Q0 = iQ.array, drag = Math.exp(-2.1 * dt); for (let i = 0; i < pn; i++) { const o = i * 9, j = i * 4, a = pp[o + 6], fl = Math.floor(pp[o + 8]); pp[o] += pp[o + 3] * dt; pp[o + 1] += pp[o + 4] * dt; pp[o + 2] += pp[o + 5] * dt; pp[o + 3] *= drag; pp[o + 5] *= drag; pp[o + 4] = pp[o + 4] * drag + .5 * scale * dt; P0[j] = pp[o]; P0[j + 1] = pp[o + 1]; P0[j + 2] = pp[o + 2]; P0[j + 3] = pp[o + 7] * (1 + 3.6 * Math.sqrt(a)); Q0[j] = a; Q0[j + 1] = fl / 64; Q0[j + 2] = heat[i]; Q0[j + 3] = (pp[o + 8] - fl) * Math.min(1, a * 9) * (1 - a) * (1 - a); }
      q.instanceCount = pn; cloud.visible = pn > 0 && near; if (pn) { iP.needsUpdate = iQ.needsUpdate = true; }
      for (let i = 0; i < n; i++) state[i].x = Math.max(0, state[i].x - dt * 4); if (T.lights > 0) T.shed();
    },
    // the light it throws: ahead, on the rails under the fire, and pink out of the carriages
    shed() { const cam = gfx.camera.position, L = T.lights, s2 = scale; if (carsOut[0].pos.distanceToSquared(cam) < 170 * 170 && carsOut[0].shown) { const e = U.uEye2.value; if (T.cast) white.copy(T.cast); else white.setRGB(e.x, e.y, e.z); const a = U.uAim.value, f = U.uFar.value; gfx.addLight(T.point(0, a.x * 4.5, 3 + a.y * 4.5, 7 + a.z * 4.5, A), white, 34 * L * e.w * s2, 26 * s2, scale > .7); gfx.addLight(T.point(0, a.x * 17 * f, 2.6 + a.y * 17 * f, 7 + a.z * 17 * f, A), white, 22 * L * f * f * e.w * s2, 24 * f * s2); hot.setRGB(1, .30, .09); gfx.addLight(T.point(0, 0, .55, -3.6, A), hot, 17 * L * U.uFire.value * s2, 13 * s2); } for (let i = 1; i < n; i++) if (list[i] === 'coach' && carsOut[i].shown && carsOut[i].pos.distanceToSquared(cam) < 110 * 110) gfx.addLight(T.point(i, 0, 3.9, 0, A), warm, 13 * L * state[i].w * s2, 14 * s2); },
    dispose() { T.show(false); for (const m of [iron, light, cloud]) { m.parent?.remove(m); m.material.dispose(); } q.dispose(); }
  };
  const ranges = (m, a, c) => m.geometry.setDrawRange(a, c), LAY = [[iron, geo.iron], [light, geo.light]];
  T.tris = (geo.iron.index.count + geo.light.index.count) / 3; return T;
}
