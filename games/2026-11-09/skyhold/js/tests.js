// ?test=1 self-test page: determinism, exact replays, the gentle start, the difficulty ramp shape, lifters taking
// and fusing settlers, the carrier fight, the live loop with no console errors and no score posts, and the title
// screen's gunships (a click picks one) and its log of the enemy, with a card for each machine and carrier.
import { makeWorld, addEnemy, step, drainEvents, STEP, settlersLeft, wp, wd } from './sim.js?v=belt-rescue-2';
import { Autopilot } from './ai.js?v=belt-rescue-2';
import { RAMP, SECTORS, TYPICAL_UP, rampAt, endlessLevel, DIFF_KEYS, applyDiff, MIN_WARN, TUTOR, WAVES, SHIPS, SHIP_KEYS, C } from './config.js?v=26';
import { Recorder, Replay } from './replay.js?v=belt-rescue-2';

export const hashW = (W) => JSON.stringify([W.n, W.score, W.lives, W.cp, W.phase, W.rs, W.players.map((p) => [p.x.toFixed(6), p.y.toFixed(6), p.alive, p.shield, p.nova]),
  W.enemies.map((e) => [e.id, e.type, e.x.toFixed(4), e.y.toFixed(4), e.hp]), W.settlers.map((s) => [s.id, s.st, s.x.toFixed(4), s.y.toFixed(4)]), W.bolts.length, W.boss ? [W.boss.st, W.boss.x.toFixed(4), W.boss.nodes.map((n) => n.hp).join()] : 0]);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function drive(W, ai, ticks, rec, onTick) {
  for (let i = 0; i < ticks && !W.over; i++) {
    if (rec) rec.tick(W);
    const P = W.players[0];
    P.input = ai.control(W, P);
    if (rec) rec.input(W);
    step(W, STEP);
    const ev = drainEvents(W);
    if (onTick && onTick(W, ev) === false) break;
  }
}

