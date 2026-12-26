// Silly, tile for tile: marbles roll uphill here. Up the crossed ramps, through the room of the nine tiny ones, up the red pipe, along either
// maze, across the field of the ten birds and through the last gutter to the flags at the top.
import { classic } from './kit.mjs'; import { curbs } from './curbs.mjs';
/** Not ways but things that stand about: the low walls among the tiny ones, and the pyramids. They get no beads. */
const BLOCKS = [[91, 91, 103, 103], [36, 54, 63, 57], [46, 46, 49, 49], [47, 34, 50, 37], [35, 25, 38, 28], [9, 26, 13, 29]];
/** Each lane has two birds, half a round apart: they grow out of the trench, sweep up the lane and vanish at the wall, as they always did. */
const LANES = [0.02, 0.16, 0.22, 0.34, 0.12], RISE = 0.8, SINK = 1.2, ROUND = [11, 11, 13, 12, 12], FAST = 5.4;
/** Is the way over P free of birds for a marble that sets off now? Tried briskly and at an easy pace. */
const free = (...P) => (s) => [6.4, 4.8].every((v) => { let t = 0; for (let i = 1; i < P.length; i++) { const [a, c] = [P[i - 1], P[i]], L = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.ceil(L); for (let j = 0; j < n; j++, t += L / n / v) for (const o of s.actors) { if (!o.cut) continue; const [r, f, d, e] = o.cut, x = (o.x + t) % (r + f + d + e), z = o.def.path[1][2] + 2.86 - (x - r) * FAST; if (x > r - 0.5 && x < r + f && Math.hypot(a[0] + ((c[0] - a[0]) * j) / n - o.def.pos[0], a[1] + ((c[1] - a[1]) * j) / n - z) < 1.5) return false; } } return true; });
export default () => {
  const k = classic('silly', { slope: -0.5, blurb: 'The hill is the wrong way up, and marbles roll up it by themselves. Nine tiny ones to squash, ten birds to dodge.', time: 109, grace: 15, par: { gold: 64, silver: 78, bronze: 96 }, camera: { dist: 26, pitch: 41 } }), b = k.b;
  curbs(k, { skip: (x, z) => BLOCKS.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1) }); b.rail({ pts: [[51.93, 23.575, 49], [51.93, 23.575, 54]], r: 0.085, raw: true }); k.pipes(); k.minis({ bonus: 3, points: 500 });
  for (const x of [84, 90]) b.award({ box: { x, y: 18.5, z: 83.5, w: 3, h: 3, d: 2.5 }, points: 2000, pass: true, group: 'red-transfer' });
  k.creatures('bird').forEach((c, i) => { const [x, y, z] = c.from, end = c.to[2] + 0.35, path = [[x, y - 2, z + 0.4], [x, y + 0.05, z - 1.6], [x, y + 0.05, end]], len = Math.hypot(2.05, 2) + z - 1.6 - end; for (const half of [0, 0.5]) b.actor({ kind: 'glider', look: 'bird', tint: 0xb06cf0, pos: path[0], path, speed: FAST, phase: LANES[i] + half, fatal: true, once: { rise: RISE, sink: SINK, rest: ROUND[i] - RISE - SINK - len / FAST } }); });
  k.checkpoint({ x: 114, z: 114, w: 2, d: 2 }, [115, 115]); k.checkpoint({ x: 108, z: 108, w: 2, d: 2 }, [109, 109]); k.checkpoint({ x: 104, z: 102, w: 2, d: 4 }, [105, 103]); k.checkpoint({ x: 77, z: 78, w: 3, d: 3 }, [78.4, 79.4]); k.checkpoint({ x: 90, z: 72, w: 3, d: 3 }, [91.4, 73.4]); k.checkpoint({ x: 67, z: 70, w: 3, d: 2 }, [68.5, 70.9]); k.checkpoint({ x: 52, z: 38, w: 2, d: 2 }, [53, 39]); k.checkpoint({ x: 26, z: 41, w: 5, d: 3 }, [28.4, 43]);
  k.crystals([99.5, 95.5], [40.4, 29], [41.5, 38.4]); // among the tiny ones, at the foot of the blind ramp, at the end of a lane where the birds vanish into the wall
  // the right bridge and ramp, or the left ones; both meet where the ramps cross
  k.way([125, 120.6, 5, { name: 'right bridge', or: 'left bridge' }], [125, 118, 6], [124.8, 115.1, 5.5, { r: 1, strict: true, then: 'cross' }]);
  k.way([120.6, 125, 5, { name: 'left bridge', or: 'right bridge' }], [118, 125, 6], [115.1, 124.8, 5.5, { r: 1, strict: true }]);
  // corners are aimed at a little beyond their middle: whoever cuts them falls
  k.way([115.1, 115, 6.5, { r: 0.8, name: 'cross' }], [111.5, 115, 5.5, { r: 0.8 }], [108.6, 115, 4.6, { r: 0.8 }], [109, 109, 5.5, { r: 0.8 }], [109, 107, 5, { r: 0.8 }], [109, 104.6, 4.6, { r: 0.8 }], [105, 104.6, 5.5], [102.4, 100.6, 6.5], [99.6, 95.6, 6.5], [96.4, 95, 6.5], [92.8, 95, 6, { r: 0.8, strict: true }], [88.9, 95, 5.5], [88.5, 91, 6], [88.5, 88.8, 5, { r: 0.8, strict: true }]);
  k.way([85.5, 84, 5, { name: 'left maze', or: 'right maze' }], [85.5, 79, 4.8], [77.8, 79, 4.8], [78, 84.3, 4.8], [67.9, 84, 5], [68, 78.8, 4.8], [73.7, 79, 4.8], [73.5, 72.8, 4.8, { then: 'out' }]);
  k.way([91.5, 84, 5.5, { name: 'right maze', or: 'left maze' }], [91.5, 78, 5.5], [91.5, 72.8, 4.8], [81.9, 73, 4.8], [82.5, 67.8, 4.8], [72.8, 68, 4.8], [73.4, 73.2, 4.8]);
  k.way([67.9, 73, 4.8, { name: 'out' }], [68.5, 67.8, 4.8], [62.4, 67.6, 6], [63.6, 65.4, 6], [68.9, 64.8, 6], [68.8, 60.6, 6], [60.6, 60.2, 6, { r: 0.8, gate: free([60.6, 60.2], [57.6, 57.4], [57.4, 53.4], [59.8, 51.4]) }]);
  // the field: from one place that no bird reaches to the next, over the lanes while they are free
  k.way([57.6, 57.4, 6], [57.4, 53.4, 6.5], [59.8, 51, 6], [59.8, 40.6, 6.5], [59.7, 38.8, 5, { r: 0.8, gate: free([59.7, 38.8], [53.4, 38.6]) }], [53.4, 38.8, 5.5], [51, 39, 5, { r: 0.8 }], [50.9, 47, 5.2], [51.1, 50.6, 5, { r: 0.8, gate: free([51.1, 50.6], [44.6, 50.6]) }], [44.6, 50.6, 6, { r: 0.8, gate: free([44.6, 50.4], [38.4, 48.6]) }], [38.4, 48.4, 6], [38.4, 43.2, 6], [35, 43, 6.5]);
  k.way([28.4, 43, 6], [27, 40.6, 5], [24.6, 40, 5], [24, 34.4, 5], [28.6, 34, 6.5], [31, 30, 7], [30.6, 18, 8], [30.2, 14.8, 5], [22.4, 15, 6], [21, 16.6, 5]);
  return b.build();
};
