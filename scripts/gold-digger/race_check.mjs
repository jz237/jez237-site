// The Claim Race (Node, under a minute): one cave shared by two worlds, blows that cost gold, the whistle, rivals who always
// come out, and how often a careful, human-like digger wins each heat.   node scripts/gold-digger/race_check.mjs [caves]
import { readFileSync } from 'node:fs';
const J = new URL('../../games/2026-11-07/gold-digger/js/', import.meta.url), v = /\?v=\d+/.exec(readFileSync(new URL('sim.js', J), 'utf8'))[0];
const [S, A, R, C] = await Promise.all(['sim', 'ai', 'rival', 'config'].map((n) => import(new URL(n + '.js', J).href + v)));
let bad = 0; const ok = (c, t) => { if (!c) bad++; console.log(c ? 'PASS' : 'FAIL', t); }, N = +(process.argv[2] || 3);
const make = (k, seed) => { const o = { seed, mode: 'campaign', diff: 'normal', depth: k, level: 1, carry: { up: C.TYPICAL_UP[k], lives: 2, dog: null } }, W = S.makeWorld(o); return [W, new R.Rival(k, o, W, seed)]; };
const go = (W, V, inp, n) => { while (n-- > 0 && !W.clear && !W.over) { W.players[0].input = inp(W) || {}; S.step(W); V.step(W); S.drainEvents(W); V.ev.length = 0; } };
const apart = (W, V) => { let n = 0; for (let i = 0; i < W.M.tiles.length; i++) if ((W.M.tiles[i] === C.T.AIR && C.SOLID[V.W.M.tiles[i]]) || (V.W.M.tiles[i] === C.T.AIR && C.SOLID[W.M.tiles[i]])) n++; return n; };
{ const won = [], log = [], out = []; let split = 0, loot = 0, took = 0, dug = 0;
  for (let k = 0; k < 5; k++) { let w = 0; for (let s = 1; s <= N; s++) { const [W, V] = make(k, s * 7919 + k), ap = new A.Autopilot('human', s * 5), t0 = W.M.tiles.slice(); go(W, V, (Q) => (V.whistle ? {} : ap.control(Q)), 120 * 200); if (!V.whistle && !W.clear && !W.over) go(W, V, () => ({}), 1);
    for (let i = 0; i < 40; i++) { V.n++; V.share(W, V.W); } split += apart(W, V); loot += V.pairs.filter(([a, b, t]) => (t ? (a.st === 'gone') !== (b.st === 'gone') : !!a.got !== !!b.got)).length; took += V.took; for (let i = 0; i < t0.length; i++) if (t0[i] !== W.M.tiles[i]) dug++;
    V.finish(W); const x = V.result(W); if (x.won) w++; out.push(V.done || V.whistle || W.over); log.push(x.me, x.it); } won.push(w); }
  ok(!split && dug > 20, `rock broken by one is open for both (${dug} cells dug)`); ok(!loot && took > 10, `gold taken by one is gone for both (rivals took ${took})`); ok(out.every(Boolean), 'every rival comes out or is whistled out');
  ok(won[0] === N && won[0] + won[1] >= won[3] + won[4], `heats won by a careful digger: ${won.join(', ')} of ${N}`);
  const [W, V] = make(1, 7919 + 1), ap = new A.Autopilot('human', 5); go(W, V, (Q) => ap.control(Q), 120 * 200); V.finish(W); const x = V.result(W); ok(x.me === log[2 * N] && x.it === log[2 * N + 1], 'the same race twice ends the same'); }
{ const [W, V] = make(0, 9); go(W, V, () => ({}), 1200); const Q = V.W.players[0], P = W.players[0]; V.W.score = 4000; Object.assign(P, { x: Q.x - 1, y: Q.y, vx: 0, vy: 0, face: 1, inv: 0 }); V.safe = 0; Q.inv = 0; const l0 = W.loot.length; let i = 0; go(W, V, () => { Q.x = P.x + 1; Q.y = P.y; return { pick: i++ < 3 }; }, 40);
  ok(V.score < 4000 && V.lost >= 500 && W.loot.length === l0 + 5 && V.stun > 0, `a blow shakes ${V.lost} gold out of a rival`); }
{ const [W, V] = make(3, 9); go(W, V, () => ({}), 1200); const Q = V.W.players[0], P = W.players[0], hp = P.hp; W.score = 3000; P.inv = 0; Object.assign(P, { x: Q.x + 1, y: Q.y }); const it = V.W.score; V.wind = 0.3; V.cd = 9; V.swing(W, P, Q, {}); V.wind = 0.001; V.swing(W, P, Q, {}); ok(W.score === 2550 && V.W.score === it + 180 && P.hp === hp, 'a rival\'s blow costs gold, not hearts, and they pocket some'); }
{ const [W, V] = make(2, 9); go(W, V, () => ({}), 600); V.leave('it'); go(W, V, () => ({}), 120 * 46); W.score = 1000; const x = V.result(W); ok(V.whistle && x.late && x.me === 500, 'caught by the whistle: half is left below'); }
console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0);
