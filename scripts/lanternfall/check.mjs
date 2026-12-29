// node check.mjs — every module parses, and no `//` comment in the middle of a line has swallowed code after it; then check-rail.mjs.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../games/2026-12-27/lanternfall/js'), tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'lf-')), 'c.mjs'); let bad = 0;
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.js') ? [path.join(d, e.name)] : []);
for (const f of walk(root)) {
  const src = fs.readFileSync(f, 'utf8'); fs.writeFileSync(tmp, src); try { execFileSync(process.execPath, ['--check', tmp], { stdio: 'pipe' }); } catch (e) { bad++; console.log('PARSE', f, String(e.stderr).split('\n')[4]); }
  src.split('\n').forEach((l, i) => { const m = /(?<![:'"`/])\/\/(?!\/)\s*(.*)$/.exec(l); if (m && l.slice(0, m.index).trim() && /;\s*\S+.*[;})]\s*$/.test(m[1]) && /[=(]/.test(m[1])) { bad++; console.log('SWALLOWED?', f + ':' + (i + 1), m[1].slice(0, 120)); } });
}
try { execFileSync(process.execPath, [path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'check-rail.mjs')], { stdio: 'pipe' }); } catch (e) { bad++; console.log('RAIL', String(e.stdout).split('\n').filter(l => /<<<<|BAD|NO RAIL/.test(l)).join('\n') || String(e.stderr).slice(0, 400)); }
console.log(bad ? bad + ' problems' : 'ok'); process.exit(bad ? 1 : 0);
