// ?test=1 self-test: determinism, exact replays, level generation, the difficulty ramp, every boss can be hurt,
// every biome renders without errors and without new shader programs after warm-up.
import { RAMP, DEPTHS, LEVELS, rampAt, STEP, BIOMES, REWARDS } from './config.js?v=23';
import { makeWorld, step, drainEvents, cloneWorld } from './sim.js?v=23';
import { Autopilot } from './ai.js?v=23';
import { Recorder, Replay } from './replay.js?v=23';
import { buildNav, validateLevel } from './nav.js?v=23';
import { bossHit } from './boss.js?v=23';
import { Ghost } from './ghost.js?v=23';
import { makeRide, stepRide, drive } from './ride.js?v=23';
import { BUILDINGS } from './content.js?v=23';

const hashW = (W) => { const P = W.players[0]; let h = 0; const s = `${P.x.toFixed(5)}|${P.y.toFixed(5)}|${P.hp}|${P.oil.toFixed(3)}|${W.score}|${W.n}|${W.bats.map((b) => b.x.toFixed(3) + b.st).join()}|${W.loot.filter((l) => l.got).length}|${W.M.tiles.reduce((a, t, i) => (a + t * (i % 97)) | 0, 0)}`; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; };

export async function run(ctx) {
  const out = []; const log = document.createElement('div'); log.id = 'testlog'; document.body.appendChild(log);
  const res = (name, ok, info = '') => { out.push({ name, ok, info }); log.innerHTML += `<div class="${ok ? 'pass' : 'fail'}">${ok ? 'PASS' : 'FAIL'} ${name} <small>${info}</small></div>`; };
  const wait = () => new Promise((r) => setTimeout(r, 0));
  window.__gdTests = { done: false, results: out };
  try {
    // 1. determinism: the same seed and the same autopilot give the same world
    const play = (seed, secs) => { const W = makeWorld({ seed, depth: 1, level: 1 }); const ap = new Autopilot('human', 5); for (let i = 0; i < secs / STEP; i++) { W.players[0].input = ap.control(W); step(W); drainEvents(W); } return W; };
    const a = play(77, 25), b = play(77, 25);
    res('determinism: two runs of the same level match', hashW(a) === hashW(b), `t=${a.t.toFixed(1)} score ${a.score}`);
    await wait();
    // 2. exact replay of a recorded clip
    {
      const W = makeWorld({ seed: 91, depth: 0, level: 1 }); const ap = new Autopilot('demo', 3); const rec = new Recorder();
      let snapAt = null;
      for (let i = 0; i < 30 / STEP; i++) { W.players[0].input = ap.control(W); rec.tick(W); rec.input(W); step(W); drainEvents(W); if (i === Math.round(24 / STEP)) snapAt = { n: W.n, h: hashW(W) }; }
      const clip = rec.clip(snapAt.n, 4, 0);
      const R = new Replay(cloneWorld(clip.snap), clip.inputs, clip.keyN, clip.keyN);
      while (!R.done) R.advance(STEP * 4);
      res('replay: a clip reproduces the live run exactly', R.W.n === snapAt.n && hashW(R.W) === snapAt.h, `tick ${snapAt.n}`);
    }
    await wait();
    // 3. levels: every depth and level generates, validates and has an exit, camps and finds
    let bad = 0, n = 0;
    for (let d = 0; d < DEPTHS; d++) for (let l = 0; l < LEVELS; l++) for (let s = 1; s <= 3; s++) { const W = makeWorld({ seed: s * 1013 + d, depth: d, level: l }); n++; if (!validateLevel(W.M) || !W.M.exit || !W.finds.length) bad++; }
    res('levels: all depths generate valid, reachable levels', bad === 0, `${n} levels, ${bad} bad`);
    for (let k = 0; k < 6; k++) { const W = makeWorld({ seed: 3 + k, mode: 'endless', endlessN: k * 4 }); if (!validateLevel(W.M)) bad++; }
    res('levels: the Endless Deep generates valid levels', bad === 0, '6 strata');
    await wait();
    // 4. the ramp: warnings shrink and threats grow depth by depth (never a sudden jump back)
    let mono = true; const keys = ['batWarn', 'stalWarn', 'geyWarn', 'bossWarn'];
    for (const k of keys) { let prev = 99; for (let d = 0; d < DEPTHS; d++) for (let l = 0; l < LEVELS; l++) { const v = rampAt(d, l)[k]; if (v > prev + 1e-9) mono = false; prev = v; } }
    for (const k of ['batSpeed', 'bats', 'crawlers', 'oilDrain', 'bossHP']) { let prev = -1; for (let d = 0; d < DEPTHS; d++) for (let l = 0; l < LEVELS; l++) { const v = rampAt(d, l)[k]; if (v < prev - 1e-9) mono = false; prev = v; } }
    res('ramp: every RAMP row rises (or warnings shrink) step by step', mono, `D1 bat warning ${rampAt(0, 0).batWarn}s -> D5 ${rampAt(4, 2).batWarn}s`);
    res('ramp: depth 1 warns at least ~2 s before threats', rampAt(0, 0).batWarn >= 1.9 && rampAt(0, 0).stalWarn >= 1.9 && rampAt(0, 0).bossWarn >= 1.9, '');
    // 5. bosses: each one wakes and can be hurt
    for (let d = 0; d < DEPTHS; d++) {
      const W = makeWorld({ seed: 5, depth: d, level: LEVELS });
      const ap = new Autopilot('demo', 2);
      for (let i = 0; i < 12 / STEP; i++) { W.players[0].input = ap.control(W); step(W); drainEvents(W); }
      const B = W.boss; const hp0 = B.hp;
      B.vuln = 1; B.hidden = false;
      bossHit(W, B, B.weak.x, B.weak.y, 'pick', 1, { ev: () => {}, addScore: () => 0, killBat: () => {} });
      res(`boss ${BIOMES[d].bossName}: wakes and takes damage`, B.awake && B.hp < hp0, `hp ${hp0} -> ${B.hp}`);
    }
    await wait();
    // 6. render every biome and a boss; no errors, no new shader programs after the first pass
    const R = ctx.R;
    const progs = () => R.r.info.programs.length;
    const shots = [[0, 0], [1, 1], [2, 2], [3, 0], [4, 1], [0, 3], [2, 3]];
    for (const [d, l] of shots) { ctx.startCampaign(d, { level: l, auto: 'demo', seed: 11 }); for (let i = 0; i < 30; i++) ctx.tick(1 / 60); await wait(); }
    const p0 = progs();
    for (const [d, l] of shots) { ctx.startCampaign(d, { level: l, auto: 'demo', seed: 12 }); for (let i = 0; i < 30; i++) ctx.tick(1 / 60); await wait(); }
    res('render: every depth and two bosses draw; no new shader programs on a second pass', progs() === p0, `${p0} programs`);
    // treasure maps: most levels carry one, and digging the X opens the cache
    {
      let withMap = 0, total = 0;
      for (let d = 0; d < DEPTHS; d++) for (let l = 0; l < LEVELS; l++) { const W = makeWorld({ seed: 77 + d * 3 + l, depth: d, level: l }); total++; if (W.finds.some((f) => f.kind === 'map') && W.finds.some((f) => f.kind === 'cache')) withMap++; }
      const W = makeWorld({ seed: 40, depth: 1, level: 1 }), P = W.players[0], c = W.finds.find((f) => f.kind === 'cache'), m = W.finds.find((f) => f.kind === 'map');
      P.inCage = false; W.cage.state = 'up'; P.x = m.x; P.y = m.y; for (let i = 0; i < 6; i++) { P.input = {}; step(W); }
      P.x = c.x; P.y = c.y + 1; for (let i = 0; i < 300; i++) { P.input = { my: -1, pick: i % 20 < 2 }; step(W); } drainEvents(W);
      res('treasure maps: most levels hide one, and digging the X opens the cache', withMap >= total - 2 && W.mapFound && c.got, `${withMap}/${total} levels`);
    }
    // collection rewards: every condition reads a journal, perks change only what they say
    {
      const empty = { relic: [], fossil: [], wonder: [], note: [], creature: [], secret: 0, endless: [], cache: [], critter: [], mineral: [], fish: [], stars: 0, jobs: 0, lamps: 0 };
      const okNeed = REWARDS.every((r) => { const [h, n] = r.need(empty); return h === 0 && n > 0; });
      const a = makeWorld({ seed: 9, depth: 1, level: 0, carry: { perks: ['spareflare'] } }), b2 = makeWorld({ seed: 9, depth: 1, level: 0, carry: {} });
      res(`rewards: ${REWARDS.length} collection rewards, perks apply only when equipped`, okNeed && REWARDS.length >= 24 && new Set(REWARDS.map((r) => r.key)).size === REWARDS.length && a.players[0].flares === b2.players[0].flares + 1, `${REWARDS.filter((r) => r.kind === 'perk').length} perks`);
    }
    // the things to do: every level holds contracts and plenty to touch, a contract pays once, a prompt can be used
    {
      let few = 0, kinds = new Set(), n2 = 0;
      for (let d = 0; d < DEPTHS; d++) for (let l = 0; l < LEVELS; l++) { const W = makeWorld({ seed: 31 + d * 5 + l, depth: d, level: l }); n2++; if (W.jobs.length !== 3 || W.things.length < 12) few++; for (const q of W.things) kinds.add(q.k); }
      res('things: every level has three contracts and at least a dozen things to do', !few && kinds.size >= 14, `${n2} levels, ${kinds.size} kinds`);
      const W = makeWorld({ seed: 12, depth: 1, level: 1 }), P = W.players[0], q = W.things.find((x) => x.k === 'crate' || x.k === 'barrel' || x.k === 'urn');
      P.inCage = false; W.cage.state = 'up'; P.x = q.x - 0.7; P.y = q.y + 0.02; P.peakY = P.y; P.face = 1; for (let i = 0; i < 90; i++) { P.input = { pick: i % 45 === 10 }; step(W); } drainEvents(W);
      res('things: a swing of the pick smashes a crate', W.tally.smash > 0, q.k);
    }
    // 2.2: the drill bores and lets go, the idol brings the boulder, the dog digs, a chest with teeth bites back
    {
      const find = (k) => { for (let s = 0; s < 60; s++) { const W = makeWorld({ seed: 500 + s, depth: s % 4, level: 1 + (s % 2), carry: { dog: 0 } }), q = W.things.find((x) => x.k === k); if (q) { const P = W.players[0]; P.inCage = false; W.cage.state = 'up'; P.x = q.x; P.y = q.y; P.peakY = P.y; P.input = {}; for (let i = 0; i < 20; i++) step(W); drainEvents(W); return [W, P, q]; } } return []; };
      { const [W, P, q] = find('drill'), x0 = q.x; P.input = { use: true }; step(W); const on = !!P.ride; let far = 0; for (let i = 0; i < 120 * 15 && P.ride; i++) { P.input = {}; step(W); far = Math.max(far, Math.abs(q.x - x0)); } res('steam drill: carries the digger off and stops when the steam is gone', on && !P.ride && q.st === 'spent' && far > 12 && !P.dead, `${far.toFixed(0)} m, ${W.tally.bore} blocks`); }
      { const [W, P] = find('idol'), g0 = W.purse; P.input = { use: true }; step(W); const b = W.things.find((x) => x.k === 'boulder'); for (let i = 0; i < 120 * 20 && b && b.st !== 'gone'; i++) { P.input = {}; step(W); } res('idol: pays at once and brings one boulder, which ends', !!b && b.st === 'gone' && W.purse > g0, b ? `${b.turns} turns, ${b.hitP ? 'hit' : 'missed'}` : ''); }
      { const [W, P, q] = find('sniff'), D = W.things.find((x) => x.k === 'dog'); D.x = P.x; D.y = P.y; D.st = 'follow'; D.tr.length = 0; for (let i = 0; i < 120 * 5; i++) { P.input = {}; step(W); } res('dog: finds and digs up what is buried', W.tally.dog > 0 && q.st === 'gone', `${W.tally.dog} dug`); }
      { const [W, P, q] = find('mimic'); for (let i = 0; i < 120 * 12 && q.st !== 'gone' && !P.dead; i++) { P.hp = 3; P.face = q.x > P.x ? 1 : -1; P.input = { pick: i % 45 === 10 }; step(W); } res('chest with teeth: wakes, fights and pays', q.st === 'gone' && W.tally.mimic === 1); }
    }
    // the Frozen Mine: gifts, a tree and ice on every level, the tree lights, the king can be beaten; the daily ghost plays back what was dug
    {
      let ok = 0; for (let l = 0; l < 3; l++) for (let s = 0; s < 4; s++) { const W = makeWorld({ seed: 900 + s * 17 + l, mode: 'frost', depth: 2, level: l, carry: { dog: 0 } }), n = (k) => W.things.filter((t) => t.k === k).length; if (n('gift') === 8 && n('xtree') === 1 && n('snowman') >= 2 && W.M.iceRuns.length) ok++; }
      const W = makeWorld({ seed: 901, mode: 'frost', depth: 2, level: 0, carry: {} }), P = W.players[0], q = W.things.find((t) => t.k === 'xtree'); P.inCage = false; W.cage.state = 'up'; P.x = q.x; P.y = q.y; P.peakY = P.y; W.gifts = 5; for (let i = 0; i < 20; i++) { P.input = {}; step(W); } P.input = { use: true }; step(W);
      res('frozen mine: eight gifts, a tree, snowmen and ice on every level; five gifts light the tree', ok === 12 && q.st === 'lit' && W.tally.tree === 1, `${ok}/12 levels`);
      const K = makeWorld({ seed: 52, mode: 'frost', depth: 2, level: 3, carry: { dog: 0 } }), ap = new Autopilot('demo', 3); for (let i = 0; i < 120 * 200 && !K.clear && !K.over; i++) { K.players[0].input = ap.control(K); step(K); drainEvents(K); if (i % 4000 === 0) await wait(); } res('frozen mine: the Snow King can be beaten', K.clear && K.boss.kind === 'king', `${K.t.toFixed(0)} s`);
      const opts = { seed: 77, depth: 1, level: 1, carry: { dog: 0 } }, A1 = makeWorld(opts), g1 = new Ghost(null, { ...opts }, 5), a1 = new Autopilot('demo', 9); let far = 0; const xs = []; for (let i = 0; i < 120 * 20; i++) { A1.players[0].input = a1.control(A1); step(A1); g1.step(A1); drainEvents(A1); xs.push(A1.players[0].x); }
      const g2 = new Ghost(g1.save(A1), null, 0), dummy = makeWorld(opts); for (let i = 0; i < 120 * 19; i++) { g2.step(dummy); if (i % 60 === 0) far = Math.max(far, Math.abs(g2.pose(dummy.M, 1 / 60).x - xs[i])); } res('daily ghost: the foreman digs, and a saved run plays back where it was dug', g1.W.t > 19 && far < 0.8, `off by ${far.toFixed(2)} m at most`);
    }
    // the Dragon's Hoard: a careful thief gets out unseen; a woken dragon breathes fire that rock stops; she can be outrun
    {
      const go = (s, wake) => { const W = makeWorld({ seed: s, mode: 'hoard', depth: 0, level: 3, carry: { dog: null, lives: 0 } }), ap = new Autopilot('demo', s); let fires = 0; for (let i = 0; i < 120 * 150 && !W.clear && !W.over; i++) { if (wake && i === 120 * 26) W.hoard.noise = 1.5; W.players[0].input = ap.control(W); step(W); for (const e of drainEvents(W)) if (e.k === 'dragonfire') fires++; } return { out: W.clear, woke: W.hoard.woke, purse: W.purse, crown: W.hoard.crown, fires }; };
      const a = [1, 2, 3].map((s) => go(s, false)), c = [4, 5, 6].map((s) => go(s, true));
      res('dragon: a careful thief takes the king\'s chest and leaves unseen', a.every((q) => q.out && !q.woke && q.purse > 10000 && q.crown), a.map((q) => q.purse).join(' / ')); res('dragon: once awake she breathes fire, and can be outrun', c.filter((q) => q.out).length >= 2 && c.every((q) => q.woke && q.fires > 0), c.map((q) => (q.out ? 'out' : 'caught') + ' after ' + q.fires).join(', '));
      const W = makeWorld({ seed: 9, mode: 'hoard', depth: 0, level: 3, carry: { dog: null, lives: 0 } }), P = W.players[0], D = W.hoard, burn = (x) => { P.inCage = false; W.cage.state = 'up'; P.x = x; P.y = 6; P.peakY = 6; P.vx = P.vy = 0; P.hp = 3; P.helmet = 0; P.inv = 0; P.dead = false; D.st = 'hunt'; D.x = 32; D.face = -1; D.fire = 'warn'; D.fireT = 0.01; for (let i = 0; i < 150; i++) { P.input = {}; P.hp = Math.max(1, P.hp); step(W); if (P.hp < 3) return true; } return false; }; const open = burn(28), rock = burn(24); res('dragon: the fire burns in the open, not behind a stump', open && !rock, `open ${open}, behind rock ${rock}`);
    }
    // zip lines: every one found is ridden from post to post without a scratch
    {
      let n = 0, done = 0, hurtN = 0; for (let s = 0; s < 14; s++) { const W = makeWorld({ seed: 3000 + s * 7, depth: s % 5, level: 1, carry: { dog: null } }), P = W.players[0]; P.inCage = false; W.cage.state = 'up'; W.bats = []; W.crawlers = []; W.stalac = []; W.geysers = []; for (const q of W.things.filter((t) => t.k === 'zip')) { n++; P.x = q.x; P.y = q.y; P.vx = P.vy = 0; P.peakY = P.y; P.ground = true; P.state = 'walk'; for (let i = 0; i < 700; i++) { P.input = { use: i === 6 }; const z = P.zip; step(W); for (const e of drainEvents(W)) if (e.k === 'hurt') hurtN++; if (z && !P.zip) { if (z.u > 0.97) done++; break; } } } if (s % 5 === 4) await wait(); }
      res('zip lines: ridden end to end, nobody hurt', n >= 4 && done === n && !hurtN, `${done} of ${n}`);
    }
    // moon dust: a jump goes about twice as high, and a drop that would hurt does not
    {
      const jump = (mods) => { const W = makeWorld({ seed: 77, depth: 1, level: 0, mods, carry: { dog: null } }), P = W.players[0]; P.inCage = false; W.cage.state = 'up'; W.bats = []; P.x = W.M.start.x; P.y = W.M.start.y; P.peakY = P.y; P.vx = P.vy = 0; for (let i = 0; i < 60; i++) { P.input = {}; step(W); } const y0 = P.y; let top = 0; for (let i = 0; i < 130; i++) { P.input = { jump: true }; step(W); top = Math.max(top, P.y - y0); } drainEvents(W); return top; }, a = jump([]), b = jump(['moon']);
      res('moon dust: jumps go much higher', a > 1.9 && a < 2.6 && b > a * 1.6, `${a.toFixed(2)} m, then ${b.toFixed(2)} m`);
    }
    // the cup game: follow the nugget and win three times; guess wrong and it is over
    {
      let n = 0, wins = 0, ends = 0; for (let s = 0; s < 18 && n < 5; s++) for (const bad of [false, true]) { const W = makeWorld({ seed: 4100 + s * 7, depth: 1 + s % 4, level: 1, carry: { dog: null } }), P = W.players[0], q = W.things.find((t) => t.k === 'cups'); if (!q) break; P.inCage = false; W.cage.state = 'up'; W.bats = []; W.crawlers = []; W.stalac = []; W.shades = []; W.geysers = []; if (!bad) n++; let was = 'idle', got = 0;
        for (let i = 0; i < 120 * 40 && q.st !== 'done'; i++) { P.x = q.st === 'pick' ? q.x + ((bad ? (q.at[q.ball] + 1) % 3 : q.at[q.ball]) - 1) * 0.86 : q.x; P.y = q.y; P.peakY = P.y; P.vx = P.vy = 0; P.hp = P.maxHp; P.oil = P.oilMax; W.shades = []; const pr = W.prompt; P.input = { use: i % 20 === 0 && !!pr && (pr.k === 'cups' || (pr.k === 'cup' && pr.i === (bad ? (q.at[q.ball] + 1) % 3 : q.at[q.ball]))) }; step(W); drainEvents(W); was = q.st; }
        got = W.tally.cups; if (!bad && got === 3 && q.all) wins++; if (bad && got === 0 && q.st === 'done') ends++; if (bad) await wait(); }
      res('the cup game: three right cups win, one wrong cup ends it', n >= 3 && wins === n && ends === n, `${wins} won, ${ends} lost, of ${n}`);
    }
    // the grappling hook: it bites, hauls, lets go, and never leaves the digger in the rock
    {
      const W = makeWorld({ seed: 31, depth: 1, level: 1, carry: { dog: 0 } }), P = W.players[0]; let bites = 0, rock = 0, top = 0; P.hp = P.maxHp = 40; for (let i = 0; i < 120 * 40; i++) { const a = Math.floor(i / 90); P.input = { mx: [1, 0, -1, 1, 0, -1, 1][a % 7], my: a % 3 === 1 ? 1 : 0, hook: i % 70 === 0 }; const y0 = P.y; step(W); top = Math.max(top, P.hook && P.hook.st === 'pull' ? P.y - y0 : 0); for (const e of drainEvents(W)) if (e.k === 'hookbite') bites++; if (!P.inCage && !P.dead && W.M.tiles[Math.floor(P.y + 0.8) * W.M.w + Math.floor(P.x)] === 1) rock++; }
      res('grappling hook: bites and hauls, never into the rock', bites > 8 && !rock && top > 0.05, `${bites} hauls`);
    }
    // the runaway cart: the autopilot rides a bonus stretch to its end, a cart nobody steers does not get far; the camp and the ride draw
    {
      let ok = 0; for (let s = 1; s <= 6; s++) { const o = makeRide({ seed: s, len: 800, biome: s % 5 }); for (let i = 0; i < 120 * 90 && !o.over; i++) stepRide(o, 1 / 120, drive(o)); if (o.over === 'station') ok++; }
      const o = makeRide({ seed: 3 }); for (let i = 0; i < 120 * 90 && !o.over; i++) stepRide(o, 1 / 120, {}); res('cart ride: always possible, never free', ok === 6 && o.over === 'crash', `${ok}/6 ridden, undriven ${Math.floor(o.s)} m`);
      const g = window.__gd, lv = { ...g.camp.lv }; for (const b of BUILDINGS) g.camp.lv[b.key ?? b.k ?? b[0]] = 3; ctx.toTitle(); g.openCamp(); for (let i = 0; i < 100 && !ctx.R.camp; i++) await new Promise((r) => setTimeout(r, 40)); for (let i = 0; i < 30; i++) ctx.tick(1 / 60); const drew = !!ctx.R.camp && ctx.R.r.info.render.frame > 0; for (const k in g.camp.lv) delete g.camp.lv[k]; Object.assign(g.camp.lv, lv); ctx.toTitle(); res('base camp: all buildings at their last stage draw', drew);
    }
    // the museum builds and draws
    ctx.toTitle(); ctx.R.loadMuseum({ relic: [0, 4, 9], fossil: [1], endless: [], cache: [], critter: [0, 5, 9], mineral: [2, 8] }, BIOMES);
    for (let i = 0; i < 20; i++) ctx.R.museumFrame(1 / 60, 1);
    ctx.toTitle();
    res('museum: the hall builds and draws', !!ctx.R.museum && ctx.R.museum.alcoves.length === 8, `${ctx.R.museum.alcoves.filter((a) => a.any).length} alcoves with relics`);
    res('no console errors', !(window.__gdErrors || []).length, (window.__gdErrors || []).slice(0, 3).join(' | '));
  } catch (e) { res('test run crashed', false, e.stack || e.message); }
  window.__gdTests.done = true;
  log.innerHTML += `<div>${out.every((r) => r.ok) ? '<b class="pass">ALL PASS</b>' : '<b class="fail">FAILURES</b>'}</div>`;
}
