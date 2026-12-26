import * as THREE from 'three';

/**
 * The sculpt of an adult house cricket (Acheta domesticus), 18 mm from brow to
 * tail, in one skinned mesh: a cricket costs a single draw. Everything here is
 * in millimetres; the mesh is scaled to metres when it is made.
 *
 * Body frame: +x forward, +y up, +z to its right, origin on the ground beneath
 * the thorax. Limb segments are modelled in the frame of their own bone, along
 * +y, with +x towards the outside of the bend and +z square to the leg's plane.
 */
export const MM = .001;
export const FEELER = {bones: 8, step: 3.1};
export interface LegSize {hip: [number, number, number]; foot: [number, number, number]; femur: number; tibia: number; tarsus: number; hind: boolean}
/** Fore, middle and hind leg of the right side; `foot` is where the end of the shin stands at rest. */
export const LEGS: LegSize[] = [
  {hip: [4.3, 2.3, 1.45], foot: [7.6, .25, 3.9], femur: 3.7, tibia: 3.4, tarsus: 2.5, hind: false},
  {hip: [2.0, 2.1, 1.65], foot: [1.5, .25, 5.4], femur: 3.8, tibia: 3.7, tarsus: 2.6, hind: false},
  {hip: [-.3, 2.5, 1.95], foot: [-9.8, .25, 4.1], femur: 10.4, tibia: 7.7, tarsus: 3.7, hind: true},
];
export const BONES = ['body', 'head', 'abdomen0', 'abdomen1', 'abdomen2', 'wingL', 'wingR', 'palpL', 'palpR', 'cercusL', 'cercusR',
  ...['L', 'R'].flatMap(s => Array.from({length: FEELER.bones}, (_, i) => `feeler${s}${i}`)),
  ...['L', 'R'].flatMap(s => LEGS.flatMap((_, i) => ['femur', 'tibia', 'tarsus'].map(n => `${n}${s}${i}`)))];
const B = Object.fromEntries(BONES.map((n, i) => [n, i])) as Record<string, number>;
/** Where each jointed part of the trunk turns, in the body frame. */
export const PIVOTS: Record<string, [number, number, number]> = {
  body: [0, 0, 0], head: [5.5, 4.1, 0], abdomen0: [-.6, 3.9, 0], abdomen1: [-3.4, 3.8, 0], abdomen2: [-6, 3.6, 0],
  wingL: [2.4, 5.6, -1.5], wingR: [2.4, 5.6, 1.5], palpL: [7.75, 2.5, -.75], palpR: [7.75, 2.5, .75],
  cercusL: [-8.2, 3.75, -.85], cercusR: [-8.2, 3.75, .85], feelerL: [8.0, 4.75, -.72], feelerR: [8.0, 4.75, .72],
};
export const PARENT: Record<string, string> = {
  head: 'body', abdomen0: 'body', abdomen1: 'abdomen0', abdomen2: 'abdomen1', wingL: 'body', wingR: 'body',
  palpL: 'head', palpR: 'head', cercusL: 'abdomen2', cercusR: 'abdomen2', feelerL: 'head', feelerR: 'head',
};
/** Parts modelled in the body frame are bound at their pivots; parts modelled in their own frame are not. */
const FREE = /^(femur|tibia|tarsus|cercus|palp)/;
export const inverses = () => BONES.map(name => {
  const m = new THREE.Matrix4(), feeler = /^feeler.(\d)/.exec(name);
  if (feeler) return m.makeTranslation(-Number(feeler[1]) * FEELER.step, 0, 0);
  if (FREE.test(name)) return m;
  const [x, y, z] = PIVOTS[name]; return m.makeTranslation(-x, -y, -z);
});

export type V3 = [number, number, number];
export type Bind = number | [number, number, number]; // a bone, or two bones and the share of the second
export interface Paint {c: V3; rough?: number; thin?: number}
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a: number, b: number, x: number) => {const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t);};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const blend = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
export const bump = (x: number, at: number, w: number) => Math.exp(-(((x - at) / w) ** 2));
export const se = (v: number, p: number) => Math.sign(v) * Math.abs(v) ** p;
/** Interpolates a profile given as [position, value, value...] rows. */
export const along = (rows: number[][], x: number) => {
  let i = 0; while (i < rows.length - 2 && x > rows[i + 1][0]) i++;
  const a = rows[i], b = rows[i + 1], t = smooth(0, 1, (x - a[0]) / (b[0] - a[0])) * .5 + clamp((x - a[0]) / (b[0] - a[0])) * .5;
  return a.slice(1).map((v, k) => mix(v, b[k + 1], t));
};
let seed = 7;
const rnd = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;

// Linear colours, off an ordinary straw-brown feeder cricket.
const STRAW: V3 = [.56, .325, .125], TAN: V3 = [.39, .20, .066], BROWN: V3 = [.115, .05, .018], DARK: V3 = [.03, .015, .008], CREAM: V3 = [.62, .44, .22];
const BLANK: [number, number] = [.985, .5]; // a white texel of the wing sheet, for all that is not wing

