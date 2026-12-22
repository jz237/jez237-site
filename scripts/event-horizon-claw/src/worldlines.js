import { flow, dp5, grow, rOf, place, kl, raise, lower, tetrad, fallState, fallU, arriving, trace } from './kerr.js';

// A sampled timelike geodesic with cubic Hermite interpolation in proper time.
export class Worldline {
  constructor(a) { this.a = a; this.tau = []; this.s = []; this.v = []; }
  static from(s0, a, { back = 0, on = 0, stopIn = 0.02, tol = 1e-12, far = 1e9, tau0 = 0 } = {}) {
    const run = (dir, T) => {
      const out = []; let s = Float64Array.from(s0), n = new Float64Array(8), h = dir * 1e-3, tau = 0;
      while (Math.abs(tau) < T) {
        if (Math.abs(tau + h) > T) h = dir * (T - Math.abs(tau)) || dir * 1e-15;
        const r0 = rOf(s[1], s[2], s[3], a); h = dir * Math.min(Math.abs(h), 0.05 * r0 ** 1.5 + 0.002);
        const e = dp5(s, h, a, n, tol); if (e > 1 || !Number.isFinite(e)) { h *= Number.isFinite(e) ? grow(e) : 0.2; if (Math.abs(h) < 1e-13) break; continue; }
        tau += h; s = Float64Array.from(n); out.push([tau, s]);
        const r = rOf(s[1], s[2], s[3], a); if (r < stopIn || r > far) break;
        h *= grow(e);
      }
      return out;
    };
    const w = new Worldline(a), all = [...run(-1, back).reverse(), [0, Float64Array.from(s0)], ...run(1, on)];
    for (const [q, s] of all) { w.tau.push(q + tau0); w.s.push(s); w.v.push(flow(s, a, new Float64Array(8))); }
    return w;
  }
  at(tau) {
    const T = this.tau; let lo = 0, hi = T.length - 1;
    if (tau <= T[0]) hi = 1; else if (tau >= T[hi]) lo = hi - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; T[m] <= tau ? (lo = m) : (hi = m); }
    const h = T[hi] - T[lo], u = (tau - T[lo]) / h, A = this.s[lo], B = this.s[hi], C = this.v[lo], D = this.v[hi];
    const h00 = (1 + 2 * u) * (1 - u) ** 2, h10 = u * (1 - u) ** 2, h01 = u * u * (3 - 2 * u), h11 = u * u * (u - 1), o = new Float64Array(8);
    for (let i = 0; i < 8; i++) o[i] = h00 * A[i] + h10 * h * C[i] + h01 * B[i] + h11 * h * D[i];
    return o;
  }
  // proper time at a Kerr–Schild time (t increases along every worldline here)
  tauAtT(t) { let lo = this.tau[0], hi = this.tau.at(-1); for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; this.at(m)[0] < t ? (lo = m) : (hi = m); } return (lo + hi) / 2; }
}
export const TH = (80 * Math.PI) / 180, SEC = 366.30;
export const LANTERNS = [[1.0, 0, 0.35], [1.7, 0.3, 0.15], [2.4, 0.3, -0.2], [3.1, 0, -0.4], [3.8, -0.3, -0.25], [4.5, -0.33, 0.1], [5.2, 0.12, -0.05]];
export function guidePath(a = 0.8, rMax = 200) {
  const rp = 1 + Math.sqrt(1 - a * a);
  // tau from r=1.6 up to rMax (free fall ~ (2/3) r^1.5/√2)
  return Worldline.from(fallState(rp, TH, 0, 0, a), a, { back: 0.6 * rMax ** 1.5 + 60, on: 3, stopIn: 0.4 });
}
export function lanternPath([D, up, spin], a = 0.8, { shift = 0, back = 1500 } = {}) {
  const rp = 1 + Math.sqrt(1 - a * a), OH = a / (2 * rp), s = fallState(rp, TH, -OH * D + shift, -D, a), k = kl(s[1], s[2], s[3], a);
  const e = tetrad(s, raise(k, s.slice(4)), a), g = 1 / Math.sqrt(1 - up * up - spin * spin);
  const u = [0, 1, 2, 3].map((i) => g * (e[0][i] + up * e[2][i] + spin * e[3][i]));
  return Worldline.from([s[0], s[1], s[2], s[3], ...lower(k, u)], a, { back, on: 12, stopIn: 0.4005 });
}
