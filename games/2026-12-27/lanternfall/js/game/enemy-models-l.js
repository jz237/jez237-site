// Bodies of the Heliotrope and the Fermata, machines of the open ground. Same rules as enemy-models.js: one merged mesh a kind, two joints a vertex, forward is +Z.
// PLAIN STAND-INS of the right size, to be replaced by package B5. The middle (0, 0, 0) is the small soft heart that is hit, and the great shape stands round it.
const { sin, cos, PI } = Math;
export const make = {
  // Heart: the lamp under the mirror, 9 m over the ground. The mirror (7 m across) hangs before and above it and looks along +Z
  heliotrope(K) {
    const { Model, lathe, ball, ringZ, tube, T, RX, X, J, BRASS, IRON, SILVER, EMBER, PETAL, surf, TAU } = K, M = new Model(), up = RX(-PI / 2);
    M.add(ball(.8, [0, 0, 0], 14, 10), { mat: EMBER }); M.add(ringZ(1.0, .16, 0, 24, 6), { mat: IRON }); M.add(tube([[0, -.8, 0], [0, -4, -.2], [0, -6, 0]], .32, 8, 8, [1, 0, 0]), { mat: IRON });
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5; M.add(tube([[0, -5.6, 0], [cos(a) * 1.6, -6.4, sin(a) * 1.6], [cos(a) * 2.9, -9.3, sin(a) * 2.9]], .22, 6, 8, [0, 1, 0]), { mat: IRON }); }
    const at = T(0, 3.2, .4); M.add(lathe([[0, 0], [1.8, .12], [3.5, .6]], 36, 6), { m: at, mat: SILVER }); M.add(ringZ(3.5, .16, .6, 40, 6), { m: at, mat: BRASS });
    M.round(10, (m, i) => M.add(surf(2, 6, (u, v) => { const w = (u * 2 - 1) * .85 * sin(PI * (.12 + .8 * v)); return [w, 3.3 + 2.9 * v, .5 - .5 * v]; }), { m: X(at, m), mat: BRASS, j1: [J.OPEN, [0, 3.4, .5], [1, 0, 0], .9], ph: i / 10 }), 'Z'); return M;
  },
  // Heart: the bead. The arc over it is 23 m wide and stands across +Z
  fermata(K) {
    const { Model, ball, ringZ, tube, IRON, EMBER, BRASS } = K, M = new Model(); M.add(ball(1.3, [0, 0, 0], 18, 12), { mat: EMBER }); M.add(ringZ(1.45, .14, 0, 28, 6), { mat: BRASS });
    M.add(tube(Array.from({ length: 13 }, (_, i) => { const a = PI * i / 12; return [cos(a) * 11.5, sin(a) * 8.6 - 1.2, 0]; }), v => .30 + .85 * sin(PI * v), 9, 40, [0, 0, 1]), { mat: IRON }); return M;
  }
};
