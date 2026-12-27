// The Mute: folded paper that moves by folding. Every pose is worked out with real hinges on the CPU, once, and baked
// into one texture (8 steps of an idle loop x 4 steps of an act); the GPU blends between poses. All of them share one
// material and one draw per kind, however many are in the sky.
//
//   const mutes = createMutes(stage); scene.add(mutes.object3d)
//   each frame: mutes.begin(); mutes.put('hush', {x, y, z, heading, scale, idle, act, life, crack, flash, ...}); mutes.end();
import * as THREE from '../vendor/three-bellwether.min.js';
import { noise4, seeded, gridLine } from './noise.js';
import { crackLines } from './shipmodel.js';
const { TSL } = THREE;
const { Fn, If, Discard, vec2, vec3, vec4, float, int, ivec2, uniform, attribute, textureLoad, mix, smoothstep, clamp, max, min, pow, dot, cross, length, normalize, sin, cos, fract, floor, select, reflect,
  positionLocal, positionWorld, positionGeometry, cameraPosition, cameraProjectionMatrix, cameraViewMatrix, modelWorldMatrix, color, varying, screenCoordinate, dFdx, dFdy } = TSL;

const PAPER = 0, MIRROR = 1, HOLLOW = 2, HEART = 3, STAFF = 4;
const IDLE = 8, ACT = 4, TAU = Math.PI * 2, mixN = (a, b, t) => a + (b - a) * t, sat = x => Math.min(1, Math.max(0, x));

// ---- folding tools: points are [x, y, z]; x is forward, y up -----------------------------------------------------------
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], lerp3 = (a, b, t) => [mixN(a[0], b[0], t), mixN(a[1], b[1], t), mixN(a[2], b[2], t)];
class Paper {
  constructor() { this.p = []; this.b = []; this.x = []; }
  /** One facet. e: which of its edges ab, bc, ca are real creases or borders. ao: how open each corner is to the light. */
  tri(a, b, c, { k = PAPER, e = [1, 1, 1], ao = 1 } = {}) {
    this.p.push(a, b, c); const A = Array.isArray(ao) ? ao : [ao, ao, ao], hide = e.map(v => v ? 0 : 1);
    // barycentric distance to edges bc, ca, ab; an edge that is not a crease is pushed out of reach
    this.b.push([1 + hide[1], hide[2], hide[0], k], [hide[1], 1 + hide[2], hide[0], k], [hide[1], hide[2], 1 + hide[0], k]); this.x.push(A[0], A[1], A[2]);
  }
  /** Corners in order round the edge. fold: show the diagonal a-c as a crease. */
  quad(a, b, c, d, { k = PAPER, fold = 0, e = [1, 1, 1, 1], ao = 1 } = {}) { const A = Array.isArray(ao) ? ao : [ao, ao, ao, ao]; this.tri(a, b, c, { k, e: [e[0], e[1], fold], ao: [A[0], A[1], A[2]] }); this.tri(a, c, d, { k, e: [fold, e[2], e[3]], ao: [A[0], A[2], A[3]] }); }
  /** A band of diamonds between two rings of n points; the second is turned by half a step. */
  diamonds(r0, r1, odd, o = {}, ao0 = 1, ao1 = 1) { const n = r0.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (odd) { this.tri(r0[i], r0[j], r1[j], { ...o, ao: [ao0, ao0, ao1] }); this.tri(r0[i], r1[j], r1[i], { ...o, ao: [ao0, ao1, ao1] }); } else { this.tri(r0[i], r0[j], r1[i], { ...o, ao: [ao0, ao0, ao1] }); this.tri(r0[j], r1[j], r1[i], { ...o, ao: [ao0, ao1, ao1] }); } } }
  cap(ring, c, o) { ring.forEach((p, i) => this.tri(p, ring[(i + 1) % ring.length], c, o)); }
}
const ring = (n, r, y, off = 0, alt = 0) => Array.from({ length: n }, (_, i) => { const a = (i + off) / n * TAU, q = r * (i % 2 ? 1 - alt : 1); return [Math.cos(a) * q, y, Math.sin(a) * q]; });