export class Sculpt {
  pos: number[] = []; nor: number[] = []; col: number[] = []; uv: number[] = []; joint: number[] = []; weight: number[] = []; aux: number[] = []; index: number[] = [];
  /** A sheet of nu by nv cells; `ring` joins its two long edges. */
  sheet(nu: number, nv: number, ring: boolean, at: (u: number, v: number) => V3, paint: (p: V3, u: number, v: number) => Paint, bind: Bind | ((p: V3, u: number) => Bind), uv?: (u: number, v: number) => [number, number]) {
    const base = this.pos.length / 3, cols = ring ? nv : nv + 1, first = this.index.length;
    for (let i = 0; i <= nu; i++) for (let j = 0; j < cols; j++) {
      const u = i / nu, v = j / nv, p = at(u, v), {c, rough = .5, thin = 0} = paint(p, u, v), b = typeof bind === 'function' ? bind(p, u) : bind;
      this.pos.push(...p); this.nor.push(0, 0, 0); this.col.push(...c.map(x => Math.max(.004, x))); this.uv.push(...(uv ? uv(u, v) : BLANK)); this.aux.push(rough, thin);
      if (typeof b === 'number') {this.joint.push(b, 0, 0, 0); this.weight.push(1, 0, 0, 0);} else {this.joint.push(b[0], b[1], 0, 0); this.weight.push(1 - b[2], b[2], 0, 0);}
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = base + i * cols + j, b = base + i * cols + (j + 1) % cols, c = a + cols, d = b + cols;
      this.index.push(a, c, b, b, c, d);
    }
    // smooth normals, within the part
    const {pos, nor, index} = this, P = (k: number) => new THREE.Vector3(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]);
    for (let k = first; k < index.length; k += 3) {
      const [a, b, c] = [index[k], index[k + 1], index[k + 2]], A = P(a), n = P(b).sub(A).cross(P(c).sub(A));
      for (const q of [a, b, c]) {nor[q * 3] += n.x; nor[q * 3 + 1] += n.y; nor[q * 3 + 2] += n.z;}
    }
    // The poles of a closed part collapse to a point: give its ring one common normal.
    const count = this.pos.length / 3 - base;
    for (const row of [0, nu]) if (ring && P(base + row * cols).distanceTo(P(base + row * cols + (cols >> 1))) < 1e-4) {
      const n = new THREE.Vector3(); for (let j = 0; j < cols; j++) {const q = base + row * cols + j; n.x += nor[q * 3]; n.y += nor[q * 3 + 1]; n.z += nor[q * 3 + 2];}
      for (let j = 0; j < cols; j++) {const q = base + row * cols + j; nor[q * 3] = n.x; nor[q * 3 + 1] = n.y; nor[q * 3 + 2] = n.z;}
    }
    for (let q = base; q < base + count; q++) {const l = Math.hypot(nor[q * 3], nor[q * 3 + 1], nor[q * 3 + 2]) || 1; nor[q * 3] /= l; nor[q * 3 + 1] /= l; nor[q * 3 + 2] /= l;}
  }
  ball(c: V3, r: V3, paint: (p: V3) => Paint, bind: Bind, nu = 14, nv = 18) {
    this.sheet(nu, nv, true, (u, v) => {const a = u * Math.PI, b = v * Math.PI * 2; return [c[0] + Math.cos(a) * r[0], c[1] + Math.sin(a) * Math.cos(b) * r[1], c[2] + Math.sin(a) * Math.sin(b) * r[2]];}, paint, bind);
  }
  /** A tube of oval section along +y from `y0`, by rows of [y, half-depth (x), half-thickness (z), centre (x)]; closed at both ends. */
  limb(rows: number[][], bone: number, paint: (p: V3, t: number, face: number) => Paint, nu = 16, nv = 10) {
    const y0 = rows[0][0], y1 = rows[rows.length - 1][0];
    this.sheet(nu + 2, nv, true, (u, v) => {
      const i = Math.round(u * (nu + 2)), t = clamp((i - 1) / nu), y = mix(y0, y1, t), [d, w, c = 0] = along(rows, y), end = i === 0 || i === nu + 2 ? 0 : 1, a = v * Math.PI * 2;
      return [c + Math.cos(a) * d * end, y, Math.sin(a) * w * end];
    }, (p, u, v) => paint(p, (p[1] - y0) / (y1 - y0), Math.sin(v * Math.PI * 2)), bone);
  }
  /** A stiff hair or spine from a point, in a direction. */
  spike(from: V3, dir: V3, length: number, r: number, c: V3, bone: Bind) {
    const d = new THREE.Vector3(...dir).normalize(), x = new THREE.Vector3(d.y, d.z, d.x).cross(d).normalize(), z = new THREE.Vector3().crossVectors(d, x);
    this.sheet(2, 3, true, (u, v) => {const a = v * Math.PI * 2, q = r * (1 - u) + .003, k = u * length; return [0, 1, 2].map(i => from[i] + d.getComponent(i) * k + (x.getComponent(i) * Math.cos(a) + z.getComponent(i) * Math.sin(a)) * q) as V3;},
      (_, u) => ({c, rough: .5}), bone);
  }
  geometry() {
    const g = new THREE.BufferGeometry(), f = (a: number[], n: number) => new THREE.BufferAttribute(new Float32Array(a), n);
    g.setAttribute('position', f(this.pos.map(x => x * MM), 3)); g.setAttribute('normal', f(this.nor, 3)); g.setAttribute('color', f(this.col, 3)); g.setAttribute('uv', f(this.uv, 2)); g.setAttribute('aux', f(this.aux.map((x, i) => i % 2 ? x * MM : x), 2));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(this.joint), 4)); g.setAttribute('skinWeight', f(this.weight, 4)); g.setIndex(this.index);
    return g;
  }
}

