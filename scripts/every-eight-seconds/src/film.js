import * as C from './clock.js'; import { height, PLACES } from './terrain.js';
// The edit. Each shot: from, to, cam(f, state, ctx) -> { p:[x,y,z], look:[x,y,z] | yp:[yaw,pitch], fov, exp? }. planet: drawn by planet.js. split: both bays at once.
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); }, mix = (a, b, t) => a + (b - a) * t, m3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const HILL = [0, height(0, 0) + 1.0, 0]; export const hill = { p: HILL, yp: [0, -3.2], fov: 30 };
const at = ([x, z], up) => [x, height(x, z) + up, z];
const FALL = { ferry: { pos: at([-395, -2190], 9), look: [-440, 6, -2290] }, hospital: { pos: at([-385, -1085], 14), look: at(PLACES.hospital, 12) }, step: { pos: at([60, -1290], 1.6), look: at([64, -1299], 1.1) } };
function world(m, ctx) { const q = m.on && ctx?.ride?.(m.on); if (!q) return m; const c = Math.cos(q.yaw || 0), s = Math.sin(q.yaw || 0), M = (v) => [q.p[0] + v[0] * c + v[2] * s, q.p[1] + v[1], q.p[2] - v[0] * s + v[2] * c]; return { ...m, pos: M(m.pos), look: M(m.look) }; }
/** a move at a named place: k = [[forward, right, up], [forward, right, up]] in metres, start to end; same for the look point */
function P(name, k = [[0, 0, 0], [1, 0, 0]], l = [[0, 0, 0], [0, 0, 0]], o = {}) { return (f, s, ctx, u) => { const src = ctx.places?.[name] || FALL[name] || FALL.hospital, m = world(typeof src === 'function' ? src() : src, ctx), e = o.linear ? u : mix(u, ease(u), 0.45), F = [m.look[0] - m.pos[0], 0, m.look[2] - m.pos[2]], n = Math.hypot(F[0], F[2]) || 1; F[0] /= n; F[2] /= n; const R = [-F[2], 0, F[0]], mv = (p, a, b) => { const d = m3(a, b, e); return [p[0] + F[0] * d[0] + R[0] * d[1], p[1] + d[2], p[2] + F[2] * d[0] + R[2] * d[1]]; }; return { p: mv(m.pos, k[0], k[1]), look: mv(m.look, l[0], l[1]), fov: o.fov || m.fov || 38, exp: o.exp, day: o.day }; }; }
const cams = (n, d = 0.05) => (f, s, ctx, u) => { const m = ctx.cams?.[n]?.(); if (!m) return hill; return { p: m3(m.pos, m.look, d * u), look: m.look, fov: m.fov }; };
const sweep = (list) => (f, s, ctx, u) => { const n = list.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), t = x - i, g = (j) => list[clamp(j, 0, n)], cr = (k) => g(i)[k].map((v, a) => { const p0 = g(i - 1)[k][a], p2 = g(i + 1)[k][a], p3 = g(i + 2)[k][a]; return 0.5 * (2 * v + (p2 - p0) * t + (2 * p0 - 5 * v + 4 * p2 - p3) * t * t + (3 * v - p0 - 3 * p2 + p3) * t * t * t); }); return { p: cr(0), look: cr(1), fov: 38 }; };
// low over the water from the far shore to the hill: slow, then very fast, then home
const Z0 = -52290; let HAND = { p: [0, 40, Z0 + 26], v: [0, 1, 3], yaw: 180, pitch: -4, fov: 46 }; export function setHandover(room) { const a = room.cam(56), b = room.cam(56.1), d = [0, 1, 2].map((i) => a.look[i] - a.p[i]); HAND = { p: a.p, v: a.p.map((x, i) => (b.p[i] - x) * 10), yaw: (Math.atan2(d[0], -d[2]) * 180) / Math.PI, pitch: (Math.atan2(d[1], Math.hypot(d[0], d[2])) * 180) / Math.PI, fov: a.fov }; if (HAND.yaw < 0) HAND.yaw += 360; }
function crossing(f) { const u = clamp((f - 56) / 24), e = ease(u ** 0.82), z = mix(HAND.p[2], 0, e), d = -z, x = mix(HAND.p[0], 0, ease(u * 1.15)) + 700 * Math.sin(e * Math.PI) ** 2, low = 34 + 170 * Math.sin(Math.PI * clamp(e * 1.0)) ** 0.7, y0 = mix(HAND.p[1], HILL[1], ss(0.9, 1, e)), y = mix(mix(HAND.p[1], low, ss(0, 0.12, e)), HILL[1] + 26 * (1 - ss(0.985, 1, e)), ss(0.55, 0.985, e)); void y0; const L = mix(9000, 3000, e); void d; const back = ease((f - 74.5) / 5.5); // she comes into frame as the camera swings round behind her and settles into the evening
  const q = f - 56, w = ease(q / 7), P = [x, Math.max(y, 8), z].map((v, i) => mix(HAND.p[i] + HAND.v[i] * q, v, w)); return { p: P, yp: [mix(HAND.yaw, 180, w) * (1 - back) - 5 * Math.sin(u * Math.PI), mix(mix(HAND.pitch, -4 + 1.5 * Math.sin(u * 3), w), -3.2, back) + 4.2 * ss(56, 58.5, f) * (1 - ss(62.5, 67, f))], fov: mix(mix(HAND.fov, 46, w), 30, back) }; }
