import { serve, browser, open, mkdir } from '../tools/rig.mjs'; import { dir } from '../src/places.js'; import { writeFile } from 'node:fs/promises';
const N = +(process.argv[2] || 1024), s = await serve(process.cwd()), b = await browser(), { p, log } = await open(b, s.url + 'test/sky.html', { w: 1600, h: 900 }); await mkdir('out/sky', { recursive: true });
await p.waitForFunction('window.ready', null, { timeout: 20000 }).catch(() => {}); if (log.length) console.log(log.join('\n'));
console.log(JSON.stringify(await p.evaluate(([n]) => window.init(n), [N])));
const views = { pano: [1600, 800, [1, 0, 0], 90, 1, 1.6, 1], behind: [1600, 900, dir(8, -36), 62, 1, 1.6], wallA: [1600, 900, dir(-8, 10), 62, 1, 1.6], wallB: [1600, 900, dir(-5, 95), 62, 1, 1.6], ahead: [1600, 900, dir(-10, 143), 62, 1, 1.6], anti: [1600, 900, dir(4, -110), 62, 1, 1.6], uv048: [1600, 900, dir(8, -36), 62, 0.48, 20], uv037: [1600, 900, dir(8, -36), 62, 0.37, 60], g13: [1600, 900, dir(-8, 10), 62, 1.3, 1] };
views.galaxy=[1600,900,dir(24,-51),22,1,1.6];views.pair=[1600,900,dir(-2.6,-20.2),9,1,.6];views.cluster=[1600,900,dir(2,-63),16,1,1.6];
const only = process.argv[3]?.split(',');
for (const [k, v] of Object.entries(views)) { if (only && !only.includes(k)) continue; const e = await p.evaluate((v) => { const r = window.view(...v); return [r, document.getElementById('c').toDataURL('image/jpeg', 0.93)]; }, v); await writeFile(`out/sky/${k}.jpg`, Buffer.from(e[1].split(',')[1], 'base64')); if (e[0]) console.log(k, 'gl', e[0]); }
console.log(log.join('\n')); await b.close(); s.close();
