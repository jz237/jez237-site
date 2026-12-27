// Aerial, tile for tile: two rails that cross in the air, six vacuum mouths along the zigzags, the chute, the paddle that throws the marble up to
// the black one, three beds of pegs, two leaps over the blue road, and four hammers before the flags.
import { classic } from './kit.mjs'; import { curbs } from './curbs.mjs';
/** Edges a marble is meant to fly over stay bare: the ends of the rails and where one lands behind them, the two leaps and the drop from the ledge. */
const skip = (x, z, dx, dz) => (x > 19 && x < 23 && z > 15 && z < 16) || (z > 19 && z < 23 && x > 13 && x < 14) || (dx < 0 && x > 74 && x < 75 && z > 69 && z < 70) || (dx > 0 && x > 18 && x < 19 && z > 15 && z < 16) || (dz > 0 && z > 18 && z < 19 && x > 13 && x < 14) || (dz !== 0 && x > 66 && x < 70 && z > 68 && z < 75) || (dx !== 0 && z > 82 && z < 88 && x > 75 && x < 83);
export default () => {
  const k = classic('aerial', { blurb: 'Rails in the sky, hungry vacuums, a paddle that throws you to the black marble, pegs, two leaps and four hammers.', time: 118, grace: 12, par: { gold: 70, silver: 82, bronze: 98 }, camera: { dist: 26, pitch: 41 } });
  // Each mouth sleeps in the wall until a marble comes into its stretch of the zigzag, and stays out while one is in this stretch or the next.
  const A = { x: 23, z: 28, w: 6, d: 4 }, B = { x: 29, z: 28, w: 9, d: 4 }, C = { x: 38, z: 28, w: 7, d: 19 }, D = { x: 18, z: 34, w: 5, d: 4 }, E = { x: 23, z: 34, w: 11, d: 4 }, F = { x: 34, z: 34, w: 5, d: 13 };
  k.machines('vacuum').forEach((m, i) => k.vacuum(m, { force: 4, reach: 2.2, gulp: 0.45, wake: [[A, B], [B, C], [C], [D, E], [E, F], [F]][i] }));
  const black = k.creatures('steelie')[0]; k.steelie(black, { area: { x: 51.6, z: 36, w: 13, d: 11 }, speed: 4.6, shove: 2.6, mercy: 2.4, patrol: [1, 2, 3, 4, 5, 0].map((i) => black.nodes[i]) }); // it keeps the original round
  const beds = [0, 1, 2].map((bed) => k.lines(bed)); for (const m of k.machines('hammer')) k.hammer(m); k.paddle({ to: [54.8, 11.5, 43.6], t: 1.9, hold: 0.75 });
  // Behind each rail, at the end of either zigzag, on the blue road below the paddle, between the pegs, where the roads part and meet, and before the hammers.
  k.haven({ x: 13, z: 15, w: 1, d: 1 }); // where the rails cross: on a rail one tile wide no other place would ever count as safe
  // A breath from either side toward the middle of the rails and of the strips one lands on behind them, three units lower and just as narrow; nothing blows in the middle itself.
  for (const [x, z, w, d, f] of [[8, 14, 15, 1.2, [0, 0, 12]], [8, 15.8, 15, 1.2, [0, 0, -12]], [12, 17, 1.2, 6, [12, 0, 0]], [13.8, 17, 1.2, 6, [-12, 0, 0]]]) k.b.wind({ box: { x, y: 12.6, z, w, h: 6, d }, force: f });
  k.checkpoint({ x: 13, z: 23, w: 7, d: 3 }, [15, 24.5]); k.checkpoint({ x: 23, z: 13, w: 3, d: 5 }, [24.5, 15.5]); k.checkpoint({ x: 35, z: 44, w: 3, d: 5 }, [36.8, 46.4]); k.checkpoint({ x: 42, z: 44, w: 3, d: 3 }, [43.6, 45.6]);
  k.checkpoint({ x: 39, z: 58, w: 3, d: 5 }, [40.5, 60.4]); k.checkpoint({ x: 55, z: 63, w: 2, d: 4 }); k.checkpoint({ x: 60, z: 61, w: 5, d: 3 }, [62.5, 62.4]); k.checkpoint({ x: 74, z: 65, w: 4, d: 2 }); k.checkpoint({ x: 67, z: 76, w: 3, d: 6 }, [68.5, 78]);
  k.checkpoint({ x: 81, z: 84, w: 3, d: 2 }); k.checkpoint({ x: 78, z: 96, w: 4, d: 2 }); k.checkpoint({ x: 91, z: 94, w: 2, d: 4 }); k.checkpoint({ x: 93, z: 102, w: 4, d: 2 });
  k.crystals([56.5, 45.4], [54, 49.9], [29.4, 15.5]); // on the black marble's floor, on the ledge behind the kerb, at the very end of the finger beyond the rail
  // A half tile high kerb crosses the way from the right lane to the ledges. The original's marble hopped over it; ours needs a metal wedge at its foot, on either side.
  k.b.ramp({ x: 44, z: 45, w: 1, d: 2, y0: 11.01, y1: 11.49, ease: false, mat: 'rail' }); k.b.ramp({ x: 48, z: 45, w: 1, d: 2, y0: 11.49, y1: 11.01, ease: false, mat: 'rail' });
  // Beads along the rails and the narrow lanes; none where a marble is meant to drop, slide or fly on.
  curbs(k, { skip }); for (const [a, c] of [[33.1, 38.9], [42.1, 47.9]]) k.b.rail({ pts: [a, c].map((x) => k.hang(x, 53.93, 0.075)), r: 0.085, raw: true }); // and along the foot of the slide
  // ---------- the autopilot's eyes ----------
  const pegs = k.machines('peg'), flat = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  /** Will bed i stay flat under a marble that rolls from here along P at speed v? */
  const calm = (i, P, v) => (sim, m) => { const S = beds[i].strokes, L = [[m.p[0], m.p[2]], ...P]; let s = 0, j = 0; for (let t = 0; j < L.length - 1; t += 0.06) { const l = flat(L[j], L[j + 1]), u = Math.min(1, s / l), x = L[j][0] + (L[j + 1][0] - L[j][0]) * u, z = L[j][1] + (L[j + 1][1] - L[j][1]) * u, T = (((sim.t + t) % 24) + 24) % 24; for (const [a, list] of S) if (T > a - 0.12 && T < a + 0.8) for (const q of list) { const p = pegs[i * 12 + q].pos; if (flat([p[0], p[2]], [x, z]) < 1.02) return false; } s += Math.min(v, 1 + t * 15) * 0.06; if (s >= l) { s -= l; j++; } } return true; };
  /** Is the black one on the far side of its round, so that it will not be waiting where the paddle throws the marble? */
  const away = (sim) => { const s = sim.actors.find((a) => a.def.kind === 'steelie').p; return flat([s[0], s[2]], [54.8, 43.6]) > 3.4; };
  /** The hammers strike at 1 and 2.5 s of their round of 4.6 s, every other one: go when the first pair has just risen. */
  const swing = (sim) => { const x = (((sim.t - 2.5) % 4.6) + 4.6) % 4.6; return x > 1.2 && x < 1.9; };
  k.way([3.4, 15.5, 5], [13.6, 15.5, 5], [18.6, 15.5, 7.5], [24.6, 15.5, 5, { r: 0.8, strict: true }], [24.6, 18, 5], [24.6, 27, 6], [25.6, 30.4, 6], [27.4, 31.1, 7], [38, 31.1, 7.5], [42.8, 31.4, 5.5], [43.9, 34, 6.5], [43.9, 43, 7.5], [43.4, 47.4, 6], [43.5, 50.6, 4], [42.6, 52.4, 4.5], [40.9, 54.6, 5.5], [40.6, 57.6, 6], [42.4, 60.6, 6], [46, 61.8, 7], [51.5, 62, 5, { gate: away }], [54, 62, 5, { name: 'paddle', or: 'low' }],
    [57, 43.4, 6], [60.2, 45, 6], [61.5, 46.2, 4, { gate: calm(0, [[61.5, 51.5]], 7) }], [61.5, 51.6, 7], [61.5, 54.2, 4, { gate: calm(1, [[61.5, 59.5]], 7) }], [61.5, 59.6, 7], [62.4, 62, 6], [66.4, 62.4, 6], [68.4, 63.6, 4, { gate: calm(2, [[68.5, 70.5]], 9.5) }],
    [68.5, 69.8, 10.4, { turbo: true }], [68.5, 75, 9, { name: 'leap', or: 'road' }], [68.5, 82, 7], [69, 84.4, 5.5], [72, 85, 8], [77.8, 85, 9.4], [82.5, 85, 8, { name: 'over', or: 'under' }], [87, 85, 7], [91, 85.2, 6], [92, 88, 7, { then: 'junction' }],
    [56, 67, 5, { name: 'low' }], [56, 70.6, 5], [58, 71.5, 6], [72, 71.5, 6, { then: 'corner' }], // who drops beside the paddle takes the blue road
    [68.5, 71.4, 4, { name: 'road', or: 'leap' }], [75.1, 71.5, 5.5, { name: 'corner', r: 0.7 }], [75, 65.9, 5.5, { r: 0.8 }], [79.6, 65.9, 5.5, { r: 0.8 }], [79.5, 70, 7], [79.5, 82, 8], [79.5, 86, 7, { name: 'under', or: 'over' }], [79.5, 95, 7], [80, 97.1, 5], [84.1, 97.1, 5, { r: 0.8 }], [84, 92.9, 5, { r: 0.8 }], [90.6, 93, 6],
    [92, 95, 6, { name: 'junction' }], [92, 100, 6.5], [92, 103.1, 5, { r: 0.8 }], [94, 103, 5], [96, 102.8, 3, { gate: swing }],
    [96, 91.9, 9, { r: 0.8 }], [104.6, 92, 7.5], [106, 93.2, 6], [106, 95.6, 7]);
  return { ...k.b.build(), go: [16.1, 17, 15.5] }; // the marble rolls down the first ramp by itself during the count: this is where it is at Go, and where every run begins
};
