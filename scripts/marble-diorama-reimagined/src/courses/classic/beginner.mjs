// Beginner, tile for tile: the tilted maze and its black guard, the long ramp, the pyramid room, the rising wedge in the neck, then two ways down:
// the walk round by the green switchback, or past the second black marble into the blue pipe. Both end in the pipe with two mouths and the crater at the bottom.
import { classic } from './kit.mjs'; import { curbs } from './curbs.mjs';
export default () => {
  const k = classic('beginner', { blurb: 'Black marbles, hungry slinkies and two ways down. The blue pipe is the short one.', time: 90, grace: 22, par: { gold: 47, silver: 58, bronze: 72 }, camera: { dist: 40, pitch: 41 } });
  const [wedge] = k.ground(), round = wedge.motion[0].period, low = (sim) => { const u = (((sim.t / round) % 1) + 1) % 1; return u > 0.62 || u < 0.02; }; // the original's round of 3.65 s: up in half a second, up there for one, down again
  k.pipes(); // 4,000 points for coming through the tall one and 2,000 for the lower one, as in the original
  k.b.award({ box: { x: 61.2, y: 12, z: 64, w: 1.6, h: 3, d: 3.4 }, points: 4000, pass: true, group: 'upper-pipe' }); k.b.award({ box: { x: 76, y: 5.8, z: 82.4, w: 3, h: 3, d: 1.6 }, points: 2000, pass: true, group: 'lower-pipes' });
  curbs(k, { skip: (x, z, dx, dz) => x < 64 || z < 51 || z > 78 || (dz > 0 && z > 75) }); // beads along the two switchbacks, three tiles wide over a deep drop, where most falls happened; none at the mouths of the pipe
  // The guards keep the original rounds; knocked off the board they are gone for good and pay a thousand.
  const [upper, lower] = k.creatures('steelie'), at = (c, L) => L.map((i) => c.nodes[i]);
  k.steelie(upper, { patrol: at(upper, [1, 8, 7, 6, 5, 2, 3, 4, 5, 6, 7, 8, 1, 0]), sure: true, gone: true, speed: 5, shove: 3.4, mercy: 1.6 });
  k.steelie(lower, { patrol: at(lower, [1, 2, 3, 0]), sure: true, gone: true, speed: 5, shove: 3.4, mercy: 1.6 });
  k.creatures('slinky').forEach((c, i) => k.slinky(c, { crawl: true, phase: i * 0.4, hunt: { near: 3, far: 5, time: 1.6, height: 3.4, track: 1.4, rest: 5 } }));
  // nobody rolls into the five frames of the maze, but a marble that bounces in would never get out over the rim: the floor in there is springy
  for (const [x, z] of [[9, 7], [19, 7], [4, 15], [14, 15], [24, 15]]) k.b.bouncePad({ box: { x: x + 0.1, y: k.floor(x + 2, z + 1.9) - 0.2, z: z + 0.1, w: 3.8, h: 1.1, d: 1.8 }, up: 13 });
  // the original puts a marble back close to where it fell: hence more checkpoints than elsewhere
  k.checkpoint({ x: 28, z: 23, w: 4, d: 4 }, [29.5, 24.5]); k.checkpoint({ x: 54, z: 49, w: 5, d: 3 }, [56.5, 50.6]); k.checkpoint({ x: 62, z: 64, w: 4, d: 3 }, [63.5, 65.5]); k.checkpoint({ x: 62, z: 58, w: 4, d: 3 }, [63.5, 59.5]); k.checkpoint({ x: 79, z: 58, w: 3, d: 3 }, [80.5, 59.5]); k.checkpoint({ x: 74, z: 80, w: 8, d: 8 }, [77.5, 85.5]);
  k.crystals([24.6, 12.2], [57.4, 70.4], [70, 65.5]); // beside the way through the maze; in the far tip of the lower guard's room; on the crest of the green switchback, which only the blue pipe leads to
  const aside = (sim) => { const s = sim.actors.find((a) => a.def.kind === 'hopper'); return !s.leap && s.p[0] > (s.q[1] < 0 ? 44.8 : 43.8); }; // the first slinky is over on the right and will not be back at once
  k.way([25.6, 6, 5], [24.5, 11.5, 6], [20.8, 13.6, 5], [20.6, 18.6, 5], [16.6, 21.6, 5], [16.8, 24.4, 4], [21, 24.5, 6], [29.5, 24.5, 6], [36, 24.5, 6], [42.6, 26.6, 5, { gate: aside }], [42.1, 30.5, 6.5], [42.1, 34, 7], [43.4, 38.6, 6.5], [47.4, 42.6, 6], [51, 43.6, 5.5], [57, 43.5, 5.5, { gate: low }], [57, 47, 7], [57.4, 52, 5.5], [57.5, 56, 5], [57.8, 59.3, 4.5], [60.4, 59.4, 5], [60.5, 54, 6], [60.6, 47, 5.5], [63.3, 45.4, 4.5], [63.5, 50, 5.5], [63.5, 58.6, 5], [66.4, 59.4, 4.5, { r: 0.7 }], [66.5, 52.6, 4.5, { r: 0.7 }], [71.4, 52.4, 4.5, { r: 0.7 }], [71.5, 59.5, 4.5, { r: 0.7 }], [80.4, 59.5, 5, { r: 0.7 }], [80.5, 66, 5], [80.5, 73.2, 5], [77.5, 84.4, 5], [83, 92.4, 6], [92, 94.4, 6], [102.6, 93.6, 5.5], [105.9, 97.5, 6]);
  return k.b.build();
};