// ---- the company -----------------------------------------------------------------------------------------------------
const MODELS = {
  // A scrap that flies: four wings on a creased back.
  mote(P, t, a, elite) {
    const beat = s => mixN(.16 + .6 * Math.sin(t - s), 1.25, a);
    const N = [1.45, .02, 0], C = [.15, .34, 0], T = [-1.35, .16, 0], B = [.1, -.26, 0];
    for (const s of [-1, 1]) {
      const W = [.15, .02, s * .2]; P.tri(N, C, W); P.tri(C, T, W); P.tri(N, W, B, { ao: .6 }); P.tri(W, T, B, { ao: .6 });
      const wing = (x0, x1, lag, len, sweep, out) => {
        const f = beat(lag), g = f + out * Math.cos(t - lag - .5) * (1 - a), d1 = [0, Math.sin(f), Math.cos(f) * s], d2 = [0, Math.sin(g), Math.cos(g) * s], F = [x0, .1, s * .08], K = [x1, .1, s * .08];
        const E1 = add(add(F, d1, len * .72), [-sweep * .35, 0, 0]), E2 = add(add(K, d1, len * .66), [-sweep * .7, 0, 0]), M = lerp3(E1, E2, .5), tip = add(add(M, d2, len * .95), [-sweep * .8, 0, 0]);
        P.tri(F, E1, E2, { ao: [.55, 1, 1] }); P.tri(F, E2, K, { ao: [.55, 1, .55] }); P.tri(E1, tip, M); P.tri(M, tip, E2);
      };
      wing(.95, -.2, 0, 1.25, .75, .55); wing(-.25, -1.05, .9, elite ? 1.1 : .85, .85, .45);
      if (elite) { wing(1.15, .75, -.7, .7, .2, .4); const f = beat(1.4); P.tri([-1.1, .1, s * .06], [-2.9, .1 + Math.sin(f) * .8, s * (.95 + .2 * Math.sin(t))], [-1.3, .05, s * .3]); P.tri([1.35, .06, s * .04], [2.35, .5 + .1 * Math.sin(t * 2), s * .75], [1.25, .06, s * .16]); }
    }
  },
  // A lantern with nothing inside. The petals round its mouth fall open when it breathes silence out.
  hush(P, t, a, elite) {
    const n = elite ? 12 : 10, K = 6, b = .5 + .5 * Math.sin(t), H = 2.15 * (1 - .1 * b) * (1 - .22 * a), rings = [];
    for (let k = 0; k <= K; k++) { const u = k / K, r = (Math.sin(Math.PI * (u * .8 + .12)) ** .7) * (.98 + .07 * b + .12 * a) * (k % 2 ? .86 : 1.02); rings.push(ring(n, r, (u - .5) * H, (k % 2) * .5)); }
    for (let k = 0; k < K; k++) P.diamonds(rings[k], rings[k + 1], k % 2, {}, .55 + k / K * .45, .55 + (k + 1) / K * .45);
    P.cap(rings[0], [0, -H * .5 - .62, 0], { ao: .5 }); const top = rings[K], y = H * .5;
    P.cap(top.map(p => [p[0] * .97, y - .1, p[2] * .97]), [0, y - .5, 0], { k: HOLLOW, e: [0, 0, 0] });
    const open = sat(a * 1.08 + .1 * b), th = mixN(1.95, .1, open), L = elite ? 1.75 : 1.5;
    for (let i = 0; i < n; i++) { const p = top[i], q = top[(i + 1) % n], m = lerp3(p, q, .5), l = Math.hypot(m[0], m[2]), d = [m[0] / l, 0, m[2] / l], len = L * (i % 2 && elite ? .72 : 1), ap = add(m, [d[0] * Math.cos(th) * len, Math.sin(th) * len, d[2] * Math.cos(th) * len]), up = [-d[0] * Math.sin(th) * .1, Math.cos(th) * .1, -d[2] * Math.sin(th) * .1], mid = add(lerp3(m, ap, .45), up); P.tri(p, mid, m, { e: [1, 0, 0], ao: [.6, 1, .6] }); P.tri(m, mid, q, { e: [0, 1, 0], ao: [.6, 1, .6] }); P.tri(p, ap, mid); P.tri(q, mid, ap); }
    if (elite) { const r2 = ring(n * 2, 1.75, -.15 + .1 * Math.sin(t), 0, .3), r3 = ring(n * 2, 1.0, .05); for (let i = 0; i < n * 2; i++) { const j = (i + 1) % (n * 2); P.quad(r3[i], r3[j], r2[j], r2[i], { fold: 1, ao: [.6, .6, 1, 1] }); } }
    for (let i = 0; i < 3; i++) { const w = i / 3 * TAU + t * .0, c = [Math.cos(w) * .1, -H * .5 - .5, Math.sin(w) * .1], s1 = Math.sin(t + i * 2) * .12, e = [c[0] * 3 + s1, c[1] - .85, c[2] * 3 - s1]; P.tri(c, e, [c[0] - c[2], c[1], c[2] + c[0]], { ao: .5 }); }
  },
  // One long crease. It splits along its length the moment it strikes.
  needle(P, t, a, elite) {
    const L = 2.55 + .75 * a, one = (oz, k) => {
      const w = .33 * k, h = .4 * k, gap = a * .2;
      for (const s of [-1, 1]) {
        const z = v => oz + s * (v + gap), F = [L, 0, z(0)], B = [-L * .82, .04, z(0)], U = [.1, h, z(0)], D = [-.1, -h * .75, z(0)], S = [.35, .02, z(w)], S2 = [-.9, .03, z(w * .85)];
        P.tri(F, U, S); P.tri(U, S2, S); P.tri(U, B, S2); P.tri(F, S, D, { ao: .55 }); P.tri(S, S2, D, { ao: .55 }); P.tri(S2, B, D, { ao: .55 });
        const v = .75 + .14 * Math.sin(t) - .5 * a; P.tri([-.75, .08, z(w * .6)], [-2.25, .22, z(v * k + .15)], [-1.5, .06, z(w * .35)]); P.tri([-.75, .08, z(w * .6)], [-1.35, .3, z(v * k * .62)], [-2.25, .22, z(v * k + .15)], { e: [1, 1, 0] });
        P.tri([1.35, .1, z(w * .45)], [.55, .16, z(v * k * .72)], [.8, .06, z(w * .6)]);
        if (a > 0 || true) P.tri(F, U, B, { k: HOLLOW, e: [0, 0, 0] });
      }
    };
    if (!elite) one(0, 1); else {
      one(-.55, .85); one(.55, .85); const y = .3 + .05 * Math.sin(t);
      for (const s of [-1, 1]) { const c = [.15, y, s * .55], r = .52, o = [[c[0] + r, y, c[2]], [c[0], y + .1, c[2] + r * .62], [c[0] - r, y, c[2]], [c[0], y + .1, c[2] - r * .62]], q = o.map(p => add(c, [(p[0] - c[0]) * .5, .06, (p[2] - c[2]) * .5])); for (let i = 0; i < 4; i++) P.quad(o[i], o[(i + 1) % 4], q[(i + 1) % 4], q[i], { fold: 1 }); P.quad(q[0], q[1], q[2], q[3], { k: HOLLOW, e: [0, 0, 0, 0] }); }
      P.quad([.4, .12, -.5], [.4, .12, .5], [-.35, .2, .4], [-.35, .2, -.4], { fold: 1 });
    }
  },
  // A wide pleated sheet, always settling.
  shroud(P, t, a, elite) {
    const n = 28, tier = (R, y0, k, hang) => {
      const rr = [.16, .55, 1.05, 1.5, 1.85], rows = rr.map((r, j) => Array.from({ length: n }, (_, i) => {
        const w = i / n * TAU, ridge = i % 2 ? -1 : 1, u = r / 1.85, wave = Math.sin(2 * w + t) * .13 * u * u + Math.sin(3 * w - t + 1) * .07 * u, q = R * r * (j === 4 ? (ridge > 0 ? 1.03 : .86) : 1) * (1 - .1 * a * u);
        return [Math.cos(w) * q, y0 + k * (1 - u * u) * .95 + ridge * .1 * u * R + wave - (j === 4 ? hang : 0) + a * .35 * u * u, Math.sin(w) * q];
      }));
      for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) { const m = (i + 1) % n, d = i % 2 ? .72 : .95; P.quad(rows[j][i], rows[j][m], rows[j + 1][m], rows[j + 1][i], { e: [j === 0, 1, j === 3, 1], ao: [d, d, 1.05 - (i % 2 ? .25 : 0), 1 - (i % 2 ? 0 : .25)] }); }
      P.cap(rows[0], [0, y0 + k * .95 + .38, 0], {});
      return rows[4];
    };
    const hem = tier(1, -.25, .85, .2); if (elite) tier(.56, .55, .7, .12);
    for (let i = 0; i < n; i += 2) { const p = hem[i], l = Math.hypot(p[0], p[2]), o = [-p[2] / l * .035, 0, p[0] / l * .035], s = Math.sin(t + i) * .12; P.quad(add(p, o), add(p, o, -1), add(add(p, o, -.7), [s, -.3 - (i % 4) * .1, s]), add(add(p, o, .7), [s, -.3 - (i % 4) * .1, s]), { ao: .7 }); }
  },
  // A crumpled bag with a mouth of jaws.
  glutton(P, t, a, elite) {
    const rnd = seeded(elite ? 77 : 31), n = 9, br = 1 + .045 * Math.sin(t), prof = [[-1.05, .5], [-.62, .98], [-.05, 1.12], [.48, .98], [.82, .72]], jit = Array.from({ length: 60 }, () => rnd() * 2 - 1); let q = 0;
    const rows = prof.map(([x, r], k) => Array.from({ length: n }, (_, i) => { const w = (i + (k % 2) * .5) / n * TAU, j = jit[q++ % 60] * .1, R = r * br * (1 + j) * (k === 4 ? 1 + .1 * a : 1); return [x + j * .6 - (br - 1), Math.cos(w) * R * .92 + .1, Math.sin(w) * R * 1.08]; }));
    for (let k = 0; k < 4; k++) P.diamonds(rows[k], rows[k + 1], k % 2, {}, .8, .85); P.cap(rows[0], [-1.42, .2, 0], { ao: .8 });
    const mouth = rows[4]; P.cap(mouth.map(p => add(p, [-.12, 0, 0])), [.1, .1, 0], { k: HOLLOW, e: [0, 0, 0] });
    const gape = mixN(-.62, .95, sat(a + .1 + .1 * Math.sin(t))), L = elite ? 1.3 : 1.12;
    for (let i = 0; i < n; i++) { const p = mouth[i], r = mouth[(i + 1) % n], m = lerp3(p, r, .5), dy = m[1] - .1, l = Math.hypot(dy, m[2]), ry = dy / l, rz = m[2] / l, len = L * (i % 2 ? .78 : 1), ap = [m[0] + Math.cos(gape) * len, m[1] + ry * Math.sin(gape) * len, m[2] + rz * Math.sin(gape) * len], mid = add(lerp3(m, ap, .4), [0, ry * .1, rz * .1]); P.tri(p, r, mid, { e: [0, 1, 1] }); P.tri(p, mid, ap); P.tri(mid, r, ap); }
    for (const s of [-1, 1]) for (const x of [-.55, .4]) P.tri([x - .2, -.75, s * .35], [x + .25, -.75, s * .55], [x + .1 + Math.sin(t + x * 3) * .06, -1.28, s * .62], { ao: .5 });
    const ruff = elite ? 11 : 5; for (let i = 0; i < ruff; i++) { const w = (i / (ruff - 1) - .5) * (elite ? 4.4 : 2.2), o = [-.62, Math.cos(w) * .95 + .1, Math.sin(w) * 1.02], out = [-.55 - (elite ? .3 : 0), Math.cos(w) * (elite ? 1.75 : 1.5) + .1, Math.sin(w) * (elite ? 1.9 : 1.55)], sd = [0, -Math.sin(w) * .2, Math.cos(w) * .2]; P.tri(add(o, sd), add(o, sd, -1), add(out, [-.12 * Math.sin(t + i), 0, 0])); }
  },
  // A tall folding screen with a glass in it.
  mirrorling(P, t, a, elite) {
    const T = [-.12, 2.05, 0], Bt = [.1, -1.15, 0], c = [.16, .42, 0], tone = { k: MIRROR, e: [0, 0, 0] };
    for (const s of [-1, 1]) {
      const R = [0, .42, s * .82], i = p => add(lerp3(c, p, .78), [.02, 0, 0]); P.tri(i(T), i(R), c, tone); P.tri(i(R), i(Bt), c, tone); P.quad(T, R, i(R), i(T), { ao: [1, 1, .8, .8] }); P.quad(R, Bt, i(Bt), i(R), { ao: [1, 1, .8, .8] });
      const psi = .62 + .3 * Math.sin(t) - .75 * a, O = add(R, [-Math.sin(psi) * .95, .28, s * Math.cos(psi) * .95]), O2 = add(O, [-Math.sin(psi + .7) * .6, -.1, s * Math.cos(psi + .7) * .6]);
      P.tri(T, O, R); P.tri(R, O, Bt, { ao: .85 }); P.tri(add(lerp3(T, O, .45), [0, 0, 0]), O2, O); P.tri(O, O2, lerp3(O, Bt, .55), { ao: .85 });
      if (elite) { const q = .35 + .2 * Math.sin(t + 1), U = [-.3, 2.75, s * .55], V2 = [-.35, 1.7, s * 1.35]; P.tri(T, U, lerp3(T, R, .4)); P.tri(U, V2, lerp3(T, O, .5)); P.tri(Bt, [-.3 - q * .3, -1.7, s * .7], lerp3(Bt, R, .5), { ao: .7 }); }
      P.tri(T, R, Bt, { k: HOLLOW, e: [0, 0, 0] });
    }
    P.tri(add(T, [0, 0, -.12]), add(T, [0, 0, .12]), [-.16, elite ? 3.0 : 2.5, 0]);
  },
  // An ear folded from a letter. It curls round what it hears; when it leaps the whole shell springs open and lands face down.
  eaves(P, t, a, elite) {
    const ear = (big, turnTo, z0, x0) => {
      const K = 15, turns = mixN(1.42, .93, a), curl = mixN(2.55, .12, a), lie = mixN(-.38, 1.36, a) + .05 * Math.sin(t), cy = Math.cos(turnTo * (1 - a * .6)), sy = Math.sin(turnTo * (1 - a * .6)), breathe = 1 + .03 * Math.sin(t);
      // d is depth toward what it listens to, v up, h across; lying down turns the crown of the ear forward.
      const place = (d, v, h) => { const x = d * Math.cos(lie) + v * Math.sin(lie) + x0, y = v * Math.cos(lie) - d * Math.sin(lie) + .12, z = h; return [x * cy - z * sy, y, x * sy + z * cy + z0]; };
      const row = k => {
        const u = k / K, th = -.55 + u * turns * TAU, R = mixN(.3 + 1.2 * (1 - u) ** .72, 1.12 + .3 * (.5 - .5 * Math.cos(th)), a) * big * breathe * (k % 2 ? mixN(.955, .84, a) : mixN(1.035, 1.12, a)), z = k % 2 ? .06 : -.06, w = big * mixN(.36, .5, a) * (1 - .45 * u * (1 - a));
        const at = (r, d) => place(d * big, -Math.cos(th) * r * mixN(1.22, 1.42, a), Math.sin(th) * r * mixN(1, .78, a));
        return [at(R * .22, mixN(-.42, -.1, a)), at(R * .6, mixN(-.24, .02, a) + z), at(R, .14 + z * .5), at(R + Math.cos(curl) * w, .14 + Math.sin(curl) * w * .9), at(R + Math.cos(curl) * w + Math.cos(curl + 1.5 * (1 - a)) * w * .62, .14 + Math.sin(curl) * w * .9 + Math.sin(curl + 1.5 * (1 - a)) * w * .5)];
      };
      const rows = Array.from({ length: K + 1 }, (_, k) => row(k)), ao = [.25, .55, .85, 1, .8];
      for (let k = 0; k < K; k++) for (let j = 0; j < 4; j++) P.quad(rows[k][j], rows[k + 1][j], rows[k + 1][j + 1], rows[k][j + 1], { e: [1, 1, j === 3 || 1, 1], fold: j === 1 ? 1 : 0, ao: [ao[j], ao[j], ao[j + 1], ao[j + 1]] });
      const deep = mixN(-.5, -.14, a) * big, hole = Array.from({ length: 8 }, (_, i) => place(deep, Math.cos(i / 8 * TAU) * .42 * big, Math.sin(i / 8 * TAU) * .36 * big)); P.cap(hole, place(deep - .12, 0, 0), { k: HOLLOW, e: [0, 0, 0] });
      // a small sealed slip hangs from the lobe
      const l = rows[0][2], s1 = Math.sin(t + 1) * .14, d1 = [l[0] - .05, l[1] - .28, l[2] + s1], d2 = [l[0] - .1 - a * .6, l[1] - .78 + a * .5, l[2] + s1 * 1.8]; P.quad(d1, [d2[0], (d1[1] + d2[1]) / 2, d2[2] - .2], d2, [d2[0], (d1[1] + d2[1]) / 2, d2[2] + .2], { fold: 1 }); P.tri(l, [d1[0], d1[1], d1[2] - .04], [d1[0], d1[1], d1[2] + .04]);
    };
    if (elite) { ear(.92, .62, .82, 0); ear(.92, -.62, -.82, 0); P.quad([-.35, .5, -.5], [-.35, .5, .5], [-.5, -.7, .4], [-.5, -.7, -.4], { fold: 1, ao: .7 }); P.quad([-.3, .55, -.45], [.15, 1.35 - a * .7, 0], [-.3, .55, .45], [-.55, .2, 0], { fold: 1 }); } else ear(1.12, 0, 0, 0);
    // It stands on three creased points, and draws them in to jump.
    for (let i = 0; i < 3; i++) { const w = (i + .5) / 3 * TAU, r = mixN(.95, 1.5, a), y = mixN(-2.05, -.35, a), c = Math.cos(w), q = Math.sin(w), hip = [c * .18 - .15, -.85 + a * .6, q * .2], knee = [c * r * .72 - .15, mixN(-1.1, -.15, a), q * r * .72], foot = [c * r - .15 - a * .7, y, q * r], side = [-q * .16, 0, c * .16]; P.tri(add(hip, side), knee, add(hip, side, -1), { ao: .6 }); P.tri(add(knee, side, .8), foot, add(knee, side, -.8), { ao: .75 }); P.tri(hip, add(knee, side, .8), add(knee, side, -.8), { ao: .6 }); }
  },
  // A cone on a long bent handle, going about its work on four folds. It reaches up and over to pinch a star out.
  snuffer(P, t, a, elite) {
    const bow = Math.sin(t) * .05, rest = [-.62, -.42, .16, .86, 1.5, 2.05], over = [.5, .6, .8, .95, 1.2, 1.5], len = [.72, .74, .68, .56, .46, .36], pts = [[-.1, .2, 0]], ang = [];
    for (let i = 0; i < 6; i++) { const f = mixN(rest[i], over[i], a) + bow * (1 + i * .3), p = pts[i], L = len[i] * mixN(1, .95, a); ang.push(f); pts.push([p[0] + Math.sin(f) * L, p[1] + Math.cos(f) * L, Math.sin(t * 1 + i) * .02 * i]); }
    // the handle: a strip folded square, pinched at every joint
    const joint = i => { const f = (ang[Math.min(5, i)] + ang[Math.max(0, i - 1)]) / 2, w = (i % 2 ? .115 : .175) * (elite ? 1.2 : 1) * (1 - i * .06), n = [Math.cos(f), -Math.sin(f), 0], p = pts[i]; return [add(p, n, w), add(p, [0, 0, 1], w), add(p, n, -w), add(p, [0, 0, 1], -w)]; };
    const J = pts.map((_, i) => joint(i)); for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) { const m = (k + 1) % 4; P.quad(J[i][k], J[i][m], J[i + 1][m], J[i + 1][k], { fold: i % 2, ao: k === 2 ? .75 : 1 }); }
    // the cone: it always hangs mouth down, and swings a little
    const cone = (top, size, n, swing) => {
      const dir = [Math.sin(swing), -Math.cos(swing), 0], ex = [Math.cos(swing), Math.sin(swing), 0], H = 1.18 * size, rim = [], mid = [], fl = 1 + .12 * a;
      for (let i = 0; i < n; i++) { const w = i / n * TAU, r = .78 * size * fl * (i % 2 ? .86 : 1.04), q = (r0, h) => { const o = add(top, dir, h); return [o[0] + ex[0] * Math.cos(w) * r0, o[1] + ex[1] * Math.cos(w) * r0, o[2] + Math.sin(w) * r0]; }; mid.push(q(r * .44, H * .52)); rim.push(q(r, H * (i % 2 ? .97 : 1.03))); }
      P.cap(mid, add(top, dir, -.06), {}); for (let i = 0; i < n; i++) { const m = (i + 1) % n; P.quad(mid[i], mid[m], rim[m], rim[i], { fold: i % 2, ao: [.95, .95, .8, .8] }); } P.cap(rim.map(p => add(lerp3(p, add(top, dir, H), .06), dir, -.05)), add(top, dir, H * .3), { k: HOLLOW, e: [0, 0, 0] });
      P.tri(add(top, [0, .02, .16]), add(top, dir, -.34), add(top, [0, .02, -.16]));
      return { rim, dir, ex };
    };
    const end = pts[6], sw = Math.sin(t + 1) * .13 * (1 - a) + .05; const c = cone(end, elite ? 1.18 : 1, elite ? 12 : 10, sw);
    if (elite) { const n = c.rim.length; for (let i = 0; i < n; i++) { const m = (i + 1) % n, o = p => { const v = [p[0] - end[0], 0, p[2]], l = Math.hypot(v[0], v[2]) || 1; return [p[0] + v[0] / l * .24, p[1] - .02, p[2] + v[2] / l * .24]; }; P.quad(c.rim[i], c.rim[m], o(c.rim[m]), o(c.rim[i]), { fold: 1 }); } cone([-.95 - .1 * a, .78 + bow - .3 * a, 0], .55, 8, -.3); P.quad([-.1, .3, -.08], [-.95 - .1 * a, .8 + bow - .3 * a, -.05], [-.95 - .1 * a, .8 + bow - .3 * a, .05], [-.1, .3, .08]); }
    // a small creased body, and four legs that fold as they go
    const B = [[.42, .02, 0], [0, .1, .3], [-.5, .06, 0], [0, .1, -.3]]; P.cap(B, [-.05, .42, 0], {}); P.cap(B, [-.02, -.28, 0], { ao: .6 });
    if (elite) for (let i = 0; i < 7; i++) { const w = (i / 6 - .5) * 4.6 + Math.PI, o = [Math.cos(w) * .3 - .05, .3, Math.sin(w) * .3], e = [Math.cos(w) * .95 - .1, -.75 + .07 * Math.sin(t + i), Math.sin(w) * .8], q = [-Math.sin(w) * .24, 0, Math.cos(w) * .24]; P.tri(add(o, q, .6), add(e, q), add(o, q, -.6)); P.tri(add(o, q, -.6), add(e, q), add(e, q, -1), { ao: .85 }); }
    for (const [i, x, z] of [[0, .3, 1], [1, .3, -1], [2, -.32, 1], [3, -.32, -1]]) { const ph = t + (i === 0 || i === 3 ? 0 : Math.PI), lift = Math.max(0, Math.sin(ph)) * .3 * (1 - a), step = Math.cos(ph) * .24 * (1 - a), hip = [x * .8, .02, z * .2], knee = [x * 2.2 + step * .5, .1 + lift * .7, z * .78], foot = [x * 2.0 + step, -1.25 + lift, z * .72], w = [.12, 0, 0]; P.quad(add(hip, w), add(hip, w, -1), add(knee, w, -1), add(knee, w), { ao: [.6, .6, 1, 1] }); P.tri(add(knee, w), add(knee, w, -1), foot, { ao: [1, 1, .7] }); P.tri(knee, add(knee, [0, -.1, z * .2]), foot, { ao: .7 }); }
  },
  // Two strokes with nothing between them. They walk.
  caesura(P, t, a) {
    for (const s of [-1, 1]) {
      const step = Math.sin(t) * s, rows = [], K = 7;
      for (let k = 0; k <= K; k++) { const u = k / K, y = mixN(-1.0, 1.85, u) + Math.max(0, step) * .12, cz = s * mixN(.42, 1.35, a) * (1 - .12 * a * Math.cos(u * 3)) + (u - .5) * mixN(.95, .25 * s, a) + (a * s * .25 * Math.sin(u * Math.PI)), cx = step * .3 * (1 - u) + Math.sin(t + u * 3) * .04, w = (.1 + .4 * u ** .8 * (1 - .75 * Math.max(0, u - .82) / .18)) * (k === K ? .25 : 1), d = .22 * Math.sin(Math.min(1, u + .15) * Math.PI) ** .5 + .03, tw = (k % 2 ? .12 : -.12) * .6; rows.push([[cx + d, y, cz + tw], [cx, y + .07, cz + w], [cx - d, y, cz - tw], [cx, y - .07, cz - w]]); }
      for (let k = 0; k < K; k++) for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, inner = (i === 1 || i === 2) === (s < 0) ? .75 : 1; P.quad(rows[k][i], rows[k][j], rows[k + 1][j], rows[k + 1][i], { fold: 1, ao: [inner, inner, 1, 1] }); }
      P.cap(rows[0], [rows[0][0][0], -1.35, rows[0][0][2]], { ao: .7 }); P.cap(rows[K], add(rows[K][0], [-.1, .16, .08]), {});
      for (let k = 1; k < K; k += 2) { const p = rows[k][s > 0 ? 1 : 3], q = rows[k + 1][s > 0 ? 1 : 3], f = .32 + .1 * Math.sin(t + k); P.tri(p, q, [p[0] - .25, p[1] + .5, p[2] + s * f]); }
    }
  },
  leaf(P, t, a) {
    const K = 7, sway = Math.sin(t) * .06, be = mixN(1.42, .16, a) + sway * (1 - a), rib = k => { const u = k / K; return [mixN(-1.1, 1.65, u), .08 * Math.sin(u * Math.PI) + u * u * mixN(1.0, .25, a), 0]; };
    for (const s of [-1, 1]) {
      const edge = k => { const u = k / K, w = 1.12 * Math.sin(Math.PI * Math.min(1, u ** .82)) ** .9, p = rib(k), z = k % 2 ? .1 : -.1, b2 = be + z; return [p[0] - w * .34, p[1] + Math.sin(b2) * w, s * Math.cos(b2) * w]; };
      const mid = k => { const e = edge(k), p = rib(k); return add(lerp3(p, e, .5), [0, .05 + .1 * a, 0]); };
      for (let k = 0; k < K; k++) { P.quad(rib(k), rib(k + 1), mid(k + 1), mid(k), { ao: [.6, .6, .9, .9], e: [1, 1, 1, 1] }); P.quad(mid(k), mid(k + 1), edge(k + 1), edge(k), { e: [0, 1, 1, 1], ao: [.9, .9, 1, 1] }); }
      const g = .42 * a, h = .2; P.tri([.95, h + .1, 0], [.1, h + .02, s * g], [.1, h + .16 + .1 * a, 0], { k: HEART }); P.tri([-.75, h - .06, 0], [.1, h + .16 + .1 * a, 0], [.1, h + .02, s * g], { k: HEART });
    }
    P.tri(rib(0), add(rib(0), [-.8, .1 + sway, .07]), add(rib(0), [-.05, .1, .1])); P.tri(rib(0), add(rib(0), [-.05, .1, -.1]), add(rib(0), [-.8, .1 + sway, -.07]));
  },
  // The held breath: a paper lung, sealed until somebody is quiet with it.
  breath(P, t, a) {
    const n = 12, K = 8, b = 1 + .05 * Math.sin(t), A = mixN(Math.PI * .97, Math.PI * .5, a), rho = 2.75 * b / A, hw = Math.tan(Math.PI / n) * 1.0;
    const pt = (i, k, off) => { const u = k / K, al = u * A, w = i / n * TAU, r = rho * Math.sin(al) + .04, y = -.85 + rho * (1 - Math.cos(al)), closed = Math.sin(Math.min(1, u) * Math.PI) * .9 * b, W = (off ? closed * hw : 0), rr = r * (off ? 1 : 1.07); return [Math.cos(w) * rr - Math.sin(w) * W * off, y + (off ? 0 : .02), Math.sin(w) * rr + Math.cos(w) * W * off]; };
    for (let i = 0; i < n; i++) for (let k = 0; k < K; k++) for (const s of [-1, 1]) P.quad(pt(i, k, 0), pt(i, k + 1, 0), pt(i, k + 1, s), pt(i, k, s), { e: [1, k % 2, 1, k % 2], fold: 0, ao: [1, 1, .62, .62] });
    const h = .3 + .3 * a, y = -.1 + .25 * a, eq = ring(8, h, y, 0), up = [0, y + h * 1.5, 0], dn = [0, y - h * 1.2, 0]; P.cap(eq, up, { k: HEART }); P.cap(eq, dn, { k: HEART });
  },
  // A book opened all the way round, ruled for music, with no music in it.
  unsung(P, t, a) {
    const n = 22, K = 5;
    for (let i = 0; i < n; i++) {
      const w = i / n * TAU + Math.sin(t + i * TAU / n * 2) * .05, tall = i % 2 ? .86 : 1.05, d = (.52 + a * .1) * Math.PI / n;
      const page = (ang, k) => { const u = k / K, y = mixN(-.8, 1.0 * tall + .25 * a, u), R = (.62 + .6 * Math.sin(Math.min(1, u * .86 + .12) * Math.PI) ** .7) * tall * (1 + .12 * a), lean = (u - .3) * .22 * Math.sin(t + ang); return [[Math.cos(ang) * .2, y * .92, Math.sin(ang) * .2], [Math.cos(ang + lean * .3) * R, y, Math.sin(ang + lean * .3) * R]]; };
      for (let k = 0; k < K; k++) for (const s of [-1, 1]) { const q0 = page(w + s * d, k), q1 = page(w + s * d, k + 1), o0 = page(w, k), o1 = page(w, k + 1); const m0 = lerp3(o0[0], q0[1], .52), m1 = lerp3(o1[0], q1[1], .52); P.quad(o0[0], o1[0], m1, m0, { k: STAFF, e: [0, k === K - 1, 0, k === 0], ao: [.22, .22, .62, .62] }); P.quad(m0, m1, o1[1], o0[1], { k: STAFF, e: [0, k === K - 1, 1, k === 0], ao: [.62, .62, 1, 1] }); }
    }
    for (let i = 0; i < 11; i++) { const w = (i + .5) / 11 * TAU, c = [Math.cos(w), 0, Math.sin(w)], o = [-c[2] * .3, 0, c[0] * .3], y = -.62 + .06 * Math.sin(t + i), b = [c[0] * .5, y, c[2] * .5], e = [c[0] * 1.62, y - .28 + .1 * Math.sin(t + i * 1.7), c[2] * 1.62]; P.tri(add(b, o), e, add(b, [0, .12, 0])); P.tri(add(b, o, -1), add(b, [0, .12, 0]), e); }
    P.cap(ring(11, .22, .9), [0, .3, 0], { k: HOLLOW, e: [0, 0, 0] });
  },
  // A face with no face, behind two doors.
  mask(P, t, a) {
    const tip = p => { const c = Math.cos(.62), s = Math.sin(.62); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; }, V = (x, y, z) => tip([x, y, z]);
    const spine = [[.05, 1.25], [.3, .55], [.42, .12], [.52, -.18], [.34, -.55], [.12, -1.2]], side = [[0, 1.25, 0], [.02, .82, .62], [0, .2, .84], [0, -.3, .74], [.02, -.8, .46], [0, -1.2, 0]];
    for (const s of [-1, 1]) {
      const cheek = [[.05, 1.25, 0], [.22, .7, .34], [.2, .15, .42], [.24, -.28, .38], [.18, -.7, .24], [.12, -1.2, 0]];
      for (let k = 0; k < 5; k++) { const S = spine, q = i => V(S[i][0], S[i][1], 0), c = i => V(cheek[i][0], cheek[i][1], s * cheek[i][2]), e = i => V(side[i][0], side[i][1], s * side[i][2]); P.quad(q(k), q(k + 1), c(k + 1), c(k), { fold: 1, e: [0, 1, 0, 1] }); P.quad(c(k), c(k + 1), e(k + 1), e(k), { fold: k % 2, ao: [.95, .95, .8, .8] }); }
      // hollows where eyes would be, only creased, never cut; and the gold that shows down the middle when it opens
      const g = .16 * a + .015; P.quad(V(.34, .62, 0), V(.62, -.12, 0), V(.52, -.1, s * g), V(.3, .55, s * g * .5), { k: HEART }); P.quad(V(.62, -.12, 0), V(.3, -.95, 0), V(.27, -.85, s * g * .5), V(.52, -.1, s * g), { k: HEART });
      // doors
      const h = mixN(-.03, 2.35, a), door = (x, y, z) => { const dz = z - .88, dx = x; return V(.0 + dx * Math.cos(h) - dz * Math.sin(h) + (1 - a) * .1, y, s * (.88 + dx * Math.sin(h) + dz * Math.cos(h))); };
      const O = [[.05, 1.32, .5], [.02, .7, .88], [.02, -.35, .88], [.05, -1.02, .55]], I = [[.5, 1.36, .03], [.62, .55, .02], [.62, -.3, .02], [.5, -1.3, .03]]; for (let k = 0; k < 3; k++) P.quad(door(...O[k]), door(...O[k + 1]), door(...I[k + 1]), door(...I[k]), { fold: 1 });
      P.tri(V(-.02, .9, s * .7), V(-.1, 1.75 + .06 * Math.sin(t + s), s * 1.15), V(-.02, .45, s * .86)); P.tri(V(-.02, -.5, s * .75), V(-.12, -.35, s * 1.35), V(-.02, -.95, s * .5), { ao: .8 });
    }
  },
  // An ear the size of a town.
  listener(P, t, a) {
    const n = 26, K = 7, ax = [.62, .785, 0], sd = [-.785, .62, 0], flare = .62 + .62 * a, pt = (i, k) => { const u = k / K, ridge = i % 2 ? .87 : 1.06, r = (.16 + 1.1 * u ** 1.9 * flare) * (k ? 1 + (ridge - 1) * u : 1), l = -.95 + 2.15 * u - Math.max(0, u - .75) * 1.4 * a, w = i / n * TAU + .05 * Math.sin(t + u * 4), c = Math.cos(w) * r, s = Math.sin(w) * r; return [ax[0] * l + sd[0] * c, ax[1] * l + sd[1] * c - .1, s]; };
    for (let k = 0; k < K; k++) for (let i = 0; i < n; i++) P.quad(pt(i, k), pt((i + 1) % n, k), pt((i + 1) % n, k + 1), pt(i, k + 1), { e: [k % 2, 1, k === K - 1 || k % 2 === 0, 1], ao: [.35 + k / K * .6, .35 + k / K * .6, .35 + (k + 1) / K * .65, .35 + (k + 1) / K * .65] });
    const th = l => add([ax[0] * l, ax[1] * l - .1, 0], [0, 0, 0]), eq = Array.from({ length: 10 }, (_, i) => { const w = i / 10 * TAU, r = .1 + .2 * a, o = th(-.35); return [o[0] + sd[0] * Math.cos(w) * r, o[1] + sd[1] * Math.cos(w) * r, Math.sin(w) * r]; }); P.cap(eq, th(.1 + .35 * a), { k: HEART }); P.cap(eq, th(-.6), { k: HEART });
    for (let i = 0; i < 8; i++) { const w = i / 8 * TAU, o = th(-.9), e = [Math.cos(w) * 1.15 - .4, -.85 + .08 * Math.sin(t + i), Math.sin(w) * 1.15], q = [-Math.sin(w) * .22, 0, Math.cos(w) * .22]; P.tri(add(o, q), e, add(o, q, -1), { k: STAFF, ao: [.5, 1, .5] }); }
  },
  // Everything that was never sung, all at once.
  verse(P, t, a) {
    const layer = (n, L, th, y0, w, off, k) => { for (let i = 0; i < n; i++) { const an = (i + off) / n * TAU, c = [Math.cos(an), 0, Math.sin(an)], s = [-c[2], 0, c[0]], K = 4, sway = Math.sin(t + i * 2.4 + off) * .06, at = (j, q) => { const u = j / K, cur = th + sway + (u - .5) * mixN(-.7, .75, a), r = .16 + L * u * Math.cos(th + (u * .5) * mixN(-.5, .5, a) + sway), y = y0 + L * u * Math.sin(cur), W = w * Math.sin(Math.PI * Math.min(1, .16 + u * .86)) ** .75 * (j === K ? 0 : 1); return [c[0] * r + s[0] * W * q, y + (q ? 0 : .07), c[2] * r + s[2] * W * q]; }; for (let j = 0; j < K; j++) for (const q of [-1, 1]) P.quad(at(j, 0), at(j + 1, 0), at(j + 1, q), at(j, q), { k, e: [1, 0, 1, 0], ao: [.35 + j / K * .65, .35 + (j + 1) / K * .65, .4 + (j + 1) / K * .6, .4 + j / K * .6] }); } };
    layer(9, 1.65, mixN(1.32, .1, a), -.35, .5, 0, PAPER); layer(9, 1.3, mixN(1.4, .55, a), -.25, .4, .5, STAFF); layer(7, .95, mixN(1.45, .95, a), -.15, .3, .2, PAPER);
    const h = .2 + .3 * a, y = -.05 + .2 * a, eq = ring(9, h, y); P.cap(eq, [0, y + h * 1.5, 0], { k: HEART }); P.cap(eq, [0, y - h, 0], { k: HEART });
    for (let i = 0; i < 7; i++) { const an = (i + .3) / 7 * TAU, c = [Math.cos(an), 0, Math.sin(an)], s = [-c[2], 0, c[0]], K = 7, pt = (j, q) => { const u = j / K, r = .5 + 1.75 * u, sw = Math.sin(t - u * 5 + i * 1.3) * .22 * u; return [c[0] * r + s[0] * (sw + q * .11), -.45 - .25 * u + Math.cos(t - u * 6 + i) * .14 * u, c[2] * r + s[2] * (sw + q * .11)]; }; for (let j = 0; j < K; j++) P.quad(pt(j, -1), pt(j + 1, -1), pt(j + 1, 1), pt(j, 1), { k: STAFF, e: [1, j === K - 1, 1, 0] }); }
  },
};
const LIST = ['mote', 'hush', 'needle', 'shroud', 'glutton', 'mirrorling', 'eaves', 'snuffer'];
/** How large each stands for its sim radius, and how high it floats. */
export const FORM = {
  mote: { k: 2.2, y: 3.8 }, hush: { k: 1.46, y: 5.8 }, needle: { k: 1.7, y: 3.8 }, shroud: { k: 1.36, y: 5 }, glutton: { k: 1.32, y: 5.4 }, mirrorling: { k: 1.62, y: 4.8 }, eaves: { k: 1.5, y: 6 }, snuffer: { k: 1.55, y: 5.2 },
  caesura: { k: 1.85, y: 13 }, leaf: { k: 1.62, y: 3.4 }, breath: { k: 1.5, y: 10 }, unsung: { k: 1.4, y: 20 }, mask: { k: 1.45, y: 5.5 }, listener: { k: 1.65, y: 13 }, verse: { k: 1.6, y: 7 },
};
const CAP = { mote: 48, mote_elite: 16, hush: 20, needle: 20, shroud: 10, glutton: 14, mirrorling: 14, eaves: 16, snuffer: 14, leaf: 12, mask: 12 };

