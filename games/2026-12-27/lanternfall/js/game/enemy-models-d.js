// Bodies of the deeper choir: a clockwork in the shape of its own key, a seed-head that gardens the walls, a glass rod that keeps lightning.
// Same rules as enemy-models.js: one merged mesh a kind, two joints a vertex, forward is +Z.
const lerp = (a, b, t) => a + (b - a) * t;
const { sin, cos, abs, pow, sign, PI, sqrt, min, hypot } = Math;

// A block, w by h by d, its back face at z = 0
const block = K => K.lathe([[0, 0], [sqrt(.5), 0], [sqrt(.5), 1], [0, 1]], 4, 3, { sharp: true, flat: true }), sized = (K, w, h, d) => K.X(K.S(w, h, d), K.RZ(PI / 4));
// A toothed wheel lying across Z, with a hole through its middle
const gear = (K, R, n, t, hole = .3) => K.lathe([[R * hole, 0], [R, 0], [R, t], [R * hole, t]], n * 4, 3, { sharp: true, flat: true, mod: a => 1 + .085 * sign(sin(a * n + .4)) });
// Points spread evenly over a ball
const spread = (n, f) => { for (let i = 0; i < n; i++) { const y = 1 - (i + .5) * 2 / n, r = sqrt(1 - y * y), a = i * 2.39996; f([cos(a) * r, y, sin(a) * r], i); } };
// Turns +Z to run along d
const along = (THREE, d) => new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...d).normalize()));

// A joint is given in the space of the part it moves. This takes one written for `base` and rewrites it for a part placed further along, by m
const pin = (m, j) => { const e = m.clone().invert().elements, [x, y, z] = j[1], [a, b, c] = j[2], n = [e[0] * a + e[4] * b + e[8] * c, e[1] * a + e[5] * b + e[9] * c, e[2] * a + e[6] * b + e[10] * c], l = hypot(...n) || 1; return [j[0], [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]], n.map(v => v / l), j[3]]; };

