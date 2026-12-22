import { solveLight, shift, beamArea, crossings, rayAtT } from './seek.js'; import { arriving, trace, skyDir } from './kerr.js'; import { LANTERNS, lanternPath, Worldline } from './worldlines.js'; import { PLACES } from './places.js'; import { bbRGB } from './spectrum.js';
// Every distant lantern is a real worldline. What we draw is where its light says it was.
export class Lights {
  constructor(a, path) { this.a = a; this.path = path; this.items = []; LANTERNS.forEach((q, i) => this.add(lanternPath(q, a, { back: 700 }), { id: i + 1, T: 11000, L: [0.4, 0.6, 0.9, 0.9, 1.8, 4, 3.2][i] })); this.pulsar = { n: [-1, 0, 0], g: 1, ok: false }; }
  // Starting guesses along the film (tools/seeds.mjs). They only tell the solver where to begin; the light is solved every frame.
  useSeeds(tab) { for (const it of this.items) { const t = tab[it.id]; if (t) it.table = t; } }
  static seedAt(t, s) { for (const seg of t) { const n = seg.v.length / 4; const x = (s - seg.s0) / seg.ds; if (x < -0.01 || x > n - 0.99) continue; const i = Math.max(0, Math.min(n - 2, Math.floor(x))), u = Math.max(0, Math.min(1, x - i)), q = [0, 1, 2, 3].map((k) => seg.v[i * 4 + k] * (1 - u) + seg.v[i * 4 + 4 + k] * u), m = Math.hypot(q[0], q[1], q[2]); return { n: [q[0] / m, q[1] / m, q[2] / m], tau: q[3] }; } return null; }
  add(line, o = {}) { const it = { line, id: 0, T: 11000, L: 1, on: true, g: 1, amp: 0, n: null, tau: 0, ...o }; this.items.push(it); return it; }
  shifted(dt, o) { const s = this.path.at(0), w = new Worldline(this.a); w.tau = this.path.tau.slice(); w.s = this.path.s.map((q) => { const c = Float64Array.from(q); c[0] += dt; return c; }); w.v = this.path.v; return this.add(w, o); }
  // first guess after a jump: aim along the straight line to where the lantern was one light-crossing ago
  guess(o, it) {
    let best = null; const T = it.line, X = o.X; const lo = T.tau[0], hi = T.tauAtT(Math.min(X[0], T.s.at(-1)[0]) - 1e-3);
    // scan emission times; take the candidate whose local direction, once traced, lands nearest
    const cands = []; for (let i = 0; i < 26; i++) { const u = i / 25, tau = hi - (hi - lo) * u ** 3 * 0.5, L = T.at(tau), d = [L[1] - X[1], L[2] - X[2], L[3] - X[3]], R = Math.hypot(...d), lag = X[0] - L[0]; cands.push([Math.abs(lag - R) / (R + 0.3), tau, d]); }
    cands.sort((p, q) => p[0] - q[0]);
    for (const [, tau, d] of cands.slice(0, 5)) { const v = [0, ...d], n = [1, 2, 3].map((i) => { const c = o.cov[i]; return c[1] * v[1] + c[2] * v[2] + c[3] * v[3]; }), m = Math.hypot(...n); const r = solveLight(X, o.e, T, { n: n.map((q) => q / m), tau }, this.a, { iters: 14, tol: 1e-7, goal: 1e-6 }); if (r && r.err < 1e-3 && (!best || r.err < best.err)) best = r; if (best && best.err < 1e-6) break; }
    return best;
  }
  solve(o, { jump = false, fine = false, film = null } = {}) {
    const a = this.a; this.solved = 0;
    for (const it of this.items) {
      if (!it.on) continue; let r = null; const first = it.line.s[0][0]; if (o.X[0] <= first) { it.n = null; continue; }
      if (it.n && !jump) r = solveLight(o.X, o.e, it.line, it, a, { iters: fine ? 8 : 3, tol: fine ? 1e-10 : 1e-8, goal: fine ? 1e-10 : 3e-7 });
      if (!r || r.err > 1e-2) { const sd = film !== null && it.table ? Lights.seedAt(it.table, film) : null, g = sd ? solveLight(o.X, o.e, it.line, sd, a, { iters: 14, tol: 1e-9, goal: fine ? 1e-10 : 3e-7 }) : null; r = g && g.err < 1e-3 ? g : film !== null && it.table && !sd ? null : this.guess(o, it); }
      if (!r || r.err > 0.05) { it.n = null; it.amp = 0; continue; }
      it.n = r.n; it.tau = r.tau; it.err = r.err; const st = it.line.at(r.tau); it.g = shift(o.X, o.e, r.n, st, a); if (!(it.g > 0)) { it.n = null; it.amp = 0; continue; } it.area = r.J ? beamArea(r.J, st, a) : 1; it.state = st;
      it.cross = this.tick % 6 === 0 || jump || it.crossed === undefined ? (it.crossed = crossings(o.X, o.e, r.n, st[0], a)) : it.crossed; this.solved++;
      const beat = it.beat ? 0.12 + 0.88 * Math.exp(-(((((r.tau / it.beat) % 1) + 1) % 1) * 5)) : 1;
      it.amp = (it.L * beat) / Math.max(it.area, 0.02); it.rgb = bbRGB(Math.max(300, it.T * it.g));
    }
    this.tick = (this.tick || 0) + 1; this.solvePulsar(o, jump); return this.items;
  }
  // the pulsar is infinitely far: solve for the direction whose traced ray leaves toward it
  solvePulsar(o, jump) {
    const a = this.a, want = PLACES.pulsar; let n = this.pulsar.ok && !jump ? this.pulsar.n : null; const F = (q) => { const t = trace(arriving(o.X, o.e, q, a), a, { tol: 1e-8, far: 1500 }); return t.fate === 'sky' ? skyDir(t.s, a) : null; }, u = (v) => { const m = Math.hypot(...v); return v.map((q) => q / m); };
    if (!n) { const v = [1, 2, 3].map((i) => o.cov[i][1] * want[0] + o.cov[i][2] * want[1] + o.cov[i][3] * want[2]); n = u(v); }
    let err = 9; for (let it = 0; it < (jump ? 14 : 2); it++) { const h = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], x = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], b1 = u(x(h, n)), b2 = x(n, b1), f = F(n); if (!f) break; const d = 1e-5, f1 = F(u(n.map((c, i) => c + d * b1[i]))), f2 = F(u(n.map((c, i) => c + d * b2[i]))); if (!f1 || !f2) break;
      const e1 = u(x(h, want)), e2 = x(want, e1), pr = (v) => [v[0] * e1[0] + v[1] * e1[1] + v[2] * e1[2], v[0] * e2[0] + v[1] * e2[1] + v[2] * e2[2]], r0 = pr(f), ra = pr(f1), rb = pr(f2), A1 = (ra[0] - r0[0]) / d, B1 = (rb[0] - r0[0]) / d, C1 = (ra[1] - r0[1]) / d, D1 = (rb[1] - r0[1]) / d, det = A1 * D1 - B1 * C1; err = Math.hypot(...r0); const front = f[0] * want[0] + f[1] * want[1] + f[2] * want[2] > 0; this.pulsar.det = Math.abs(det); if (front && err < 1e-9) break;
      let da = (-r0[0] * D1 + r0[1] * B1) / det, db = (-r0[1] * A1 + r0[0] * C1) / det; const m = Math.hypot(da, db), k = Math.min(1, 0.3 / (m || 1)); n = u(n.map((c, i) => c + k * (da * b1[i] + db * b2[i]))); }
    this.pulsar.n = n; this.pulsar.ok = err < 1e-2; this.pulsar.err = err; this.pulsar.g = o.gSky(n);
  }
}