let baked = null;
function bake() {
  if (baked) return baked;
  const names = [...LIST, ...LIST.map(n => n + '_elite'), 'caesura', 'leaf', 'breath', 'unsung', 'mask', 'listener', 'verse'], models = {}; let total = 0;
  for (const name of names) {
    const elite = name.endsWith('_elite'), f = MODELS[name.replace('_elite', '')], frames = []; let first = null;
    for (let q = 0; q < ACT; q++) for (let i = 0; i < IDLE; i++) { const P = new Paper(); f(P, i / IDLE * TAU, q / (ACT - 1), elite); frames.push(P.p); if (!first) first = P; if (P.p.length !== first.p.length) throw new Error('pose mismatch in ' + name); }
    // Creases and noise are laid out on the open pose, so that they stay with the paper as it folds.
    models[name] = { first, frames, n: first.p.length, base: total }; total += first.p.length * IDLE * ACT;
  }
  const W = 2048, H = Math.ceil(total / W), data = new Float32Array(W * H * 4); let o = 0;
  for (const name of names) for (const fr of models[name].frames) for (const p of fr) { data[o++] = p[0]; data[o++] = p[1]; data[o++] = p[2]; data[o++] = 1; }
  const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.FloatType); tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.name = 'folds'; tex.needsUpdate = true;
  return baked = { names, models, tex, W };
}

