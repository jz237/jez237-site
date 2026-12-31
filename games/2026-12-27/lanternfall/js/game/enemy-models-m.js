// The body of the Cutpurse: a hand cut out of the dark, with no light on it at all and a thin red seam all round, that peels off the ground when it has got hold of a shadow. Same rules as enemy-models.js: one merged mesh, two joints a vertex.
// What is seen of it before that is only its shape on the ground, drawn by enemy-minds-m-marks.js with the same bones: change one and you change the other. It lies in the plane y = 0, its dark face up, fingers along +Z, the middle (0, 0, 0) is the red heart in its palm.
import { thin } from './enemy-models-l.js';
const { sin, cos, PI, abs, max, pow } = Math;
export const SPAN = 5.6; // metres to one unit of the shape on the ground
export const TIP = [.7, 1.9, 3.7]; // where the closed fingers hold the thread
const at = (x, y) => [-x * SPAN, 0, (y + .14) * SPAN];
// the bones of finger i with the hand open: four points [x, y] on the ground's scale. The thumb is number 4
const LONG = [1, 1.10, .98, .76], bones = i => {
  if (i === 4) return [[-.17, -.30], [-.37, -.15], [-.48, .03], [-.51, .20]]; const q = i - 1.5, l = LONG[i]; let w = q * .235; const P = [[q * .130, .085 - .028 * q * q]]; for (const [d, t] of [[.33, .10], [.27, .02], [.25, 0]]) { const p = P[P.length - 1]; P.push([p[0] + sin(w) * d * l, p[1] + cos(w) * d * l]); w -= q * t; } return P;
};
const VOID = -.54; // this much shade takes the last of the sun off a surface (enemy-draw.js multiplies by mix(.35, 1, ao))
export const make = {
  cutpurse(K) { K = thin(K, .66);
    const { Model, surf, ball, ringZ, tube, crv, T, RX, X, J, WIRE, EMBER, INNER, TAU } = K, M = new Model(), up = RX(-PI / 2), k = SPAN;
    // A strip of darkness along a line: half as wide as w(v), a little hollow, black on both sides, and between the two a seam that glows
    const leaf = (P, w, nv, o, y0 = 0) => {
      const c = crv(P.map(p => at(...p))), side = v => { const a = c(max(0, v - .02)), b = c(Math.min(1, v + .02)), x = b[0] - a[0], z = b[2] - a[2], l = Math.hypot(x, z) || 1; return [z / l, -x / l]; };
      const sheet = (more, y, flip) => surf(5, nv, (u, v) => { const p = c(v), s = side(v), e = (flip ? 1 - u : u) * 2 - 1, W = (w(v) + more) * e; return [p[0] + s[0] * W, y + .13 * w(v) * (1 - e * e) * 2 + y0, p[2] + s[1] * W]; });
      M.add(sheet(0, .035, 1), { ...o, mat: INNER, along: 1, ao: VOID }); M.add(sheet(0, -.03, 0), { ...o, mat: INNER, along: 1, ao: VOID });
      for (const s of [1, -1]) M.add(tube(Array.from({ length: 7 }, (_, i) => { const v = i / 6, p = c(v), q = side(v), W = w(v) * s; return [p[0] + q[0] * W, y0, p[2] + q[1] * W]; }), v => .026 * (1.1 - .6 * v), 3, Math.ceil(nv * .55), [0, 1, 0]), { ...o, mat: WIRE, along: 'v' });
    };
    for (let i = 0; i < 5; i++) {
      const B = bones(i), thumb = i === 4, R = thumb ? [.072, .048, .034, .004] : [.056, .044, .032, .003], a = at(...B[0]), b = at(...B[1]), d = [b[0] - a[0], 0, b[2] - a[2]], l = Math.hypot(d[0], d[2]), ax = [d[2] / l, 0, -d[0] / l], feel = [J.GAIT, a, ax, thumb ? .10 : .16], ph = i * .21, curl = [J.OPEN, b, ax, thumb ? -1.0 : -(1.25 + .08 * i)];
      leaf([B[0], [(B[0][0] + B[1][0]) / 2, (B[0][1] + B[1][1]) / 2], B[1]], v => (R[0] + (R[1] - R[0]) * v - .010 * sin(v * PI)) * k, 9, { j1: feel, ph });
      leaf([B[1], B[2], B[3]], v => (v < .5 ? R[1] * .84 + (R[2] - R[1] * .84) * v * 2 + .006 * sin(v * TAU * 1) : R[2] + (R[3] - R[2]) * pow(v * 2 - 1, 1.25)) * k, 16, { j1: curl, j2: feel, ph });
      // a vein of light down each, no thicker than a hair
      const line = (P, o, r) => M.add(tube(P.map(p => { const q = at(...p); return [q[0], .15, q[2]]; }), r, 3, 6, [0, 1, 0]), { mat: WIRE, along: 'v', ...o }); line([[B[0][0] * .4, -.20], B[0]], {}, .014); line([B[0], [(B[0][0] + B[1][0]) / 2, (B[0][1] + B[1][1]) / 2], B[1]], { j1: feel, ph }, .013); line([B[1], B[2], B[3]], { j1: curl, j2: feel, ph }, v => .013 * (1 - v * .9));
      M.add(ball([.11, .07, .11], [a[0], .05, a[2]], 8, 5), { mat: EMBER }); M.add(ball([.08, .07, .08], [b[0], .04, b[2]], 8, 5), { mat: EMBER, j1: feel, ph });
    }
    // the palm, with a window cut in it round the heart
    const wide = y => { const s = (a, b) => { const t = Math.min(1, max(0, (y - a) / (b - a))); return t * t * (3 - 2 * t); }; return .165 + .075 * s(-.40, .05) + .03 * s(-.62, -.46) * (1 - s(-.46, -.34)) - .05 * s(.05, .16); }, palm = (more, y, flip) => surf(40, 7, (u, v) => {
      const a = (flip ? -u : u) * TAU, r0 = .118, dx = cos(a), dy = sin(a); let r = .1; for (let i = 0; i < 40; i++) { const x = dx * r, q = -.14 + dy * r; if (abs(x) > wide(q) || q > .145 - x * x * 1.1 || q < -.58) break; r += .015; } const R = r0 * (1 + .16 * cos(a * 8)) + (r + more / k - r0) * v, p = at(dx * R, -.14 + dy * R); return [p[0], y + .16 * sin(v * PI) + .05, p[2]]; });
    M.add(tube(Array.from({ length: 30 }, (_, i) => { const a = i / 29 * TAU, dx = cos(a), dy = sin(a); let r = .1; for (let q = 0; q < 80; q++) { const x = dx * r, y = -.14 + dy * r; if (abs(x) > wide(y) || y > .145 - x * x * 1.1 || y < -.58) break; r += .0075; } return at(dx * r, -.14 + dy * r); }), .027, 3, 32, [0, 1, 0]), { mat: WIRE, along: .3 });
    M.add(palm(0, .02, 0), { mat: INNER, along: 1, ao: VOID }); M.add(palm(0, -.05, 1), { mat: INNER, along: 1, ao: VOID });
    M.add(ball([.46, .30, .46], [0, .02, 0], 20, 12), { mat: EMBER }); M.add(ringZ(.66, .030, 0, 34, 5), { m: X(T(0, .06, 0), up), mat: WIRE, along: .5 });
    // a gentleman's cuff: two pleated frills of black lace with a red hem
    const frill = (z0, len, r0, r1, n, amp) => surf(96, 5, (u, v) => { const e = u * 2 - 1, w = (r0 + (r1 - r0) * v) * (1 + .03 * sin(u * 40)), f = sin(u * PI * n), q = at(e * w, z0 - v * len - (v > .9 ? .012 * abs(f) : 0) + e * e * .02); return [q[0], amp * (.25 + v) * f + .02, q[2]]; });
    M.add(frill(-.55, .16, .145, .235, 13, .20), { mat: INNER, along: 1, ao: VOID, j1: [J.SWAY, at(0, -.55), [1, 0, 0], .06] }); M.add(frill(-.66, .20, .165, .29, 15, .26), { mat: INNER, along: 1, ao: VOID, j1: [J.SWAY, at(0, -.60), [1, 0, 0], .10] }); M.add(tube([at(-.16, -.545), at(0, -.565), at(.16, -.545)], .075, 7, 16, [0, 1, 0]), { mat: INNER, along: 1, ao: VOID }); M.add(tube(Array.from({ length: 24 }, (_, i) => { const e = i / 23 * 2 - 1, q = at(e * .29, -.862 + e * e * .02); return [q[0], .32 * sin((e + 1) / 2 * PI * 15), q[2]]; }), .030, 3, 46, [0, 1, 0]), { mat: WIRE, along: 'v', j1: [J.SWAY, at(0, -.60), [1, 0, 0], .10] });
    for (let i = 0; i < 6; i++) { const x = (i - 2.5) * .075, a = at(x, -.80); M.add(tube([a, [a[0], -.05, a[2] - 1.1], [a[0] * 1.2, -.1, a[2] - 2.3 - (i % 3) * .5]], .018, 4, 12, [0, 1, 0]), { mat: WIRE, j1: [J.STREAM, a, [1, 0, 0], .8], ph: i / 6 }); } return M; // threads of other people's shadows
  }
};
