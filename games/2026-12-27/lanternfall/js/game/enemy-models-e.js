// The body of the Watcher (hollow IX): a tall figure of white porcelain with no face, a broken plate for a halo and a long candle-snuffer in its hand.
// Same rules as enemy-models.js: one merged mesh a kind, two joints a vertex, forward is +Z. It never moves smoothly, so its joints are poses, not motions.
const { sin, cos, abs, pow, PI, sqrt, max } = Math;
// Bare china: without its uv the painted lines find nowhere to run
const plain = g => { g.uv.fill(0); return g; };
// Lays a shape in place before it is given its joints, which then stay as they are written
const laid = (K, g, m) => { const V = new K.THREE.Vector3(), q = new K.THREE.Matrix3().getNormalMatrix(m); for (let i = 0; i < g.p.length; i += 3) { V.fromArray(g.p, i).applyMatrix4(m).toArray(g.p, i); V.fromArray(g.n, i).applyMatrix3(q).normalize().toArray(g.n, i); } return g; };
const NECK = [0, 1.62, 0], HEAD = [0, 2.12, .07], HR = [.27, .37, .30];
// A place on the front of the head, x and y across the face in units of its half width and height, `out` metres proud of it
const skin = (x, y, out = .012) => { const z = sqrt(max(.02, 1 - x * x - y * y)); return [HEAD[0] + x * (HR[0] + out), HEAD[1] + y * (HR[1] + out), HEAD[2] + z * (HR[2] + out)]; };
// The head is made at one size and set on a longer neck at another
const headJoint = K => ({ m: K.X(K.T(0, 2.42, .02), K.S(1.26), K.T(0, -HEAD[1], 0)), j1: [K.J.SWING, NECK, [0, 0, 1], 1], c: NECK, ph: .5 });

