// The bee's joints and habits: film.py's pose solver, in millimetres inside its own frame.
import { mm, T, Sc, cols, rot, RX, RY, RZ, col, xf, xd, inv, norm, cross, dot, len, add, sub, mul, lerp3, mix, sm, clamp, wob } from './math.js';
export const LEGS = ['0-1', '01', '1-1', '11', '2-1', '21'], WINGS = ['fore-1', 'hind-1', 'fore1', 'hind1'];
const TUCK = [[5.6, 3.1, -5.2], [-1.2, 4.6, -7.0], [-9.4, 3.7, -6.6]], side = (L) => +L.slice(1);
const tri = (v, n) => { const x = norm(v), z = norm(sub(n, mul(x, dot(n, x)))); return cols(x, cross(z, x), z); }, tr = (m) => [m[0], m[4], m[8], 0, m[1], m[5], m[9], 0, m[2], m[6], m[10], 0, 0, 0, 0, 1];
export class Pose { constructor() { this.head = [0, 0, 0]; this.ant = { '-1': [0, 0], 1: [0, 0] }; this.fla = { '-1': 0, 1: 0 }; this.abd = [0, 0]; this.prob = 0; this.man = 0; this.feet = {}; this.tar = {}; this.wind = 0; this.bal = 0; this.sweep = 2.62; this.up = .26; this.flap = 0; this.spread = 0; } }
export function alive(P, t, k = 1) {
  P.abd = [.035 * k * Math.sin(t * 7) + .02 * wob(t, 1), .03 * wob(t, 2, .7)]; P.head = [.10 * k * wob(t, 5, .9), .05 * k * wob(t, 6, 1.1), .05 * k * wob(t, 7, .8)]; for (const s of [-1, 1]) { P.ant[s] = [.30 * k * wob(t, 20 + s, 1.7), .28 * k * wob(t, 24 + s, 1.5)]; P.fla[s] = .35 * k * wob(t, 28 + s, 2.1); }
  P.man = .1 * Math.max(0, wob(t, 33, 2)); const b = t * 5, n = Math.floor(b); P.wind = -.12 * (n + sm(0, .35, b - n)); P.bal = 1.7 * Math.sin(Math.PI * b); return P;
}
export function feed(P, t) { alive(P, t, .8); P.head = [.16 * wob(t, 40, 1.3), .14 + .11 * Math.sin(t * 5.2) + .06 * wob(t, 41, 2), .10 * wob(t, 42, 1.1)]; P.prob = -.25 + .18 * Math.sin(t * 5.2 + .8); P.abd = [.05 * Math.sin(t * 8) + .05, .06 * wob(t, 43, .8)]; return P; }
export function groom(P, t, k, s = 1) { const L = `0${s}`, w = t * 9; P.feet[L] = lerp3(P.feet[L], [9.3 + .7 * Math.sin(w), s * (2.35 + .35 * Math.cos(w)), .1 + 1.9 * Math.sin(w)], k); P.tar[L] = -1.1 * k; P.head = [P.head[0] + s * .10 * k, P.head[1] + .12 * k, P.head[2] + s * .30 * k]; P.ant[s][0] += .35 * k; P.fla[s] += .5 * k; }
export function tuck(P, t, k) { for (const L of LEGS) { const l = +L[0], s = side(L), [x, y, z] = TUCK[l], q = [x + .3 * wob(t, 70 + s, 2), s * y, z + .5 * wob(t, 72 + l, 2)]; P.feet[L] = P.feet[L] ? lerp3(P.feet[L], q, k) : q; P.tar[L] = mix(0, [-.2, .55, .95][l], k); } return P; }
export class Rig {
  constructor(J) { this.J = J; this.piv = Object.fromEntries(J.bones.map((b, i) => [b, J.piv[i]])); this.ix = Object.fromEntries(J.bones.map((b, i) => [b, i])); }
  // Pose and the bee's place (metres) → a matrix for every joint
  solve(P, W0, out = {}) {
    const W = mm(W0, Sc(.001)), pv = this.piv, ax = this.J.axis, about = (n, R, par) => mm(par, T(pv[n]), R); out.body = W; const [y, p, r] = P.head; out.head = about('head', mm(RZ(y), RY(p), RX(r)), W); const Hl = mm(out.head, T(pv.head, -1));
    for (const s of [-1, 1]) { const [a, b] = P.ant[s]; out[`ant${s}`] = about(`ant${s}`, mm(RZ(s * b), RY(a)), Hl); const Al = mm(out[`ant${s}`], T(pv[`ant${s}`], -1)); out[`fla${s}`] = about(`fla${s}`, mm(RY(P.fla[s]), RZ(s * P.fla[s] * .3)), Al); out[`man${s}`] = about(`man${s}`, RX(s * P.man), Hl); }
    out.prob = about('prob', RY(P.prob), Hl); out.abd = about('abd', mm(RY(P.abd[0]), RZ(P.abd[1])), W); for (const [g, k] of [['g0', 1], ['g1', -40 / 28], ['g2', -40 / 32], ['g3', -40 / 24]]) out[g] = about(g, rot(P.wind * k, ax), W); out.bal = about('bal', rot(P.bal, ax), W);
    for (const L of LEGS) {
      const [C0, K0, A0, F0] = this.J.legs[L], F = P.feet[L] || F0, s = side(L), Rt = RY(P.tar[L] || 0); let A = add(F, xd(Rt, sub(A0, F0))); const l1 = len(sub(K0, C0)), l2 = len(sub(A0, K0)), v = sub(A, C0), d = clamp(len(v), Math.abs(l1 - l2) + .05, l1 + l2 - .02), u = norm(v); A = add(C0, u, d);
      let pole = [(K0[0] - C0[0]) * .12, s * .55, 1]; pole = norm(sub(pole, mul(u, dot(pole, u)))); const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), K = add(add(C0, u, a), pole, Math.sqrt(Math.max(0, l1 * l1 - a * a))), N0 = cross(sub(A0, C0), sub(K0, C0)), N1 = cross(sub(A, C0), sub(K, C0));
      out[`fem${L}`] = mm(W, T(C0), tri(sub(K, C0), N1), tr(tri(sub(K0, C0), N0))); out[`tib${L}`] = mm(W, T(K), tri(sub(A, K), N1), tr(tri(sub(A0, K0), N0))); out[`tar${L}`] = mm(W, T(A), Rt);
    }
    return out;
  }
  wings(P, W0, phase, out) {
    const W = mm(W0, Sc(.001)), g = Math.max(P.flap, P.spread); for (const s of [-1, 1]) for (const [nm, dsw, dup, lag] of [['fore', 0, 0, 0], ['hind', .20, -.16, .35]]) {
      const c = Math.sin(phase - lag), q = Math.cos(phase - lag), sw = mix(P.sweep + dsw, 1.62 + dsw * 1.2 + .16 * q, g), el = mix(P.up + dup, .22 + .95 * c * P.flap, g), tw = P.flap * .62 * q, span = [Math.cos(sw) * Math.cos(el), s * Math.sin(sw) * Math.cos(el), Math.sin(el)]; let lead = [1, s * .35, 0]; lead = mul(norm(sub(lead, mul(span, dot(lead, span)))), s);
      out[`${nm}${s}`] = mm(W, T(this.piv[`${nm}${s}`]), rot(-s * tw, span), cols(span, lead, cross(span, lead))); }
    return out;
  }
}
export function flying(p, v, bank = 0, up = .2) { const h = norm([v[0], v[1], v[2] * .45]), x = norm(add(h, [0, 0, 1], up)), y = norm(cross([0, 0, 1], x)), z = cross(x, y); return mm(cols(x, y, z, p), RX(bank)); }
export const toBee = (W, F) => mul(xf(inv(W), F), 1000);
