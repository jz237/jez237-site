// How long a visitor waits, with a browser that has never seen the game: until the title can be seen, until a race starts
// when Play is pressed at once, and from world to world; and whether anything stutters meanwhile. The released page, minified.
//   node tools/load-check.mjs [--setups webgpu,webgl,phone] [--runs 3] [--parts title,play,switch] [--dir a,b] [--profile] [--fresh] [--verbose]
// Without --dir the sources are built to tmp/load/now. With several folders (written by build.mjs --out) their runs take turns,
// so that whatever else the computer is doing hits all of them alike. --fresh changes a constant in every shader, because a
// graphics driver remembers what it has compiled for years and a new visitor's does not. --profile writes a CPU profile.
import { launch, root, arg, T } from './play.mjs'; import { execFileSync } from 'node:child_process'; import { createServer } from 'node:http'; import { readFile, mkdir, writeFile } from 'node:fs/promises'; import { extname, resolve } from 'node:path';
const SETUPS = { webgpu: { size: [1600, 900], q: '' }, webgl: { size: [1600, 900], q: '&webgl' }, phone: { size: [390, 844], q: '', isMobile: true, hasTouch: true, deviceScaleFactor: 2 } };
const list = (k, d) => String(arg(k, d)).split(','), runs = +arg('runs', 3), parts = list('parts', 'title,play,switch'), setups = list('setups', 'webgpu,webgl,phone'), fresh = arg('fresh', false), loud = arg('verbose', false), profile = arg('profile', false), more = arg('query', '');
let dirs = arg('dir', '') ? list('dir', '') : null; if (!dirs) { execFileSync(process.execPath, ['build.mjs', '--out', 'tmp/load/now'], { cwd: root, stdio: 'inherit' }); dirs = ['tmp/load/now']; }
const csp = "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://www.googletagmanager.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self' blob: https://game-scores.jez237.workers.dev; media-src 'self' blob:; worker-src 'self' blob:";
const serve = (dir) => new Promise((ok) => { const s = createServer(async (q, r) => { const p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html'); try { const b = await readFile(resolve(root, dir) + p); r.setHeader('content-type', T[extname(p)] || 'application/octet-stream'); if (p.endsWith('.html')) r.setHeader('content-security-policy', csp); r.end(b); } catch { r.statusCode = 404; r.end(); } }); s.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}/`, close: () => s.close() })); });

/** Runs inside the page: notes on every frame what can be seen, and presses Play when asked to. */
function watcher({ salt, press }) {
  if (salt) { // the same picture to the eye, but text no driver has met before: one over pi, off by a hair
    const change = (s) => s.replace(/0?\.31830988\d*/g, () => (0.31830988 + salt * 1e-7).toFixed(12)).replace(/\b0\.0?5\b/, (x) => (+x + salt * 1e-7).toFixed(12)); const D = window.GPUDevice?.prototype, make = D?.createShaderModule; if (make) D.createShaderModule = function (d) { return make.call(this, { ...d, code: change(d.code) }); };
    const G = window.WebGL2RenderingContext?.prototype, src = G?.shaderSource; if (src) G.shaderSource = function (sh, s) { return src.call(this, sh, change(s)); };
  }
  const L = (window.LOAD = { frames: [], at: {}, tasks: [] }), first = (k) => { L.at[k] ??= Math.round(performance.now()); }; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) L.tasks.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); } catch { /* not here */ }
  let last = 0; const look = (now) => {
    const g = window.MM?.game; if (g) {
      const lid = document.querySelector('#lid'), open = !lid || lid.classList.contains('open'), s = g.state; if (s !== 'boot' && open) first('lid'); if (L.at.lid) { if (!g.presenting || g.fade < 0.02) first('seen'); if (!g.presenting && g.build >= 1.2) first('whole'); }
      if (press && L.at.lid && s === 'title' && !L.at.pressed) { first('pressed'); document.querySelector('.primary').click(); } if (L.at.pressed) { if (s === 'intro') first('intro'); if (s === 'race') first('race'); }
      if (last && L.at.lid) L.frames.push([Math.round(now), Math.round(now - last), s, +g.build.toFixed(2), +g.fade.toFixed(2)]);
    } last = now; requestAnimationFrame(look);
  }; requestAnimationFrame(look);
}
const median = (a) => { const s = a.filter((x) => Number.isFinite(x)).sort((x, y) => x - y); return s.length ? s[s.length >> 1] : NaN; }, worst = (f, from, to) => Math.max(0, ...f.filter(([t]) => t > from && t <= to).map((x) => x[1]));
async function visit(url, name, { press = false, turns = false, tag = '' } = {}) {
  const { size, q, ...ctx } = SETUPS[name], b = await launch(), out = {}; try {
    const c = await b.newContext({ viewport: { width: size[0], height: size[1] }, ...ctx }), p = await c.newPage(), errs = []; await c.route(/googletagmanager|fonts\.g/, (r) => r.abort()); await c.route(/workers\.dev/, (r) => r.fulfill({ json: [], headers: { 'access-control-allow-origin': '*' } }));
    p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/powerPreference|googletagmanager|ERR_FAILED/.test(m.text())) errs.push(m.text().slice(0, 300)); }); p.on('pageerror', (e) => errs.push(String(e.stack).slice(0, 500))); await p.addInitScript(watcher, { salt: fresh ? 1 + Math.floor(Math.random() * 9000) : 0, press });
    let cdp; if (profile) { cdp = await c.newCDPSession(p); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 }); await cdp.send('Profiler.start'); }
    const until = async (f, a) => { for (const t = Date.now(); Date.now() - t < 90000; await p.waitForTimeout(40)) if (await p.evaluate(f, a).catch(() => false)) return; throw new Error(`waited in vain for ${f}: ${errs.slice(0, 3)}`); };
    await p.goto(url + '?qa=1&noidle=1' + q + (more ? '&' + more : '')); await until(press ? () => LOAD.at.race : () => window.MM_READY && LOAD.at.whole); if (!turns) await p.waitForTimeout(press ? 2500 : 3000);
    if (cdp) { const { profile: P } = await cdp.send('Profiler.stop'); await mkdir(root + 'tmp/load', { recursive: true }); await writeFile(root + `tmp/load/${tag}${name}${press ? '-play' : ''}.cpuprofile`, JSON.stringify(P)); }
    if (turns) { await p.waitForTimeout(600); out.turns = []; for (const to of [1, 2, 3, 0]) { out.turns.push(await p.evaluate(async (i) => { const g = MM.game, t = performance.now(); g.pick(i); let dark = 0, last = t; for (;;) { await new Promise(requestAnimationFrame); const n = performance.now(); if (g.fade > 0.98) dark += n - last; last = n; if (!g.presenting && g.build >= 1.2) return { ms: Math.round(n - t), dark: Math.round(dark) }; } }, to)); await p.waitForTimeout(500); } }
    Object.assign(out, await p.evaluate(() => ({ ...LOAD, level: MM.game.stage.level, scale: MM.game.stage.scale, marks: performance.getEntriesByType('mark').map((m) => [m.name, Math.round(m.startTime)]), bad: MM.game.errors.slice(0, 3), jsAt: Math.round(performance.getEntriesByType('resource').find((r) => /game\.js/.test(r.name))?.responseEnd || 0) }))); out.errs = [...errs, ...out.bad];
  } finally { await b.close(); } return out;
}
const S = {}; for (const d of dirs) S[d] = await serve(d); const table = [];
for (const name of setups) {
  const got = Object.fromEntries(dirs.map((d) => [d, { lid: [], seen: [], whole: [], intro: [], race: [], turn: [], back: [], dark: [], gapTitle: [], gapRace: [], levels: [], errs: [] }]));
  for (let k = 0; k < runs; k++) for (const d of k % 2 ? [...dirs].reverse() : dirs) { const G = got[d], tag = dirs.length > 1 ? d.split(/[\\/]/).pop() + '-' : '';
    if (parts.includes('title') || parts.includes('switch')) { const v = await visit(S[d].url, name, { turns: parts.includes('switch'), tag }), f = v.frames; G.lid.push(v.at.lid); G.seen.push(v.at.seen); G.whole.push(v.at.whole); G.gapTitle.push(worst(f, v.at.lid + 60, v.at.whole)); G.levels.push(v.level + '@' + v.scale); G.errs.push(...v.errs); if (v.turns) { G.turn.push(...v.turns.slice(0, 3).map((x) => x.ms)); G.dark.push(...v.turns.slice(0, 3).map((x) => x.dark)); G.back.push(v.turns[3].ms); } if (loud) console.log(name, d, JSON.stringify({ at: v.at, turns: v.turns, js: v.jsAt, marks: v.marks.slice(0, 14), long: v.tasks.filter((t) => t[1] > 90), level: v.level, scale: v.scale })); }
    if (parts.includes('play')) { const v = await visit(S[d].url, name, { press: true, tag }), f = v.frames; if (parts.length === 1) G.lid.push(v.at.lid); G.intro.push(v.at.intro); G.race.push(v.at.race); G.gapRace.push(worst(f, v.at.intro + 60, v.at.race + 2000)); G.errs.push(...v.errs); if (loud) console.log(name, d, 'play', JSON.stringify({ at: v.at, marks: v.marks, long: v.tasks.filter((t) => t[1] > 90), level: v.level, big: f.filter((x) => x[1] > 50) })); } }
  for (const d of dirs) { const G = got[d], m = (k) => { const x = median(G[k]); return Number.isFinite(x) ? Math.round(x) : '-'; }; table.push({ setup: name, build: d.split(/[\\/]/).pop(), 'lid opens': m('lid'), 'picture seen': m('seen'), assembled: m('whole'), 'Play at once: model flies in': m('intro'), 'Go': m('race'), 'to a new world': m('turn'), 'of it dark': m('dark'), 'back to the first': m('back'), 'worst frame, title': m('gapTitle'), 'worst frame, race': m('gapRace'), tier: [...new Set(G.levels)].join(' ') }); if (G.errs.length) { console.log('PROBLEMS', name, d, [...new Set(G.errs)].slice(0, 5)); process.exitCode = 1; } }
}
console.log('Milliseconds, median of ' + runs); console.table(Object.fromEntries(table.map((r) => [r.setup + ' ' + r.build, Object.fromEntries(Object.entries(r).slice(2))]))); for (const s of Object.values(S)) s.close();
