// Bodies of the ragpicker, of the heaps it goes to, and of the hand bell it leaves behind. Same rules as enemy-models.js: one merged mesh a kind, two joints a vertex, forward is +Z.
// What it wears is not here: those are the real bodies of the machines you broke (enemy-minds-k.js hangs them on).
const { sin, cos, PI, pow, abs, max, min, sqrt } = Math;
// Joints here are written in the space of the whole body, wherever the part itself is put
const own = (m, j) => { if (!m || !j) return j; const e = m.clone().invert().elements, t = (x, y, z, w) => [e[0] * x + e[4] * y + e[8] * z + e[12] * w, e[1] * x + e[5] * y + e[9] * z + e[13] * w, e[2] * x + e[6] * y + e[10] * z + e[14] * w]; return [j[0], t(...j[1], 1), t(...j[2], 0), j[3]]; };
const inBody = M => (g, o) => M.add(g, { ...o, j1: own(o.m, o.j1), j2: own(o.m, o.j2) });
const rnd = s => { const x = sin(s * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
// Where it bends, how far (radians at open = 1) and where its four hooks end, in its own space. The mind hangs the bodies there with the same numbers
export const BEND = 1.12, HIP = [0, -.30, -.18], AXLE = [0, -1.14, .06], WHEEL = 1.22;
export const HOOKS = [[1.34, 1.42, .10], [-1.34, 1.42, .10], [0, 1.72, -1.34], [0, 2.92, .34]]; // right shoulder, left shoulder, back, head
export const TIP = [.62, 2.42, 2.32]; // where the lantern hangs from its stick

// A splinter of a plate: four or five corners, a little hollow, thick enough to have an edge
function splinter(K, w, h, k) {
  const { surf } = K, a = (rnd(k) - .5) * .5, b = (rnd(k + 9) - .5) * .5; return surf(3, 4, (u, v) => { const s = u * 2 - 1, W = w * (1 - .30 * v + .16 * sin(k * 3 + v * 4)), y = -v * h * (1 + a * s * v) - .10 * h * b * s; return [s * W, y, .10 * (1 - s * s) * w + .05 * sin(v * 3)]; });
}
export const make = {
  ragpicker(K) {
    const { Model, surf, lathe, ball, ringZ, tube, crv, T, RX, RY, RZ, S, X, J, BRASS, CHINA, IRON, WIRE, SILVER, EMBER, PETAL, PIERCED, INNER, GLASS, TAU } = K, M = new Model(), put = inBody(M), up = RX(-PI / 2);
    const roll = [J.SPIN, AXLE, [1, 0, 0], 1], bend = [J.OPEN, HIP, [1, 0, 0], BEND], bent = { j2: bend };
    // ---- the one great wheel ---- a cart's: turned spokes, two rims, nails in the tyre
    const at = X(T(...AXLE), RY(PI / 2)); put(ringZ(WHEEL - .07, .085, 0, 46, 6, { wide: .75, tall: 1.55 }), { m: at, mat: IRON, j1: roll }); put(ringZ(WHEEL - .185, .055, 0, 42, 5, { tall: 1.7 }), { m: at, mat: BRASS, j1: roll }); put(ringZ(.36, .026, 0, 26, 6), { m: at, mat: BRASS, j1: roll });
    M.round(12, (m, i) => { put(lathe([[.045, .14], [.075, .20], [.040, .27], [.062, .37], [.080, .50], [.050, .66], [.036, .80], [.060, .92], [.045, 1.06]], 6, 12), { m: X(at, m, RY(PI / 2)), mat: i % 6 === 2 ? SILVER : CHINA, j1: roll }); /* two spokes have been mended with something else */ }, 'Z');
    M.round(16, m => put(ball([.045, .055, .055], [WHEEL + .005, 0, 0], 6, 4), { m: X(at, m), mat: BRASS, j1: roll }), 'Z');
    put(lathe([[0, -.36], [.06, -.35], [.10, -.30], [.075, -.24], [.17, -.17], [.21, 0], [.17, .17], [.075, .24], [.10, .30], [.06, .35], [0, .36]], 14, 16), { m: at, mat: BRASS, j1: roll });
    for (const s of [1, -1]) { put(tube([[s * .31, AXLE[1], AXLE[2]], [s * .40, -.80, -.06], [s * .38, -.48, -.22], [s * .22, -.28, -.24], [0, -.20, -.20]], v => .085 - .02 * sin(v * PI), 7, 12, [0, 0, 1]), { mat: IRON }); put(ball([.07, .12, .12], [s * .33, AXLE[1], AXLE[2]], 10, 8), { mat: BRASS }); put(tube([[s * .38, -.62, -.22], [s * .52, -.50, -.42], [s * .40, -.36, -.52], [s * .22, -.42, -.46]], v => .035 * (1.2 - .6 * v), 5, 12, [0, 1, 0]), { mat: BRASS }); }
    // a mudguard out of an old kettle lid
    put(surf(6, 14, (u, v) => { const a = .35 + v * 1.95, r = WHEEL + .13 + .03 * cos((u - .5) * PI); return [(.5 - u) * .46, AXLE[1] + sin(a + PI * .22) * r, AXLE[2] - cos(a + PI * .22) * r * -1 * -1]; }), { mat: PIERCED, along: .5 });

    // ---- the rack ---- one bentwood pole that stoops, with four hooks curled like a café's
    const pole = [[0, -.32, -.18], [0, .15, -.32], [0, .75, -.42], [0, 1.28, -.34], [0, 1.70, -.06], [0, 1.96, .34]], P = crv(pole); put(tube(pole, v => .105 + .035 * pow(abs(sin(v * 9.4)), 6) - .02 * v, 9, 24, [1, 0, 0]), { mat: IRON, j1: bend }); for (const v of [.10, .34, .60, .86]) { const q = P(v); put(ball([.17, .085, .17], q, 12, 7), { mat: BRASS, j1: bend }); }
    const curl = (pts, r) => put(tube(pts, v => r * (1.12 - .35 * v), 6, 20, [0, 0, 1]), { mat: IRON, j1: bend });
    for (const s of [1, -1]) { curl([[0, .95, -.42], [s * .34, 1.36, -.36], [s * .78, 1.42, -.16], [s * 1.10, 1.14, .02], [s * 1.36, 1.10, .10], [s * 1.46, 1.34, .12], [HOOKS[0][0] * s, 1.50, .10]], .075); curl([[0, .60, -.40], [s * .30, .86, -.40], [s * .52, 1.16, -.32], [s * .40, 1.36, -.26], [s * .24, 1.28, -.28]], .045); put(ball(.105, [HOOKS[0][0] * s, 1.53, .10], 12, 9), { mat: CHINA, j1: bend }); }
    curl([[0, 1.10, -.38], [0, 1.52, -.70], [0, 1.50, -1.08], [0, 1.34, -1.34], [0, 1.52, -1.54], [0, 1.76, -1.44]], .075); put(ball(.105, [0, 1.79, -1.42], 12, 9), { mat: CHINA, j1: bend }); curl([[0, 1.62, -.12], [0, 2.10, -.14], [0, 2.42, .10], [0, 2.44, .42], [0, 2.66, .56], [0, 2.92, .44]], .070); put(ball(.105, [0, 2.95, .42], 12, 9), { mat: CHINA, j1: bend });

    // ---- its coat ---- splinters of plates, sewn together with wire, three rows of them, open in front
    const rows = [[1.42, .30, .56, .62, 9], [1.02, .50, .62, .70, 11], [.52, .70, .70, .84, 12]], stuff = [IRON, IRON, CHINA, IRON, PETAL, IRON, BRASS, IRON, IRON] /* dark: what he wears is pale, and must stand off him */; let n = 0;
    rows.forEach(([y, r, w, h, c], j) => { for (let i = 0; i < c; i++) { const a = -2.35 + (i + (j % 2) * .5) / (c - .5) * 4.7, k = n++, R = r * (1 + .06 * sin(k * 2.3)), zc = P((y + .32) / 2.28)[2] * .9; if (abs(a) < .34 + j * .07) continue; /* the pole and the arms show between */ const q = X(T(sin(a) * R, y + .05 * sin(k * 1.9), zc + cos(a) * R * .92), RY(a), RX(-.30 - .10 * j + .06 * sin(k)), RZ((rnd(k + 3) - .5) * .30)), w1 = w * (.36 + .10 * rnd(k)), h1 = h * (.95 + .4 * rnd(k + 5)); put(splinter(K, w1, h1, k), { m: q, mat: stuff[(k * 5 + j) % 9], j1: [J.SWAY, [sin(a) * R, y, zc + cos(a) * R * .92], [cos(a), 0, -sin(a)], .055 + .03 * j], ...bent, ph: rnd(k + 2) }); if (k % 2) put(tube([[-w1 * .8, -.05, .09], [-w1 * .35, -.12, .14], [w1 * .25, -.05, .15], [w1 * .85, -.13, .09]], .014, 4, 8, [0, 1, 0]), { m: q, mat: WIRE, along: .3, j1: [J.SWAY, [sin(a) * R, y, zc + cos(a) * R * .92], [cos(a), 0, -sin(a)], .055 + .03 * j], ...bent, ph: rnd(k + 2) }); } });
    put(tube(Array.from({ length: 12 }, (_, i) => { const a = -2.5 + i / 11 * 5; return [sin(a) * .31, 1.47 + .03 * sin(i * 2), -.26 + cos(a) * .27]; }), .055, 6, 26, [0, 1, 0]), { mat: BRASS, j1: bend });

    // ---- the sack ---- as big as itself, roped in a net. When it stoops the five laps at the back stand open
    const sack = X(T(0, .42, -1.20), RX(-.20)); put(lathe([[0, -.86], [.34, -.82], [.60, -.52], [.68, -.10], [.58, .32], [.32, .62], [.15, .76], [.24, .92], [.34, 1.0]], 24, 15, { mod: (a, v) => 1 + (.07 * sin(a * 3 + v * 7) + .05 * sin(a * 5 - v * 11)) * (1 - v) }), { m: X(sack, up), mat: IRON, along: .8, j1: bend });
    for (let i = 0; i < 9; i++) for (const d of [1, -1]) put(tube(Array.from({ length: 9 }, (_, j) => { const v = j / 8, a = i / 9 * TAU + d * v * 1.25, r = [.10, .42, .64, .715, .71, .62, .49, .33, .18][j]; return [cos(a) * r, -.86 + v * 1.62, sin(a) * r]; }), .017, 3, 14, [0, 1, 0]), { m: sack, mat: i % 3 ? BRASS : CHINA, along: .5, j1: bend });
    put(ringZ(.185, .045, .76, 22, 6), { m: X(sack, up), mat: BRASS, j1: bend }); put(ball([.44, .46, .30], [0, -.08, -.42], 18, 12), { m: sack, mat: EMBER, j1: bend });
    M.round(5, (m, i) => { const q = X(sack, T(0, -.08, -.60), m); M.add(surf(6, 8, (u, v) => { const s = u * 2 - 1, w = .33 * sqrt(max(0, 1 - pow(v, 1.6))) + .004; return [s * w, .46 - v * .56, -.02 - .24 * sin(v * PI * .5) + .05 * s * s]; }), { m: q, mat: IRON, along: 'v', j1: [J.OPEN, [0, .46, -.02], [1, 0, 0], 1.9], j2: own(q, bend), ph: i / 5 }); }, 'Z', .3);
    for (const s of [1, -1]) put(tube([[s * .22, 1.02, -.92], [s * .36, 1.46, -.52], [s * .34, 1.32, -.02], [s * .28, .72, .02], [s * .42, .22, -.72]], .042, 5, 22, [1, 0, 0]), { mat: BRASS, j1: bend });

    // ---- its head ---- a long china face over a broom of a beard, and one jeweller's glass that it screws out to look at things
    const face = X(T(0, 1.98, .56), RX(.30)); put(lathe([[0, -.36], [.20, -.32], [.29, -.12], [.27, .12], [.19, .34], [.11, .54], [.085, .70], [0, .76]], 18, 13, { mod: a => 1 + .05 * cos(a * 2) }), { m: X(face, RX(.42)), mat: CHINA, j1: bend }); put(lathe([[.50, -.03], [.52, .0], [.33, .05], [.30, .22], [.33, .30], [.20, .38], [0, .39]], 24, 10), { m: X(face, T(0, .16, -.06), RX(-PI / 2 + .24)), mat: IRON, j1: bend }); put(ringZ(.315, .032, .08, 26, 6), { m: X(face, T(0, .16, -.06), RX(-PI / 2 + .24)), mat: BRASS, j1: bend });
    const lens = [J.PUSH, [0, 0, 0], [.10, -.10, 1], .20], eye = X(face, T(.125, .02, .22), RX(.12)); put(ringZ(.125, .032, .0, 22, 7), { m: eye, mat: BRASS, j1: bend }); put(lathe([[.105, 0], [.105, .10], [.125, .11], [.125, .15], [.09, .155]], 18, 8), { m: eye, mat: BRASS, j1: lens, ...bent }); put(ball([.088, .088, .05], [0, 0, .13], 14, 8), { m: eye, mat: EMBER, j1: lens, ...bent }); put(ball([.045, .06, .03], [-.135, .02, .235], 10, 7), { m: face, mat: EMBER, j1: bend }); put(tube([[-.20, .09, .20], [-.13, .115, .25], [-.05, .07, .27]], .022, 5, 8, [0, 1, 0]), { m: face, mat: IRON, j1: bend });
    for (let i = 0; i < 13; i++) { const a = (i - 6) / 6, r = .10 + .05 * (i % 3), l = .62 + .20 * cos(a * 1.5) + .06 * sin(i * 5); put(tube([[a * .13, -.20, .24 - r * .4], [a * .22, -.20 - l * .4, .30 - r], [a * .32, -.20 - l, .22 - r * 1.2]], v => .020 * (1.15 - .5 * v), 3, 6, [1, 0, 0]), { m: face, mat: i % 4 ? IRON : BRASS, j1: [J.SWAY, [0, 1.75, .70], [1, 0, 0], .07], ...bent, ph: i / 13 }); } put(tube([[-.17, -.21, .20], [0, -.24, .27], [.17, -.21, .20]], .045, 6, 10, [0, 1, 0]), { m: face, mat: BRASS, j1: bend });

    // ---- arms ---- the right one holds the stick with the lantern out before it, the left one has three long fingers and comes up when it points
    const limb = (pts, r, o) => put(tube(pts, r, 7, 14, [0, 0, 1]), o), raise = { j1: [J.CHARGE, [-.36, 1.30, -.24], [1, 0, 0], -.86], j2: bend }; limb([[.36, 1.30, -.24], [.84, .94, -.10], [.98, .58, .30], [.74, .52, .76]], v => .072 - .02 * v, { mat: IRON, j1: bend }); put(ball(.10, [.96, .62, .22], 10, 8), { mat: BRASS, j1: bend });
    limb([[-.36, 1.30, -.24], [-.86, .96, -.14], [-1.00, .50, .20], [-.80, .20, .72]], v => .072 - .02 * v, { mat: IRON, ...raise }); put(ball(.10, [-.99, .54, .16], 10, 8), { mat: BRASS, ...raise }); put(lathe([[.06, 0], [.12, .05], [.17, .20], [.15, .22]], 14, 7), { m: X(T(-.80, .22, .68), RY(.25), RX(.55), RZ(0)), mat: BRASS, ...raise });
    for (let i = 0; i < 3; i++) { const a = (i - 1) * .55; put(tube([[-.80, .20, .74], [-.80 + a * .30, .10, 1.02], [-.80 + a * .26, -.16, 1.24], [-.80 + a * .10, -.40, 1.22]], v => .040 * (1.15 - .75 * v), 6, 14, [1, 0, 0]), { mat: i === 1 ? CHINA : BRASS, ...raise, ph: .1 * i }); }
    const stick = [[.66, -.52, .18], [.72, .50, .76], [.70, 1.40, 1.22], [.64, 2.20, 1.66], [.62, 2.56, 2.04], TIP]; put(tube(stick, v => .052 - .02 * v + .012 * pow(abs(sin(v * 17)), 8), 6, 30, [1, 0, 0]), { mat: BRASS, j1: bend }); for (let i = 0; i < 4; i++) put(ringZ(.085, .030, 0, 12, 6), { m: X(T(.72, .44 + i * .062, .73 + i * .034), RX(-1.05)), mat: CHINA, j1: bend });
    // the lantern: six bars, two caps, a burning heart, swinging from the tip
    const swing = { j1: [J.SWING, TIP, [1, 0, 0], 1], j2: bend }, L0 = T(TIP[0], TIP[1] - .62, TIP[2]); for (let i = 0; i < 3; i++) put(ringZ(.052, .014, 0, 10, 4), { m: X(T(TIP[0], TIP[1] - .06 - i * .088, TIP[2]), RY(i % 2 ? PI / 2 : 0), S(1, 1.3, 1)), mat: WIRE, along: .2, ...swing });
    put(lathe([[.30, -.36], [.31, -.30], [.20, -.27], [.24, -.24]], 18, 8), { m: X(L0, up), mat: BRASS, ...swing }); put(lathe([[.30, .20], [.32, .24], [.18, .34], [.13, .44], [.05, .48], [0, .52]], 18, 12), { m: X(L0, up), mat: BRASS, ...swing }); M.round(6, m => put(tube([[.265, -.28, 0], [.315, -.04, 0], [.265, .22, 0]], .016, 4, 8, [0, 0, 1]), { m: X(L0, m), mat: IRON, ...swing }), 'Y'); put(ball([.155, .22, .155], [0, -.04, 0], 14, 10), { m: L0, mat: EMBER, ...swing }); put(lathe([[.21, -.25], [.255, -.04], [.21, .20]], 16, 6), { m: X(L0, up), clear: 1, mat: GLASS, ...swing });
    // the hand bell at its belt
    put(lathe([[.0, .28], [.05, .27], [.10, .20], [.13, .06], [.20, -.02], [.21, -.05]], 16, 10), { m: X(T(.46, -.02, .30), RX(-PI / 2 + .25)), mat: BRASS, j1: [J.SWAY, [.46, .26, .24], [1, 0, 0], .22], ...bent }); put(tube([[.46, .24, .22], [.46, .40, .18], [.44, .50, .10]], .030, 5, 7, [1, 0, 0]), { mat: CHINA, ...bent });
    return M;
  },
  // ---- a heap ---- what is left of somebody: splinters of china, half a ring, a cog, a spring, and an ember that will not go out
  'ragpicker-heap'(K) {
    const { Model, surf, lathe, ball, ringZ, tube, T, RX, RY, RZ, S, X, J, BRASS, CHINA, IRON, WIRE, SILVER, EMBER, PETAL, PIERCED, TAU } = K, M = new Model(), up = RX(-PI / 2);
    M.add(ball([.30, .24, .30], [0, .20, 0], 9, 6), { mat: EMBER });
    for (let i = 0; i < 12; i++) { const a = i * 2.4, r = .30 + .52 * rnd(i), h = .34 + .34 * rnd(i + 4), lean = .55 + .75 * r; M.add(splinter(K, .20 + .16 * rnd(i + 2), h * 1.7, i + 3), { m: X(T(sin(a) * r, h * .62 * (1.25 - r * .7), cos(a) * r), RY(a), RX(PI - lean), RZ((rnd(i + 7) - .5) * 1.4)), mat: [CHINA, IRON, PETAL, CHINA, BRASS][i % 5], ph: rnd(i) }); }
    M.add(surf(16, 5, (u, v) => { const a = u * 3.9, b = -v * TAU, q = .56 + cos(b) * .07; return [cos(a) * q, sin(a) * q, sin(b) * .06]; }), { m: X(T(.22, .30, .10), RY(.6), RX(.85), RZ(.6)), mat: BRASS }); // half a ring, stuck in it
    { const N = 9; M.add(surf(N * 4, 5, (u, v) => { const a = u * TAU, k = (u * N) % 1, r = v < .5 ? .10 + v * .5 : (k > .22 && k < .72 ? .46 : .37), z = v > .8 ? -.05 : .05; return [cos(a) * r, sin(a) * r, z]; }, 1), { m: X(T(-.46, .24, .30), RY(-.7), RX(-1.05)), mat: BRASS }); }
    M.add(tube(Array.from({ length: 24 }, (_, i) => { const q = i / 23, a = q * TAU * 3.5, r = .13 + .02 * sin(q * 9); return [cos(a) * r, q * .78, sin(a) * r]; }), .022, 3, 44, [0, 1, 0]), { m: X(T(-.12, .16, -.42), RZ(.42), RX(-.35)), mat: SILVER, j1: [J.SWAY, [-.12, .16, -.42], [1, 0, 0], .10] });
    M.add(lathe([[.34, 0], [.36, .10], [.28, .30], [.12, .42], [0, .45]], 14, 6), { m: X(T(.52, .10, -.34), RX(-PI / 2 + .75), RY(.4)), mat: PIERCED }); M.add(tube([[.1, .3, .1], [.34, .82, .16], [.22, 1.18, .02], [.30, 1.34, -.12]], v => .020 * (1.3 - v), 3, 9, [1, 0, 0]), { mat: WIRE, j1: [J.SWAY, [.1, .3, .1], [0, 0, 1], .16] }); M.add(ball(.05, [.30, 1.35, -.12], 7, 5), { mat: WIRE, along: 1, j1: [J.SWAY, [.1, .3, .1], [0, 0, 1], .16] });
    for (let i = 0; i < 6; i++) { const a = i * 1.9 + .5, r = .86 + .22 * rnd(i + 20); M.add(splinter(K, .10, .22, i + 30), { m: X(T(sin(a) * r, .05, cos(a) * r), RY(a * 3), RX(-PI / 2 + .12)), mat: i % 2 ? CHINA : IRON }); }
    return M;
  },
  // ---- its bell ---- rolls away when all is over
  'ragpicker-bell'(K) {
    const { Model, lathe, ball, tube, ringZ, RX, J, BRASS, CHINA, IRON, WIRE } = K, M = new Model(), up = RX(-PI / 2); M.add(lathe([[0, .62], [.12, .60], [.24, .46], [.31, .14], [.46, -.04], [.49, -.12], [.45, -.13], [.28, .10], [.20, .42], [0, .52]], 20, 14), { m: up, mat: BRASS }); M.add(ringZ(.35, .018, .06, 26, 5), { m: up, mat: IRON }); M.add(lathe([[.05, .60], [.075, .72], [.05, .84], [.09, 1.02], [.07, 1.16], [0, 1.20]], 12, 12), { m: up, mat: CHINA }); M.add(tube([[0, .45, 0], [.05, .1, 0], [.12, -.12, 0]], .022, 5, 6, [0, 0, 1]), { mat: IRON }); M.add(ball(.08, [.13, -.16, 0], 9, 7), { mat: WIRE, along: 1 }); return M;
  }
};