export const make = {
  // ---- the winder ---- drum, dial, shank and bit. The bow of the key is a body of its own, so that it can turn, and break
  winder(K) {
    const { Model, lathe, ball, ringZ, tube, surf, T, RX, RY, RZ, S, X, J, BRASS, CHINA, IRON, WIRE, EMBER, PETAL, GLASS, TAU } = K, M = new Model(), spin = k => [J.SPIN, [0, 0, 0], [0, 0, 1], k];
    // the movement: two plates on six pillars, a coiled spring between them, and the train of wheels
    M.add(lathe([[.14, -1.02], [.5, -1.08], [1.02, -1.02], [1.12, -.95], [1.04, -.88], [.3, -.9]], 44, 14), { mat: BRASS }); M.add(ringZ(1.1, .06, -.95, 44, 7), { mat: BRASS }); M.round(6, m => M.add(lathe([[.05, -.92], [.09, -.8], [.045, -.55], [.075, -.2], [.045, .1], [.09, .38], [.05, .5]], 7, 14), { m: X(m, T(.92, 0, 0)), mat: BRASS }), 'Z', .26);
    M.add(tube(Array.from({ length: 41 }, (_, i) => { const a = i / 40 * TAU * 4.2, r = .16 + .56 * i / 40; return [cos(a) * r, sin(a) * r, -.58]; }), v => .026 + .012 * sin(v * PI), 4, 150, [0, 0, 1], 2.6), { mat: WIRE, j1: spin(.35), along: 'v' });
    M.add(ball([.3, .3, .34], [0, 0, -.12], 14, 10), { mat: EMBER }); M.add(gear(K, .56, 16, .07), { m: T(0, 0, .2), mat: BRASS, j1: spin(-1) });
    [[.62, .24, 11, .05, 2.1], [.6, 2.5, 9, -.22, -2.7], [.66, 4.4, 13, .3, 1.7]].forEach(([r, a, n, z, k]) => { const m = T(cos(a) * r, sin(a) * r, z); M.add(gear(K, .34 + n * .008, n, .06, .24), { m, mat: n === 9 ? IRON : BRASS, j1: spin(k) }); M.add(lathe([[.05, -.5], [.05, .2], [0, .24]], 6, 4), { m, mat: IRON }); });
    M.add(lathe([[1.0, -.86], [1.06, -.5], [1.07, 0], [1.02, .44]], 40, 10), { clear: 1, mat: GLASS });
    // its face: a china dial with twelve gilt hours and two hands that run the wrong way
    M.add(lathe([[1.12, .48], [1.2, .56], [1.1, .68], [.98, .66], [.6, .72], [.2, .76]], 48, 14), { mat: CHINA }); M.add(ringZ(1.17, .06, .6, 48, 7, { tall: 1.5 }), { mat: BRASS }); M.add(ringZ(.44, .02, .75, 32, 5), { mat: BRASS });
    M.round(12, (m, i) => M.add(block(K), { m: X(m, T(.84, 0, .68), sized(K, i % 3 ? .12 : .24, i % 3 ? .045 : .08, .05)), mat: i % 3 ? BRASS : WIRE, along: .5 }), 'Z');
    for (const [l, w, k, z] of [[.62, .07, -.26, .8], [.88, .05, -3.1, .84]]) { M.add(tube([[-.16, 0, z], [.2, 0, z + .01], [l * .7, 0, z], [l, 0, z - .02]], v => w * (1.25 - v), 5, 9, [0, 0, 1], .5), { mat: WIRE, along: 1, j1: spin(k) }); }
    // the shank, turned like a banister, and the wards of the bit
    M.add(lathe([[.2, .7], [.26, .82], [.17, .96], [.21, 1.08], [.13, 1.24], [.115, 1.9], [.17, 2.02], [.12, 2.14], [.115, 3.0], [.19, 3.1], [.16, 3.24], [.06, 3.4], [0, 3.62]], 14, 40), { mat: BRASS });
    M.add(tube([[0, .135, 1.3], [0, .13, 1.85]], .02, 4, 4, [1, 0, 0]), { mat: WIRE }); [[2.24, .74, .1], [2.44, 1.0, .13], [2.66, .58, .1], [2.84, .9, .13]].forEach(([z, h, d], i) => { M.add(block(K), { m: X(T(0, -h / 2 - .06, z), sized(K, .1, h, d)), mat: i % 2 ? BRASS : IRON }); if (i % 2) M.add(ball(.07, [0, -h - .08, z + d / 2], 7, 5), { mat: WIRE, along: 1 }); });
    // six shutters of china that fold down over the drum while it winds
    const leaf = (u, v) => { const s = u * 2 - 1, a = s * .5 * pow(sin(PI * (.16 + .78 * v)), .5), r = 1.2 + .12 * sin(PI * v); return [sin(a) * r, cos(a) * r, .52 - v * 1.62]; }; M.round(6, (m, i) => { const j1 = [J.OPEN, [0, 1.2, .52], [1, 0, 0], .92], j2 = [J.SWAY, [0, 1.2, .52], [1, 0, 0], .04]; M.add(surf(6, 11, leaf), { m, mat: PETAL, j1, j2, ph: i / 6 }); M.add(tube([.05, .35, .65, .96].map(v => { const p = leaf(.5, v); return [p[0], p[1] + .03, p[2]]; }), v => .034 * (1.2 - v), 4, 9, [1, 0, 0]), { m, mat: BRASS, j1, j2, ph: i / 6 }); });
    // a governor: three weights that swing out as it turns
    M.round(3, m => { const j = [J.CHARGE, [0, .2, 1.24], [1, 0, 0], -1.0], j2 = [J.SPIN, [0, 0, 0], [0, 0, 1], 1.4]; M.add(tube([[0, .2, 1.24], [0, .27, 1.55], [0, .3, 1.85]], .026, 5, 6, [1, 0, 0]), { m, mat: BRASS, j1: j, j2 }); M.add(ball(.11, [0, .3, 1.92], 9, 7), { m, mat: CHINA, j1: j, j2 }); }, 'Z', .4);
    // loose hairsprings, trailing
    M.round(4, (m, i) => M.add(tube(Array.from({ length: 22 }, (_, k) => { const a = k * .9, z = -1.1 - k * .13; return [.86 + cos(a) * .11, sin(a) * .11, z]; }), v => .02 * (1.3 - v), 4, 60, [0, 0, 1]), { m, mat: WIRE, j1: [J.STREAM, [.86, 0, -1.1], [1, 0, 0], .8], ph: i / 4 }), 'Z', PI / 4);
    return M;
  },
  // The bow: two pierced ears and a crown, on a square arbor. It hangs behind the drum and turns about Z
  'winder-key'(K) {
    const { Model, lathe, ball, ringZ, tube, T, RX, RY, S, X, BRASS, CHINA, WIRE, EMBER } = K, M = new Model(), flat = RX(PI / 2);
    M.add(lathe([[.13, .25], [.13, -.25], [.26, -.34], [.2, -.46], [.3, -.6], [.16, -.78], [0, -.82]].reverse(), 12, 18), { mat: BRASS }); M.add(ball([.17, .17, .2], [0, 0, -.98], 10, 7), { mat: EMBER });
    for (const s of [1, -1]) {
      const m = X(S(s, 1, 1), T(.92, 0, -1.12), RY(.42)); M.add(ringZ(.74, .115, 0, 40, 9, { tall: 1.1 }), { m: X(m, flat), mat: BRASS }); M.add(ringZ(.74, .035, .15, 40, 5), { m: X(m, flat), mat: WIRE, along: 'u' }); M.add(ringZ(.74, .035, -.15, 40, 5), { m: X(m, flat), mat: WIRE, along: 'u' });
      M.add(ringZ(.36, .05, 0, 26, 6), { m: X(m, flat), mat: BRASS }); M.round(6, q => M.add(tube([[.4, 0, 0], [.52, .04, 0], [.64, 0, 0]], v => .05 - .02 * sin(v * PI), 5, 7, [0, 0, 1]), { m: X(m, flat, q), mat: BRASS }), 'Z', .3); M.add(ball([.2, .2, .2], [0, 0, 0], 10, 8), { m, mat: CHINA }); M.add(ball(.09, [.86, 0, 0], 8, 6), { m, mat: CHINA });
      M.add(tube([[.16, 0, -.55], [.3, 0, -.7], [.3, 0, -.86]], v => .1 * (1.2 - v * .5), 6, 8, [0, 1, 0]), { m: S(s, 1, 1), mat: BRASS });
    }
    M.add(ringZ(.3, .07, 0, 24, 7), { m: X(T(0, 0, -1.86), flat), mat: BRASS }); M.add(tube([[0, 0, -1.1], [0, 0, -1.3], [0, 0, -1.58]], .07, 6, 5, [0, 1, 0]), { mat: BRASS }); return M;
  },
  // An hour of light drawn on the air: it stands where a wreck is coming back, and its hand runs from twelve to twelve the wrong way
  'winder-dial'(K) {
    const { Model, ringZ, tube, ball, J, WIRE } = K, M = new Model(), hand = [J.SPIN, [0, 0, 0], [0, 0, 1], 1]; M.add(ringZ(1, .011, 0, 72, 4), { mat: WIRE, along: 'u' }); M.add(ringZ(.86, .006, 0, 60, 4), { mat: WIRE, along: 'u' });
    M.round(60, (m, i) => { const big = i % 5 === 0, q = i % 15 === 0; M.add(tube([[big ? .84 : .93, 0, 0], [1.0, 0, 0], [q ? 1.13 : big ? 1.05 : 1.0, 0, 0]], q ? .02 : big ? .013 : .005, 4, 3, [0, 0, 1]), { m, mat: WIRE, along: 1, ph: 0 }); }, 'Z', PI / 2);
    M.add(tube([[0, .1, 0], [0, .4, 0], [0, .92, 0]], v => .02 * (1.3 - v), 4, 5, [0, 0, 1]), { mat: WIRE, along: 1, j1: hand, ph: 0 }); M.add(ball(.045, [0, .84, 0], 8, 6), { mat: WIRE, along: 1, j1: hand, ph: 0 }); return M;
  },

  // ---- the sower ---- a seed-head as big as a lantern. Every seed has its own sail; they lift away from the heart as it draws breath
  sower(K) {
    const { THREE, Model, lathe, ball, ringZ, tube, surf, crv, RX, J, BRASS, CHINA, WIRE, EMBER, PETAL, FILM, TAU } = K, M = new Model(), down = RX(PI / 2);
    M.add(ball(.56, [0, 0, 0], 22, 16), { mat: EMBER }); M.round(6, m => M.add(tube(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI; return [sin(a) * .62, cos(a) * .62, 0]; }), .035, 5, 18, [0, 0, 1]), { m, mat: BRASS }), 'Y'); M.add(ringZ(.62, .045, 0, 34, 6), { m: down, mat: BRASS });
    const N = 58; spread(N, (d, i) => {
      if (d[1] < -.86) return; const m = along(THREE, d), L = 1.62 + .2 * sin(i * 4.7), j1 = [J.SLIDE, [0, 0, 0], [0, 0, 1], .5], j2 = [J.SWAY, [0, 0, .5], [1, 0, 0], .07], ph = i / N;
      M.add(lathe([[0, .58], [.055, .66], [.03, .86], [0, .92]], 5, 4), { m, mat: CHINA, j1, j2, ph }); M.add(tube([[0, 0, .86], [.02, 0, 1.2], [0, 0, L]], v => .012 + .004 * v, 3, 3, [0, 1, 0]), { m, mat: BRASS, j1, j2, ph });
      // the sail: ten hairs of light, and film between them
      M.add(lathe([[.02, L], [.17, L + .15], [.30, L + .36]], 10, 3), { m, clear: 1, mat: FILM, j1, j2, ph }); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + i, c = cos(a), s = sin(a); M.add(tube([[0, 0, L - .02], [c * .2, s * .2, L + .15], [c * .42, s * .42, L + .46]], v => .013 * (1.35 - v), 3, 3, [0, 0, 1]), { m, mat: k % 3 ? WIRE : CHINA, along: 'v', j1, j2, ph }); }
      M.add(ball(.035, [0, 0, L + .02], 5, 4), { m, mat: WIRE, along: 1, j1, j2, ph });
    });
    // the calyx beneath and a long stem, with two leaves it steers by
    M.round(8, (m, i) => { const j1 = [J.OPEN, [0, -.52, .3], [1, 0, 0], .5]; M.add(surf(4, 8, (u, v) => { const s = u * 2 - 1, w = .2 * pow(sin(PI * (.2 + .78 * v)), .8); return [s * w, -.62 - v * .75 + .12 * v * v, .3 + .55 * sin(v * 2.2)]; }), { m, mat: PETAL, j1, ph: i / 8 }); }, 'Y');
    M.add(lathe([[.3, .5], [.22, .68], [.1, .85], [.065, 1.5], [.055, 2.4], [.075, 2.9], [.03, 3.05], [0, 3.1]], 9, 20), { m: down, mat: BRASS }); M.add(ringZ(.13, .035, 1.3, 14, 5), { m: down, mat: CHINA }); M.add(ringZ(.12, .03, 2.2, 14, 5), { m: down, mat: CHINA });
    for (const s of [1, -1]) { const y = s > 0 ? -1.5 : -2.1, c = crv([[0, y, 0], [.55 * s, y + .34, .08], [1.15 * s, y + .3, .02], [1.75 * s, y - .16, -.1]]), j1 = [J.SWAY, [0, y, 0], [0, 0, 1], .16 * s]; M.add(surf(5, 14, (u, v) => { const p = c(v), w = .3 * pow(sin(PI * min(.985, .05 + .94 * v)), .75), q = u * 2 - 1; return [p[0], p[1] - .1 * abs(q), p[2] + q * w]; }), { mat: PETAL, along: 'v', j1, ph: .1 }); M.add(tube([0, .3, .65, 1].map(v => { const p = c(v); return [p[0], p[1] + .02, p[2]]; }), v => .03 * (1.2 - v), 4, 12, [0, 0, 1]), { mat: BRASS, j1, ph: .1 }); }
    M.round(5, (m, i) => { const l = 1.6 + (i % 3) * .7, a = .05; M.add(tube([[a, -2.9, 0], [a + .12, -3.1 - l * .3, 0], [a + .1, -3.1 - l * .7, 0], [a, -3.1 - l, 0]], v => .02 * (1.3 - v), 4, 14, [0, 0, 1]), { m, mat: WIRE, j1: [J.STREAM, [a, -2.9, 0], [1, 0, 0], 1.1], ph: i / 5 }); }, 'Y'); return M;
  },
  // One seed on the wing, sail first
  'sower-seed'(K) {
    const { Model, lathe, tube, ball, J, BRASS, CHINA, WIRE, EMBER, FILM, TAU } = K, M = new Model(), j1 = [J.SPIN, [0, 0, 0], [0, 0, 1], 1.5]; M.add(lathe([[0, -.1], [.17, .08], [.2, .3], [.09, .62], [0, .9]], 9, 9), { mat: CHINA }); M.add(ball(.13, [0, 0, .05], 8, 6), { mat: EMBER }); M.add(tube([[0, 0, .0], [0, 0, -.6], [0, 0, -1.3]], .025, 4, 5, [0, 1, 0]), { mat: BRASS }); M.add(lathe([[.75, -1.95], [.45, -1.6], [.03, -1.3]], 14, 5), { clear: 1, mat: FILM, j1 });
    for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, c = cos(a), s = sin(a); M.add(tube([[0, 0, -1.28], [c * .45, s * .45, -1.6], [c * .8, s * .8, -2.05]], v => .022 * (1.3 - v), 4, 6, [0, 0, 1]), { mat: WIRE, along: 'v', j1 }); } return M;
  },
  // Shut: a bud of glass on a short neck, with a light in it that grows. Out from the wall is +Z
  'sower-pod'(K) {
    const { Model, lathe, ringZ, tube, surf, crv, J, BRASS, WIRE, EMBER, PETAL, GLASS } = K, M = new Model(), sway = [J.SWAY, [0, 0, .1], [1, .3, 0], .06];
    roots(K, M); M.add(tube([[0, 0, -.2], [.1, .04, .35], [-.04, 0, .9], [0, 0, 1.15]], v => .15 - .05 * sin(PI * v), 8, 12, [1, 0, 0]), { mat: BRASS, j1: sway, ph: 0 });
    const prof = [[.12, 1.08], [.55, 1.3], [.86, 1.85], [.8, 2.5], [.42, 3.15], [.1, 3.6], [0, 3.85]]; M.add(lathe(prof, 30, 20, { mod: a => 1 + .05 * cos(a * 6) }), { clear: 1, mat: GLASS, j1: sway, ph: 0 }); M.add(lathe([[0, 1.3], [.32, 1.5], [.46, 1.95], [.38, 2.45], [.14, 2.95], [0, 3.2]], 16, 14), { mat: EMBER, j1: sway, ph: 0 });
    // seams of light where it will come open, and the sepals that hold it
    const c = crv(prof); M.round(6, m => M.add(tube([.1, .3, .5, .72, .93].map(v => { const p = c(v); return [p[0] * 1.045, 0, p[1]]; }), v => .028 * (1.25 - v * .7), 4, 16, [0, 1, 0]), { m, mat: WIRE, j1: sway, ph: 0 }));
    M.round(6, (m, i) => M.add(surf(5, 10, (u, v) => { const s = u * 2 - 1, p = c(v * .5 + .02), w = .34 * pow(sin(PI * (.2 + .78 * v)), .7); return [p[0] * 1.08 + .05 * v - s * s * .06, s * w, p[1]]; }), { m, mat: PETAL, j1: sway, j2: [J.OPEN, [.4, 0, 1.3], [0, 1, 0], .5], ph: i % 2 ? 0 : .02 }), 'Z', PI / 6); M.add(ringZ(.17, .05, 1.08, 16, 6), { mat: BRASS, j1: sway, ph: 0 }); return M;
  },
  // Open: seven toothed lips round a throat. `open` parts them, `charge` heats the throat
  'sower-bell'(K) {
    const { Model, lathe, ball, ringZ, tube, surf, X, T, RX, RY, J, BRASS, WIRE, EMBER, PETAL, TOOTH, INNER, CHINA } = K, M = new Model(), sway = [J.SWAY, [0, 0, .1], [1, .3, 0], .045];
    roots(K, M); M.add(tube([[0, 0, -.2], [.1, .04, .35], [-.04, 0, .9], [0, 0, 1.2]], v => .17 - .05 * sin(PI * v), 8, 12, [1, 0, 0]), { mat: BRASS, j1: sway, ph: 0 }); M.add(lathe([[.14, 1.1], [.5, 1.25], [.74, 1.6], [.8, 1.95]], 28, 9), { mat: CHINA, j2: sway, ph: 0 }); M.add(lathe([[.74, 1.96], [.6, 1.6], [.2, 1.36], [0, 1.34]], 22, 6), { mat: INNER, along: 'v', j2: sway, ph: 0 }); M.add(ringZ(.79, .05, 1.95, 32, 6), { mat: BRASS, j2: sway, ph: 0 });
    const lip = (u, v) => { const s = u * 2 - 1, w = .46 * pow(sin(PI * (.2 + .77 * v)), .7), x = s * w; return [x, .78 + .34 * sin(v * 2.4) - .78 * v * v - x * x * .35, 1.95 + v * 2.0]; };
    M.round(7, m => {
      const j1 = [J.OPEN, [0, .8, 1.95], [1, 0, 0], -1.18]; M.add(surf(7, 13, lip), { m, mat: PETAL, along: 'v', j1, j2: sway, ph: 0 }); M.add(surf(6, 11, (u, v) => { const p = lip(.06 + u * .88, v * .93); return [p[0], p[1] - .045, p[2] - .01]; }), { m, mat: INNER, along: .1, j1, j2: sway, ph: 0 }); for (const u of [.3, .7]) M.add(tube([.04, .35, .65, .9].map(v => { const p = lip(lerp(.5, u, sin(v * 2.6)), v); return [p[0], p[1] - .07, p[2]]; }), v => .018 * (1.3 - v), 4, 9, [1, 0, 0]), { m, mat: WIRE, along: 'v', j1, j2: sway, ph: u }); M.add(tube([.03, .35, .7, .97].map(v => { const p = lip(.5, v); return [p[0], p[1] + .025, p[2]]; }), v => .04 * (1.2 - v), 5, 10, [1, 0, 0]), { m, mat: BRASS, j1, j2: sway, ph: 0 });
      for (const [u, v] of [[.04, .45], [.96, .45], [.05, .66], [.95, .66], [.08, .84], [.92, .84]]) { const p = lip(u, v), k = (u < .5 ? -1 : 1) * .5; const at = X(T(...p), RX(1.0), RY(k)); M.add(lathe([[.05, -.03], [.04, .12], [0, .4]], 5, 3), { m: X(m, at), mat: TOOTH, along: 'v', j1: pin(at, j1), j2: pin(at, sway), ph: 0 }); }
    });
    M.add(ball([.3, .3, .42], [0, 0, 1.75], 14, 10), { mat: EMBER, j2: sway, ph: 0 }); M.round(5, (m, i) => { M.add(tube([[.12, 0, 1.6], [.3, 0, 2.1], [.24, 0, 2.7]], v => .025 * (1.25 - v * .4), 4, 8, [0, 1, 0]), { m, mat: WIRE, j1: [J.SLIDE, [0, 0, 0], [0, 0, 1], .5], j2: sway, ph: i / 5 }); M.add(ball(.075, [.24, 0, 2.74], 7, 5), { m, mat: WIRE, along: 1, j1: [J.SLIDE, [0, 0, 0], [0, 0, 1], .5], j2: sway, ph: i / 5 }); }); return M;
  },

  // ---- the fulgur ---- one rod of three. It stands on its end: a tube of clear glass with a coil in it, china insulators and brass horns
  fulgur(K) {
    const { Model, lathe, ball, ringZ, tube, surf, crv, RX, S, X, J, BRASS, CHINA, IRON, WIRE, EMBER, GLASS, PETAL, TAU } = K, M = new Model(), up = RX(-PI / 2);
    M.add(lathe([[.34, -2.0], [.44, -1.75], [.36, -1.3], [.48, -.7], [.56, 0], [.48, .7], [.36, 1.3], [.44, 1.75], [.34, 2.0]], 26, 34), { m: up, clear: 1, mat: GLASS });
    // the coil that holds the charge, and the heart it feeds
    M.add(tube(Array.from({ length: 73 }, (_, i) => { const v = i / 72, a = v * TAU * 9, r = .15 + .13 * sin(PI * v); return [cos(a) * r, -1.9 + v * 3.8, sin(a) * r]; }), .032, 4, 230, [0, 1, 0]), { mat: WIRE, along: 'v', j1: [J.SPIN, [0, 0, 0], [0, 1, 0], 1] }); M.add(ball([.17, .17, .62], [0, 0, 0], 12, 12), { m: up, mat: EMBER }); M.add(tube([[0, -1.95, 0], [0, 0, 0], [0, 1.95, 0]], .03, 5, 6, [1, 0, 0]), { mat: IRON });
    for (const s of [1, -1]) {
      const m = X(S(1, s, 1), up); M.add(lathe([[.3, 1.9], [.5, 2.0], [.56, 2.08], [.34, 2.16], [.33, 2.22], [.46, 2.3], [.5, 2.37], [.29, 2.45], [.28, 2.5], [.38, 2.57], [.4, 2.63], [.2, 2.72]], 26, 40), { m, mat: CHINA }); M.add(ringZ(.45, .05, 1.94, 30, 6), { m, mat: BRASS });
      M.add(lathe([[.2, 2.68], [.24, 2.78], [.1, 2.92], [.16, 3.04], [.07, 3.18], [.035, 3.7], [0, 4.1]], 12, 20), { m, mat: BRASS }); M.add(ball(.1, [0, 0, 3.32], 9, 7), { m, mat: WIRE, along: 1 });
      // horns that part as the charge climbs, each with a bead of light on its tip
      M.round(3, q => { const w = X(S(1, s, 1), q), j1 = [J.CHARGE, [0, 2.0, .46], [1, 0, 0], .5]; M.add(tube([[0, 2.0, .46], [0, 2.25, .86], [0, 2.75, .98], [0, 3.3, .72]], v => .062 * (1.25 - v), 6, 15, [1, 0, 0]), { m: w, mat: BRASS, j1 }); M.add(ball(.062, [0, 3.34, .7], 7, 5), { m: w, mat: WIRE, along: 1, j1 }); }, 'Y', s > 0 ? 0 : PI / 3);
    }
    // the belt: a cage of three brass bars, and three small vanes of china it steers with
    M.round(3, m => { M.add(tube([[0, -1.88, .5], [0, -1.1, .66], [0, 0, .72], [0, 1.1, .66], [0, 1.88, .5]], v => .034 + .02 * sin(PI * v), 6, 20, [1, 0, 0]), { m, mat: BRASS }); for (const k of [1, -1]) { const c = crv([[0, .1 * k, .74], [0, .34 * k, 1.35], [0, 1.0 * k, 1.75], [0, 2.0 * k, 1.72]]), j1 = [J.CHARGE, [0, 0, .74], [1, 0, 0], .26 * k]; M.add(surf(6, 14, (u, v) => { const p = c(v), q = u * 2 - 1, w = .3 * pow(sin(PI * (.14 + .85 * v)), .8); return [.05 * (1 - q * q), p[1] - q * w * (1 - .75 * v) * k, p[2] + q * w * (.35 + .65 * v)]; }), { m, mat: PETAL, along: 'v', j1, ph: .3 }); M.add(tube([0, .3, .65, 1].map(v => { const p = c(v); return [p[0] + .05, p[1], p[2]]; }), v => .03 * (1.2 - v), 5, 14, [1, 0, 0]), { m, mat: WIRE, along: 'v', j1, ph: .3 }); } }, 'Y', .5); for (const y of [-.62, .62]) M.add(ringZ(.7, .035, y, 34, 6), { m: up, mat: BRASS }); M.add(ringZ(.76, .05, 0, 36, 6, { tall: 1.6 }), { m: up, mat: CHINA });
    M.round(3, (m, i) => M.add(tube([[.12, -3.0, 0], [.18, -3.9, 0], [.1, -4.8, 0], [.14, -5.6, 0]], v => .02 * (1.3 - v), 4, 14, [0, 0, 1]), { m, mat: WIRE, j1: [J.STREAM, [.12, -3.0, 0], [1, 0, 0], .9], ph: i / 3 }), 'Y', .2); return M;
  }
};
// Roots that grip the rock, shared by the bud and the bell
function roots(K, M) {
  const { tube, ball, BRASS, IRON, CHINA } = K; M.round(7, (m, i) => { const l = 1.0 + (i * 37 % 5) * .2; M.add(tube([[.08, 0, .28], [.45, .1, .14], [l * .8, -.08, -.02], [l * 1.25, .06, -.22]], v => .1 * (1.15 - v), 6, 12, [0, 0, 1]), { m, mat: i % 2 ? BRASS : IRON }); if (i % 2) M.add(ball(.06, [l * .7, .02, .06], 6, 5), { m, mat: CHINA }); }, 'Z', .3);
}