function trunk(s: Sculpt) {
  // Head: a smooth globe with a steep face, wider than deep, three dark bars across it.
  s.sheet(44, 44, true, (u, v) => {
    const a = u * Math.PI, b = v * Math.PI * 2, y = Math.cos(a), r = Math.sin(a), f = Math.cos(b), w = Math.sin(b);
    const low = smooth(.1, -1, y); // narrows to the mouth
    return [6.35 + r * f * (f > 0 ? 1.78 : 1.35) * (1 - .2 * low) + .32 * low, 4.0 + y * (y > 0 ? 2.15 : 2.35), r * w * 2.36 * (1 - .3 * low)];
  }, p => {
    const y = p[1] + .1 * Math.sin(p[2] * 5), front = smooth(5.4, 6.6, p[0]);
    let c = blend(STRAW, CREAM, .25 * smooth(3.4, 2, p[1]));
    c = blend(c, DARK, .86 * bump(y, 5.86 - .03 * p[2] * p[2], .2)); c = blend(c, DARK, .84 * front * bump(y, 5.16, .2)); c = blend(c, DARK, .72 * front * bump(y, 3.8, .3) * smooth(2.1, 1.3, Math.abs(p[2])));
    c = blend(c, TAN, .5 * front * bump(y, 2.9, .2));
    return {c, rough: .3};
  }, B.head);
  for (const z of [-1, 1]) {
    s.ball([6.72, 4.72, 1.78 * z], [.72, .98, .62], p => ({c: blend([.012, .007, .005], [.05, .022, .01], smooth(5.3, 5.7, p[1])), rough: .12}), B.head, 14, 18);
    s.ball([7.72, 4.72, .72 * z], [.42, .36, .36], () => ({c: blend(STRAW, BROWN, .35), rough: .35}), B.head, 8, 10); // the feeler's socket
    s.ball([7.55, 5.38, .42 * z], [.12, .12, .14], () => ({c: CREAM, rough: .15}), B.head, 5, 6); // ocelli
    s.ball([7.35, 2.25, .62 * z], [.55, .85, .6], p => ({c: blend(TAN, DARK, smooth(2.1, 1.5, p[1])), rough: .35}), B.head, 9, 10); // jaws
    // Feeding feelers: jointed, the last joint blunt; modelled along +y from their own root.
    const palp = z < 0 ? B.palpL : B.palpR;
    s.limb([[0, .14, .14], [.62, .16, .16], [.72, .12, .12], [1.35, .17, .17], [1.45, .12, .12], [2.1, .15, .15], [2.55, .24, .24], [2.7, .2, .2]], palp, (_, t) => ({c: blend(STRAW, CREAM, t), rough: .45}), 14, 7);
    s.limb([[-.05, .1, .1, -.5], [.7, .11, .11, -.55], [1.3, .12, .12, -.35], [1.55, .1, .1, -.2]], palp, () => ({c: CREAM, rough: .45}), 7, 6);
  }
  s.ball([7.72, 2.55, 0], [.42, .85, .85], p => ({c: blend(CREAM, TAN, smooth(2.9, 2.3, p[1])), rough: .32}), B.head, 10, 12); // upper lip
  // Collar and breast, between the head and the abdomen.
  s.ball([5.1, 3.9, 0], [1.1, 1.75, 1.75], () => ({c: CREAM, rough: .6}), B.body, 10, 16);
  s.sheet(16, 24, true, (u, v) => {const x = mix(5.0, -1.4, u), a = v * Math.PI * 2, k = Math.sin(Math.min(1, u * 5 + .15) * Math.PI / 2) * (1 - .12 * u); return [x, 3.35 + Math.cos(a) * 1.75 * k, Math.sin(a) * 2.15 * k];},
    p => ({c: blend(blend(TAN, CREAM, .55), BROWN, .3 * (.5 + .5 * Math.sin(p[0] * 3.1)) * smooth(2.4, 3.4, p[1])), rough: .5}), B.body);
  for (const z of [-1, 1]) LEGS.forEach(({hip}, i) => s.ball([hip[0] + .1, hip[1] + .25, hip[2] * z * .92], [i === 2 ? 1.05 : .72, .85, .68], () => ({c: blend(STRAW, TAN, .4), rough: .42}), B.body, 9, 12));
  // Pronotum: a broad square saddle, lipped at both edges, blotched in pairs.
  s.sheet(26, 44, true, (u, v) => {
    const x = mix(5.75, 1.75, u), a = v * Math.PI * 2, lip = .07 * (bump(u, .04, .05) + bump(u, .97, .05)) - .1 * bump(u, .16, .08), ends = u < .001 || u > .999 ? .9 : 1;
    const half = (2.52 + .14 * u + lip) * ends, up = (2.28 + .12 * Math.sin(u * Math.PI) + lip) * ends;
    const y = Math.cos(a), z = Math.sin(a);
    // the side lobes end level with the coxae; beneath them it only closes itself
    return [x + (y < 0 ? .25 * y * (u - .5) : 0), y > 0 ? 4.0 + se(y, .62) * up : 4.0 + se(y, .8) * 1.75, se(z, .72) * half * (y < -.6 ? 1 - .5 * smooth(-.6, -1, y) : 1)];
  }, (p, u) => {
    const top = smooth(4.4, 5.4, p[1]), z = Math.abs(p[2]);
    let c = blend(STRAW, TAN, .35 * top);
    const blot = Math.max(bump(z, .95, .42) * bump(u, .42, .2), bump(z, 1.55, .35) * bump(u, .7, .14), .9 * bump(z, .45, .22) * bump(u, .78, .1), .8 * bump(z, .5, .3) * bump(u, .16, .07));
    c = blend(c, DARK, .85 * top * smooth(.25, .75, blot)); c = blend(c, BROWN, .75 * bump(p[1], 4.15, .3) * smooth(1.8, 2.3, z)); // a dark stripe along the side
    c = blend(c, CREAM, .55 * smooth(3.7, 3, p[1])); c = blend(c, BROWN, .7 * bump(z, 0, .06) * top); c = blend(c, BROWN, .55 * (smooth(.95, 1, u) + smooth(.05, 0, u)));
    return {c, rough: .4};
  }, B.body);
  for (let i = 0; i < 46; i++) {const front = i % 3 === 0, a = (rnd() - .5) * 2.5, x = front ? 5.7 : mix(5.4, 2, rnd()), z = se(Math.sin(a), .72) * 2.55, y = 4 + se(Math.cos(a), .62) * 2.3; s.spike([x, y, z], [front ? .8 : .25, .75 * Math.cos(a) + .2, Math.sin(a)], .35 + rnd() * .35, .018, BROWN, B.body);}
  // Abdomen: soft, ringed, each plate lapping over the next; pale beneath.
  const plates = 9;
  s.sheet(90, 34, true, (u, v) => {
    const x = mix(1, -8.75, u), a = v * Math.PI * 2, ph = (u * plates) % 1, [h, w, cy] = along([[0, 1.7, 1.95, 3.75], [.2, 2.15, 2.4, 3.85], [.5, 2.2, 2.5, 3.8], [.75, 1.85, 2.1, 3.7], [.92, 1.2, 1.4, 3.6], [1, .12, .15, 3.6]], u);
    const lap = 1 + (Math.cos(a) > -.35 ? .034 : .02) * (ph - .5) * (ph > .93 ? (1 - ph) / .07 * 2 - 1 : 1), y = Math.cos(a);
    const flat = y > 0 ? se(y, .8) * mix(.98, .7, smooth(.02, .3, u)) : y * .92; // its back lies flat beneath the wings
    return [x, cy + flat * h * lap, Math.sin(a) * w * lap * (Math.abs(y) < .3 && y < 0 ? .97 : 1)];
  }, (p, u, v) => {
    const y = Math.cos(v * Math.PI * 2), ph = (u * plates) % 1, side = Math.abs(Math.sin(v * Math.PI * 2));
    let c = blend(blend(CREAM, STRAW, .45), blend(TAN, BROWN, .55), smooth(-.25, .25, y));
    c = blend(c, DARK, .6 * smooth(.1, .4, y) * smooth(.55, .15, ph)); c = blend(c, STRAW, .75 * smooth(.8, .95, ph) * smooth(-.2, .1, y));
    c = blend(c, DARK, .7 * bump(y, .12, .1) * bump(ph, .45, .2) * side); c = blend(c, BROWN, .35 * smooth(-.3, -.6, y) * bump(ph, .5, .25) * smooth(.9, .4, side));
    return {c, rough: .46};
  }, p => p[0] > -2 ? [B.body, B.abdomen0, smooth(.4, -2, p[0])] : p[0] > -4.8 ? [B.abdomen0, B.abdomen1, smooth(-2, -4.8, p[0])] : [B.abdomen1, B.abdomen2, smooth(-4.8, -7, p[0])]);
  // Tail filaments, hairy and springy.
  for (const z of [-1, 1]) {
    const bone = z < 0 ? B.cercusL : B.cercusR, bend = (q: number) => -.02 * q * q;
    s.sheet(16, 6, true, (u, v) => {const q = u * 7.6, r = u === 0 ? .1 : mix(.3, .035, u ** .8), a = v * Math.PI * 2; return [-q, bend(q) + Math.cos(a) * r, Math.sin(a) * r + z * .012 * q * q];}, (_, u) => ({c: blend(STRAW, BROWN, .3 + .3 * u), rough: .5, thin: mix(.3, .035, u ** .8)}), bone);
    for (let i = 0; i < 40; i++) {const q = .4 + 6.6 * rnd(), a = rnd() * Math.PI * 2; s.spike([-q, bend(q), z * .012 * q * q], [-.45, Math.cos(a), Math.sin(a)], (.55 + rnd() * .9) * (1 - .06 * q), .012, TAN, bone);}
  }
}

