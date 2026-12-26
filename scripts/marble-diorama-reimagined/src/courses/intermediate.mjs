// Porcelain Tide: blue-and-white islands in a moving sea. The sea surface is at SEA; everything stands in it.
import { CourseBuilder } from '../sim/builder.mjs';
const TAU = Math.PI * 2, SEA = 1, BED = -0.3, INK = 2.3;

export default function intermediate() {
  const b = new CourseBuilder({
    id: 'intermediate', name: 'Porcelain Tide', classic: 'Intermediate', theme: 'porcelain', time: 88, grace: 18, par: { gold: 50, silver: 64, bronze: 74 },
    blurb: 'Delftware islands in a real sea. Surf the wave, mind the ink, trust the spoon.',
    spawn: [3, 28, 9], baseY: null, thick: 0.9, killY: SEA - 0.55, seaY: SEA, camera: { dist: 40, pitch: 41 },
  });
  // The sea bed only catches falling marbles, so they always reach the water. The theme draws the sea itself.
  b.patch({ mat: 'seabed', side: null, order: 1, f: (u, v) => [-1 + u * 82, BED, 3 + v * 88] });

  // ---- 1. Ship tableau: the start tray -------------------------------------------------------------------------
  b.flat({ x: 0, z: 4, w: 10, d: 10, y: 27, mat: 'tableau' }); b.edge({ x: 0, z: 4, w: 10, d: 10, y: 27, sides: 'nws' });
  b.ramp({ x: 10, z: 6, w: 8, d: 6, y0: 27, y1: 24 }); b.rail({ pts: rampLine(10, 18, 6.16, 27, 24) }); b.rail({ pts: rampLine(10, 18, 11.84, 27, 24) });
  // ---- 2. The china shop: stacked cups to smash through ----------------------------------------------------------
  b.flat({ x: 18, z: 4, w: 11, d: 10, y: 24 }); b.edge({ x: 18, z: 4, w: 11, d: 10, y: 24, sides: 'ne' });
  for (const [r, n] of [[0, 4], [1, 3], [2, 2], [3, 1]]) for (let k = 0; k < n; k++) b.prop({ shape: { type: 'cyl', r: 0.44, h: 0.74, seg: 14 }, pos: [21.6, 24 + 0.38 + r * 0.76, 9 + (k - (n - 1) / 2) * 0.98], density: 0.05, look: 'cup', mat: 'rail' });
  // ---- 3. Teapot spout: a swooping half pipe ---------------------------------------------------------------------
  b.channel({ pts: [[25.5, 24, 14], [25.5, 23.7, 15.6], [26.2, 22, 19.4], [29, 20.3, 23.2], [33, 19.25, 25], [36, 19, 25]], r: 1.6 });
  // ---- 4. The Wave -------------------------------------------------------------------------------------------------
  b.flat({ x: 36, z: 21, w: 5, d: 8, y: 19, mat: 'floor2' }); b.edge({ x: 36, z: 21, w: 5, d: 8, y: 19, sides: 'ns' });
  const N = 21, L = 10.5, T = 2.7, H = 0.52, y0 = 19, y1 = 17.5, K = TAU / L;
  for (let k = 0; k < N; k++) {
    const x = k + 0.5, ta = (q) => Math.min(1, q / 4, (N - q) / 4) * H, a = ta(x), da = (ta(x + 0.01) - ta(x - 0.01)) / 0.02, fall = (y1 - y0) / N;
    // height a*sin(p) with p = TAU(t/T - x/L); its slope is da*sin(p) - a*K*cos(p), which is again a sine: slats tilt to follow the swell
    b.mover({ id: 'wave' + k, shape: { type: 'box', size: [0.965, 0.6, 6] }, pos: [41 + x, y0 + fall * x - 0.31, 25], roll: Math.atan(fall) * 180 / Math.PI, mat: 'slat', look: 'slat', motion: [{ type: 'sine', by: [0, a, 0], period: T, phase: -x / L }, { type: 'swing', axis: 'z', amp: Math.atan(Math.hypot(da, a * K)), period: T, phase: -x / L + Math.atan2(-a * K, da) / TAU }] });
  }
  // ---- 5. Willow court: a breather ---------------------------------------------------------------------------------
  b.flat({ x: 62, z: 18, w: 11, d: 13, y: 17.4 }); b.edge({ x: 62, z: 18, w: 11, d: 13, y: 17.4, sides: 'ne' }); b.rail({ pts: [[62.16, 17.4, 28.4], [62.16, 17.4, 30.84], [63, 17.4, 30.84]] }); b.rail({ pts: [[69, 17.4, 30.84], [72.84, 17.4, 30.84]] });
  b.checkpoint({ box: { x: 62, y: 17, z: 18, w: 11, h: 4, d: 13 }, spawn: [66, 18.2, 26] });
  b.ramp({ x: 63, z: 31, w: 6, d: 7, y0: 17.4, y1: 15, dir: 'z' }); b.rail({ pts: rampLine(31, 38, 63.16, 17.4, 15, 'z') }); b.rail({ pts: rampLine(31, 38, 68.84, 17.4, 15, 'z') });
  // ---- 6. Ink terrace ------------------------------------------------------------------------------------------------
  b.flat({ x: 52, z: 38, w: 19, d: 12, y: 15, mat: 'inkfloor' }); b.edge({ x: 52, z: 38, w: 19, d: 12, y: 15, sides: 'es' }); b.rail({ pts: [[52.16, 15, 38.16], [63, 15, 38.16]] }); b.rail({ pts: [[69, 15, 38.16], [70.84, 15, 38.16]] }); b.rail({ pts: [[52.16, 15, 38.16], [52.16, 15, 42]] }); b.rail({ pts: [[52.16, 15, 46], [52.16, 15, 49.84]] });
  b.actor({ kind: 'ink', path: [[61.5, 15, 39.7], [61.5, 15, 48.3]], speed: INK, r: 1.25 });
  b.actor({ kind: 'ink', path: [[57, 15, 39.7], [57, 15, 48.3]], speed: INK, r: 1.25, phase: 0.42 });
  // ---- 7. Moon bridge: rises out of nothing, slat by slat -----------------------------------------------------------
  const M = 10, up = 3.6, MT = 8, late = 0.15, rest = 0.42, /* it stands for well over three seconds: enough to walk across, not to dawdle */ arch = (s) => 15 - s + 1.35 * Math.sin(Math.PI * s);
  for (let k = 0; k < M; k++) {
    const s0 = k / M, s1 = (k + 1) / M, ya = arch(s0), yb = arch(s1), len = Math.hypot(1, yb - ya);
    b.mover({ id: 'moon' + k, shape: { type: 'box', size: [len + 0.02, 0.5, 4] }, pos: [52 - k - 0.5, (ya + yb) / 2 - 0.27 - up, 44], roll: -Math.atan2(yb - ya, 1) * 180 / Math.PI, mat: 'moon', look: 'moon', fence: [-1, 1].map((s) => ({ size: [len + 0.02, 0.56, 0.16], at: [0, 0.55, s * 1.86] })), motion: { type: 'slide', by: [0, up, 0], period: MT, pause: rest, phase: -late - k * 0.012 } });
  }
  const go = 0.5 - rest, moonUp = (s) => { const x = (((s.t / MT - late) % 1) + 1) % 1; return x > rest / 2 + go * 0.75 && x < rest / 2 + go + 0.1; };
  // ---- 8. Fish court ---------------------------------------------------------------------------------------------------
  b.flat({ x: 30, z: 37, w: 12, d: 13, y: 14, mat: 'tableau2' }); b.rail({ pts: [[30.16, 14, 49.84], [36.05, 14, 49.84]] }); b.rail({ pts: [[37.95, 14, 49.84], [41.84, 14, 49.84]] }); b.rail({ pts: [[34, 14, 37.16], [41.84, 14, 37.16], [41.84, 14, 42]] }); b.rail({ pts: [[41.84, 14, 46], [41.84, 14, 49.84]] }); b.rail({ pts: [[30.16, 14, 46], [30.16, 14, 49.84]] });
  b.checkpoint({ box: { x: 30, y: 13.5, z: 37, w: 12, h: 4, d: 13 }, spawn: [38, 14.8, 43] });
  // risky shortcut: plates on tall vases, straight from the china shop down to the fish court
  const plates = [[19.9, 16.1], [19.3, 19.4], [19.6, 22.7], [20.7, 25.8], [22.4, 28.6], [24.6, 31.1], [27.2, 33.2], [30, 35]]; plates.forEach(([x, z], k) => { b.disc({ cx: x, cz: z, r: 1.72, y: 22.9 - k * 1.13, mat: 'plate', thick: 0.35, nv: 96 }); });
  b.crystal([20.7, 20.4, 25.8]);
  // ---- 9. Banked bend down to the harbour ------------------------------------------------------------------------------
  b.ramp({ x: 22, z: 40, w: 8, d: 6, y0: 10.5, y1: 14 });
  b.curve({ cx: 22, cz: 51, r0: 5, r1: 11, a0: 270, a1: 180, y0: 10.5, y1: 7, bank: 1.7 });
  b.ramp({ x: 11, z: 51, w: 6, d: 9, y0: 7, y1: 2.6, dir: 'z' }); b.rail({ pts: rampLine(51, 60, 11.16, 7, 2.6, 'z') });
  // ---- 10. Harbour and floating teacups ---------------------------------------------------------------------------------
  b.flat({ x: 9, z: 60, w: 10, d: 10, y: 2.6, mat: 'floor2' }); b.edge({ x: 9, z: 60, w: 10, d: 10, y: 2.6, sides: 'ws' }); b.rail({ pts: [[17, 2.6, 60.16], [18.84, 2.6, 60.16], [18.84, 2.6, 63]] }); b.rail({ pts: [[18.84, 2.6, 68], [18.84, 2.6, 69.84]] });
  const bob = { type: 'sine', by: [0, 0.08, 0], period: 3.3 };
  b.mover({ id: 'cup1', shape: { type: 'cyl', r: 2.15, h: 0.3 }, pos: [21.2, 2.31, 65.5], mat: 'saucer', look: 'teacup', motion: bob });
  b.mover({ id: 'cup2', shape: { type: 'cyl', r: 2.3, h: 0.3 }, pos: [25.75, 2.25, 65.5], mat: 'saucer', look: 'teacup', motion: [bob, { type: 'slide', by: [5.75, 0, 0], period: 5.6, pause: 0.26 }] });
  // ---- 11. The spoon ------------------------------------------------------------------------------------------------------
  b.flat({ x: 33.9, z: 60.5, w: 10, d: 10, y: 2.28 }); b.edge({ x: 33.9, z: 60.5, w: 10, d: 10, y: 2.28, sides: 'ns' });
  b.checkpoint({ box: { x: 33.9, y: 2, z: 60.5, w: 7, h: 3, d: 10 }, spawn: [36, 3, 65.5] });
  b.launch({ box: { x: 41, y: 2.2, z: 63.7, w: 2.6, h: 1.6, d: 3.6 }, to: [68.5, 10.7, 62], t: 1.95 });
  // ---- 12. The great bowl ---------------------------------------------------------------------------------------------------
  const G = { x: 72, z: 62, r: 8, y: 11, dish: 1.5 }, gap = 0.34;
  b.disc({ cx: G.x, cz: G.z, r: G.r, y: G.y, dish: G.dish, mat: 'bowl', side: null, nv: 128 });
  b.rail({ pts: Array.from({ length: 61 }, (_, k) => { const a = Math.PI / 2 + gap + (k / 60) * (TAU - gap * 2); return [G.x + Math.cos(a) * 7.86, G.y - 0.04, G.z + Math.sin(a) * 7.86]; }), h: 0.42, r: 0.2 });
  const lip = (u) => { const x = -2.6 + 5.2 * u; return [G.x + x, G.y, G.z + Math.sqrt(G.r ** 2 - x * x)]; };
  b.patch({ mat: 'ramp', nu: 8, nv: 16, f: (u, v) => { const a = lip(u), s = v * v * (3 - 2 * v); return [a[0], G.y - 1.6 * s, a[2] + (76 - a[2]) * v]; } });
  for (const u of [0.03, 0.97]) b.rail({ pts: Array.from({ length: 9 }, (_, k) => { const v = k / 8, a = lip(u), s = v * v * (3 - 2 * v); return [a[0], G.y - 1.6 * s, a[2] + (76 - a[2]) * v]; }) });
  // ---- 13. Dragon's tail: banked corkscrew ------------------------------------------------------------------------------------
  b.curve({ cx: 63.4, cz: 76, r0: 6, r1: 11.2, a0: 0, a1: 90, y0: 9.4, y1: 4.6, bank: 2, mat: 'scales' });
  // ---- 14. Spinning plate and home ----------------------------------------------------------------------------------------------
  b.mover({ id: 'susan', shape: { type: 'cyl', r: 3.7, h: 0.4 }, pos: [59.62, 4.33, 84.6], mat: 'plate', look: 'susan', motion: { type: 'spin', speed: 0.9 } });
  b.flat({ x: 44, z: 79.5, w: 11.85, d: 10, y: 4.45, mat: 'tableau3' }); b.edge({ x: 44, z: 79.5, w: 11.85, d: 10, y: 4.45, sides: 'nws' });
  b.goal({ box: { x: 45, y: 4, z: 82, w: 4.6, h: 3, d: 5.2 }, look: 'moongate' });

  // off the racing line: a lantern islet at the end of a narrow pier
  b.flat({ x: 36.1, z: 50, w: 1.8, d: 5, y: 14, mat: 'floor2' }); b.disc({ cx: 37, cz: 56.6, r: 2.1, y: 13.95, mat: 'plate', thick: 0.35, nv: 96 });
  b.crystal([37, 14.7, 56.9], [51.5, 18.95, 25]);

  // ---- what the floors stand on: thrown pots, drawn by the theme (pos = centre of the top, y = underside of the floor)
  const under = (style, x, y, z, r) => b.deco({ kind: 'stack', style, pos: [x, y, z], r });
  under('meiping', 5, 26.1, 9, 4.3); under('ginger', 23.5, 14, 8.6, 4.2); under('trumpet', 38.5, 18.1, 25, 2.7); under('ginger', 68, 16.5, 22, 3.8); under('bowls', 67.6, 16.5, 28.4, 2.6);
  under('bowls', 55.6, 14.1, 44, 3); under('gourd', 62, 14.1, 43.6, 3.1); under('baluster', 67.9, 14.1, 44.2, 3); under('gourd', 36, 13.1, 43.5, 4.8); under('bottle', 37, 13.6, 56.6, 1.5);
  under('cups', 25.6, 10.3, 43, 1.7); under('cups', 14.6, 6.5, 46.6, 1.7); under('trumpet', 14, 3, 55, 1.6); under('raft', 14, 1.7, 65, 5.6); under('raft', 38.9, 1.38, 65.5, 5.5); under('raft', 50, 3.55, 84.5, 5.7);
  under('cups', 72, 8.3, 74.4, 1.7); under('cups', 69.8, 5.5, 82, 1.7); under('foot', 59.62, 3.85, 84.6, 2.4);
  plates.forEach(([x, z], k) => under(['bottle', 'bottle2', 'bottle3'][k % 3], x, 22.55 - k * 1.13, z, 1.3));

  // ---------- autopilot: the main road ----------
  const near = (s, id) => s.movers.find((o) => o.m.id === id).pose.p, clear = (s, k, a, b) => { for (let t = a; t <= b; t += 0.1) { const q = (((s.actors[k].s + INK * t) % 17.2) + 17.2) % 17.2, z = 39.7 + (q < 8.6 ? q : 17.2 - q); if (Math.abs(z - 44) < 1.75) return false; } return true; };
  b.wp([7, 27, 9], { v: 7 }).wp([18, 24, 9], { v: 9 }).wp([23.4, 24, 9], { v: 9 }).wp([25.4, 24, 11], { v: 7 }).wp([25.5, 24, 14], { v: 5 }).wp([26.2, 22, 19.4], { v: 7 }).wp([29, 20.3, 23.2], { v: 7, r: 1.6 }).wp([33, 19.2, 25], { v: 7, r: 1.6 }).wp([39, 19, 25], { v: 6 })
    .wp([50, 18.4, 25], { v: 7, r: 1.8 }).wp([61, 17.5, 25], { v: 7, r: 1.8 }).wp([65.5, 17.4, 25.5], { v: 5 }).wp([66, 17.4, 31], { v: 6 }).wp([66, 15, 38], { v: 6 })
    .wp([65.6, 15, 43.4], { v: 5, r: 1.1, gate: (s) => clear(s, 0, 0.3, 1.2) && clear(s, 1, 1, 1.9) })
    .wp([53.6, 15, 44], { v: 7, r: 0.9, gate: moonUp }).wp([47, 15.8, 44], { v: 7, r: 1.4 }).wp([41, 14, 44], { v: 7 }).wp([34, 14, 43.2], { v: 6 }).wp([30, 14, 43], { v: 6 })
    .wp([22, 10.5, 43], { v: 7 }).wp([16.4, 9.5, 45.2], { v: 7 }).wp([14, 7, 51], { v: 6 }).wp([14, 2.6, 60], { v: 5 }).wp([14.6, 2.6, 64], { v: 4 }).wp([17.4, 2.6, 65.5], { v: 4, r: 0.9 }).wp([21.2, 2.5, 65.5], { v: 4, r: 0.8, gate: (s) => near(s, 'cup2')[0] < 25.85 })
    .wp([25.7, 2.4, 65.5], { v: 5, r: 0.9, on: 'cup2', at: [0, 0.15, 0], gate: (s) => near(s, 'cup2')[0] > 31.3 }).wp([36, 2.3, 65.5], { v: 5 }).wp([43, 2.3, 65.5], { v: 6 })
    .wp([72, 9.5, 63.5], { v: 4, r: 3 }).wp([72, 11, 70], { v: 5, r: 1.4 }).wp([72, 9.4, 76], { v: 5.5 }).wp([69.6, 7, 82.4], { v: 6, r: 1.4 }).wp([63.4, 4.6, 84.7], { v: 5 }).wp([59.6, 4.5, 84.6], { v: 5 }).wp([53, 4.4, 84.6], { v: 5 }).wp([47, 4.4, 84.6], { v: 4 });
  return b.build();
}
// Rail points that follow an eased ramp. dir 'x': from x0 to x1 at depth z; 'z': the same with x and z swapped.
function rampLine(s0, s1, across, y0, y1, dir = 'x') { return Array.from({ length: 13 }, (_, k) => { const t = k / 12, s = s0 + (s1 - s0) * t, y = y0 + (y1 - y0) * t * t * (3 - 2 * t); return dir === 'x' ? [s, y, across] : [across, y, s]; }); }