export const make = {
  watcher(K) {
    const { Model, lathe, ball, ringZ, tube, surf, crv, T, RX, RY, RZ, S, X, J, BRASS, CHINA, IRON, WIRE, EMBER, PETAL, PIERCED, TAU } = K, M = new Model(), up = RX(-PI / 2), hj = headJoint(K), slim = S(.80, 1, .80), low = X(slim, up);
    // the gown: a bell of folded china over a lamp, its hem pierced so that the light falls out in small stars
    M.add(lathe([[1.30, -2.92], [1.22, -2.62], [1.02, -1.9], [.78, -1.1], [.52, -.3], [.31, .28], [.27, .42]], 56, 26, { mod: (a, v) => 1 + .085 * (1 - v) * (1 - .3 * v) * cos(a * 13) * (1 - .55 * pow(max(0, sin(a)), 2)) }), { m: low, mat: CHINA, ph: .1, ao: (u, v) => .62 + .38 * (.5 + .5 * cos(u * TAU * 13)) });
    const hem = lathe([[1.36, -2.98], [1.43, -2.84], [1.38, -2.62], [1.27, -2.42]], 60, 6); for (let i = 1; i < hem.uv.length; i += 2) hem.uv[i] = .12 + .39 * hem.uv[i]; M.add(hem, { m: low, mat: PIERCED, ph: .2 }); M.add(ringZ(1.38, .035, -2.98, 48, 6), { m: low, mat: BRASS, ph: .2 }); M.add(ringZ(1.27, .026, -2.44, 48, 6), { m: low, mat: BRASS, ph: .2 });
    M.add(ball([.40, .40, .62], [0, 0, -2.25], 16, 11), { m: low, mat: EMBER, ph: .3 }); M.round(3, m => M.add(tube([[1.3, -2.66, 0], [.8, -2.72, 0], [.3, -2.6, 0]], .03, 4, 6, [0, 0, 1]), { m: X(slim, m), mat: BRASS, ph: .3 }), 'Y');
    // two tiers of long panels, like the petals of a closed flower turned down, each with its gilt lip
    const fall = (r0, r1, y0, y1, wide) => { const c = crv([[r0, y0], [r0 + (r1 - r0) * .38, y0 + (y1 - y0) * .33], [r0 + (r1 - r0) * .76, y0 + (y1 - y0) * .7], [r1 + .05, y1]]); return (u, v) => { const [r, y] = c(v), w = wide * pow(sin(PI * (.20 + .66 * v)), .6) * (1 - pow(v, 7) * .75), s = u * 2 - 1, a = -s * w; return [sin(a) * (r + .06 - .05 * s * s), y + .16 * s * s * v, cos(a) * (r + .06 - .05 * s * s)]; }; };
    M.round(9, (m, i) => M.add(surf(8, 14, fall(.62, 1.2, -.62, -2.3 + .16 * sin(i * 2.3), .40)), { m: X(slim, m), mat: PETAL, ph: .13 + i * .07 }), 'Y', .2);
    M.round(7, (m, i) => M.add(surf(8, 13, fall(.33, .86, .30, -1.12 + .12 * sin(i * 1.7), .52)), { m: X(slim, m), mat: PETAL, ph: .41 + i * .08 }), 'Y');
    // waist, breast, shoulders
    M.add(ringZ(.31, .045, .33, 30, 6), { m: up, mat: BRASS, ph: .33 }); M.add(lathe([[.27, .34], [.25, .5], [.31, .82], [.40, 1.1], [.42, 1.26], [.30, 1.42], [.13, 1.52]], 30, 18, { mod: a => 1 - .20 * abs(sin(a)) }), { m: up, mat: CHINA, ph: .36 });
    M.round(5, (m, i) => M.add(tube([[0, .42, .29], [0, .7, .325], [0, 1.02, .39], [0, 1.24, .41]], .012, 4, 9, [1, 0, 0]), { m: X(RY((i - 2) * .32), S(1, 1, .9)), mat: BRASS, ph: .36 }), 'Y');
    const cape = (i, n, L) => { const c = crv([[.14, 1.55], [.36, 1.46], [.60, 1.24], [.74, 1.24 - L]]); return (u, v) => { const [r, y] = c(v), s = u * 2 - 1, a = -s * (PI / n * 1.28) * pow(sin(PI * (.24 + .62 * v)), .5); return [sin(a) * r * 1.1, y + .06 * s * s * v, cos(a) * r * .86]; }; }; M.round(8, (m, i) => M.add(surf(7, 9, cape(i, 8, abs(i - 4) < 2 ? .62 : .34)), { m, mat: PETAL, ph: .62 + i * .045 }), 'Y', PI / 8);
    // the neck in its high collar, and the head: an egg, nothing more
    M.add(lathe([[.17, 1.46], [.12, 1.62], [.092, 1.84], [.10, 2.02], [.13, 2.16]], 16, 11), { m: up, mat: CHINA, ph: .5 }); for (const y of [1.52, 1.585, 1.65, 1.715]) M.add(ringZ(.152 - (y - 1.52) * .24, .017, y, 22, 5), { m: up, mat: BRASS, ph: .5 });
    M.add(plain(ball(HR, HEAD, 26, 20)), { mat: CHINA, ...hj });
    // hair of the same china, drawn back in smooth lobes to a knot
    for (const [x, a] of [[-.17, .5], [.17, -.5], [-.09, .22], [.09, -.22], [0, 0]]) M.add(plain(tube([[x * .5, 2.41, .22], [x * 1.25, 2.50, .02], [x * 1.3, 2.38, -.20], [x * .5, 2.14, -.34]], v => .085 + .05 * sin(v * PI), 8, 12, [1, 0, 0], .8)), { mat: CHINA, ...hj }); M.add(ball([.12, .12, .10], [0, 2.17, -.40], 12, 8), { mat: BRASS, ...hj });
    M.add(tube(Array.from({ length: 13 }, (_, i) => { const a = -1.25 + i / 12 * 2.5; return [sin(a) * .285, 2.36 + .06 * cos(a), .07 + cos(a) * .215]; }), .012, 4, 24, [0, 1, 0]), { mat: BRASS, ...hj });
    // the halo: a great plate, broken and mended with gold. One piece is missing; one hangs by its seam
    const HN = 11, dish = (a0, a1) => (u, v) => { const a = a0 + (a1 - a0) * u, r = .54 + .60 * v; return [cos(a) * r, sin(a) * r, .10 * v * v + .012 * sin(v * PI * 3)]; }, cuts = [0]; for (let i = 0; i < HN; i++) cuts.push(cuts[i] + 1 + .42 * sin(i * 4.1 + 1)); const all = cuts[HN];
    for (let i = 0; i < HN; i++) { if (i === 1) continue; const a0 = cuts[i] / all * TAU + .012, a1 = cuts[i + 1] / all * TAU - .012, am = (a0 + a1) / 2, slip = i === 8 ? X(T(cos(am) * .13, sin(am) * .13 - .05, .07), RZ(.10)) : new K.THREE.Matrix4(), m = X(T(0, 2.46, -.36), RX(-.10), S(1.16), slip), ph = (i * .618) % 1;
      M.add(plain(surf(9, 8, dish(a0, a1))), { m, mat: CHINA, ph }); M.add(tube([0, .25, .5, .75, 1].map(t => dish(a0, a1)(t, 1)), .017, 4, 10, [0, 0, 1]), { m, mat: BRASS, ph }); M.add(tube([0, .25, .5, .75, 1].map(t => dish(a0, a1)(t, 0)), .015, 4, 10, [0, 0, 1]), { m, mat: BRASS, ph }); M.add(tube([0, .3, .6, 1].map(t => { const p = dish(a0 - .012, a1)(0, t); return [p[0], p[1], p[2] + .008]; }), v => .015 + .008 * sin(v * 9), 4, 9, [0, 0, 1]), { m, mat: WIRE, along: .4, ph }); M.add(ball(.034, [cos(am) * 1.0, sin(am) * 1.0, .10], 7, 5), { m, mat: BRASS, ph }); }
    for (const a of [-2.2, -.94, .6, 2.5]) M.add(tube([[0, 2.1, -.14], [cos(a) * .32, 2.40 + sin(a) * .32, -.36], [cos(a) * .64, 2.46 + sin(a) * .64, -.37]], .014, 4, 6, [0, 0, 1]), { mat: BRASS, ph: .5 });
    // the left hand lies on the breast; it opens towards you
    const jl = { j1: [J.OPEN, [-.42, 1.26, .02], [1, 0, 0], -.95], ph: .7 }, jr = { j1: [J.OPEN, [.44, 1.26, .02], [1, 0, 0], 1.02], ph: .9 }, js = { j1: [J.SLIDE, [.44, 1.26, .02], [0, 1, 0], 1.45], j2: jr.j1, ph: .9 };
    const hand = (at, fwd, o) => { for (let i = 0; i < 4; i++) { const s = (i - 1.5) * .034; M.add(tube([at, [at[0] + fwd[0] * .5 + s, at[1] + fwd[1] * .5, at[2] + fwd[2] * .5], [at[0] + fwd[0] * (1.15 - abs(s) * 3) + s * 1.5, at[1] + fwd[1] * (1.15 - abs(s) * 3), at[2] + fwd[2] * 1.05]], v => .023 * (1.2 - .7 * v), 5, 6, [1, 0, 0]), { mat: CHINA, ...o }); } };
    M.add(plain(tube([[-.40, 1.27, .02], [-.62, .98, .10], [-.60, .72, .30], [-.36, .80, .48], [-.14, .92, .50]], v => .085 - .045 * v, 8, 20, [0, 0, 1])), { mat: CHINA, ...jl }); M.add(laid(K, lathe([[.075, 0], [.12, .05], [.20, .22], [.17, .24]], 14, 6), X(T(-.46, .76, .43), RY(-2.0), RX(.25))), { mat: PETAL, ...jl }); hand([-.13, .92, .50], [.20, .07, -.03], jl);
    // the right holds the snuffer upright, like a crook. OPEN brings it over and down until the cap hangs above you
    M.add(plain(tube([[.42, 1.27, .02], [.66, .96, .06], [.70, .66, .26], [.72, .74, .56], [.72, .84, .70]], v => .085 - .042 * v, 8, 20, [0, 0, 1])), { mat: CHINA, ...jr }); M.add(laid(K, lathe([[.075, 0], [.12, .05], [.20, .22], [.17, .24]], 14, 6), X(T(.72, .71, .46), RY(PI), RX(.2))), { mat: PETAL, ...jr }); hand([.72, .84, .68], [-.03, .10, .10], jr);
    M.add(tube([[.72, -1.55, .74], [.72, -.2, .75], [.72, 1.4, .75], [.72, 2.5, .74], [.72, 2.95, .86], [.72, 3.02, 1.14], [.72, 2.84, 1.34]], v => .026 + .012 * abs(sin(v * 22)) * (v < .6 ? 1 : 0), 7, 58, [1, 0, 0]), { mat: BRASS, ...js }); for (const y of [-1.5, -.2, .55, 1.15, 2.3]) M.add(ball([.055, .075, .055], [.72, y, .75], 9, 7), { mat: y === -.2 || y === 2.3 ? CHINA : BRASS, ...js });
    M.add(tube(Array.from({ length: 18 }, (_, i) => { const a = i / 17 * TAU * 1.25, r = .19 * (1 - i / 24); return [.72, 2.56 + sin(a) * r, .93 + cos(a) * r]; }), .014, 4, 30, [1, 0, 0]), { mat: BRASS, ...js });
    M.add(laid(K, lathe([[.30, -.44], [.285, -.40], [.22, -.22], [.13, -.06], [.05, 0], [0, .03]], 26, 13), X(T(.72, 2.82, 1.34), up)), { mat: CHINA, ...js }); M.add(laid(K, ringZ(.30, .024, -.44, 28, 6), X(T(.72, 2.82, 1.34), up)), { mat: BRASS, ...js }); M.add(ball([.10, .13, .10], [.72, 2.50, 1.34], 9, 7), { mat: EMBER, ...js });
    return M;
  },
  // What the light finds on the smooth of its head: a sleeping face, drawn in one gold line. A body of its own, so that it can come and go
  'watcher-face'(K) {
    const { Model, tube, IRON, WIRE } = K, M = new Model(), hj = headJoint(K), line = (pts, w, mat = IRON) => M.add(tube(pts.map(([x, y]) => skin(x, y, .004)), v => w * (.35 + .85 * sin(PI * (.10 + .80 * v))), 5, 14, [0, 0, 1]), { mat, along: .5, ...hj });
    for (const s of [1, -1]) {
      line([[s * .13, .10], [s * .27, -.04], [s * .46, -.05], [s * .64, .10]], .019); for (let i = 0; i < 4; i++) { const x = .23 + i * .105, y = [-.02, -.045, -.04, .0][i]; line([[s * x, y], [s * (x + .035), y - .07], [s * (x + .085), y - .115]], .0065); } // the lid and its lashes
      line([[s * .10, .30], [s * .27, .42], [s * .48, .41], [s * .70, .26]], .0105); line([[s * .19, .02], [s * .32, -.075], [s * .47, -.08], [s * .58, .0]], .007, WIRE); line([[s * .20, -.52], [s * .09, -.455], [0, -.49]], .015); line([[s * .36, -.10], [s * .375, -.22], [s * .36, -.36]], .009, WIRE); // brow, a thread of gold under the lid, lip, and a gold tear
    }
    line([[-.20, -.52], [-.07, -.60], [.07, -.60], [.20, -.52]], .013); line([[.10, .30], [.07, .05], [.095, -.17], [.02, -.25], [-.075, -.21]], .009); line([[0, .56], [.06, .64], [0, .74], [-.06, .64], [0, .56]], .012, WIRE); return M;
  }
};
