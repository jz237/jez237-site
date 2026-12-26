// Paper Sky: a long festival dragon of folded red paper swims through the open air below the islands. When a marble comes
// home it sails over the finish, and a pleated rainbow opens in its wake.
import { THREE, U, quality } from '../../view/kit.mjs'; import { Fold, shade, blend } from '../papersky/fold.mjs'; import { craft, PAL as P } from '../papersky/paper.mjs'; import { rng } from '../../sim/math.mjs';
import { attribute, cos, sin, uniform, vec3 } from 'three/tsl'; import { Many, ease, TAU, finishOf, flight } from './parts.mjs';
const N = 26, GAP = 0.86, RAIN = [P.red, P.coral, P.mustard, P.sage, P.teal, 0x4a6fb0, P.plum];
/** One pleat of the body, along +x: a folded ring with a crest above and a cream belly. */
function pleatFold() {
  const f = new Fold(), K = 10, ring = (x, r) => Array.from({ length: K }, (_, k) => { const a = ((k + 0.5) / K) * TAU; return [x, Math.sin(a) * r * 1.05, Math.cos(a) * r * 0.9]; }), A = ring(-0.5, 0.58), B = ring(0, 0.86), C = ring(0.5, 0.58);
  for (const [a, b, dark] of [[A, B, 1], [B, C, 0.86]]) for (let k = 0; k < K; k++) { const j = (k + 1) % K, low = Math.sin(((k + 1) / K) * TAU) < -0.55, side = Math.abs(Math.sin(((k + 1) / K) * TAU)) < 0.4; f.poly([a[k], b[k], b[j], a[j]], shade(low ? 0xffe9bd : side ? P.coral : P.red, dark)); }
  f.cut([[-0.42, 0.7], [0.36, 0.82], [-0.36, 1.62]], 0.05, P.mustard); for (const s of [-1, 1]) f.poly(s > 0 ? [[0.05, -0.1, 0.8], [-0.62, -0.42, 1.25], [-0.3, 0.12, 0.8]] : [[-0.3, 0.12, -0.8], [-0.62, -0.42, -1.25], [0.05, -0.1, -0.8]], P.mustard); return f;
}
function headFold() {
  const f = new Fold(), quad = (x, w, h, y = 0) => [[x, y + h, w * 0.6], [x, y + h * 0.1, w], [x, y - h, w * 0.7], [x, y - h, -w * 0.7], [x, y + h * 0.1, -w], [x, y + h, -w * 0.6]], S = [quad(-0.6, 0.72, 0.72), quad(0.35, 1.05, 1.0, 0.18), quad(1.15, 0.82, 0.62, 0.12), quad(2.35, 0.62, 0.4, 0.02), quad(2.8, 0.42, 0.26, 0.05)];
  for (let j = 0; j < S.length - 1; j++) for (let k = 0; k < 6; k++) { const i = (k + 1) % 6; f.poly([S[j][k], S[j + 1][k], S[j + 1][i], S[j][i]], k === 2 ? 0xffe9bd : k === 5 ? blend(P.red, P.mustard, j > 1 ? 0.35 : 0) : shade(P.red, k % 2 ? 1 : 0.88)); } f.poly(S.at(-1), P.coral); f.poly([...S[0]].reverse(), P.red);
  for (const s of [-1, 1]) { f.cut([[0.75, 0.75], [1.42, 0.72], [1.3, 1.12], [0.95, 1.2]], 0.06, 0xfffaf0, 0xfffaf0, { at: [0, 0, s * 0.72] }); f.cut([[1.05, 0.8], [1.3, 0.8], [1.26, 1.02], [1.06, 1.04]], 0.1, 0x2b2038, 0x2b2038, { at: [0, 0, s * 0.74] }); // eyes that look where it is going
    f.line([[0.35, 1.0, s * 0.45], [-0.25, 1.75, s * 0.7], [-1.05, 2.05, s * 0.85]], 0.09, 0xfff3d8); f.rod([-0.25, 1.75, s * 0.7], [-0.15, 2.35, s * 0.95], 0.07, 0xfff3d8, { r1: 0.02 }); // antlers
    f.line([[2.6, 0.15, s * 0.45], [2.75, 0.55, s * 1.15], [2.1, 0.5, s * 1.75], [1.4, 0.75, s * 2.1]], 0.045, P.mustard); f.rod([2.5, 0.36, s * 0.25], [2.72, 0.52, s * 0.25], 0.14, P.mustard, { cap: true }); // whiskers and nostrils
    for (let k = 0; k < 5; k++) { const a = -0.9 + k * 0.42, c = k % 2 ? P.mustard : P.coral, t = [0, 0.1 + Math.sin(a) * 0.7, s * (0.75 + 0.2 * Math.cos(a))], e = [-1.5 - (k % 2) * 0.3, 0.1 + Math.sin(a) * 1.5, s * (1.35 + 0.5 * Math.cos(a))]; f.poly([[0.35, t[1] - 0.16, t[2]], [0.35, t[1] + 0.2, t[2]], e], c); } } // mane
  const jaw = [quad(0.5, 0.6, 0.14, -0.72), quad(2.3, 0.45, 0.1, -0.86)]; for (let k = 0; k < 6; k++) { const i = (k + 1) % 6; f.poly([jaw[0][k], jaw[1][k], jaw[1][i], jaw[0][i]], k === 5 ? 0xf4a4a0 : P.red); } f.poly(jaw[1], P.coral); f.cut([[0.7, -1.7], [1.3, -0.85], [0.5, -0.85]], 0.05, P.mustard); return f;
}
const tailFold = () => { const f = new Fold(); for (let k = 0; k < 7; k++) { const a = (k - 3) * 0.3, L = 2.6 - Math.abs(k - 3) * 0.3; f.poly([[0.3, 0, 0], [-L * Math.cos(a + 0.13) * 0.6, L * Math.sin(a + 0.13) * 0.6, 0.1], [-L * Math.cos(a), L * Math.sin(a), 0], [-L * Math.cos(a - 0.13) * 0.6, L * Math.sin(a - 0.13) * 0.6, -0.1]], k % 2 ? P.mustard : P.red); } return f; };
/** Seven pleated bows. aFx.x is how far round the bow a corner sits; open 0..1 fans them out from the left. */
function bowFold(R, w) {
  const f = new Fold(), K = 40, at = (r, k, z) => { const a = (k / K) * Math.PI; return [-Math.cos(a) * r, Math.sin(a) * r, z + (k % 2 ? 0.2 : 0)]; };
  RAIN.forEach((c, i) => { const r1 = R - i * w, r0 = r1 - w * 1.04, z = i * 0.13; for (let k = 0; k < K; k++) { const a = k / K, b = (k + 1) / K; f.poly([at(r0, k, z), at(r0, k + 1, z), at(r1, k + 1, z), at(r1, k, z)], shade(c, k % 2 ? 1 : 0.9), [[a, 0, 0, 0], [b, 0, 0, 0], [b, 0, 0, 0], [a, 0, 0, 0]]); } }); return f;
}
export function dragon(course, kit, S) {
  const G = new THREE.Group(), R = rng('dragon' + course.id), g = finishOf(course, S), paper = craft(kit, { xray: false, thin: 0.9 }), body = new Many(kit, pleatFold().geometry(kit), paper, N), head = kit.mesh(headFold().geometry(kit), paper), tail = kit.mesh(tailFold().geometry(kit), paper); for (const o of [head, tail]) { o.frustumCulled = false; o.rotation.order = 'YZX'; } G.add(body.object, head, tail);
  const open = uniform(0), size = Math.min(6.6, Math.max(5.8, g.r + 3.6)), bow = kit.mesh(bowFold(size, 0.42).geometry(kit), craft(kit, { xray: false, thin: 0.5, motion: (p, fx) => { const a = fx.x.mul(Math.PI).mul(open.oneMinus()), c = cos(a), s = sin(a); return vec3(p.x.mul(c).sub(p.y.mul(s)), p.x.mul(s).add(p.y.mul(c)), p.z); } })); bow.frustumCulled = false; bow.visible = false; bow.position.set(g.x - 4.3, g.y - 1.6, g.z - 4.3); bow.rotation.y = Math.PI / 4; G.add(bow);
  // a flight: straight on at one height, from far on one side to far on the other, weaving as it goes
  const w = { on: false, d: 0, wait: 1.5, x: 0, y: 0, z: 0, dx: 1, dz: 0, home: false }, HALF = 22, one = [0, 0, 0], two = [0, 0, 0];
  const where = (d, time, o) => { const side = Math.sin(d * 0.27) * 1.7, bump = w.home ? 9.1 * Math.exp(-((d / 6.6) ** 4)) - 4.4 : Math.sin(d * 0.19 + 1) * 1.1; o[0] = w.x + w.dx * d - w.dz * (w.home ? 0 : side); o[1] = w.y + bump + Math.sin(d * 0.5 - time * 1.4) * 0.16; o[2] = w.z + w.dz * d + w.dx * (w.home ? 0 : side); return o; };
  const place = (d, time) => where(d, time, one) && where(d + 0.4, time, two), turn = () => { const x = two[0] - one[0], y = two[1] - one[1], z = two[2] - one[2]; yaw = Math.atan2(-z, x); up = Math.atan2(y, Math.hypot(x, z)); }; let yaw = 0, up = 0;
  return { object: G, w, finish() { w.home = w.on = true; w.dx = Math.SQRT1_2; w.dz = -Math.SQRT1_2; w.x = bow.position.x; w.y = g.y + size - 5.2; w.z = bow.position.z; w.d = -13; }, update(dt, { time, info }, t, grown) {
    if (t < 0 && w.home) { w.home = w.on = false; w.wait = 2; }
    bow.visible = t >= 0; if (t >= 0) open.value = ease((t - 0.25) / 1.25);
    if (!w.on) { body.object.visible = head.visible = tail.visible = false; if ((w.wait -= dt) > 0 || grown < 1) return; w.wait = 1; if (!flight(S, R, w, info[0].pos, course.bounds.min[1] - 14, { from: 40, to: 24 })) return; w.on = true; w.home = false; w.d = -HALF; }
    w.d += dt * (w.home ? 12 : 7.5); if (w.d > HALF + N * GAP + 12) { w.on = false; w.wait = w.home ? 1e9 : 1 + R() * 2; return; }
    body.object.visible = head.visible = tail.visible = true; place(w.d, time); turn(); head.position.set(one[0], one[1] + 0.2, one[2]); head.rotation.set(Math.sin(time * 1.9) * 0.1, yaw + Math.sin(time * 1.3) * 0.12, up);
    for (let i = 0; i < N; i++) { const d = w.d - 0.75 - i * GAP, k = i / N, s = 1.02 * (1 - k ** 3 * 0.62); place(d, time); turn(); body.put(i, one[0], one[1], one[2], yaw, up, Math.sin(d * 0.5) * 0.12, s * Math.min(1.7, 1 / Math.cos(up)), s, s); } body.done();
    place(w.d - 0.75 - N * GAP, time); turn(); tail.position.set(one[0], one[1], one[2]); tail.rotation.set(Math.sin(time * 3) * 0.3, yaw, up + Math.sin(time * 2.4) * 0.2);
  } };
}
