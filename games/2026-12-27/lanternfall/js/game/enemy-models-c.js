// Bodies of the third choir: the toller, the stalk, the canticle and the twin. Made from the same parts as the first eight (KIT, enemy-models.js).
// Some are drawn as several pieces (a stem, a train of bells); each piece is a kind of its own here. Forward is +Z.
// Below them, the veils: spheres and cones of see-through light that show where a thing will fall, look or burst.
import * as THREE from '../../vendor/three.module.min.js';
const { sin, cos, PI } = Math, TAU = PI * 2;
// Glow surfaces are brightest where their second coordinate is 0: this keeps the fire at the bottom of a bell and off its lip
const deep = (g, a = .5) => { for (let i = 1; i < g.uv.length; i += 2) g.uv[i] = a + (1 - a) * Math.pow(g.uv[i], .6); return g; };
export const make = {
  // A great bell on two wheels, tipped back to throw. The tongue inside is fire
  toller(K) {
    const { Model, lathe, ball, ringZ, tube, surf, T, RX, RY, RZ, X, J, BRASS, CHINA, IRON, WIRE, EMBER, PETAL, PIERCED, INNER, GLASS, step3 } = K, M = new Model(), kick = [J.PUSH, [0, 0, 0], [0, 0, 1], -.35];
    const flute = (t, v) => 1 + .05 * Math.pow(Math.abs(cos(t * 6)), 8) * step3(.12, .4, v) * (1 - step3(.8, .95, v));
    M.add(lathe([[.24, -1.95], [.62, -1.86], [1.02, -1.5], [1.16, -.9], [1.2, -.2], [1.34, .55], [1.72, 1.25], [2.18, 1.62]], 60, 24, { mod: flute }), { mat: CHINA, j1: kick });
    M.add(deep(lathe([[0, -1.7], [.6, -1.6], [1.0, -1.0], [1.06, -.3], [1.22, .5], [1.62, 1.2], [2.12, 1.63]], 40, 16), .45), { mat: INNER, along: 'v', j1: kick });
    M.add(ringZ(2.17, .11, 1.62, 60, 8), { mat: BRASS, j1: kick }); M.add(ringZ(1.4, .06, .62, 48, 6), { mat: BRASS, j1: kick }); M.add(ringZ(1.22, .075, -.55, 44, 6), { mat: BRASS, j1: kick }); M.add(ringZ(1.0, .06, -1.52, 36, 6), { mat: BRASS, j1: kick });
    // a pierced collar where the heat gets out, and studs like rows of notes
    M.add(lathe([[1.27, -.42], [1.33, -.2], [1.35, .1], [1.38, .42]], 44, 6), { mat: PIERCED, j1: kick });
    M.round(24, (m, i) => M.add(ball([.06, .06, .05], [0, 1.63 + (i % 2) * .16, 1.02 + (i % 2) * .2], 6, 4), { m, mat: i % 4 ? BRASS : WIRE, along: 1, j1: kick }));
    // the tongue: a flame of ember that climbs out of the mouth as it draws breath, in a cage of four wires
    M.add(lathe([[0, -1.2], [.16, -.9], [.24, -.2], [.55, .35], [.62, .8], [.34, 1.3], [.1, 1.75], [0, 2.05]], 18, 18), { mat: EMBER, j1: [J.PUSH, [0, 0, 0], [0, 0, 1], 1.1] });
    M.round(4, m => M.add(tube([[.18, 0, -1.3], [.78, 0, -.1], [.92, 0, .8], [.5, 0, 1.7], [.1, 0, 2.35]], v => .035 * (1.2 - v * .5), 5, 16, [0, 1, 0]), { m, mat: WIRE, j1: [J.PUSH, [0, 0, 0], [0, 0, 1], .9] }), 'Z', .4);
    // two wheels on the trunnions, spoked, hung with little bells
    for (const s of [1, -1]) {
      const at = X(T(s * 2.02, 0, -.35), RY(s * PI / 2)), turn = [J.SPIN, [0, 0, 0], [0, 0, 1], s * .9], R = 1.95;
      M.add(lathe([[.0, .55], [.13, .5], [.2, .34], [.34, .2], [.4, 0], [.34, -.2], [.26, -.5], [.3, -.85]], 18, 14), { m: at, mat: BRASS }); M.add(ball(.13, [0, 0, .56], 8, 6), { m: at, mat: WIRE, along: 1 });
      M.add(ringZ(R, .1, 0, 60, 8, { tall: 1.5 }), { m: at, mat: IRON, j1: turn }); M.add(ringZ(R - .02, .045, .16, 60, 6), { m: at, mat: BRASS, j1: turn }); M.add(ringZ(1.02, .045, .05, 40, 6), { m: at, mat: BRASS, j1: turn });
      for (let i = 0; i < 10; i++) { const m = X(at, RZ(i * TAU / 10)); M.add(tube([[.32, 0, .02], [.9, .1, .1], [1.4, -.05, .07], [R, 0, 0]], v => .055 * (1.25 - v * .6), 6, 12, [0, 0, 1]), { m, mat: i % 2 ? CHINA : BRASS, j1: turn }); if (i % 2) M.add(lathe([[0, 0], [.09, .03], [.13, .16], [.14, .3], [.21, .42]], 12, 8), { m: X(m, T(R + .06, 0, 0), RY(PI / 2)), mat: BRASS, j1: turn }); else M.add(lathe([[.1, 0], [.07, .16], [0, .5]], 6, 5), { m: X(m, T(R + .06, 0, 0), RY(PI / 2)), mat: CHINA, j1: turn }); }
    }
    // the yoke: two long horns that rise like a lyre and carry a small lamp between their tips
    for (const s of [1, -1]) { M.add(tube([[s * 1.95, .1, -.4], [s * 2.0, 1.2, -1.0], [s * 1.5, 2.5, -1.7], [s * .95, 3.3, -1.5], [s * .75, 3.9, -.8]], v => .17 * (1.12 - v * .95), 8, 24, [0, 0, 1], .8), { mat: CHINA }); M.add(tube([[s * 1.52, 2.45, -1.68], [0, 2.75, -1.95], [s * -.05, 2.75, -1.95]], v => .05, 5, 10, [0, 0, 1]), { mat: BRASS }); M.add(ball(.07, [s * .74, 3.93, -.76], 7, 5), { mat: WIRE, along: 1 }); }
    M.add(ball([.2, .3, .2], [0, 2.35, -1.95], 10, 8), { mat: EMBER }); M.add(ball([.3, .42, .3], [0, 2.35, -1.95], 14, 9), { clear: 1, mat: GLASS });
    // the hammer behind, on a long stem that swings up to strike the crown
    const ham = [J.CHARGE, [0, 0, -2.0], [1, 0, 0], .62], hs = [J.SWAY, [0, 0, -2.0], [1, 0, 0], .09];
    M.add(tube([[0, 0, -1.9], [0, -.25, -2.6], [0, -.8, -3.4], [0, -1.7, -3.9]], v => .11 * (1.2 - v * .5), 7, 16, [1, 0, 0]), { mat: IRON, j1: ham, j2: hs }); M.add(lathe([[0, -.62], [.3, -.55], [.4, -.3], [.26, 0], [.4, .3], [.3, .55], [0, .62]], 16, 14), { m: X(T(0, -1.85, -3.95), RX(.5)), mat: BRASS, j1: ham, j2: hs }); M.add(ringZ(.29, .05, 0, 18, 6), { m: X(T(0, -1.85, -3.95), RX(.5)), mat: WIRE, along: 1, j1: ham, j2: hs });
    // skirts of china leaves under the rim, and hairs of light from the crown
    M.round(9, (m, i) => { const w = .42, leaf = (u, v) => { const s = u * 2 - 1, W = w * Math.pow(sin(PI * (.2 + .78 * v)), .7), x = s * W; return [x, 2.1 + .38 * sin(v * 2.2) - x * x * .3, 1.55 - v * 1.25]; }; M.add(surf(5, 9, leaf), { m, mat: PETAL, j1: [J.OPEN, [0, 2.1, 1.55], [1, 0, 0], .75], j2: [J.SWAY, [0, 2.1, 1.55], [1, 0, 0], .05], ph: i / 9 }); }, 'Z', .17);
    M.round(5, (m, i) => M.add(tube([[.3, 0, -1.9], [.55, 0, -2.8], [.5, 0, -4.2], [.35, 0, -5.4 - i % 2]], v => .028 * (1.15 - v), 4, 16, [0, 1, 0]), { m, mat: WIRE, j1: [J.STREAM, [.3, 0, -1.9], [1, 0, 0], .9], ph: i / 5 }), 'Z', .5);
    return M;
  },

  // ---- the stalk is three pieces: this eye, a stem of beads, and a flower of stone it folds into ----
  stalk(K) {
    const { Model, lathe, ball, ringZ, tube, surf, J, BRASS, CHINA, IRON, WIRE, SILVER, EMBER, PETAL, GLASS } = K, M = new Model();
    // the cup: china outside, a polished dish inside, a burning pupil held on three wires
    M.add(lathe([[.12, -1.5], [.3, -1.42], [.46, -1.1], [.86, -.62], [1.12, -.1], [1.2, .3]], 36, 16), { mat: CHINA }); M.add(lathe([[1.14, .3], [1.02, -.02], [.72, -.42], [.34, -.66], [0, -.72]], 32, 10), { mat: SILVER, along: 1 });
    M.add(ringZ(1.18, .085, .3, 44, 8), { mat: BRASS }); M.add(ringZ(.9, .05, -.6, 32, 6), { mat: BRASS }); M.add(ringZ(.46, .05, -1.12, 22, 6), { mat: BRASS });
    M.add(ball([.34, .34, .42], [0, 0, -.08], 16, 11), { mat: EMBER }); M.add(ringZ(.46, .045, .12, 28, 6), { mat: IRON }); M.round(3, m => M.add(tube([[.44, 0, .12], [.8, 0, .18], [1.14, 0, .28]], .03, 5, 7, [0, 1, 0]), { m, mat: BRASS }));
    M.add(lathe([[1.12, .28], [1.02, .5], [.72, .72], [.34, .84], [0, .88]], 30, 9), { clear: 1, mat: GLASS });
    // twelve lashes: petals that lie back in a ruff while it looks, and close over the lens when it hides
    M.round(12, (m, i) => { const big = i % 2, L = big ? 1.75 : 1.25, w = big ? .36 : .27, f = (u, v) => { const s = u * 2 - 1, W = w * Math.pow(sin(PI * (.2 + .8 * v) * .985), .75), x = s * W; return [x, 1.2 - .1 * v - v * v * (big ? .95 : .7) - x * x * .3 + .16 * sin(v * PI), .3 + v * L]; }, j = [J.OPEN, [0, 1.2, .3], [1, 0, 0], big ? -2.05 : -1.5], sw = [J.SWAY, [0, 1.2, .3], [1, 0, 0], .05];
      M.add(surf(6, 10, f), { m, mat: PETAL, j1: j, j2: sw, ph: i / 12 }); if (big) M.add(ball(.055, f(.5, 1), 6, 5), { m, mat: WIRE, along: 1, j1: j, j2: sw, ph: i / 12 }); });
    M.round(4, (m, i) => M.add(tube([[.42, 0, -1.15], [.9, 0, -1.5], [1.05, 0, -2.4], [.9, 0, -3.3]], v => .024 * (1.2 - v), 4, 13, [0, 1, 0]), { m, mat: WIRE, j1: [J.STREAM, [.42, 0, -1.15], [1, 0, 0], .6], ph: i / 4 }), 'Z', .3);
    return M;
  },
  // One vertebra of the stem, a metre long, along Z
  'stalk-stem'(K) {
    const { Model, lathe, ringZ, tube, BRASS, CHINA, IRON, WIRE } = K, M = new Model();
    M.add(lathe([[.13, -.62], [.2, -.5], [.34, -.2], [.36, .08], [.24, .38], [.14, .62]], 16, 12), { mat: CHINA }); M.add(ringZ(.25, .055, -.44, 18, 6), { mat: BRASS }); M.add(lathe([[.1, -.75], [.1, .75]], 8, 2), { mat: IRON });
    M.round(3, m => { M.add(tube([[.16, 0, -.6], [.42, 0, -.1], [.17, 0, .6]], .022, 4, 9, [0, 1, 0]), { m, mat: WIRE, along: .5 }); M.add(lathe([[.07, 0], [.05, .12], [0, .38]], 5, 4), { m: K.X(m, K.T(.33, 0, -.05), K.RY(PI / 2 + .5)), mat: CHINA }); }); return M;
  },
  // The collar in the rock: nine stone lids round a brass throat, with roots that grip
  'stalk-root'(K) {
    const { Model, lathe, ringZ, tube, surf, J, BRASS, CHINA, IRON, WIRE, INNER } = K, M = new Model();
    M.add(lathe([[1.7, -.5], [1.62, .1], [1.3, .34], [.92, .3], [.7, .0], [.55, -.6]], 36, 12), { mat: IRON }); M.add(ringZ(1.3, .09, .36, 40, 8), { mat: BRASS }); M.add(lathe([[.9, .28], [.6, -.2], [.3, -.6], [0, -.7]], 20, 6), { mat: INNER, along: 'v' });
    M.round(9, (m, i) => { const f = (u, v) => { const s = u * 2 - 1, W = .52 * (1 - .75 * v * v) , x = s * W; return [x, 1.22 - v * 1.16 - x * x * .2, .34 + .62 * sin(v * 2.0)]; }, j = [J.OPEN, [0, 1.22, .34], [1, 0, 0], -2.0]; M.add(surf(6, 8, f), { m, mat: i % 3 ? IRON : CHINA, j1: j, ph: i / 9 }); M.add(tube([0, .3, .6, .9].map(v => { const q = f(.5, v); return [q[0], q[1], q[2] + .04]; }), v => .05 * (1.1 - v), 5, 9, [1, 0, 0]), { m, mat: BRASS, j1: j, ph: i / 9 }); });
    M.round(7, (m, i) => { const l = 2.6 + (i * 2.4 % 1) * 1.6; M.add(tube([[1.35, 0, .12], [1.95, .15, .22], [l, .35 * (i % 2 ? 1 : -1), .02], [l + .9, .7 * (i % 2 ? 1 : -1), -.45]], v => .2 * (1.08 - v), 6, 14, [0, 0, 1], .7), { m, mat: IRON }); M.add(tube([[1.4, 0, .3], [2.0, .15, .36], [l, .35 * (i % 2 ? 1 : -1), .12]], v => .03 * (1.2 - v), 4, 9, [0, 0, 1]), { m, mat: WIRE }); }, 'Z', .2); return M;
  },

  // ---- the canticle: this head, then nine or more bells ("verses") that follow its path ----
  canticle(K) {
    const { Model, lathe, ball, ringZ, tube, surf, S, J, BRASS, CHINA, IRON, WIRE, EMBER, PETAL, INNER, GLASS, FILM, step3 } = K, M = new Model(), rib = (t, v) => 1 + .04 * Math.pow(Math.abs(cos(t * 5)), 10) * step3(.1, .4, v);
    M.add(lathe([[.3, -1.7], [.66, -1.55], [1.02, -1.1], [1.18, -.4], [1.2, .2], [1.36, .72], [1.5, .95]], 44, 18, { mod: rib }), { mat: CHINA }); M.add(deep(lathe([[0, -1.35], [.8, -1.0], [1.05, -.2], [1.2, .5], [1.44, .94]], 26, 9)), { mat: INNER, along: 'v' });
    M.add(ringZ(1.49, .085, .95, 48, 8), { mat: BRASS }); M.add(ringZ(1.21, .055, -.1, 40, 6), { mat: BRASS }); M.add(ringZ(.98, .05, -1.14, 34, 6), { mat: BRASS });
    M.add(lathe([[0, -1.2], [.2, -.9], [.3, -.2], [.62, .3], [.66, .7], [.3, 1.2], [0, 1.45]], 18, 16), { mat: EMBER, j1: [J.PUSH, [0, 0, 0], [0, 0, 1], .5] }); M.add(ball([.86, .86, .8], [0, 0, .55], 20, 12), { clear: 1, mat: GLASS });
    // the jaw: five hooked petals round the mouth
    M.round(5, (m, i) => { const f = (u, v) => { const s = u * 2 - 1, W = .62 * Math.pow(sin(PI * (.2 + .79 * v)), .8), x = s * W; return [x, 1.46 + .3 * sin(v * 2.4) - v * v * .95 - x * x * .32, .95 + v * 2.05]; }, j = [J.OPEN, [0, 1.46, .95], [1, 0, 0], -.95]; M.add(surf(7, 12, f), { m, mat: PETAL, j1: j, ph: i / 5 }); M.add(tube([0, .3, .6, .85, 1].map(v => { const q = f(.5, v); return [q[0], q[1] + .04, q[2] + .05 * v]; }), v => .06 * (1.12 - v), 5, 12, [1, 0, 0]), { m, mat: BRASS, j1: j, ph: i / 5 }); }, 'Z', PI / 5);
    // a crown of swept horns, a dorsal sail, and two long whiskers that trail past its shoulders
    for (const s of [1, -1]) { const m = S(s, 1, 1); M.add(tube([[.7, .75, .1], [1.2, 1.35, -.4], [1.45, 1.75, -1.5], [1.25, 1.85, -2.8], [.95, 1.6, -3.7]], v => .17 * (1.1 - v), 7, 22, [0, 1, 0], .8), { m, mat: CHINA }); M.add(tube([[.95, -.35, .1], [1.5, -.55, -.6], [1.7, -.5, -1.7], [1.5, -.3, -2.5]], v => .11 * (1.1 - v), 6, 16, [0, 1, 0]), { m, mat: BRASS }); for (let i = 0; i < 5; i++) { const a = .35 + i * .33, r = 1.27; M.add(ball(.07 - i * .007, [cos(a) * r, sin(a) * r, .15 - i * .1], 7, 5), { m, mat: WIRE, along: i / 5 }); }
      M.add(tube([[.9, .1, 1.0], [2.1, .4, .6], [2.6, .3, -1.6], [2.2, .1, -4.8]], v => .035 * (1.15 - v), 4, 26, [0, 1, 0]), { m, mat: WIRE, j1: [J.STREAM, [.9, .1, 1.0], [1, 0, 0], 1.2], ph: s * .2 + .4 }); M.add(surf(6, 12, (u, v) => { const x = 1.1 + v * 2.0, z = .2 - v * 1.5 - u * (1.3 * (1 - v * .7) + .16 * sin(v * 20)); return [x, -.05 + .5 * sin(v * 2.0) - u * .2, z]; }), { m, clear: 1, mat: FILM, j1: [J.SWAY, [1.1, 0, 0], [0, 0, 1], .28 * s], ph: 0 }); M.add(tube([[1.1, -.05, .22], [2.0, .36, -.4], [3.12, .42, -1.32]], v => .05 * (1.1 - v), 5, 12), { m, mat: BRASS, j1: [J.SWAY, [1.1, 0, 0], [0, 0, 1], .28 * s], ph: 0 }); }
    for (let i = 0; i < 4; i++) M.add(lathe([[0, 0], [.1, .1], [.07, .5], [0, 1.0 - i * .14]], 5, 7, { flat: 1 }), { m: K.X(K.T(0, 1.12 - i * .04, .3 - i * .52), K.RX(-PI / 2 - .7)), mat: i % 2 ? BRASS : CHINA }); return M;
  },
  // One bell of the train. Shut: iron. Lit: the shingles lift and the ember shows
  verse(K) {
    const { Model, lathe, ball, ringZ, tube, surf, S, J, BRASS, CHINA, IRON, WIRE, EMBER, INNER, FILM, GLASS } = K, M = new Model();
    M.add(lathe([[.2, .95], [.34, .9], [.62, .7], [.74, .35], [.72, 0]].map(q => [q[0], -q[1]]), 28, 10), { m: K.RY(PI), mat: IRON }); M.add(ball([.66, .66, .8], [0, 0, -.12], 16, 11), { mat: EMBER }); M.add(ringZ(.75, .07, .1, 36, 7), { mat: BRASS }); M.add(ringZ(.4, .06, .86, 22, 6), { mat: BRASS });
    M.add(lathe([[1.12, -1.02], [.82, -.75], [.7, -.45]], 30, 5), { mat: IRON }); M.add(lathe([[0, -.97], [.5, -.95], [.86, -.93], [1.08, -1.01]], 24, 6), { mat: INNER, along: 'v' }); M.add(ringZ(1.11, .06, -1.02, 40, 6), { mat: BRASS });
    M.round(6, (m, i) => { const w = .5, f = (u, v) => { const s = u * 2 - 1, W = w * (1 - .3 * v * v), x = s * W; return [x, .8 + .2 * v + .06 * sin(v * 3.1) - x * x * .5, .22 - v * 1.12]; }, j = [J.OPEN, [0, .8, .22], [1, 0, 0], .72]; M.add(surf(5, 7, f), { m, mat: i % 3 ? IRON : BRASS, j1: j, ph: i / 6 }); M.add(tube([0, .25, .5, .75, 1].map(u => f(u, 1)), .038, 5, 8, [0, 0, 1]), { m, mat: BRASS, j1: j, ph: i / 6 }); });
    // the clapper and link to the next, and a pair of oars
    M.add(tube([[0, 0, -.8], [0, 0, -1.25], [0, 0, -1.7]], .07, 6, 5, [1, 0, 0]), { mat: IRON }); M.add(ball(.16, [0, 0, -1.35], 9, 7), { mat: BRASS });
    for (const s of [1, -1]) { const m = S(s, 1, 1), hinge = [.8, 0, 0], j = [J.GAIT, hinge, [0, 0, 1], .32 * s], j2 = [J.CHARGE, hinge, [0, 1, 0], .35 * s]; M.add(tube([[.8, 0, .05], [1.35, .22, -.1], [1.95, .22, -.7]], v => .055 * (1.12 - v), 5, 11), { m, mat: BRASS, j1: j, j2, ph: 0 }); M.add(surf(5, 9, (u, v) => [.85 + v * 1.1, .24 * sin(v * 2.6) - u * .1, .03 - v * v * .72 - u * (.75 * (1 - v * .6) + .09 * sin(v * 16))]), { m, clear: 1, mat: FILM, j1: j, j2, ph: 0 }); }
    M.add(lathe([[0, 0], [.09, .08], [.06, .4], [0, .8]], 5, 6, { flat: 1 }), { m: K.X(K.T(0, .84, .1), K.RX(-PI / 2 - .65)), mat: CHINA }); return M;
  },

  // ---- the twin: the Lantern as the dark remembers it. Iron for ivory, cold fire for warm ----
  twin(K) {
    const { Model, lathe, ball, ringZ, tube, surf, crv, S, T, RX, RY, RZ, X, J, BRASS, IRON, WIRE, SILVER, EMBER, GLASS, FILM, PETAL } = K, M = new Model();
    // nose lamp: bezel, dead lens with a thread of light in it, guard bars
    M.add(lathe([[.36, .22], [.5, .3], [.64, .5], [.67, .8], [.62, 1.02], [.47, 1.2]], 40, 14), { mat: IRON }); M.add(ringZ(.47, .055, 1.24, 40, 8, { tall: 1.7 }), { mat: SILVER, along: 1 }); M.add(ringZ(.67, .035, .74, 44, 6), { mat: BRASS }); M.add(ball([.4, .4, .16], [0, 0, 1.22], 18, 8), { mat: SILVER, along: 1 }); M.add(ball([.13, .13, .1], [0, 0, 1.36], 10, 7), { mat: EMBER });
    M.round(3, m => M.add(tube([[.45, 0, 1.28], [.38, 0, 1.46], [.18, 0, 1.54], [0, 0, 1.56]], .022, 5, 9, [0, 1, 0]), { m, mat: BRASS }), 'Z', PI / 2);
    // the cage, with the wrong flame in it
    M.round(10, m => M.add(tube([[.6, 0, .16], [.75, 0, -.2], [.74, 0, -.75], [.6, 0, -1.12]], .024, 5, 12, [0, 1, 0]), { m, mat: IRON }), 'Z', .31); for (const z of [.02, -.5, -.98]) M.add(ringZ(.71, .02, z, 40, 5), { mat: BRASS }); M.add(ringZ(.63, .06, .18, 36, 7), { mat: IRON }); M.add(ringZ(.63, .06, -1.14, 36, 7), { mat: IRON });
    M.add(lathe([[0, -.45], [.2, -.3], [.27, -.05], [.2, .25], [.08, .52], [0, .72]], 16, 14), { m: X(T(0, -.05, -.46), RX(-PI / 2)), mat: EMBER, j1: [J.SWAY, [0, -.4, -.46], [1, 0, 0], .12] }); M.add(lathe([[.5, .1], [.58, -.2], [.6, -.6], [.5, -1.05]].reverse(), 26, 8), { clear: 1, mat: GLASS });
    // rings that turn the other way
    M.add(ringZ(1.04, .045, 0, 60, 7), { m: X(T(0, 0, -.45), RY(.5)), mat: SILVER, along: 1, j1: [J.SPIN, [0, 0, 0], [0, 1, 0], -.8] }); M.add(ringZ(.92, .03, 0, 52, 6), { m: X(T(0, 0, -.45), RX(.9)), mat: BRASS, j1: [J.SPIN, [0, 0, 0], [1, 0, 0], .6] });
    // after-body and four thruster petals
    M.add(lathe([[.24, -2.32], [.36, -2.1], [.52, -1.7], [.6, -1.35], [.58, -1.16]], 32, 12), { mat: IRON }); M.add(ringZ(.56, .035, -1.62, 36, 6), { mat: BRASS }); M.add(ball([.2, .2, .3], [0, 0, -2.34], 12, 8), { mat: EMBER });
    M.round(4, (m, i) => { const f = (u, v) => { const s = u * 2 - 1, W = .1 + .3 * Math.pow(sin(PI * (.1 + .84 * v)), .8), x = s * W; return [x, .5 + .14 * sin(v * 2.7) - .2 * x * x - .1 * v, -1.72 - v * 1.35]; }, j = [J.CHARGE, [0, .5, -1.72], [1, 0, 0], .55]; M.add(surf(6, 11, f), { m, mat: PETAL, j1: j, ph: i / 4 }); M.add(tube([0, .3, .6, .98].map(v => { const q = f(.5, v); return [q[0], q[1] + .03, q[2]]; }), v => .035 * (1.15 - v), 5, 10, [1, 0, 0]), { m, mat: BRASS, j1: j, ph: i / 4 }); }, 'Z', PI / 4);
    // moth wings: the same outline as the Lantern's, but torn, ribbed in iron and lit along the edge
    const W = [
      { L: crv([[0, 0, .34], [.8, .14, .86], [1.75, .26, .72], [2.6, .26, .1], [3.2, .14, -.95]]), T: crv([[0, 0, -.3], [.55, .03, -.75], [1.2, .08, -1.1], [2.0, .12, -1.35], [2.9, .12, -1.6]]), at: [.5, .24, -.42], ribs: 6, nick: .13, eye: [1.75, .2, -.1], j: [J.OPEN, [.5, .24, -.42], [0, 1, .25], .85], sw: [J.SWAY, [.5, .24, -.42], [0, 0, 1], .17] },
      { L: crv([[0, 0, .16], [.6, -.06, .1], [1.3, -.14, -.3], [1.7, -.14, -1.1], [1.85, .02, -2.9]]), T: crv([[0, 0, -.3], [.3, -.03, -.85], [.65, -.07, -1.3], [1.05, -.08, -1.75], [1.45, .02, -2.95]]), at: [.45, -.1, -.82], ribs: 5, nick: .08, eye: [1.15, -.07, -.85], j: [J.OPEN, [.45, -.1, -.82], [0, 1, -.25], .55], sw: [J.SWAY, [.45, -.1, -.82], [0, 0, 1], -.14] }];
    for (const s of [1, -1]) for (const w of W) {
      const m = X(S(s, 1, 1), T(...w.at)), off = q => [q[0] - w.at[0], q[1] - w.at[1], q[2] - w.at[2]], j1 = [w.j[0], off(w.j[1]), w.j[2], w.j[3] * s], j2 = [w.sw[0], off(w.sw[1]), w.sw[2], w.sw[3] * s], at = (u, v) => { const a = w.L(u), b = w.T(u), sc = w.nick * Math.pow(Math.abs(sin(u * PI * w.ribs)), .6) * v * v * (1 - u * .4); return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v + .1 * sin(v * PI) * (1 - .5 * u), a[2] + (b[2] - a[2]) * v + sc * 1.5]; };
      M.add(surf(12, 26, (u, v) => at(v, .5 + u * .72)), { m, clear: 1, mat: FILM, j1, j2, ph: 0 }); M.add(surf(9, 30, (u, v) => at(v, u * .8)), { m, mat: IRON, j1, j2, ph: 0 }); M.add(surf(4, 24, (u, v) => { const p = at(.04 + v * .8, .12 + u * .3); p[1] += .03; return p; }), { m, mat: SILVER, along: 1, j1, j2, ph: 0 }); M.add(tube(Array.from({ length: 31 }, (_, i) => at(i / 30, .8)), .02, 4, 60), { m, mat: WIRE, j1, j2, ph: 0 });
      M.add(tube([0, .25, .5, .75, 1].map(u => w.L(u)), v => .055 * (1.12 - v), 6, 20), { m, mat: SILVER, along: 1, j1, j2, ph: 0 }); for (let i = 1; i <= w.ribs; i++) { const u = (i - .5) / w.ribs; M.add(tube([.02, .4, .75, .98].map(v => { const p = at(u, v); p[1] += .02; return p; }), v => .022 * (1.15 - v * .7), 4, 8), { m, mat: i % 2 ? BRASS : WIRE, j1, j2, ph: 0 }); }
      const e = w.eye; M.add(tube(Array.from({ length: 13 }, (_, i) => [e[0] + .22 * cos(i * TAU / 12), e[1] + .07, e[2] + .22 * sin(i * TAU / 12)]), .035, 5, 24), { m, mat: WIRE, along: 1, j1, j2, ph: 0 });
    }
    // (a mirrored part needs its turn mirrored too, hence the * s above)
    // two lance horns beneath (its guns), and the sounding mast
    for (const s of [1, -1]) { M.add(tube([[s * .45, -.45, -.5], [s * .7, -.62, .2], [s * .72, -.62, 1.0], [s * .7, -.58, 1.9]], v => .09 * (1.15 - v * .85), 7, 18, [0, 1, 0]), { mat: IRON }); M.add(ringZ(.1, .03, 0, 14, 6), { m: T(s * .72, -.62, 1.0), mat: BRASS }); M.add(ball(.06, [s * .7, -.58, 1.94], 7, 5), { mat: WIRE, along: 1 }); }
    M.add(tube([[0, .6, -.9], [0, .95, -1.2], [0, 1.25, -1.8]], v => .035 * (1.2 - v * .6), 5, 9, [1, 0, 0]), { mat: IRON }); M.add(ball(.07, [0, 1.27, -1.84], 7, 5), { mat: WIRE, along: 1 });
    M.round(3, (m, i) => M.add(tube([[.3, 0, -2.4], [.42, 0, -3.4], [.3, 0, -4.8], [.12, 0, -6.2]], v => .03 * (1.15 - v), 4, 18, [0, 1, 0]), { m, mat: WIRE, j1: [J.STREAM, [.3, 0, -2.4], [1, 0, 0], .9], ph: i / 3 }), 'Z', .5); return M;
  }
};

