// Snowbound Junction, the seventh world: a model railway on a clear winter night, and the last train home.
// Reading order: Summit Halt > the slide > the turntable > the upper crossing > the coal tipple and its chute > the plow in the
// cutting > the frozen pond > the shunting yard > the lower crossing > Snowbound Junction > the night mail over the viaduct >
// the long gallery through the mountain > the ticket barriers > the buffers.
// Other roads: the signal gantry (over the upper line instead of across it) and the footway outside the viaduct (no train to wait for).
import { CourseBuilder, spline, cueAt } from '../sim/builder.mjs';
import { closedLine, timetable, vehiclePose } from '../sim/track.mjs';
import { TAU, lerp, smooth, norm, clamp } from '../sim/math.mjs';

// ---------- the railway: one closed line, one timetable, four little trains nine seconds apart ----------
export const LOW = 19, HIGH = 27, DECK = 1; // rail level along the front and along the back; a wagon floor is one unit over the rail, level with the platforms
const FRONT = 73, BACK = 24, WEST = -12, EAST = 74, CR = 12, BOW = 1.6;
/** The line as drawn on the baseboard, starting at the south-east bend and running west along the front, up the west side, east along the back and down again. */
const plan = () => {
  const P = [], put = (x, z) => P.push([x, 0, z]), line = (x0, z0, x1, z1) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 2); for (let k = 0; k < n; k++) put(lerp(x0, x1, k / n), lerp(z0, z1, k / n)); }, bend = (cx, cz, a) => { for (let k = 0; k < 10; k++) { const q = (a + 9 * k) * Math.PI / 180; put(cx + Math.cos(q) * CR, cz + Math.sin(q) * CR); } };
  line(EAST - CR, FRONT, WEST + CR, FRONT); for (const p of P) { const u = clamp((p[0] - 13) / 21); p[2] -= BOW * Math.sin(Math.PI * u) ** 2; } // the viaduct leans gently inward
  bend(WEST + CR, FRONT - CR, 90); line(WEST, FRONT - CR, WEST, BACK + CR); bend(WEST + CR, BACK + CR, 180); line(WEST + CR, BACK, EAST - CR, BACK); bend(EAST - CR, BACK + CR, 270); line(EAST, BACK + CR, EAST, FRONT - CR); bend(EAST - CR, FRONT - CR, 0);
  const L = [0]; for (let k = 1; k < P.length; k++) L.push(L[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][2] - P[k - 1][2])); const grade = (s, a, b) => { const u = clamp((s - a) / (b - a)), e = 0.12; return (u < e ? (u * u) / (2 * e) : u > 1 - e ? 1 - e - (1 - u) ** 2 / (2 * e) : u - e / 2) / (1 - e); }; // an even gradient with rounded ends
  return P.map((p, k) => [p[0], LOW + (HIGH - LOW) * (grade(L[k], 72, 139) - grade(L[k], 160, 244)), p[2]]);
};
export const LINE = closedLine(plan());
/** One train, nose first: length of each vehicle and how far its middle runs behind the nose. */
export const GAP = 0.3, CARS = (() => { let at = 0; return [['loco', 4.4], ['flatA', 4.8], ['flatB', 4.8], ['van', 3]].map(([kind, len]) => { const c = { kind, len, back: at + len / 2 }; at += len + GAP; return c; }); })();
export const TRAIN = CARS.at(-1).back + CARS.at(-1).len / 2, MID = (CARS[1].back + CARS[2].back) / 2; // whole length; the coupling between the two flat wagons
export const HEADWAY = 9, TRAINS = 4, BOARD = 42, ALIGHT = 6; // x of that coupling when the train stands at the Junction and at Viaduct Halt
export const TABLE = timetable({ length: LINE.length, period: HEADWAY * TRAINS, a: 4.2, stops: [{ s: LINE.near([BOARD, LOW, FRONT]) + MID, wait: 4.8 }, { s: LINE.near([ALIGHT, LOW, FRONT]) + MID, wait: 3 }], slow: [{ from: 20, to: 75, v: 8 }] });
export const ARRIVES = 26.4; // the race clock when a train first draws up at the Junction for somebody who has been quick
const lead = (k) => k * HEADWAY - ARRIVES;
/** Distance of the nose of train k along LINE at time t. LINE.at(noseAt(t, k) - back) is any point of that train. */
export const noseAt = (t, k) => TABLE.dist(t + lead(k));
/** Seconds since a train last drew up at the Junction (0 to HEADWAY), and which one it was. */
export const sinceCall = (t) => (((t - ARRIVES) % HEADWAY) + HEADWAY) % HEADWAY;
export const calling = (t) => { const n = Math.floor((t - ARRIVES) / HEADWAY); return (((-n) % TRAINS) + TRAINS) % TRAINS; };
const TRACK = 1.7; // half the width a train needs, with a little air
/** The two level crossings. in, out: when a train reaches and leaves the road, in seconds of its own timetable; the bells start WARN before that. */
export const WARN = 2.6, CROSSINGS = [['upper', 24, HIGH, BACK, 3], ['lower', 59.5, LOW, FRONT, 3]].map(([id, x, y, z, half]) => { const s = LINE.near([x, y, z]), t0 = TABLE.time(s - half), t1 = TABLE.time(s + half + TRAIN), len = (((t1 - t0) % TABLE.period) + TABLE.period) % TABLE.period, on = (((t0 + ARRIVES) % HEADWAY) + HEADWAY) % HEADWAY; return { id, pos: [x, y, z], half, in: on, len }; });
/** Where crossing c stands at time t: seconds until the next train is on the road (negative while it is). Bells and red lamps: from WARN before until it has gone. */
export const crossing = (c, t) => { const x = (((t - c.in) % HEADWAY) + HEADWAY) % HEADWAY; return x < c.len ? x - c.len : HEADWAY - x; };
export const ringing = (c, t) => crossing(c, t) < WARN;