const lift = (f, a, b, back) => { const u = clamp((f - a) / (b - a)), e = back ? (1 - u) ** 2.6 : u ** 2.6; return { p: [0, mix(HILL[1], 1320, e), 0], yp: [0, -3.2 - 30 * ss(0, 1, back ? (1 - u) * 1.1 : u * 1.1)], fov: mix(30, 44, ss(0, 0.6, back ? 1 - u : u)) }; };
const fenceRun = (f, s, ctx, u) => { const F = ctx.fence; if (!F) return hill; const a = F.start, d = F.dirOff, N = F.notch, v = clamp(u / 0.70), e = mix(v * v, ease(v), 0.72), L = 8450 * e, side = mix(1.7, 26, ss(0, 0.4, e)) * (1 - ss(0.55, 1, e)), X = (l) => a[0] + d[0] * l, Z = (l) => a[1] + d[1] * l, x = X(L) - d[1] * side, z = Z(L) + d[0] * side; // beside the fence, then above it, until the line and the notch stand side by side
  let g = 0; for (let i = 0; i <= 10; i++) { const l = L + (i / 10) * 900 * ss(0, 0.15, e); g = Math.max(g, height(X(l), Z(l)) - i * 4); } const y = Math.max(g, height(x, z)) + mix(1.75, 15, ss(0.02, 0.3, e)) + 150 * ss(0.55, 1, e), A = Math.min(L + mix(30, 1500, ss(0, 0.3, e)), 11500), k = ss(0.5, 0.72, u); return { p: [x, y, z], look: [mix(X(A), (X(11500) + N.x) / 2, k), mix(height(X(A), Z(A)) + 1.2, height(N.x, N.z) - 46, k), mix(Z(A), (Z(11500) + N.z) / 2, k)], fov: mix(38, 15, ss(0.5, 0.86, u)) }; };
