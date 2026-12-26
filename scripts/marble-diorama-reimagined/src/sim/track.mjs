// Railways: a closed line through points, a timetable along it, and where a vehicle stands at any moment. Everything is a pure
// function of time, so the simulation (motion 'track' in builder.mjs), the theme and the sound all see the very same train.
import { clamp, lerp, add, sub, mul, norm, cross, dist, dot } from './math.mjs';
const wrap = (x, n) => ((x % n) + n) % n;

/** Closed smooth curve through pts, measured by distance: at(s) -> {p, t} for any s (it goes round and round), near(p) -> s. */
export function closedLine(pts, per = 12) {
  const n = pts.length, N = n * per, Q = [], L = [0];
  for (let k = 0; k < n; k++) { const [a, b, c, d] = [pts[wrap(k - 1, n)], pts[k], pts[(k + 1) % n], pts[(k + 2) % n]]; for (let j = 0; j < per; j++) { const t = j / per; Q.push([0, 1, 2].map((i) => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t ** 3))); } }
  for (let k = 1; k <= N; k++) L.push(L[k - 1] + dist(Q[k % N], Q[k - 1])); const length = L[N];
  const D = Q.map((q, k) => norm(sub(Q[(k + 1) % N], Q[wrap(k - 1, N)])));
  const at = (s) => { s = wrap(s, length); let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (L[m] <= s) a = m; else b = m; } // cubic between samples: no kinks, however slowly it is travelled
    const h = L[b] - L[a], t = (s - L[a]) / h, A = Q[a], B = Q[b % N], U = D[a], V = D[b % N], t2 = t * t, t3 = t2 * t; return { p: [0, 1, 2].map((i) => (2 * t3 - 3 * t2 + 1) * A[i] + (t3 - 2 * t2 + t) * h * U[i] + (3 * t2 - 2 * t3) * B[i] + (t3 - t2) * h * V[i]), t: norm([0, 1, 2].map((i) => lerp(U[i], V[i], t))) }; };
  const near = (p) => { let s = 0, d = 1e9; for (let k = 0; k < N; k++) { const e = dist(Q[k], p); if (e < d) { d = e; s = L[k]; } } for (let h = 0.5; h > 1e-4; h /= 2) for (const q of [s - h, s + h]) { const e = dist(at(q).p, p); if (e < d) { d = e; s = q; } } return wrap(s, length); };
  return { length, at, near };
}

/** When a train is where. stops: [{s, wait}] in the order they are reached, the first one being where it stands at time 0.
 *  v: cruising speed, a: how briskly it starts and brakes, slow: [{from, to, v}]. The whole round takes exactly `period` seconds
 *  (cruising speed is found to suit). -> { period, dist(t), time(s) (first moment after 0 at which it reaches s), calls: [{s, in, out}], v } */
export function timetable({ length, stops, period, a = 4, slow = [], step = 0.05 }) {
  const N = Math.round(length / step), h = length / N, s0 = stops[0].s, halts = stops.map((o) => ({ ...o, k: Math.round(wrap(o.s - s0, length) / h) }));
  const drive = (v) => { // speed by distance: as fast as allowed, as gently as braking and starting demand
    const E = new Float64Array(N + 1).fill(v * v); for (const z of slow) for (let k = 0; k <= N; k++) if (wrap(s0 + k * h - z.from, length) <= wrap(z.to - z.from, length)) E[k] = Math.min(E[k], z.v * z.v);
    for (const o of halts) E[o.k] = 0; E[N] = 0; for (let k = 1; k <= N; k++) E[k] = Math.min(E[k], E[k - 1] + 2 * a * h); for (let k = N - 1; k >= 0; k--) E[k] = Math.min(E[k], E[k + 1] + 2 * a * h);
    const T = new Float64Array(N + 1); let t = halts[0].wait; const calls = [{ s: s0, in: 0, out: t }]; T[0] = t; for (let k = 1; k <= N; k++) { t += (2 * h) / (Math.sqrt(E[k]) + Math.sqrt(E[k - 1])); const o = k < N && halts.find((q) => q.k === k); T[k] = t; if (o) { calls.push({ s: o.s, in: t, out: t + o.wait }); t += o.wait; } } // T: arrival
    return { E, T, total: t, calls };
  };
  let lo = 1, hi = 60; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (drive(m).total > period) lo = m; else hi = m; } const { E, T, total, calls } = drive(hi), q = period / total, leave = new Map(halts.map((o, k) => [o.k, calls[k].out]));
  const dist_ = (time) => { const t = wrap(time, period) / q; if (t <= calls[0].out) return s0; let i = 0, j = N; while (j - i > 1) { const m = (i + j) >> 1; if (T[m] <= t) i = m; else j = m; } const t0 = leave.get(i) ?? T[i]; if (t <= t0) return s0 + i * h; const u = Math.sqrt(E[i]), acc = (E[i + 1] - E[i]) / (2 * h), x = t - t0; return s0 + i * h + clamp(u * x + 0.5 * acc * x * x, 0, h); };
  const time = (s) => { const x = wrap(s - s0, length) / h, i = Math.min(N - 1, Math.floor(x)), t0 = leave.get(i) ?? T[i]; return lerp(t0, T[i + 1], x - i) * q; };
  return { period, dist: dist_, time, v: hi, calls: calls.map((c) => ({ s: c.s, in: c.in * q, out: c.out * q })) };
}

/** Pose of a vehicle whose middle runs `back` behind the nose of the train. Like a real one it hangs between two bogies, `bogie` either side of the middle.
 *  +x of the model looks along the line; `lift` is the height of its middle over the rail. */
export function vehiclePose(line, s, bogie, lift) {
  const A = line.at(s + bogie).p, B = line.at(s - bogie).p, x = norm(sub(A, B)), z = norm(cross(x, [0, 1, 0])), y = cross(z, x), p = add(mul(add(A, B), 0.5), mul(y, lift));
  // rotation matrix with columns x, y, z -> quaternion
  const [m00, m10, m20] = x, [m01, m11, m21] = y, [m02, m12, m22] = z, tr = m00 + m11 + m22; let q;
  if (tr > 0) { const r = Math.sqrt(tr + 1) * 2; q = [(m21 - m12) / r, (m02 - m20) / r, (m10 - m01) / r, r / 4]; } else if (m00 > m11 && m00 > m22) { const r = Math.sqrt(1 + m00 - m11 - m22) * 2; q = [r / 4, (m01 + m10) / r, (m02 + m20) / r, (m21 - m12) / r]; } else if (m11 > m22) { const r = Math.sqrt(1 + m11 - m00 - m22) * 2; q = [(m01 + m10) / r, r / 4, (m12 + m21) / r, (m02 - m20) / r]; } else { const r = Math.sqrt(1 + m22 - m00 - m11) * 2; q = [(m02 + m20) / r, (m12 + m21) / r, r / 4, (m10 - m01) / r]; }
  return { p, q };
}
