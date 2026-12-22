import { flow, dp5, grow, rOf, kl, arriving, tetrad } from './kerr.js';
// Find the light of a moving lantern: the local direction n in which it is seen now,
// and the moment on its own worldline when that light left it.
// Unknowns: two angles on the view sphere and the emission time.
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const m = Math.hypot(...v); return v.map((q) => q / m); };
export function basis(n) { const h = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], u = unit(cross(h, n)); return [u, cross(n, u)]; }
// March the ray back until it reaches the lantern's time-slice neighbourhood: we stop where
// t_ray(λ) = t of the lantern event tau; residual is the 3 spatial differences.
const buf = [new Float64Array(8), new Float64Array(8)];
export function rayAtT(s0, t, a, tol = 1e-9, watch) {
  let s = buf[0], n = buf[1]; s.set(s0); if (s[0] <= t) return Float64Array.from(s);
  let h = -0.05 * Math.max(0.05, rOf(s[1], s[2], s[3], a)); const v = new Float64Array(8);
  for (let i = 0; i < 4000; i++) {
    flow(s, a, v); const need = (t - s[0]) / v[0]; let last = false;
    if (Math.abs(need) < 1e-13) break;
    if (Math.abs(h) >= Math.abs(need)) { h = need; last = true; }
    const e = dp5(s, h, a, n, tol);
    if (e > 1 || !Number.isFinite(e)) { h *= Number.isFinite(e) ? grow(e) : 0.2; if (Math.abs(h) < 1e-15) return null; continue; }
    if (watch) watch(s, n);
    const q = s; s = n; n = q;
    if (last && Math.abs(s[0] - t) < 1e-12 * (1 + Math.abs(t))) break;
    h *= grow(e);
  }
  return Float64Array.from(s);
}
export function solveLight(X, e, line, guess, a, { iters = 12, tol = 1e-9, goal = 1e-8 } = {}) {
  let n = guess.n.slice(), tau = guess.tau, best = null, J = null;
  const F = (n1, tau1) => { const L = line.at(tau1), s = rayAtT(arriving(X, e, n1, a), L[0], a, tol); return s && [s[1] - L[1], s[2] - L[2], s[3] - L[3]]; };
  for (let it = 0; it < iters; it++) {
    const [b1, b2] = basis(n), f = F(n, tau); if (!f) return best;
    const err = Math.hypot(...f); if (!best || err < best.err) best = { n: n.slice(), tau, err, it, J };
    if (err < goal && J) break;
    const d = 1e-6, dT = 1e-6, col = [];
    for (const b of [b1, b2]) { const q = F(unit(n.map((c, i) => c + d * b[i])), tau); if (!q) return best; col.push(q.map((c, i) => (c - f[i]) / d)); }
    { const q = F(n, tau + dT); if (!q) return best; col.push(q.map((c, i) => (c - f[i]) / dT)); }
    J = [col[0], col[1]]; if (best) best.J = J;
    if (err < goal) break;
    const det = (A, B, C) => A[0] * (B[1] * C[2] - B[2] * C[1]) - A[1] * (B[0] * C[2] - B[2] * C[0]) + A[2] * (B[0] * C[1] - B[1] * C[0]);
    const m = f.map((q) => -q), D = det(...col); if (!D) return best;
    let x = [det(m, col[1], col[2]) / D, det(col[0], m, col[2]) / D, det(col[0], col[1], m) / D];
    const big = Math.hypot(x[0], x[1]), cap = Math.min(1, 0.25 / (big || 1));
    x = x.map((q) => q * cap);
    n = unit(n.map((c, i) => c + x[0] * b1[i] + x[1] * b2[i])); tau += x[2];
  }
  if (best) best.J ||= J; return best;
}
// Beam area at the source per unit solid angle in the eye (an invariant), so flux = L g^4 / area.
export function beamArea(J, state, a) {
  const k = kl(state[1], state[2], state[3], a), g = (p, q) => { const sp = p[0] * k.l[1] + p[1] * k.l[2] + p[2] * k.l[3], sq = q[0] * k.l[1] + q[1] * k.l[2] + q[2] * k.l[3]; return p[0] * q[0] + p[1] * q[1] + p[2] * q[2] + k.f * sp * sq; };
  return Math.sqrt(Math.max(1e-12, g(J[0], J[0]) * g(J[1], J[1]) - g(J[0], J[1]) ** 2));
}
// How many times does the light cross the disk plane on its way here (within the disk)?
export function crossings(X, e, n, t, a, rOut = 20.5) { let c = 0; rayAtT(arriving(X, e, n, a), t, a, 1e-7, (p, q) => { if (p[3] > 0 !== q[3] > 0) { const r = rOf((p[1] + q[1]) / 2, (p[2] + q[2]) / 2, 0, a); if (r < rOut && r > 1.6) c++; } }); return c; }
// frequency factor g = observed / emitted for a source with 4-momentum per mass U_mu
export function shift(X, e, n, lineState, a) {
  const s = rayAtT(arriving(X, e, n, a), lineState[0], a, 1e-10); if (!s) return 0; const k = kl(s[1], s[2], s[3], a);
  const u = [lineState[4], lineState[5], lineState[6], lineState[7]];
  // k·u with inverse metric
  const S1 = -s[4] + k.l[1] * s[5] + k.l[2] * s[6] + k.l[3] * s[7], S2 = -u[0] + k.l[1] * u[1] + k.l[2] * u[2] + k.l[3] * u[3];
  return 1 / -(-s[4] * u[0] + s[5] * u[1] + s[6] * u[2] + s[7] * u[3] - k.f * S1 * S2);
}
