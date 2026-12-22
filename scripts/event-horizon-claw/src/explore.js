import { flow, dp5, grow, rOf, unplace, place, kl, raise, lower, spinOf } from './kerr.js'; import { Observer, hoverU, boost } from './observer.js'; import { Worldline } from './worldlines.js';
export const isco = (a) => { const z1 = 1 + Math.cbrt(1 - a * a) * (Math.cbrt(1 + a) + Math.cbrt(1 - a)), z2 = Math.sqrt(3 * a * a + z1 * z1); return 3 + z2 - Math.sqrt((3 - z1) * (3 + z1 + 2 * z2)); };
// A ship with a real engine. State: event + covariant 4-velocity; thrust is applied in its own frame.
export class Ship {
  constructor(a, o) { this.a = a; this.take(o); this.mode = 'fall'; this.push = [0, 0, 0]; this.proper = 0; }
  take(o) { this.X = o.X.slice(0, 4); this.u = o.u.slice(); }
  get obs() { return new Observer(this.a, this.X, this.u); }
  get r() { return rOf(this.X[1], this.X[2], this.X[3], this.a); }
  get inside() { return this.r < 1 + Math.sqrt(1 - this.a * this.a); }
  setMode(m) {
    if (m === 'hover') { const u = !this.inside && hoverU(this.X, this.a); if (!u) return false; this.u = u; }
    if (m === 'orbit') { const r = this.r; if (this.inside || r < 1.95) return false; const h = hoverU(this.X, this.a); if (!h) return false; const o = new Observer(this.a, this.X, h); // speed of the circular geodesic at this radius, seen by the hovering frame
      const O = 1 / (r ** 1.5 + this.a), [, x, y] = this.X, F = [1, -O * y, O * x, 0], l = lower(o.k, F), n = -(F[0] * l[0] + F[1] * l[1] + F[2] * l[2]); if (n <= 0.01) return false; this.u = F.map((q) => q / Math.sqrt(n)); }
    this.mode = m; return true;
  }
  move(dr, dth, dph) { // free flight while hovering: relative radius, polar angle, azimuth
    const p = unplace(this.X[1], this.X[2], this.X[3], this.a), rp = 1 + Math.sqrt(1 - this.a ** 2); const r = Math.min(160, Math.max(rp + 0.03, p.r * Math.exp(dr))), th = Math.min(3.09, Math.max(0.05, p.th + dth)); this.X = [this.X[0], ...place(r, th, p.ph + dph, this.a)]; const u = hoverU(this.X, this.a); if (u) this.u = u; else { const o = r + 0.02; this.X = [this.X[0], ...place(Math.max(o, 2.02), th, p.ph + dph, this.a)]; this.u = hoverU(this.X, this.a) || this.u; }
  }
  // advance own time by dtau with thrust (units of 1/M, local frame inward, up, spinward)
  step(dtau) {
    if (this.mode === 'hover') { this.X = this.X.slice(); this.X[0] += dtau * this.u[0]; if (this.u[1] || this.u[2]) { const [x, y] = [this.X[1], this.X[2]], w = (x * this.u[2] - y * this.u[1]) / (x * x + y * y); void w; } this.proper += dtau; return true; }
    let left = dtau; const T = Math.hypot(...this.push); let guard = 0;
    while (left > 1e-12 && guard++ < 400) {
      const r = this.r; if (r < 0.4 * 1.0005 && this.a === 0.8) return false; if (r < (1 - Math.sqrt(1 - this.a ** 2)) * 1.0005 || r < 0.05) return false; let h = Math.min(left, 0.02 * r ** 1.5 + 2e-4, T ? 0.12 / T : 1);
      const k = kl(this.X[1], this.X[2], this.X[3], this.a), s = Float64Array.from([...this.X, ...lower(k, this.u)]), n = new Float64Array(8); let e = dp5(s, h, this.a, n, 1e-10); while (!(e <= 1) && h > 1e-9) { h *= Number.isFinite(e) ? Math.max(0.2, grow(e)) : 0.2; e = dp5(s, h, this.a, n, 1e-10); }
      this.X = [n[0], n[1], n[2], n[3]]; const k2 = kl(n[1], n[2], n[3], this.a); this.u = raise(k2, [...n.slice(4)]);
      // hold the 4-velocity to unit length; hard burns would otherwise let rounding creep in
      { const w = lower(k2, this.u), n2 = -(this.u[0] * w[0] + this.u[1] * w[1] + this.u[2] * w[2] + this.u[3] * w[3]); if (n2 > 0.25 && n2 < 4) { const q = 1 / Math.sqrt(n2); this.u = this.u.map((z) => z * q); } }
      if (T) { const o = new Observer(this.a, this.X, this.u), v = this.push.map((q) => Math.tanh(T * h) * (q / T)); const v2 = boost(o, v); if (Math.max(...v2.map(Math.abs)) < 400) this.u = v2; } // no engine needs more than 400 times its rest energy here
      left -= h; this.proper += h;
    } return true;
  }
  // own time left on free fall from here to the inner horizon (null if it never gets there)
  timeLeft() { const s = new Ship(this.a, { X: this.X, u: this.u }), rm = 1 - Math.sqrt(1 - this.a ** 2); let t = 0; for (let i = 0; i < 900; i++) { const r = s.r; if (r <= rm * 1.002) return t; const h = 0.012 * Math.max(r, 0.2) ** 1.5; const X = s.X, u = s.u; if (!s.step(h)) return t; const d = s.r - r; if (s.r < rm) return t + h * ((r - rm) / (r - s.r)); if (r > 1.7 && d > 0 && i > 200) return null; t += h; } return null; }
  // drop a lantern: it leaves with our velocity (when we hover it simply starts to fall)
  drop() { const k = kl(this.X[1], this.X[2], this.X[3], this.a), v = boost(this.obs, [0.02, 0.012, 0.0]); return Worldline.from([...this.X, ...lower(k, v)], this.a, { back: 0, on: 4000, stopIn: (1 - Math.sqrt(1 - this.a ** 2)) * 1.001, far: 400 }); }
}
// physical sizes for a hole of M solar masses
export const units = (M) => ({ sec: 4.925490947e-6 * M, km: 1.476625038 * M, tide: (r) => { const L = 1.476625038e3 * M, c = 299792458; return (2 * c * c * 1.8) / (L * L * r ** 3); } }); // head-to-foot stretch on 1.8 m, m/s²