export function createMutes(stage) {
  const { names, models, tex, W } = bake(), group = new THREE.Group(); group.name = 'the Mute';
  const time = stage.env.timeUniform, U = { starLit: uniform(0), pulse: uniform(0), ghostTint: uniform(new THREE.Color('#c9cbe0')) };
  const iA = attribute('iA', 'vec4'), iB = attribute('iB', 'vec4'), iC = attribute('iC', 'vec4'), iD = attribute('iD', 'vec4'), aux = attribute('aux', 'vec3'), bary = attribute('bary', 'vec4');

  const vRest = varying(vec3(0), 'vRest'), vBary = varying(vec4(0), 'vBary'), vW = varying(vec3(0), 'vPaperW'), vC = varying(vec4(0), 'vPaperC'), vD = varying(vec4(0), 'vPaperD'), vK = varying(vec3(0), 'vPaperK');
  const mat = new THREE.NodeMaterial(); mat.name = 'paper'; mat.side = THREE.DoubleSide;
  const pose = (frame) => { const i = int(aux.x.add(aux.y.mul(frame)).add(.5)); return textureLoad(tex, ivec2(i.mod(int(W)), i.div(int(W)))).xyz; };
  mat.vertexNode = Fn(() => {
    const ph = fract(iB.x).mul(IDLE).toVar(), i0 = floor(ph).toVar(), i1 = i0.add(1).mod(IDLE).toVar(), f = ph.sub(i0).toVar();
    const act = clamp(iB.y, 0, 1).mul(ACT - 1).toVar(), a0 = min(floor(act), ACT - 2).toVar(), g = act.sub(a0).toVar();
    const p = mix(mix(pose(a0.mul(IDLE).add(i0)), pose(a0.mul(IDLE).add(i1)), f), mix(pose(a0.add(1).mul(IDLE).add(i0)), pose(a0.add(1).mul(IDLE).add(i1)), f), g).toVar();
    // Refolding: in half, in half again, and again, until there is nothing left to fold.
    const d = iB.w.oneMinus().toVar();
    If(d.greaterThan(.001), () => {
      const turn = (q, th) => vec2(q.x.mul(cos(th)).sub(q.y.mul(sin(th))), q.x.mul(sin(th)).add(q.y.mul(cos(th))));
      const s1 = smoothstep(0, .36, d).mul(3.08), s2 = smoothstep(.24, .58, d).mul(3.05), s3 = smoothstep(.46, .78, d).mul(3.0);
      const r1 = turn(p.xy, s1); p.assign(select(p.x.greaterThan(0), vec3(r1, p.z), p));
      const r2 = turn(p.zy, s2); p.assign(select(p.z.greaterThan(0), vec3(p.x, r2.y, r2.x), p));
      const q = p.x.add(.62), r3 = turn(vec2(q.negate(), p.y), s3); p.assign(select(q.lessThan(0), vec3(r3.x.negate().sub(.62), r3.y, p.z), p));
      p.mulAssign(smoothstep(1, .66, d)); p.y.addAssign(sin(d.mul(3.14)).mul(.55));
      const sp = d.mul(d).mul(5), c = cos(sp), s = sin(sp); p.assign(vec3(p.x.mul(c).sub(p.z.mul(s)), p.y, p.x.mul(s).add(p.z.mul(c))));
    });
    p.mulAssign(iB.z);
    const cp = cos(iD.x), sp = sin(iD.x), cr = cos(iD.y), sr = sin(iD.y), ch = cos(iA.w), sh = sin(iA.w);
    p.assign(vec3(p.x.mul(cp).sub(p.y.mul(sp)), p.x.mul(sp).add(p.y.mul(cp)), p.z)); p.assign(vec3(p.x, p.y.mul(cr).sub(p.z.mul(sr)), p.y.mul(sr).add(p.z.mul(cr))));
    p.assign(vec3(p.x.mul(ch).sub(p.z.mul(sh)), p.y, p.x.mul(sh).add(p.z.mul(ch))).add(iA.xyz));
    const w = modelWorldMatrix.mul(vec4(p, 1)); vRest.assign(positionGeometry); vBary.assign(bary); vW.assign(w.xyz); vC.assign(iC); vD.assign(iD); vK.assign(vec3(aux.z, iB.z, iB.w));
    return cameraProjectionMatrix.mul(cameraViewMatrix.mul(w));
  })();
  mat.fragmentNode = Fn(() => {
    const kind = floor(vBary.w.add(.5)), is = k => select(kind.sub(k).abs().lessThan(.5), float(1), float(0)), elite = select(vD.w.greaterThan(1.5), float(1), float(0)).toVar(), hover = vD.w.sub(elite.mul(2)).toVar();
    If(vC.z.greaterThan(.01), () => { const s = floor(screenCoordinate.x).add(floor(screenCoordinate.y)).mul(.5); Discard(fract(s).greaterThan(float(.75).sub(vC.z.mul(.5)))); });
    const V = normalize(cameraPosition.sub(vW)).toVar(), N = normalize(cross(dFdx(vW), dFdy(vW))).toVar(); N.assign(N.mul(dot(N, V).sign()));
    const rest = vRest.toVar(), crumple = noise4(rest.mul(2.1).add(vC.w.mul(5))).toVar(), fib = noise4(rest.mul(13)).toVar(); N.assign(normalize(N.add(vec3(crumple.r, crumple.g, crumple.r.sub(crumple.g)).mul(.16)).add(vec3(fib.r, fib.g, 0).mul(.04))));
    const L = normalize(vec3(-.7, .62, .34)), nl = dot(N, L).toVar(), wrap = nl.mul(.5).add(.5).toVar(), ao = vK.x.toVar();
    // Bone in the light, ink-blue in the shade, and the shade is engraved.
    const shade = smoothstep(.34, 1.0, wrap).mul(ao.mul(.75).add(.25)).toVar();
    const paper = mix(mix(color('#2b3264'), color('#b3aebb'), smoothstep(0, .42, shade)), color('#fff4dc').mul(1.12), smoothstep(.2, .8, shade)).toVar(); paper.mulAssign(fib.r.mul(.05).add(fib.g.mul(.04)).add(.97));
    paper.mulAssign(gridLine(dot(rest, vec3(7.3, 9.1, 8.2)).add(crumple.r.mul(.25)), 1).mul(smoothstep(.72, .2, shade)).mul(.42).oneMinus());
    paper.addAssign(color('#a9b9ea').mul(pow(max(dot(N, V), 0).oneMinus(), 3)).mul(.22)); paper.addAssign(color('#d9a441').mul(max(N.y.negate(), 0)).mul(.12));
    // Light through the sheet from a burning star.
    const toStar = vec3(0, 6, 0).sub(vW), sl = normalize(toStar), sd = length(toStar); paper.addAssign(color('#ffb657').mul(U.starLit).mul(max(dot(N, sl), 0).mul(.7).add(.25)).mul(clamp(float(26).div(sd), 0, 1)).mul(.5));
    // Printed in indigo: the named ones have been out in the weather longer.
    const band = smoothstep(.42, .5, fract(length(rest.mul(vec3(1, .8, 1))).mul(1.9).add(crumple.r.mul(.09))).sub(.5).abs().mul(2).add(fib.r.mul(.1))), ink = band.mul(elite).mul(is(PAPER)).toVar();
    paper.assign(mix(paper, mix(color('#090d24'), color('#25305f'), shade), ink.mul(.9)));
    // Ruled for music, and left empty.
    const ruled = fract(rest.y.mul(2.6).add(length(rest.xz).mul(is(STAFF)).mul(.0))), ln = gridLine(rest.y.mul(17), 1.1).mul(smoothstep(.2, .24, ruled)).mul(smoothstep(.9, .86, ruled)); paper.mulAssign(ln.mul(is(STAFF)).mul(.62).oneMinus());
    // Creases: a dark score with a worn, bright lip.
    const ed = min(vBary.x.div(vBary.x.fwidth().max(1e-5)), min(vBary.y.div(vBary.y.fwidth().max(1e-5)), vBary.z.div(vBary.z.fwidth().max(1e-5)))).toVar();
    paper.mulAssign(smoothstep(1.5, .3, ed).mul(.42).oneMinus()); paper.addAssign(color('#f4ead3').mul(smoothstep(1.1, .0, ed.sub(2.4).abs())).mul(.1).mul(shade.add(.3)));
    const col = paper.toVar();
    // Glass: the sky, a little late.
    If(is(MIRROR).greaterThan(.5), () => { const R = reflect(V.negate(), N); const s = stage.env.skySample(normalize(vec3(R.x, R.y.abs().add(.12), R.z))).mul(1.5).add(color('#8b9ad0').mul(.16)), str = smoothstep(.1, 0, fract(rest.y.mul(.8).add(rest.z.mul(.9)).sub(time.mul(.12))).sub(.5).abs().sub(.06)); col.assign(s.add(color('#f4ead3').mul(str).mul(.22)).add(color('#f4ead3').mul(wrap.pow(8)).mul(.5)).mul(ao)); });
    If(is(HOLLOW).greaterThan(.5), () => { col.assign(vec3(.0015, .002, .005)); });
    // Damage is mended in gold as it happens. The more there is, the nearer it is to being nothing but seams.
    const k = crackLines(rest.mul(1.6).add(vC.w.mul(7)), .055, .8), rank = clamp(noise4(rest.mul(.7).add(vC.w.mul(3))).r.mul(.8).add(.5), .04, .96), on = smoothstep(rank.sub(.08), rank.add(.02), vC.x).mul(smoothstep(0, .03, vC.x)).mul(is(HEART).oneMinus()).mul(is(HOLLOW).oneMinus()).toVar();
    col.assign(mix(col, color('#ffc04d').mul(1.35).mul(sin(time.mul(3).add(vC.w.mul(20))).mul(.1).add(1)), k.line.mul(on))); col.addAssign(color('#ff9a2e').mul(k.halo.mul(on)).mul(.12));
    // The part that can be hurt burns while it can be hurt.
    If(is(HEART).greaterThan(.5), () => { const o = vD.z, b = sin(time.mul(5.2).add(rest.y.mul(4))).mul(.12).add(.9); col.assign(mix(color('#3a1c0a').mul(shade.add(.2)), mix(color('#ff9d2a'), color('#ffe9b0'), wrap).mul(2.3).mul(b), o)); });
    col.addAssign(color('#ffcf73').mul(vC.y).mul(1.6)); col.addAssign(color('#ffd98a').mul(hover).mul(smoothstep(3.2, .8, ed).mul(.8).add(.1)));
    col.assign(mix(col, U.ghostTint.mul(wrap.mul(.3).add(.12)), vC.z.mul(.85)));
    col.assign(mix(color('#ffc862').mul(1.9), col, smoothstep(.12, .42, vK.z)));                                // the last fold is all gold
    return vec4(col, 1);
  })();

  const pools = {};
  for (const name of names) {
    const m = models[name], cap = CAP[name] || 8, g = new THREE.InstancedBufferGeometry(), n = m.n, pos = new Float32Array(n * 3), bar = new Float32Array(n * 4), ax = new Float32Array(n * 3), open = m.frames[0];
    for (let i = 0; i < n; i++) { pos.set(open[i], i * 3); bar.set(m.first.b[i], i * 4); ax[i * 3] = m.base + i; ax[i * 3 + 1] = n; ax[i * 3 + 2] = m.first.x[i]; }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('bary', new THREE.BufferAttribute(bar, 4)); g.setAttribute('aux', new THREE.BufferAttribute(ax, 3));
    const buf = new THREE.InstancedInterleavedBuffer(new Float32Array(cap * 16), 16, 1); buf.setUsage(THREE.DynamicDrawUsage); ['iA', 'iB', 'iC', 'iD'].forEach((k, i) => g.setAttribute(k, new THREE.InterleavedBufferAttribute(buf, 4, i * 4)));
    g.instanceCount = 1; const mesh = new THREE.Mesh(g, mat); mesh.name = name; mesh.frustumCulled = false; mesh.visible = false; group.add(mesh); pools[name] = { mesh, buf, cap, n: 0 };
  }

  // Absence: a soft dark with torn edges that hangs round each of them, over the dust and under the paper's own light.
  const HC = 72, hg = new THREE.InstancedBufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); hg.setIndex([0, 1, 2, 0, 2, 3]);
  const hA = new THREE.InstancedBufferAttribute(new Float32Array(HC * 4), 4), hB = new THREE.InstancedBufferAttribute(new Float32Array(HC * 2), 2); hA.setUsage(THREE.DynamicDrawUsage); hB.setUsage(THREE.DynamicDrawUsage); hg.setAttribute('hA', hA); hg.setAttribute('hB', hB); hg.instanceCount = 0;
  const hm = new THREE.NodeMaterial(); hm.name = 'absence'; hm.transparent = true; hm.depthWrite = false; const vH = varying(vec4(0), 'vHalo');
  hm.vertexNode = Fn(() => { const a = attribute('hA', 'vec4'), b = attribute('hB', 'vec2'), c = cameraViewMatrix.mul(vec4(a.xyz, 1)); vH.assign(vec4(positionGeometry.xy, b)); return cameraProjectionMatrix.mul(vec4(c.xy.add(positionGeometry.xy.mul(a.w)), c.z, 1)); })();
  hm.fragmentNode = Fn(() => { const r = length(vH.xy), dir = vH.xy.div(max(r, .001)), n = noise4(vec3(dir.mul(1.6), time.mul(.13).add(vH.w.mul(9)))), n2 = noise4(vec3(vH.xy.mul(3.4), time.mul(.2).add(vH.w.mul(5)))), e = r.add(n.r.mul(.17)).add(n2.r.mul(.09)); return vec4(vec3(.002, .003, .009), smoothstep(.96, .3, e).mul(.8).mul(vH.z)); })();
  const halo = new THREE.Mesh(hg, hm); halo.name = 'absence'; halo.frustumCulled = false; halo.renderOrder = 7; halo.visible = false; group.add(halo); let halos = 0;

  return {
    object3d: group, uniforms: U, names, material: mat,
    begin() { for (const k in pools) pools[k].n = 0; halos = 0; },
    /** act 0..1 plays the kind's own gesture; life 1 whole, 0 folded away; crack 0..1 gold seams; ghost 0..1 hatched. */
    put(name, { x, y = 0, z, heading = 0, scale = 1, idle = 0, act = 0, life = 1, crack = 0, flash = 0, ghost = 0, seed = 0, pitch = 0, roll = 0, open = 0, hover = 0, elite = false, dark = 1 }) {
      const p = pools[name]; if (!p || p.n >= p.cap || life <= .001) return; const a = p.buf.array, o = p.n++ * 16;
      a[o] = x; a[o + 1] = y; a[o + 2] = z; a[o + 3] = heading; a[o + 4] = idle; a[o + 5] = act; a[o + 6] = scale; a[o + 7] = life; a[o + 8] = crack; a[o + 9] = flash; a[o + 10] = ghost; a[o + 11] = seed; a[o + 12] = pitch; a[o + 13] = roll; a[o + 14] = open; a[o + 15] = hover + (elite ? 2 : 0);
      if (dark > 0 && !ghost && halos < HC) { hA.setXYZW(halos, x, y, z, scale * 3.1 * dark); hB.setXY(halos, Math.min(1, life * 1.6), seed); halos++; }
    },
    end() { for (const k in pools) { const p = pools[k]; p.mesh.visible = p.n > 0; if (p.n) { p.mesh.geometry.instanceCount = p.n; p.buf.needsUpdate = true; } } halo.visible = halos > 0; if (halos) { hg.instanceCount = halos; hA.needsUpdate = hB.needsUpdate = true; } },
    dispose() { for (const k in pools) pools[k].mesh.geometry.dispose(); mat.dispose(); hg.dispose(); hm.dispose(); },
  };
}

