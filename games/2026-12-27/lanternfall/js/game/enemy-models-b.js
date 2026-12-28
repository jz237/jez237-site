// Five more bodies for the Choir: a hanging gong that opens like an armillary, a robed singer of glass, a walking shrine, a jewelled tick, a burr of bone and iron.
// Same rules as enemy-models.js: one merged mesh a kind, two joints a vertex, forward is +Z.
const { sin, cos, abs, pow, PI, sqrt, hypot } = Math;

// A block with flat faces that narrows (or widens) from y0 to y1. Each face has its own 0..1 uv, scaled by `tile`
function block(THREE, w0, d0, w1, d1, y0, y1, c = [0, 0, 0], tile = 1) {
  const o = { p: [], n: [], uv: [], idx: [] }, A = new THREE.Vector3(), B = new THREE.Vector3(), P = (sx, sy, sz) => { const w = (sy ? w1 : w0) / 2, d = (sy ? d1 : d0) / 2; return [c[0] + sx * w, c[1] + (sy ? y1 : y0), c[2] + sz * d]; };
  const face = (a, b, d, e, out) => { A.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); B.set(e[0] - a[0], e[1] - a[1], e[2] - a[2]); A.cross(B).normalize(); const f = A.x * out[0] + A.y * out[1] + A.z * out[2] < 0; if (f) A.negate(); const k = o.p.length / 3; for (const q of [a, b, d, e]) { o.p.push(...q); o.n.push(A.x, A.y, A.z); } o.uv.push(0, 0, tile, 0, tile, tile, 0, tile); f ? o.idx.push(k, k + 2, k + 1, k, k + 3, k + 2) : o.idx.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  face(P(-1, 0, 1), P(1, 0, 1), P(1, 1, 1), P(-1, 1, 1), [0, 0, 1]); face(P(1, 0, -1), P(-1, 0, -1), P(-1, 1, -1), P(1, 1, -1), [0, 0, -1]); face(P(1, 0, 1), P(1, 0, -1), P(1, 1, -1), P(1, 1, 1), [1, 0, 0]); face(P(-1, 0, -1), P(-1, 0, 1), P(-1, 1, 1), P(-1, 1, -1), [-1, 0, 0]); face(P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), P(-1, 1, -1), [0, 1, 0]); face(P(-1, 0, -1), P(1, 0, -1), P(1, 0, 1), P(-1, 0, 1), [0, -1, 0]);
  return o;
}
// Squeezes a part's uv into a window, to choose how many holes or lines fall on it
const uvs = (g, u0, u1, v0, v1) => { for (let i = 0; i < g.uv.length; i += 2) { g.uv[i] = u0 + (u1 - u0) * g.uv[i]; g.uv[i + 1] = v0 + (v1 - v0) * g.uv[i + 1]; } return g; };

// A joint is given in the space of the part it moves. This takes one written in the body's own space (or in `base`) and rewrites it for a part placed by m
const pin = (m, j, base) => { const i = m.clone().invert(); if (base) i.multiply(base); const e = i.elements, [x, y, z] = j[1], [a, b, c] = j[2], n = [e[0] * a + e[4] * b + e[8] * c, e[1] * a + e[5] * b + e[9] * c, e[2] * a + e[6] * b + e[10] * c], l = hypot(...n) || 1; return [j[0], [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]], n.map(v => v / l), j[3]]; };

