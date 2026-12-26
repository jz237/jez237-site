// Intermediate, tile for tile: two towers and two sunken lanes, the slinkies at their feet, the acid floor, down the orange pipe and under the bridge,
// into the lane where the wave rolls, over the last humps to the flags.
import { classic } from './kit.mjs'; import { curbs } from './curbs.mjs';
/** The two lanes at the start lie three units and more below the blocks around them: from the usual side most of their floor would be hidden. */
const LANE = { pitch: 60, dist: 32 };
export default () => {
  const k = classic('intermediate', { blurb: 'Slinkies at the foot of the ramps, acid on the great floor, a pipe under the bridge, and then the wave.', time: 80, grace: 12, par: { gold: 56, silver: 62, bronze: 71 }, camera: { dist: 26, pitch: 46, areas: [{ x: 14, z: 9, w: 25, d: 18, ...LANE }, { x: 9, z: 14, w: 18, d: 25, ...LANE }] } });
  // They crawl end over end around the foot of each ramp, a tile at a time, and leap at whatever rolls by a few tiles away.
  k.creatures('slinky').forEach((c, i) => k.slinky(c, { crawl: true, phase: i * 0.5, hunt: { near: 3, far: 5, time: 1.6, height: 3.4, track: 1.6, rest: 4 } }));
  // Five pools: one weaves about the way in, four go round the whole floor one behind the other. Down the screen they slide twice as fast as up.
  const [door, room] = k.creatures('acid'); k.acid(door.choices[0][0], { speed: 1.4, back: 0.5 }); for (const [i, r] of [room.choices[0][0], room.choices[0][1], room.choices[0][3], room.choices[0][5]].entries()) k.acid(r, { speed: 2.2, back: 0.5, phase: i * 0.01 });
  k.pipes(); k.b.award({ box: { x: 70.4, y: 13.6, z: 67.8, w: 2.2, h: 2.2, d: 1.8 }, points: 2000, pass: true, group: 'orange-pipe' }); // as in the original
  k.waves({ every: 2.4, speed: 5, short: 3 });
  curbs(k, { skip: (x, z) => x > 69 && x < 75 && z > 71 && z < 77 }); // beads along the narrow lanes, none around the mouth of the pipe
  k.checkpoint({ x: 46, z: 45, w: 5, d: 3 }, [47.5, 46.5]); k.checkpoint({ x: 46, z: 50, w: 5, d: 3 }, [47.5, 51.5]); // both lanes lead to the acid floor
  k.checkpoint({ x: 70, z: 50, w: 3, d: 6 }, [71.6, 54.6]); k.checkpoint({ x: 82, z: 65, w: 3, d: 4 }, [83.4, 66.4]); k.haven({ x: 75, z: 86, w: 7, d: 2 }, [80.8, 87]); // nobody is put back inside the wave's lane, so whoever has come through it starts behind it
  k.crystals([72.6, 52.4], [62.4, 67.4], [37, 37, 0.9]); // in the corner behind the pipe, on the second hump of the acid floor, on the last of the three islands
  // ---------- the autopilot's eyes ----------
  const pools = (sim) => sim.actors.filter((a) => a.def.kind === 'ink'), flat = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  /** Will no pool be near while a marble rolls from here along P ([x, z] ..) at speed v? */
  const dry = (P, v, room = 1.75) => (sim, m) => { const L = [[m.p[0], m.p[2]], ...P]; let s = 0; const A = pools(sim).map((a) => ({ a, s: a.s, up: a.up })); for (let t = 0, i = 0; i < L.length - 1; t += 0.1) { const l = flat(L[i], L[i + 1]), u = Math.min(1, s / l), x = L[i][0] + (L[i + 1][0] - L[i][0]) * u, z = L[i][1] + (L[i + 1][1] - L[i][1]) * u; for (const q of A) { const o = q.a.tr.at(q.s); q.up = o.d[0] + o.d[2] < 0; if (flat([x, z], [o.p[0], o.p[2]]) < room) return false; q.s += q.a.def.speed * (q.up ? q.a.def.back : 1) * 0.1; } s += Math.min(v, 2 + t * 14) * 0.1; if (s >= l) { s -= l; i++; } } return true; };
  const slinky = (i) => (sim) => sim.actors.filter((a) => a.def.kind === 'hopper')[i], calm = (i, ok) => (sim) => { const s = slinky(i)(sim); return !s.leap && ok(s.p, s.q); };
  const gap = (sim) => { const x = ((sim.t % 2.4) + 2.4) % 2.4; return x > 0.8 && x < 1.3; }; // one wave has just gone by, the next one is still under the floor
  k.way([16, 6, 6], [16, 11.5, 6], [16.6, 13, 5.5], [24, 13, 7], [26.8, 13.4, 5.5], [27, 16.4, 5], [24.6, 17.2, 5], [24, 20.2, 5], [25.4, 21, 6], [34.4, 21, 7], [36.4, 22.6, 5], [37, 23.4, 4, { gate: calm(0, (p) => p[2] < 28.2 && p[2] > 26.4) }],
    [37, 29.4, 7], [40.8, 31, 6.5], [42.6, 32.6, 6], [42.5, 43.6, 8], [42.8, 46.2, 6], [44.6, 46.5, 7], [53, 46.5, 8], [55.3, 48.4, 5, { gate: dry([[57, 51], [63, 51.4], [65, 54], [65.3, 57]], 7) }],
    [57, 51, 7], [63, 51.4, 7], [65, 54, 7], [65.3, 57, 5, { gate: dry([[66.6, 62.6], [66.4, 68], [67.5, 73]], 7) }], [66.6, 62.6, 7], [66.4, 68, 7], [68, 73.2, 6], [70.4, 73.6, 5],
    [71.5, 67.4, 7], [71.5, 62, 7], [71.7, 56.8, 6], [74, 55.6, 6], [74.5, 59, 7], [74.6, 64.6, 5.5], [75.4, 66, 5.5], [81.6, 66, 6.5], [83.8, 67.2, 6], [84, 73, 6], [83.9, 74.8, 4.5], [82.4, 75, 5], [80.4, 75, 4, { gate: gap }],
    [78, 75.4, 6, { r: 0.7 }], [77.4, 78, 7], [77.2, 83, 7], [77.4, 86.6, 5.5], [79.2, 87, 5.5], [84, 87, 6], [86.8, 87, 4.5], [87, 88.6, 5.5], [88, 93.5, 7]);
  return k.b.build();
};