/** Fore wings folded flat on the back and bent down over the flanks; under them the furled hind wings stick out behind. */
function wings(s: Sculpt, male: boolean) {
  for (const z of [-1, 1]) {
    const over = z > 0 ? .1 : 0, bone = z < 0 ? B.wingL : B.wingR; // the right wing lies on the left one
    s.sheet(34, 26, false, (u, v) => {
      const bend = smooth(.52, .74, v), length = 9.5 * (1 - .13 * smooth(.35, 1, v) - .16 * smooth(.2, 0, v) - .3 * smooth(.85, 1, v) * 0);
      const round = 1 - (1 - Math.sqrt(1 - clamp((u - .8) / .2) ** 2 * .92)) * .75; // rounded tip
      const wide = mix(2.16, 2.62, Math.sin(u * Math.PI * .7)) * mix(1, .82, u), across = clamp(v / .62), down = clamp((v - .62) / .38);
      const inner = -.42, zz = mix(inner, wide, across) * (1 - bend * 0) + .16 * Math.sin(down * Math.PI) + .05 * down;
      const crown = 6.32 - .1 * across * across - .62 * u * u - .22 * u - .42 * smooth(.09, 0, u), y = crown + over * (1 - across * .7) - .32 * smooth(.35, .62, v) - down * mix(1.7, 2.35, Math.sin(u * Math.PI * .8)) * (u > .8 ? round : 1);
      const middle = .32;
      return [2.55 - u * length, y - .1 * smooth(.9, 1, u), z * (middle + (zz - middle) * (across < 1 ? round : mix(round, 1, 0)))];
    }, (_, u, v) => ({c: blend([.95, .9, .82], [.62, .5, .38], .5 * smooth(.5, .7, v) + .25 * smooth(.2, 0, u)), rough: .42}), bone,
    (u, v) => [.01 + .94 * u, (male ? .505 : .005) + .49 * v]);
    s.sheet(30, 12, true, (u, v) => {
      // the fan lies folded along the back beneath the fore wing, and is furled to a point behind it
      const a = v * Math.PI * 2, x = mix(1.6, -11.6, u), furl = smooth(-3, -7, x), end = u === 0 || u === 1 ? .03 : 1;
      const wide = mix(1.05, mix(.5, .1, smooth(-7, -11.6, x)), furl) * end, thick = mix(.16, mix(.34, .08, smooth(-7, -11.6, x)), furl) * end;
      return [x, mix(5.62, 4.25, smooth(0, -11.6, x)) + Math.cos(a) * thick + .04 * end * Math.cos(a * 5), z * (mix(1.15, .52, furl) + Math.sin(a) * wide)];
    }, (_, u, v) => ({c: blend(blend(CREAM, TAN, .5), BROWN, .45 * (.5 + .5 * Math.cos(v * Math.PI * 10)) + .25 * u), rough: .42}), B.body);
  }
  if (male) return;
  // The female's egg needle: two slim valves with a spear tip.
  s.sheet(22, 8, true, (u, v) => {
    const q = u * 10.6, a = v * Math.PI * 2, r = (u === 0 || u === 1 ? .03 : .17) + .13 * bump(u, .93, .045);
    return [-8.3 - q, 3.35 + .0085 * q * q - .05 * q + Math.cos(a) * r, Math.sin(a) * r * .8];
  }, (_, u, v) => ({c: blend(blend(TAN, BROWN, .5), DARK, .4 + .5 * smooth(.8, 1, u) - .3 * bump(Math.sin(v * Math.PI * 2), 0, .2)), rough: .25, thin: .17}), B.abdomen2);
}

