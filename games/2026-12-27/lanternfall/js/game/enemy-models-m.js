// The body of the Cutpurse: a hand cut out of paper, inked on one side and white on the other, that peels off the ground when it has got hold of a shadow. Same rules as enemy-models.js: one merged mesh, two joints a vertex.
// What is seen of it before that is only its shape on the ground, drawn by enemy-minds-m-marks.js with the same bones: change one and you change the other. It lies in the plane y = 0, inked side up, fingers along +Z, the middle (0, 0, 0) is the red heart in its palm.
import { thin } from './enemy-models-l.js';
const { sin, cos, PI, abs, max, pow } = Math;
export const SPAN = 5.6; // metres to one unit of the shape on the ground
export const TIP = [.7, 1.9, 3.7]; // where the closed fingers hold the thread
const at = (x, y) => [-x * SPAN, 0, (y + .14) * SPAN];
// the bones of finger i with the hand open: four points [x, y] on the ground's scale. The thumb is number 4
const LONG = [1, 1.10, .98, .76], bones = i => {
  if (i === 4) return [[-.17, -.30], [-.37, -.15], [-.48, .03], [-.51, .20]]; const q = i - 1.5, l = LONG[i]; let w = q * .235; const P = [[q * .130, .085 - .028 * q * q]]; for (const [d, t] of [[.33, .10], [.27, .02], [.25, 0]]) { const p = P[P.length - 1]; P.push([p[0] + sin(w) * d * l, p[1] + cos(w) * d * l]); w -= q * t; } return P;
};
export const make = {
  cutpurse(K) { K = thin(K, .66);
    const { Model, surf, ball, ringZ, tube, crv, T, RX, X, J, BRASS, CHINA, IRON, WIRE, EMBER, PETAL, INNER, TAU } = K, M = new Model(), up = RX(-PI / 2), k = SPAN;
    // A strip of paper along a line: half as wide as w(v), a little hollow, inked above and white below; the white stands out all round like the edge of a cut-out
    const leaf = (P, w, nv, o, y0 = 0) => {
      const c = crv(P.map(p => at(...p))), side = v => { const a = c(max(0, v - .02)), b = c(Math.min(1, v + .02)), x = b[0] - a[0], z = b[2] - a[2], l = Math.hypot(x, z) || 1; return [z / l, -x / l]; };
      const sheet = (more, y, flip) => surf(5, nv, (u, v) => { const p = c(v), s = side(v), e = (flip ? 1 - u : u) * 2 - 1, W = (w(v) + more) * e; return [p[0] + s[0] * W, y + .13 * w(v) * (1 - e * e) * 2 + y0, p[2] + s[1] * W]; });
      M.add(sheet(0, .035, 1), { ...o, mat: INNER, along: 1 }); M.add(sheet(.055, -.02, 0), { ...o, mat: CHINA });
    };
    for (let i = 0; i < 5; i++) {
      const B = bones(i), thumb = i === 4, R = thumb ? [.072, .048, .034, .004] : [.056, .044, .032, .003], a = at(...B[0]), b = at(...B[1]), d = [b[0] - a[0], 0, b[2] - a[2]], l = Math.hypot(d[0], d[2]), ax = [d[2] / l, 0, -d[0] / l], feel = [J.GAIT, a, ax, thumb ? .10 : .16], ph = i * .21, curl = [J.OPEN, b, ax, thumb ? -1.0 : -(1.25 + .08 * i)];
      leaf([B[0], [(B[0][0] + B[1][0]) / 2, (B[0][1] + B[1][1]) / 2], B[1]], v => (R[0] + (R[1] - R[0]) * v - .010 * sin(v * PI)) * k, 9, { j1: feel, ph });
      leaf([B[1], B[2], B[3]], v => (v < .5 ? R[1] * .84 + (R[2] - R[1] * .84) * v * 2 + .006 * sin(v * TAU * 1) : R[2] + (R[3] - R[2]) * pow(v * 2 - 1, 1.25)) * k, 16, { j1: curl, j2: feel, ph });
      // a vein of light down each, and the pins it turns on: it is a puppet of paper
      const line = (P, o, r) => M.add(tube(P.map(p => { const q = at(...p); return [q[0], .15, q[2]]; }), r, 4, 10, [0, 1, 0]), { mat: WIRE, along: 'v', ...o }); line([[B[0][0] * .4, -.20], B[0]], {}, .030); line([B[0], [(B[0][0] + B[1][0]) / 2, (B[0][1] + B[1][1]) / 2], B[1]], { j1: feel, ph }, .028); line([B[1], B[2], B[3]], { j1: curl, j2: feel, ph }, v => .028 * (1 - v * .9));
      M.add(ball([.15, .10, .15], [a[0], .10, a[2]], 12, 8), { mat: BRASS }); M.add(ball([.12, .13, .12], [b[0], .06, b[2]], 12, 8), { mat: BRASS, j1: feel, ph }); const c = at(...B[2]); M.add(ball([.085, .10, .085], [c[0], .06, c[2]], 10, 7), { mat: BRASS, j1: curl, j2: feel, ph });
    }
    // the palm, with a window cut in it round the heart
    const wide = y => { const s = (a, b) => { const t = Math.min(1, max(0, (y - a) / (b - a))); return t * t * (3 - 2 * t); }; return .165 + .075 * s(-.40, .05) + .03 * s(-.62, -.46) * (1 - s(-.46, -.34)) - .05 * s(.05, .16); }, palm = (more, y, flip) => surf(40, 7, (u, v) => {
      const a = (flip ? -u : u) * TAU, r0 = .118, dx = cos(a), dy = sin(a); let r = .1; for (let i = 0; i < 40; i++) { const x = dx * r, q = -.14 + dy * r; if (abs(x) > wide(q) || q > .145 - x * x * 1.1 || q < -.58) break; r += .015; } const R = r0 * (1 + .16 * cos(a * 8)) + (r + more / k - r0) * v, p = at(dx * R, -.14 + dy * R); return [p[0], y + .16 * sin(v * PI) + .05, p[2]]; });
    M.add(palm(0, .02, 0), { mat: INNER, along: 1 }); M.add(palm(.055, -.05, 1), { mat: CHINA });
    M.add(ball([.52, .34, .52], [0, .02, 0], 20, 12), { mat: EMBER }); for (const y of [.10, -.10]) M.add(ringZ(.55, .055, 0, 34, 6), { m: X(T(0, y, 0), up), mat: BRASS }); M.round(8, m => M.add(tube([[0, .16, .56], [0, .30, .36], [0, .34, .10]], v => .035 * (1.1 - v * .7), 5, 6, [1, 0, 0]), { m, mat: BRASS }), 'Y');
    // a gentleman's cuff: two pleated frills of white paper with a gilt hem, and a button
    const frill = (z0, len, r0, r1, n, amp) => surf(96, 5, (u, v) => { const e = u * 2 - 1, w = (r0 + (r1 - r0) * v) * (1 + .03 * sin(u * 40)), f = sin(u * PI * n), q = at(e * w, z0 - v * len - (v > .9 ? .012 * abs(f) : 0) + e * e * .02); return [q[0], amp * (.25 + v) * f + .02, q[2]]; });
    M.add(frill(-.55, .16, .145, .235, 13, .20), { mat: PETAL, along: 1, j1: [J.SWAY, at(0, -.55), [1, 0, 0], .06] }); M.add(frill(-.66, .20, .165, .29, 15, .26), { mat: PETAL, along: 1, j1: [J.SWAY, at(0, -.60), [1, 0, 0], .10] }); M.add(tube([at(-.16, -.545), at(0, -.565), at(.16, -.545)], .075, 7, 16, [0, 1, 0]), { mat: IRON }); M.add(ball([.13, .11, .13], [at(0, -.565)[0], .10, at(0, -.565)[2]], 12, 8), { mat: BRASS });
    for (let i = 0; i < 6; i++) { const x = (i - 2.5) * .075, a = at(x, -.80); M.add(tube([a, [a[0], -.05, a[2] - 1.1], [a[0] * 1.2, -.1, a[2] - 2.3 - (i % 3) * .5]], .018, 4, 12, [0, 1, 0]), { mat: WIRE, j1: [J.STREAM, a, [1, 0, 0], .8], ph: i / 6 }); } return M; // threads of other people's shadows
  }
};
