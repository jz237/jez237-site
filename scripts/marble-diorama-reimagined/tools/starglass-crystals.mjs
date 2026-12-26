// Proves all three crystals can really be collected in one run: the main route with detours, over the long way round.
import { autorun } from './run.mjs'; import ultimate from '../src/courses/ultimate.mjs';
for (const marble of ['glass', 'steel', 'rubber', 'opal']) {
  const c = ultimate(), P = c.path, W = (p, v = 6, r = 0.9) => ({ p, v, r }), i6 = P.findIndex((w) => w.p[0] === 42.6 && w.p[2] === 5), cr = c.crystals;
  P.splice(1, 0, W([9.5, 39.2, 1.6])); const a = i6 + 1; P.splice(a, 3, W([47, 38, 2.4], 5), W([49.4, 38, 0.2], 4), W([52.6, 38, 0], 4), W([55.4, 37.9, 1.7], 4), W([57.4, 37.7, 4], 4), W([58.5, 37.4, 8], 4.5), W([58.6, 37.2, 11], 4.5), W([57.6, 36.9, 15.4], 4.5), W([56, 36.6, 18.5], 4), W([53.6, 36.3, 21.4], 4), W([51, 36.1, 22.8], 4), W([47, 36, 23.2], 4));
  const q = P.findIndex((w) => Math.hypot(w.p[0] - cr[2][0], w.p[2] - cr[2][2]) < 3.2 && w.p[1] < 17); P[q] = W([cr[2][0], 15, cr[2][2]], 9, 1.2);
  const r = await autorun(c, { marble }); console.log(marble, r.done, r.time, 'falls', r.falls, 'crystals', r.crystals, JSON.stringify(r.deaths));
} process.exit(0);
