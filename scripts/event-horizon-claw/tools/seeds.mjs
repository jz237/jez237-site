// Follow each lantern's light continuously along the film, starting where the answer is certain, and store the trail.
import * as F from '../src/film.js'; import { Lights } from '../src/lights.js'; import { writeFileSync } from 'node:fs';
const mk = () => { const L = new Lights(F.A, F.path); L.shifted(F.EARLY, { id: 0 }); L.shifted(0, { id: 8 }); return L; };
const out = {}; const put = (id, seg) => (out[id] ||= []).push(seg);
function walk(L, id, s0, s1, ds, sub, start) { const it = L.items.find((q) => q.id === id); L.items.forEach((q) => (q.on = q === it)); it.n = null; if (start) Object.assign(it, start); const v = [], n = Math.round(Math.abs(s1 - s0) / ds), dir = Math.sign(s1 - s0); let bad = 0; L.solvePulsar = () => {};
  for (let i = 0; i <= n; i++) { const s = s0 + dir * i * ds; if (i) for (let k = 1; k <= sub; k++) { const { o } = F.observerAt(s0 + dir * (i - 1 + k / sub) * ds); L.solve(o, { fine: true }); } else L.solve(F.observerAt(s).o, { fine: true, jump: !start }); if (!it.n || it.err > 1e-6) { bad++; if (!it.n) break; } v.push([...it.n, it.tau]); }
  if (dir < 0) v.reverse(); const lo = dir > 0 ? s0 : s0 - (v.length - 1) * ds; console.log(id, 'from', s0, 'to', dir > 0 ? s0 + (v.length - 1) * ds : lo, 'n', v.length, 'bad', bad); return { s0: lo, ds, v: v.flat().map((q) => +q.toFixed(6)) }; }
const L = mk();
for (let id = 1; id <= 7; id++) { const st = { n: [Math.cos(0.3), 0, -Math.sin(0.3)], tau: 0 }; put(id, walk(L, id, 420, 284, 1, 6, st)); put(id, walk(L, id, 420, 660, 1, 4, { ...st })); const e = out[id][0].v; put(id, walk(L, id, 284, 0, 2, 2, { n: e.slice(0, 3), tau: e[3] })); put(id, walk(L, id, 661, 720, 1, 3)); }
put(0, walk(L, 0, 100, 286, 1, 4)); put(8, walk(L, 8, 661, 720, 1, 3));
writeFileSync('src/seeds.json', JSON.stringify(out));
// verify: cold jumps land on the stored trail
const M = mk(); M.useSeeds(out); let worst = 0, miss = 0; for (let i = 0; i < 300; i++) { const s = 90 + ((i * 7919) % 6290) / 10; M.items.forEach((q) => (q.on = q.id === 0 ? s > 101 && s < 285 : q.id === 8 ? s > 661 : true)); if (s >= 660 && s < 661) continue; const { o } = F.observerAt(s); M.solve(o, { jump: true, film: s }); for (const q of M.items) if (q.on) { if (!q.n) { miss++; console.log('miss', q.id, s); continue; } const g = Lights.seedAt(q.table, s); worst = Math.max(worst, Math.hypot(...g.n.map((c, k) => c - q.n[k]))); } } console.log('cold jumps: missing', miss, 'worst offset from trail', worst.toFixed(4));