// ---- veils ----
const dyn = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * k), k); a.setUsage(THREE.DynamicDrawUsage); return a; };
const DOME = /* glsl */`
vec3 n=normalize(vPos-vE.xyz);float R=vE.w,t=vF.x,nv=abs(dot(n,V)),rim=pow(1.-nv,2.6),fog=exp(-vDepth*uFogD*.55);float gap=sceneDist(suv)-vDepth;float cut=exp(-abs(gap)*1.5)*step(-.4,gap);float g=0.;vec3 col=vK.rgb;
if(vK.w<.5){ // a place marked for the toller: a line of fire comes down the sphere like a hand down a clock
 float y=n.y,line=1.-t*1.02*2.;float a=atan(n.z,n.x)/6.2832;float hand=smoothstep(.07,.0,abs(y-line));float beads=smoothstep(.20,.05,length(vec2(fract(a*24.+vF.z)-.5,(y-line)*4.)))*2.2;float swept=smoothstep(-.02,.02,y-line);
 float grid=smoothstep(.10,.0,abs(fract(y*5.)-.5))*.30+smoothstep(.12,.0,abs(fract(a*12.)-.5))*.22*(1.-abs(y));float eq=smoothstep(.03,.0,abs(y))*.7;g=rim*(1.1+1.4*t)+grid*(.25+.9*swept)+hand*1.1+beads+eq+swept*.10*t;g+=cut*(2.2+2.*sin(uTime*(10.+22.*t)));g*=.65+.35*sin(uTime*(8.+20.*t));col=mix(col,vec3(1.,.93,.8),sat(beads*.35+cut*.4));}
else if(vK.w<1.5){ // a ward: a shell of cells that thins as it is spent
 vec3 q=n*3.4+vF.z*9.;q.y-=uTime*.22;vec3 i=floor(q-.5),f=q-i;float a=9.,b=9.;for(int z=0;z<2;z++)for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec3 o=vec3(x,y,z)+.5;vec3 r=o+(h33(i+o)-.5)*.8-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}
 float e=smoothstep(.16,.0,sqrt(b)-sqrt(a));float hole=smoothstep(t-.25,t+.05,1.-vnoise(n*2.7+vF.z*5.));g=(rim*1.25+e*(.20+.5*rim)+.015)*(1.-.75*hole*(1.-t));g+=vF.w*(.5+1.6*e+rim*1.5);g+=.18*smoothstep(.06,0.,abs(fract(n.y*1.5+uTime*.35)-.5));col=mix(col,vec3(1.),e*.25+vF.w*.4);}
else{ // about to burst: fire crawling over the reach of the blast
 float f=vfbm(n*2.6+vec3(0.,-uTime*1.4,vF.z*9.));g=smoothstep(.62-.32*t,.8,f)*(.5+2.4*t)+rim*(.6+1.5*t)+.05+.22*t*t;g+=cut*(1.6+3.*t);g*=.7+.3*sin(uTime*(12.+30.*t));col=mix(col,vec3(1.,.85,.55),smoothstep(.6,.8,f)*.5);}
c=vec4(col*g*vF.y*fog*smoothstep(.3,1.6,vDepth),0.);`;
// The stalk's sight, marched through the air so that it looks like a beam in dust and stops where the rock is
const CONE = /* glsl */`
vec3 O=vE.xyz,D=vF.xyz,ro=uEye-O,rd=-V;float L=vE.w,tn=vF.w,c2=1./(1.+tn*tn);float a=dot(rd,D),b=dot(ro,D),A=a*a-c2,B=a*b-dot(rd,ro)*c2,C=b*b-dot(ro,ro)*c2,h=B*B-A*C;
float t1=min(vDepth,sceneDist(suv)),t0=0.;if(!(C>0.&&b>0.&&b<L)){t0=1e5;if(h>0.){h=sqrt(h);float r=(-B-h)/A,z=b+a*r;if(r>0.&&z>0.&&z<L)t0=min(t0,r);r=(-B+h)/A;z=b+a*r;if(r>0.&&z>0.&&z<L)t0=min(t0,r);}float r=(L-b)/a;if(r>0.){vec3 p=ro+rd*r;if(length(p-D*L)<L*tn)t0=min(t0,r);}}
if(t1<=t0)discard;float st=(t1-t0)/9.,j=ign(gl_FragCoord.xy+fract(uTime*3.)*61.),s=0.;
for(float i=0.;i<9.;i++){vec3 p=ro+rd*(t0+(i+j)*st);float z=dot(p,D),r=length(p-D*z)/max(z*tn,.01);if(r>1.)continue;vec3 w=p+O;if(sdf(w)<-.25)continue;float body=(1.-r*r);body=body*body*.55+smoothstep(.80,.93,r)*smoothstep(1.,.95,r)*.75;float dust=.35+1.1*smoothstep(.35,.75,vnoise(w*.33+vec3(0.,uTime*.12,uTime*.07)));float bars=.8+.2*sin(z*1.3-uTime*(4.+14.*vG));s+=body*dust*bars*smoothstep(L,L*.72,z)*(1.15/(1.+z*.055))*st;}
c=vec4(vK.rgb*(1.-exp(-s*.34))*vK.w*1.25*exp(-t0*uFogD*.5),0.);`;
export class Veils {
  constructor(G) {
    const g = G.gfx, inst = (geo, n, mat, order) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.count = 0; m.visible = false; m.renderOrder = order; g.fScene.add(m); return m; };
    this.N = 28; const ico = new THREE.IcosahedronGeometry(1.004, 5); this.dE = dyn(this.N, 4); this.dK = dyn(this.N, 4); this.dF = dyn(this.N, 4); ico.setAttribute('iE', this.dE); ico.setAttribute('iK', this.dK); ico.setAttribute('iF', this.dF);
    this.domes = inst(ico, this.N, g.fxMaterial({ name: 'veil', side: THREE.DoubleSide, uniformsGLSL: 'uniform float uFogD;', attributes: 'in vec4 iE,iK,iF;', varyings: 'vec4 vE; vec4 vK; vec4 vF;', vertex: 'vE=iE;vK=iK;vF=iF;pos=iE.xyz+position*iE.w;nrm=position;M=mat4(1.);', fragment: DOME }), 2);
    this.C = 10; const cone = new THREE.CylinderGeometry(1.02, 0, 1, 24, 1); cone.translate(0, .5, 0); cone.rotateX(PI / 2); this.cE = dyn(this.C, 4); this.cK = dyn(this.C, 4); this.cF = dyn(this.C, 4); this.cG = dyn(this.C, 1); cone.setAttribute('iE', this.cE); cone.setAttribute('iK', this.cK); cone.setAttribute('iF', this.cF); cone.setAttribute('iG', this.cG);
    this.cones = inst(cone, this.C, g.fxMaterial({ name: 'gaze', side: THREE.BackSide, depthTest: false, uniformsGLSL: 'uniform float uFogD;', attributes: 'in vec4 iE,iK,iF; in float iG;', varyings: 'vec4 vE; vec4 vK; vec4 vF; float vG;', vertex: 'vE=iE;vK=iK;vF=iF;vG=iG;vec3 z=iF.xyz,x=normalize(cross(abs(z.y)<.9?vec3(0,1,0):vec3(1,0,0),z)),y=cross(z,x);float R=iE.w*iF.w*1.04;pos=iE.xyz+(x*position.x+y*position.y)*R+z*position.z*iE.w*1.02;M=mat4(1.);', fragment: CONE }), 1);
    this.nd = this.nc = 0;
  }
  // style 0 marked for the toller, 1 ward, 2 about to burst. t 0..1, k brightness, flash 0..1
  dome(p, r, col, style, t, k = 1, seed = 0, flash = 0) { if (this.nd >= this.N || k < .01) return; const i = this.nd++; this.dE.setXYZW(i, p.x, p.y, p.z, r); this.dK.setXYZW(i, col.r, col.g, col.b, style); this.dF.setXYZW(i, t, k, seed, flash); }
  cone(p, dir, len, tan, col, k, hot = 0) { if (this.nc >= this.C || k < .01) return; const i = this.nc++; this.cE.setXYZW(i, p.x, p.y, p.z, len); this.cK.setXYZW(i, col.r, col.g, col.b, k); this.cF.setXYZW(i, dir.x, dir.y, dir.z, tan); this.cG.setX(i, hot); }
  // Shows what was asked for since the last call, then starts afresh
  flush() { const f = (m, n, ...at) => { m.count = n; m.visible = n > 0; if (n) for (const a of at) a.needsUpdate = true; }; f(this.domes, this.nd, this.dE, this.dK, this.dF); f(this.cones, this.nc, this.cE, this.cK, this.cF, this.cG); this.nd = this.nc = 0; }
}
