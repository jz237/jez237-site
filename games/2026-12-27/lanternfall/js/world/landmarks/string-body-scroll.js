// The head of the instrument: pegbox, four pegs and the scroll, where the last way of the night ends. Everything lies just outside what stands in the volume (land/string.js): the band there climbs in steps, here it climbs all the way.
// The band: T whole turns from underneath, round the back and over the top; its outer edge is 32 - 9 T metres from the eye, and it stands further out the further in it runs
import { THREE, M, TAU, clamp, lerp, smooth, NONE, FLAME, EBONY, PEARL, BARE } from './string-kit.js'; import { SILVER } from './string-body-bridge.js';
export const WINDOWS = [[-15, -3.5, -165], [-15, 1.2, -190], [-15, 1.5, -215]]; // as in land/string.js, which is too heavy to be asked
const EY = 26, EZ = -290, VARN = (w, d) => [FLAME, w, d, -1.42], INK = [EBONY, .35, 0, NONE];
const way = [[0, 1, -176], [0, 1.5, -222], [0, 14, -241], [0, 33, -256], [0, 48, -248]], off = (y, z) => { let m = 99; for (let i = 1; i < way.length; i++) { const a = way[i - 1], b = way[i], ey = b[1] - a[1], ez = b[2] - a[2], t = clamp(((y - a[1]) * ey + (z - a[2]) * ez) / (ey * ey + ez * ez)); m = Math.min(m, Math.hypot(y - a[1] - ey * t, z - a[2] - ez * t)); } return m; }; // from the Worm's Way, looked at from the side
export const clear = (y, z, r = 9.5) => { const d = off(y, z); return d < r ? Math.sqrt(r * r - d * d) : 0; }; // how far from the middle something must stay there
const rad = T => 32 - 9 * T, wide = T => 9.5 + 2.8 * T, dir = T => { const a = -(T + .25) * TAU; return [Math.sin(a), Math.cos(a)]; };
// how far the edge stands out beyond the volume: more where the pegbox runs into it from below, less where the way out of the box passes
const lip = T => T < 1 ? 1.9 + 1.1 * smooth(.10, 0, T) - 1.1 * smooth(.55, .8, T) : .35;
export function scroll(cut, fine = 1) {
  // as many steps as the eye asks for: a chord never leaves its circle by more than a hand, on the great turn as on the small one. T for each of n + 1 places from T0 to T1
  const turns = (T0, T1, k) => { const out = [T0]; let T = T0; while (T < T1) { T += 1 / (k * Math.sqrt(clamp(rad(T) / 32, .12, 1))); out.push(Math.min(T, T1)); } if (out.length > 2 && T1 - out[out.length - 2] < .004) out.splice(-2, 1); return out; }, K = fine < .7 ? 44 : 60;
  for (const s of [1, -1]) { // east: the turns end at a doorway. West: they run on to the eye
    const hole = s > 0 ? 14.9 : 5.4, end = (32 - hole + .35) / 9, rows = []; for (const T of turns(-.03, end, K)) {
      const r0 = rad(T) + lip(T), out = 2.05, w = wide(Math.max(0, T)) + out, base = Math.max(9.5, wide(T - 1)) + .32, low = wide(Math.max(0, T)) + .34, r1 = Math.max(rad(T + 1) + .35, hole), g = Math.max(.0, r0 - r1), [sy, cz] = dir(T), q = clamp(g / 5), k = (d, x, paint) => { const r = r0 - d, p = [s * x, EY + sy * r, EZ + cz * r]; p.g = [r * 1.1, (rad(T) + 6) * T * TAU * .55, x, 99]; p.k = paint; return p; }, c = t => lerp(1.95 * q, g, t), h = t => low + 1.15 * q * Math.pow(Math.abs(t * 2 - .92), 2.4); // the hollow between two turns: a gouge has drawn it
      rows.push([k(.0, T < 1 ? w - 3 : base, VARN(.1, .85)), k(.0, w - .78, VARN(.35, .3)), k(.10 * q, w - .62, INK), k(.66 * q, w - .06, INK), k(.78 * q, w, VARN(.75, .05)), k(1.95 * q, w - .42, VARN(.2, .6)), k(c(.16), h(.16), VARN(.1, .7)), k(c(.36), h(.36), VARN(.05, .45)), k(c(.58), h(.58), VARN(.05, .4)), k(c(.8), h(.8), VARN(.05, .6)), k(g, h(1), VARN(.05, .95))]); }
    cut.strip(rows, FLAME, { flip: s > 0 });
  }
  // the back: two flutes with a ridge between them, from under the pegbox round over the top and down to the throat
  const N = turns(-.01, 1.02, K), X = [-1, -.93, -.80, -.55, -.30, -.12, 0, .12, .30, .55, .80, .93, 1], back = []; const flute = (u, k = 1) => { const a = Math.abs(u); return a > .92 ? 0 : a > .12 ? -1.5 * k * Math.sin(clamp((a - .12) / .80) * Math.PI) ** .7 : -.05 * (a / .12); };
  for (let i = 0; i <= 9; i++) { const z = lerp(-224, -286, i / 9), t = i / 9, w = lerp(12.6, 11.4, smooth(.55, 1, t)) + 1.3 * smooth(-243, -235, z); back.push(X.map(u => { const p = [u * w, -10.1 - 1.7 * smooth(-243, -235, z) - flute(u) * smooth(-236, -246, z) + (Math.abs(u) > .95 ? .5 : 0), z]; p.g = [u * 13, z, 0, 99]; p.k = VARN(.35 * Math.exp(-(((Math.abs(u) - .0) * 5) ** 2)) + (Math.abs(u) > .9 ? .5 : 0), .3 + .5 * (flute(u) < -.5)); return p; })); }
  for (const T of N) { const [sy, cz] = dir(T), w = wide(Math.max(0, T)) + 2.05; back.push(X.map(u => { const e = Math.abs(u) > .95 ? -.35 : 0, r = rad(T) + lip(T) + .02 + flute(u, 1 - .55 * smooth(.55, .8, T)) + e, p = [u * (w - .75), EY + sy * r, EZ + cz * r]; p.g = [u * 13, -290 - TAU * (32 * T - 4.5 * T * T), 0, 99]; /* along the middle of the band: with the flutes' own depth in it the flames broke into a zigzag */ p.k = VARN(.45 * Math.exp(-((u * 5) ** 2)) + (Math.abs(u) > .9 ? .5 : 0), .25 + .55 * (flute(u) < -.5)); return p; })); }
  cut.strip(back, FLAME, { flip: true });
  // the doorway in the east: a moulding round the hole, and the reveal that leads in. The eye in the west: a boss with a disc of pearl
  const ring = (s, prof, n) => cut.strip(prof.map(([r, x, k]) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, p = [s * x, EY + Math.sin(a) * r, EZ + Math.cos(a) * r]; p.g = [r, a * r * .8, x, 99]; p.k = k; return p; })), FLAME, { loop: true, flip: s > 0 }), n = fine < .7 ? 30 : 60;
  ring(1, [[15.4, 13.6, VARN(.1, .9)], [15.4, 16.3, VARN(.2, .6)], [15.1, 17.1, INK], [14.6, 17.45, INK], [14.4, 17.5, VARN(.8, 0)], [13.7, 17.45, VARN(.8, 0)], [13.25, 17.0, VARN(.4, .3)], [13.1, 16.2, INK], [13.05, 14.6, INK], [13.0, 14.4, VARN(.3, .5)], [12.95, 10, VARN(0, .9)]], n);
  ring(-1, [[5.7, 15.4, VARN(.1, .9)], [5.6, 18.6, VARN(.2, .5)], [5.2, 19.3, INK], [4.7, 19.7, INK], [4.5, 19.75, VARN(.8, 0)], [3.3, 20.1, VARN(.6, .1)], [2.6, 19.9, VARN(.3, .4)], [2.45, 19.9, [SILVER, .3, 0, NONE]], [2.2, 20.25, [SILVER, .3, 0, NONE]], [1.95, 20.05, [SILVER, .3, 0, NONE]], [1.9, 20.0, [PEARL, 0, 0, NONE]], [1.0, 20.25, [PEARL, 0, 0, NONE]], [.02, 20.3, [PEARL, 0, 0, NONE]]], fine < .7 ? 16 : 30);
}
// The two cheeks of the pegbox. Their upper edges are worn round by the strings and by hands, and carry the black line of the chamfer on into the scroll
export function box(cut) {
  for (const s of [1, -1]) { const rows = []; for (const z of [-222.6, -223, -229, -235.6, -239, -243, -247, -251, -256, -261, -268, -276.6, -281, -286, -293]) {
    const t = smooth(-276.6, -293, z), top = lerp(18.5, 1, t), o = lerp(13.45, 11.2, t) + 1.4 * smooth(-243.5, -235.6, z), e = z > -222.8 ? .5 : 0, inn = y => Math.min(o - 1.6, Math.max(6.65, clear(y, z)) + 1.9 * smooth(-231.4, -225.5, z)), P = [[inn(-3.2), -3.2, .1, .9], [inn(2), 2, .1, .8], [inn(7), Math.min(7, top - 3), .1, .7], [inn(12), Math.min(12, top - 2), .15, .6], [inn(16.6) - 0, top - 1.2, .4, .3], [inn(17) + .75, top - .08, .8, 0], [o - 2.2, top + .12, .8, 0], [o - .95, top - .02, -1], [o - .25, top - .75, -1], [o - .05, top - 1.0, .6, .1], [o, lerp(top, -8, .35), .1, .3], [o, lerp(top, -8, .75), .1, .4], [o - .1, -7.6, .5, .2], [o - .9, -9.6, .6, .1]];
    rows.push(P.map(([x, y, w, d]) => { const p = [s * (x - e * .5), y - (y > 10 ? e : 0), z]; p.g = [y + x * .5, z, x, 99]; p.k = w < 0 ? INK : VARN(w, d); return p; })); }
    cut.strip(rows, FLAME, { flip: s < 0 }); for (const e of [0]) { const r = rows[e], c = [s * 11, 4, -222.5]; c.g = [0, 0, 0, 99]; for (let i = 0; i + 1 < r.length; i++) s > 0 ? cut.tri(c, r[i + 1], r[i], VARN(.3, .4)) : cut.tri(c, r[i], r[i + 1], VARN(.3, .4)); } }
}
// A peg, turned from one piece: the shaft, two beads and a collar, a flat head like a heart to turn it by, an eye of pearl ringed with silver on both its faces and a small ball at its end
export function pegs(cut, fine = 1) {
  const n = fine < .7 ? 8 : 20, eb = (w = .3) => [EBONY, w, 0, NONE];
  for (const [s, z] of M.PEGS) {
    // where it enters the cheek: a bush of pale wood
    cut.turn([s * 13.2, 8, z], [s * 40, 8, z], [[4.7, 0], [4.7, .55], [4.3, .85], [3.2, .9]], n, [BARE, .6, .2, NONE]);
    cut.turn([s * 13, 8, z], [s * 40, 8, z], [[3.35, 0], [3.65, 19.2], [4.3, 19.7], [4.3, 20.6], [3.75, 21.1], [3.85, 23.3], [5.0, 24.2], [5.15, 25.3], [4.9, 26.5], [3.3, 27.4]], n, eb(.45));
    const A = fine < .7 ? 12 : 26, R = a => { const c = Math.cos(a), t = Math.sin(a); return 1.045 + .06 * smooth(.3, -.9, c) * Math.abs(t) + .05 * Math.exp(-((a > Math.PI ? a - TAU : a) ** 2) * 9) - .0 * t; }, head = [], P = (a, q, h) => { const r = R(a) * q, p = [s * (48.2 + Math.cos(a) * r * 9), 8 + Math.sin(a) * r * 8.6, z + h]; p.g = [p[1] + h * .3, p[0], h, 99]; return p; };
    const L = [[.28, 3.52, .3], [.58, 3.08, .1], [.82, 2.30, .2], [.90, 2.14, .9], [.985, 1.70, 1], [1.012, .5, .6]], full = [...L, ...L.slice().reverse().map(([q, h, w]) => [q, -h, w])];
    cut.strip(full.map(([q, h, w]) => Array.from({ length: A }, (_, i) => { const p = P(i / A * TAU, q, h * s); p.k = eb(w); return p; })), EBONY, { loop: true, flip: true });
    for (const f of [1, -1]) cut.turn([s * 48.2, 8, z + f * 3.1], [s * 48.2, 8, z + f * 9], [[3.0, 0], [2.95, .6], [2.65, .82], [2.4, .60], [.02, .88]], fine < .7 ? 8 : 18, [PEARL, 0, 0, NONE]);
    cut.turn([s * 57.4, 8, z], [s * 62, 8, z], [[2.0, 0], [1.9, .6], [1.05, 1.2], [1.7, 2.1], [1.5, 3.1], [.02, 3.65]], 9, eb(.6));
  }
}
// The neck: round underneath, as a hand wants it, and pierced by three windows on the side of the sun, each with a turned rim
export function neck(cut, WINDOWS, ringsOf) {
  const at = z => { const t = smooth(-235, -128, z); return { hw: lerp(14, 17, t) + .35, yt: Math.min(lerp(14, 56, t), M.board(clamp(z, -222, -10)).top - 5), yb: lerp(-11, -27, t) - .3 }; }, Z = [-235.4, -235, -228, -220, -205, -190, -175, -160, -147, -136, -126], paint = (y, z) => VARN(.35 + .35 * smooth(-150, -215, z), .25);
  cut.strip(Z.map((z, j) => { const q = at(z), e = j ? 0 : .6; return [[q.hw - e, q.yt], [q.hw - e, lerp(q.yt, q.yb, .35)], [q.hw - e, lerp(q.yt, q.yb, .7)], ...[.5, .85, 1.15, 1.45, 1.75, 2.1, 2.5, 2.9, Math.PI].map(a => [Math.cos(a - .5) * q.hw * 1.0 - 0, q.yb - Math.sin(a - .5) * (3.6 + .2 * q.hw) + (a > 3 ? .0 : 0)])].map(([x, y], i, R) => { const p = [i > 2 ? clamp(q.hw * Math.cos((i - 3) / (R.length - 4) * Math.PI), -q.hw, q.hw) * (1 - e * .04) : x, i > 2 ? q.yb - Math.sin((i - 3) / (R.length - 4) * Math.PI) * 4.6 * smooth(-234, -206, z) * (1 - e * .2) : y, z]; p.g = [p[0] + p[1], z, p[1], 99]; p.k = paint(y, z); return p; }); }), FLAME, { flip: true });
  // the west side is a board with holes in it
  const f = (z, y) => { const q = at(z); let d = Math.min(q.yt - y, y - q.yb, z + 235.2, -126 - z); for (const w of WINDOWS) d = Math.min(d, Math.hypot(y - w[1], z - w[2]) - 4.25); return d; }, S = ringsOf(f, [-237, -32, -124, 58], 1, 2.6).map(r => r.map(q => new THREE.Vector2(q[0], q[1]))), area = r => THREE.ShapeUtils.area(r), out = S.reduce((a, r) => Math.abs(area(r)) > Math.abs(area(a)) ? r : a); if (area(out) < 0) out.reverse(); const holes = S.filter(r => r !== out).map(r => area(r) > 0 ? r.reverse() : r), F = THREE.ShapeUtils.triangulateShape(out, holes), all = [out, ...holes].flat(), Nn = { x: -1, y: 0, z: 0 };
  const m = all.map(q => cut.v([-at(q.x).hw, q.y, q.x], Nn, [q.y, q.x, 0], paint(q.y, q.x))); for (const [a, b, c] of F) cut.i.push(m[a], m[b], m[c]);
  for (const w of WINDOWS) { const x = at(w[2]).hw; cut.strip([[6.0, .05, .2], [5.9, .5, .6], [5.2, .85, .9], [4.6, .7, .9], [4.25, .2, .5], [4.2, -2.5, .2]].map(([r, o, q]) => Array.from({ length: 24 }, (_, i) => { const a = i / 24 * TAU, p = [-(x + o), w[1] + Math.sin(a) * r, w[2] + Math.cos(a) * r]; p.g = [a * r, r, 0, 99]; p.k = q > .4 ? [EBONY, q, 0, NONE] : [BARE, 0, .5, NONE]; return p; })), EBONY, { loop: true }); }
}
