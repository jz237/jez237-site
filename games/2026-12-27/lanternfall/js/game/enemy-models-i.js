// Bodies of the poppet, of the doll it holds, and of the turncoat's bare stand. Same rules as enemy-models.js: one merged mesh a kind, two joints a vertex, forward is +Z.
// The turncoat's three coats are cloth and have a drawing of their own: enemy-minds-i-coat.js.
const { sin, cos, PI, pow, sqrt, max, min, abs } = Math;
const own = (m, j) => { if (!m || !j) return j; const e = m.clone().invert().elements, t = (x, y, z, w) => [e[0] * x + e[4] * y + e[8] * z + e[12] * w, e[1] * x + e[5] * y + e[9] * z + e[13] * w, e[2] * x + e[6] * y + e[10] * z + e[14] * w]; return [j[0], t(...j[1], 1), t(...j[2], 0), j[3]]; };
const inBody = M => (g, o) => M.add(g, { ...o, j1: own(o.m, o.j1), j2: own(o.m, o.j2) });
// The hand: four fingers, each with its knuckle, its lean and how far its strings lift it. The mind hangs the strings from the same places (tip)
export const FINGERS = [0, 1, 2, 3].map(i => { const x = (i - 1.5) * .34, a = (i - 1.5) * .26; return { x, a, knuckle: [x, -.36, .30 + .05 * cos(a * 2)], len: [.78, .92, .88, .68][i], lift: [-.55, -.30, -.42, -.62][i], limp: .62 }; });
const joints = [[0, 0, 0], [.02, .20, .36], [.03, .10, .72], [.02, -.24, .95], [.01, -.52, 1.0]]; // one finger, seen from its knuckle, for a length of 1: up a little, over, and down like a pianist's
const along = (f, q) => { const s = sin(f.a), c = cos(f.a), k = f.len; return [f.knuckle[0] + (q[0] * c + q[2] * s) * k, f.knuckle[1] + q[1] * k, f.knuckle[2] + (q[2] * c - q[0] * s) * k]; };
// Where the string leaves finger i, with the hand `charge` drawn and `open` fallen
export function tip(i, charge, open, out) { const f = FINGERS[i], p = along(f, joints[4]), a = f.lift * charge + f.limp * open, y = p[1] - f.knuckle[1], z = p[2] - f.knuckle[2], c = cos(a), s = sin(a); return out.set(p[0], f.knuckle[1] + y * c - z * s, f.knuckle[2] + y * s + z * c); }

