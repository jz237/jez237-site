// The Climb: the way back up. One tall shaft of rock with a slice of every hollow in it, deepest first, each with its great thing awake; and one unbroken line through all of them, from the middle of the carousel to the hole in the meadow.
// Numbers only (no three.js): climbSpec() is a map like any other, compiled by levels.js. js/game/climb.js flies it.
import { clamp, lerp, smooth } from '../../core/noise.js';
import geode from '../dress/geode.js'; import nave from '../dress/nave.js'; import kiln from '../dress/kiln.js'; import rime from '../dress/rime.js'; import heart from '../dress/heart.js'; import orrery from '../dress/orrery.js'; import garden from '../dress/garden.js'; import shatter from '../dress/shatter.js'; import stair from '../dress/stair.js'; import firstbell from '../dress/firstbell.js';
const D = Math.PI / 180, SIZE = [300, 700, 300], FAR = 108;
// Ten rooms on a star of eight points, 135 degrees apart, so the way crosses the middle of the rock between one and the next and comes round every great thing on its far side.
// great: the landmark, made by the hollow it belongs to. pass: how the line goes through ('orbit' round the middle, 'along' past something that stands against the outer wall, 'spiral' up a well). rise: metres gained inside
const ROOMS = [
  { id: 'c10', of: 'firstbell', from: [firstbell, 'a'], y: -306, rad: [33, 33, 33], pass: 'up' },
  { id: 'c9', of: 'stair', from: [stair, 'shaft'], y: -205, rad: [37, 56, 37], pass: 'spiral', set: { carves: [{ k: 'cap', a: [0, -21, 0], b: [0, 21, 0], ra: 36, rb: 36, blend: 4 }] } },
  { id: 'c8', of: 'shatter', from: [shatter, 'sea'], y: -120, rad: [52, 36, 33], pass: 'along', rise: 12, set: { form: { name: 'plain', rough: .5 }, look: { own: .85 } } },
  { id: 'c7', of: 'garden', from: [garden, 'bower'], y: -68, rad: [42, 37, 42], pass: 'orbit', rise: 16 },
  { id: 'c6', of: 'orrery', from: [orrery, 'b'], y: -14, rad: [33, 36, 46], pass: 'along', rise: 14 },
  { id: 'c5', of: 'heart', from: [heart, 'exit'], y: 42, rad: [36, 33, 36], pass: 'orbit', rise: 14 },
  { id: 'c4', of: 'rime', from: [rime, 'a'], y: 92, rad: [52, 24, 33], pass: 'along', rise: 6 },
  { id: 'c3', of: 'kiln', from: [kiln, 'floor'], y: 142, rad: [44, 36, 44], pass: 'along', rise: 14 },
  { id: 'c2', of: 'nave', from: [nave, 'nave1'], great: { at: [0, .2, 0] }, y: 194, rad: [33, 36, 50], pass: 'orbit', rise: 14 },
  { id: 'c1', of: 'geode', from: [geode, 'gallery'], y: 246, rad: [40, 38, 40], pass: 'orbit', inset: 17, rise: 12 },
  { id: 'top', of: 'geode', from: [geode, 'start'], y: 292, rad: [33, 30, 33], pass: 'out' }
];
const ext = (rad, x, z) => 1 / Math.hypot(x / rad[0], z / rad[2]);
// A curve through all the points that does not overshoot between near ones, one point about every `step` metres
function curve(P, step) {
  const out = [], mark = [], d = (a, b) => Math.sqrt(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])) || 1e-3;
  for (let i = 0; i < P.length - 1; i++) {
    mark[i] = out.length; const a = P[i], b = P[i + 1], z = P[i - 1] || a.map((v, k) => 2 * v - b[k]), c = P[i + 2] || b.map((v, k) => 2 * v - a[k]), t1 = d(z, a), t2 = t1 + d(a, b), t3 = t2 + d(b, c), n = Math.max(1, Math.round(Math.hypot(...a.map((v, k) => v - b[k])) / step));
    for (let j = 0; j < n; j++) { const t = lerp(t1, t2, j / n), m = (p, q, u, v) => p.map((w, k) => (w * (v - t) + q[k] * (t - u)) / (v - u)), A = m(z, a, 0, t1), B = m(a, b, t1, t2), C = m(b, c, t2, t3); out.push(m(m(A, B, 0, t2), m(B, C, t1, t3), t1, t2)); }
  } mark[P.length - 1] = out.length; out.push(P[P.length - 1].slice()); return [out, mark];
}
// Rounds the corners off, so that a ship at full speed can take every bend: a few passes of drawing each point toward its neighbours
function ease(p, n = 7) { for (; n > 0; n--) { const q = p.map(v => v.slice()); for (let i = 1; i < p.length - 1; i++) for (let k = 0; k < 3; k++) p[i][k] = q[i][k] * .5 + (q[i - 1][k] + q[i + 1][k]) * .25; }
  for (n = 60; n > 0; n--) { const q = p.map(v => v.slice()), tight = i => { const u = q[i].map((v, k) => v - q[i - 1][k]), w = q[i + 1].map((v, k) => v - q[i][k]), a = Math.hypot(...u), b = Math.hypot(...w), c = (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (a * b); return Math.acos(clamp(c, -1, 1)) / ((a + b) / 2) > 1 / 17; }; let any = 0; for (let i = 2; i < p.length - 2; i++) if (tight(i)) { any = 1; for (let j = i - 1; j <= i + 1; j++) for (let k = 0; k < 3; k++) p[j][k] = q[j][k] * .5 + (q[j - 1][k] + q[j + 1][k]) * .25; } if (!any) break; }
}
export function climbSpec() {
  const rooms = {}, nodes = [], at = ROOMS.map((R, i) => { const a = i * 135 * D; return [Math.cos(a) * FAR, R.y, Math.sin(a) * FAR]; });
  // ---- the line: a few points for each room, two for each passage, and a smooth curve through them all
  const P = [], cut = []; let last = null;
  ROOMS.forEach((R, i) => {
    const c = at[i], er = [Math.cos(i * 135 * D), Math.sin(i * 135 * D)], et = [-er[1], er[0]], az = q => Math.atan2(q[2] - c[2], q[0] - c[0]), a0 = i ? az(at[i - 1]) : 0, a1 = i < ROOMS.length - 1 ? az(at[i + 1]) : 0, s = i ? Math.sign(et[0] * Math.cos(a0) + et[1] * Math.sin(a0)) : 1, h = (R.rise || 0) / 2, L = [], put = (x, y, z) => L.push([c[0] + x, c[1] + y, c[2] + z]), uv = (u, v, y) => { const U = u * ext(R.rad, ...er), W = v * s * ext(R.rad, ...et); put(er[0] * U + et[0] * W, y, er[1] * U + et[1] * W); };
    if (R.pass === 'up') { put(0, 0, 0); put(0, 14, 0); put(0, 30, 0); put(Math.cos(a1) * 5, 43, Math.sin(a1) * 5); }
    else if (R.pass === 'spiral') { const turn = -s * (Math.PI * 2 * 1.5 - .9), n = 9, b0 = a0 - s * .5; for (let k = 0; k <= n; k++) { const t = k / n, a = b0 + (b0 + turn * 1 - b0) * t, q = 14; put(Math.cos(a) * q, lerp(-37, 36, t), Math.sin(a) * q); } }
    else if (R.pass === 'orbit') { const m = R.inset || 12, w = a => { const e = ext(R.rad, Math.cos(a), Math.sin(a)) - m; return [Math.cos(a) * e, Math.sin(a) * e]; }, open = 68 * D, from = a0 - s * open; let sweep = Math.PI * 2 - 45 * D - 2 * open; const n = 5; for (let k = 0; k <= n; k++) { const [x, z] = w(from - s * sweep * k / n); put(x, lerp(-h, h, k / n), z); } }
    else if (R.pass === 'along') { for (const [u, v, k] of [[-.55, .50, 0], [-.12, .56, .16], [.06, .28, .34], [.09, 0, .5], [.06, -.28, .66], [-.12, -.56, .84], [-.55, -.50, 1]]) uv(u, v, lerp(-h, h, k)); }
    else { const e = [Math.cos(a0), Math.sin(a0)]; put(e[0] * 17, -13, e[1] * 17); put(e[0] * 7, -9, e[1] * 7); put(0, 2, 0); put(0, 16, 0); put(0, 40, 0); }
    if (last) { const A = last, B = L[0]; const k = i % 2 ? .30 : .20; for (const t of [.2, .4, .6, .8]) P.push([lerp(A[0], B[0], t), lerp(A[1], B[1], smooth(k, 1 - k, t)), lerp(A[2], B[2], t)]); } // most of the height is won in the passages, in one steep pull
    cut.push(i ? i === ROOMS.length - 1 ? P.length + 4 : P.length + (L.length >> 1) : 0); P.push(...L); last = L[L.length - 1];
  });
  const [path, mark] = curve(P, 6.5), edges = []; ease(path); const idx = cut.map(k => mark[k]);
  for (let i = 1; i < ROOMS.length; i++) edges.push([ROOMS[i - 1].id, ROOMS[i].id, i === 1 ? 10.5 : 11, 0, 'way', path.slice(idx[i - 1], idx[i] + 1)]);
  // ---- the rooms: cut from their own hollows, with none of the rock's own pattern left on them
  ROOMS.forEach((R, i) => {
    const src = R.from[0].rooms[R.from[1]], { landmark, shape, ...rest } = src, q = { ...rest, shape: shape === 'flat' || shape === 'dome' ? 'plain' : shape, form: src.form || { name: 'plain' }, ...R.set, rad: R.rad, look: { ...src.look, own: 0, ...R.set?.look, ...(R.set?.look?.own && { own: 0 }) }, name: '' }; q.great = [].concat(landmark || []).map(l => typeof l === 'string' ? { use: l, ...R.great } : { ...l, ...R.great }); rooms[R.id] = q; nodes.push([R.id, ...at[i], R.rad, i ? i === ROOMS.length - 1 ? 'exit' : 'hub' : 'start']);
  });
  return { id: 'climb', name: 'The Climb', sub: 'Up', line: 'Everything you woke is still singing. Follow the lights up.', seed: 90210, size: SIZE, sculpt: 'firstbell', sculptAmp: 1, scatter: .09, palette: PALETTE, nodes, edges, rooms, tunnel: TUNNEL, liquid: null, mouth: 'top', vox: [2.9, 2], slices: ROOMS.map((R, i) => ({ id: R.id, of: R.of, i: Math.max(1, 10 - i), pos: at[i], rad: R.rad, at: idx[i] })), path };
}
const PALETTE = { rockA: [.03, .028, .06], rockB: [.30, .27, .36], rockC: [.34, .22, .10], cover: [.62, .56, .46, .4], cut: [1, .92, .74], glow: [1, .86, .56], glow2: [.5, .44, 1], fog: [.05, .046, .086], fogDensity: .0022, amb: [.014, .013, .024], vein: 1, mats: ['gold', 'pale', 'obsidian'], lift: [1.02, 1, 1.04] };
const TUNNEL = { ...firstbell.tunnel, air: { fog: [.02, .022, .058], fogDensity: .0026, amb: [.010, .012, .028], tint: [1, 1, 1.05] } };