export const TABLE_TURN = { x: 24, z: 3.5, y: 30.5, r: 5.35, half: 5.25, period: 3.4, move: 0.32, phase: 0.706 }; // the turntable: a quarter turn, then a rest, over and over
const T_Y = TABLE_TURN.y, H_Y = LOW + DECK;
export const TIPPLE = { x: 24, y: 27, z: 30.8, period: 3.8, shift: 0, cues: [[0, 0], [1.8, 0], [2.3, 1], [2.95, 1], [3.5, 0]], tilt: 0.6 };
export const PLOW = { x0: 45.4, x1: 53.6, z: 35, period: 5.6, pause: 0.12, phase: 0 };
export const YARD = [[64.6, 50.9, 0.06], [63.6, 54.1, 0.56], [62.4, 57.3, 0.06]].map(([x, z, phase]) => ({ x, z, phase, sway: 2.5, period: 5.2, len: 5.8 }));
export const BARRIERS = { period: 3.6, reach: 3.3 };

export default function express() {
  const b = new CourseBuilder({
    id: 'express', name: 'Snowbound Junction', theme: 'railway', music: 'railway', blurb: 'The last train home, on a cold clear night. Mind the bells, and mind the gap.',
    time: 97, grace: 25, par: { gold: 66, silver: 77, bronze: 88 }, spawn: [2.6, 34, 3.5], spawn2: [2.6, 34, 5.2], baseY: null, thick: 1.4, killY: 5, camera: { dist: 41, pitch: 41 },
  });
  const deep = { base: 0 }, rail = (...pts) => b.rail({ pts });
  // ---- small vocabulary of this world ----
  /** Rectangle whose side toward a round hole follows the rim. */
  const bite = ({ x, z, w, d, y, side, cx, cz, r, dip = 0, ...o }) => b.patch({ size: [w, d], nu: side === 'n' ? 24 : 6, nv: side === 'n' ? 6 : 24, ...o, f: (u, v) => { const px = x + u * w, pz = z + v * d; if (side === 'n') return [px, y, lerp(cz + Math.sqrt(Math.max(0, r * r - (px - cx) ** 2)), z + d, v)]; const e = Math.sqrt(Math.max(0, r * r - (pz - cz) ** 2)); return side === 'e' ? [lerp(x, cx - e, u), y - dip * (1 - smooth(u)), pz] : [lerp(cx + e, x + w, u), y, pz]; } });
  /** Ribbon along a smooth curve: w(v) wide, shape(s, v) extra height for s = -1 (left) .. 1 (right). */
  const ribbon = ({ pts, w, shape = null, nu = shape ? 14 : 2, res = 0.45, ...o }) => { const S = spline(pts), W = typeof w === 'function' ? w : () => w, nv = Math.ceil(S.length / res), f = (u, v) => { const { p, t } = S.at(v), r = norm([-t[2], 0, t[0]]), s = 2 * u - 1, h = W(v) / 2; return [p[0] + r[0] * s * h, p[1] + (shape ? shape(s, v) : 0), p[2] + r[2] * s * h]; }; b.patch({ mat: 'ramp', nu, nv, size: [W(0.5), S.length], uv: (u, v, p) => [p[0], p[2]], ...o, f }); return f; };
  const trim = (f, u, a = 0, z = 1, n = 40) => b.rail({ pts: Array.from({ length: n + 1 }, (_, k) => f(u, lerp(a, z, k / n))) });

  /** Guard rail down a slope of the builder's own shape, so that it keeps its height over the floor. dir 'x' or 'z', at: the other coordinate. */
  const slide = (dir, at, a, z, y0, y1, n = 10) => rail(...Array.from({ length: n + 1 }, (_, k) => { const t = k / n, q = lerp(a, z, t), y = lerp(y0, y1, smooth(t)); return dir === 'x' ? [q, y, at] : [at, y, q]; }));

  // 1. Summit Halt: a quiet platform and a barrow-load of parcels in the way
  b.flat({ x: 0, z: 0, w: 10, d: 7, y: 33, ...deep }); rail([10, 33, 0.16], [0.16, 33, 0.16], [0.16, 33, 6.84], [10, 33, 6.84]);
  for (const [x, z, s, y = 0] of [[7, 2.1, 0.6], [7, 2.8, 0.55], [7, 3.5, 0.6], [7, 4.2, 0.55], [7, 4.9, 0.6], [7, 2.45, 0.5, 0.52], [7, 3.15, 0.5, 0.52], [7, 3.85, 0.5, 0.52], [7, 4.55, 0.5, 0.52]]) b.prop({ shape: { type: 'box', size: [s, s * 0.85, s * 1.1] }, pos: [x, 33.01 + s * 0.43 + y, z], yaw: (z * 47) % 20 - 10, density: 0.06, friction: 0.35, look: 'parcel' });
  // 2. The slide
  b.ramp({ x: 10, z: 1, w: 6, d: 5, y0: 33, y1: 30.26, ...deep });
  // 3. The turntable: it lines up with the road in, then with the two roads out
  const T = TABLE_TURN, mouth = (half) => Math.asin(half / T.r) * 180 / Math.PI; // half angle of a road at the rim
  bite({ x: 16, z: 1, w: 8, d: 5, y: T.y, side: 'e', cx: T.x, cz: T.z, r: T.r, nu: 12, dip: 0.24, ...deep }); // the road rises a little toward the pit: a marble left to wait rolls back, not in
  for (const z of [1.16, 5.84]) { slide('x', z, 10, 16, 33, 30.26); rail([16, 30.26, z], [17.4, 30.38, z], [18.9, 30.5, z]); }
  bite({ x: 21.5, z: 8, w: 5, d: 1.5, y: T.y, side: 'n', cx: T.x, cz: T.z, r: T.r, ...deep }); bite({ x: 24, z: 1.6, w: 8, d: 3.8, y: T.y, side: 'w', cx: T.x, cz: T.z, r: T.r });
  for (const [a, z] of [[mouth(1.9), 90 - mouth(2.5)], [90 + mouth(2.5), 180 - mouth(2.5)], [180 + mouth(2.5), 360 - mouth(1.9)]]) { const at = (q, r) => { const g = q * Math.PI / 180; return [T.x + Math.cos(g) * r, T.y, T.z + Math.sin(g) * r]; }; b.patch({ mat: 'wall', nu: 1, nv: Math.ceil((z - a) / 4), size: [0.6, (z - a) / 180 * Math.PI * T.r], f: (u, v) => at(lerp(a, z, v), T.r + u * 0.6) }); b.rail({ pts: Array.from({ length: Math.ceil((z - a) / 6) + 1 }, (_, k, n = Math.ceil((z - a) / 6)) => at(lerp(a + 0.6, z - 0.6, k / n), T.r + 0.2)) }); }
  b.mover({ id: 'turntable', shape: { type: 'bar', len: T.half * 2, w: 3, h: 0.44 }, pos: [T.x, T.y - 0.22, T.z], mat: 'metal', look: 'turntable', motion: { type: 'step', axis: 'y', steps: 4, period: T.period, move: T.move, phase: T.phase }, fence: [-1, 1].map((s) => ({ size: [T.half * 2 - 0.3, 0.6, 0.2], at: [0, 0.5, s * 1.4] })) });
  // 4. The upper crossing: bells, lamps and two gates that swing shut toward you
  b.ramp({ x: 21.5, z: 9.5, w: 5, d: 6.5, y0: T.y, y1: HIGH, dir: 'z', ...deep }); b.flat({ x: 21, z: 16, w: 6, d: 12.5, y: HIGH, ...deep });
  for (const s of [-1, 1]) { slide('z', 24 + s * 2.34, 9.5, 15.95, T.y, HIGH); rail([24 + s * 2.34, T.y, 8.5], [24 + s * 2.34, T.y, 9.5]); rail([24 + s * 2.84, HIGH, 16.1], [24 + s * 2.84, HIGH, 22.1]); rail([24 + s * 2.84, HIGH, 25.9], [24 + s * 2.84, HIGH, 28.4]); }
  gates(CROSSINGS[0], 18.6, 2.45);
  // 5. The coal tipple: roll on, hold on, and be tipped into the chute. The beam only lets you under when the platform is down.
  const D = TIPPLE; b.mover({ id: 'tipple', shape: { type: 'box', size: [4.4, 0.5, 4.3] }, pos: [D.x, D.y - 0.25, D.z], mat: 'metal', look: 'tipple', motion: { type: 'cue', period: D.period, shift: D.shift, cues: D.cues, turn: -D.tilt, axis: 'z' }, fence: [{ size: [0.2, 0.7, 4.3], at: [-2.1, 0.55, 0] }, { size: [4.4, 0.7, 0.2], at: [0, 0.55, 2.05] }] });
  b.mover({ id: 'beam', shape: { type: 'box', size: [0.24, 0.8, 4.7] }, pos: [26.42, 27.5, D.z], mat: 'wall', look: 'beam' });
  const coal = [[25.4, 24.85, 30.8], [28, 24.6, 30.8], [32, 24, 31.7], [36, 23.55, 33.8], [39, 23.5, 34.9], [41, 23.5, 35]], tray = (v) => lerp(4.8, 3.4, smooth(v * 1.6)), trough = ribbon({ pts: coal, w: tray, mat: 'channel', side: null, shape: (s, v) => 1.35 * Math.abs(s) ** 3.4 * smooth((1 - v) * 9) });
  for (const u of [0, 1]) trim(trough, u);

  // the other road: along the signal gantry, over the line and the cutting, and down with a jump into the passing loop
  rail([29.6, T.y, 1.76], [31.8, T.y, 1.76]); b.deco({ kind: 'signpost', pos: [31.4, T.y, 0.9], yaw: 0 });
  const over = [[32, 30.5, 3.5], [34, 30.5, 3.5], [38.6, 30.6, 5.8], [43.2, 30.8, 11], [47.8, 31, 16.4], [52.4, 30.8, 21.8], [55, 29.8, 26], [55.4, 27.8, 29.8]], gantry = ribbon({ pts: over, w: (v) => lerp(3.8, 2.6, smooth(v * 6)), mat: 'accent', thick: 0.4 });
  trim(gantry, 0.06, 0.03, 0.42, 20); trim(gantry, 0.94, 0.03, 0.42, 20); trim(gantry, 0.06, 0.78, 0.96, 9); // railed round the bends, bare over the line
  // 6. The cutting and its plow: follow it in and overtake it in the passing loop, or wait there until it has gone by
  const C = 23.5, P = PLOW; b.flat({ x: 41, z: 31.2, w: 3, d: 7.4, y: C, ...deep }); b.flat({ x: 44, z: 33.2, w: 13, d: 3.6, y: C, ...deep }); b.flat({ x: 50.4, z: 30.4, w: 7, d: 2.8, y: C, ...deep });
  const snow = (...pts) => b.wall({ pts, h: 0.9, t: 0.5 }); snow([41, C, 36.95], [41, C, 38.8], [44.2, C, 38.8], [44.2, C, 37.05], [57.2, C, 37.05]); snow([41, C, 32.95], [41, C, 31.4]); snow([44.2, C, 31.2], [44.2, C, 32.95], [50.15, C, 32.95], [50.15, C, 30.2], [57.6, C, 30.2], [57.6, C, 32.5]);
  b.mover({ id: 'plow', shape: { type: 'box', size: [2.4, 1.5, 2.9] }, pos: [P.x0, C + 0.85, P.z], mat: 'metal', look: 'plow', motion: { type: 'slide', by: [P.x1 - P.x0, 0, 0], period: P.period, pause: P.pause, phase: P.phase } });
  // 7. The frozen pond: room to breathe, first checkpoint
  const O = { x: 64.5, z: 35, r: 5.6, R: 7 }; bite({ x: 57, z: 33.2, w: 2, d: 3.6, y: C, side: 'e', cx: O.x, cz: O.z, r: O.R, ...deep }); bite({ x: 61.9, z: 41, w: 5.2, d: 1.8, y: C, side: 'n', cx: O.x, cz: O.z, r: O.R, ...deep });
  b.patch({ mat: 'ice', nu: 16, nv: 16, size: [2 * O.r, 2 * O.r], side: null, f: (u, v) => { const p = 2 * u - 1, q = 2 * v - 1; let R = 0, a = 0; if (p * p > q * q) { R = p; a = (Math.PI / 4) * (q / p); } else if (q) { R = q; a = Math.PI / 2 - (Math.PI / 4) * (p / q); } return [O.x + Math.cos(a) * R * O.r, C, O.z + Math.sin(a) * R * O.r]; } });
  const bank = (a) => { const off = (c, h) => { let d = Math.abs(a - c) % TAU; if (d > Math.PI) d = TAU - d; return smooth((d - h) / 0.22); }; return off(Math.PI, 0.26) * off(Math.PI / 2, 0.38); };
  b.patch({ mat: 'floor2', nu: 6, nv: 96, size: [O.R - O.r, TAU * O.R], skirts: [0, 1, 0, 0], ...deep, uv: (u, v, p) => [p[0], p[2]], f: (u, v) => { const a = v * TAU, r = lerp(O.r, O.R, u); return [O.x + Math.cos(a) * r, C + 1.05 * u ** 1.6 * bank(a), O.z + Math.sin(a) * r]; } });
  for (const [a, z] of [[12, 62], [118, 160], [200, 372]]) b.rail({ h: 0.3, pts: Array.from({ length: Math.ceil((z - a) / 7) + 1 }, (_, k, n = Math.ceil((z - a) / 7)) => { const q = lerp(a, z, k / n) * Math.PI / 180, r = O.R - 0.16; return [O.x + Math.cos(q) * r, C + 1.05 * (1 - 0.16 / 1.4) ** 1.6 * bank(q % TAU), O.z + Math.sin(q) * r]; }) });
  b.checkpoint({ box: { x: 56.6, y: 23, z: 28, w: 15, h: 4, d: 15 }, spawn: [64.5, 24.2, 42] });
  for (const [x, z] of [[64.3, 30.7], [66.3, 31.2], [68.3, 31.7]]) b.prop({ shape: { type: 'cyl', r: 0.42, h: 1.3 }, pos: [x, C + 0.66, z], density: 0.06, look: 'snowman', yaw: x * 77 });
  for (const [x, z] of [[62.4, 32.2], [67.6, 38]]) b.actor({ kind: 'mini', pos: [x, C, z], area: { x: x - 1.3, z: z - 1.3, w: 2.6, d: 2.6 }, bonus: 1, look: 'robin' });
  // 8. The shunting yard: three wagons on three tracks, never quite still
  const S = 21; b.ramp({ x: 61.9, z: 42.8, w: 5.2, d: 4.7, y0: C, y1: S, dir: 'z', ...deep }); b.flat({ x: 59.5, z: 47.5, w: 10, d: 1.8, y: S, ...deep }); for (const x of [62.06, 66.94]) slide('z', x, 42.8, 47.5, C, S);
  YARD.forEach((q, k) => b.mover({ id: 'shunt' + k, shape: { type: 'box', size: [q.len, 0.5, 3.1] }, pos: [q.x, S - 0.25, q.z], mat: 'accent', look: 'shunter', motion: { type: 'sine', by: [q.sway, 0, 0], period: q.period, phase: q.phase } }));
  b.flat({ x: 56, z: 58.95, w: 11, d: 3.05, y: S, ...deep }); b.edge({ x: 56, z: 58.95, w: 11, d: 3.05, y: S, sides: 'we' }); rail([62.4, S, 61.84], [66.8, S, 61.84]); b.ramp({ x: 56.8, z: 62, w: 5.4, d: 4.6, y0: S, y1: LOW, dir: 'z', ...deep });
  b.checkpoint({ box: { x: 56, y: 20.5, z: 59, w: 11, h: 3, d: 3 }, spawn: [60, 21.6, 60.6] });
  // 9. The lower crossing
  b.flat({ x: 56.5, z: 66.6, w: 6, d: 15.4, y: LOW, ...deep }); for (const s of [-1, 1]) { slide('z', 59.5 + s * 2.54, 62, 66.5, S, LOW); rail([59.5 + s * 2.84, LOW, 66.7], [59.5 + s * 2.84, LOW, 71.1]); }
  rail([62.34, LOW, 74.9], [62.34, LOW, 81.84], [56.5, LOW, 81.84]); gates(CROSSINGS[1], 67.4, 2.45);
  // 10. Snowbound Junction: a long platform, second checkpoint, all aboard
  const H = LOW + DECK; b.ramp({ x: 53, z: 74.7, w: 3.5, d: 7.3, y0: H, y1: LOW, ...deep }); b.flat({ x: 34, z: 74.7, w: 19, d: 7.3, y: H, mat: 'floor2', ...deep }); b.flat({ x: 34, z: 71.2, w: 22.5, d: 3.5, y: LOW, mat: 'side', ...deep });
  slide('x', 81.84, 53, 56.5, H, LOW, 6); rail([53, H, 81.84], [34.16, H, 81.84], [34.16, H, 79.9]); rail([34.16, H, 77.1], [34.16, H, 74.86], [36.6, H, 74.86]); rail([47.6, H, 74.86], [53, H, 74.86]);
  b.checkpoint({ box: { x: 34, y: 19.5, z: 74.7, w: 19, h: 4, d: 7.3 }, spawn: [49.5, 20.6, 78.4] });
  for (const [x, z] of [[45, 80], [37.6, 80.2]]) b.actor({ kind: 'mini', pos: [x, H, z], area: { x: x - 2, z: z - 0.8, w: 4, d: 1.6 }, bonus: 1, look: 'robin' });
  // 11. The night mail. Two flat wagons with stakes along the far side; engine and van keep you in at the ends.
  for (let k = 0; k < TRAINS; k++) for (const c of CARS) { const flat = c.kind.startsWith('flat'), h = { loco: 2.2, van: 2.2 }[c.kind] || 0.72, top = flat ? DECK - 0.02 : 0.2 + h, m = { type: 'track', line: LINE, table: TABLE, lead: lead(k), back: c.back, bogie: c.len * 0.32, lift: top - h / 2 }, at = vehiclePose(LINE, noseAt(0, k) - c.back, m.bogie, m.lift).p;
    b.mover({ id: c.kind + k, shape: { type: 'box', size: [c.len, h, flat ? 3 : 2.5] }, pos: at, mat: flat ? 'accent' : 'metal', look: c.kind.replace(/[AB]$/, ''), motion: m, fence: flat ? [{ size: [c.len + 0.2, 0.9, 0.2], at: [0, h / 2 + 0.45, 1.42] }] : [] }).train = k; }
  // 12. Or walk: the footway round the outside of the piers, in the wind
  const walk = [[34, H, 78.5], [31.5, H, 78.5], [28.6, H, 80.6], [25.6, H, 82.6], [22, H, 82.4], [19, H, 80], [15.6, H - 0.03, 78.3], [13, H - 0.04, 78.3]], plank = ribbon({ pts: walk, w: (v) => lerp(2.8, 2.1, smooth(v * 5) * smooth((1 - v) * 5)), mat: 'floor', thick: 0.45 });
  trim(plank, 0.06, 0.02, 0.4, 14); trim(plank, 0.06, 0.74, 0.98, 9); trim(plank, 0.94, 0.6, 0.98, 14); b.rail({ pts: Array.from({ length: 13 }, (_, k) => { const a = (-10 + k * 200 / 12) * Math.PI / 180; return [24.3 + Math.cos(a) * 1.44, H, 85 + Math.sin(a) * 1.44]; }) }); b.disc({ cx: 24.3, cz: 85, r: 1.6, y: H, thick: 0.45, mat: 'floor2', size: [1.6, 1e5] });
  b.wind({ box: { x: 14, y: 19, z: 76, w: 9, h: 5, d: 11 }, force: [0, 0, 6.5], period: 3.6, on: 0.36, phase: 0 }); b.wind({ box: { x: 23, y: 19, z: 76, w: 9, h: 5, d: 11 }, force: [0, 0, 6.5], period: 3.6, on: 0.36, phase: 0.5 });
  // 13. Viaduct Halt, third checkpoint, and the long gallery through the mountain
  b.flat({ x: -1, z: 74.7, w: 14, d: 7.3, y: H - 0.04, mat: 'floor2', ...deep }); const V = H - 0.04; rail([12.84, V, 79.9], [12.84, V, 81.84], [7.9, V, 81.84]); rail([3.1, V, 81.84], [-0.84, V, 81.84], [-0.84, V, 74.86]); rail([12.84, V, 74.86], [12.84, V, 76.9]);
  b.checkpoint({ box: { x: -1, y: 19.5, z: 74.75, w: 14, h: 4, d: 7.2 }, spawn: [6, 20.6, 78.4] });
  const deepRun = [[5.5, V, 82], [5.6, V - 0.5, 84.4], [7.8, 18, 88.8], [13, 15.9, 92], [20, 13.6, 92.6], [28, 11.4, 91.2], [35, 10.2, 90], [38, 10, 90], [40, 10, 90]], gallery = ribbon({ pts: deepRun, w: (v) => lerp(4.8, 4.2, smooth(v * 3)), mat: 'channel', side: null, shape: (s, v) => 1.4 * Math.abs(s) ** 3 * smooth(v * 9) * smooth((1 - v) * 9) }); for (const u of [0, 1]) trim(gallery, u, 0, 1, 60);
  // 14. The terminus: tickets, please. Two barriers swing across in turn, then the buffers.
  b.flat({ x: 40, z: 86, w: 16, d: 8, y: 10, ...deep }); rail([40.16, 10, 87.7], [40.16, 10, 86.16], [55.84, 10, 86.16], [55.84, 10, 93.84], [40.16, 10, 93.84], [40.16, 10, 92.3]);
  [[44.4, 87.2, 1, 0], [48.6, 92.8, -1, 0.5]].forEach(([x, z, s, phase], k) => { b.mover({ id: 'post' + k, shape: { type: 'cyl', r: 0.45, h: 1.3 }, pos: [x, 10.64, z], mat: 'metal', look: 'ticketPost' }); b.mover({ id: 'barrier' + k, shape: { type: 'box', size: [0.34, 0.5, BARRIERS.reach] }, pos: [x, 10.62, z + s * BARRIERS.reach / 2], mat: 'accent', look: 'ticketBarrier', motion: { type: 'cue', period: BARRIERS.period, shift: phase * BARRIERS.period, cues: [[0, 0], [1.1, 0], [1.8, 1], [2.9, 1], [3.6, 0]], axis: 'y', turn: s * Math.PI / 2, arm: [0, 0, s * BARRIERS.reach / 2] } }); });
  b.goal({ box: { x: 51.4, y: 9.6, z: 87.8, w: 3.4, h: 3, d: 4.4 }, look: 'buffers' });

  b.crystal([67.8, 24.3, 37], [50.1, 31.8, 19.1], [24.3, 20.9, 85]);
  scenery(b); route(b);
  return { ...b.build(), bounds: { min: [WEST - 3, 2, -2], max: [EAST + 3, 35, 96] }, crossings: CROSSINGS };

  /** Two leaves that hang back along the road and close toward the waiting marble, so nobody is ever pushed under a train. */
  function gates(c, z, len) {
    const x = c.pos[0], y = c.pos[1], shut = WARN - 0.9; // the leaves are shut this long before the train, and their cues run from that moment
    for (const s of [-1, 1]) b.mover({ id: `gate_${c.id}${s < 0 ? 'A' : 'B'}`, shape: { type: 'box', size: [len, 0.95, 0.14] }, pos: [x + s * (2.5 - len / 2), y + 0.62, z], mat: 'wall', look: 'gate', motion: { type: 'cue', period: HEADWAY, shift: shut - c.in, cues: [[0, 0], [shut + c.len + 0.1, 0], [shut + c.len + 0.8, 1], [HEADWAY - 0.75, 1]], axis: 'y', turn: s * Math.PI / 2, arm: [-s * len / 2, 0, 0] } }).crossing = c.id;
    for (const s of [-1, 1]) b.deco({ kind: 'crossingSignal', pos: [x + s * 3.5, y, z - 0.4], yaw: 0, crossing: c.id });
  }
}

