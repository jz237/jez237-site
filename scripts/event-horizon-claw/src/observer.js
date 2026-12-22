import { kl, lower, raise, tetrad, rOf, arriving } from './kerr.js';
// An observer is an event plus a 4-velocity. Everything the eye does — aberration, colour
// shift, brightening — comes out of this one local frame.
export class Observer {
  constructor(a, X, u) { this.a = a; this.set(X, u); }
  set(X, u) { this.X = X.slice(0, 4); this.u = u.slice(); this.k = kl(X[1], X[2], X[3], this.a); this.r = this.k.r; this.e = tetrad(X, u, this.a); this.cov = this.e.map((v) => lower(this.k, v)); return this; }
  static fromState(a, s) { const k = kl(s[1], s[2], s[3], a); return new Observer(a, [...s.slice(0, 4)], raise(k, [...s.slice(4, 8)])); }
  ray(n) { return arriving(this.X, this.e, n, this.a); }
  gSky(n) { const c = this.cov; return -1 / (c[0][0] - n[0] * c[1][0] - n[1] * c[2][0] - n[2] * c[3][0]); }
}
// Zero-angular-momentum hovering frame (outside the horizon).
export function hoverU(X, a) {
  const [, x, y, z] = X, k = kl(x, y, z, a), r = k.r, T = [1, 0, 0, 0], F = [0, -y, x, 0];
  const d = (p, q) => { const w = lower(k, q); return p[0] * w[0] + p[1] * w[1] + p[2] * w[2] + p[3] * w[3]; };
  // ZAMO in Kerr–Schild: combination of the two symmetries with L = 0 — valid where it is timelike
  const w = -d(T, F) / d(F, F), v = T.map((q, i) => q + w * F[i]), n = -d(v, v);
  return n > 0 ? v.map((q) => q / Math.sqrt(n)) : null;
}
export function boost(o, v) { // new 4-velocity from local 3-velocity [inward, up, spin]
  const g = 1 / Math.sqrt(1 - v[0] ** 2 - v[1] ** 2 - v[2] ** 2);
  return [0, 1, 2, 3].map((i) => g * (o.e[0][i] + v[0] * o.e[1][i] + v[1] * o.e[2][i] + v[2] * o.e[3][i]));
}