export const make = {
  // ---- the poppet ---- somebody's sleeve with nobody in it, and a hand of china in four rings
  poppet(K) {
    const { Model, surf, lathe, ball, ringZ, tube, crv, T, RX, RY, RZ, S, X, J, BRASS, CHINA, IRON, WIRE, EMBER, PETAL, INNER, TAU } = K, M = new Model(), put = inBody(M), up = RX(-PI / 2);
    // the hand: a palm like a small loaf, held flat, a little cupped
    put(surf(20, 14, (u, v) => { const a = u * TAU, z = -.52 + v * .98, w = .30 + .40 * pow(sin(PI * min(1, .10 + v * .72)), .8), r = sqrt(max(0, 1 - pow(abs(v * 2 - 1), 4))); return [cos(a) * w * r, -.30 + sin(a) * (.20 + .06 * (1 - v)) * r + .05 * cos(z * 3) - .10 * v * v, z]; }), { mat: CHINA });
    FINGERS.forEach((f, i) => {
      const lift = [J.CHARGE, f.knuckle, [1, 0, 0], f.lift], limp = [J.OPEN, f.knuckle, [1, 0, 0], f.limp], o = { j1: lift, j2: limp, ph: .13 * i }, P = joints.map(q => along(f, q)), c = crv(P);
      put(ball([.145, .135, .145], f.knuckle, 12, 9), { mat: CHINA, ...o }); [[0, .30], [.34, .60], [.64, .97]].forEach(([a, b], k) => { const n = 6, pts = Array.from({ length: n }, (_, j) => c(a + (b - a) * j / (n - 1))), r = [.128, .112, .094][k]; put(tube(pts, v => r * (.70 + .42 * sin(PI * (.12 + .76 * v)) - .10 * v * (k === 2 ? 2.4 : 0)), 10, 10, [1, 0, 0]), { mat: CHINA, ...o }); }); for (const a of [.32, .62]) put(ball(.082, c(a), 10, 7), { mat: BRASS, ...o }); // jointed like a painter's lay hand, brass balls between
      const q0 = c(.13), q1 = c(.20), d = [q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]], yaw = Math.atan2(d[0], d[2]), pitch = -Math.atan2(d[1], Math.hypot(d[0], d[2])), at = X(T(...q0), RY(yaw), RX(pitch)); put(ringZ(.150, .034, 0, 22, 7, { tall: 1.5 }), { m: at, mat: BRASS, ...o }); put(ball([.10, .08, .10], [0, .195, 0], 10, 7), { m: at, mat: EMBER, ...o }); // the ring, with a rose light in it
      put(ringZ(.050, .016, 0, 12, 5), { m: X(T(...P[4]), RX(PI / 2)), mat: WIRE, along: .1, ...o });
      // the string is wound three times and a half about its finger before it leaves it, so the hand can be read by its own light
      put(tube(Array.from({ length: 34 }, (_, j) => { const v = j / 33, t = .24 + .74 * v, p = c(t), n = c(min(1, t + .02)), b = c(t - .02), ty = n[1] - b[1], tz = Math.hypot(n[0] - b[0], n[2] - b[2]) * Math.sign(n[2] - b[2] || 1), l = Math.hypot(ty, tz) || 1, w = v * 7 * PI, rr = .150 - .055 * v, X0 = [cos(f.a), 0, -sin(f.a)], N0 = [-ty / l * sin(f.a), tz / l, -ty / l * cos(f.a)]; return p.map((q, m) => q + rr * (cos(w) * X0[m] + sin(w) * N0[m])); }), .021, 5, 66, [0, 1, 0]), { mat: WIRE, along: .3, ...o });
    });
    // the thumb, folded aside, out of work
    put(ball(.13, [-.62, -.30, -.10], 10, 8), { mat: CHINA }); put(tube([[-.62, -.30, -.10], [-.86, -.36, .10], [-.92, -.46, .38]], v => .115 * (1 - .15 * v), 9, 10, [0, 1, 0]), { mat: CHINA }); put(ball(.08, [-.92, -.46, .38], 9, 7), { mat: BRASS }); put(tube([[-.92, -.46, .38], [-.88, -.56, .60], [-.78, -.64, .74]], v => .100 * (1.05 - .45 * v), 9, 9, [0, 1, 0]), { mat: CHINA });
    // the wrist comes up out of the back of the palm and stands in the sleeve
    put(tube([[0, -.28, -.40], [0, -.08, -.66], [0, .30, -.70], [0, .80, -.62]], v => .235 - .03 * sin(v * PI), 14, 12, [1, 0, 0], .86), { mat: CHINA }); const C0 = T(0, 0, -.66);
    // a frill, twice as long as it is wide, then the turned-back cuff with two links
    const frill = (R, y, k, n) => surf(n * 6, 6, (u, v) => { const a = u * TAU, r = R * (.72 + .42 * v) + .075 * v * sin(a * n + k); return [cos(a) * r, y - .34 * v + .05 * v * cos(a * n * .5), sin(a) * r]; }); for (const [R, y, k, n] of [[.46, .34, 0, 12], [.40, .22, 1.5, 11]]) put(frill(R, y, k, n), { m: C0, mat: PETAL, along: 'v', j1: [J.SWAY, [0, .4, -.66], [1, 0, 0], .06], ph: k * .2 });
    put(lathe([[.44, .28], [.60, .30], [.70, .62], [.74, .98], [.69, 1.02], [.62, .98]], 36, 12, { mod: a => 1 + .02 * cos(a * 4) }), { m: X(C0, up), mat: IRON }); put(ringZ(.735, .034, .99, 38, 6), { m: X(C0, up), mat: BRASS }); put(ringZ(.60, .030, .315, 34, 6), { m: X(C0, up), mat: BRASS }); for (const s of [1, -1]) { put(ball([.10, .10, .055], [s * .22, .66, .735], 12, 7), { m: C0, mat: BRASS }); put(ball([.055, .055, .04], [s * .22, .66, .785], 9, 6), { m: C0, mat: EMBER }); }
    // the sleeve: heavy cloth in nine deep folds, opening upwards, torn off at the shoulder. There is a light in it, and no arm
    const slack = [J.SWAY, [0, .9, -.66], [0, 0, 1], .05], R = v => .56 + .62 * pow(v, 1.25), fold = (a, v) => 1 + (.05 + .13 * v) * cos(a * 9 + 1.2 * sin(v * 3)) + .05 * v * sin(a * 4), edge = a => .20 * sin(a * 5 + 1) + .14 * sin(a * 11), sleeve = k => (u, v) => { const a = u * TAU, r = R(v) * fold(a, v) * k, y = .92 + v * (1.95 + edge(a) * v * v); return [cos(a) * r, y, -.66 + sin(a) * r - .34 * v * v]; };
    put(surf(72, 14, sleeve(1)), { mat: IRON, j1: slack, ph: .3 }); put(surf(54, 10, (u, v) => sleeve(.95)(1 - u, v)), { mat: INNER, along: 'v', j1: slack, ph: .3 }); put(tube(Array.from({ length: 30 }, (_, i) => sleeve(1)(i / 29, 1)), .024, 4, 110, [0, 1, 0]), { mat: BRASS, j1: slack, ph: .3 }); put(ball([.30, .42, .30], [0, 1.35, -.70], 14, 10), { mat: EMBER });
    for (const [a0, y] of [[.4, 1.4], [2.6, 1.75], [4.5, 1.2]]) put(tube(Array.from({ length: 7 }, (_, i) => sleeve(1.012)(a0 / TAU + .008 * i, (y - .92) / 1.95 * (i / 6) + .02)), .018, 4, 16, [0, 1, 0]), { mat: WIRE, along: .4, j1: slack, ph: .3 }); // three seams come undone
    // three threads that once sewed it to something
    for (let i = 0; i < 3; i++) { const a = .6 + i * 2.1, p = sleeve(1)(a / TAU, 1); put(tube([p, [p[0] * 1.15, p[1] + .5, p[2] * 1.1], [p[0] * 1.05, p[1] + 1.1, p[2] - .2], [p[0] * 1.3, p[1] + 1.6, p[2] - .3]], v => .020 * (1.2 - v), 4, 18, [1, 0, 0]), { mat: WIRE, j1: [J.STREAM, p, [1, 0, 0], .55], ph: i / 3 }); }
    return M;
  },
  // ---- the small one ---- your own ship, as somebody sewed it who has watched you: a lamp for a nose, four moth's wings, a tail that was a petal
  'poppet-doll'(K) {
    const { Model, surf, lathe, ball, ringZ, tube, crv, T, RX, S, X, J, BRASS, CHINA, IRON, WIRE, EMBER, PETAL, INNER, TAU } = K, M = new Model();
    M.add(lathe([[.30, .98], [.42, .94], [.52, .74], [.50, .50], [.40, .28], [.30, .20]], 22, 12), { mat: CHINA }); M.add(ringZ(.36, .055, .98, 24, 7), { mat: BRASS }); M.add(ball([.30, .30, .16], [0, 0, .96], 14, 8), { mat: EMBER }); M.add(ringZ(.52, .028, .66, 26, 5), { mat: BRASS });
    M.add(lathe([[.30, .22], [.33, .10], [.33, -.40], [.28, -.52]], 14, 6), { mat: IRON }); M.round(6, m => M.add(tube([[.33, 0, .20], [.40, 0, -.15], [.33, 0, -.52]], .024, 5, 8, [0, 1, 0]), { m, mat: BRASS })); M.add(ball([.20, .22, .26], [0, 0, -.15], 12, 8), { mat: EMBER });
    M.round(4, m => M.add(surf(5, 7, (u, v) => { const s = u * 2 - 1, w = .22 * pow(sin(PI * (.14 + .82 * v)), .8); return [s * w, .26 + .16 * sin(v * 2.6) - .1 * s * s, -.50 - v * .74]; }), { m, mat: IRON }), 'Z', PI / 4);
    for (const s of [1, -1]) { const m = S(s, 1, 1), wing = (L, E, root) => { const a = crv(L), b = crv(E); return { f: (u, v) => { const p = a(v), q = b(v); return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u + .05 * sin(u * PI), p[2] + (q[2] - p[2]) * u]; }, a, j: [J.SWAY, root, [0, 0, 1], .16 * s] }; };
      const F = wing([[.38, .16, .30], [.95, .30, .62], [1.62, .34, .30], [2.10, .24, -.30]], [[.38, .14, -.06], [.80, .20, -.30], [1.36, .20, -.52], [1.98, .18, -.66]], [.38, .16, .1]), H = wing([[.34, -.02, -.10], [.80, -.02, -.20], [1.26, -.08, -.58], [1.40, -.10, -1.16]], [[.34, -.02, -.38], [.56, -.02, -.70], [.84, -.05, -1.06], [1.24, -.08, -1.50]], [.34, 0, -.2]);
      for (const [w, ph] of [[F, .1], [H, .4]]) { M.add(surf(6, 10, w.f), { m, mat: PETAL, along: 'v', j1: w.j, ph }); M.add(tube([0, .25, .5, .75, 1].map(v => { const p = w.a(v); return [p[0], p[1] + .01, p[2]]; }), v => .036 * (1.15 - .6 * v), 5, 12, [0, 1, 0]), { m, mat: BRASS, j1: w.j, ph }); }
      M.add(tube([[.12, .46, .60], [.24, .78, .92], [.42, .86, 1.22]], v => .022 * (1.2 - .6 * v), 4, 10, [1, 0, 0]), { m, mat: IRON }); M.add(ball(.045, [.42, .86, 1.22], 7, 5), { m, mat: WIRE, along: 1 }); }
    for (const p of [[0, .53, .70], [0, .34, -.52], [1.55, .36, .10], [-1.55, .36, .10]]) M.add(ringZ(.055, .018, 0, 12, 5), { m: X(T(...p), RX(PI / 2)), mat: BRASS }); // where the strings are sewn on
    return M;
  },
  // ---- the reel it sits over at the Table ---- as high as a house, wound with the rose thread that all of its strings are cut from. Stands on y 0
  'poppet-reel'(K) {
    const { Model, surf, lathe, ball, ringZ, tube, T, RX, X, J, BRASS, CHINA, IRON, WIRE, EMBER, PETAL, INNER, TAU } = K, M = new Model(), up = RX(-PI / 2), fl = y => [[.55, y], [3.0, y], [3.12, y + .12], [3.12, y + .42], [2.9, y + .62], [2.2, y + .70], [.55, y + .70]];
    M.add(lathe(fl(0), 60, 14), { m: up, mat: CHINA }); M.add(lathe(fl(5.6), 60, 14), { m: up, mat: CHINA }); for (const y of [.70, 5.6]) M.add(ringZ(2.35, .05, y, 60, 5), { m: up, mat: BRASS }); M.add(lathe([[.55, 6.3], [.42, 5.9], [.42, .3], [.55, 0]], 24, 6), { m: up, mat: INNER });
    M.add(surf(48, 120, (u, v) => { const a = u * TAU, y = .7 + v * 4.9, w = (v * 40 + u) * TAU, r = 2.05 + .30 * sin(v * PI) + .055 * sin(w) + .05 * sin(v * 9 + 1); return [cos(a) * r, y, -sin(a) * r]; }), { mat: PETAL });
    M.add(tube(Array.from({ length: 24 }, (_, i) => { const a = 2 + i * .42, y = 1.2 + i * .19; return [cos(a) * 2.47, y, -sin(a) * 2.47]; }), .06, 6, 140, [0, 1, 0]), { mat: WIRE, along: .5 }); M.add(tube([[2.2, 5.4, .9], [2.9, 5.9, 1.2], [2.6, 6.9, .8], [1.4, 8.2, .3], [.5, 9.6, 0]], .035, 5, 40, [0, 0, 1]), { mat: WIRE, along: .6, j1: [J.SWAY, [2.9, 5.9, 1.2], [1, 0, 0], .04] });
    M.add(lathe([[.07, 0], [.075, 3.2], [.045, 5.2], [.004, 6.6]], 10, 8), { m: X(T(-1.9, 6.1, 1.0), K.RZ(-.9), up), mat: BRASS }); M.add(ringZ(.13, .035, 0, 14, 6, { tall: 2.2 }), { m: X(T(-1.9, 6.1, 1.0), K.RZ(-.9), T(0, -.2, 0)), mat: BRASS }); // a needle laid across the top
    return M;
  },
  // ---- the turncoat's bare stand ---- a hanger, a hook, a stiff collar with nobody's neck in it, a small stubborn light, and one foot
  turncoat(K) {
    const { Model, surf, lathe, ball, ringZ, tube, T, RX, RY, RZ, S, X, J, BRASS, CHINA, IRON, WIRE, EMBER, PETAL, INNER, TAU } = K, M = new Model(), up = RX(-PI / 2);
    M.add(tube([[-1.18, .72, 0], [-.70, 1.02, .02], [0, 1.16, .03], [.70, 1.02, .02], [1.18, .72, 0]], v => .085 + .05 * abs(v - .5) * 2, 9, 26, [0, 0, 1], 1.5), { mat: CHINA }); M.add(tube([[-1.10, .66, 0], [-.4, .60, .01], [.4, .60, .01], [1.10, .66, 0]], .036, 6, 16, [0, 0, 1]), { mat: BRASS });
    M.add(tube([[0, 1.12, 0], [0, 1.72, 0], [.06, 1.96, 0], [.30, 2.10, 0], [.42, 1.88, 0], [.34, 1.72, 0]], v => .050 * (1.1 - .3 * v), 7, 26, [0, 0, 1]), { mat: BRASS }); M.add(ball(.07, [.34, 1.70, 0], 9, 7), { mat: BRASS });
    M.add(lathe([[.30, 1.12], [.33, 1.30], [.38, 1.52], [.36, 1.54], [.30, 1.34], [.27, 1.14]], 26, 10, { mod: a => 1 + .10 * max(0, sin(a)) }), { m: X(T(0, 0, .02), up), mat: CHINA }); M.add(ball([.20, .25, .20], [0, 1.42, 0], 14, 10), { mat: EMBER }); for (const s of [1, -1]) M.add(surf(6, 6, (u, v) => { const q = u * 2 - 1; return [s * (.03 + .30 * v), 1.18 + q * (.05 + .12 * v), .40 + .06 * sin(v * 3)]; }), { mat: PETAL, ph: .3 }); M.add(ball(.07, [0, 1.18, .44], 9, 7), { mat: BRASS });
    M.add(lathe([[.05, -2.0], [.075, -1.4], [.05, -1.0], [.09, -.6], [.055, -.2], [.10, .2], [.06, .5], [.08, 1.1]], 12, 26), { m: up, mat: IRON }); for (const y of [-1.35, -.6, .2]) M.add(ringZ(.10, .032, y, 16, 6), { m: up, mat: BRASS }); M.add(ball([.26, .40, .22], [0, .12, 0], 14, 10), { mat: EMBER }); M.round(6, m => M.add(tube([[.10, .62, 0], [.34, .42, 0], [.36, -.10, 0], [.10, -.34, 0]], .024, 5, 12, [0, 0, 1]), { m, mat: BRASS }), 'Y');
    M.round(4, m => M.add(tube([[.04, -1.72, 0], [.30, -1.80, 0], [.52, -2.02, 0], [.66, -2.24, 0]], v => .060 * (1.15 - .4 * v), 7, 12, [0, 0, 1]), { m, mat: IRON }), 'Y', .5); M.round(4, m => M.add(ball([.09, .06, .09], [.68, -2.26, 0], 8, 6), { m, mat: BRASS }), 'Y', .5); return M;
  }
};