export async function runTests(sh) {
  const box = document.createElement('div');
  box.id = 'testlog';
  box.innerHTML = '<b>SKYHOLD 2026 · SELF TEST</b><br>';
  document.body.appendChild(box);
  const results = [];
  const T = async (name, fn) => {
    await wait(30);
    let ok = false, info = '';
    const t0 = performance.now();
    try { const r = await fn(); ok = r.ok; info = r.info || ''; } catch (e) { ok = false; info = 'threw ' + (e && e.stack || e); }
    results.push({ name, ok, info, ms: Math.round(performance.now() - t0) });
    box.innerHTML += `<div class="${ok ? 'pass' : 'fail'}">${ok ? 'PASS' : 'FAIL'} · ${name} <span style="opacity:.7">${info} (${Math.round(performance.now() - t0)} ms)</span></div>`;
  };

  await T('deterministic: same seed + same inputs = same world', () => {
    const run = () => { const W = makeWorld({ sector: 2, seed: 4242, up: TYPICAL_UP[2], noTut: true }); drive(W, new Autopilot(9, 'human'), 60 / STEP, new Recorder()); return hashW(W); };
    const a = run(), b = run();
    return { ok: a === b, info: a === b ? 'identical after 60 s' : 'worlds differ' };
  });
  await T('instant replay reproduces the moments before a death exactly', () => {
    for (let seed = 1; seed < 30; seed++) {
      const W = makeWorld({ sector: 4, seed, up: TYPICAL_UP[4], noTut: true, cp: 3 }), rec = new Recorder();
      let dn = -1;
      drive(W, new Autopilot(seed, 'human'), 200 / STEP, rec, (w, ev) => { if (ev.some((e) => e.k === 'death')) { dn = w.n; return false; } });
      if (dn < 0) continue;
      for (let i = 0; i < 1.7 / STEP && !W.over; i++) { rec.tick(W); W.players[0].input = { mx: 0, my: 0, fire: false, nova: false, blink: false }; rec.input(W); step(W, STEP); drainEvents(W); }
      const c = rec.clip(dn);
      const Rp = new Replay(structuredClone(c.snap), c.inputs, c.keyN, c.endN);
      let saw = false;
      while (!Rp.done) for (const e of Rp.advance(STEP)) if (e.k === 'death' && Rp.W.n === dn) saw = true;
      return { ok: saw, info: saw ? `seed ${seed}, death at tick ${dn} replayed` : 'the replay did not reproduce the death' };
    }
    return { ok: false, info: 'no death found to replay' };
  });
  await T('the first half minute of world 1 is safe, and machines come with warnings', () => {
    const W = makeWorld({ sector: 0, seed: 77 });
    let hits = 0, warp = 0, firstAt = -1;
    for (let i = 0; i < TUTOR.safe / STEP; i++) {
      W.players[0].input = { mx: 0, my: 0, fire: false, nova: false, blink: false };
      step(W, STEP);
      for (const e of drainEvents(W)) { if (e.k === 'shield' || e.k === 'death') hits++; if (e.k === 'warpin') { warp = Math.max(warp, e.T); if (firstAt < 0) firstAt = W.t; } }
    }
    return { ok: hits === 0 && warp >= 2 && firstAt > 3, info: `hits ${hits}, first machine at ${firstAt.toFixed(1)} s with ${warp.toFixed(1)} s warp-in` };
  });
  await T('the RAMP climbs gently and only the last world reaches ~0.7 s warning', () => {
    let ok = true; const notes = [];
    for (let s = 0; s < RAMP.length; s++) {
      const a = rampAt(s, 0), b = rampAt(s, WAVES - 1);
      if (b.warn > a.warn + 1e-9 || b.lV < a.lV) { ok = false; notes.push(`S${s + 1} not rising`); }
      if (s && rampAt(s - 1, WAVES - 1).warn + 0.05 < a.warn) { ok = false; notes.push(`S${s + 1} warns longer than S${s}`); }
      if (s < 4 && b.warn < 1.0) { ok = false; notes.push(`S${s + 1} warn too short`); }
    }
    for (const d of DIFF_KEYS) if (applyDiff(rampAt(4, 3), d).warn < MIN_WARN) { ok = false; notes.push(d + ' warn below min'); }
    const combos = RAMP.map((r) => r.husks[1]);
    // world 1 has no husks; world 2 meets its first one only in its last wave (so every machine is met by then)
    if (combos[0] || combos[1] > 1 || RAMP[1].husks[0]) { ok = false; notes.push('combined threats too early'); }
    return { ok, info: notes.join(', ') || `warn ${rampAt(0, 0).warn}s → ${rampAt(4, 3).warn}s, endless level after 10 min ${endlessLevel(600).toFixed(2)}` };
  });
  await T('a lifter left alone carries a settler away and fuses into a husk', () => {
    const W = makeWorld({ sector: 2, seed: 5, noTut: true });
    W.players[0].alive = false; W.players[0].deadT = 1e9; W.lives = 99;
    let fused = 0, lifted = 0;
    for (let i = 0; i < 120 / STEP && !fused; i++) { step(W, STEP); for (const e of drainEvents(W)) { if (e.k === 'fuse') fused++; if (e.k === 'lifted') lifted++; } }
    return { ok: fused > 0 && lifted > 0, info: `lifted ${lifted}, fused ${fused}, settlers left ${settlersLeft(W)}` };
  });
  await T('the pilot shoots the abductor, catches the settler and lands with them', () => {
    const notes = [];
    for (const viaGate of [false, true]) {
      const W = makeWorld({ sector: 3, seed: 17, noTut: true }), p = W.players[0], s = W.settlers[0];
      W.phaseT = 45; p.x = p.px = 6; p.y = 18; p.face = 1; p.nova = 0;
      if (viaGate) W.gate = { x: 23, y: 17 }; else W.gate = null;
      const lift = addEnemy(W, 'lifter', viaGate ? C / 2 : C - 59, 17);
      Object.assign(lift, { st: 'lift', carry: s.id, tgt: s.id });
      Object.assign(s, { st: 'held', by: lift.id, x: lift.x, y: 15 });
      addEnemy(W, 'sower', 37, 27);
      const events = [];
      drive(W, new Autopilot(17, 'demo'), 14 / STEP, null, (w, batch) => {
        for (const e of batch) if (['gatein','fall','catch','land'].includes(e.k)) events.push(e.k);
        return !w.stats.landed;
      });
      notes.push(events.join('>'));
      if (!W.stats.landed || !events.includes('catch') || s.st !== 'walk' || (viaGate && !events.includes('gatein'))) return { ok:false, info:notes.join(' / ') };
    }
    return { ok:true, info:notes.join(' / ') };
  });
  await T('a patrol reverses on a rear attacker on either side of the orbital seam', () => {
    const times = [];
    for (const face of [-1,1]) {
      const W = makeWorld({ seed: 31, noTut: true }), p = W.players[0];
      W.phaseT = 30; W.gate = null; p.x = face > 0 ? 3 : C - 3; p.face = face; p.vx = face * 25; p.nova = 0;
      const enemy = addEnemy(W, 'husk', wp(p.x - face * 44), p.y + 2);
      let turned = false;
      drive(W, new Autopilot(31, 'demo'), 6 / STEP, null, () => { turned ||= p.face === -face; return enemy.hp > 0; });
      if (!turned || enemy.hp > 0 || !W.stats.hits) return { ok:false, info:'Pursuer escaped' };
      times.push(W.t.toFixed(2) + 's');
    }
    return { ok:true, info:times.join(' / ') };
  });
  await T('losing the last settler brings a finite, warned pincer that can overtake the Warden', () => {
    const W = makeWorld({ sector:0, seed:7, noTut:true }), p = W.players[0];
    while (W.phase === 'intro') step(W, STEP);
    W.plan = { left:0, packs:0, extra:[], groupT:90, prowlT:300 };
    W.enemies.length = 0; W.gate = null;
    const s = W.settlers[0], last = addEnemy(W,'lifter',wp(p.x-75),35.3);
    for (const q of W.settlers) q.st = 'dead';
    Object.assign(last,{ st:'lift', carry:s.id, tgt:s.id }); Object.assign(s,{ st:'held', by:last.id });
    p.vx = 44; p.inv = 30; p.input = { mx:1 };
    step(W,STEP);
    const warps = drainEvents(W).filter(e => e.k === 'warpin' && e.type === 'husk');
    const sides = new Set(warps.map(e => Math.sign(wd(e.x - p.x))));
    let closest = 100, fired = false;
    for (let i=0; i<18/STEP; i++) {
      step(W,STEP); closest = Math.min(closest,Math.abs(wd(p.x - last.x)));
      fired ||= W.bolts.some(b => b.from === 'husk'); drainEvents(W);
    }
    // Finish the finite wave with the same beam and NOVA controls as a player.
    drive(W,new Autopilot(7,'demo'),75/STEP,null,() => W.phase === 'fight');
    return { ok:W.fallen && last.type==='husk' && warps.every(w=>w.T>0) && sides.size===2 && fired && closest<8 && W.phase==='break',
      info:warps.length+' warnings, rear pursuit closed to '+closest.toFixed(1)+' m, '+W.phase };
  });
  await T('full throttle alone cannot outrun space mutants on any difficulty', () => {
    const losses = [];
    for (const diff of DIFF_KEYS) {
      const W = makeWorld({ sector:0, seed:17, diff, noTut:true }), p = W.players[0];
      while (W.phase === 'intro') step(W, STEP);
      for (const s of W.settlers) s.st = 'dead';
      const last = W.settlers[0], e = addEnemy(W, 'lifter', wp(p.x - 65), 35.3);
      Object.assign(e, { st:'lift', carry:last.id, tgt:last.id });
      Object.assign(last, { st:'held', by:e.id });
      p.inv = 0; p.vx = 44; p.input = { mx:1 };
      const start = W.t;
      while (W.t < start + 60 && !W.stats.deaths) { step(W, STEP); drainEvents(W); }
      if (!W.stats.deaths) return { ok:false, info:diff + ' coasted clear' };
      losses.push(diff + ' ' + (W.t - start).toFixed(1) + 's');
    }
    return { ok:true, info:losses.join(', ') };
  });
  await T('the patrol crosses the seam and visits every longitude when the colony is quiet', () => {
    const W = makeWorld({ seed: 11 }), p = W.players[0], visited = new Set();
    W.phaseT = 60; W.gate = null; p.x = C - 3;
    let last = p.x, distance = 0, wrapped = false;
    drive(W, new Autopilot(11, 'demo'), 43 / STEP, null, () => {
      visited.add(Math.floor(p.x * 16 / C)); wrapped ||= p.x < last;
      distance += wd(p.x - last); last = p.x;
    });
    return { ok: visited.size === 16 && wrapped && distance > C, info: `${visited.size}/16 sections, ${Math.round(distance)} m` };
  });
  await T('the last NOVA breaks crossfire and is kept for a shot the pilot can dodge', () => {
    function encounter(kind) {
      const W = makeWorld({ seed: 5 }), p = W.players[0], ai = new Autopilot(5, 'demo');
      W.phaseT = 10; p.x = 0.4; p.vx = 0; p.inv = kind === 'invulnerable' ? 1 : 0;
      p.shield = 2; p.nova = 1;
      const shot = (dx, vx, id) => ({ x: wp(p.x + dx), y: p.y, vx, vy: 0, id, from: 'lifter', t: 0 });
      W.bolts = kind === 'dodge' ? [shot(12, -24, 11)] : [shot(-3, 25, 11), shot(3, -25, 12)];
      if (kind === 'departing') for (const b of W.bolts) b.vx *= -1;
      ai.control(W, p); W.t += 0.35; // let the normal perception delay elapse
      p.input = ai.control(W, p); step(W, STEP);
      return { used: W.stats.novas, bolts: W.bolts.length, exiting: ai.exitUntil > W.t, hp: p.shield };
    }
    const trap = encounter('crossfire');
    const safe = ['dodge', 'departing', 'invulnerable'].every(k => encounter(k).used === 0);
    return { ok: trap.used === 1 && !trap.bolts && trap.exiting && trap.hp === 2 && safe, info: JSON.stringify(trap) };
  });
  await T('the autopilot clears world 1 including the carrier', () => {
    const W = makeWorld({ sector: 0, seed: 21, up: {} });
    drive(W, new Autopilot(21, 'demo'), 600 / STEP);
    return { ok: W.result === 'clear', info: `${W.result || 'unfinished'} in ${W.secT.toFixed(0)} s, ${W.stats.deaths} ships lost, ${W.stats.lost} settlers lost` };
  });
  await T('the live game runs (demo) with no console errors and no score posts', async () => {
    sh.startDemo();
    sh.tick(600, 1 / 60, false);
    sh.tick(1, 1 / 60, true);
    const errs = (window.__shErrors || []).filter((e) => !/favicon|fonts/.test(e));
    const ok = errs.length === 0 && sh.noPost && sh.G.W.n > 0;
    sh.toTitle();
    return { ok, info: errs.length ? errs.slice(0, 3).join(' | ') : `ran ${sh.G.W ? 'ok' : ''}, scores blocked: ${sh.noPost}` };
  });
  await T('the title screen: gunships to pick, an enemy log with a card for each, every picture drawn', async () => {
    sh.toTitle();
    await sh.enemyDrawn();
    const $ = (id) => document.getElementById(id), S = sh.settings, keep = { codex: S.codex, ship: S.ship }, notes = [];
    const bad = (why) => notes.push(why);
    // a drawn model covers a good part of its picture; an empty or failed one is clear
    const drawn = (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) n++; return n > c.width * c.height * 0.04; };
    const tiles = (sel) => [...document.querySelectorAll(sel)], names = (sel) => tiles(sel).map((t) => t.querySelector('b').textContent);
    const M = sh.roster.length;
    try {
      if ($('title-side').closest('.hidden')) bad('the panels are hidden');
      // the log: with only what has been met showing, an unmet machine is ??? and has no tooltip to give it away
      S.codex = 'met'; sh.settingsApply();
      const unmet = sh.roster.filter((k) => !sh.seen.has(k));
      for (const k of unmet) { const t = document.querySelector(`[data-codex="m:${k}"]`); if (t.querySelector('b').textContent !== '???' || !t.classList.contains('unmet') || t.title !== 'Not met yet') bad(`${k} is named before it is met`); }
      // ALL names every one
      S.codex = 'all'; sh.settingsApply();
      const m = names('#en-machines .en'), c = names('#en-carriers .en'), g = names('#gs-grid .gs');
      if (m.length !== M || m.some((n) => !n || n === '???')) bad(`machines named ${m.filter((n) => n && n !== '???').length}/${M}`);
      if (c.length !== SECTORS.length || c.some((n) => !n || n === '???')) bad(`carriers named ${c.length}/${SECTORS.length}`);
      if (g.join() !== SHIP_KEYS.map((k) => SHIPS[k].name).join()) bad(`gunships ${g.join(', ')}`);
      const pics = tiles('#gs-grid canvas, #en-machines canvas, #en-carriers canvas'), ok = pics.filter(drawn).length;
      if (ok !== pics.length) bad(`${ok}/${pics.length} pictures drawn`);
      // a gunship: a locked one stays locked, an open one becomes the pilot's ship
      const locked = SHIP_KEYS.find((k) => document.querySelector(`[data-pick="${k}"]`).classList.contains('locked'));
      if (locked) { sh.pickShip(locked); if (S.ship === locked) bad(`${locked} picked while locked`); }
      sh.pickShip('warden');
      if (S.ship !== 'warden' || !document.querySelector('[data-pick="warden"]').classList.contains('on')) bad('WARDEN was not picked');
      // a card: a machine and a carrier, each with its larger picture and a WATCH button
      for (const id of ['m:hive', 'c:0']) {
        sh.openCodex(id);
        if (sh.G.screen !== 'codex' || !$('cx-name').textContent || $('cx-name').textContent === '???' || !$('cx-desc').textContent || !drawn($('cx-pic')) || $('cx-watch').classList.contains('hidden')) bad(`the card for ${id} is incomplete`);
        sh.act('back');
      }
      if (sh.G.screen !== 'title') bad('BACK did not return to the title');
    } finally { S.codex = keep.codex; S.ship = keep.ship; sh.settingsSave(); sh.settingsApply(); }   // the pilot's own choices, as they were
    return { ok: !notes.length, info: notes.join('; ') || `${SHIP_KEYS.length} gunships, ${M} machines, ${SECTORS.length} carriers; log, picking and cards work` };
  });
  void SECTORS;
  const pass = results.filter((r) => r.ok).length;
  box.innerHTML += `<br><b>${pass} / ${results.length} PASSED</b>`;
  window.__testResults = results;
  return results;
}
