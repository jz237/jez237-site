// Things that once went wrong between screens: double presses, gamepad reach, sounds left on, miners left invisible,
// flashes that ignored REDUCED, graphics memory after rides and camp visits.   node scripts/gold-digger/screens_check.mjs
import { createRequire } from 'module'; 
const require = createRequire(import.meta.url); let chromium; for (const p of ['playwright', 'D:/Projects/.tmp/model-s-tools/node_modules/playwright']) { try { ({ chromium } = require(p)); break; } catch { /* next */ } }
const base = process.argv[2] || 'http://127.0.0.1:8795/games/2026-11-07/gold-digger/';
async function start(vp = { width: 1280, height: 720 }, touch = false, q = '', fonts = false) {
  const b = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', ...(process.env.LOWGPU ? ['--force_low_power_gpu'] : []), '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: vp, hasTouch: touch, isMobile: touch });
  const errors = [], posts = [];
  await ctx.route('**/game-scores.jez237.workers.dev/**', (r) => { if (r.request().method() === 'POST') { posts.push(1); return r.fulfill({ status: 200, body: '{}' }); } return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{ initials: 'ACE', score: 182400, extra: 'D5 BOSS' }]) }); });
  if (!fonts) await ctx.route('**/fonts.g*/**', (r) => r.abort());
  const p = await ctx.newPage();
  p.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && /model|portrait|THREE/.test(m.text()))) if (!/favicon|fonts\.g|ERR_FAILED|net::/.test(m.text())) errors.push(m.text().slice(0, 300)); });
  p.on('pageerror', (e) => errors.push('pageerror: ' + e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.goto(base + '?fixed&noscores&seed=5' + q);
  await p.waitForFunction(() => window.__gd && window.__gd.G.state === 'title', null, { timeout: 60000 }).catch((e) => { console.log('boot failed', errors); throw e; });
  return { b, p, ctx, errors, posts, ev: (f, a) => p.evaluate(f, a) };
}
let bad = 0; const ok = (c, t) => { if (!c) bad++; console.log(c ? 'PASS' : 'FAIL', t); };
const { b, p, errors, ev } = await start({ width: 1280, height: 720 }, false, '', true);
await ev(() => { const g = window.__gd; g.act('help'); g.act('back'); return g.A.loading; }); await p.waitForTimeout(500);
// 1 double press at the store
ok(await ev(async () => { const g = window.__gd; g.startCampaign(1, { level: 0, seed: 5, purse: 9000 }); g.toStore(); g.buySupply('map'); g.act('next'); g.act('next'); await new Promise((r) => setTimeout(r, 200)); return !!g.W.hoard && g.G.run.detour; }), 'pressing TAKE THE LIFT DOWN twice still goes to the dragon');
// 2 miners
ok(await ev(() => { const g = window.__gd; g.toTitle(); g.journal.folk = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]; const lv0 = { ...g.camp.lv }; for (const k of ['smithy', 'powder', 'lamps', 'cook', 'assay', 'doctor']) g.camp.lv[k] = 1; g.act('basecamp'); g.tick(30); const hid = Object.values(g.R.miners || {}).concat(...(g.R.miners instanceof Map ? [[...g.R.miners.values()]] : [])).filter((d) => d.root && !d.root.visible).length; g.act('back'); let seen = 0, inv = 0; for (let s = 1; s < 60 && seen < 5; s++) { g.startCampaign(s % 5, { level: s % 3, seed: s }); const t = g.W.things.find((q) => q.k === 'miner'); if (!t) continue; seen++; g.tick(260, 1 / 60, false); const P = g.W.players[0]; P.x = t.x - 1; P.y = t.y; for (let q = 0; q < 30; q++) { P.x = t.x - 1; P.y = t.y; P.vx = P.vy = 0; g.tick(1); } if (!g.R.miner(t.who).root.visible) inv++; } g.journal.folk = []; for (const k in g.camp.lv) delete g.camp.lv[k]; Object.assign(g.camp.lv, lv0); return hid > 0 && seen === 5 && inv === 0; }), 'lost miners are visible in the mine after a visit to camp');
// 3 pad
ok(await ev(() => { const g = window.__gd; g.toTitle(); g.camp.fund = 90000; g.act('basecamp'); g.tick(5); const s0 = g.G.campSel; const n0 = Object.values(g.camp.lv).reduce((a, c) => a + c, 0); if (g.G.campSel === 3) g.act('camp-next'); const at = g.G.campSel; g.I.emit('confirm'); return g.G.campSel === at && Object.values(g.camp.lv).reduce((a, c) => a + c, 0) === n0 + 1; }), 'gamepad A builds at camp');
ok(await ev(() => { const g = window.__gd; g.toTitle(); g.act('museum'); g.tick(3); g.I.emit('key', 'ArrowDown', null); g.I.emit('confirm'); return g.G.screen === 'locker'; }), 'the pad reaches the locker from the museum');
ok(await ev(async () => { const g = window.__gd; g.toTitle(); g.act('cart'); await new Promise((r) => setTimeout(r, 150)); g.tick(20); g.act('cart-pause'); g.I.emit('confirm'); const a = !g.G.ridePaused; g.act('cart-pause'); g.I.emit('back'); return a && g.G.state === 'cartend'; }), 'the pad resumes and leaves a paused cart ride');
// 4 ambience
const amb = await ev(() => { const g = window.__gd, o = []; g.toTitle(); for (const d of [0, 1, 2, 3, 4]) { g.startCampaign(d, { level: 0, seed: 5 }); o.push(g.A.beds.get('amb')?.name); } g.toTitle(); o.push(g.A.beds.get('amb')?.name); return o; }); ok(new Set(amb.slice(0, 5)).size === 5 && amb[5] === amb[0], 'every depth has its own air: ' + amb);
// 5 flare
ok(await ev(() => { const g = window.__gd, calls = []; g.startCampaign(0, { level: 1, seed: 5 }); g.tick(300, 1 / 60, false); g.I.taps.add('KeyF'); g.tick(10); const f = g.A.setLoop; g.A.setLoop = function (k, x, y, z, v) { if (k === 'flare') calls.push(v); return f.apply(this, arguments); }; const lit = g.W.flares.length > 0; g.pause(); g.A.setLoop = f; g.resume(); return lit && calls.at(-1) === 0; }), 'the flare falls silent on the pause screen');
// 6 flashes
ok(await ev(() => { const g = window.__gd, R = g.R; g.settings.flash = 'full'; g.toTitle(); R.flash(0, 0, 0, 40, 0xffffff, 1); const a = Math.max(...R.flashes.map((f) => f.i0 || 0)); for (const f of R.flashes) f.i0 = 0; g.settings.flash = 'reduced'; g.toTitle(); R.flash(0, 0, 0, 40, 0xffffff, 1); const c = Math.max(...R.flashes.map((f) => f.i0 || 0)); g.settings.flash = 'full'; g.toTitle(); return a === 40 && c === 14; }), 'REDUCED flashes softens every flash');
// 8, 9 leftovers
const mem = await ev(async () => { const g = window.__gd, o = []; g.act('museum'); g.tick(3); g.toTitle(); const faces = async () => { g.hub.fill(); for (let i = 0; i < 50 && document.querySelector('#title img[data-ph]'); i++) await new Promise((r) => setTimeout(r, 100)); await new Promise((r) => setTimeout(r, 150)); };   // (the portraits are drawn one by one)
  let same = 0, was = ''; for (let i = 0; i < 16 && same < 3; i++) { g.act('cart'); await new Promise((r) => setTimeout(r, 120)); g.tick(30); g.toTitle(); g.act('basecamp'); g.tick(10); g.toTitle(); await faces(); const k = g.R.portraits.cache.size + '/' + g.R.miners.size; same = k === was ? same + 1 : 0; was = k; } await faces(); const rep = g.R.tex.rock.alb.repeat.toArray().join(); for (let i = 0; i < 8; i++) { g.act('cart'); await new Promise((r) => setTimeout(r, 120)); g.tick(30); g.toTitle(); g.act('basecamp'); g.tick(10); g.toTitle(); g.tick(3); o.push([g.R.r.info.memory.geometries, g.R.r.info.memory.textures]); } return { rep, o }; });
console.log(JSON.stringify(mem)); ok(mem.rep === '1,1', 'the museum leaves the shared rock alone'); ok(mem.o[7][0] - mem.o[1][0] <= 12 && mem.o[7][1] - mem.o[1][1] <= 1, 'rides and camp visits leave nothing behind on the graphics card');
console.log('errors', errors.filter((e) => !/X3577/.test(e))); if (errors.some((e) => /pageerror/.test(e))) bad++; process.exitCode = bad ? 1 : 0; console.log(bad ? bad + ' FAILED' : 'ALL PASS'); await b.close();
