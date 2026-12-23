// The page as the site serves it: node tools/build.mjs → demos/clockwork-garden/flight/
import crypto from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const H = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), O = path.join(H, '../../demos/clockwork-garden/flight'); let n = 0, size = 0;
const copy = (a, b) => { fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(a, b); const s = fs.statSync(b).size; if (s > 25 * 2 ** 20) throw new Error(b + ' is over 25 MiB'); n++; size += s; };
// Browsers keep these files for hours: each release has a folder of its own, so that an old script never meets new data.
const LIST = ['src', 'public', 'public/tex'].flatMap((d) => fs.readdirSync(path.join(H, d), { withFileTypes: true }).filter((f) => f.isFile() && f.name !== 'debug.js').map((f) => d + '/' + f.name)).sort(), sum = crypto.createHash('sha256'); for (const f of LIST) sum.update(f).update(fs.readFileSync(path.join(H, f)));
const V = 'r' + sum.digest('hex').slice(0, 8); for (const f of fs.existsSync(O) ? fs.readdirSync(O) : []) if (/^(src|public|r[0-9a-f]{8})$/.test(f)) fs.rmSync(path.join(O, f), { recursive: true });
for (const f of LIST) { const to = path.join(O, V, f); copy(path.join(H, f), to); if (f.endsWith('.js')) fs.writeFileSync(to, fs.readFileSync(to, 'utf8').replace(/(['`])public\//g, `$1${V}/public/`)); }
// (the page around it, demos/clockwork-garden/index.html, is written by hand and shows this one in a frame; this one stays out of search)
const src = fs.readFileSync(path.join(H, 'index.html'), 'utf8'), out = src.replace('./src/main.js', `./${V}/src/main.js`); if (out === src || !src.includes('content="noindex"')) throw new Error('index.html is not as expected'); fs.writeFileSync(path.join(O, 'index.html'), out); console.log(n, 'files,', (size / 1e6).toFixed(1), 'MB →', O);
