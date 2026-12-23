// node test/town.mjs <name> '<json list of shots>' : pictures of the town from the real engine. {"name","t","place"|"pos"/"look","fov","side","zoom":[x,y,k]}
import { serve, browser, open, mkdir } from '../tools/rig.mjs'; import { writeFile } from 'node:fs/promises';
const [name = 'a', js = '[]'] = process.argv.slice(2), list = JSON.parse(js), dir = `out/${name}`; await mkdir(dir, { recursive: true });
const sv = await serve('.'), b = await browser(), { p, log } = await open(b, sv.url + 'test/town.html', { w: 640, h: 360 });
try { await p.waitForFunction('window.ready||window.bad', null, { timeout: 90000 }); } catch (e) { console.log('NOT READY', String(e).slice(0, 100)); }
if (await p.evaluate('!!window.ready')) { console.log('load ms', await p.evaluate('load'), JSON.stringify(await p.evaluate('town.info'))?.slice(0, 900));
  for (const o of list) { try { const r = await p.evaluate((o) => window.shot(o), o); await writeFile(`${dir}/${o.name}.jpg`, Buffer.from(r.img.split(',')[1], 'base64')); console.log(o.name, 'calls', r.calls, 'tris', r.tris, r.err ? 'GLERR ' + r.err : ''); } catch (e) { console.log(o.name, 'FAIL', String(e).slice(0, 600)); } } if (process.argv[4]) console.log(JSON.stringify(await p.evaluate(process.argv[4]))); }
console.log([...new Set(log)].slice(0, 14).join('\n').slice(0, 7000)); await b.close(); sv.close();