const aim = (f, s, ctx, u) => ({ p: [mix(-20.6, -21.1, u), height(-20.8, -8) + 1.40, -7.7], look: [-27, height(-27, -9.6) + 1.05, -9.9], fov: 36 });
const tractor = (f, s, ctx, u) => { const o = ctx.tractor?.position, p = [-150, height(-150, -905) + 1.6, -905]; if (!o) return { p, look: [-205, height(-205, -962) + 1, -962], fov: 26 }; const q = [o.x + mix(6.5, 5.6, u), 0, o.z + mix(6.2, 7, u)]; q[1] = height(q[0], q[2]) + 1.35; return { p: q, look: [o.x, o.y + 1.15, o.z], fov: 38 }; };
const nurse = (f, s, ctx, u) => { const y = height(-427.5, -1164.3) > 45 ? 46.1 : 46.1; return { p: [mix(-425.7, -425.9, u), y + 1.42, mix(-1161.7, -1161.95, u)], look: [-427.5, y + 1.16, -1164.3], fov: 32 }; };
/** people asked to stand somewhere else for one shot */
export function blocking(f, people) { const on = f >= 143 && f < 151; if (on || blocking.was) people.pose('girl', on ? { x: -22.6, z: -8.05, yaw: blocking.yaw ?? 1.62, look: [0.12, -0.02], kite: 0 } : null); blocking.was = on; }
export const SHOTS = [
  { a: 0, b: 56, id: 'room', cam: (f, s, ctx) => ctx.room?.cam(f) || { p: [0, height(0, Z0) + 0.8, Z0 + 0.5], look: [0, height(0, Z0) + 0.4, Z0], fov: 40 } },
  { a: 56, b: 80, id: 'flight', cam: (f) => ({ ...crossing(f), exp: 1 + 0.45 * ss(56, 58, f) * (1 - ss(68, 78, f)) }) },
  { a: 80, b: 94, id: 'hill', cam: () => hill },
  { a: 94, b: 101, id: 'kite', cam: (f, s, ctx, u) => { const k = ctx.anchors?.kite || [6, 240, -30], h = ctx.anchors?.girlHead || [0.75, HILL[1], -4.6]; return { p: [mix(-0.5, 0.1, u), height(-0.4, -2.7) + 0.42, -2.75], look: m3(h, k, mix(0.30, 0.55, ease(u))), fov: 40 }; } },
  { a: 101, b: 108, id: 'ferry', cam: P('ferry', [[-1, 0, 0], [1.2, 0.4, 0]]) },
  { a: 108, b: 116, id: 'post', rake: true, cam: P('fence', [[0.1, -0.35, 0], [0.62, 0.05, 0]]) },
  { a: 116, b: 125, id: 'anchor', cam: P('boat', [[0, -1.5, 0.2], [2, 0.5, 0]]) },
  { a: 125, b: 135.5, id: 'board', cam: P('classroom', [[0, 0, 0], [1.6, 0.3, 0]]) },
  { a: 135.5, b: 143, id: 'hill', cam: () => hill },
  { a: 143, b: 151, id: 'aim', cam: aim },
  { a: 151, b: 158, id: 'street', cam: P('street', [[0, 0, 0], [4, 0, 0.2]]) },
  { a: 158, b: 165, id: 'tractor', cam: tractor },
  { a: 165, b: 172, id: 'hospital', cam: P('hospital', [[0, -2, 0], [5, 1, 0.2]]) },
  { a: 172, b: 179, id: 'harbour', cam: P('harborWide', [[0, -8, 0], [10, 8, 0]]) },
  { a: 179, b: 186, id: 'tower', cam: P('tower', [[0, 0, 0], [5, 2, 0]]) },
  { a: 186, b: 207, id: 'hill', cam: () => hill },
  { a: 207, b: 212, id: 'ferry', cam: P('ferry', [[0, 0, 0], [0.6, 0, 0]]) },
  { a: 212, b: 218.5, id: 'hospital', cam: P('hospital', [[3, 0, 0], [6, 0, 0.1]]) },
  { a: 218.5, b: 224, id: 'father', cam: P('step', [[0, 0, 0], [0.5, 0, 0]], undefined, { day: 0.55 }) },
  { a: 224, b: 226.4, id: 'board', cam: P('blackboard', [[0, 0, 0], [0.3, 0.3, 0]]) },
  { a: 226.4, b: 229, id: 'school', cam: P('corridorClose', [[0, 0, 0], [1.1, 0, 0]], undefined, { linear: true }) },
  { a: 229, b: 232, id: 'dog', cam: cams('dog') },
  { a: 232, b: 268.5, id: 'locked', cam: () => hill }, // four beats, no cut, no move
  { a: 268.5, b: 281, id: 'turn', cam: (f) => { const u = ease((f - 268.5) / 10.5); return { p: [0, HILL[1] + 1.5 * u + 26 * u * u, 2 * u], yp: [180 * u, -3.2 - 1.5 * Math.sin(u * Math.PI) - 3 * u], fov: 30 + 14 * u }; } },
  { a: 281, b: 285.5, id: 'torch', cam: (f, s, ctx, u) => { const t = ctx.anchors?.flashlight; if (!t?.pos) return hill; const q = t.pos; return { p: [q[0] + mix(0.62, 0.5, u), q[1] + 0.16, q[2] - 1.35], look: [q[0] - 0.12, q[1] - 0.02, q[2] + 0.6], fov: 38 }; } },
  { a: 285.5, b: 289, id: 'well', cam: P('hospitalDoor', [[-2, 0, 0], [0, -0.4, 0]]) },
  { a: 289, b: 292, id: 'nurse', cam: nurse },
  { a: 292, b: 296, id: 'crowd', cam: (f, s, ctx, u) => ({ ...cams('crowdFaces', 0.10)(f, s, ctx, u), fov: 21 }) },
  { a: 296, b: 300.5, id: 'harbour', cam: P('harborWide', [[0, -10, 0], [16, 10, -2]]) },
  { a: 300.5, b: 305, id: 'river', cam: (f, s, ctx, u) => ({ p: [mix(1330, 1350, u), 9.2, mix(-1850, -1842, u)], look: [2060, 10, -1672], fov: 40 }) },
  { a: 305, b: 312.5, id: 'miss', cam: fenceRun },
  { a: 312.5, b: 321.3, id: 'rise', cam: (f) => lift(f, 312.5, 321.3, false) },
  { a: 321.3, b: 426.1, id: 'planet', planet: true, cam: () => hill },
  { a: 426.1, b: 431.5, id: 'fall', split: true, cam: (f) => lift(f, 426.1, 431, true) },
  { a: 431.5, b: 437, id: 'two-hill', split: true, cam: () => hill },
  { a: 437, b: 445, id: 'two-river', split: true, cam: (f, s, ctx, u) => { const e = ease(u); return { p: [mix(430, 640, e), mix(330, 250, e), mix(-2700, -2560, e)], look: [2050, 0, -1560], fov: 42 }; } },
  { a: 445, b: 453, id: 'two-harbour', split: true, cam: P('harborWide', [[0, -12, 0], [14, 12, 0]]) },
  { a: 453, b: 460.5, id: 'two-school', split: true, cam: P('corridorClose', [[0, 0, 0], [2.4, 0, 0]]) },
  { a: 460.5, b: 468, id: 'two-boat', split: true, cam: P('boat', [[-2, 2.2, 0.4], [0.5, 2.6, 0.2]], [[0, 2.6, 0.6], [0, 2.6, 0.6]]) },
  { a: 468, b: 475, id: 'two-gate', split: true, cam: cams('gate', 0.10) },
  { a: 475, b: 482, id: 'two-street', split: true, cam: P('street', [[0, 0, 0], [7, 0, 0.3]]) },
  { a: 482, b: 500, id: 'two-post', split: true, cam: (f, s, ctx, u) => { const N = ctx.cams?.nine?.(); if (!N) return hill; const e = ease(u * 1.15), y = 215.5; const a = { p: [1.9, height(1.9, -1.5) + 1.7, -1.2], look: [1.24, height(1, -9) + 3.2, -9] }; void y; return { p: m3(a.p, N.pos, e), look: m3(a.look, N.look, e), fov: mix(44, N.fov, e) }; } },
  { a: 500, b: 524, id: 'nine', cam: cams('nine', 0.06) },
  { a: 524, b: 545, id: 'nineClose', cam: cams('nineClose', 0.05) },
  { a: 545, b: 546.7, id: 'up', cam: (f) => lift(f, 544.6, 546.7, false) },
  { a: 546.7, b: 554, id: 'planet', planet: true, cam: () => hill },
  { a: 554, b: 556.4, id: 'home', cam: (f) => lift(f, 554, 556.3, true) },
  { a: 556.4, b: 601, id: 'here', cam: () => hill }, // exactly the evening of chapter 2
];
export const CHAPTERS = [[0, 'One'], [80, 'Nothing happens'], [200, 'The line'], [232, 'Four beats'], [264, 'Past us'], [320, 'The world'], [392, 'Select all'], [416, 'Two aims'], [500, 'The hill'], [545, 'You are here']];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS.at(-1);
// gentle motion: the great moves become a few still views, joined by soft fades; the small ones stand still
const BIG = { room: 7, flight: 5, turn: 3, miss: 3, rise: 2, fall: 2, up: 1, home: 1, planet: 0 }; let soft = { f: 0, fade: 1 };
export function gentleAt(sh, f) { if (sh.id === 'planet') { const L = f < 416 ? [321.3, 328, 336, 346, 356, 366, 376, 384, 388, 393, 416] : f < 430 ? [416, 420, 426.1] : [546.7, 550, 554]; let i = 0; while (i < L.length - 2 && f >= L[i + 1]) i++; soft = { f: i === L.length - 2 && f < 416 ? 412 : (L[i] + L[i + 1]) / 2, fade: ss(0, 0.45, f - L[i]) * ss(0, 0.45, L[i + 1] - f) }; if (f > 392.6 && f < 415.6) soft.fade = 1; return soft; } const n = BIG[sh.id]; if (n === undefined) return (soft = { f: (sh.a + sh.b) / 2, fade: 1 }); const w = (sh.b - sh.a) / n, i = Math.min(n - 1, Math.floor((f - sh.a) / w)), t = f - sh.a - i * w; return (soft = { f: sh.a + (i + (sh.id === 'home' ? 1 : 0.5)) * w - 0.001, fade: ss(0, 0.45, t) * ss(0, 0.45, w - t) }); }
export const camAt = (sh, f, s, ctx) => { const q = s.gentle ? gentleAt(sh, f).f : f; return sh.cam(q, s, ctx, clamp((q - sh.a) / (sh.b - sh.a))); };
// Exposure is set by hand. More light looks like more light; the eye gives way only a little at the crossing.
const EV = [[0, 0.70], [205, 0.68], [226, 0.58], [240, 0.49], [258, 0.44], [263.4, 0.41], [265.2, 0.36], [270, 0.27], [330, 0.24], [545, 0.24], [554, 0.26], [556.4, 0.29], [558.6, 0.38], [564, 0.46], [570, 0.62], [576, 0.70], [600, 0.70]];
const EP = [[320, 0.46], [345, 0.50], [360, 0.50], [376, 0.48], [391, 0.46], [426, 0.46], [545, 0.46], [554, 0.46]];
const key = (K, f) => { let i = 0; while (i < K.length - 2 && f > K[i + 1][0]) i++; const [a, x] = K[i], [b, y] = K[i + 1]; return mix(x, y, ease((f - a) / (b - a))); };
export const expAt = (f, planet) => Math.exp(key((planet ? EP : EV).map(([a, b]) => [a, Math.log(b)]), f));
/** cloud over the lens on the way up and down */
export const veilAt = (f) => Math.max(ss(319.8, 321.1, f) * (1 - ss(321.2, 322.6, f)), ss(425.1, 425.95, f) * (1 - ss(426.1, 427.5, f)), ss(545.9, 546.6, f) * (1 - ss(546.8, 547.9, f)), ss(553.1, 553.9, f) * (1 - ss(554.0, 555.1, f)));
/** the line between the two bays: 0..1 across the frame, and how much of it is drawn */
export let postX = { v: 0.5 }; // where the post stands in the frame while the line comes to rest on it
export function splitAt(f) { if (f < 428 || f >= 508) return null; const d = 0.5 + 0.23 * Math.sin((f - 431) * 0.42) * ss(430, 434, f), x = mix(d, postX.v, ss(484, 493, f)); return { x: mix(x, 1.002, ss(503, 508, f)), draw: ss(428, 431, f) * (1 - ss(506.5, 508, f)) }; }
export const rectAt = (f) => (f < C.T.select || f > 417.4 ? null : { p: ease((f - C.T.select) / 6.5), a: 1 - ss(416, 417.3, f) });
const HOLD = 16; export function captionAt(f) { const t = C.worldTime(f); if (f >= 581 && f < 594) return ['', '', 'You are here.']; if (f >= C.T.select) return null; let q = null; for (const l of C.LINES) if (t >= l[0] - 0.001) q = l; if (!q || t - q[0] > (q[0] === 0 ? 7.6 : HOLD)) return null; return q; }
/** her age: the clock's, except that the first evening on the hill finds her at four, and lets the clock catch up behind the cuts */
export const ageAt = (f, t) => { const a = C.ageAt(t); return f >= 80 && f < 134 ? 4 + (a - 4) * ease(clamp((f - 94) / 40) ** 1.3) : a; };
export const seasonAt = (t) => { const y = (t / 24 + 0.35) % 1; return y; };
