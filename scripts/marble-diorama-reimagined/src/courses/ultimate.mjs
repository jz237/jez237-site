// Starglass (Ultimate): obsidian tiles adrift inside an antique orrery. See CONTRACT.md for the vocabulary.
import { CourseBuilder, spline, blinkState } from '../sim/builder.mjs';
import { TAU, lerp, smooth, norm, cross, clamp, sub, add, mul, len } from '../sim/math.mjs';

export default function ultimate() {
  const b = new CourseBuilder({
    id: 'ultimate', name: 'Starglass', classic: 'Ultimate', theme: 'starglass', blurb: 'Obsidian and starlight, adrift inside an antique orrery. Mind the gravity.',
    time: 96, par: { gold: 57, silver: 70, bronze: 86 }, spawn: [-1.6, 41, 0], baseY: null, thick: 1.1, slope: 1, camera: { dist: 41, pitch: 42 }, seed: 'starglass',
  });

  // ---- small vocabulary of this world ----
  /** Round dial with a clean rim (no seam, no centre pole): the unit square folded into a circle. */
  const dial = ({ cx, cz, r, y, n = 16, dish = 0, ...o }) => {
    b.patch({ mat: 'floor2', nu: n, nv: n, size: [2 * r, 2 * r], ...o, f: (u, v) => {
      const p = 2 * u - 1, q = 2 * v - 1; let R = 0, a = 0; if (p * p > q * q) { R = p; a = (Math.PI / 4) * (q / p); } else if (q) { R = q; a = Math.PI / 2 - (Math.PI / 4) * (p / q); }
      return [cx + Math.cos(a) * R * r, y - dish * (1 - R * R), cz + Math.sin(a) * R * r];
    } });
    return { cx, cz, r, y, n };
  };
  const DIR = { e: 0, s: 90, w: 180, n: 270 };
  /** Walkway from the rim of a dial to a straight edge `to` units from its centre. k = rim segments used. */
  const spoke = (D, side, { k = 8, to, w, y1 = D.y, off = 0, ...o }) => {
    const a = DIR[side] * Math.PI / 180, F = [Math.round(Math.cos(a)), Math.round(Math.sin(a))], S = [-F[1], F[0]], m = (Math.PI / 4) * (k / D.n);
    b.patch({ mat: D.y === y1 ? 'floor' : 'ramp', nu: 10, nv: k, size: [to - D.r, w], skirts: [0, 1, 1, 1], ...o, f: (u, v) => {
      const q = lerp(-m, m, v), fx = lerp(Math.cos(q) * D.r, to, u), sx = lerp(Math.sin(q) * D.r, off + (v - 0.5) * w, u); return [D.cx + F[0] * fx + S[0] * sx, lerp(D.y, y1, smooth(u)), D.cz + F[1] * fx + S[1] * sx];
    } });
  };
  /** Ribbon along a smooth curve. w(v) width, shape(s, v) extra height for s = -1 (left) .. 1 (right). */
  const ribbon = ({ pts, w, shape = null, nu = shape ? 10 : 2, res = 0.5, ...o }) => {
    const S = spline(pts), W = typeof w === 'function' ? w : () => w, nv = Math.ceil(S.length / res);
    b.patch({ mat: 'ramp', nu, nv, size: [W(0.5), S.length], ...o, f: (u, v) => { const { p, t } = S.at(v), r = norm([-t[2], 0, t[0]]), s = 2 * u - 1, h = W(v) / 2; return [p[0] + r[0] * s * h, p[1] + (shape ? shape(s, v) : 0), p[2] + r[2] * s * h]; } });
    return S;
  };
  /** Thin gold wire on little posts. Used sparingly. */
  const wire = (pts, o = {}) => { b.rail({ pts, r: 0.085, h: 0.46, ...o }); b.deco({ kind: 'posts', pts }); };
  const rim = (D, a0, a1, inset = 0.22) => wire(Array.from({ length: 1 + Math.ceil(Math.abs(a1 - a0) / 7) }, (_, k, n = Math.ceil(Math.abs(a1 - a0) / 7)) => { const a = lerp(a0, a1, k / n) * Math.PI / 180; return [D.cx + Math.cos(a) * (D.r - inset), D.y, D.cz + Math.sin(a) * (D.r - inset)]; }));
  const phase = (T, ph, t) => (((t / T + ph) % 1) + 1) % 1, mover = (s, id) => s.movers.find((o) => o.m.id === id);

  // 1. The dial: an astrolabe under your marble
  const D1 = dial({ cx: 0, cz: 0, r: 5, y: 40 }); rim(D1, 40, 320); b.deco({ kind: 'astrolabe', pos: [0, 40, 0] });
  // 2. First light: a slope, already without rails
  spoke(D1, 'e', { k: 10, to: 14, w: 5, y1: 38 });

  // 3. The pulse: tiles appear in a travelling wave. Run with the light.
  b.flat({ x: 14, z: -3, w: 3, d: 6, y: 38 }); const T = 4.2, wave = 0.5; // the light travels six units a second and both lanes glow together for a second and a half at a time: time to look, and to change your mind
 
  for (let i = 0; i < 5; i++) for (const [j, z] of [[0, 1.5], [1, -1.5]]) b.mover({ id: `pulse${i}${'ab'[j]}`, shape: { type: 'box', size: [2.94, 0.5, 2.94] }, pos: [18.5 + i * 3, 37.75, z], mat: 'accent', look: 'pulse', blink: { period: T, on: 0.86, warn: 0.7, phase: j * 0.5 - (i * wave) / T } });
  b.flat({ x: 32, z: -3, w: 3, d: 6, y: 38 });

  // 4. Dark matter on the prowl
  const D2 = dial({ cx: 43, cz: 0, r: 6.5, y: 38, n: 20 }); spoke(D2, 'w', { k: 10, to: 8, w: 6 }); rim(D2, 205, 325);
  b.actor({ kind: 'steelie', pos: [45.4, 38.55, -2.6], area: { x: 38.2, z: -4.8, w: 9.4, d: 9 }, speed: 5.2, shove: 3.6 });

  // 5a. Crumbling glass, straight on. It holds for a breath.
  spoke(D2, 's', { k: 8, to: 8, w: 4.4 });
  for (let k = 0; k < 4; k++) b.mover({ id: 'crumb' + k, shape: { type: 'box', size: [4.4, 0.5, 2.96] }, pos: [43 + [0.5, -0.5, 0.5, 0][k], 37.35 - k * 0.4, 9.5 + k * 3], mat: 'accent', look: 'crumble', crumble: { delay: 0.95, respawn: 3.5 } });
  // 5b. The long way round: solid, narrow, unguarded
  spoke(D2, 'e', { k: 4, to: 7.6, w: 2.4 });
  ribbon({ pts: [[50.6, 38, 0], [52.6, 38, 0], [57.4, 37.7, 4], [58.6, 37.2, 11], [56, 36.6, 18.5], [51, 36.1, 22.8], [48.6, 36, 23.2], [47, 36, 23.2]], w: 2.4, mat: 'ramp' });
  // landing terrace and first checkpoint
  b.flat({ x: 40, z: 20, w: 7, d: 11.7, y: 36 }); wire([[40.3, 36, 31.45], [46.75, 36, 31.45], [46.75, 36, 25]]);
  b.checkpoint({ box: { x: 40, y: 35.5, z: 20, w: 7, h: 4, d: 11 }, spawn: [43.5, 36.6, 25.5] });

  // 6. Ride a planet around the brass sun
  const O = [28, 27], orbit = 7, plan = 2.8, reach = orbit + plan + 0.08, PT = 12, planets = 4; // one every three seconds, and it lingers at both docks as if to let you on
  // The boarding side rises a little toward the brink, so that a marble left to wait rolls back instead of off.
  const dock = (sx, x1, w, lip = 0) => b.patch({ nu: 8, nv: 14, size: [Math.abs(x1 - O[0]) - reach, w], skirts: [1, 0, 1, 1], f: (u, v) => { const q = lerp(-0.5, 0.5, v); return [lerp(O[0] + sx * Math.cos(q) * reach, x1, u), 36 + lip * (1 - smooth(u)), lerp(O[1] + Math.sin(q) * reach, O[1] + (v - 0.5) * w, u)]; } });
  dock(1, 40, 9.4, 0.26); dock(-1, 15, 8);
  for (let k = 0; k < planets; k++) b.mover({ id: 'planet' + k, shape: { type: 'cyl', r: plan, h: 0.7 }, pos: [O[0], 35.65, O[1]], mat: 'accent', look: 'planet', motion: { type: 'orbit', r: orbit, period: PT, phase: k / planets, linger: 0.78 } });
  b.deco({ kind: 'orrery', pos: [O[0], 36, O[1]], orbit });
  b.flat({ x: 10, z: 23, w: 5, d: 8, y: 36 }); wire([[14.7, 36, 23.25], [10.4, 36, 23.25], [10.2, 36, 25.2]]); wire([[14.7, 36, 30.75], [10.4, 36, 30.75], [10.2, 36, 28.8]]);
  b.checkpoint({ box: { x: 10, y: 35.5, z: 23.5, w: 5, h: 4, d: 7 }, spawn: [13, 36.6, 27] });

  // 7. Wormhole
  const worm = [[10, 36, 27], [7.5, 35.9, 27], [2, 34.6, 28.8], [-1.2, 33, 33], [0.2, 31.4, 38], [5, 30, 40.8], [8, 29.6, 41], [10, 29.5, 41]];
  b.channel({ pts: worm, r: 1.5, profile: 'tube' }); b.deco({ kind: 'wormhole', pts: worm, r: 1.5 });
  b.checkpoint({ box: { x: 10, y: 29, z: 39, w: 1.6, h: 3, d: 4 }, spawn: [10.9, 30.1, 41] }); // where the tube lets go, out of reach of both holes

  // 8. Two little black holes in the pavement
  const W1 = [16, 43.4], W2 = [22, 38.6], y8 = 29.5, pit = (x, z, c) => { const d = Math.hypot(x - c[0], z - c[1]); return 1.9 / (1 + (d / 0.95) ** 3.2); };
  b.terrain({ x: 10, z: 36, w: 18, d: 10, res: 0.4, h: (x, z) => y8 - pit(x + 10, z + 36, W1) - pit(x + 10, z + 36, W2) });
  for (const c of [W1, W2]) { b.well({ pos: [c[0], y8 - 0.2, c[1]], r: 4.4, pull: 24, core: 0.95 }); b.deco({ kind: 'well', pos: [c[0], y8, c[1]] }); }

  // 9. The pulsar: walk behind the beam
  const D4 = dial({ cx: 39, cz: 41, r: 7, y: 28.4, n: 20 }); spoke(D4, 'w', { k: 12, to: 11, w: 6, y1: y8 });
  b.mover({ id: 'star', shape: { type: 'cyl', r: 1.1, h: 2.4, seg: 24 }, pos: [39, 29.6, 41], mat: 'metal', look: 'pulsar' });
  b.mover({ id: 'beam', shape: { type: 'bar', len: 12.6, w: 0.3, h: 0.36 }, pos: [39, 28.95, 41], mat: 'metal', look: 'beam', motion: { type: 'spin', speed: 1.05 } });
  spoke(D4, 'e', { k: 6, to: 9, w: 3 });

  // 10. Launch rings
  const S = [66, 50], land = [66 - 6.2, 23.1, 50 - 4.4]; b.launch({ box: { x: 46.6, y: 28.2, z: 39.4, w: 1.4, h: 2, d: 3.2 }, to: land, t: 1.35 }); b.deco({ kind: 'launch', from: [47.2, 28.9, 41], to: land, t: 1.35 });

  // 11. Saturn's ring: room to breathe. Stardust sprites are worth a second each.
  b.patch({ mat: 'floor2', nu: 5, nv: 48, size: [5.2, 21], f: (u, v) => { const a = lerp(188, 360, v) * Math.PI / 180, r = lerp(4.9, 10.1, u); return [S[0] + Math.cos(a) * r, 22.6, S[1] + Math.sin(a) * r]; } });
  b.deco({ kind: 'saturn', pos: [S[0], 22.6, S[1]] }); b.checkpoint({ box: { x: 55, y: 22, z: 38, w: 22, h: 4, d: 12 }, spawn: [66, 23.2, 42.5] });
  for (const [x, z] of [[64, 42.6], [70.5, 43.4]]) b.actor({ kind: 'mini', pos: [x, 22.6, z], area: { x: x - 1, z: z - 0.9, w: 2, d: 1.8 }, bonus: 1, speed: 1.2 });

  // 12. Three laser gates on the way down
  const lz = 50, lx = S[0] + 4.9; b.ramp({ x: lx, z: lz, w: 5.2, d: 17, y0: 22.6, y1: 17, dir: 'z' });
  const slope = (z) => lerp(22.6, 17, smooth((z - lz) / 17));
  for (const [z, left] of [[54.4, 1], [58.6, 0], [62.8, 1]]) { const w = 2.25, x = left ? lx : lx + 5.2 - w, y = slope(z); b.hazard({ box: { x, y: y - 0.3, z: z - 0.2, w, h: 2, d: 0.4 }, cause: 'laser' }); b.deco({ kind: 'laser', pos: [x, y, z], w, left }); }

  b.wind({ box: { x: lx, y: 16.5, z: 51, w: 5.2, h: 8, d: 13 }, force: [0, 0, 0] }); // still air: nobody comes back on this slope, rolling at a laser
  // 13. The slingshot: three quarters of an orbit around the black hole, closer and faster
  const H = [S[0] + 7.5 - 10.5, 67], hy = 13.2, sp = (v) => lerp(10.5, 6.6, smooth(v)), wide = (v) => lerp(2.6, 1.9, smooth(v * 1.6)), ease = (v) => smooth(v * 5) * smooth((1 - v) * 6);
  b.patch({ mat: 'accent', nu: 12, nv: 96, size: [4.4, 40], f: (u, v) => { const s = 2 * u - 1, a = v * 1.5 * Math.PI, r = sp(v) + s * wide(v); return [H[0] + Math.cos(a) * r, lerp(17, 14, smooth(v)) + (s > 0 ? 1.7 * s ** 2.2 : 0.42 * s * s) * ease(v), H[1] + Math.sin(a) * r]; } });
  const well = b.well({ pos: [H[0], hy, H[1]], r: 12, pull: 33, core: 2.5 }); b.deco({ kind: 'blackhole', pos: [H[0], hy, H[1]] });
  b.hazard({ box: { x: H[0] - 4.5, y: 6.5, z: H[1] - 4.5, w: 9, h: 5.7, d: 9 }, cause: 'void' }); // whatever slips past underneath has been swallowed too
  wire(Array.from({ length: 15 }, (_, k) => { const v = 0.01 + (k / 14) * 0.36, a = v * 1.5 * Math.PI, s = k ? 0.93 : 1.02, r = sp(v) - s * wide(v); return [H[0] + Math.cos(a) * r, lerp(17, 14, smooth(v)) + 0.42 * s * s * ease(v), H[1] + Math.sin(a) * r]; })); // a low wire on the inside, until you have found your speed
  { const inner = Array.from({ length: 6 }, (_, k) => { const v = 0.84 + (k / 5) * 0.16, a = v * 1.5 * Math.PI, s = 0.93, r = sp(v) - s * wide(v); return [H[0] + Math.cos(a) * r, lerp(17, 14, smooth(v)) + 0.42 * s * s * ease(v), H[1] + Math.sin(a) * r]; }); wire([...inner, [H[0] + 3.3, 14, inner[5][2]]]); } // and again at the way out, where a slow marble is drawn back in
  // a marble must never be put back on the orbit at rest (it would fall straight in): start again just above it.
  // The still air here only tells the simulation that this ground is not a safe place to remember.
  b.checkpoint({ box: { x: lx, y: 16.5, z: 64, w: 5.2, h: 3, d: 2.6 }, spawn: [lx + 2.7, 17.7, 65.4] }); b.wind({ box: { x: H[0] - 14, y: 8, z: H[1] - 10, w: 28, h: 9.2, d: 24 }, force: [0, 0, 0] });
  b.flat({ x: H[0], z: H[1] - 6.6 - 1.9, w: 3.4, d: 3.8, y: 14 });
  // the well keeps tugging during the flight, so aim off by exactly as much
  const from = [H[0] + 2.4, 14.5, H[1] - 6.6], comet = [84, 10.3, 61.5], ft = 1.75; let aim = comet.slice(); for (let q = 0; q < 6; q++) { const d = sub(aim, from); let p = from.slice(), v = [d[0] / ft, d[1] / ft + 14 * ft, d[2] / ft]; for (let t = 0; t < ft; t += 1 / 240) { const e = sub(well.pos, p), l = len(e); let a = [0, -28, 0]; if (l < well.r) a = add(a, mul(e, (well.pull * (1 - l / well.r) ** 1.2) / l)); v = add(v, mul(a, 1 / 240)); p = add(p, mul(v, 1 / 240)); } aim = add(aim, sub(comet, p)); }
  b.launch({ box: { x: H[0] + 2.2, y: 13.8, z: H[1] - 8.6, w: 1.2, h: 2.4, d: 4 }, to: aim, t: ft }); b.deco({ kind: 'launch', from, to: comet, t: ft, big: true });

  // 14. Down the comet's tail
  const tail = [[79.5, 9.8, 60.4], [83.5, 9.4, 61.4], [89, 8, 65.5], [90.5, 6.4, 72], [88, 4.6, 78.5], [86.6, 3.1, 84], [86.6, 2.8, 86]];
  ribbon({ pts: tail, w: (v) => lerp(9, 4.2, smooth(v * 1.15)), mat: 'channel', side: null, shape: (s, v) => 1.15 * Math.abs(s) ** 2.6 * smooth((1 - v) * 7) }); b.deco({ kind: 'comet', pts: tail });
  const D5 = dial({ cx: 86.6, cz: 92, r: 5, y: 2.8 }); spoke(D5, 'n', { k: 8, to: 6, w: 4.2 }); rim(D5, 0, 180);
  b.goal({ box: { x: 84.4, y: 2.3, z: 89.8, w: 4.4, h: 3, d: 4.4 }, look: 'star' });

  // crystals: on the way, on the long way, and on the lip of the black hole
  b.crystal([9.5, 39.9, 1.6], [58.4, 38, 11], [H[0] - 6.5, 15.5, H[1] - 1]);

  // autopilot
  const planetAt = (s, a, w) => s.movers.findIndex((o) => { if (!o.m.id.startsWith('planet')) return false; const x = phase(PT, o.m.motion[0].phase, s.t), d = ((x - a + 1.5) % 1) - 0.5; return d > -w && d < w * 0.2; }) >= 0;
  b.wp([5, 40, 0], { v: 7 }).wp([15.6, 38, 1.5], { v: 5, r: 0.9, gate: (s) => phase(T, 0, s.t) < 0.2 || phase(T, 0, s.t) > 0.97 }).wp([24, 38, 1.5], { v: 7.5 }).wp([33, 38, 1], { v: 7.5 }).wp([38.8, 38, 1.7], { v: 7 }).wp([42.6, 38, 5], { v: 6 })
    .wp([43, 38, 8.4], { v: 7 }).wp([43, 36.4, 19], { v: 8 }).wp([42.6, 36, 23.5], { v: 5 });
  return finishRoute();

  function finishRoute() {
    // board whichever planet comes next
    b.wp([38.9, 36, 26.6], { v: 5, r: 0.8, gate: (s) => { const k = [0, 1, 2, 3].find((q) => { const x = phase(PT, q / planets, s.t); return x > 0.93 && x < 0.995; }); if (k === undefined) return false; ride.on = 'planet' + k; return true; } });
    const ride = { p: [28, 36, 34], v: 7, r: 1.2, on: 'planet0', at: [0, 0.35, 0], gate: (s) => { const o = mover(s, ride.on), x = phase(PT, o.m.motion[0].phase, s.t); return x > 0.46 && x < 0.55; } }; b.path.push(ride);
    b.wp([15.6, 36, 27], { v: 6.5, r: 1.4 }).wp([11, 36, 27], { v: 6, r: 0.8 }).wp([7.5, 35.9, 27], { v: 7 }).wp([2, 34.6, 28.8], { v: 9.5, r: 1.8 }).wp([-1.2, 33, 33], { v: 9.5, r: 1.8 }).wp([0.2, 31.4, 38], { v: 9.5, r: 1.8 }).wp([5, 30, 40.8], { v: 9, r: 1.6 }).wp([10, 29.5, 41], { v: 6.5 })
      .wp([15.6, 29.5, 38.9], { v: 7, r: 1 }).wp([19, 29.5, 41], { v: 7, r: 1 }).wp([22.4, 29.5, 43.2], { v: 7, r: 1 }).wp([28.5, 29.4, 41.4], { v: 5.5 })
      .wp([32.6, 28.4, 41.6], { v: 4, r: 0.8, gate: (s) => { const a = (((1.05 * s.t) % Math.PI) + Math.PI) % Math.PI; return a > 0.42 && a < 0.85; } })
      .wp([35.2, 28.4, 45], { v: 5.4, r: 1 }).wp([39, 28.4, 46.4], { v: 5.4, r: 1 }).wp([43, 28.4, 44.8], { v: 5.6, r: 1 }).wp([45.4, 28.4, 41.6], { v: 6, r: 1 }).wp([47.4, 28.4, 41], { v: 7, r: 0.7 })
      .wp(land, { v: 6, r: 2.4 }).wp([66, 22.6, 42.5], { v: 8.5 }).wp([71.3, 22.6, 44.7], { v: 8 }).wp([73.6, 22.6, 49.6], { v: 7.5 })
      .wp([74.9, 21, 54.4], { v: 7, r: 0.8 }).wp([72.1, 19.7, 58.6], { v: 7, r: 0.8 }).wp([74.7, 17.9, 62.8], { v: 7, r: 0.8 }).wp([73.4, 17, 67], { v: 8.5 });
    for (let k = 1; k <= 8; k++) { const v = k / 8, a = v * 1.5 * Math.PI, r = sp(v) + 0.25; b.wp([H[0] + Math.cos(a) * r, lerp(17, 14, smooth(v)), H[1] + Math.sin(a) * r], { v: 10, r: 1.8 }); }
    b.wp([H[0] + 3, 14, H[1] - 6.6], { v: 10, r: 0.9 }).wp(comet, { v: 7, r: 3 }).wp([89, 8, 65.5], { v: 9.5, r: 2 }).wp([90.5, 6.4, 72], { v: 10, r: 2 }).wp([88, 4.6, 78.5], { v: 10, r: 2 }).wp([86.6, 2.8, 86], { v: 8, r: 1.5 }).wp([86.6, 2.8, 92], { v: 6 });
    return b.build();
  }
}