/** Places for the theme. yaw in degrees about +y, a front at yaw 0 looks toward +z. Nothing here stands between the camera (+x, +y, +z) and the road. */
function scenery(b) {
  const D = (kind, pos, o = {}) => b.deco({ kind, pos, ...o }), beside = (s, off) => { const { p, t } = LINE.at(s), l = Math.hypot(t[0], t[2]); return { pos: [p[0] - (t[2] / l) * off, p[1], p[2] + (t[0] / l) * off], yaw: Math.atan2(t[0], t[2]) * 180 / Math.PI }; }, S = (x, y, z) => LINE.near([x, y, z]);
  // the line: what carries it, by distance along LINE
  const cut = [S(-12, 21, 50), S(-1, 27, 24)]; D('viaduct', [23.5, LOW, 71.4], { from: S(35.5, LOW, 73), to: S(12, LOW, 73), arches: 5, foot: 5 }); D('trestle', [-12, 20, 58], { from: S(-1, LOW, 73), to: cut[0] }); D('tunnel', [-9, 24, 31], { from: cut[0], to: cut[1] }); D('embankment', [48, HIGH, 24], { from: cut[1], to: S(62, LOW, 73) });
  for (const [k, s] of cut.entries()) D('tunnelMouth', LINE.at(s).p, { s, yaw: Math.atan2(LINE.at(s).t[0], LINE.at(s).t[2]) * 180 / Math.PI + (k ? 0 : 180) }); D('mountain', [-15, 0, 28], { r: 17, h: 39 });
  for (const [s, off, watch] of [[S(6, 27, 24), -2.6, 'upper'], [S(72.6, 20, 66), 2.6, 'lower'], [S(33, LOW, 72.9), 2.6, 'depart']]) D('signal', beside(s, off).pos, { yaw: beside(s, off).yaw + 180, s, watch }); // semaphores: beside the line, facing the driver
  // the top: Summit Halt and the engine yard
  D('halt', [4.5, 33, -2.4], { yaw: 0, w: 7, d: 3.4 }); D('sign', [1, 33, -0.5], { yaw: 0, text: 'SUMMIT HALT' }); D('lamp', [9.2, 33, -0.5]); D('lamp', [-0.6, 33, 6.2]); D('drift', [1, 33, 0.9], { scale: 0.8 });
  D('roundhouse', [24, T_Y, -8.5], { yaw: 0, w: 16, d: 9 }); D('pit', [24, T_Y, 3.5], { r: TABLE_TURN.r, depth: 3 }); D('signalBox', [31, HIGH, 18.6], { yaw: -90, h: 4.6, base: 12 }); D('coalHeap', [17.8, HIGH, 31], { r: 2.6 }); D('coalStage', [24, HIGH, 34.6], { yaw: 0, w: 5, d: 2.4 });
  // the cutting and the pond
  D('drift', [47, 23.5, 31.4], { scale: 1.6 }); D('drift', [42.4, 23.5, 39.8], { scale: 1.1 }); D('skateHut', [58.6, 23.5, 27.6], { yaw: 45 }); D('lanterns', [64.5, 26.6, 35], { r: 7.3, from: 185, to: 345 }); D('bench', [61, 23.5, 27.4], { yaw: 25 });
  // the Junction
  D('shedYard', [63.5, 21, 54.1], { tracks: YARD.map((q) => q.z), from: 56, to: 71 }); D('signalBox', [67, LOW, 65.6], { yaw: -90, h: 5, base: 0 }); D('station', [43.5, LOW, 66.2], { yaw: 0, w: 15, d: 6.4, clock: true }); D('sign', [43.5, H_Y - 0.9, 82.06], { yaw: 0, text: 'SNOWBOUND JUNCTION', flat: true });
  for (const x of [35, 49, 52.6]) D('lamp', [x, H_Y, 74.8]); D('waterTower', [29.5, 0, 64.5], { top: 27 }); D('luggage', [38, LOW, 70.3]); D('halt', [5, LOW, 68], { yaw: 0, w: 6, d: 3 }); D('sign', [10.4, H_Y - 0.85, 82.06], { yaw: 0, text: 'VIADUCT HALT', flat: true, h: 0.72 }); D('lamp', [-1.4, H_Y, 80]); D('lamp', [12.7, H_Y, 74.8]); // flat signs hang on the platform's front face
  // the valley behind the viaduct: a village round its church, a frozen river that runs out under the arches
  D('river', [23, 5, 60], { pts: [[30, 7, 34], [24, 6.4, 44], [27, 5.8, 54], [23, 5.2, 66], [24.5, 5, 78], [30, 4.8, 97]], w: 4.5 }); D('church', [14.5, 8, 52], { yaw: 35 });
  for (const [x, z, yaw, scale, seed] of [[7, 44, 60, 1, 1], [12, 39, 20, 0.9, 2], [18.5, 43, -15, 1.05, 3], [5.5, 53, 80, 0.95, 4], [9.5, 60, 100, 1, 5], [18, 60.5, 150, 0.9, 6], [33.5, 45, -40, 1.1, 7], [35.5, 52.5, -70, 0.95, 8], [33.5, 59, -100, 0.85, 9]]) D('house', [x, 8, z], { yaw, scale, seed }); D('bridge', [25.8, 7.2, 49], { yaw: 90 });
  // the gallery through the mountain and the end of the line
  D('gallery', [18, 14, 92], { pts: [[5.6, 19.5, 84.4], [7.8, 18, 88.8], [13, 15.9, 92], [20, 13.6, 92.6], [28, 11.4, 91.2], [35, 10.2, 90]], w: 4.4, open: 'south', from: 0.12, to: 0.86 }); D('terminus', [48, 10, 83.8], { yaw: 0, w: 15, d: 3, h: 7 }); D('bufferStop', [55.1, 10, 90], { yaw: -90 }); D('lamp', [41, 10, 85.4]); D('lamp', [55.4, 10, 85.4]); D('drift', [55, 10, 93], { scale: 0.7 });
  for (const [x, z, w, d, y, n, seed] of [[-10, -6, 9, 26, 14, 14, 11], [30, -6, 38, 22, 12, 34, 12], [66, 6, 14, 24, 12, 14, 13], [77, 34, 8, 42, 8, 16, 14], [-10, 42, 14, 28, 8, 12, 15], [38, 42, 16, 18, 10, 14, 16], [62, 78, 14, 14, 6, 9, 17], [-10, 86, 14, 10, 7, 8, 18]]) D('forest', [x + w / 2, y, z + d / 2], { area: { x, z, w, d }, n, seed }); // y: about where the snow lies
}