export const make = {
  // A bronze disc of four rings, hung in a crescent, with two beaters held before its face. Rung, the rings turn out of plane and the heart shows
  gong({ Model, lathe, ball, ringZ, tube, T, RX, RY, RZ, S, X, J, BRASS, CHINA, IRON, WIRE, EMBER, PIERCED, GLASS, TAU }) {
    const M = new Model(), top = [0, 3.35, 0], sw = [J.SWING, top, [1, 0, 0], 1], dish = r => .62 - .082 * r * r, still = [J.NONE, [0, 0, 0], [0, 0, 1], 0], turn = [[J.OPEN, [0, 0, .2], [1, 0, 0], 1.42], [J.OPEN, [0, 0, .2], [0, 1, 0], -1.18], [J.OPEN, [0, 0, .2], [1, .25, 0], .92], still];
    const plate = (a, b, k, mat, uv) => { const n = 7, g = lathe(Array.from({ length: n }, (_, i) => { const r = b + (a - b) * i / (n - 1); return [r, dish(r) + .035 * sin(i * 2.1 + k)]; }), 56, 8); if (uv) uvs(g, ...uv); M.add(g, { mat, j1: turn[k], j2: sw, along: 'v' }); for (const r of a > .1 ? [a, b] : [b]) M.add(ringZ(r, r > 2.6 ? .13 : .045, dish(r), 56, 6, { tall: r > 2.6 ? 1.5 : 1.7 }), { mat: BRASS, j1: turn[k], j2: sw }); };
    plate(0, .66, 0, BRASS); plate(.74, 1.34, 1, BRASS); plate(1.42, 2.0, 2, PIERCED, [0, 2, 1 / 8, 3 / 8]); plate(2.08, 2.82, 3, BRASS);
    // light strung in the grooves between the rings, and the studs of the outer one
    [[.70, 0], [1.38, 1], [2.04, 2]].forEach(([r, k], i) => M.add(ringZ(r, .034, dish(r) - .02, 56, 5), { mat: WIRE, along: 'u', j1: turn[k], j2: sw, ph: i / 3 }));
    M.round(18, m => M.add(ball([.13, .13, .10], [0, 2.45, dish(2.45) + .02], 8, 5), { m, mat: CHINA, j2: pin(m, sw) })); M.round(9, q => { const m = X(q, T(0, 1.04, dish(1.04))); M.add(lathe([[.085, 0], [.13, .04], [.05, .14], [0, .2]], 8, 6), { m, mat: CHINA, j1: pin(m, turn[1]), j2: pin(m, sw) }); }, 'Z', .2); M.add(lathe([[.4, .6], [.42, .68], [.24, .80], [.08, .86], [0, .87]], 20, 9), { mat: CHINA, j1: turn[0], j2: sw });
    // the heart, bare behind: coil, cage and hub
    M.add(ball([.60, .60, .56], [0, 0, .05], 16, 11), { mat: EMBER, j2: sw }); M.add(ball([.80, .80, .74], [0, 0, .02], 18, 11), { clear: 1, mat: GLASS, j2: sw }); for (let i = 0; i < 4; i++) M.add(ringZ(1.25 - i * .24, .034, -.45 - i * .28, 30, 5), { mat: WIRE, along: 'u', j2: sw, ph: i / 4 });
    M.round(7, m => M.add(tube([[0, 2.8, .0], [0, 2.3, -.75], [0, 1.2, -1.35], [0, .22, -1.62]], v => .085 * (1.2 - v * .6), 5, 14, [1, 0, 0]), { m, mat: BRASS, j2: pin(m, sw) })); M.add(lathe([[0, -2.5], [.05, -2.35], [.15, -2.0], [.09, -1.85], [.30, -1.68], [.26, -1.5], [0, -1.4]], 14, 12), { mat: BRASS, j2: sw });
    // tassels of light from the lower rim
    for (let i = 0; i < 7; i++) { const a = -PI / 2 + (i - 3) * .27, x = cos(a) * 2.86, y = sin(a) * 2.86, l = 1.7 + (i % 2) * .8; M.add(tube([[x, y, 0], [x, y - l * .35, 0], [x, y - l * .7, 0], [x * 1.02, y - l, 0]], v => .03 * (1.3 - v), 4, 14, [0, 0, 1]), { mat: WIRE, j1: [J.STREAM, [x, y, 0], [1, 0, 0], 1], j2: sw, ph: i / 7 }); M.add(lathe([[0, -.18], [.10, -.1], [.12, .02], [.05, .14], [0, .2]], 8, 6), { m: T(x, y - .05, 0), mat: BRASS, j2: pin(T(x, y - .05, 0), sw) }); }
    // the crescent it hangs in: a waning moon of black iron edged with brass
    const arc = Array.from({ length: 9 }, (_, i) => { const a = -.42 + i / 8 * (PI + .84); return [cos(a) * 3.62, sin(a) * 3.62 + .1, 0]; }), fat = v => .05 + .34 * pow(sin(PI * v), 1.6); M.add(tube(arc, fat, 7, 44, [0, 0, 1], .62), { mat: IRON }); M.add(tube(arc.map(p => [p[0] * 1.06, p[1] * 1.06 + .02, 0]), v => .03 + .05 * sin(PI * v), 5, 40, [0, 0, 1]), { mat: BRASS });
    for (const s of [1, -1]) M.add(ball(.13, [arc[0][0] * s, arc[0][1], 0], 8, 6), { mat: WIRE, along: 1 }); M.add(lathe([[.16, 0], [.34, .1], [.2, .34], [.3, .5], [.1, .75], [.05, 1.3], [0, 2.0]], 14, 16), { m: X(T(0, 3.85, 0), RX(-PI / 2)), mat: BRASS }); for (const s of [1, -1]) for (let k = 1; k < 4; k++) { const a = PI / 2 - s * k * .36, L = [0, .95, .7, .5][k]; M.add(lathe([[.10, -.05], [.13, .1], [.05, L * .5], [0, L]], 6, 6), { m: X(T(cos(a) * 3.9, sin(a) * 3.9 + .1, 0), RZ(a), RY(PI / 2)), mat: k % 2 ? CHINA : BRASS }); }
    for (const s of [1, -1]) for (let i = 0; i < 5; i++) { const m = X(T(s * (.62 + i * .05), 3.4 - i * .185, 0), RZ(s * .15), RY(i % 2 ? PI / 2 : 0), S(1, 1.6, 1)); M.add(ringZ(.105, .026, 0, 10, 4), { m, mat: i % 2 ? BRASS : WIRE, along: .5, j2: pin(m, sw) }); }
    // the beaters. They draw wide while it gathers itself, then clap together on the boss
    for (const s of [1, -1]) {
      const m = S(s, 1, 1), hinge = [3.35, -.55, .05], j = [J.CHARGE, hinge, [0, 1, 0], 1.55 * s]; M.add(ball(.24, hinge, 10, 7), { m, mat: BRASS });
      M.add(tube([hinge, [3.45, -.75, 1.0], [2.5, -.62, 1.95], [1.35, -.2, 1.75], [.72, 0, 1.45]], v => .115 * (1.15 - v * .45), 6, 20, [0, 1, 0]), { m, mat: BRASS, j1: j }); M.add(tube([[3.42, -.66, 1.02], [2.5, -.50, 1.99], [1.35, -.08, 1.78]], .028, 4, 12, [0, 1, 0]), { m, mat: WIRE, j1: j, ph: .4 });
      const head = X(m, T(.62, .02, 1.36), RZ(PI / 2), RX(-.5)), hj = pin(head, j, m); M.add(lathe([[0, -.42], [.26, -.40], [.38, -.22], [.40, 0], [.38, .22], [.26, .40], [0, .42]], 14, 9), { m: head, mat: CHINA, j1: hj }); M.add(ringZ(.40, .04, 0, 20, 5), { m: head, mat: BRASS, j1: hj });
    }
    return M;
  },
  // A singer with no feet: robes of blown glass over a petticoat of china petals, a nimbus, two long sleeves. Up is +Y
  chorister({ Model, surf, crv, lathe, ball, ringZ, tube, T, RX, RY, RZ, S, X, J, BRASS, CHINA, WIRE, EMBER, PETAL, GLASS, FILM, sat, TAU }) {
    const M = new Model(), down = RX(PI / 2), up = RX(-PI / 2), sway = [J.STREAM, [0, .9, 0], [1, 0, 0], .95];
    // robes: v runs from the throat to the hem, so the hem trails and the throat keeps still
    const cloth = (prof, folds, deep) => lathe(prof, 48, 18, { mod: (a, v) => 1 + deep * v * (cos(a * folds + sin(v * 5) * .8) + .35 * cos(a * folds * 2 + 1)) });
    M.add(cloth([[.30, -1.28], [.52, -1.05], [.66, -.55], [.62, .1], [.80, .9], [1.10, 1.9], [1.52, 3.0], [1.72, 3.5]], 7, .11), { m: down, clear: 1, mat: GLASS, j1: sway, ph: .2 });
    M.round(7, (m, i) => {
      const long = i % 2 ? 3.5 : 2.95, c = crv([[.30, .62], [.42, -.2], [.62, -1.2], [1.02, -2.2], [1.42, .6 - long]]);
      M.add(surf(6, 16, (u, v) => { const s = u * 2 - 1, [r, y] = c(v), w = (.22 + .62 * v) * pow(sin(PI * (.10 + .84 * sat(v))), .55), x = s * w; return [x, y - s * s * .12 * v, r - x * x * .32 + .07 * cos(s * 7) * v]; }), { m, mat: PETAL, along: 'v', j1: [J.STREAM, [0, .6, 0], [1, 0, 0], .8], ph: .2 + i * .013 });
    }, 'Y');
    M.round(9, (m, i) => { const l = 1.5 + (i % 3) * .7; M.add(tube([[1.0, -1.9, 0], [1.15, -2.7, 0], [1.1, -2.9 - l * .5, 0], [1.05, -2.9 - l, 0]], v => .024 * (1.3 - v), 4, 14, [0, 0, 1]), { m, mat: WIRE, j1: [J.STREAM, [1, -1.9, 0], [1, 0, 0], 1.5], ph: .2 + i / 60 }); }, 'Y', .3);
    // breast, collar and the string of notes she wears
    M.add(lathe([[.60, .1], [.70, .5], [.66, .85], [.40, 1.12], [.22, 1.3], [.18, 1.55]], 26, 14, { mod: a => 1 + .12 * abs(cos(a)) }), { m: up, mat: CHINA }); M.add(ringZ(.48, .06, 1.08, 30, 6), { m: up, mat: BRASS }); M.add(ringZ(.66, .035, .62, 30, 5), { m: up, mat: BRASS }); M.round(7, (m, i) => M.add(ball(.07, [0, .86 - .16 * cos((i - 3) * .45), .70], 7, 5), { m: X(RY((i - 3) * .3)), mat: WIRE, along: 1, ph: i / 7 }), 'Y'); M.add(ball([.26, .34, .2], [0, .45, .42], 10, 8), { mat: EMBER });
    // the head: a lit face in a cowl, open at the front, with a singing mouth
    M.add(surf(22, 14, (u, v) => { const a = .62 + u * (TAU - 1.24) + PI / 2 - 0, b = v * PI * .96 + .04, r = .56 * (1 + .34 * pow(1 - v, 5)); return [cos(a) * sin(b) * r, 2.0 + cos(b) * r * 1.18, sin(a) * sin(b) * r - .05]; }), { mat: CHINA }); M.add(ball([.36, .46, .33], [0, 1.95, .06], 14, 10), { mat: EMBER }); M.add(lathe([[.08, 0], [.17, .06], [.15, .12]], 14, 5), { m: T(0, 1.78, .36), mat: BRASS, j1: [J.SLIDE, [0, 0, 0], [0, 0, 1], .1] });
    M.add(tube([[-.42, 2.22, .30], [-.47, 1.9, .27], [-.3, 1.5, .28], [0, 1.4, .33], [.3, 1.5, .28], [.47, 1.9, .27], [.42, 2.22, .30], [0, 2.56, .22], [-.42, 2.22, .30]], .042, 5, 36, [0, 0, 1]), { mat: BRASS }); M.add(lathe([[.10, 0], [.13, .1], [.05, .3], [.09, .42], [.02, .9], [0, 1.1]], 9, 12), { m: X(T(0, 2.62, -.08), up), mat: BRASS });
    // the nimbus: a wheel of brass and light turning behind her
    const spin = [J.SPIN, [0, 2.05, -.42], [0, 0, 1], .5], hub = T(0, 2.05, -.42); M.add(ringZ(1.18, .05, 0, 52, 6), { m: hub, mat: BRASS, j1: pin(hub, spin) }); M.add(ringZ(1.02, .026, 0, 48, 5), { m: hub, mat: WIRE, along: 'u', j1: pin(hub, spin) }); M.round(12, (m, i) => { const L = i % 3 ? .42 : .95, q = X(hub, m, T(0, 1.22, 0), up), b = X(hub, m); M.add(lathe([[.05, 0], [.085, .1], [.035, L * .5], [0, L]], 5, 6, { flat: 1 }), { m: q, mat: i % 3 ? BRASS : CHINA, j1: pin(q, spin) }); if (!(i % 3)) M.add(ball(.055, [0, 1.24 + L, 0], 6, 5), { m: b, mat: WIRE, along: 1, j1: pin(b, spin) }); });
    // sleeves: they lift as she sings. A film of glass hangs from each arm
    for (const s of [1, -1]) {
      const m = S(s, 1, 1), hinge = [.46, .98, 0], j = [J.OPEN, hinge, [0, 0, 1], 1.15 * s], arm = crv([[.46, .98, 0], [1.05, .72, .18], [1.62, .22, .5], [2.02, -.12, .95]]);
      M.add(surf(10, 14, (u, v) => { const p = arm(v), a = u * TAU, r = .13 + .30 * v * v; return [p[0] + sin(a) * r * .5, p[1] + cos(a) * r, p[2] + sin(a) * r]; }), { m, mat: CHINA, j1: j }); M.add(tube([[1.98, -.1, .9], [2.24, -.2, 1.15], [2.36, -.42, 1.3]], v => .05 * (1.3 - v), 5, 8), { m, mat: BRASS, j1: j }); M.add(ball(.085, [2.37, -.46, 1.32], 7, 5), { m, mat: WIRE, along: 1, j1: j });
      M.add(surf(8, 14, (u, v) => { const p = arm(.18 + v * .8), L = .5 + 1.7 * v * (1 - .25 * v); return [p[0] - u * .3, p[1] - .12 - u * L, p[2] - u * .15 + .08 * sin(v * 14) * u]; }), { m, clear: 1, mat: FILM, j1: j, j2: [J.SWAY, hinge, [1, 0, 0], .12], ph: .25 });
    }
    return M;
  },
  // A cabinet for small lights: two pierced doors, a curling roof, four pinnacles, a lamp for a keel. Up is +Y
  reliquary({ THREE, Model, surf, lathe, ball, ringZ, tube, T, RX, RY, RZ, S, X, J, BRASS, CHINA, IRON, WIRE, EMBER, PIERCED, INNER, GLASS }) {
    const M = new Model(), up = RX(-PI / 2), B = (...a) => block(THREE, ...a), lift = [J.SLIDE, [0, 0, 0], [0, 1, 0], .42], W = 3.3, D = 2.5, y0 = -1.55, y1 = 1.35, bar = (a, b, r, o) => M.add(tube([a, a.map((v, i) => (v + b[i]) / 2), b], r, 5, 3, abs(b[1] - a[1]) > .5 ? [0, 0, 1] : [0, 1, 0]), o);
    // steps, floor, walls; the walls are painted outside and glow within
    M.add(B(4.1, 3.3, 3.8, 3.0, -2.0, -1.72), { mat: IRON }); M.add(B(3.7, 2.9, 3.5, 2.7, -1.72, y0), { mat: BRASS, along: .3 }); M.add(B(3.0, 2.3, 3.6, 2.8, -2.32, -2.0), { mat: BRASS, along: .6 });
    for (const s of [1, -1]) { M.add(B(.14, D - .1, .14, D - .1, y0, y1, [s * W / 2, 0, 0]), { mat: CHINA }); M.add(uvs(surf(3, 6, (u, v) => [s * (W / 2 - .09), y0 + v * (y1 - y0), (u - .5) * -s * (D - .14)]), 0, 1, 0, 1), { mat: INNER, along: .72 }); // a rose window in each side
      const m = X(T(s * (W / 2 + .10), .05, 0), RY(s * PI / 2)); M.add(ringZ(.78, .06, 0, 36, 6), { m, mat: BRASS }); M.add(ringZ(.62, .03, .01, 32, 5), { m, mat: WIRE, along: 'u' }); M.round(8, q => M.add(lathe([[.0, .1], [.09, .3], [0, .6]], 4, 5, { flat: 1 }), { m: X(m, q, up), mat: BRASS })); M.add(ball([.2, .2, .1], [0, 0, 0], 10, 6), { m, mat: EMBER }); }
    M.add(B(W - .1, .14, W - .1, .14, y0, y1, [0, 0, -D / 2]), { mat: CHINA }); M.add(surf(6, 6, (u, v) => [(.5 - u) * -(W - .2), y0 + v * (y1 - y0), -D / 2 + .09]), { mat: INNER, along: .66 }); M.add(ringZ(.95, .07, -D / 2 - .1, 36, 6), { mat: BRASS }); M.round(12, q => M.add(tube([[0, .2, -D / 2 - .12], [.16, .55, -D / 2 - .14], [0, .92, -D / 2 - .12]], .03, 4, 8, [0, 0, 1]), { m: q, mat: BRASS }));
    M.add(B(W + .3, D + .3, W + .1, D + .1, y1 - .02, y1 + .16), { mat: BRASS, along: .8 });
    // within: the heart in its glass egg, two shelves, and a wall of sleeping sparks
    M.add(lathe([[0, -.95], [.30, -.8], [.52, -.3], [.50, .2], [.26, .7], [0, .95]], 16, 13), { m: X(T(0, -.12, -.15), up), mat: EMBER }); M.add(lathe([[0, -1.18], [.42, -1.0], [.74, -.35], [.70, .3], [.34, .95], [0, 1.2]], 22, 13), { m: X(T(0, -.12, -.15), up), clear: 1, mat: GLASS }); for (const y of [-.62, .42]) M.add(B(W - .3, .55, W - .3, .55, y, y + .06, [0, 0, -D / 2 + .36]), { mat: BRASS, along: .5 });
    for (let k = 0; k < 14; k++) { const r = k % 7, x = (r - 3) * .42; if (abs(x) < .5 && k % 2) continue; M.add(lathe([[0, -.16], [.09, -.08], [.10, .06], [.03, .2], [0, .26]], 7, 6), { m: X(T(x, k < 7 ? -.36 : .68, -D / 2 + .42), up), mat: WIRE, along: 1, ph: k / 14 }); }
    // the doors: pierced brass, each hung on its outer post
    for (const s of [1, -1]) {
      const z = D / 2 + .02, hx = W / 2 - .08, w = hx - .03, h = [J.OPEN, [s * hx, 0, z], [0, 1, 0], 2.05 * s], o = { mat: BRASS, j1: h }; const leaf = surf(8, 10, (u, v) => { const x = u * w; return [s > 0 ? .03 + x : -.03 - w + x, y0 + .06 + v * (y1 - y0 - .10), z + .10 * sin(PI * u)]; }); M.add(uvs(leaf, 0, .27, 1 / 8, 7 / 8), { mat: PIERCED, j1: h });
      const x0 = s * .05, x1 = s * hx, a = y0 + .05, b = y1 - .05; bar([x0, a, z], [x0, b, z], .055, o); bar([x1, a, z], [x1, b, z], .07, o); bar([x0, a, z], [x1, a, z], .055, o); bar([x0, b, z], [x1, b, z], .055, o); for (const y of [-.72, .58]) bar([x0, y, z + .06], [x1, y, z + .02], .045, { mat: IRON, j1: h }); M.add(ringZ(.17, .035, z + .14, 18, 5), { m: T(s * .32, -.1, 0), mat: BRASS, j1: pin(T(s * .32, -.1, 0), h) }); M.add(ball(.075, [s * .32, .09, z + .13], 7, 5), { mat: WIRE, along: 1, j1: h }); M.add(tube([[x0, a, z - .03], [x0, 0, z - .03], [x0, b, z - .03]], .025, 4, 6, [0, 0, 1]), { mat: WIRE, j1: h, ph: .1 });
    }
    // four twisted posts, each with a pinnacle
    for (const sx of [1, -1]) for (const sz of [1, -1]) { const at = X(T(sx * (W / 2 + .12), 0, sz * (D / 2 + .12)), up); M.add(lathe([[.17, y0], [.20, y0 + .15], [.11, y0 + .3], [.13, -.2], [.11, y1 - .3], [.20, y1 - .12], [.17, y1 + .1]], 10, 26, { mod: (a, v) => 1 + .16 * cos(a * 3 + v * 26) }), { m: at, mat: BRASS }); M.add(lathe([[.20, y1 + .1], [.27, y1 + .25], [.12, y1 + .5], [.17, y1 + .68], [.06, y1 + 1.15], [0, y1 + 1.75]], 8, 16), { m: at, mat: sz > 0 ? CHINA : BRASS });
      const l = 2.2; M.add(tube([[sx * 1.7, -2.15, sz * 1.3], [sx * 1.75, -2.8, sz * 1.35], [sx * 1.7, -3.4, sz * 1.3], [sx * 1.6, -2.15 - l, sz * 1.25]], v => .03 * (1.3 - v), 4, 14, [1, 0, 0]), { mat: WIRE, j1: [J.STREAM, [sx * 1.7, -2.15, sz * 1.3], [1, 0, 0], 1.1], ph: (sx + sz * 2 + 3) / 8 }); }
    // the roof, four-sided and swept up at the corners. It rises when the doors part
    const roof = [[2.75, 0], [2.1, .22], [1.35, .75], [.82, 1.45], [.45, 2.0], [.30, 2.35]], edge = (u, v) => { const n = roof.length - 1, t = v * n, i = Math.min(n - 1, Math.floor(t)), f = t - i, r = roof[i][0] + (roof[i + 1][0] - roof[i][0]) * f, y = roof[i][1] + (roof[i + 1][1] - roof[i][1]) * f, a = u * 4, k = (Math.floor(a) % 4 + 4) % 4, q = a - Math.floor(a), C = [[1, 1], [-1, 1], [-1, -1], [1, -1]], A = C[k], E = C[(k + 1) % 4], x = A[0] + (E[0] - A[0]) * q, z = A[1] + (E[1] - A[1]) * q, c = pow(abs(q * 2 - 1), 3) * (1 - v); return [x * r * .78, y + c * .42, -z * r * .62]; };
    const R = T(0, y1 + .14, 0); M.add(surf(32, 12, edge), { m: R, mat: CHINA, along: 'v', j1: lift }); for (let k = 0; k < 4; k++) M.add(tube([0, .2, .4, .6, .8, 1].map(v => { const p = edge(k / 4, v); return [p[0], p[1] + .04, p[2]]; }), v => .075 * (1.1 - v * .5), 5, 18), { m: R, mat: BRASS, j1: lift }); for (let k = 0; k < 4; k++) { const p = edge(k / 4, 0); M.add(ball(.13, [p[0], p[1] + .08, p[2]], 8, 6), { m: R, mat: WIRE, along: 1, j1: lift }); M.add(tube([.02, .25, .5, .75, .98].map(q => edge((k + q) / 4, 0)), .05, 5, 16), { m: R, mat: BRASS, j1: lift }); }
    M.add(lathe([[.42, 2.3], [.5, 2.42], [.24, 2.6], [.34, 2.85], [.12, 3.1], [.05, 3.6], [0, 4.2]], 14, 18), { m: X(R, up), mat: BRASS, j1: pin(X(R, up), lift) }); M.add(ball(.2, [0, 2.86, 0], 10, 7), { m: R, mat: EMBER, j1: lift });
    // the keel lamp it floats on
    M.add(lathe([[0, -4.0], [.05, -3.6], [.15, -3.35], [.07, -3.2], [.34, -2.95], [.86, -2.6], [1.3, -2.32]], 6, 14, { flat: 1 }), { m: up, mat: BRASS }); M.add(ringZ(.42, .05, -2.98, 24, 5), { m: up, mat: WIRE, along: 'u' });
    return M;
  },
  // A jewel that bites. Wing cases of painted china over a glass belly that fills with stolen light
  tick({ Model, surf, lathe, ball, ringZ, tube, T, S, J, BRASS, CHINA, PETAL, IRON, WIRE, EMBER, GLASS, sat }) {
    const M = new Model();
    M.add(ball([.62, .44, .80], [0, .04, -.32], 18, 12), { clear: 1, mat: GLASS }); M.add(ball([.42, .28, .56], [0, .02, -.30], 12, 9), { mat: EMBER }); M.add(ball([.66, .16, .82], [0, -.16, -.28], 16, 7), { mat: IRON });
    for (const s of [1, -1]) { // wing cases: hinged at the shoulder, thrown open when it leaps
      const m = S(s, 1, 1), h = [J.OPEN, [.10, .34, .42], [-.62, .75, 0], -1.0 * s];
      M.add(surf(10, 12, (u, v) => { const a = u * PI * .56, z = .48 - v * 1.62, w = sin(PI * pow(sat(.10 + v * .86), .72)); return [.015 + sin(a) * .74 * w, -.04 + cos(a) * .62 * w + .06, z]; }), { m, mat: PETAL, j1: h }); M.add(tube([0, .25, .5, .75, 1].map(v => { const w = sin(PI * pow(sat(.10 + v * .86), .72)); return [.03, .03 + .62 * w, .48 - v * 1.62]; }), .032, 5, 14, [1, 0, 0]), { m, mat: BRASS, j1: h }); for (let k = 0; k < 3; k++) M.add(ball([.085, .05, .085], [.40 - k * .03, .47 - k * .05, .1 - k * .42], 7, 5), { m, mat: WIRE, along: 1, j1: h, ph: k / 3 });
      // the hooks it holds on with
      M.add(tube([[.16, -.02, .78], [.44, .02, 1.12], [.40, -.06, 1.56], [.10, -.16, 1.78]], v => .10 * (1.12 - v), 6, 14, [0, 1, 0]), { m, mat: BRASS, j1: [J.CHARGE, [.16, 0, .78], [0, 1, 0], .75 * s] });
      for (let k = 0; k < 3; k++) { const z = .42 - k * .46, f = [.55, .05, -.55][k], hip = [.42, -.08, z], knee = [1.02, .44, z + f * .55], foot = [1.52, -.52, z + f * 1.15], ph = ((k % 2) * .5 + (s > 0 ? 0 : .5)) % 1, g = [J.GAIT, hip, [0, 1, .5], .38 * s]; M.add(tube([hip, [.75, .32, z + f * .28], knee], v => .085 - .02 * v, 5, 8, [0, 0, 1]), { m, mat: BRASS, j1: g, ph }); M.add(tube([knee, [1.34, .08, z + f * .85], foot], v => .07 * (1.15 - v), 5, 9, [0, 0, 1]), { m, mat: IRON, j1: g, ph }); M.add(ball(.075, knee, 6, 5), { m, mat: CHINA, j1: g, ph }); M.add(ball(.045, foot, 5, 4), { m, mat: WIRE, along: 1, j1: g, ph }); }
      M.add(ball(.085, [.20, .16, .86], 7, 5), { m, mat: WIRE, along: 1 }); M.add(tube([[.10, .22, .80], [.26, .55, 1.1], [.34, .60, 1.55]], v => .02 * (1.3 - v), 4, 9), { m, mat: BRASS, j1: [J.SWAY, [.1, .22, .8], [1, 0, 0], .25] });
    }
    M.add(ball([.34, .28, .34], [0, .06, .66], 12, 8), { mat: IRON }); M.add(ringZ(.33, .04, .46, 20, 5), { mat: BRASS }); M.add(lathe([[.09, 0], [.05, .18], [0, .42]], 6, 6), { m: T(0, -.08, .92), mat: BRASS });
    return M;
  },
  // A seed case that rolls. Bone and iron spines all over; they stand up when it means it
  burr({ THREE, Model, lathe, ball, ringZ, X, RX, RY, J, BRASS, CHINA, IRON, WIRE, EMBER, GLASS }) {
    const M = new Model(), N = 44, Z = new THREE.Vector3(0, 0, 1), D = new THREE.Vector3(), Q = new THREE.Quaternion();
    M.add(ball(.62, [0, 0, 0], 16, 11), { mat: EMBER }); M.add(ball(.94, [0, 0, 0], 26, 16), { clear: 1, mat: GLASS }); [RX(0), RX(PI / 2), RY(PI / 2)].forEach((m, i) => { M.add(ringZ(.95, .055, 0, 44, 6, { tall: 1.7 }), { m, mat: BRASS }); M.add(ringZ(1.0, .02, 0, 44, 4), { m, mat: WIRE, along: 'u', ph: i / 3 }); });
    for (let i = 0; i < N; i++) {
      const y = 1 - (i + .5) / N * 2, r = sqrt(1 - y * y), a = i * 2.399963, big = i % 3 === 0; D.set(cos(a) * r, y, sin(a) * r); const m = new THREE.Matrix4().makeRotationFromQuaternion(Q.setFromUnitVectors(Z, D)), L = big ? 1.0 : .66, j = [J.PUSH, [0, 0, 0], [0, 0, 1], big ? .34 : .22];
      M.add(lathe([[.05, .84], [.15, .92], [.135, 1.02], [.085, 1.0 + L * .3], [.05, 1.0 + L * .62], [0, 1.0 + L]], big ? 6 : 5, 8, { flat: 1 }), { m, mat: big ? CHINA : IRON, j1: j }); if (big) { M.add(ringZ(.145, .035, 1.0, 10, 4), { m, mat: BRASS, j1: j }); M.add(ball(.042, [0, 0, 1.02 + L], 5, 4), { m, mat: WIRE, along: 1, j1: j, ph: i / N }); }
    }
    return M;
  }
};
