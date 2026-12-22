import { serve, browser, open } from '../tools/rig.mjs';
const s = await serve(process.cwd()), b = await browser(), { p, log } = await open(b, s.url + 'test/../test/gpu-trace.html'.replace('test/../', ''));
await p.waitForFunction('window.ready', null, { timeout: 20000 }).catch(() => {}); console.log(await p.evaluate('window.gpu'));
for (const tol of [1e-5, 2e-6]) for (const r of [30, 6, 2, 1.6, 1, 0.5]) console.log(JSON.stringify(await p.evaluate(([r, t]) => window.run(r, 0.8, t), [r, tol])));
console.log(log.join('\n')); await b.close(); s.close();
