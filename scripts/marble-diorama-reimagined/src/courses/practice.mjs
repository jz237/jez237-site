// "First Light": a marble run the toymaker built out of what lay on the bench at dawn: painted blocks, a steel ruler,
// two pencils, a flat wagon, a seesaw plank, a xylophone. One unit is a 16 mm marble, so everything is at true scale.
//
//   1 start tray (30) > 2 first ramp > 3 domino hall (27), whose chain releases a wooden ball that races you to a bell
//   > 4 ramp and banked bend  (or: the steel ruler, straight down) > 5 washboard hills (21.5) > 6 the baize table, block town
//   > 7 bentwood half-pipe > 8 flat wagon across the gap (or: two pencils) > 9 seesaw > 10 the castle wall, to be smashed
//   > 11 the helter-skelter, one and a half turns round the block tower > 12 xylophone stairs > 13 the brass bell.
import { CourseBuilder } from '../sim/builder.mjs';
import { smooth, lerp } from '../sim/math.mjs';

export default function practice() {
  const b = new CourseBuilder({ id: 'practice', name: 'First Light', classic: 'Practice', theme: 'workbench', blurb: 'Dawn on the toymaker’s bench. Painted blocks, green baize and a very long queue of dominoes.', time: 72, grace: 12, par: { gold: 40, silver: 49, bronze: 58 }, spawn: [3.6, 31, 4.5], spawn2: [2.4, 31, 6.4], baseY: 0, killY: 0.7, camera: { dist: 39, pitch: 41 } });
  // ---- small local vocabulary ----
  const post = (x, y, z) => b.deco({ kind: 'post', pos: [x, y, z] });
  const rail = (pts, o = {}) => { b.rail({ pts, ...o }); let run = 0; pts.forEach((p, k) => { const q = pts[k - 1]; if (q) run += Math.hypot(p[0] - q[0], p[2] - q[2]); if (!q || run > 2.2 || k === pts.length - 1) { post(...p); run = 0; } if (q && pts.length < 4) { const L = Math.hypot(p[0] - q[0], p[2] - q[2]), n = Math.floor(L / 2.6); for (let i = 1; i <= n; i++) { const t = i / (n + 1); post(lerp(q[0], p[0], t), lerp(q[1], p[1], t), lerp(q[2], p[2], t)); } } }); };
  // a platform cut into slabs, like boards laid side by side; only the outer sides get skirts
  const slabs = ({ x, z, w, d, y, nx = 1, nz = 1, ...o }) => { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) b.flat({ x: x + (i * w) / nx, z: z + (j * d) / nz, w: w / nx, d: d / nz, y, skirts: [i === 0 ? 1 : 0, i === nx - 1 ? 1 : 0, j === 0 ? 1 : 0, j === nz - 1 ? 1 : 0], ...o }); };
  const slope = (o) => { b.ramp(o); const n = 12, i = 0.16; for (const s of [0, 1]) rail(Array.from({ length: n + 1 }, (_, k) => { const t = k / n, y = lerp(o.y0, o.y1, smooth(t)); return o.dir === 'z' ? [s ? o.x + o.w - i : o.x + i, y, o.z + t * o.d] : [o.x + t * o.w, y, s ? o.z + o.d - i : o.z + i]; })); };
  const arc = (cx, cz, r, a0, a1, y, n = 14) => Array.from({ length: n + 1 }, (_, k) => { const t = k / n, a = lerp(a0, a1, t) * Math.PI / 180; return [cx + Math.cos(a) * r, y(t), cz + Math.sin(a) * r]; });

  // 1. Start tray
  slabs({ x: 0, z: 0, w: 9, d: 9, y: 30, nx: 3 });
  rail([[9, 30, 0.16], [0.16, 30, 0.16], [0.16, 30, 8.84], [9, 30, 8.84]].slice(0, 2)); rail([[0.16, 30, 0.16], [0.16, 30, 8.84]]); rail([[0.16, 30, 8.84], [9, 30, 8.84]]);
  // 2. First ramp
  slope({ x: 9, z: 1, w: 8, d: 7, y0: 30, y1: 27 });
  rail([[9, 30, 0.16], [9, 30, 1]], { r: 0.13 }); rail([[9, 30, 8], [9, 30, 8.84]], { r: 0.13 });
  // 3. Domino hall
  slabs({ x: 17, z: 0, w: 16, d: 11, y: 27, nx: 4, mat: 'floor2' });
  rail([[17.16, 27, 0.16], [32.84, 27, 0.16]]); rail([[17.16, 27, 0.16], [17.16, 27, 1]]); rail([[17.16, 27, 8], [17.16, 27, 10.84], [18.5, 27, 10.84]]); rail([[20.4, 27, 10.84], [25, 27, 10.84]]); rail([[32.84, 27, 0.16], [32.84, 27, 8.6]]);
  { // the queue: starts in your way, curls behind you along the back wall, down the far side and nudges a waiting ball
    const pts = [[20.2, 4.5], [21.3, 4.3], [22.4, 3.8], [23.4, 3.0], [24.4, 2.3], [25.5, 1.9], [26.7, 1.75], [27.9, 1.75], [29.1, 1.9], [30.2, 2.35], [31.0, 3.15], [31.45, 4.2], [31.6, 5.4], [31.6, 6.6], [31.6, 8.0]];
    let k = 0, carry = 0; const step = 0.82, at = [];
    for (; k < pts.length - 1; k++) { const [x0, z0] = pts[k], [x1, z1] = pts[k + 1], L = Math.hypot(x1 - x0, z1 - z0); for (let s = carry; s < L; s += step) { at.push([lerp(x0, x1, s / L), lerp(z0, z1, s / L), Math.atan2(z1 - z0, x1 - x0)]); carry = s + step - L; } }
    at.forEach(([x, z, a], i) => b.prop({ shape: { type: 'box', size: [0.3, 1.75, 0.95] }, pos: [x, 27.885, z], yaw: -a * 180 / Math.PI, density: 0.12, friction: 0.5, look: 'domino', i })); // smooth enough that a fallen heap slides aside: it used to hold slow marbles fast
    // the ball's own little run: beside the ramp, round the outside of the bend, under the hills, to a bell in the corner
    const run = [[31.6, 26.98, 11], [31.85, 26.85, 12], [33.0, 26.2, 13.6], [34.2, 25.0, 17], [34.1, 24.0, 21], [32.4, 23.0, 25.8], [28.6, 22.1, 29.6], [23.4, 21.4, 31.2], [17.6, 20.7, 31.3], [12.6, 20.05, 30.9], [11.5, 19.95, 30.8]];
    // Its mouth is a low hoop: the ball (0.84 across) rolls under it, a marble (1.0) can neither squeeze between the posts nor climb over.
    b.channel({ pts: run, r: 0.62, mat: 'metal', res: 0.4 }); for (const s of [-1, 1]) rail([[31.6 + s * 0.59, 27, 9.4], [31.6 + s * 0.59, 27, 11]], { r: 0.12, h: 0.42 });
    b.rail({ pts: [[-0.74, 0], [-0.7, 0.4], [-0.61, 0.74], [-0.42, 0.95], [-0.2, 1.04], [0, 1.06], [0.2, 1.04], [0.42, 0.95], [0.61, 0.74], [0.7, 0.4], [0.74, 0]].map(([x, y]) => [31.6 + x, 27 + y, 9.5]), r: 0.1, raw: true });
    b.hazard({ box: { x: 11.2, y: 19.4, z: 29.6, w: 3, h: 2.6, d: 2.4 }, cause: 'fall' }); // whatever gets in all the same is sent back from the bell
    b.prop({ shape: { type: 'ball', r: 0.42 }, pos: [31.6, 27.43, 8.75], mat: 'rail', density: 0.3, look: 'runner' });
    b.wall({ pts: [[11.3, 19.7, 30.0], [11.3, 19.7, 31.6]], h: 1.9, t: 0.24, mat: 'metal' });
    b.deco({ kind: 'bell', pos: [11.3, 19.7, 30.8] }); b.deco({ kind: 'trestle', pts: run, r: 0.62, from: 0.24, every: 5.2 });
  }
  // 4. Down, and a banked bend back toward the window
  slope({ x: 25, z: 11, w: 6, d: 9, y0: 27, y1: 23.5, dir: 'z' });
  b.curve({ cx: 22.5, cz: 20, r0: 2.5, r1: 8.5, a0: 0, a1: 90, y0: 23.5, y1: 21.5, bank: 1.7 });
  { const y = (t) => lerp(23.5, 21.5, smooth(t)); rail(arc(22.5, 20, 8.36, 0, 90, (t) => y(t) + 1.6 * (Math.sin(Math.PI * t) ** 0.8 || 0))); rail(arc(22.5, 20, 2.64, 0, 90, y, 8)); }
  // 4b. The short way: the workshop's steel ruler, laid straight down. No rails, one crystal.
  b.patch({ mat: 'metal', side: 'metal', base: null, thick: 0.14, size: [1.7, 12.2], uv: (u, v) => [u * 1.7, v * 12.2], f: (u, v) => [18.6 + u * 1.7, lerp(27, 21.95, v), 11 + v * 11.15] });
  // 5. Washboard hills
  b.terrain({ x: 9.5, z: 22.5, w: 13, d: 6, h: (x) => 21.5 + Math.sin((x / 13) * Math.PI * 4) ** 2 * 0.62, res: 0.33, mat: 'ramp' });
  { const h = (x) => 21.5 + Math.sin(((x - 9.5) / 13) * Math.PI * 4) ** 2 * 0.62, line = (x0, x1, z) => Array.from({ length: Math.ceil((x1 - x0) * 2) + 1 }, (_, k, a) => { const x = Math.min(x1, x0 + k * 0.5); return [x, h(x), z]; }); rail(line(9.5, 18.3, 22.66)); rail(line(20.6, 22.5, 22.66)); rail(line(9.5, 22.5, 28.34)); }
  b.wall({ pts: [[16.2, 21.5, 28.78], [22.3, 21.5, 28.78]], h: 1.9, t: 0.5 });
  // 6. The baize table: catch your breath, or bowl through the block town for a crystal
  slabs({ x: -1.5, z: 20, w: 11, d: 12, y: 21.5, nz: 2, mat: 'sticky' });
  rail([[9.34, 21.5, 20.16], [-1.34, 21.5, 20.16]]); rail([[-1.34, 21.5, 20.16], [-1.34, 21.5, 31.84]]); rail([[-1.34, 21.5, 31.84], [3, 21.5, 31.84]]); rail([[7, 21.5, 31.84], [9.34, 21.5, 31.84]]); rail([[9.34, 21.5, 28.6], [9.34, 21.5, 31.84]]); rail([[9.34, 21.5, 20.16], [9.34, 21.5, 22.4]]);
  const block = (x, y, z, s = 1, o = {}) => b.prop({ shape: { type: 'box', size: Array.isArray(s) ? s : [s, s, s] }, pos: [x, y, z], density: 0.07, mat: 'wall', look: 'block', ...o });
  for (const [x, z, n] of [[0.3, 21.8, 4], [1.75, 21.7, 2], [0.2, 23.3, 3], [1.8, 23.2, 1], [3.2, 21.8, 1]]) for (let k = 0; k < n; k++) block(x + (k % 2) * 0.05, 21.51 + 0.5 + k * 1.002, z, 1, { yaw: k * 7 - 9 });
  block(1.0, 24.07, 21.75, [2.6, 0.45, 0.9], { look: 'plank' });
  b.checkpoint({ box: { x: -1.5, y: 21, z: 20, w: 10, h: 4, d: 12 }, spawn: [5, 22.4, 25.6] });
  // 7. Bentwood half-pipe
  b.channel({ pts: [[5, 21.5, 32], [5, 21.05, 34.6], [6.7, 19.9, 39], [11.6, 18.5, 42.6], [17, 17.3, 43.2], [22, 16.62, 43]], r: 1.7, res: 0.42 });
  b.deco({ kind: 'trestle', pts: [[5, 21.5, 32], [5, 21.05, 34.6], [6.7, 19.9, 39], [11.6, 18.5, 42.6], [17, 17.3, 43.2], [22, 16.62, 43]], r: 1.7, from: 0.12, every: 5.4 });
  // 8. The flat wagon and the pencils
  slabs({ x: 22, z: 37.5, w: 10, d: 10.5, y: 16.6, nx: 2 });
  rail([[22.16, 16.6, 41.2], [22.16, 16.6, 37.66]]); rail([[22.16, 16.6, 37.66], [32, 16.6, 37.66]]); rail([[22.16, 16.6, 44.8], [22.16, 16.6, 47.84]]); rail([[22.16, 16.6, 47.84], [31.84, 16.6, 47.84]]); rail([[31.84, 16.6, 47.84], [31.84, 16.6, 45.7]]);
  const go = { type: 'slide', by: [4.3, 0, 0], period: 7, pause: 0.3 };
  b.mover({ id: 'wagon', shape: { type: 'box', size: [4.6, 0.6, 4.8] }, pos: [34.35, 16.28, 43.1], mat: 'accent', motion: go, look: 'wagon' });
  for (const s of [-1, 1]) b.mover({ id: 'wagonrail' + s, shape: { type: 'box', size: [4.4, 0.24, 0.24] }, pos: [34.35, 17.05, 43.1 + s * 2.3], mat: 'rail', motion: go, look: 'wagonrail' });
  for (const [k, z] of [38.75, 39.7].entries()) b.mover({ id: 'pencil' + k, shape: { type: 'cyl', r: 0.46, h: 8.9, seg: 6 }, pos: [36.5, 16.1, z], roll: 90, mat: 'accent', look: 'pencil' + k });
  slabs({ x: 41, z: 37.5, w: 10, d: 10.5, y: 16.6, nx: 2, mat: 'floor2' });
  rail([[41, 16.6, 37.66], [50.84, 16.6, 37.66]]); rail([[50.84, 16.6, 37.66], [50.84, 16.6, 47.84]]); rail([[41.16, 16.6, 45.7], [41.16, 16.6, 47.84], [42.4, 16.6, 47.84]]); rail([[48.4, 16.6, 47.84], [50.84, 16.6, 47.84]]);
  // 9. The seesaw
  const tilt = { type: 'swing', axis: 'x', amp: 0.085, period: 4.2 };
  b.mover({ id: 'seesaw', shape: { type: 'box', size: [5.8, 0.42, 8.9] }, pos: [45.4, 15.66, 52.5], mat: 'accent', motion: tilt, look: 'seesaw' });
  for (const s of [-1, 1]) b.mover({ id: 'seerail' + s, shape: { type: 'box', size: [0.24, 0.24, 8.6] }, pos: [45.4 + s * 2.75, 16.3, 52.5], mat: 'rail', motion: tilt, look: 'seerail' });
  // 10. The castle
  slabs({ x: 40, z: 57, w: 10.5, d: 9.5, y: 15.3, nz: 2 });
  rail([[42.4, 15.3, 57.16], [40.16, 15.3, 57.16]]); rail([[40.16, 15.3, 57.16], [40.16, 15.3, 66.34]]); rail([[40.16, 15.3, 66.34], [50.34, 15.3, 66.34]]); rail([[50.34, 15.3, 66.34], [50.34, 15.3, 63.9]]); rail([[48.4, 15.3, 57.16], [50.34, 15.3, 57.16], [50.34, 15.3, 59.3]]);
  for (let r = 0; r < 3; r++) for (let k = 0; k < 6 - (r % 2); k++) if (!(r === 1 && k === 2)) block(42.9 + k * 1.06 + (r % 2) * 0.53, 15.31 + 0.5 + r * 1.002, 60.1, 1, { look: 'castle' });
  for (const [x, z, n] of [[41.4, 60.1, 3], [49.1, 65.1, 3], [41.4, 65.2, 4], [47.7, 65.2, 1]]) for (let k = 0; k < n; k++) block(x, 15.31 + 0.5 + k * 1.002, z, 1, { yaw: k * 5, look: 'castle' });
  b.checkpoint({ box: { x: 40, y: 15, z: 57, w: 10.5, h: 4, d: 9.5 }, spawn: [45.4, 16.2, 61.8] });
  // 11. The helter-skelter
  const cx = 59, cz = 67, ra = 3.4, rb = 7.6, y0 = 15.3, y1 = 5.6, turns = 1.5;
  b.flat({ x: 50.5, z: cz - rb, w: 8.5, d: rb - ra, y: y0, base: null, thick: 0.7 }); rail([[50.5, y0, cz - rb + 0.16], [59, y0, cz - rb + 0.16]]); rail([[50.5, y0, cz - ra - 0.16], [59, y0, cz - ra - 0.16]]);
  const ease = (v) => { const k = 0.09; return v < k ? (v * v) / (2 * k) : v > 1 - k ? 1 - k - (1 - v) ** 2 / (2 * k) : v - k / 2; }, hy = (v) => lerp(y0, y1, ease(v) / (1 - 0.09)), bk = (v) => smooth(v / 0.07) * smooth((1 - v) / 0.07);
  const spin = (r, v) => { const a = (-90 + 360 * turns * v) * Math.PI / 180, u = (r - ra) / (rb - ra); return [cx + Math.cos(a) * r, hy(v) + 0.95 * u * u * bk(v), cz + Math.sin(a) * r]; };
  for (let s = 0; s < 6; s++) b.patch({ mat: 'ramp', nu: 6, nv: 24, size: [rb - ra, (Math.PI * 2 * turns * 5.5) / 6], base: null, thick: 0.7, skirts: [1, 1, s ? 0 : 1, s < 5 ? 0 : 1], uv: (u, v) => [u * (rb - ra), (s + v) * (Math.PI * 2 * turns * 5.5) / 6], f: (u, v) => spin(lerp(ra, rb, u), (s + v) / 6) });
  for (const r of [ra + 0.16, rb - 0.16]) for (let s = 0; s < 3; s++) rail(Array.from({ length: 25 }, (_, k) => spin(r, (s + k / 24) / 3)));
  b.deco({ kind: 'helter', pos: [cx, 0, cz], ra, rb, y0, y1, turns });
  // 12. Xylophone stairs, sounding all the way down
  const bars = 8; for (let k = 0; k < bars; k++) b.flat({ x: cx - (k + 1) * 1.25, z: cz + ra, w: 1.25, d: rb - ra, y: y1 - (k + 0.6) * 0.3, mat: 'accent', side: 'side', base: 0 });
  // 13. Home: the round tray with the brass bell
  const gy = y1 - 2.6; b.flat({ x: 47, z: cz + ra, w: 2, d: rb - ra, y: gy }); b.flat({ x: 36, z: 65.5, w: 11, d: 13, y: gy, mat: 'floor2' });
  rail([[47, gy, cz + ra - 0.16], [46.84, gy, cz + ra - 0.16], [46.84, gy, 65.66]]); rail([[46.84, gy, 65.66], [36.16, gy, 65.66]]); rail([[36.16, gy, 65.66], [36.16, gy, 78.34]]); rail([[36.16, gy, 78.34], [46.84, gy, 78.34]]); rail([[46.84, gy, 78.34], [46.84, gy, cz + rb + 0.16]]);
  b.goal({ box: { x: 38.6, y: gy - 0.4, z: 69.6, w: 5, h: 3, d: 5 }, look: 'bell' });

  b.crystal([14.4, 22.9, 27], [49.2, 17.4, 39.2], [19.45, 25.3, 16.2]);
  // ---- the way the autopilot goes ----
  const wagon = (s) => s.movers.find((o) => o.m.id === 'wagon').pose.p[0];
  const boarding = (s) => { const x = (s.t / go.period) % 1; return x > 0.85 || x < 0.03; };
  b.wp([9, 30, 4.5], { v: 6.5 }).wp([17, 27, 4.7], { v: 7 }).wp([23, 27, 5.2], { v: 7 }).wp([27.6, 27, 7], { v: 6 }).wp([28, 27, 11], { v: 7 }).wp([28, 23.5, 20], { v: 8 }).wp([26.6, 23, 23.6], { v: 8 }).wp([22.5, 21.5, 25.5], { v: 8 }).wp([9.5, 21.5, 25.6], { v: 7 }).wp([5.2, 21.5, 26.6], { v: 5 }).wp([5, 21.5, 32], { v: 6 }).wp([5, 21, 34.6], { v: 8 }).wp([6.7, 19.9, 39], { v: 8, r: 1.8 }).wp([11.6, 18.5, 42.6], { v: 8, r: 1.8 }).wp([17, 17.3, 43.2], { v: 8, r: 1.8 }).wp([22, 16.6, 43], { v: 7 })
    .wp([30.4, 16.6, 43.1], { v: 7, r: 0.9, gate: boarding }).wp([34, 16.6, 43.1], { v: 7, r: 1, on: 'wagon', at: [0.2, 0.3, 0], gate: (s) => wagon(s) > 38.3 }).wp([43, 16.6, 43.1], { v: 7 }).wp([45.4, 16.6, 46], { v: 6 }).wp([45.4, 15.9, 52.5], { v: 8 }).wp([45.4, 15.3, 57.4], { v: 8 }).wp([45.6, 15.3, 60.6], { v: 7 }).wp([48.6, 15.3, 61.5], { v: 6, r: 1.4 }).wp([59, y0, cz - 5.4], { v: 8 });
  const N = 24; for (let k = 1; k <= N; k++) { const p = spin(5.5, k / N); b.wp(p, { v: 8.6, r: 1.3 }); }
  b.wp([49, gy, cz + 5.5], { v: 7 }).wp([41, gy, 72.2], { v: 6 });
  return b.build();
}
