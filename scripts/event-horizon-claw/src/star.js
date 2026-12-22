import { kl, lower, raise, rOf, place } from './kerr.js'; import { Observer, hoverU, boost } from './observer.js'; import { Worldline } from './worldlines.js'; import { solveLight, shift, beamArea, crossings } from './seek.js'; import { bbRGB } from './spectrum.js';
// An orange giant, one solar mass and ten solar radii. This hole pulls it apart near r = 27.
// The star falls as one body; at the tidal radius each slice keeps its own energy and becomes its own free fall.
// Liberty: the energy spread is widened 12 times, so the stream wraps in a few orbits instead of a few dozen.
const N = 44, RSTAR = 0.0633, RT = 26.6, SPREAD = 12;
const state = (o) => [...o.X, ...lower(o.k, o.u)];
export class Victim {
  constructor(a, t) {
    this.a = a; const X = [t - 75, ...place(52, 1.05, this.phase(t), a)], h = new Observer(a, X, hoverU(X, a)), s0 = new Observer(a, X, boost(h, [0.02, 0.030, 0.078]));
    const whole = Worldline.from(state(s0), a, { back: 0, on: 2600, stopIn: 1.7, far: 300 }); let i = whole.s.findIndex((s) => rOf(s[1], s[2], s[3], a) < RT); if (i < 0) i = whole.s.length - 1; this.tear = whole.s[i][0]; this.whole = whole;
    const s = whole.s[i], o = Observer.fromState(a, [...s]), H = new Observer(a, o.X, hoverU(o.X, a)), w = H.cov, g = -w[0].reduce((q, c, k) => q + c * o.u[k], 0), v = [1, 2, 3].map((j) => w[j].reduce((q, c, k) => q + c * o.u[k], 0) / g), V = Math.hypot(...v), dir = v.map((q) => q / V), dE = (RSTAR / RT ** 2) * SPREAD;
    this.nodes = Array.from({ length: N }, (_, n) => { const x = (2 * n) / (N - 1) - 1, dv = (x * dE) / V, u = boost(H, dir.map((q) => q * (V + dv))), y = o.X.slice(); return { x, line: Worldline.from([...y, ...lower(o.k, u)], a, { back: 0, on: 5200, stopIn: 1.62, far: 260, tol: 1e-9 }), mass: Math.exp(-x * x * 1.6), n: null, tau: 0 }; });
    this.end = Math.min(...this.nodes.map((q) => q.line.s.at(-1)[0])); this.k = 0;
  }
  phase(t) { return (t * 0.37) % 6.283; }
  // solve for the light of the star, then of the stream, a share of the slices each frame
  update(o, all) {
    const a = this.a, t = o.X[0], D = (s) => Math.hypot(s[1] - o.X[1], s[2] - o.X[2], s[3] - o.X[3]); this.now = t; this.torn = t - 30 > this.tear;
    const find = (it, line) => { const last = line.s.at(-1)[0], T = Math.min(t, last) - 1e-3; let tau = line.tauAtT(Math.max(line.s[0][0] + 1e-3, Math.min(T, t - 10))); for (let i = 0; i < 5; i++) { const s = line.at(tau); tau = line.tauAtT(Math.max(line.s[0][0] + 1e-3, Math.min(T, t - D(s)))); } const s = line.at(tau), d = [s[1] - o.X[1], s[2] - o.X[2], s[3] - o.X[3]], n = [1, 2, 3].map((i) => o.cov[i][1] * d[0] + o.cov[i][2] * d[1] + o.cov[i][3] * d[2]), m = Math.hypot(...n); let r = it.n ? solveLight(o.X, o.e, line, it, a, { iters: 2, tol: 1e-6, goal: 1e-3 }) : null; if (!r || r.err > 0.05) r = solveLight(o.X, o.e, line, { n: n.map((q) => q / m), tau }, a, { iters: 7, tol: 1e-6, goal: 1e-3 }); if (!r || r.err > 0.3 || r.tau > line.tau.at(-1) - 1e-3 || r.tau < line.tau[0] - 0.5) { it.n = null; return; } it.n = r.n; it.tau = r.tau; const q = line.at(r.tau); it.s = q; it.g = shift(o.X, o.e, r.n, q, a) || 0.01; it.area = r.J ? beamArea(r.J, q, a) : 900; };
    if (!this.torn) { this.body ||= {}; find(this.body, this.whole); return; }
    const share = all ? 1 : 3; for (let i = this.k; i < N; i += share) { const q = this.nodes[i]; find(q, q.line); if (q.n) q.cross = crossings(o.X, o.e, q.n, q.s[0], a) > 0; } this.k = (this.k + 1) % share;
    // where two passes of the stream meet, their speed turns to heat
    for (let i = 0; i < N; i++) { const p = this.nodes[i]; if (!p.n) continue; let near = 9; for (let j = 0; j < N; j++) { if (Math.abs(i - j) < 5) continue; const q = this.nodes[j]; if (!q.n) continue; const a1 = p.s, b1 = q.s, c = (a1[5] * b1[5] + a1[6] * b1[6] + a1[7] * b1[7]) / (Math.hypot(a1[5], a1[6], a1[7]) * Math.hypot(b1[5], b1[6], b1[7])); if (c < 0.93) near = Math.min(near, Math.hypot(a1[1] - b1[1], a1[2] - b1[2], a1[3] - b1[3])); } const want = Math.exp(-near * near * 0.25); p.hot = (p.hot || 0) + (want - (p.hot || 0)) * (want > (p.hot || 0) ? 0.35 : 0.03); }
  }
  point(gain) { const b = this.body; if (this.torn || !b?.n) return null; return { n: b.n, rgb: bbRGB(4300 * b.g), amp: (gain * 60) / b.area, cross: 0, env: 1e-6 }; }
  // ribbon vertices for the engine: clip position, colour, side, crossing flag
  ribbon(cam, tan, size) {
    if (!this.torn) return null; const V = [], pr = (n) => [0, 1, 2].map((k) => cam[k * 3] * n[0] + cam[k * 3 + 1] * n[1] + cam[k * 3 + 2] * n[2]), P = this.nodes.map((q) => (q.n ? pr(q.n) : null)), px = (v) => [(v[0] / -v[2] / tan[0]) * size[0] * 0.5, (v[1] / -v[2] / tan[1]) * size[1] * 0.5], mix = (a, b, u) => a.map((q, i) => q + (b[i] - q) * u);
    for (let i = 0; i < N - 1; i++) { const a = P[i], b = P[i + 1], A = this.nodes[i], B = this.nodes[i + 1]; if (!a || !b || a[2] > -0.05 || b[2] > -0.05) continue; const p0 = P[i - 1] && P[i - 1][2] < -0.05 ? P[i - 1] : a, p3 = P[i + 2] && P[i + 2][2] < -0.05 ? P[i + 2] : b, x0 = px(p0), x1 = px(a), x2 = px(b), x3 = px(p3), L = Math.hypot(x2[0] - x1[0], x2[1] - x1[1]); if (L > size[0] * 0.8) continue;
      const S = 8, pt = (u) => [0, 1].map((k) => 0.5 * (2 * x1[k] + (x2[k] - x0[k]) * u + (2 * x0[k] - 5 * x1[k] + 4 * x2[k] - x3[k]) * u * u + (3 * x1[k] - x0[k] - 3 * x2[k] + x3[k]) * u ** 3)); const row = []; const sp = Math.hypot(A.s[1] - B.s[1], A.s[2] - B.s[2], A.s[3] - B.s[3]);
      for (let j = 0; j <= S; j++) { const u = j / S, c = pt(u), e = pt(u + 0.02), f = pt(u - 0.02), t = [e[0] - f[0], e[1] - f[1]], m = Math.hypot(...t) || 1, nx = -t[1] / m, ny = t[0] / m, q = (x, y) => x + (y - x) * u, hot = q(A.hot || 0, B.hot || 0), lump = 0.72 + 0.28 * Math.sin((i + u) * 2.7 + 1.3) * Math.sin((i + u) * 1.13), wd = (0.55 + 0.9 * hot) * (0.75 + 0.5 * lump) / Math.sqrt(q(A.area, B.area)), w0 = (wd / tan[1]) * size[1] * 0.5, w = Math.max(w0, 2.6), g = q(A.g, B.g), T = (4200 + 1500 / (1 + sp) + 9500 * hot) * g, col = bbRGB(Math.max(500, T)), den = (Math.min(1, w0 / w) * q(A.mass, B.mass) * 1.5 * lump * Math.min(1, 1.6 / (0.35 + sp))) * (0.8 + 2.2 * hot); row.push([c, [nx * w, ny * w], col.map((z) => z * den), A.cross || B.cross ? 1 : 0]); }
      // a bright spine with looser strands peeling off it
      for (let z = 0; z < 4; z++) { const R = row.map(([c, n, k, x], j) => { if (!z) return [c, n, k.map((y) => y * (0.35 + 0.65 / (1 + 0.9 * sp))), x]; const q = i + j / S, off = 1.5 * Math.sin(q * (1.3 + 0.37 * z) + z * 2.1) + 0.7 * Math.sin(q * 3.1 + z), wide = 1.5 + 0.8 * Math.sin(q * 0.9 + z * 1.7); return [[c[0] + n[0] * off, c[1] + n[1] * off], [n[0] * wide, n[1] * wide], k.map((y) => y * (0.22 + 0.13 * Math.sin(q * 1.7 + z * 4))), x]; });
        for (let j = 0; j < S; j++) for (const [r, s] of [[j, -1], [j + 1, -1], [j, 1], [j, 1], [j + 1, -1], [j + 1, 1]]) { const [c, n, k, x] = R[r]; V.push(((c[0] + n[0] * s) / size[0]) * 2, ((c[1] + n[1] * s) / size[1]) * 2, k[0], k[1], k[2], s, x); } } }
    return new Float32Array(V);
  }
}
