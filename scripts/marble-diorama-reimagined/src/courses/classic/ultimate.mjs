// Ultimate, tile for tile: over the white hill and across the gap into the golden pipe, which spits a marble out on the upper or the lower road by turns.
// Either road is watched by two slinkies and two pools of acid. Then the four pyramids, the black marble, and the path whose quarters take turns to vanish.
import { classic } from './kit.mjs'; import { curbs, curbsOn } from './curbs.mjs';
const flat = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Will no slinky and no acid be near a marble that rolls from here along P ([x, z] ..) at speed v? */
const free = (v, ...P) => (sim, m) => {
  const L = [[m.p[0], m.p[2]], ...P], A = sim.actors.filter((a) => a.def.kind === 'ink' || a.def.kind === 'hopper').map((a) => ({ a, ink: a.def.kind === 'ink', s: a.s, up: a.up, k: a.k, x: a.x })); if (A.some((q) => q.a.leap && flat([q.a.p[0], q.a.p[2]], L[0]) < 9)) return false;
  let s = 0; for (let t = 0, i = 0; i < L.length - 1; t += 0.1) { const l = flat(L[i], L[i + 1]) || 1e-6, u = Math.min(1, s / l), me = [L[i][0] + (L[i + 1][0] - L[i][0]) * u, L[i][1] + (L[i + 1][1] - L[i][1]) * u];
    for (const q of A) { let o; if (q.ink) { const c = q.a.tr.at(q.s); q.up = c.d[0] + c.d[2] < 0; q.s += q.a.def.speed * (q.up ? q.a.def.back : 1) * 0.1; o = c.p; } else { const n = q.a.P.length, a = q.a.P[q.k], b = q.a.P[(q.k + 1) % n], h = Math.max(0, (q.x - 0.3) / 0.7); o = [a[0] + (b[0] - a[0]) * h, 0, a[2] + (b[2] - a[2]) * h]; q.x += 0.1 / q.a.def.hop; if (q.x >= 1) { q.x -= 1; q.k = (q.k + 1) % n; } } if (flat(me, [o[0], o[2]]) < (q.ink ? 0.85 : 1.25)) return false; }
    s += Math.min(v, 2 + t * 12) * 0.1; if (s >= l) { s -= l; i++; } } return true;
};
const calm = (...P) => slow([5.6, 4.8], ...P), slow = (V, ...P) => { const F = V.map((v) => free(v, ...P)); return (sim, m) => F.every((f) => f(sim, m)); };
// the ways past the two slinkies on either road and past the lower road's second acid, each run through in one go
const LANDING = [[48, 33.4], [46.2, 34.8], [44.6, 37], [45.2, 40.3], [50.6, 40.3], [52, 39.6], [52.1, 37.5], [55.9, 37.4], [56, 40]], PASSAGE = [[30.9, 34.5], [27, 34.9], [27.2, 38.9], [29, 40.4], [29.2, 42.9], [30.7, 43.1], [30.5, 46.8], [33, 47]], POOL = [[38.4, 45], [40, 44.6], [42.6, 44.7], [43.7, 45.5], [44.5, 48.4], [44.5, 55.2]], turn = { r: 0.7, strict: true };
/** The last path: quarter q is away from 1.5 q to 1.5 q + 1.5 s of every six, so the gap runs along the path. Set off behind it, in this part of the round, and keep up
 *  with it: whoever catches it up waits a moment at the edge, whoever dawdles is caught by the next one. */