function limbs(s: Sculpt) {
  for (const side of ['L', 'R']) LEGS.forEach((leg, i) => {
    const z = side === 'L' ? -1 : 1, F = B[`femur${side}${i}`], T = B[`tibia${side}${i}`], A = B[`tarsus${side}${i}`], out = z; // +z of a leg's frame is its outer face on the right
    if (leg.hind) {
      const L = leg.femur;
      // The jumping thigh: deep and flat-sided at the root, waisted before the knee, with the herringbone of the muscle beneath.
      s.limb([[-.3, .5, .4], [.5, .85, .55], [L * .2, 1.28, .78], [L * .34, 1.42, .84], [L * .5, 1.2, .72], [L * .66, .82, .52], [L * .8, .5, .36], [L * .9, .38, .31], [L * .955, .47, .36], [L + .32, .3, .26]], F, (p, t, face) => {
        let c = blend(STRAW, CREAM, .35 * smooth(.2, -1, p[0]));
        const rib = Math.abs(((p[1] * 1.55 + Math.abs(p[0]) * 1.7) % 1) - .5) * 2, zone = smooth(.02, .12, t) * smooth(.78, .6, t) * smooth(.25, .7, face * out);
        c = blend(c, BROWN, .62 * zone * smooth(.55, .95, rib)); c = blend(c, BROWN, .5 * zone * bump(p[0], .05, .07));
        c = blend(c, BROWN, .55 * smooth(.55, 1.2, p[0]) * smooth(.8, .5, t)); c = blend(c, DARK, .8 * smooth(.9, .95, t));
        return {c, rough: .36};
      }, 54, 22);
      const t1 = leg.tibia;
      s.limb([[-.28, .26, .24], [.1, .36, .28], [.45, .24, .2], [t1 * .5, .21, .19], [t1 - .5, .22, .21], [t1, .3, .28]], T, (_, t) => ({c: blend(blend(STRAW, TAN, .4), DARK, .75 * smooth(.09, .01, t) + .25 * smooth(.8, 1, t)), rough: .4}), 20, 9);
      for (let k = 0; k < 6; k++) for (const w of [-1, 1]) s.spike([.12, t1 * (.3 + .115 * k), .13 * w], [.72, .55, .55 * w], .95, .075, blend(STRAW, DARK, .45), T);
      for (const [x, w, l] of [[.18, 1, 1.35], [.18, -1, 1.15], [0, 1, 1.7], [0, -1, 1.45], [-.18, 1, .9], [-.18, -1, .8]]) s.spike([x, t1 - .1, .16 * w], [x * 1.6, 1, .42 * w], l, .085, blend(STRAW, DARK, .4), T);
      for (let k = 0; k < 26; k++) {const a = rnd() * 6.28; s.spike([Math.cos(a) * .2, .6 + rnd() * (t1 - 1), Math.sin(a) * .18], [Math.cos(a), .7, Math.sin(a)], .3 + rnd() * .3, .014, BROWN, T);}
    } else {
      const a = leg.femur, t1 = leg.tibia;
      s.limb([[-.3, .34, .3], [.3, .5, .38], [a * .45, .56, .4], [a * .8, .42, .33], [a - .1, .36, .31], [a + .2, .22, .2]], F, (p, t) => ({c: blend(blend(STRAW, BROWN, .5 * bump(t, .62, .1) + .35 * bump(t, .3, .07)), DARK, .5 * smooth(.9, .98, t) + 0 * p[0]), rough: .4}), 20, 11);
      s.limb([[-.18, .2, .18], [.2, .28, .24], [t1 * .4, .24, .2], [t1 - .3, .21, .19], [t1, .24, .22]], T, (_, t) => ({c: blend(blend(STRAW, TAN, .3), BROWN, .5 * smooth(.12, 0, t) + .4 * bump(t, .5, .1)), rough: .42}), 14, 8);
      if (i === 0) s.ball([.0, .75, .2 * out], [.1, .34, .06], () => ({c: CREAM, rough: .2}), T, 6, 8); // the ear, a pale window below its knee
      for (const [x, w] of [[.12, 1], [.12, -1], [-.12, 1], [-.12, -1]]) s.spike([x, t1 - .08, .12 * w], [x * 3, 1, .5 * w], .62, .05, blend(TAN, DARK, .4), T);
      for (let k = 0; k < 22; k++) {const g = rnd() * 6.28, on = k % 2 ? F : T, l = k % 2 ? a : t1, r = k % 2 ? .38 : .2; s.spike([Math.cos(g) * r, .4 + rnd() * (l - .8), Math.sin(g) * r * .85], [Math.cos(g), .8, Math.sin(g)], .22 + rnd() * .22, .013, BROWN, on);}
    }
    // Foot: a long first joint, a tiny second, a slim third and two claws.
    const q = leg.tarsus, k = leg.hind ? 1.15 : 1;
    s.limb([[-.05, .13 * k, .12 * k], [q * .1, .17 * k, .15 * k], [q * .5, .14 * k, .13 * k], [q * .55, .09, .09], [q * .6, .12 * k, .14 * k], [q * .68, .08, .08], [q * .72, .1, .1], [q * .97, .1, .1], [q, .08, .08]], A, (_, t) => ({c: blend(TAN, BROWN, .25 + .5 * bump(t, .57, .05) + .3 * smooth(.85, 1, t)), rough: .45, thin: .12}), 20, 7);
    for (const w of [-1, 1]) s.spike([0, q - .05, .04 * w], [-.35, 1, .6 * w], .5, .045, DARK, A);
    if (leg.hind) for (const w of [-1, 1]) s.spike([.05, q * .5, .08 * w], [.1, 1, .4 * w], .5, .045, BROWN, A);
  });
}

