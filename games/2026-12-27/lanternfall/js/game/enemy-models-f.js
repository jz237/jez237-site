// The pendle: a mobile that has learned to hunt. Three turned arms over an empty middle with a pale flame in it; the moons are bodies of their own (enemy-minds-f.js hangs them).
// Same rules as enemy-models.js: one merged mesh a kind, two joints a vertex, forward is +Z.
const { sin, cos, PI } = Math;
export const make = {
  pendle(K) {
    const { Model, lathe, ball, ringZ, tube, surf, T, RX, RY, RZ, X, J, BRASS, CHINA, WIRE, EMBER, PETAL, SILVER, GLOW, TAU } = K, M = new Model(), turn = [J.SPIN, [0, 0, 0], [0, 1, 0], 1], up = RX(-PI / 2);
    // the knot everything hangs from: a turned finial, tied with wire
    M.add(lathe([[0, .98], [.10, 1.0], [.15, 1.06], [.09, 1.13], [.13, 1.19], [.20, 1.25], [.12, 1.33], [.05, 1.40], [.075, 1.47], [.045, 1.54], [.012, 1.72], [0, 1.86]], 18, 40), { m: up, mat: BRASS, j1: turn }); for (const z of [1.09, 1.16, 1.36]) M.add(ringZ(.115, .018, z, 18, 5), { m: up, mat: WIRE, along: .3, j1: turn });
    // three arms, each swept out like an eyebrow, with a curl at the tip that the thread is tied to and a small weight on the short end
    const arm = [[-.42, .92, -.16], [-.30, 1.08, -.10], [0, 1.24, 0], [.42, 1.33, .06], [.88, 1.18, .10], [1.18, .90, .08], [1.30, .66, 0], [1.22, .52, -.06], [1.10, .56, -.05], [1.12, .66, -.02]];
    M.round(3, (m, i) => { const j2 = [J.SWAY, [0, 1.24, 0], [0, 0, 1], .035]; M.add(tube(arm, v => .052 * (.35 + 1.0 * sin(PI * Math.min(1, v * 1.15)) ** .7), 8, 44, [0, 0, 1], 1.35), { m, mat: BRASS, j1: turn, j2, ph: i / 3 }); M.add(ball([.10, .13, .10], [-.44, .84, -.17], 10, 8), { m, mat: CHINA, j1: turn, j2, ph: i / 3 }); M.add(ball(.045, [1.13, .69, -.02], 8, 6), { m, mat: WIRE, along: 1, j1: turn, j2, ph: i / 3 });
      // a leaf of china along the back of the arm, that lifts as it winds
      const leaf = (u, v) => { const s = u * 2 - 1, w = .25 * sin(PI * Math.pow(v, .75)) ** .8 * (1 - .15 * v), a = .30 + v * .92, y = 1.36 + .10 * sin(a * 2.2) - .62 * Math.max(0, v - .35) ** 2; return [a + .10 * v * Math.abs(s), y + .055 * (1 - s * s) + .05 * v, s * w + .06 * v]; }; M.add(surf(8, 14, leaf), { m, mat: PETAL, j1: [J.CHARGE, [.30, 1.33, 0], [0, 0, 1], .55], j2: turn, ph: i / 3 });
      // the wires that carry the cradle
      M.add(tube([[.10, 1.02, 0], [.34, .86, .02], [.60, .55, .02], [.69, .12, 0]], .014, 5, 14, [0, 0, 1]), { m, mat: WIRE, j1: turn, ph: i / 3, along: 'v' }); }, 'Y');
    // the cradle: two hoops at a slant, turning through one another round nothing
    const hoop = (m, R, k, n) => { M.add(ringZ(R, .032, 0, 56, 8, { tall: 1.7 }), { m, mat: BRASS, j1: k }); for (let i = 0; i < n; i++) { const a = i / n * TAU; M.add(ball([.028, .028, .06], [cos(a) * (R + .035), sin(a) * (R + .035), 0], 6, 5), { m, mat: i % 2 ? SILVER : CHINA, j1: k }); } };
    hoop(X(RX(PI / 2), RY(.26)), .74, [J.SPIN, [0, 0, 0], [0, 0, 1], -1.4], 12); hoop(X(RZ(.5), RY(PI / 2), RX(.2)), .60, [J.SPIN, [0, 0, 0], [0, 1, 0], 1.9], 8); M.add(ringZ(.46, .012, 0, 40, 6), { m: X(RX(1.0), RY(.4)), mat: WIRE, along: 'u', j1: [J.SPIN, [0, 0, 0], [1, 0, 0], 2.4] });
    // the flame that floats in the middle, and a breath of light round it
    M.add(lathe([[0, -.30], [.13, -.25], [.205, -.10], [.20, .05], [.13, .22], [.06, .38], [.018, .52], [0, .62]], 18, 22), { m: up, mat: EMBER, j1: [J.SWAY, [0, -.2, 0], [0, 0, 1], .10] }); M.add(lathe([[0, -.16], [.075, -.12], [.10, -.02], [.06, .12], [.02, .24], [0, .30]], 12, 12), { m: up, mat: GLOW, clear: 1, j1: [J.SWAY, [0, -.2, 0], [0, 0, 1], .13] });
    // under it a drop-chain of beads, trailing
    const tail = [[0, -.74, 0], [0, -1.1, 0], [0, -1.5, 0], [0, -1.95, 0]], j = [J.STREAM, [0, -.74, 0], [0, 1, 0], .7]; M.add(tube(tail, .012, 5, 22, [0, 0, 1]), { mat: WIRE, j1: j, along: 'v' }); [[-.80, .075], [-.96, .05], [-1.08, .09], [-1.24, .05], [-1.38, .07], [-1.56, .045], [-1.72, .055]].forEach(([y, r], i) => M.add(ball([r, r * 1.25, r], [0, y, 0], 10, 8), { mat: i % 3 === 2 ? CHINA : i % 3 ? BRASS : SILVER, j1: j, along: (-y - .74) / 1.21 })); M.add(lathe([[0, -2.32], [.05, -2.18], [.085, -2.06], [.05, -1.98], [0, -1.94]], 10, 10), { m: up, mat: EMBER, j1: j, along: 1 });
    M.round(3, (m, i) => M.add(tube([[.69, .12, 0], [.52, -.32, 0], [.24, -.60, 0], [0, -.74, 0]], .013, 5, 14, [0, 0, 1]), { m, mat: WIRE, along: 'v', j1: turn, ph: i / 3 }), 'Y'); return M;
  },
  // a moon of black pearl: scarred, inlaid with a crescent of bone, capped with gold where the thread is tied, with a seam of light round it that burns up before it flies
  'pendle-moon'(K) {
    const { Model, lathe, ball, ringZ, surf, T, RX, X, PETAL, BRASS, IRON, WIRE, EMBER, TAU } = K, M = new Model(), up = RX(-PI / 2), pits = [[.7, .25, .66, .30], [-.45, -.35, .82, .36], [-.8, .4, -.3, .32], [.35, -.55, -.76, .38], [.1, .6, -.78, .24], [.85, -.45, -.1, .22], [-.2, .35, .91, .18], [-.6, -.6, -.5, .2]].map(([x, y, z, w]) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l, w]; });
    M.add(surf(36, 26, (u, v) => { const a = u * TAU, b = (v - .5) * PI, x = cos(a) * cos(b), y = sin(b), z = -sin(a) * cos(b); let r = 1; for (const [px, py, pz, w] of pits) { const q = Math.acos(Math.min(1, x * px + y * py + z * pz)) / w; if (q < 1.6) r += q < 1 ? -.26 * w * (1 - q * q) : 0, r += .07 * w * Math.exp(-(((q - 1.05) / .2) ** 2)); } r -= .045 * Math.exp(-((y / .035) ** 2)); return [x * r, y * r, z * r]; }), { mat: IRON });
    for (const q of [0, 1]) M.add(surf(8, 26, (u, v) => { const b = (v - .5) * PI * .80, k = cos(b * 1.25), lo = -.98 * k, hi = .02 - .30 * k + .28 * (1 - k), a = lo + (Math.max(hi, lo) - lo) * u + .25; return [sin(a) * cos(b) * 1.012, sin(b) * 1.012, cos(a) * cos(b) * 1.012]; }), { m: X(K.RY(q * PI + .4), K.RZ(.35)), mat: PETAL, along: 1 }); M.add(ringZ(.972, .022, 0, 56, 6), { m: up, mat: EMBER }); M.add(lathe([[.46, .885], [.34, .97], [.17, 1.02], [.11, 1.10], [.06, 1.13], [0, 1.14]], 18, 14), { m: up, mat: BRASS }); M.add(ringZ(.10, .024, 0, 18, 6), { m: T(0, 1.22, 0), mat: BRASS }); M.add(lathe([[0, -1.14], [.05, -1.10], [.10, -1.02], [.30, -.975], [.34, -.93]], 16, 10), { m: up, mat: BRASS });
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, b = .55; M.add(ball(.032, [cos(a) * cos(b) * .99, sin(b) * .99, sin(a) * cos(b) * .99], 6, 5), { mat: WIRE, along: 1 }); } return M;
  }
};
