// node test/lantern.mjs [names,comma separated | all | perf]   -> out/lantern/*.png and report.json
import { writeFile } from 'node:fs/promises'; import { serve, browser, open, mkdir } from '../tools/rig.mjs';
const at = (deg, r, y) => [r * Math.sin(deg * Math.PI / 180), y, r * Math.cos(deg * Math.PI / 180)], dir = (f, e) => { const a = f * Math.PI / 180, b = e * Math.PI / 180; return [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]; };
const B = [0, 0, -1], S = (o) => o, V = {
  hero: S({ look: [0, 0.036, 0], from: dir(8, 7), dist: 0.52, w: 2160, h: 2160, exp: 1.2 }),
  heroback: S({ look: [0, 0.036, 0], from: dir(-14, 5), dist: 0.52, w: 1920, h: 1920, exp: 1.6, hole: B }),
  close: S({ look: [0, 0.004, 0.03], from: dir(4, 4), dist: 0.17, w: 3840, h: 2160, fov: 40, exp: 1.2 }),
  hinge: S({ look: at(24, 0.057, 0.0615), from: dir(14, 12), dist: 0.075, w: 2400, h: 1600, fov: 24, exp: 1.6 }),
  stamp: S({ look: at(7, 0.0555, -0.0892), from: dir(-6, 8), dist: 0.07, w: 2000, h: 1600, fov: 18, exp: 1.6 }),
  solder: S({ look: at(-37, 0.055, -0.0565), from: dir(-30, 24), dist: 0.08, w: 2400, h: 1600, fov: 26, exp: 1.4 }),
  thumb: S({ look: at(-9, 0.044, 0.027), from: dir(-6, 4), dist: 0.085, w: 2000, h: 2000, fov: 24, exp: 1.6 }),
  edge: S({ look: at(-88, 0.040, 0.0), from: dir(0, 3), dist: 0.12, w: 2000, h: 2000, fov: 24, exp: 1.2 }),
  filament: S({ look: [0, 0.0, 0], from: dir(10, 3), dist: 0.12, w: 2000, h: 2000, fov: 24, exp: 0.12 }),
  crown: S({ look: [0, 0.095, 0.02], from: dir(-10, 14), dist: 0.16, w: 2400, h: 1800, fov: 34, exp: 1.4 }),
  even: S({ look: [0, 0.036, 0], from: dir(8, 7), dist: 0.52, w: 1600, h: 1600, exp: 6, kind: 1 }),
  tiny: S({ look: [0, 0.036, 0], from: dir(8, 7), dist: 2.45, w: 480, h: 480, exp: 1.2, fov: 40 }),
  tinylow: S({ look: [0, 0.036, 0], from: dir(8, 7), dist: 2.45, w: 480, h: 480, exp: 1.2, fov: 40, detail: 'low' }),
  low: S({ look: [0, 0.036, 0], from: dir(8, 7), dist: 0.52, w: 1600, h: 1600, exp: 1.2, detail: 'low' }),
};
const want = process.argv[2] || 'all', names = want === 'all' ? Object.keys(V) : want === 'perf' ? [] : want.split(','), over = JSON.parse(process.argv[3] || '{}'), tag = process.argv[4] || '';
await mkdir('out/lantern', { recursive: true }); const s = await serve(process.cwd()), b = await browser(), t0 = Date.now(), { p, log } = await open(b, s.url + 'test/lantern.html');
await p.waitForFunction('window.ready', null, { timeout: 60000 }).catch(() => {}); console.log(await p.evaluate('window.gpu'), 'ready ms', Date.now() - t0); const rep = {};
try { for (const n of names) { const o = { detail: 'high', ...V[n], ...over }, r = await p.evaluate((q) => window.shot(q), o), st = await p.evaluate('window.stats()'), u = await p.evaluate('window.png()'); await writeFile(`out/lantern/${n}${tag}.png`, Buffer.from(u.split(',')[1], 'base64')); rep[n] = { ...r, ...st }; console.log(n, JSON.stringify(rep[n])); }
  if (want === 'all' || want === 'perf') { for (const d of ['high', 'low']) { rep['perf-' + d] = await p.evaluate((q) => window.time(q), { look: [0, 0.036, 0], from: dir(8, 7), dist: 0.36, w: 1920, h: 1080, detail: d }); rep['perf-close-' + d] = await p.evaluate((q) => window.time(q), { ...V.close, w: 1920, h: 1080, detail: d }); console.log(d, JSON.stringify(rep['perf-' + d]), JSON.stringify(rep['perf-close-' + d])); } for (const d of ['high', 'low']) { rep['wall-' + d] = await p.evaluate((q) => window.wall(q), { look: [0, 0.036, 0], from: dir(8, 7), dist: 0.36, w: 1920, h: 1080, detail: d }); rep['shimmer-' + d] = await p.evaluate((q) => window.shimmer(q), { look: [0, 0.036, 0], from: dir(8, 7), dist: 2.45, w: 480, h: 480, fov: 40, detail: d, px: 0.0037 }); console.log(d, 'wall', JSON.stringify(rep['wall-' + d]), 'shimmer', JSON.stringify(rep['shimmer-' + d])); }
    let s0 = 8, bad = 0, mx = 0, amx = 0, neg = 0; const rnd = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 60; i++) { const r = await p.evaluate(async (q) => { await window.shot(q); return window.stats(); }, { look: [0.08 * (rnd() - 0.5), 0.3 * (rnd() - 0.4), 0.08 * (rnd() - 0.5)], from: [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], dist: 0.07 + 0.5 * rnd() ** 2, w: 640, h: 360, hole: [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], rot: rnd() * 6, tilt: rnd() * 2, detail: 'high' }); bad += r.bad; neg += r.neg; mx = Math.max(mx, r.mx); amx = Math.max(amx, r.amx); } rep.random60 = { bad, neg, mx, amx }; console.log('60 random views', JSON.stringify(rep.random60));
    await writeFile('out/lantern/report.json', JSON.stringify({ gpu: await p.evaluate('window.gpu'), ...rep }, null, 1)); }
} catch (e) { console.log('FAIL', e.message.slice(0, 600)); }
console.log(log.slice(0, 12).join('\n').slice(0, 6000)); await b.close(); s.close();
