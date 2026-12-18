// scripts/talonfall/stage_check.mjs
// The rules of the four kinds of stage, and what machines stand on (v3.6). Sim only, no browser.
//   sky     flight only (a prowler takes off by itself and cannot go back down), every ground-layer machine is an
//           airship, no form gates, the flyer collects salvage
//   tunnel  the scroll runs 1.3x
//   cave    rockfalls: warned, they fall where the ring is, they hit a craft that stays and miss one that leaves
//   hall    more ground machines than open ground
//   footing a land machine never stands on open fluid as itself: it is on deck, or it is fitted to a hull
import { createSim } from '../../games/2026-12-10/talonfall/js/sim.js?v=1';
import { createDemoAI } from '../../games/2026-12-10/talonfall/js/ai.js?v=1';
import { STAGE, SPAN, regLenOf, surfaceAt, G } from '../../games/2026-12-10/talonfall/js/ground.js?v=1';
import { REGIONS, GROUND_TYPES } from '../../games/2026-12-10/talonfall/js/config.js?v=1';

let fail = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}: ${msg}`); if (!ok) fail++; };
const idle = { mx: 0, mz: 0, fire: false, bomb: false, special: false, morph: false, hold: false };

// a run placed just before stage `i` of `region`, with a craft that cannot die
function runAt(region, i, before = 30, seed = 77) {
  const sim = createSim({ mode: 'campaign', difficulty: 'normal', startRegion: region, seed, isTest: true, ranked: false });
  G.lenK = 1;
  const st = sim.state;
  st.worldZ = st.regionStartZ + SPAN[i][0] * regLenOf(region) - before; st.maxWorldZ = st.worldZ;
  st.regionTime = 40;                                            // past the opening grace period
  st.players[0].lives = 99;
  return sim;
}
const stageIndex = (region, kind) => STAGE[region].indexOf(kind);
const stepN = (sim, n, input = idle, each) => { for (let t = 0; t < n; t++) { const ev = sim.step([typeof input === 'function' ? input(sim.state, t) : input]); if (each) each(ev, sim.state, t); } };

// ---- sky ----
{
  const region = 7, sim = runAt(region, stageIndex(region, 'sky'), 40), st = sim.state, p = st.players[0];
  // drop to the deck before the stage, then ride in
  sim.step([{ ...idle, morph: true }]); stepN(sim, 30);
  check(p.form === 'ground', 'sky: the craft is a prowler on the deck before the stage');
  let forced = false, denied = false, sawStage = false, gatesInSky = 0, landInSky = 0, shipsInSky = 0, tick = 0, salvageOk = null;
  const reg = REGIONS[region - 1];
  stepN(sim, 60 * 40, (s, t) => ({ ...idle, fire: true, morph: s.skyLock && t % 90 === 45 }), (ev, s) => {
    for (const e of ev) { if (e.type === 'no_deck') forced = true; if (e.type === 'morph_denied') denied = true; if (e.type === 'stage' && e.kind === 'sky') sawStage = true; }
    if (s.skyLock) {
      tick++;
      if (p.alive && p.morphT > 0.6 && tick > 40) landInSky = -999;                       // a prowler over nothing: never
      for (const g of s.gates) if (Math.abs(g.z - p.z) < 1.5) gatesInSky++;               // a gate reaching a craft that cannot change form
      for (const g of s.groundEnemies) {
        if (g.age > 0.1) continue;
        const over = surfaceAt(reg, s.regionStartZ, g.x, s.worldZ - g.z, 1).surface;      // ground returns ahead of the craft as the stage ends
        if (over === 'air') { if (g.surf === 'air') shipsInSky++; else landInSky++; }
      }
      if (tick === 300) { s.salvage.push({ id: 999999, x: p.x, z: p.z, age: 0, value: 500 }); salvageOk = s.salvageBank; }
      if (tick === 302) salvageOk = s.salvageBank === salvageOk + 1;
    }
  });
  check(sawStage, 'sky: the sim announces the stage');
  check(forced && p.form === 'air', 'sky: the prowler took off by itself when the deck fell away');
  check(denied, 'sky: asking for the prowler is refused');
  check(landInSky === 0 && shipsInSky > 3, `sky: every machine that arrives is an airship (${shipsInSky} airships, ${landInSky} others)`);
  check(gatesInSky === 0, 'sky: no form gate reaches the craft while it cannot change form');
  check(salvageOk === true, 'sky: the flyer collects salvage');
}
// ---- tunnel ----
{
  const region = 4, sim = runAt(region, stageIndex(region, 'tunnel'), -60), st = sim.state;
  stepN(sim, 5); const z0 = st.worldZ; stepN(sim, 60);
  const inTunnel = st.worldZ - z0, was = st.stage;
  const open = runAt(region, stageIndex(region, 'tunnel'), 150), so = open.state;
  stepN(open, 5); const z1 = so.worldZ; stepN(open, 60);
  const ratio = inTunnel / (so.worldZ - z1);
  check(was === 'tunnel' && so.stage === null && Math.abs(ratio - 1.3) < 0.03, `tunnel: the scroll runs ${ratio.toFixed(2)}x as fast as on open ground`);
}
// ---- cave ----
{
  const region = 2, idx = stageIndex(region, 'cave');
  const trial = (dodge) => {
    const sim = runAt(region, idx, -40, 91), st = sim.state, p = st.players[0];
    let warned = 0, impacts = 0, hits = 0, under = 0;
    stepN(sim, 60 * 25, (s) => {
      let mx = 0, mz = 0;
      for (const rk of s.rocks) {
        const dx = p.x - rk.x, dz = p.z - rk.z, d = Math.hypot(dx, dz);
        if (dodge) { if (d < rk.r + 2) { mx += d < 0.2 ? 1 : dx / d; mz += d < 0.2 ? 0 : dz / d; } }
        else if (d > 0.3) { mx -= dx / d; mz -= dz / d; }                                 // walk into the ring and wait there
      }
      return { ...idle, mx: Math.max(-1, Math.min(1, mx)), mz: Math.max(-1, Math.min(1, mz)) };
    }, (ev, s) => {
      s.enemyShots.length = 0; s.airEnemies.length = 0; s.groundEnemies.length = 0;      // only the rocks are on trial
      for (const e of ev) {
        if (e.type === 'rock_warn') warned++;
        if (e.type === 'rock_impact') { impacts++; if (Math.hypot(p.x - e.x, p.z - e.z) <= e.r) under++; }
        if (e.type === 'player_hit' || e.type === 'shield_hit') hits++;
      }
    });
    return { warned, impacts, hits, under, stage: st.stage };
  };
  const still = trial(false), moving = trial(true);
  check(still.stage === 'cave' && still.warned >= 4 && still.impacts >= 4, `cave: rockfalls are warned and fall (${still.warned} warnings, ${still.impacts} impacts in 25 s)`);
  check(still.hits >= 1 && still.under >= 1, `cave: a craft that stays under a ring is hit (${still.hits} hits)`);
  check(moving.hits === 0, `cave: a craft that leaves the ring is not (${moving.hits} hits from ${moving.impacts} rockfalls)`);
}
// ---- hall ----
{
  const count = (region, idx, before) => {
    let total = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const sim = runAt(region, idx, before, seed * 13), st = sim.state;
      stepN(sim, 60 * 24, idle, (ev, s) => { s.enemyShots.length = 0; for (const e of ev) if (e.type === 'ground_spawn') total++; for (const g of s.groundEnemies) if (g.age < 0.02) total++; });
    }
    return total;
  };
  const region = 9, idx = stageIndex(region, 'hall');
  const inHall = count(region, idx, -30), outside = count(region, idx, 420);
  check(inHall > outside * 1.2, `hall: more ground machines arrive than on open ground (${inHall} against ${outside} in the same time)`);
}
// ---- footing: across every region, with the demo AI flying ----
{
  let wrong = 0, boats = 0, airships = 0, land = 0, navalOnLand = 0;
  for (const reg of REGIONS) {
    const sim = createSim({ mode: 'campaign', difficulty: 'normal', startRegion: reg.id, seed: 500 + reg.id, isTest: true, ranked: false, regionDuration: 60 });
    const ai = createDemoAI(), st = sim.state; st.players[0].lives = 99;
    const seen = new Set();
    for (let t = 0; t < 60 * 55 && st.region === reg.id && st.status === 'playing'; t++) {
      sim.step([ai.compute(st, 0)]);
      for (const g of st.groundEnemies) {
        if (seen.has(g.id) || GROUND_TYPES[g.type].mobile) continue;      // (a mover may have crossed an edge since it arrived)
        seen.add(g.id);
        const real = surfaceAt(reg, st.regionStartZ, g.x, st.worldZ - g.z, 60 / 185).surface;
        if (st.transitionBlend > 0.5) continue;
        if (g.surf === 'air') airships++; else if (g.surf === 'water') boats++; else land++;
        if (g.surf !== real) wrong++;
        if (GROUND_TYPES[g.type].naval && g.surf === 'land') navalOnLand++;
      }
    }
  }
  check(wrong === 0, `footing: every machine is built for what is under it (${land} on deck, ${boats} boats, ${airships} airships, ${wrong} mismatched)`);
  check(navalOnLand === 0, 'footing: no gunboat on dry deck');
  check(boats > 10 && airships > 10, 'footing: boats and airships both occur');
}
console.log(fail ? `\nSTAGE CHECK FAILED (${fail})` : '\nSTAGE CHECK PASSED');
process.exit(fail ? 1 : 0);