const round = (a, b) => (sim) => { const u = ((sim.t % 6) + 6) % 6; return u > a && u < b; };
export default () => {
  const k = classic('ultimate', { blurb: 'A golden pipe with two ways out, slinkies, acid, and a path that comes and goes. The last one, and it means it.', time: 127, grace: 15, par: { gold: 78, silver: 94, bronze: 114 }, camera: { dist: 26, pitch: 41 }, cells: { mat: (c) => (Math.max(...c.slice(2).filter((h) => h !== null)) <= 2 ? 'deep' : 'floor') } }), b = k.b;
  const blocks = k.ground({ travel: 0.6 }), comes = new Set(blocks.flatMap((m) => m.shape.cells.map((c) => `${c[0] + m.pos[0]},${c[1] + m.pos[2]}`))), moves = (x, z) => comes.has(`${Math.floor(x)},${Math.floor(z)}`); curbsOn(k, blocks); // the quarters that vanish take their beads with them
  k.pipes(); b.zone({ kind: 'hazard', cause: 'fall', box: { x: 66, y: 0.5, z: 65, w: 42, h: 2.8, d: 42 } }); // nobody has to wander about in the pit under the last path
  Object.assign(b.goalZone.box, { w: 5, d: 10 }); // whoever is thrown over the flags is home as well: there is no way back from that platform
  for (const z of [19, 27]) b.award({ box: { x: 22.6, y: 9.6, z: z - 1.6, w: 1.4, h: 3, d: 3.2 }, points: 2000, pass: true, group: 'gold-transfer' });
  k.creatures('slinky').forEach((c, i) => k.slinky(c, { crawl: true, phase: i * 0.4, hunt: { near: 3, far: 5, time: 1.8, height: 3.4, track: 0.8, rest: 8 } }));
  for (let i = 0; i < 4; i++) k.acid(i, { speed: 1.45, back: 0.5, r: 0.6, phase: i * 0.21 });
  const [guard] = k.creatures('steelie'); k.steelie(guard, { patrol: guard.nodes, sure: true, gone: true, speed: 5, shove: 3.4, mercy: 1.6 });
  b.wind({ box: { x: 9.7, y: 10.6, z: 4, w: 2.2, h: 2.6, d: 5 }, force: [17, 0, 0] }); b.wind({ box: { x: 14.1, y: 10.6, z: 4, w: 2.2, h: 2.6, d: 5 }, force: [-17, 0, 0] }); // the white hill is steep: a breath from behind, so that a marble that has lost its run is not caught at its foot
  b.wind({ box: { x: 11.8, y: 10.7, z: 13.4, w: 2.4, h: 3, d: 2.7 }, force: [0, 5, 7] }); // and another over the gap, for whoever comes to the edge a little too slowly
  b.wind({ box: { x: 88, y: 6.4, z: 91, w: 4, h: 3.4, d: 3 }, force: [-6, 0, 0] }); // and one up the hump of the last path, or a careful marble is still climbing when its quarter goes
  for (const [x0, x1] of [[6, 11.9], [14.1, 20]]) b.rail({ pts: [[x0, 10.61, 13.93], [x1, 10.61, 13.93]], r: 0.105, raw: true }); b.rail({ pts: [[30.07, 10.61, 44], [30.07, 10.61, 48]], r: 0.105, raw: true }); b.rail({ pts: [[41.1, 6.61, 40.93], [52.9, 6.61, 40.93]], r: 0.105, raw: true }); // the edge beside the strip, where nobody can leap across
  curbs(k, { wide: 4, skip: (x, z, dx, dz) => (x > 11 && x < 15 && (z > 14 || dz > 0) && z < 22) || (x > 76 && x < 82 && z > 74 && z < 86) || moves(x, z) || moves(x + dx, z + dz) }); // brass beads along the narrow roads and islands; none at the leap, at the finish, or where a quarter comes and goes
  for (const [x, z, w, d, p] of [[24, 18, 4, 2, [25.5, 19]], [24, 26, 4, 2, [25.5, 27]], [36, 28, 3, 3, [37.4, 28.6]], [44, 25, 4, 5, [45.6, 28]], [55, 38, 2, 3, [56, 39.4]], [28, 40, 2, 2, [29, 41]], [36, 46, 3, 3, [38, 48]], [44, 44, 3, 2, [45.4, 45.4]], [57, 56, 3, 3, [58.4, 57.6]], [66, 66, 2, 2, [67.2, 67.2]], [89, 69, 4, 4, [91, 71.4]], [92, 91, 4, 5, [94, 93.4]], [76, 89, 2, 4, [77.2, 91]]]) k.checkpoint({ x, z, w, d }, p);
  k.crystals([18.6, 12.6], [72.4, 66.8], [95.4, 96.4]); // in the corner of the first floor, in the black marble's room, at the far end of the last island
  k.way([4, 4, 5], [6.4, 4.2, 5], [7.4, 6.4, 6], [8.6, 7, 7.5], [13, 7, 7.5, { r: 1.1, strict: true }], [13, 9, 5.5], [13, 13.6, 9], [13, 19, 8.5, { y: 7.2, r: 0.6, strict: true, gate: (sim) => sim.t % 0.6 > 0.15 }]);
  // out of the northern mouth: the upper road
  k.way([24.6, 19, 5, { name: 'upper', or: 'lower' }], [26.9, 19.2, 5, turn], [27.1, 21, 5, turn], [34.6, 21, 6], [37, 21.2, 4.6, turn], [36.95, 23.4, 4.6], [36.8, 27.4, 5], [37, 28.6, 4.6, { r: 0.8 }], [44.6, 28.5, 6], [48, 28.6, 4.5, { r: 0.8, gate: calm(...LANDING) }], [48, 33.4, 6], [46.2, 34.8, 5.5], [44.6, 37, 6], [45.2, 40.3, 5.5], [50.6, 40.3, 6], [52, 39.6, 5.5], [52.1, 37.5, 5.2, turn], [55.9, 37.4, 5, turn], [56, 40, 5, turn], [58, 40.4, 5], [58, 52, 6], [58.4, 57.4, 6, { then: 'field' }]);
  // out of the southern one: the lower road
  k.way([24.6, 27, 5, { name: 'lower', or: 'upper' }], [26.9, 25.1, 5], [31, 24.8, 5, turn], [31, 28.6, 5, { r: 0.8, gate: calm(...PASSAGE) }], [30.9, 34.5, 5, turn], [27, 34.9, 5.5], [27.2, 38.9, 5.2], [29, 40.4, 5, turn], [29.2, 42.9, 4.6, turn], [30.7, 43.1, 4.6, turn], [30.5, 46.8, 5, turn], [33, 47, 5.5], [37.6, 47, 5, { gate: slow([5, 4.4, 3.8], ...POOL) }], [38.4, 45, 4, { r: 0.8 }], [40, 44.5, 5.5], [44.8, 44.8, 5], [44.6, 48.4, 4.5, { r: 0.8 }], [44.5, 55.2, 6], [46.4, 56.8, 5.5], [48.6, 56.8, 5.5], [52.4, 56.8, 6], [57, 57, 6]);
  k.way([61.4, 59, 6.5, { name: 'field' }], [65.6, 62.4, 6.5], [66, 66, 5.5], [67.4, 67.2, 5], [70, 70, 6], [71.4, 70.5, 4, { r: 0.6, gate: round(2.8, 5) }], [84, 70.5, 5, { look: true }], [89.8, 70.8, 5, { look: true }]);
  k.way([92.9, 72.4, 4, { r: 0.6, gate: round(2.7, 3.7) }], ...[[93, 78.3], [88.8, 78.2], [88.8, 82.2], [93.1, 82], [93, 86.2], [95.1, 86.1]].map(([x, z]) => [x, z, 4.4, { y: 6.5, ...turn, look: true }]), [95, 91.4, 4]);
  k.way([93.8, 92.5, 4, { r: 0.6, gate: round(0.9, 2.6) }], ...[[91, 6.8], [88, 8.4], [84.5, 6.8], [80, 6.5]].map(([x, y]) => [x, 92.5, x === 84.5 ? 4.4 : 5.4, { y, look: true }]), [77.2, 91.6, 4]);
  k.way([76.9, 90.4, 4, { r: 0.6, gate: round(1.2, 3) }], ...[[74.9, 90.3], [75, 84], [75, 75.8]].map(([x, z]) => [x, z, 4.2, { y: 6.5, ...turn, look: true }]), [78.6, 76.4, 4]);
  return b.build();
};