// How each likes to sit for its picture: the ear shows its curl, the needle its length.
const POSE = { eaves: [-1.75, .3], needle: [-.7, .95] };
/** A small engraving of one of them on a canvas of its own, for a page or a book: no stage and no graphics card needed.
 *  name: 'mote'...'snuffer', any with '_elite', or a boss's part ('caesura', 'leaf', 'breath', 'unsung', 'mask', 'listener', 'verse').
 *  turn: which way it faces in radians (0 faces right); act 0..1 its gesture; ink and paper: the colours of shade and light. */
export function mutePicture(name, { width = 160, height = 160, dpr = Math.min(2, globalThis.devicePixelRatio || 1), turn = POSE[name.replace('_elite', '')]?.[0] ?? -.6, tilt = POSE[name.replace('_elite', '')]?.[1] ?? .38, act = .25, idle = .15, ink = '#1b2450', paper = '#fbf2de', line = 'rgba(20,24,58,.55)', gold = '#d9a441' } = {}) {
  const elite = name.endsWith('_elite'), f = MODELS[name.replace('_elite', '')], cv = Object.assign(document.createElement('canvas'), { width: Math.round(width * dpr), height: Math.round(height * dpr) }); cv.style.width = width + 'px'; cv.style.height = height + 'px'; if (!f) return cv;
  const P = new Paper(), c = cv.getContext('2d'), ch = Math.cos(turn), sh = Math.sin(turn), ct = Math.cos(tilt), st = Math.sin(tilt), hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = hex(ink), B = hex(paper), D = hex(gold); f(P, idle * TAU, act, elite);
  const q = P.p.map(([x, y, z]) => { const X = x * ch - z * sh, Z = x * sh + z * ch; return [X, y * ct - Z * st, y * st + Z * ct]; }), xs = q.map(p => p[0]), ys = q.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), k = Math.min(cv.width / (x1 - x0), cv.height / (y1 - y0)) * .9, ox = cv.width / 2 - (x0 + x1) / 2 * k, oy = cv.height / 2 + (y0 + y1) / 2 * k, faces = [];
  for (let i = 0; i < q.length; i += 3) { const [a, b, d] = [q[i], q[i + 1], q[i + 2]], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1, s = nz < 0 ? -1 : 1; nx *= s / l; ny *= s / l; nz *= s / l; faces.push([a, b, d, a[2] + b[2] + d[2], sat(.42 + .5 * (nx * -.55 + ny * .7 + nz * .35)) * (.55 + .45 * (P.x[i] + P.x[i + 1] + P.x[i + 2]) / 3), P.b[i], P.b[i + 1], P.b[i + 2]]); }
  faces.sort((a, b) => a[3] - b[3]); c.lineJoin = 'round'; c.lineWidth = Math.max(.6, dpr * .7);
  for (const [a, b, d, , l, e0, e1] of faces) { const kind = e0[3], t = sat((l - .18) / .62), col = kind === HOLLOW ? [6, 8, 20] : kind === HEART ? D : A.map((v, i) => Math.round(mixN(v, B[i], t))), css = `rgb(${col})`; c.fillStyle = css; c.beginPath(); for (const p of [a, b, d]) c.lineTo(ox + p[0] * k, oy - p[1] * k); c.closePath(); c.fill(); c.strokeStyle = css; c.stroke(); if (kind === HOLLOW) continue;
    c.strokeStyle = line; const seg = (p, r) => { c.beginPath(); c.moveTo(ox + p[0] * k, oy - p[1] * k); c.lineTo(ox + r[0] * k, oy - r[1] * k); c.stroke(); }; if (e0[2] === 0) seg(a, b); if (e1[0] === 0) seg(b, d); if (e0[1] === 0) seg(d, a); }
  return cv;
}
