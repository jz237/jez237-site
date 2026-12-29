// Bodies of the harker, the skein's birds and the swell. Same rules as enemy-models.js: one merged mesh a kind, two joints a vertex, forward is +Z.
const { sin, cos, PI, pow, min, max, abs, hypot } = Math;
// Folded paper: triangles with one flat face each. t: [[a, b, c], ...], corners as [x, y, z]
const paper = tris => { const g = { p: [], n: [], uv: [], idx: [] }; for (const [a, b, c] of tris) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = hypot(...n) || 1; for (const q of [a, b, c]) { g.idx.push(g.p.length / 3); g.p.push(...q); g.n.push(n[0] / l, n[1] / l, n[2] / l); g.uv.push(0, .12); } } return g; };
const quad = (a, b, c, d) => [[a, b, c], [a, c, d]];

export const make = {
  // ---- the harker ---- a hearing horn as tall as a door, on three stilts. The horn's leaves close into a thorn when it goes, and the leaves at its back stand open when it is stuck
  harker(K) {
    const { Model, surf, lathe, ball, ringZ, tube, T, RX, RY, RZ, X, J, BRASS, CHINA, IRON, WIRE, EMBER, PETAL, INNER, GLASS, TAU, crv } = K, M = new Model();
    // eight leaves make the mouth. They stand in a wide trumpet and shut to a point
    const hinge = [0, .60, 1.05], shut = [J.CHARGE, hinge, [1, 0, 0], 1.40], line = crv([[.60, 1.05], [1.02, 1.31], [1.46, 1.54], [1.90, 1.74], [2.30, 1.92], [2.50, 1.90]]);
    const leaf = k => (u, v) => { const s = u * 2 - 1, [r, z] = line(v), w = PI / 8 * 1.10 * (1 - .30 * pow(v, 3)), a = s * w, dip = .10 * s * s * v; return [sin(a) * (r - dip) * k, cos(a) * (r - dip) * k, z + (k < 1 ? .05 : 0) + .20 * s * pow(v, .8)]; }; /* each leaf laps the next, so shut they wind about one another */
    M.round(8, (m, i) => {
      const out = leaf(1), inn = leaf(.965); M.add(surf(7, 14, out), { m, mat: i % 2 ? CHINA : IRON, j1: shut, ph: i / 8 }); M.add(surf(7, 14, (u, v) => inn(1 - u, v)), { m, mat: INNER, j1: shut, ph: i / 8 });
      M.add(tube([0, .2, .4, .6, .8, 1].map(v => { const q = out(.5, v); return [q[0], q[1] + .02, q[2] - .02]; }), v => .055 * (1.15 - .6 * v), 5, 14, [1, 0, 0]), { m, mat: BRASS, j1: shut, ph: i / 8 }); M.add(tube([0, .25, .5, .75, 1].map(u => out(u, 1)), .040, 5, 10, [0, 0, 1]), { m, mat: BRASS, j1: shut, ph: i / 8 });
      M.add(tube([.06, .35, .65, .93].map(v => { const q = inn(.5, v); return [q[0], q[1] - .035, q[2] + .02]; }), .020, 4, 10, [1, 0, 0]), { m, mat: WIRE, j1: shut, ph: i / 8 });
    }, 'Z', PI / 8);
    // the throat, ringed like a trachea, down to a small bright drum
    M.add(lathe([[.24, -1.05], [.27, -.6], [.33, -.1], [.43, .45], [.56, .86], [.64, 1.06]], 28, 16, { mod: (a, v) => 1 + .06 * pow(abs(sin(v * PI * 6)), 3) }), { mat: BRASS }); M.add(ringZ(.64, .055, 1.05, 32, 6), { mat: IRON }); M.add(ringZ(.50, .035, .62, 28, 5), { mat: CHINA }); M.add(ringZ(.36, .035, .08, 24, 5), { mat: IRON }); M.add(ringZ(.34, .05, .66, 24, 6), { mat: WIRE, along: 1 });
    // the thorn: it waits down the throat, and comes out through the leaves when they shut
    M.add(lathe([[0, -1.5], [.20, -1.45], [.26, -1.1], [.20, -.4], [.12, .45], [0, 1.5]], 14, 18, { mod: (a, v) => 1 + .16 * sin(a * 5 + v * 16) }), { mat: K.DRILL, j1: [J.PUSH, [0, 0, 0], [0, 0, 1], 3.1] }); M.add(ball(.07, [0, 0, 1.42], 8, 6), { mat: WIRE, along: 1, j1: [J.PUSH, [0, 0, 0], [0, 0, 1], 3.1] });
    // a second, smaller ear on a bent pipe: it ticks round on its own
    const crane = [[0, .28, -.35], [0, .78, -.55], [0, 1.22, -.35], [0, 1.32, .12]], ear = [J.SWAY, [0, .6, -.45], [0, 1, 0], .42], ear2 = [J.SWAY, [0, -.72, -.53], [0, 1, 0], .42]; M.add(tube(crane, v => .055 + .03 * v, 7, 16, [1, 0, 0]), { mat: BRASS, j1: ear, ph: .15 }); M.add(lathe([[.075, 0], [.11, .14], [.22, .30], [.42, .42], [.45, .40]], 20, 10), { m: X(T(0, 1.32, .08), RX(-.10)), mat: CHINA, j1: ear2, ph: .15 }); M.add(ringZ(.44, .025, .41, 22, 5), { m: X(T(0, 1.32, .08), RX(-.10)), mat: BRASS, j1: ear2, ph: .15 });
    // behind: a coil of pipe round a soft lit bulb, under five leaves of iron that lift when it cannot move
    M.add(tube(Array.from({ length: 34 }, (_, i) => { const a = i / 33 * TAU * 2.6, r = .30 + .30 * i / 33; return [cos(a) * r, sin(a) * r, -1.05 - .30 * i / 33 + .08 * sin(a)]; }), v => .11 - .05 * v, 7, 110, [0, 0, 1]), { mat: BRASS });
    M.add(ball([.44, .44, .56], [0, 0, -1.72], 18, 12), { mat: EMBER }); M.add(ball([.56, .56, .72], [0, 0, -1.76], 20, 12), { clear: 1, mat: GLASS });
    M.round(5, (m, i) => { const h = [0, .56, -1.10], j = [J.OPEN, h, [1, 0, 0], 1.35], f = (u, v) => { const s = u * 2 - 1, w = .44 * pow(sin(PI * (.22 + .78 * v * .97)), .7), r = .60 + .22 * sin(v * 2.6) - .42 * v * v; return [s * w, r - s * s * w * .42, -1.10 - v * 1.45]; }; M.add(surf(6, 10, f), { m, mat: PETAL, j1: j, ph: i / 5 }); M.add(tube([0, .3, .6, .95].map(v => { const q = f(.5, v); return [q[0], q[1] + .02, q[2]]; }), v => .045 * (1.2 - v), 5, 10, [1, 0, 0]), { m, mat: BRASS, j1: j, ph: i / 5 }); }, 'Z', .3);
    // the saddle and three stilts, thin as reeds, with a knee above the hip
    M.add(lathe([[.0, -.66], [.16, -.62], [.30, -.48], [.26, -.34], [.34, -.24], [.30, -.1]], 18, 12), { m: X(T(0, 0, -.25), RX(-PI / 2)), mat: IRON });
    [[.62, 0], [PI - .62, .37], [PI * 1.5, .68]].forEach(([a, ph], i) => {
      const m = X(T(0, -.42, -.25), RY(-a)), hip = [.18, 0, 0], knee = [1.12, .92, 0], ankle = [1.72, -2.35, 0], foot = [1.80, -3.95, 0], step = [J.GAIT, hip, [0, 0, 1], .17], fold = [J.CHARGE, [0, 0, 0], [1, 0, 0], 1.18];
      const g = X(m), inv = RY(a), ax = [1, 0, 0]; { const e = inv.elements; ax[0] = e[0]; ax[1] = e[1]; ax[2] = e[2]; } fold[2] = ax; /* they fold back together, whichever way each one stands */
      const add = (geo, mat, o = {}) => M.add(geo, { m: g, mat, j1: step, j2: fold, ph, ...o });
      add(tube([hip, [.55, .62, 0], knee], v => .13 - .03 * v, 7, 10, [0, 0, 1]), IRON); add(ball(.17, knee, 10, 8), CHINA); add(ringZ(.12, .03, 0, 14, 5), BRASS, { m: X(g, T(...knee), RX(0)) });
      add(tube([knee, [1.46, -.7, 0], ankle], v => .088 - .020 * v, 6, 16, [0, 0, 1]), BRASS); add(tube([[knee[0] - .10, knee[1] - .1, 0], [1.28, -.6, 0], [ankle[0] - .02, ankle[1] + .1, 0]], .014, 4, 10, [0, 0, 1]), WIRE); add(ball([.065, .10, .065], ankle, 8, 6), CHINA);
      add(tube([ankle, [1.80, -3.1, 0], foot], v => .066 * (1.15 - .5 * v), 6, 10, [0, 0, 1]), IRON); add(ball([.17, .06, .17], foot, 9, 6), BRASS);
    });
    return M;
  },
  // ---- one bird of the skein ---- one sheet of paper: a long neck, a keel, two wings of two folds each, a forked tail; the creases carry the light
  skein(K) {
    const { Model, tube, ball, J, CHINA, WIRE, EMBER, PETAL, S, X } = K, M = new Model();
    const beak = [0, .10, 1.72], brow = [0, .20, 1.36], nape = [0, .13, .92], keel = [0, -.24, .18], back = [0, .15, .12], rump = [0, .06, -.72];
    for (const s of [1, -1]) {
      const m = S(s, 1, 1), side = [.17, .02, .22], hipR = [.13, 0, -.62];
      M.add(paper([[beak, brow, [.055, .07, 1.30]], [brow, nape, [.055, .07, 1.30]], [[.055, .07, 1.30], nape, [.07, .0, .85]], [beak, [.055, .07, 1.30], [0, .02, 1.28]], [[0, .02, 1.28], [.055, .07, 1.30], [.07, .0, .85]], [nape, back, side], [nape, side, [.07, 0, .85]], [[.07, 0, .85], side, keel], [[.07, 0, .85], keel, [0, -.06, .84]], [back, rump, hipR], [back, hipR, side], [side, hipR, keel], [keel, hipR, [0, -.05, -.70]]]), { m, mat: CHINA });
      // tail: a long fold on each side, that opens like a pair of shears
      const tj = [J.OPEN, [.03, 0, -.62], [0, 1, 0], -.34]; M.add(paper([[rump, [.40, .16, -1.72], [.10, .02, -1.30]], [rump, [.10, .02, -1.30], hipR], [[.10, .02, -1.30], [.40, .16, -1.72], [.16, -.06, -1.20]]]), { m, mat: CHINA, j1: tj }); M.add(tube([rump, [.24, .12, -1.25], [.40, .17, -1.74]], .015, 4, 8), { m, mat: WIRE, j1: tj, along: 'v' });
      // the wing: shoulder and wrist are two hinges, and the wrist beats a little after the shoulder
      const sh = [.12, .10, .1], wr = [1.02, .20, .16], beat = [J.GAIT, sh, [0, 0, 1], .66], hand = [J.GAIT, wr, [.10, 0, 1], .62];
      const a = [.12, .11, .56], b = [.55, .20, .62], c = [1.02, .22, .52], d = [1.02, .14, -.34], e = [.52, .06, -.52], f = [.12, .06, -.46], r = [.55, .15, .08];
      M.add(paper([[a, b, r], [a, r, f], [b, c, r], [r, c, d], [r, d, e], [r, e, f]]), { m, mat: CHINA, j1: beat, ph: 0 });
      const t = [2.42, .16, -.62], u = [1.70, .24, .30], v = [1.62, .10, -.52], q = [1.40, .16, -.02]; M.add(paper([[c, u, q], [c, q, d], [u, t, q], [q, t, v], [q, v, d]]), { m, mat: CHINA, j1: hand, j2: beat, ph: 0 });
      M.add(tube([a, b, c], v2 => .020, 4, 8), { m, mat: WIRE, along: 'v', j1: beat, ph: 0 }); M.add(tube([c, u, t], v2 => .021 * (1.15 - .7 * v2), 4, 10), { m, mat: WIRE, along: 'v', j1: hand, j2: beat, ph: 0 }); M.add(tube([r, [.8, .15, -.12], d], .010, 4, 5), { m, mat: WIRE, along: 1, j1: beat, ph: 0 }); M.add(tube([q, [1.9, .14, -.3], t], .010, 4, 6), { m, mat: WIRE, along: 1, j1: hand, j2: beat, ph: 0 });
    }
    // in the breast a small flame, that only burns up in the one that leads
    M.add(ball([.10, .10, .26], [0, .0, .30], 10, 8), { mat: EMBER }); M.add(ball([.045, .045, .045], [0, .15, 1.42], 7, 5), { mat: EMBER }); M.add(tube([brow, nape, back, rump], .014, 4, 12, [1, 0, 0]), { mat: WIRE, along: 'v' }); return M;
  },
  // ---- the swell ---- a concertina that breathes by itself: two pierced end plates, a belly of folded paper between them. enemy-minds-g.js draws it out along X as it fills
  swell(K) {
    const { Model, surf, lathe, ball, ringZ, tube, T, RX, RY, RZ, S, X, J, BRASS, CHINA, IRON, WIRE, EMBER, PETAL, PIERCED, INNER, TAU } = K, M = new Model(), side = RY(PI / 2), six = (a, k = .055) => 1 - k * pow(abs(sin(a * 3)), 1.4);
    // the folds: eight ridges, widest in the middle. Each fold runs from a deep valley, where the light comes through, to a gilt ridge
    const N = 8, H = 1.0, x = i => -H + 2 * H * i / (N * 2), belly = z => 1.16 + .42 * cos(z * PI / 2.3);
    for (let i = 0; i < N * 2; i++) { const up = i % 2 === 0, z0 = x(up ? i : i + 1), z1 = x(up ? i + 1 : i), r0 = belly(z0) * .66, r1 = belly(z1); M.add(surf(48, 3, (u, v) => { const a = (up ? u : 1 - u) * TAU + PI / 6, r = r0 + (r1 - r0) * v, k = r * six(a); return [cos(a) * k, sin(a) * k, z0 + (z1 - z0) * v]; }), { m: side, mat: PETAL, ph: .3 }); }
    for (let i = 0; i < N; i++) { const z = x(i * 2 + 1), r = belly(z) * 1.004; M.add(surf(48, 5, (u, v) => { const a = u * TAU + PI / 6, b = -v * TAU, q = r * six(a) + cos(b) * .026; return [cos(a) * q, sin(a) * q, z + sin(b) * .026]; }), { m: side, mat: i % 7 === 0 ? WIRE : BRASS, along: .4 }); }
    M.add(ball([.52, .52, .96], [0, 0, 0], 18, 12), { m: side, mat: EMBER });
    // the end plates: six-sided, pierced, with a rose of keys and a hand strap
    for (const s of [1, -1]) {
      const m = X(RY(s * PI / 2), T(0, 0, H)), slab = (r, z0, z1, mat, k = .055) => M.add(surf(48, 6, (u, v) => { const a = u * TAU + PI / 6, p = [[0, 0], [1, 0], [1.03, .3], [1.03, .7], [1, 1], [0, 1]], n = min(4, Math.floor(v * 5)), f = v * 5 - n, q = p[n][0] + (p[n + 1][0] - p[n][0]) * f, h = p[n][1] + (p[n + 1][1] - p[n][1]) * f; return [cos(a) * r * q * six(a, k), sin(a) * r * q * six(a, k), z0 + (z1 - z0) * h]; }), { m, mat });
      slab(1.30, 0, .16, IRON); slab(1.12, .16, .22, PIERCED); M.add(ringZ(1.27, .05, .16, 6, 6, { flat: 1 }), { m: X(m, RZ(PI / 6)), mat: BRASS }); M.add(lathe([[.50, .20], [.46, .30], [.30, .34], [.20, .44], [.08, .48], [0, .49]], 24, 10), { m, mat: BRASS });
      M.round(6, (r, i) => { M.add(lathe([[.075, .20], [.085, .32], [.05, .37], [0, .375]], 9, 6), { m: X(m, r, T(.78, 0, 0)), mat: i % 2 ? CHINA : BRASS, j1: [J.PUSH, [0, 0, 0], [0, 0, 1], -.10 * (1 + i % 3)] }); }, 'Z'); M.round(6, r => M.add(ball([.10, .10, .07], [1.22, 0, .10], 9, 6), { m: X(m, r, RZ(PI / 6)), mat: BRASS }), 'Z');
      M.add(tube([[0, .98, .16], [0, .72, .52], [0, 0, .66], [0, -.72, .52], [0, -.98, .16]], .085, 7, 22, [1, 0, 0], .45), { m, mat: IRON });
      // a pair of tassels that show which way it is being pushed
      for (const q of [-1, 1]) M.add(tube([[q * .55, -1.06, .1], [q * .58, -1.35, .12], [q * .60, -1.62, .12], [q * .58, -1.92, .1]], v => v < .14 ? .06 : .026 + .060 * v, 7, 16, [1, 0, 0]), { m, mat: PETAL, along: 'v', j1: [J.STREAM, [q * .55, -1.06, .1], [0, 1, 0], .55] });
    }
    return M;
  }
};
