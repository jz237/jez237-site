// The Upside-Down Sweetshop. Everything you know is wrong: marbles roll UPHILL by themselves, ridges are safe,
// hollows throw you out, and the start is the lowest point of the course.
// Three terraces, each higher and further from the camera than the last:
//   row 1 (z 60..76) runs toward -x, row 2 (z 33..44) back toward +x, row 3 (z 5..22) toward -x again, then the helix and the cake.
// Texture convention for this course: on every sloping piece uv = (across, distance travelled uphill), so the
// theme can draw chevrons that point the way the marble wants to go.
import { CourseBuilder } from '../sim/builder.mjs';
import { smooth, lerp, clamp } from '../sim/math.mjs';

const TAU = Math.PI * 2;
export default function silly() {
  const b = new CourseBuilder({
    id: 'silly', name: 'The Upside-Down Sweetshop', classic: 'Silly', theme: 'sweetshop', time: 90, grace: 25, slope: -1, baseY: 0, killY: 1.2,
    blurb: 'Everything you know is wrong. Marbles roll uphill, ridges are safe, and the way out is up.',
    par: { gold: 57, silver: 69, bronze: 80 }, spawn: [74.5, 5, 68], spawn2: [74.5, 5, 65.6], camera: { dist: 40, pitch: 41 },
  });

  // ---- helpers ----
  const guard = (f, n = 20, o = {}) => b.rail({ pts: Array.from({ length: n + 1 }, (_, k) => f(k / n)), ...o });
  // slope along x or z; y0 at the min end, y1 at the max end; uv.y grows uphill
  const slope = ({ x, z, w, d, y0, y1, dir = 'x', rails = true, h = null, ...o }) => {
    const L = dir === 'x' ? w : d, H = h || ((t) => lerp(y0, y1, smooth(t))), up = y1 > y0 ? 1 : -1, n = Math.max(8, Math.ceil(L * 2.5));
    const f = (u, v) => [x + u * w, H(dir === 'x' ? u : v), z + v * d];
    b.patch({ mat: 'ramp', nu: dir === 'x' ? n : 1, nv: dir === 'x' ? 1 : n, size: [w, d], uv: (u, v) => { const t = dir === 'x' ? u : v, a = dir === 'x' ? v * d : u * w; return [a - (dir === 'x' ? d : w) / 2, up > 0 ? t * L : (1 - t) * L]; }, ...o, f });
    if (rails) for (const e of [0, 1]) guard((t) => { const i = 0.16, p = dir === 'x' ? f(t, e) : f(e, t); if (dir === 'x') p[2] += e ? -i : i; else p[0] += e ? -i : i; return p; });
  };

  // ---- 1. Biscuit tray: nothing happens until you touch the bottom of the hill ----
  b.flat({ x: 67, z: 62, w: 11, d: 12, y: 4 });
  b.edge({ x: 67, z: 62, w: 11, d: 12, y: 4, sides: 'nse' });
  b.rail({ pts: [[67.16, 4, 62.2], [67.16, 4, 64.3]] }); b.rail({ pts: [[67.16, 4, 71.7], [67.16, 4, 73.8]] });
  b.actor({ kind: 'mini', pos: [69.5, 4, 64], area: { x: 68, z: 63, w: 4, d: 10 } });

  // ---- 2. The first wrong hill ----
  slope({ x: 57, z: 64.5, w: 10, d: 7, y0: 6.6, y1: 4 });

  // ---- 3. Gumdrop garden: hills pull, hollows push ----
  const hills = [[53, 64.2, 3, 1.15], [52.6, 72.2, 3, 1.15], [47.4, 68, 3.5, 1.5], [44.2, 73, 2.5, 0.95], [44.2, 63, 2.5, 0.95]];
  b.terrain({ x: 41, z: 60, w: 16, d: 16, res: 0.34, h: (lx, lz) => { let y = 6.6; for (const [hx, hz, r, h] of hills) { const q = ((lx + 41 - hx) ** 2 + (lz + 60 - hz) ** 2) / (r * r); if (q < 1) y += h * (1 - q) ** 2; } return y; } });
  b.edge({ x: 41, z: 60, w: 16, d: 16, y: 6.6, sides: 'ns' });
  for (const x of [41.16, 56.84]) for (const [a, c] of [[60.2, x < 50 ? 65.3 : 64.4], [x < 50 ? 70.7 : 71.6, 75.8]]) b.rail({ pts: [[x, 6.6, a], [x, 6.6, c]] });
  for (const [x, z] of [[55, 61.5], [49, 74], [50, 62], [43, 67], [46, 71.4]]) b.actor({ kind: 'mini', pos: [x, 6.6, z], area: { x: x - 1.5, z: z - 1, w: 3, d: 2 } });

  // ---- 4. Swiss roll: a bare ridge that will not let you fall ----
  const roll = (u, v) => [41 - 16 * v, lerp(6.6, 8.2, smooth(v)) - 1.15 * (2 * u - 1) ** 2 * Math.min(1, Math.sin(Math.PI * v) * 1.7), 68 + (u - 0.5) * 5 + 1.9 * Math.sin(v * TAU) * Math.sin(Math.PI * v)];
  b.patch({ mat: 'channel', nu: 14, nv: 48, size: [5, 16], uv: (u, v) => [(u - 0.5) * 5, v * 16], f: roll });

  // ---- 5. Corner table ----
  b.flat({ x: 11, z: 60, w: 14, d: 14, y: 8.2, mat: 'floor2' });
  b.edge({ x: 11, z: 60, w: 14, d: 14, y: 8.2, sides: 'sw' });
  b.rail({ pts: [[24.84, 8.2, 60.2], [24.84, 8.2, 65.3]] }); b.rail({ pts: [[24.84, 8.2, 70.7], [24.84, 8.2, 73.8]] }); b.rail({ pts: [[22.2, 8.2, 60.16], [24.8, 8.2, 60.16]] });
  for (const [x, z] of [[13.5, 71], [21, 72], [14, 64]]) b.actor({ kind: 'mini', pos: [x, 8.2, z], area: { x: x - 1.6, z: z - 1.6, w: 3.2, d: 3.2 } });

  // ---- 6. Jelly steps ----
  b.flat({ x: 11, z: 56.8, w: 11, d: 3.2, y: 8.2, mat: 'bouncy' }); b.bouncePad({ box: { x: 11, y: 8.2, z: 56.8, w: 11, h: 1.1, d: 3 }, up: 14.6 });
  b.flat({ x: 9, z: 46.8, w: 15, d: 10, y: 11 });
  b.edge({ x: 9, z: 46.8, w: 15, d: 10, y: 11, sides: 'we' });
  b.actor({ kind: 'hopper', path: [[11, 11, 51], [14, 11, 51], [17, 11, 51], [20, 11, 51], [22.4, 11, 51]], hop: 0.85, height: 1.5 });
  b.flat({ x: 11, z: 43.8, w: 11, d: 3, y: 11, mat: 'bouncy' }); b.bouncePad({ box: { x: 11, y: 11, z: 43.8, w: 11, h: 1.1, d: 2.8 }, up: 14.6 });

  // ---- 7. Tea table: breathing space and first checkpoint ----
  b.flat({ x: 8, z: 32.8, w: 16, d: 11, y: 13.8, mat: 'floor2' });
  b.edge({ x: 8, z: 32.8, w: 16, d: 11, y: 13.8, sides: 'wn' });
  b.rail({ pts: [[23.84, 13.8, 33], [23.84, 13.8, 35.6]] }); b.rail({ pts: [[23.84, 13.8, 41.4], [23.84, 13.8, 43.6]] });
  b.checkpoint({ box: { x: 8, y: 13.8, z: 32.8, w: 16, h: 4, d: 11 }, spawn: [16, 14.8, 38.4] });
  for (const [x, z] of [[11, 35.5], [20.5, 35]]) b.actor({ kind: 'mini', pos: [x, 13.8, z], area: { x: x - 2, z: z - 1.4, w: 4, d: 2.8 } });

  // ---- 8. Lollipop carousel ----
  const lolly = (id, x, z, speed, flavour) => b.mover({ id, shape: { type: 'cyl', r: 3.5, h: 0.6 }, pos: [x, 13.5, z], mat: 'accent', motion: { type: 'spin', speed }, look: 'lollipop' + flavour });
  lolly('lolly1', 27.6, 38.5, 0.75, 0); lolly('lolly2', 34.4, 36.4, -0.75, 1); lolly('lolly3', 41.2, 38.5, 0.75, 2);
  b.flat({ x: 44.8, z: 32.8, w: 7.2, d: 11, y: 13.8 });
  b.edge({ x: 44.8, z: 32.8, w: 7.2, d: 11, y: 13.8, sides: 'ns' });
  b.rail({ pts: [[44.96, 13.8, 33], [44.96, 13.8, 35.4]] }); b.rail({ pts: [[44.96, 13.8, 41.6], [44.96, 13.8, 43.6]] });
  b.rail({ pts: [[51.84, 13.8, 35.7], [51.84, 13.8, 37]] });

  //    a gobstopper on a liquorice lace swings under a candy-cane arch
  b.mover({ id: 'gob', shape: { type: 'hammer', r: 0.95, h: 1.5, arm: 4.4 }, pos: [48.6, 19.9, 38.3], mat: 'accent', motion: { type: 'swing', axis: 'x', amp: -0.78, period: 3.2 }, look: 'gobstopper' });
  b.deco({ kind: 'arch', pos: [48.6, 13.8, 38.3], span: 10.2, height: 6.1 });

  // ---- 9. The valley of common sense: normal gravity on the way down, silly gravity on the way up ----
  slope({ x: 52, z: 37.2, w: 8, d: 6.2, y0: 13.8, y1: 11.4, mat: 'metal' });
  slope({ x: 60, z: 37.2, w: 10, d: 6.2, y0: 11.4, y1: 15 });
  b.reverse({ box: { x: 51.4, y: 9, z: 36.8, w: 8.8, h: 8, d: 7 } });
  //    shortcut: a wafer finger straight across, with a crystal on it
  b.patch({ mat: 'accent', side: 'accent', base: null, thick: 0.55, nu: 30, nv: 1, size: [18, 1.8], uv: (u, v) => [u * 18, v * 1.8 - 0.9], f: (u, v) => [52 + 18 * u, lerp(13.8, 15, smooth(u)), 33.5 + 1.8 * v] });

  // ---- 10. Toffee terrace: sticky, so you can stop ----
  b.flat({ x: 70, z: 31, w: 4, d: 13, y: 15, mat: 'sticky' }); b.flat({ x: 74, z: 31, w: 6.4, d: 13, y: 15 });
  b.wall({ pts: [[80.2, 15, 31.2], [80.2, 15, 43.8], [70.2, 15, 43.8]], h: 0.9, t: 0.5 });
  b.rail({ pts: [[70.16, 15, 31.16], [71.9, 15, 31.16]] }); b.rail({ pts: [[78.1, 15, 31.16], [80, 15, 31.16]] });
  b.actor({ kind: 'mini', pos: [78, 15, 41.5], area: { x: 76, z: 40, w: 3.4, d: 3 } });

  // ---- 11. Liquorice conveyor and jump ----
  const kick = (t) => 15 + 2.6 * t ** 1.55;
  slope({ x: 72, z: 23, w: 6, d: 8, dir: 'z', y0: 17.6, y1: 15, h: (t) => kick(1 - t) });
  b.boost({ box: { x: 72.4, y: 15, z: 27.8, w: 5.2, h: 2.2, d: 1.8 }, dir: [0, 0.27, -1], speed: 12 });
  b.boost({ box: { x: 72.2, y: 16, z: 23, w: 5.6, h: 3, d: 1.5 }, dir: [0, 0.46, -1], speed: 14 }); // right at the lip: nothing done on the way up can spoil the jump

  // ---- 12. Marshmallow landing ----
  b.flat({ x: 66, z: 4, w: 14, d: 15.4, y: 17.2, mat: 'floor2' });
  b.wall({ pts: [[66.2, 17.2, 4.2], [79.8, 17.2, 4.2]], h: 1.1, t: 0.5 });
  b.edge({ x: 66, z: 4, w: 14, d: 15.4, y: 17.2, sides: 'e' });
  b.rail({ pts: [[66.16, 17.2, 4.6], [66.16, 17.2, 9.6]] }); b.rail({ pts: [[66.16, 17.2, 15.4], [66.16, 17.2, 19.2]] });
  //    a biscuit stick over nothing, with the daring crystal
  b.patch({ mat: 'accent', side: 'accent', base: null, thick: 0.5, nu: 1, nv: 1, size: [1.5, 7], uv: (u, v) => [v * 7, u * 1.5 - 0.75], f: (u, v) => [67.4 + 1.5 * u, 17.2, 19.4 + 7 * v] });
  for (const [x, z] of [[77.5, 7.5], [70, 7]]) b.actor({ kind: 'mini', pos: [x, 17.2, z], area: { x: x - 1.8, z: z - 1.6, w: 3.6, d: 3.2 } });

  b.mover({ id: 'turnstile', shape: { type: 'cross', r: 2.7, w: 0.5, h: 0.5 }, pos: [76, 17.72, 8.6], mat: 'accent', motion: { type: 'spin', speed: 1.3 }, look: 'turnstile' }); // level with the middle of a marble: any higher and it presses one down and drags it round for good

  // ---- 13. Wafers that do not last ----
  [0, 0.9, -0.5, -1.2, 0.3, 0.8].forEach((dz, k) => b.mover({ id: 'wafer' + k, shape: { type: 'box', size: [2.9, 0.5, 4.6] }, pos: [64.5 - k * 3, 16.95, 12.5 + dz], mat: 'accent', crumble: { delay: 0.95, respawn: 3.5 }, look: 'wafer' }));

  // ---- 14. Teeth on the counter, second checkpoint ----
  b.flat({ x: 33, z: 10, w: 15, d: 12, y: 17.2 });
  b.edge({ x: 33, z: 10, w: 15, d: 12, y: 17.2, sides: 'sw' });
  b.rail({ pts: [[36.8, 17.2, 10.16], [47.8, 17.2, 10.16]] }); b.rail({ pts: [[47.84, 17.2, 15.8], [47.84, 17.2, 21.8]] });
  b.checkpoint({ box: { x: 33, y: 17.2, z: 10, w: 14, h: 3, d: 12 }, spawn: [44, 18.2, 15] });
  b.actor({ kind: 'hopper', path: [[40.5, 17.2, 11.6], [40.5, 17.2, 14.4], [40.5, 17.2, 17.2], [40.5, 17.2, 20]], hop: 0.8, height: 1.4 });
  for (const [x, z] of [[45.5, 19.5], [36, 19.5]]) b.actor({ kind: 'mini', pos: [x, 17.2, z], area: { x: x - 1.8, z: z - 1.6, w: 3.6, d: 3.2 } });

  // ---- 15. The great candy helix: two and a quarter turns, all of them upward ----
  const C = [25.8, 10], turns = 2.25, wide = 3.6, y0 = 17.2, y1 = 30;
  const spin = (v) => { const s = clamp(v), k = 0.06, e = s < k ? (s * s) / (2 * k) : s > 1 - k ? 1 - k - (1 - s) ** 2 / (2 * k) + 0 : s - k / 2, y = lerp(y0, y1, clamp(e / (1 - k))); return { a: -v * turns * TAU, r: lerp(9, 6.3, v), y }; };
  const L = turns * TAU * 7.65, tilt = (v) => 0.4 * Math.min(1, v * 12, (1 - v) * 12);
  const hel = (u, v) => { const s = spin(v), r = s.r + (u - 0.5) * wide; return [C[0] + Math.cos(s.a) * r, s.y - (u - 0.5) * tilt(v), C[1] + Math.sin(s.a) * r]; };
  b.patch({ mat: 'glass', side: 'glass', base: null, thick: 0.62, nu: 4, nv: 260, size: [wide, L], uv: (u, v) => [(u - 0.5) * wide, v * L], f: hel });
  for (const u of [0.045, 0.955]) guard((t) => hel(u, t), 220);
  for (const v of [0.3, 0.52, 0.74]) { const p = hel(0.5, v); b.actor({ kind: 'mini', pos: p, area: { x: p[0] - 0.9, z: p[2] - 0.9, w: 1.8, d: 1.8 }, speed: 0.01 }); }
  b.hazard({ box: { x: 21, y: 8, z: 5.2, w: 9.6, h: 2.6, d: 9.6 }, cause: 'ink' }); // the sundae sauce far below

  // ---- 16. Bridge, last jelly, cake ----
  b.flat({ x: 14, z: 1.9, w: 11.8, d: 3.6, y: 30, base: null, thick: 0.8, mat: 'floor2' });
  b.edge({ x: 14, z: 1.9, w: 11.8, d: 3.6, y: 30, sides: 'ns' });
  b.flat({ x: 10.1, z: 1.9, w: 3.9, d: 3.6, y: 30, base: null, thick: 1.6, mat: 'bouncy' }); b.bouncePad({ box: { x: 10.1, y: 30, z: 1.6, w: 3.7, h: 1.1, d: 4.2 }, up: 15 });
  b.disc({ cx: 3.4, cz: 3.7, r: 7, y: 32.8, size: [7, 1e5] }); // the huge second size keeps the icing trim off the seam
  b.rail({ closed: false, pts: Array.from({ length: 41 }, (_, k) => { const a = 0.55 + (k / 40) * (TAU - 1.1); return [3.4 + Math.cos(a) * 6.8, 32.8, 3.7 + Math.sin(a) * 6.8]; }) });
  b.goal({ box: { x: 1.2, y: 32.4, z: 1.5, w: 4.4, h: 3, d: 4.4 }, look: 'cake' });

  b.crystal([47.4, 9.0, 68], [61, 15.4, 34.4], [68.15, 18.2, 25.4]);

  // ---- autopilot ----
  const teeth = (n) => (s) => s.actors.filter((a) => a.def.kind === 'hopper')[n];
  const clearOf = (n, ax, at, m = 2.4) => (s) => { const h = teeth(n)(s); return [0, 1, 2].every((j) => Math.abs(h.P[(h.k + j) % h.P.length][ax] - at) > m); };
  const bobAway = (s) => { const a = (t) => Math.sin((t / 3.2) * TAU) * 4.6 * 0.8, t = s.t; return [0.1, 0.3, 0.5, 0.7].every((d) => Math.abs(38.3 + a(t + d) - 39.6) > 1.7); };
  b.wp([67, 4, 68], { v: 9 }).wp([57, 6.6, 68], { v: 9 }).wp([52, 6.6, 68], { v: 8 }).wp([47.4, 8.1, 68], { v: 7.5 }).wp([41, 6.6, 68], { v: 7 });
  for (const v of [0.2, 0.4, 0.6, 0.8, 1]) b.wp(roll(0.5, v), { v: 7.5, r: 1 });
  b.wp([19, 8.2, 66.5], { v: 8 }).wp([16.5, 8.2, 62.5], { v: 7.5 }).wp([16.5, 8.2, 58], { v: 7, r: 1 }).wp([16.5, 11, 54.4], { v: 5, r: 1, gate: clearOf(0, 0, 16.5) }).wp([16.5, 11, 48], { v: 7.5 }).wp([16.5, 11, 45], { v: 7, r: 1 })
    .wp([17, 13.8, 40.5], { v: 7 }).wp([22.5, 13.8, 38.5], { v: 7 }).wp([27.6, 13.8, 38.2], { v: 7, r: 1 }).wp([34.4, 13.8, 36.7], { v: 7, r: 1 }).wp([41.2, 13.8, 38.2], { v: 7, r: 1 }).wp([46.4, 13.8, 39.6], { v: 6, r: 0.9, gate: bobAway }).wp([52, 13.8, 40.3], { v: 8 })
    .wp([60, 11.4, 40.3], { v: 10 }).wp([69, 15, 40.3], { v: 9 }).wp([73.4, 15, 38.4], { v: 7 }).wp([75, 15, 35], { v: 7 }).wp([75, 15, 30], { v: 10 }).wp([75, 17.6, 23.4], { v: 14, turbo: true })
    .wp([75, 17.2, 16.5], { v: 12, r: 2 }).wp([73.5, 17.2, 13], { v: 6 }).wp([71, 17.2, 12.6], { v: 7 }).wp([66, 17.2, 12.5], { v: 7 }).wp([61.5, 17.2, 13], { v: 7.5, r: 1 }).wp([55.5, 17.2, 11.8], { v: 7.5, r: 1 }).wp([49, 17.2, 13], { v: 7 })
    .wp([44.5, 17.2, 14.4], { v: 6, gate: clearOf(1, 2, 14.6) }).wp([37.2, 17.2, 14.8], { v: 8 }).wp([34.9, 17.2, 12.2], { v: 7.5 });
  for (let k = 1; k <= 30; k++) b.wp(hel(0.45, k / 30), { v: 10.4, r: 1.4 });
  b.wp([18, 30, 3.7], { v: 7 }).wp([12.8, 30, 3.7], { v: 7, r: 1 }).wp([3.4, 32.8, 3.7], { v: 6 });

  // ---- places for scenery ----
  b.deco({ kind: 'helixPole', pos: [C[0], 0, C[1]] });
  b.deco({ kind: 'sauce', pos: [C[0], 10, C[1]] });
  b.deco({ kind: 'cake', pos: [3.4, 32.8, 3.7] });
  return b.build();
}
