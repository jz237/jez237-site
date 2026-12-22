import { serve, browser, open, mkdir } from '../tools/rig.mjs'; import { writeFile, readFile } from 'node:fs/promises';
// node test/shots.mjs <outdir> <json list or file> [quality json]
const [out, spec, q] = process.argv.slice(2), list = JSON.parse(spec.startsWith('{') ? spec : await readFile(spec, 'utf8'));
const s = await serve(process.cwd()), b = await browser(), { p, log } = await open(b, s.url + 'test/dev.html', { w: 1280, h: 720 }); await mkdir('out/' + out, { recursive: true });
await p.waitForFunction('window.ready', null, { timeout: 30000 }).catch(() => {}); if (log.length) console.log(log.join('\n'));
try { const t = Date.now(); console.log('boot gl', await p.evaluate((q) => window.boot(q), q ? JSON.parse(q) : {}), Date.now() - t, 'ms');
  for (const [k, v] of Object.entries(list)) { const t = Date.now(), e = await p.evaluate((v) => window.shot(v).then((r) => { r.img = r.img || ''; return r; }), v); await writeFile(`out/${out}/${k}.jpg`, Buffer.from(e.img.split(',')[1], 'base64')); console.log(k, 'r', e.r.toFixed(3), 'exp', e.exp.toFixed(3), 'gl', e.err, Date.now() - t, 'ms'); } } catch (e) { console.log(String(e).slice(0, 3000)); }
console.log(log.join('\n').slice(0, 4000)); await b.close(); s.close();
