import { trace, arriving, tetrad, fallState, raise, kl, constants, rOf } from '../src/kerr.js';
import { guidePath, lanternPath, LANTERNS, TH, SEC } from '../src/worldlines.js';
import { solveLight, shift } from '../src/seek.js';
const QUICK = process.argv.includes('quick');
const a = 0.8, D2R = Math.PI / 180;
const obs = (r, a1 = a) => { const s = fallState(r, TH, 0, 0, a1), k = kl(s[1], s[2], s[3], a1); return { X: s.slice(0, 4), e: tetrad(s, raise(k, s.slice(4)), a1) }; };
// black fraction by tracing an equal-area grid
function black(r, a1, n = 24000) {
  const o = obs(r, a1); let c = 0;
  for (let i = 0; i < n; i++) { const z = 1 - (2 * i + 1) / n, p = i * 2.399963229728653, q = Math.sqrt(1 - z * z); if (trace(arriving(o.X, o.e, [z, q * Math.cos(p), q * Math.sin(p)], a1), a1, { far: 60, tol: 1e-7 }).fate !== 'sky') c++; }
  return c / n;
}
const path = guidePath(); const tauOf = (r) => { let lo = path.tau[0], hi = path.tau.at(-1); for (let i = 0; i < 70; i++) { const m = (lo + hi) / 2, s = path.at(m); rOf(s[1], s[2], s[3], a) > r ? (lo = m) : (hi = m); } return lo; };
const end = tauOf(0.4);
console.log('fall 1.6→0.4', ((end - 0) * SEC).toFixed(3), 's');
console.log('r  secs  black%  radius  behind');
for (const r of [30, 10, 6, 3, 2, 1.6, 1.2, 0.8, 0.5, 0.42]) {
  const f = QUICK ? 0 : black(r, a, r > 5 ? 24000 : 8000), o = obs(r), b = arriving(o.X, o.e, [-1, 0, 0], a);
  console.log(r, ((end - tauOf(r)) * SEC).toFixed(0), (f * 100).toFixed(1), (Math.acos(1 - 2 * f) / D2R).toFixed(1), (1 / -b[4]).toFixed(3));
}
if (!QUICK) for (const r of [2, 6]) { const f = black(r, 1e-4); console.log('a≈0 r', r, (Math.acos(1 - 2 * f) / D2R).toFixed(2)); }
const L = LANTERNS.map((q) => lanternPath(q)); let guess = null;
const row = (t, Ls = L, g0 = null) => {
  const s = path.at(t / SEC), k = kl(s[1], s[2], s[3], a), X = [...s.slice(0, 4)], e = tetrad(s, raise(k, [...s.slice(4)]), a);
  const sol = Ls.map((l, i) => solveLight(X, e, l, g0?.[i] || { n: [Math.cos(0.3), 0, -Math.sin(0.3)], tau: 0 }, a)); return { X, e, sol };
};
const sep = (S) => { let m = 0; for (let i = 0; i < 7; i++) for (let j = 0; j < i; j++) { const c = Math.hypot(...S[i].n.map((q, k) => q - S[j].n[k])); m = Math.max(m, 2 * Math.asin(c / 2)); } return m / D2R; };
const walk = (Ls, times) => { // continue from the crossing outward/inward
  const base = row(0, Ls); let out = {};
  for (const dir of [-1, 1]) { let g = base.sol, t = 0; const T = times.filter((q) => dir * q >= 0).sort((p, q) => dir * (p - q));
    for (const tt of T) { while (Math.abs(tt - t) > 1e-9) { const st = Math.min(Math.abs(tt - t), 4 + 0.12 * Math.abs(t)); t += dir * st; g = row(t, Ls, g).sol; } const q = row(t, Ls, g); out[tt] = { sep: sep(q.sol), err: Math.max(...q.sol.map((z) => z.err)), g: q.sol.map((z, i) => shift(q.X, q.e, z.n, Ls[i].at(z.tau), a)), off: Math.acos(q.sol[0].n[0]) / D2R }; } }
  return out;
};
const W = walk(L, [-3663, -1465, -183, -46, 0, 54, 126, 198, 233, 234, 235, 236]);
for (const t of Object.keys(W).map(Number).sort((p, q) => p - q)) console.log(t, 'r', (q=>rOf(q[1],q[2],q[3],a))(path.at(t/SEC)).toFixed(3), W[t].sep.toFixed(3) + '°', 'err', W[t].err.toExponential(1), 'g', W[t].g.map((q) => q.toFixed(2)).join(' '), 'off', W[t].off.toFixed(1));
const M = [...L]; M[3] = lanternPath(LANTERNS[3], a, { shift: 5 * D2R }); console.log('one lantern shifted 5°: crossing separation', walk(M, [0])[0].sep.toFixed(2));