function feelers(s: Sculpt) {
  const {bones, step} = FEELER, reach = bones * step;
  for (const side of ['L', 'R']) {
    const root = B[`feeler${side}0`];
    s.sheet(76, 5, true, (u, v) => {
      const x = u * reach, a = -v * Math.PI * 2, r = u === 0 ? .1 : x < .75 ? .24 : x < 1.1 ? .16 : mix(.105, .03, (u - .04) / .96); // scape, pedicel, then the whip
      return [x, Math.cos(a) * r, Math.sin(a) * r];
    }, (p, u) => ({c: p[0] < 1.1 ? blend(STRAW, BROWN, .3) : blend(TAN, DARK, .35 + .3 * (.5 + .5 * Math.sin(u * 240)) + .15 * u), rough: .5, thin: p[0] < 1.1 ? 0 : mix(.105, .03, u)}),
    p => {const k = clamp(p[0] / step - .5, 0, bones - 1), i = Math.min(bones - 2, Math.floor(k)); return [root + i, root + i + 1, clamp(k - i)];});
  }
}

/** Vein maps of both kinds of fore wing: colour, and height for relief. Lower half female, upper half male; a white strip for the rest of the body. */
function wingSheet() {
  const W = 1024, H = 512, make = () => {const c = document.createElement('canvas'); c.width = W; c.height = H; return c;}, colour = make(), relief = make(), g = colour.getContext('2d')!, h = relief.getContext('2d')!;
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); h.fillStyle = '#808080'; h.fillRect(0, 0, W, H);
  const span = W * .955;
  for (const male of [false, true]) {
    // Canvas rows run from the top; the texture's v from the bottom.
    const y0 = male ? 0 : H / 2, Y = (v: number) => y0 + H / 2 * (1 - v), X = (u: number) => W * .01 + W * .94 * u, bent = .6;
    g.save(); g.beginPath(); g.rect(0, y0, span, H / 2); g.clip(); h.save(); h.beginPath(); h.rect(0, y0, span, H / 2); h.clip();
    const ground = g.createLinearGradient(0, Y(0), 0, Y(1)); ground.addColorStop(0, '#a67a48'); ground.addColorStop(.52, '#b98c55'); ground.addColorStop(.62, '#dcb87f'); ground.addColorStop(.7, '#8a6238'); ground.addColorStop(1, '#6d4a29');
    g.fillStyle = ground; g.fillRect(0, y0, span, H / 2);
    for (let i = 0; i < 900; i++) {g.fillStyle = rnd() < .5 ? 'rgba(60,34,14,.10)' : 'rgba(235,205,150,.09)'; const r = 2 + rnd() * 9; g.beginPath(); g.ellipse(rnd() * span, y0 + rnd() * H / 2, r * 1.8, r, 0, 0, 7); g.fill();}
    const vein = (pts: [number, number][], w: number, strength = 1) => {
      for (const [c, style, width] of [[h, `rgba(255,255,255,${.75 * strength})`, w * 1.6], [g, `rgba(52,27,10,${.8 * strength})`, w], [g, `rgba(222,178,112,${.35 * strength})`, w * .35]] as [CanvasRenderingContext2D, string, number][]) {
        c.strokeStyle = style; c.lineWidth = width; c.lineCap = 'round'; c.beginPath(); pts.forEach(([u, v], i) => {if (!i) c.moveTo(X(u), Y(v)); else {const [pu, pv] = pts[i - 1]; c.quadraticCurveTo(X(pu), Y(pv), X((pu + u) / 2), Y((pv + v) / 2));}}); const e = pts[pts.length - 1]; c.lineTo(X(e[0]), Y(e[1])); c.stroke();
      }
    };
    // Side of the wing: slanting parallel veins from the bend down to the margin, and a net between them.
    vein([[0, bent], [.3, bent + .01], [.7, bent], [.97, bent - .06]], 7); vein([[0, bent + .05], [.4, bent + .07], [.97, bent + .04]], 4);
    for (let i = 0; i < 13; i++) {const u = -.12 + i * .088; vein([[u, bent + .04], [u + .1, bent + .16], [u + .24, .985]], 3);}
    for (let i = 0; i < 150; i++) {const u = rnd(), v = bent + .08 + rnd() * .3; vein([[u, v], [u + .012, v - .035]], 1.3, .55);}
    if (male) {
      // The singer's wing: file across the root, slanting harp strings, the clear round mirror, cells beyond it.
      vein([[.05, .02], [.16, .1], [.21, .28], [.2, .46], [.12, .58]], 7); // file vein
      for (let i = 0; i < 5; i++) vein([[.24 + i * .035, .08 + i * .04], [.3 + i * .05, .22 + i * .05], [.33 + i * .06, .36 + i * .04], [.3 + i * .075, .56]], 3.4);
      vein([[.2, .03], [.45, .04], [.62, .1]], 4.5); vein([[.58, .55], [.6, .42], [.56, .3], [.6, .16]], 4);
      g.save(); g.fillStyle = 'rgba(240,214,164,.38)'; g.beginPath(); g.ellipse(X(.69), Y(.3), W * .088, H * .095, 0, 0, 7); g.fill(); g.restore();
      const ring = (ru: number, rv: number, a0: number, a1: number, w: number) => vein(Array.from({length: 26}, (_, i) => {const a = mix(a0, a1, i / 25); return [.69 + Math.cos(a) * ru, .3 + Math.sin(a) * rv] as [number, number];}), w);
      ring(.095, .2, 0, 6.28, 4.6); vein([[.655, .12], [.7, .22], [.69, .36], [.65, .47]], 3.4);
      for (let i = 0; i < 7; i++) vein([[.77 + i * .012, .06 + i * .075], [.86, .05 + i * .08], [.99, .1 + i * .062]], 2.6);
      for (let i = 0; i < 60; i++) {const u = .79 + rnd() * .2, v = .05 + rnd() * .5; vein([[u, v], [u + .006, v + .05]], 1.5, .6);}
      for (let i = 0; i < 40; i++) {const u = rnd() * .2, v = .05 + rnd() * .5; vein([[u, v], [u + .02, v + .03]], 1.3, .5);}
    } else {
      // The mute wing: even slanting veins over the back, joined by a fine irregular ladder.
      const line = (i: number, u: number): number => .02 + i * .062 + .1 * (u - .4) + .012 * Math.sin(u * 11 + i);
      for (let i = -1; i < 10; i++) vein(Array.from({length: 12}, (_, k) => [k / 11, Math.min(bent - .02, line(i, k / 11))] as [number, number]), 3.4);
      for (let i = -1; i < 9; i++) for (let u = rnd() * .04; u < 1; u += .028 + rnd() * .03) {const a = line(i, u), b = line(i + 1, u + .008); if (b < bent - .02) vein([[u, a], [u + .008, b]], 1.7, .7);}
    }
    // darker towards the root, a pale worn edge at the tip
    const f = g.createLinearGradient(X(0), 0, X(1), 0); f.addColorStop(0, 'rgba(40,20,8,.35)'); f.addColorStop(.25, 'rgba(40,20,8,0)'); f.addColorStop(.92, 'rgba(230,200,150,0)'); f.addColorStop(1, 'rgba(230,200,150,.25)'); g.fillStyle = f; g.fillRect(0, y0, span, H / 2);
    g.restore(); h.restore();
  }
  const texture = (c: HTMLCanvasElement, srgb: boolean) => {const t = new THREE.CanvasTexture(c); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; return t;};
  return {map: texture(colour, true), bumpMap: texture(relief, false)};
}

