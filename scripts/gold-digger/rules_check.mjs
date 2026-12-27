// Rules that once went wrong in the simulation (Node, no browser, a few seconds): the hoard's lift, vaults behind gates,
// level events that kept no promise, zero hearts after a guardian, mushrooms, carts, the gold medal, the hook, chests.
//   node scripts/gold-digger/rules_check.mjs
import { readFileSync } from 'node:fs';
const J = new URL('../../games/2026-11-07/gold-digger/js/', import.meta.url), v = /\?v=\d+/.exec(readFileSync(new URL('sim.js', J), 'utf8'))[0];
const [S, C, TH] = await Promise.all(['sim', 'config', 'things'].map((n) => import(new URL(n + '.js', J).href + v)));
let bad = 0; const ok = (c, t) => { if (!c) bad++; console.log(c ? 'PASS' : 'FAIL', t); };
const quiet = (W) => { W.bats = []; W.crawlers = []; W.stalac = []; W.geysers = []; W.shades = []; W.ramp.shadeEvery = 0; W.eels = []; };
const make = (o) => { const W = S.makeWorld(o); if (!W.hoard) quiet(W); W.players[0].inCage = false; W.cage.state = 'up'; return W; };
const put = (W, x, y) => { const P = W.players[0]; Object.assign(P, { x, y, vx: 0, vy: 0, peakY: y, ground: true, state: 'walk' }); };
const run = (W, n, inp = {}, evs = []) => { for (let i = 0; i < n; i++) { W.players[0].input = { ...(typeof inp === 'function' ? inp(i) : inp) }; S.step(W); evs.push(...S.drainEvents(W)); } return evs; };
const levels = (list, diff = 'easy') => list.map(([seed, depth, level]) => ({ seed, depth, level, diff }));   // (known levels: making one takes a moment)
const MARKET = [[49, 4, 0], [81, 1, 2], [89, 4, 1], [197, 2, 1], [78, 3, 1], [138, 3, 1], [7, 2, 1], [35, 0, 2], [136, 1, 1], [176, 1, 2]], RATS = [[69, 4, 2], [117, 2, 2], [166, 1, 2], [194, 4, 0], [43, 3, 1], [91, 1, 1], [80, 0, 2], [108, 3, 0]];
const SPRINGY = [[1, 1, 0], [9, 4, 2], [13, 3, 0], [17, 2, 1], [2, 2, 0], [6, 1, 1], [3, 3, 0], [11, 1, 2], [16, 1, 1], [20, 0, 2]], RICH = [[9, 4, 2], [17, 2, 1], [18, 3, 1], [16, 1, 1]], GOLD = [[13, 3, 0], [53, 3, 1], [38, 3, 0], [19, 4, 1], [27, 2, 0], [12, 2, 0], [32, 2, 2]];

