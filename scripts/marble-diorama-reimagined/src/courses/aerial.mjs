// Paper Sky (classic: Aerial). A big descending S of folded paper islands, read from the back corner to the front:
// envelope > pinwheel ridge > folded corner > ski jump > paperweights > gutter in the clouds > accordion hops > garden >
// paper plane on a string > ruler bridge with cranes > floating leap over the big pinwheel > lotus.
import { CourseBuilder } from '../sim/builder.mjs';
import { lerp, smooth, TAU } from '../sim/math.mjs';
const mover = (s, id) => s.movers.find((o) => o.m.id === id);
/** Funnel-shaped sheet between a flat edge and the end of a half-pipe. from/to are x positions, zc the centre line. */
const mouth = (b, { x0, x1, z, y0, y1, w, r, flatFirst = true }) => {
  const at = (u, k) => { const a = (u - 0.5) * Math.PI, e = smooth(k), half = w / 2; return [lerp((u - 0.5) * w, Math.sin(a) * r, e), (r - Math.cos(a) * r) * e * e, half]; };
  b.patch({ mat: 'ramp', side: null, nu: 20, nv: 14, size: [w, Math.abs(x1 - x0)], f: (u, v) => { const k = flatFirst ? v : 1 - v, [dz, dy] = at(u, k); return [lerp(x0, x1, v), lerp(y0, y1, smooth(v)) + dy, z + dz]; } });
  for (const u of [0, 1]) b.rail({ raw: true, r: 0.1, pts: Array.from({ length: 11 }, (_, i) => { const v = i / 10, [dz, dy] = at(u, flatFirst ? v : 1 - v); return [lerp(x0, x1, v), lerp(y0, y1, smooth(v)) + dy + 0.02, z + dz]; }) });
};
export default function aerial() {
  const b = new CourseBuilder({
    id: 'aerial', name: 'Paper Sky', classic: 'Aerial', theme: 'papersky', blurb: 'Folded islands at sundown. Mind the pinwheels, and do not miss the plane.',
    time: 95, grace: 25, par: { gold: 57, silver: 69, bronze: 80 }, spawn: [3, 41, 4], baseY: null, thick: 1.2, camera: { dist: 41, pitch: 41 }, music: 'papersky',
  });
  const under = (x, z, w, d, y, o = {}) => b.deco({ kind: 'under', pos: [x + w / 2, y - (o.thick ?? 1.2), z + d / 2], w, d, seed: Math.round(x * 7 + z * 13), order: b.pieces, ...o });

  // 1. The envelope: a calm start with a folded rim on three sides
  b.flat({ x: 0, z: 0, w: 9, d: 8, y: 40 }); b.edge({ x: 0, z: 0, w: 9, d: 8, y: 40, sides: 'nws' }); under(0, 0, 9, 8, 40, { layers: 7 });
  b.ramp({ x: 9, z: 1.5, w: 8, d: 5, y0: 40, y1: 37.5 });

  // 2. Pinwheel ridge: pleated paper, two pinwheels taking turns to blow across it, no rails
  b.flat({ x: 17, z: 2, w: 3, d: 4, y: 37.5, mat: 'floor2' });
  b.terrain({ x: 20, z: 2, w: 10, d: 4, res: 0.25, mat: 'floor2', h: (x) => 37.5 + 0.34 * Math.sin((x / 10) * Math.PI * 4) ** 2 });
  b.flat({ x: 30, z: 2, w: 3, d: 4, y: 37.5, mat: 'floor2' }); under(17, 2, 16, 4, 37.5, { layers: 4 });
  b.wind({ box: { x: 19, y: 36, z: -2, w: 5.5, h: 5, d: 11 }, force: [0, 0, 10], period: 3.6, on: 0.42, phase: 0 });
  b.wind({ box: { x: 25.5, y: 36, z: -2, w: 5.5, h: 5, d: 11 }, force: [0, 0, -10], period: 3.6, on: 0.42, phase: 0.5 });
  // the pinwheels are ghost movers: their turn angle is the phase of the gust, so the drawing can never drift from the wind
  const wheel = (id, pos, dir, zone, phase) => b.mover({ id, shape: { type: 'cyl', r: 2.4, h: 0.3 }, pos, ghost: true, mat: 'accent', motion: { type: 'spin', axis: 'y', speed: TAU / 3.6, phase }, look: 'pinwheel' }) && Object.assign(b.movers.at(-1), { dir, on: 0.42, zone });
  wheel('wheel1', [21.7, 38.2, -3.4], 1, b.zones[0], 0); wheel('wheel2', [28.2, 36.4, 11.4], -1, b.zones[1], 0.5);

  // 3. Folded corner, banked, swinging round to +z
  b.curve({ cx: 33, cz: 12, r0: 6, r1: 10, a0: -90, a1: 0, y0: 37.5, y1: 35.5, bank: 1.3 });
  b.rail({ pts: Array.from({ length: 17 }, (_, k) => { const v = 0.04 + (k / 16) * 0.92, a = (-90 + 90 * v) * Math.PI / 180, u = 0.05; return [33 + Math.cos(a) * (6 + 4 * u), lerp(37.5, 35.5, smooth(v)) + 1.3 * u * u * Math.sin(Math.PI * v) ** 0.8, 12 + Math.sin(a) * (6 + 4 * u)]; }) }); // the inner edge is folded up: cutting the corner used to end in the clouds

  // 4. Ski jump: down the run, over the arrow, off the lip
  const lip = (z) => z < 8 ? lerp(35.5, 31, smooth(z / 8)) : 31 + 0.042 * (z - 8) ** 2;
  b.terrain({ x: 39, z: 12, w: 4, d: 13, res: 0.4, mat: 'ramp', h: (x, z) => lip(z) });
  b.boost({ box: { x: 39, y: 31, z: 23.3, w: 4, h: 2.4, d: 1.7 }, dir: [0, 0.36, 1], speed: 14 }); b.deco({ kind: 'arrow', pos: [41, 32.05, 24], yaw: 0 });

  b.wind({ box: { x: 38.5, y: 29, z: 14, w: 5, h: 8, d: 12 }, force: [0, 0, 0] }); // still air: only stops the lip from being remembered as a safe place to come back to

  // 5. Landing sheet: a house of cards to plough through, first checkpoint, and the back door to the postage stamps
  // (it reaches well back under the jump, so even a marble that only coasts down the run comes down on it)
  b.flat({ x: 36, z: 28.2, w: 10, d: 13.3, y: 29 }); b.edge({ x: 36, z: 28.2, w: 10, d: 13.3, y: 29, sides: 's' }); b.rail({ pts: [[45.84, 29, 28.4], [45.84, 29, 37.6]] }); under(36, 28.2, 10, 13.3, 29, { layers: 8 });
  for (const [x, z, yaw] of [[39.2, 39.4, 8], [40.5, 39.7, -6], [41.8, 39.7, 4], [43.1, 39.4, -8]]) b.prop({ shape: { type: 'box', size: [1, 1.5, 0.12] }, pos: [x, 29.77, z], yaw, density: 0.1, look: 'card' });
  b.checkpoint({ box: { x: 36, y: 28.5, z: 28.2, w: 10, h: 4, d: 13.3 }, spawn: [41, 29.8, 36.5] });

  // 6. Shortcut for the brave: postage stamps that come unstuck, straight down to the garden
  const stamp = (id, x, y, z) => b.mover({ id, shape: { type: 'box', size: [2.8, 0.3, 2.8] }, pos: [x, y - 0.15, z], mat: 'accent', crumble: { delay: 0.75, respawn: 4 }, look: 'stamp' });
  stamp('stamp1', 47.6, 28.7, 39.6); stamp('stamp2', 50.9, 27.3, 40.6); stamp('stamp3', 52.3, 25.6, 44.1); stamp('stamp4', 52.6, 23.9, 47.7);

  // 7. Paperweights: a bell jar that drops (and traps whoever is under it for a moment), then two brass weights swinging across the sheet
  b.flat({ x: 20, z: 34, w: 16, d: 5, y: 29, mat: 'floor2' }); under(23, 34, 13, 5, 29, { layers: 5 });
  b.mover({ id: 'dome', shape: { type: 'ring', r: 1.95, inner: 1.7, h: 2.2 }, pos: [32.4, 34.64, 36.5], mat: 'glass', ghost: true, motion: { type: 'slam', drop: 4.5, period: 3.2 }, look: 'dome' });
  // The jar you see is a drawing. What the marble touches is a ring of ten solid staves moving with it: a stave that comes down on
  // a marble always squeezes it out to one side, where a thin hollow shell could swallow it and never let go.
  { const jar = b.movers.at(-1), at = b.pieces, n = 10, t = 0.25, q = 1.7 + t / 2; for (let k = 0; k < n; k++) { const a = (k / n) * TAU; b.mover({ id: 'stave' + k, shape: { type: 'box', size: [t, 2.2, 2 * (1.7 + t) * Math.tan(Math.PI / n)] }, pos: [jar.pos[0] + Math.cos(a) * q, jar.pos[1], jar.pos[2] + Math.sin(a) * q], yaw: -a * 180 / Math.PI, mat: 'glass', motion: jar.motion, look: 'unseen' }).order = jar.order; } b.pieces = at; }
  b.mover({ id: 'swing1', shape: { type: 'hammer', r: 0.95, h: 1.3, arm: 5 }, pos: [28.4, 34.85, 36.5], mat: 'metal', motion: { type: 'swing', axis: 'x', amp: 0.8, period: 4 }, look: 'weight' });
  b.mover({ id: 'swing2', shape: { type: 'hammer', r: 0.95, h: 1.3, arm: 5 }, pos: [23.9, 34.85, 36.5], mat: 'metal', motion: { type: 'swing', axis: 'x', amp: 0.8, period: 4, phase: 0.25 }, look: 'weight' });
  b.flat({ x: 28.6, z: 30.8, w: 3.4, d: 3.2, y: 29 }); under(28.6, 30.8, 3.4, 3.2, 29, { layers: 3 }); // balcony with a crystal, behind the weights

  // 8. The long gutter: a thin half-pipe looping out over the clouds
  mouth(b, { x0: 20, x1: 16, z: 36.5, y0: 29, y1: 28.6, w: 5, r: 1.35 });
  b.channel({ r: 1.35, pts: [[16, 28.6, 36.5], [15.2, 28.59, 36.5], [11.5, 27.8, 37.3], [7, 26.4, 41], [5.6, 25, 46.5], [8, 23.8, 52], [13.5, 22.8, 55.9], [20, 22.2, 57], [25.2, 22, 57], [26, 22, 57]] });
  mouth(b, { x0: 26, x1: 30, z: 57, y0: 22, y1: 22, w: 6, r: 1.35, flatFirst: false });

  // 9. Accordion springs: two hops across open sky
  b.flat({ x: 30, z: 54, w: 4.6, d: 6, y: 22 }); under(30, 54, 4.6, 6, 22, { layers: 6 });
  // Both pads throw high enough that anything between a stroll and a dash comes down on the next one. The gaps are narrower than a marble.
  b.flat({ x: 34.6, z: 55, w: 4, d: 4, y: 22, mat: 'bouncy', thick: 0.35 }); b.bouncePad({ box: { x: 34.6, y: 22, z: 55, w: 4.4, h: 0.53, d: 4 }, up: 15 }); b.deco({ kind: 'spring', pos: [36.6, 21.65, 57], w: 4 });
  b.flat({ x: 39.4, z: 54.6, w: 4.8, d: 4.8, y: 22, mat: 'bouncy', thick: 0.35 }); b.bouncePad({ box: { x: 39, y: 22, z: 54.6, w: 5.6, h: 0.53, d: 4.8 }, up: 15 }); b.deco({ kind: 'spring', pos: [41.8, 21.65, 57], w: 4.8, balloon: true });

  // 10. Origami garden: a breather, second checkpoint, paper frogs to squash
  b.flat({ x: 45, z: 50, w: 15, d: 12, y: 22 }); b.rail({ pts: [[45.2, 22, 50.16], [50.6, 22, 50.16]] }); b.rail({ pts: [[54.8, 22, 50.16], [59.84, 22, 50.16], [59.84, 22, 61.8]] }); b.rail({ pts: [[45.2, 22, 61.84], [50.6, 22, 61.84]] }); under(45, 50, 15, 12, 22, { layers: 10 });
  b.checkpoint({ box: { x: 45, y: 21.5, z: 50, w: 15, h: 5, d: 12 }, spawn: [51, 22.8, 56.6] });
  for (const p of [[57, 53], [49, 60], [57.5, 58]]) b.actor({ kind: 'mini', pos: [p[0], 22, p[1]], area: { x: 47.6, z: 51, w: 11.4, d: 10 }, bonus: 1 });
  b.mover({ id: 'house', shape: { type: 'box', size: [2.3, 1.9, 2] }, pos: [57.3, 22.95, 54.6], mat: 'wall', look: 'house' });
  b.deco({ kind: 'tree', pos: [48.3, 22, 51.6], scale: 1, seed: 3 }); b.deco({ kind: 'tree', pos: [58.4, 22, 51.4], scale: 1.25, seed: 5 }); b.deco({ kind: 'tree', pos: [56.2, 22, 51.2], scale: 0.8, seed: 8 });

  // 11. The set piece: a paper plane on a red string, wingtip to wingtip between two docks
  b.mover({ id: 'plane', shape: { type: 'box', size: [5.6, 0.4, 5] }, pos: [54, 21.8, 64.56], mat: 'accent', motion: { type: 'slide', by: [20.5, -6, 3], period: 10.5, pause: 0.19 }, look: 'plane' });

  // 12. The far quay, third checkpoint, then a ruler for a bridge with cranes crossing it
  b.flat({ x: 70, z: 70.12, w: 9, d: 8, y: 16 }); b.edge({ x: 70, z: 70.12, w: 9, d: 8, y: 16, sides: 'se' }); under(70, 70.12, 9, 8, 16, { layers: 8 });
  b.checkpoint({ box: { x: 70, y: 15.5, z: 70.12, w: 9, h: 4, d: 8 }, spawn: [74.5, 16.8, 74.2] });
  b.flat({ x: 55, z: 72.5, w: 15, d: 3.4, y: 16, mat: 'accent', thick: 0.4 }); under(60, 72.5, 5, 3.4, 16, { layers: 4, thick: 0.4 });
  b.actor({ kind: 'glider', path: [[65.5, 16.9, 62], [65.5, 16.9, 86], [72, 21, 92], [82, 23, 86], [82, 23, 64], [74, 21, 55]], speed: 7.5, shove: 4, phase: 0 });
  b.actor({ kind: 'glider', path: [[59.5, 16.9, 86], [59.5, 16.9, 62], [54, 18.5, 55], [46, 19, 60], [44, 19.6, 82], [52, 18.5, 91]], speed: 7.5, shove: 4, phase: 0.1 });

  // 13. Floating leap: the great pinwheel lies on its back and breathes upward
  b.terrain({ x: 48, z: 71.4, w: 7, d: 5.6, res: 0.4, mat: 'ramp', h: (x) => { const t = (7 - x) / 7; return 16 - 1.5 * smooth(t / 0.6) + (t > 0.6 ? 0.75 * ((t - 0.6) / 0.4) ** 2 : 0); } });
  b.mover({ id: 'fan', shape: { type: 'cyl', r: 5, h: 0.5 }, pos: [43.2, 8.6, 74.2], mat: 'accent', motion: { type: 'spin', axis: 'y', speed: 1.6 }, look: 'fan' });
  b.wind({ box: { x: 38.4, y: 8.4, z: 69.7, w: 9.6, h: 5.8, d: 9 }, force: [0, 41, 0] }); // strong near the blades: a marble that sinks is lifted again
  b.wind({ box: { x: 38.4, y: 14.2, z: 69.7, w: 9.6, h: 6, d: 9 }, force: [0, 17, 0] });

  // 14. The lotus
  b.flat({ x: 26, z: 68.2, w: 12.4, d: 12, y: 12.4 }); b.edge({ x: 26, z: 68.2, w: 12.4, d: 12, y: 12.4, sides: 'nsw' }); under(26, 68.2, 12.4, 12, 12.4, { layers: 9 });
  b.goal({ box: { x: 30, y: 12, z: 73, w: 2.4, h: 3, d: 2.4 }, look: 'lotus' });

  b.crystal([26.9, 38.4, 4], [30.3, 29.9, 31.9], [52.3, 26.5, 44.1]);

  // ---------- autopilot ----------
  const beat = (s, period, phase = 0) => (((s.t / period + phase) % 1) + 1) % 1, inWindow = (period, a, z, phase = 0) => (s) => { const x = beat(s, period, phase); return x > a && x < z; };
  // route
  b.wp([9, 40, 4], { v: 7 }).wp([17, 37.5, 4], { v: 7 }).wp([25, 37.5, 4], { v: 7.5 }).wp([33, 37.5, 4], { v: 7.5 }).wp([38.6, 36.8, 6.6], { v: 7.5, r: 1.6 }).wp([41, 35.5, 12], { v: 8, r: 1.6 })
    .wp([41, 31, 20], { v: 10.4 }).wp([41, 32, 25], { v: 10.4 }).wp([41, 29, 33.2], { v: 10.4, r: 1.4 }).wp([40.4, 29, 36.6], { v: 5, r: 1.6 }).wp([37, 29, 36.6], { v: 5, r: 1.2 })
    .wp([34.9, 29, 36.5], { v: 5, r: 0.6, gate: inWindow(3.2, 0.5, 0.72) })
    .wp([30.6, 29, 36.5], { v: 4.5, r: 0.5, gate: inWindow(2, 0.1, 0.24) })
    .wp([26.15, 29, 36.5], { v: 5.5, r: 0.45, gate: inWindow(2, 0.1, 0.24, 0.5) }).wp([20.5, 29, 36.5], { v: 6, r: 0.8 })
    .wp([16, 28.6, 36.5], { v: 6 }).wp([11.5, 27.8, 37.4], { v: 7.5, r: 1.6 }).wp([7, 26.4, 41], { v: 7.5, r: 1.6 }).wp([5.6, 25, 46.5], { v: 7.5, r: 1.6 }).wp([8, 23.8, 52], { v: 7.5, r: 1.6 }).wp([13.5, 22.8, 55.9], { v: 7.5, r: 1.6 }).wp([20, 22.2, 57], { v: 7, r: 1.4 }).wp([30, 22, 57], { v: 6.4 })
      .wp([36.6, 22, 57], { v: 6.8, r: 1.2 }).wp([41.8, 22, 57], { v: 6.8, r: 1.3 }).wp([47, 22, 57], { v: 6, r: 1.4 })
    .wp([54, 22, 60.6], { v: 5, r: 0.8, strict: true, gate: (s) => { const o = mover(s, 'plane'); return o.pose.p[0] < 54.4 && (beat(s, 10.5) > 0.9 || beat(s, 10.5) < 0.05); } })
    .wp([54, 22, 64.5], { v: 5, r: 0.8, on: 'plane', at: [0, 0.2, 0], gate: (s) => mover(s, 'plane').pose.p[0] > 74.3 })
    .wp([74.5, 16, 72.4], { v: 5.5, r: 1.2 })
    .wp([71.2, 16, 74.2], { v: 5, r: 0.8, gate: (s) => s.actors[3].p[2] > 78 || s.actors[3].p[2] < 60 || Math.abs(s.actors[3].p[0] - 65.5) > 2 })
    .wp([62.6, 16, 74.2], { v: 7, r: 0.8 }).wp([55, 16, 74.2], { v: 7 }).wp([48, 15.2, 74.2], { v: 8, r: 1.2 }).wp([37, 12.4, 74.2], { v: 6, r: 1.6 }).wp([31.2, 12.4, 74.2], { v: 5 });
  return b.build();
}