export interface CricketUniforms {uTint: {value: THREE.Color}; uJaws: {value: number}; uPixel: {value: number}}
export interface CricketShape {male: THREE.BufferGeometry; female: THREE.BufferGeometry; material: THREE.Material; uniforms: CricketUniforms; shade: {geometry: THREE.BufferGeometry; material: THREE.Material}}

function sculpt(male: boolean) {
  seed = 7; const s = new Sculpt(); trunk(s); wings(s, male); limbs(s); feelers(s); return s.geometry();
}
export function cricketGeometry(male: boolean) {return sculpt(male);}

/** A soft dark patch laid on the ground beneath something small, `size` by `depth` mm and `ahead` of the middle: blots given as x, y, half-width, half-height and darkness on a sheet of 128 by 64. */
export function contactShade(blots: number[][], size: number, depth: number, ahead = 0) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64;
  const g = c.getContext('2d')!, blot = (x: number, y: number, rx: number, ry: number, dark: number) => {
    g.save(); g.translate(x, y); g.scale(rx, ry); const f = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (const [at, k] of [[0, 1], [.35, .82], [.65, .36], [1, 0]]) f.addColorStop(at, `rgba(0,0,0,${dark * k})`); g.fillStyle = f; g.fillRect(-1, -1, 2, 2); g.restore();
  };
  for (const [x, y, rx, ry, dark] of blots) blot(x, y, rx, ry, dark);
  const map = new THREE.CanvasTexture(c), geometry = new THREE.PlaneGeometry(size * MM, depth * MM).rotateX(-Math.PI / 2); geometry.translate(ahead * MM, .22 * MM, 0);
  return {geometry, material: new THREE.MeshBasicMaterial({map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, toneMapped: false})};
}