function route(b) {
  const mod = (x, n) => ((x % n) + n) % n, T = TABLE_TURN, D = TIPPLE, P = PLOW, at = (s, id) => s.movers.find((o) => o.m.id === id);
  // quarter turns made and seconds since the last one began; odd rests line up with the road in
  const turn = (t) => { const x = t / T.period + T.phase, k = Math.floor(x); return { along: mod(k + 1, 2) === 0, since: (x - k) * T.period }; }, still = T.move * T.period;
  const clear = (c, need) => (s) => { const x = crossing(c, s.t); return x > need && (x < HEADWAY - c.len - 0.75); };
  const plowX = (t) => { const o = { period: P.period, phase: P.phase, pause: P.pause }, T0 = o.period, x = mod(t / T0 + o.phase, 1), r = o.pause, g = 0.5 - r; const v = x < r / 2 || x >= 1 - r / 2 ? 0 : x < r / 2 + g ? smooth((x - r / 2) / g) : x < r * 1.5 + g ? 1 : 1 - smooth((x - r * 1.5 - g) / g); return P.x0 + (P.x1 - P.x0) * v; };
  const wagonX = (q, t) => q.x + q.sway * Math.sin((t / q.period + q.phase) * TAU), overlap = (i, j, d) => (s) => { const a = wagonX(YARD[i], s.t + d), c = wagonX(YARD[j], s.t + d); return Math.abs(a - c) < 3.4; };
  b.wp([5, 33, 3.5], { v: 7.5 }).wp([10, 33, 3.5], { v: 8 }).wp([15.6, 30.5, 3.5], { v: 6.5 })
    .wp([17.6, 30.5, 3.5], { v: 5.5, r: 0.8, gate: (s) => { const q = turn(s.t); return q.along && q.since > still - 0.15 && q.since < T.period - 0.95; } })
    .wp([24, 30.5, 3.5], { v: 7, r: 0.8, gate: (s) => { const q = turn(s.t); return !q.along && q.since > still - 0.08 && q.since < T.period - 0.7; } })
    .wp([24, 30.5, 9], { v: 7.5 }).wp([24, 27, 15.8], { v: 6.5 }).wp([24, 27, 17], { v: 6, r: 0.9, gate: clear(CROSSINGS[0], 1.9) }).wp([24, 27, 24], { v: 8 })
    .wp([24, 27, 27], { v: 6, r: 0.9 }).wp([23.6, 27, 30.8], { v: 5.5, r: 0.8, gate: (s) => cueAt(D, s.t) > 0.5 }).wp([26.5, 24.8, 30.8], { v: 6, r: 1.4 }).wp([32, 24, 31.7], { v: 8 }).wp([36, 23.5, 33.8], { v: 8 })
    .wp([42.6, 23.5, 34.9], { v: 6, r: 0.9, gate: (s) => { const x = plowX(s.t), going = plowX(s.t + 0.1) > x; return going ? x > 46 : x > 52.6; } })
    .wp([48.6, 23.5, 34.6], { v: 7, r: 1 }).wp([51.8, 23.5, 32.2], { v: 6.5, r: 1 }).wp([55.8, 23.5, 32.1], { v: 7, r: 1 }).wp([58.4, 23.5, 34.8], { v: 7, r: 1 })
    .wp([63, 23.5, 36.2], { v: 7, r: 1.6 }).wp([64.5, 23.5, 41], { v: 6, r: 1.2 }).wp([64.5, 21, 47.2], { v: 5.5 });
  // hop from wagon to wagon while they overlap
  YARD.forEach((q, k) => { if (!k) b.wp([64.5, 21, 48.4], { v: 5, r: 0.7, gate: (s) => Math.abs(wagonX(q, s.t + 0.35) - 64.5) < 1.9 }); b.wp([q.x, 21, q.z], { v: 6.5, r: 0.9, on: 'shunt' + k, at: [0, 0.25, 0], ...(k < 2 ? { gate: overlap(k, k + 1, 0.35) } : {}) }); });
  b.wp([61.4, 21, 60.4], { v: 6.5 }).wp([59.5, 19, 65.6], { v: 5.5, r: 1, gate: clear(CROSSINGS[1], 2.1) }).wp([59.5, 19, 73], { v: 8 }).wp([58, 19, 77.4], { v: 8 }).wp([53, 20, 77.8], { v: 8 }).wp([46, 20, 77.2], { v: 7.5 });
  const ride = { p: [24, 20, 71.6], v: 7, r: 1.4, on: 'flatA0', at: [0, 0.36, 0], gate: (s) => { const x = sinceCall(s.t) - (TABLE.calls[1].in - TABLE.calls[0].in); return mod(x, HEADWAY) > 0.05 && mod(x, HEADWAY) < 2.5 && at(s, ride.on).pose.p[0] < 16; } };
  b.wp([42.6, 20, 76.4], { v: 6, r: 0.9, gate: (s) => { const x = sinceCall(s.t); if (x > TABLE.calls[0].out - 1.1 || x < 0.02) return false; const k = calling(s.t); ride.on = (s.marbles[0].p[0] > BOARD ? 'flatB' : 'flatA') + k; return true; } }); b.path.push(ride);
  b.wp([6, 20, 77.6], { v: 6.5 }).wp([5.5, 20, 81.8], { v: 7.5 }).wp([5.8, 19.3, 84.8], { v: 9 }).wp([8, 17.9, 89], { v: 10 }).wp([13, 15.9, 92], { v: 10.4, r: 1.6 }).wp([20, 13.6, 92.6], { v: 10.4, r: 1.8 }).wp([28, 11.4, 91.2], { v: 10.4, r: 1.8 }).wp([36, 10.1, 90], { v: 9 }).wp([41, 10, 90], { v: 7 });
  b.wp([43, 10, 91.4], { v: 7 }).wp([46.6, 10, 90], { v: 7 }).wp([49.4, 10, 88.4], { v: 7 }).wp([53, 10, 90], { v: 6 });
}