{ const W = make({ seed: 9, mode: 'hoard', depth: 0, level: 3, carry: { dog: null, lives: 0 } }), D = W.hoard; put(W, 8, 6); let n = 0; while (D.st === 'sleep' && n++ < 4800) run(W, 1, { pick: n % 50 < 2, mx: 0 });
  const none = !D.got; run(W, 240); for (const q of W.loot.filter((l) => l.k === 'gold' && !l.got).slice(0, 4)) { put(W, q.x, q.y); W.players[0].inv = 1; run(W, 3); }
  put(W, W.M.exit.x, W.M.exit.y); W.players[0].inv = 99; run(W, 1800); ok(none && D.woke && W.exitCage.state === 'down', 'the dragon woken with empty pockets: the lift still leaves'); }
{ const W = make({ seed: 5986, depth: 4, level: 0 }); const k = W.keys[0]; put(W, k.x, k.y); let evs = run(W, 5); for (const d of W.M.keyDoors) for (const s of [-0.4, 1.4]) if (!d.open) { put(W, d.x + s, d.y0); evs = run(W, 3, {}, evs); }
  ok(W.stats.secrets >= 1 && evs.some((e) => e.k === 'secret'), 'a vault opened with a key counts as a secret'); }
{ const n = { market: [0, 0], rats: [0, 0] }; for (const o of levels([...MARKET, ...RATS])) { const W = S.makeWorld(o); if (n[W.levelEvent]) { n[W.levelEvent][0]++; if (!W.things.some((t) => t.k === (W.levelEvent === 'market' ? 'trader' : 'rat'))) n[W.levelEvent][1]++; } }
  ok(n.market[0] >= 6 && n.rats[0] >= 5 && !n.market[1] && !n.rats[1], `market days have a trader and rat days have rats (${n.market[0]} and ${n.rats[0]} of them)`); }
{ const W = make({ seed: 3, depth: 1, level: 0 }); W.players[0].hp = 0; ok(S.carryOut(W).hp === 1, 'nobody starts a level with no hearts'); }
{ let tried = 0, hurt = 0; for (const o of levels(SPRINGY)) { const W = make(o), t = W.things.find((q) => q.k === 'bounce'); if (!t) continue; const P = W.players[0]; put(W, t.x, t.y + 1.2); P.ground = false; P.vy = -4; const hp = P.hp, evs = run(W, 260, (i) => ({ jump: true, mx: i > 60 ? 0.35 : 0 })); if (!evs.some((e) => e.k === 'bounce')) continue; tried++; if (P.hp < hp) hurt++; }
  ok(tried > 5 && !hurt, `springy mushrooms are safe to land beside (${tried})`); }
{ for (const q of [40, 21, 6, 11, 16]) { const W = S.makeWorld({ seed: q, depth: 1, level: 1 }), c = W.things.find((t) => t.k === 'cart'); if (!c) continue; quiet(W); W.players[0].inCage = false; W.bombs.push({ id: W.uid++, x: c.x - 1.2, y: c.y + 0.1, vx: 0, vy: 0, fuse: 0.01, rest: true }); run(W, 240); if (c.st === 'idle') continue; ok(W.tally.cart === 1, 'an ore cart started by dynamite counts'); break; } }
{ let free = 0, extra = 0, chest = null; for (const o of levels(RICH)) { const W = make(o), l = W.loot.find((q) => q.k === 'chest'); if (!l) continue; const s0 = W.score; put(W, l.x, l.y); const evs = run(W, 2), e = evs.find((q) => q.k === 'chest'); if (!e) continue; chest ||= [e.v, W.score - s0, l.v]; for (const q of W.loot) if (q.fly && q.k === 'gold') { extra++; if (!q.ex) free++; } }
  ok(chest && chest[0] === Math.round(chest[2] * C.DIFFICULTY.easy.score), `a chest shows what it pays (${chest})`); ok(extra > 8 && !free, 'gold from chests is not counted for NOTHING LEFT BEHIND'); }
{ const W = make({ seed: 1, depth: 0, level: 1 }), l = W.loot.find((q) => q.k === 'gold'); Object.assign(l, { hk: 1, fly: false, y: l.y + 2 }); const y = l.y; W.players[0].hook = null; put(W, l.x - 12, l.y); run(W, 240); ok(l.y < y - 1 && !l.hk, 'gold left on a vanished hook falls to the floor'); }
{ const W = S.makeWorld({ seed: 4, depth: 0, level: 3 }), q = W.jobs.find((j) => j.k === 'quick'); ok(W.isBoss && /guardian/.test(TH.jobText(q)), 'a guardian contract talks of the guardian: ' + TH.jobText(q)); }
{ let n = 0, low = 0; for (const o of levels(GOLD)) { const W = S.makeWorld(o), j = W.jobs.find((q) => q.k === 'gold'); if (!j) continue; n++; if (0.6 * W.loot.reduce((a, l) => a + (l.k === 'gold' || l.k === 'gem' ? l.v : l.k === 'chest' ? 500 : 0), 0) < j.n) low++; } ok(n > 5 && !low, `the gold contract can be met on EASY (${n})`); }
// 2.4
{ const W = make({ seed: 9, mode: 'hoard', depth: 0, level: 3, carry: { dog: null, lives: 0 } }); put(W, 30, 6); run(W, 5, { camp: true }); ok(W.players[0].x > 25, 'no way back to camp out of the dragon\'s cave'); }
{ const W = make({ seed: 4, depth: 0, level: 3, carry: { lives: 0 } }); W.boss.dead = true; W.boss.deathT = 0; W.players[0].hp = 0.5; S.hurt(W, W.players[0], 99, 'dynamite', 0, 0); const evs = run(W, 800); ok(W.clear && !W.over && !evs.some((e) => e.k === 'death'), 'a beaten guardian stays beaten'); }
{ let worst = 0, n = 0; for (const o of levels([[1, 1, 0], [2, 2, 0], [3, 3, 0]])) { const W = make(o), P = W.players[0], B = S.makeWorld(o).bats[0]; if (!B) continue; W.bats = [{ ...B, gilt: 1, st: 'dead', dead: true, deadT: 0, t: 0 }]; const n0 = W.loot.length; P.inv = 9; run(W, 400); n++; worst = Math.max(worst, W.loot.slice(n0).filter((l) => !l.got && C.SOLID[W.M.tiles[Math.floor(l.y) * W.M.w + Math.floor(l.x)]]).length); } ok(n && !worst, `a gilded bat's gold is not left in the ceiling (${n} bats)`); }
{ const W = make({ seed: 1, depth: 0, level: 1 }), P = W.players[0], l = W.loot.find((q) => q.k === 'gold'); P.up.magnet = 1; Object.assign(l, { y: l.y + 3, fly: false, pull: 1, rest: false }); const y = l.y; put(W, W.M.start.x, W.M.start.y); if (Math.abs(l.x - P.x) < 6) put(W, l.x + 9, l.y); P.up.magnet = 0; run(W, 200); ok(l.y < y - 2, 'gold the lodestone let go of falls down'); }
{ const W = make({ seed: 1, depth: 2, level: 0, carry: { up: {}, flares: 6, perks: ['spareflare'] } }); ok(W.players[0].flares === 6, 'a spare flare never costs one'); }
console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exitCode = bad ? 1 : 0;
