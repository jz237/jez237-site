// railOf(level): the way the train of the Night Line takes, as pure geometry (no three.js, nothing random: the same map always gives the same line).
// A closed line round a ring of ways, DEEP under the flight line, which is where a `keyhole` passage has its slot; round a chime it bends WIDE out. A map without a ring gets a line to go to and fro on.
// The line is the top of the rails. The train stands TALL over it. Narrow passages have shallow slots: there the line lies less deep and `size` (1 or less) says how much smaller the train has to be.
export const DEEP = 15, WIDE = 16, TALL = 5.5, STEP = 2, OFF = 27; // OFF: metres from a chime where it leaves the slot
const hyp = Math.hypot, TAU = Math.PI * 2, BAR = new Set(['start', 'warden', 'exit', 'cache', 'well']);
// Metres from a point to a list of pieces [ax, ay, az, bx, by, bz]
const toLines = (L, x, y, z) => { let b = 1e18; for (const q of L) { const dx = q[3] - q[0], dy = q[4] - q[1], dz = q[5] - q[2]; let t = ((x - q[0]) * dx + (y - q[1]) * dy + (z - q[2]) * dz) / (dx * dx + dy * dy + dz * dz + 1e-9); t = t < 0 ? 0 : t > 1 ? 1 : t; const X = x - q[0] - dx * t, Y = y - q[1] - dy * t, Z = z - q[2] - dz * t, d = X * X + Y * Y + Z * Z; if (d < b) b = d; } return Math.sqrt(b); };
const joined = (level, a, b) => level.edges.find(e => e.kind === 'way' && !e.crawl && (e.a === a && e.b === b || e.a === b && e.b === a));
// every ring of three to six rooms, each once; and the longest chain, for a map that has none
function rings(level) {
  const ids = level.nodeList.filter(n => !BAR.has(n.role)).map(n => n.id), out = [], near = {}; let chain = []; for (const a of ids) near[a] = ids.filter(b => b !== a && joined(level, a, b));
  const go = way => { if (way.length > chain.length) chain = way.slice(); const first = way[0], end = way[way.length - 1]; for (const b of near[end]) { if (b === first && way.length > 2 && way[1] < end) out.push(way.slice()); if (!way.includes(b) && way.length < 6) go([...way, b]); } };
  for (const a of ids) go([a]); return { out: out.filter(w => w.every(id => w[0] <= id)), chain };
}
// centripetal enough: a plain Catmull-Rom through the knots, 6 pieces each
function curve(K, loop) { const n = K.length, out = [], at = i => loop ? K[(i + n) % n] : K[Math.max(0, Math.min(n - 1, i))]; for (let i = 0; i < (loop ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let j = 0; j < 6; j++) { const t = j / 6, u = t * t, v = u * t; out.push([0, 1, 2].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * v))); } } if (!loop) out.push(K[n - 1]); return out; }
function even(P, loop) { const Q = loop ? [...P, P[0]] : P, S = [0]; for (let i = 1; i < Q.length; i++) S.push(S[i - 1] + hyp(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1], Q[i][2] - Q[i - 1][2])); const L = S[S.length - 1], n = Math.max(4, Math.round(L / STEP)), out = []; let k = 1; for (let i = 0; i < n + (loop ? 0 : 1); i++) { const s = L * i / n; while (k < S.length - 1 && S[k] < s) k++; const t = (s - S[k - 1]) / (S[k] - S[k - 1] || 1); out.push([0, 1, 2].map(a => Q[k - 1][a] + (Q[k][a] - Q[k - 1][a]) * t)); } return { P: out, L }; }
const soft = (P, loop, times) => { const n = P.length; for (let q = 0; q < times; q++) P = P.map((p, i) => { if (!loop && (i === 0 || i === n - 1)) return p; const a = P[(i - 1 + n) % n], b = P[(i + 1) % n]; return p.map((v, k) => (a[k] + 2 * v + b[k]) / 4); }); return P; };
// the last point of a way that is still OFF or more from the chime it leads to
const last = (pts, c) => { let p = pts[0]; for (const q of pts) if (hyp(q[0] - c[0], q[2] - c[2]) > OFF) p = q; return p; };
// Trains hate hills: the line is only ever lowered (never nearer to those who fly), to the gentlest slope that asks for no more than 7 m of it
function grade(P, loop) { const n = P.length, run = P.map((p, i) => { const q = P[(i + 1) % n]; return hyp(q[0] - p[0], q[2] - p[2]); }); for (const deg of [13, 16, 19, 22, 25, 28, 32, 36, 41, 46]) { const g = Math.tan(deg * Math.PI / 180), Y = P.map(p => p[1]); for (let q = 0; q < 2; q++) { for (let i = loop ? 0 : 1; i < n; i++) { const j = (i + n - 1) % n; Y[i] = Math.min(Y[i], Y[j] + run[j] * g); } for (let i = loop ? n - 1 : n - 2; i >= 0; i--) Y[i] = Math.min(Y[i], Y[(i + 1) % n] + run[i] * g); } if (P.every((p, i) => p[1] - Y[i] < 7)) { P = soft(P.map((p, i) => [p[0], Y[i], p[2]]), loop, 6); break; } } return P; }
// One line through these rooms. sides: for each chime which way round it goes (+1 or -1)
function lay(level, way, loop, sides) {
  const n = way.length, legs = []; for (let i = 0; i < (loop ? n : n - 1); i++) { const a = way[i], b = way[(i + 1) % n], e = joined(level, a, b); if (!e) return null; legs.push({ e, a, b, pts: e.a === a ? e.pts : [...e.pts].reverse() }); }
  const deep = Math.min(DEEP, ...legs.map(l => l.e.r * 1.43 - .7)), knots = [], turn = (p, c) => Math.atan2(p[2] - c[2], p[0] - c[0]); let k = 0;
  for (let i = 0; i < n; i++) {
    const N = level.nodes[way[i]], c = N.pos, into = loop || i ? legs[(i - 1 + legs.length) % legs.length] : null, from = loop || i < n - 1 ? legs[i] : null, off = p => hyp(p[0] - c[0], p[2] - c[2]);
    if (N.role === 'chime') { // round it: off the one way along a tangent of the circle, round, and along another tangent to where the next way goes out
      const side = sides[k++] || 1, p0 = into && last(into.pts, c), p1 = from && last([...from.pts].reverse(), c), t0 = p0 ? turn(p0, c) : null, t1 = p1 ? turn(p1, c) : null, a = t0 ?? t1 + side * Math.PI, b = t1 ?? t0 + side * Math.PI, m = into && from ? Math.acos(WIDE / OFF) : 0; let w = ((b - a) * side % TAU + TAU) % TAU; if (w < .35) w += TAU;
      const y0 = (p0 || p1)[1] - deep, y1 = (p1 || p0)[1] - deep, arc = w - 2 * m, q = Math.max(1, Math.round(arc / .45)); if (arc > .1) for (let j = 0; j <= q; j++) { const t = a + side * (m + arc * j / q), g = j / q; knots.push([c[0] + Math.cos(t) * WIDE, y0 + (y1 - y0) * g * g * (3 - 2 * g), c[2] + Math.sin(t) * WIDE]); }
    } else if (!into || !from) knots.push([c[0], c[1] - deep, c[2]]);
    if (from) { const M = level.nodes[from.b], keep = from.pts.filter(p => hyp(p[0] - c[0], p[2] - c[2]) > (N.role === 'chime' ? OFF : 13) && hyp(p[0] - M.pos[0], p[2] - M.pos[2]) > (M.role === 'chime' ? OFF : 13)); for (const p of keep) knots.push([p[0], p[1] - deep, p[2]]); }
  }
  if (knots.length < 4) return null; let { P } = even(curve(knots, loop), loop); P = grade(soft(P, loop, 12), loop); const E = even(P, loop); return { P: E.P, L: E.L, deep, way, loop, legs };
}
export function railOf(level) {
  const lines = level.edges.flatMap(e => e.pts.slice(1).map((q, i) => [...e.pts[i], ...q])), named = level.spec?.rail, R = named?.every((a, i) => level.nodes[a] && joined(level, a, named[(i + 1) % named.length])) ? { out: [named], chain: [] } : rings(level); let best = null;
  const judge = q => { if (!q) return; const size = q.deep / DEEP, n = q.P.length, m = q.loop ? n : n - 1; let near = 1e9, steep = 0; for (let i = 0; i < n; i += 2) near = Math.min(near, toLines(lines, q.P[i][0], q.P[i][1] + TALL * size, q.P[i][2])); for (let i = 0; i < m; i++) { const a = q.P[i], b = q.P[(i + 1) % n]; steep = Math.max(steep, Math.abs(b[1] - a[1]) / (hyp(b[0] - a[0], b[2] - a[2]) || 1e-6)); } const score = Math.min(near / size, 7) * 60 + Math.min(q.L, 760) * .12 - Math.max(0, steep - .25) * 160; if (!best || score > best.score + 1e-6) best = { ...q, size, clear: near, steep: Math.atan(steep) * 180 / Math.PI, score }; };
  const all = (way, loop) => { const c = way.filter(id => level.nodes[id].role === 'chime').length; for (let m = 0; m < 1 << c; m++) judge(lay(level, way, loop, Array.from({ length: c }, (_, i) => m >> i & 1 ? 1 : -1))); };
  for (const way of R.out) all(way, true); if (!best && R.chain.length > 1) all(R.chain, false); if (!best) return null;
  const { P, L, loop, way, size, deep, clear, steep } = best, n = P.length, pts = new Float32Array(n * 3), step = L / (loop ? n : n - 1); P.forEach((p, i) => pts.set(p, i * 3));
  const wrap = s => loop ? (s % L + L) % L : s < 0 ? 0 : s > L ? L : s, F = { i: 0, j: 0, t: 0 }, find = s => { s = wrap(s) / step; F.i = Math.min(loop ? n - 1 : n - 2, Math.floor(s)); F.t = s - F.i; F.j = loop ? (F.i + 1) % n : F.i + 1; return F; }, hit = { d: 0, s: 0 };
  const T = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = (loop ? (i - 1 + n) % n : Math.max(0, i - 1)) * 3, b = (loop ? (i + 1) % n : Math.min(n - 1, i + 1)) * 3, x = pts[b] - pts[a], y = pts[b + 1] - pts[a + 1], z = pts[b + 2] - pts[a + 2], l = hyp(x, y, z) || 1; T.set([x / l, y / l, z / l], i * 3); }
  const rail = {
    loop, length: L, size, deep, clear, steep, way, pts, count: n, step, wrap,
    // where the line is after s metres, and which way it goes there. o: anything with set(x, y, z)
    at(s, o) { const { i, j, t } = find(s), a = i * 3, b = j * 3; return o.set(pts[a] + (pts[b] - pts[a]) * t, pts[a + 1] + (pts[b + 1] - pts[a + 1]) * t, pts[a + 2] + (pts[b + 2] - pts[a + 2]) * t); },
    dir(s, o) { const { i, j, t } = find(s), a = i * 3, b = j * 3, x = T[a] + (T[b] - T[a]) * t, y = T[a + 1] + (T[b + 1] - T[a + 1]) * t, z = T[a + 2] + (T[b + 2] - T[a + 2]) * t, l = hyp(x, y, z) || 1; return o.set(x / l, y / l, z / l); },
    // the nearest place on it: {d: metres to the middle of the train that would stand there, s: metres along}. One object, used again and again
    near(x, y, z) { let b = 1e18, k = 0; const h = TALL * .5 * size; for (let i = 0; i < n; i++) { const X = x - pts[i * 3], Y = y - pts[i * 3 + 1] - h, Z = z - pts[i * 3 + 2], d = X * X + Y * Y + Z * Z; if (d < b) { b = d; k = i; } } hit.d = Math.sqrt(b); hit.s = k * step; return hit; },
    // the room it is in after s metres, or null in the passages
    room(s) { const { i } = find(s), x = pts[i * 3], y = pts[i * 3 + 1] + deep, z = pts[i * 3 + 2]; for (const id of way) { const N = level.nodes[id]; if (((x - N.pos[0]) / N.rad[0]) ** 2 + ((y - N.pos[1]) / N.rad[1]) ** 2 + ((z - N.pos[2]) / N.rad[2]) ** 2 < 1) return id; } return null; }
  };
  // where it can stand: the middle of its stretch through each room, in the order it comes to them
  const flat = (i, N) => hyp(pts[(i % n) * 3] - N.pos[0], pts[(i % n) * 3 + 2] - N.pos[2]);
  rail.stops = way.map(id => { const N = level.nodes[id]; let k = 0; if (N.role === 'chime') { const on = i => flat(i, N) < WIDE + 2.5; let a = 0; for (let i = 0; i < n; i++) if (on(i) && !on(i + n - 1)) { a = i; break; } let c = 0; while (c < n && on(a + c)) c++; k = (a + (c >> 1)) % n; } else for (let i = 1; i < n; i++) if (flat(i, N) < flat(k, N)) k = i; return { node: id, role: N.role, s: k * step }; });
  return rail;
}
// Room for the train, whatever the forms of the rooms have put in its way: air prims for compileLevel
export function railClear(rail) { const out = [], r = 4.3 * rail.size, h = TALL * .5 * rail.size, n = rail.count, P = i => [rail.pts[i * 3], rail.pts[i * 3 + 1] + h, rail.pts[i * 3 + 2]], K = 4; for (let i = 0; i < (rail.loop ? n : n - 1); i += K) out.push({ k: 'cap', a: P(i), b: P(rail.loop ? (i + K >= n ? 0 : i + K) : Math.min(n - 1, i + K)), ra: r, rb: r }); return out; }
