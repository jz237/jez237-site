// The horizon, in one draw: three kettle drums where the sun goes down, a harp, a row of organ pipes, a house with one lit window. STAND-IN: plain shapes, standing still; package B2 owns this file.
// Bounds: 860 to 1150 m from the middle, up to 190 m high. The drums must stay exactly where land/string.js says (DRUMS), for the sun sets behind them
import { put, wood, Cut, stub, offer, EBONY, BOW, MAPLE, BARE, FLAME, NONE } from './string-kit.js'; import { DRUMS } from '../land/string.js';
const around = (deg, r) => [Math.cos(deg * Math.PI / 180) * r, Math.sin(deg * Math.PI / 180) * r];
export const horizon = stub('string-far horizon', [1, 6000], (K, o) => {
  const c = new Cut(), base = -60, plank = (a, b, r, k, n = 6, r2 = r) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); c.turn(a, b, [[0, 0], [r, .01], [r2, l], [0, l + .01]], n, k); };
  for (const [x, z, r, h] of DRUMS) c.turn([x, base, z], [x, base + 1, z], [[r * .35, 0], [r * .72, h * .16], [r * .93, h * .42], [r * .985, h * .7], [r * .985, h * .93 - base * .0], [r * 1.02, h * .95 - 0], [r * 1.02, h - 0], [r * .96, h + 2], [0, h + 2.5]].map(([q, y]) => [q, y * (h - base) / h]), 48, [FLAME, 0, .4, NONE]);
  { const [x, z] = around(-28, 960), u = [.47, .88], P = (a, y) => [x - u[1] * a, base + y, z + u[0] * a]; plank(P(-46, 0), P(-46, 188), 6, [MAPLE, 0, .5, NONE], 8, 4.5); const S = [[-46, 186], [-28, 190], [-10, 172], [8, 160], [28, 168], [46, 160]]; for (let i = 1; i < S.length; i++) plank(P(...S[i - 1]), P(...S[i]), 5, [MAPLE, 0, .4, NONE]); plank(P(46, 162), P(-40, 8), 9, [MAPLE, 0, .6, NONE], 8, 13); for (let i = 1; i < 14; i++) { const t = i / 14, a = -44 + 84 * t; plank(P(a, 12 + 140 * t), P(a, 168 + 8 * Math.sin(t * 6)), .55, BARE, 3); } }
  { const [x, z] = around(38, 1000), H = [120, 138, 158, 180, 160, 140, 118, 96, 76]; H.forEach((h, i) => { const a = (i - 4) * 19; plank([x - a * .6, base, z + a * .8], [x - a * .6, base + h, z + a * .8], 7.6, [EBONY, .8, 0, NONE], 12); }); }
  { const [x, z] = around(82, 1040); c.turn([x, base, z], [x, base + 1, z], [[44, 0], [44, 70], [0, 112]], 4, [BOW, 0, .6, NONE]); }
  const m = put(K, c.build(), wood(K), { keep: true }); m.frustumCulled = false; const off = offer(K, o.use, {}); return { dispose: off };
});