/** Something small and the shade beneath it as they are drawn, though not the thing itself: for their shaders to be made ahead. */
export function sample(look: {geometry: THREE.BufferGeometry; material: THREE.Material; shade: CricketShape['shade']}, bones: boolean) {
  const all = new THREE.Group(), body = bones ? new THREE.SkinnedMesh(look.geometry, look.material) : new THREE.Mesh(look.geometry, look.material);
  // (One bone will do; but three must not go looking for the others to find out how large it is.)
  if (body instanceof THREE.SkinnedMesh) {body.bind(new THREE.Skeleton([new THREE.Bone()])); body.boundingSphere = new THREE.Sphere();}
  body.castShadow = true; return all.add(body, new THREE.Mesh(look.shade.geometry, look.shade.material));
}

/** The shared sculpt and shell: made once, for every cricket. */
export function cricketShape(): CricketShape {
  const uniforms: CricketUniforms = {uTint: {value: new THREE.Color(1, 1, 1)}, uJaws: {value: -1}, uPixel: {value: 0}};
  const material = new THREE.MeshPhysicalMaterial({vertexColors: true, ...wingSheet(), bumpScale: 1.1, roughness: 1, clearcoat: .2, clearcoatRoughness: .38, side: THREE.DoubleSide});
  asShell(material, uniforms, 'cricket-v1');
  return {male: sculpt(true), female: sculpt(false), material, uniforms, shade: contactShade([[66, 32, 46, 17, .62], [48, 20, 32, 8, .22], [48, 44, 32, 8, .22], [88, 32, 26, 15, .3]], 26, 15, -1.5)};
}

/** Makes a material an insect's shell: mottled and finely pitted, thin parts kept visible from afar, and cut off at the dragon's lips. */
export function asShell(material: THREE.Material, uniforms: CricketUniforms, key: string) {
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>
attribute vec2 aux; uniform float uPixel; varying float vRough; varying vec3 vShell; varying float vAlong;`)
      .replace('#include <skinning_vertex>', `#include <skinning_vertex>
vRough = aux.x; vShell = position * 1000.0; vAlong = transformed.x;
// Feelers are finer than a pixel from across the room: they keep about half a pixel, within reason, or they would break up.
if (aux.y > 0.0) {float px = uPixel * -(modelViewMatrix * vec4(transformed, 1.0)).z; transformed += objectNormal * clamp(px * 0.28 - aux.y, 0.0, 0.00022);}`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
uniform vec3 uTint; uniform float uJaws; varying float vRough; varying vec3 vShell; varying float vAlong;
float h31(vec3 p) {p = fract(p * 0.3183 + vec3(0.71, 0.113, 0.419)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z));}
float grain(vec3 p) {vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z);}`)
      // What the dragon has drawn into its mouth is out of sight.
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vAlong < uJaws) discard;')
      .replace('#include <color_fragment>', `#include <color_fragment>
float fine = 1.0 - smoothstep(0.05, 0.3, length(fwidth(vShell)));
float mottle = grain(vShell * 2.3), pits = grain(vShell * 9.0);
diffuseColor.rgb *= uTint * (0.8 + 0.4 * mottle) * (1.0 - 0.3 * fine * smoothstep(0.62, 0.85, pits));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vRough + 0.16 * (mottle - 0.5) + 0.1 * (1.0 - fine), 0.08, 1.0);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ // the shell is finely pitted
  float hh = pits * 0.000008 * fine; vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx);
  float det = dot(sx, r1); vec3 grad = sign(det) * (dFdx(hh) * r1 + dFdy(hh) * r2);
  if (abs(det) > 1e-14) normal = normalize(abs(det) * normal - grad);
}`);
  };
  material.customProgramCacheKey = () => key;
}
