// scripts/talonfall/transform_check.mjs
// Proves the two forms behave as designed (v3 rules): the prowler's deck cannon destroys ground units and not air
// machines, air machines pass over a prowler, a run with form changes is deterministic, the demo AI uses the
// prowler form, and the prowler can hold and reverse the scroll on a limited meter.
import { createSim } from '../../games/2026-12-10/talonfall/js/sim.js';
import { createDemoAI } from '../../games/2026-12-10/talonfall/js/ai.js';

let failed = false;
const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}${info ? '  ' + info : ''}`); if (!ok) failed = true; };
const air = (x, z) => ({ id: 900000 + Math.floor(z * 10), type: 'dart', x, z, baseX: x, vx: 0, vz: 0, hp: 1, maxHp: 1, r: 0.9, age: 0, phase: 0, fireCd: 99, warnTimer: 0, diving: false, diveVx: 0, shutterOpen: true, shutterTimer: 2, baffleOn: false, baffleTimer: 2, triggeredRicochet: false, dodgeCd: 0, hitFlash: 0, score: 100 });
const ground = (x, z) => ({ id: 910000, type: 'turret', x, z, r: 1.3, hp: 1, maxHp: 1, score: 100, hitFlash: 0, hidden: false, vx: 0, vzOffset: 0, fireCd: 99, shielded: false, age: 0 });

function fresh() {
  const sim = createSim({ mode: 'campaign', difficulty: 'normal', startRegion: 2, seed: 11 });
  for (let i = 0; i < 60; i++) sim.step([{}]);
  sim.state.airEnemies.length = 0; sim.state.groundEnemies.length = 0; sim.state.enemyShots.length = 0;
  return sim;
}

{ // 1. change form and back
  const sim = fresh(), p = sim.state.players[0];
  sim.step([{ morph: true }]); for (let i = 0; i < 25; i++) sim.step([{}]);
  check('changes to prowler form', p.form === 'ground' && p.morphT === 1);
  for (let i = 0; i < 40; i++) sim.step([{}]);          // wait out the change cooldown
  sim.step([{ morph: true }]); for (let i = 0; i < 60; i++) sim.step([{}]);
  check('changes back to flyer form', p.form === 'air' && p.morphT === 0);
  for (let i = 0; i < 90; i++) sim.step([{ morph: true }]);
  check('holding the button changes form once', p.form === 'ground');
}
{ // 2. crawler fire hits ground, not air; air machines pass overhead
  const sim = fresh(), st = sim.state, p = st.players[0];
  sim.step([{ morph: true }]); for (let i = 0; i < 25; i++) sim.step([{}]);
  p.invuln = 0;
  const target = ground(p.x, p.z - 9); st.groundEnemies.push(target);
  const e = air(p.x, p.z - 5); st.airEnemies.push(e);
  const over = air(p.x, p.z); over.id = 900999; st.airEnemies.push(over);
  const lives = p.lives, shield = p.shield, gk = st.stats.groundKills, ak = st.stats.airKills;
  for (let i = 0; i < 70; i++) { sim.step([{ fire: true }]); e.z = p.z - 5; e.x = p.x; over.x = p.x; over.z = p.z; }
  check('prowler cannon destroys a ground unit', !!target._dead && st.stats.groundKills > gk);   // the level may send more units into the line of fire
  check('prowler cannon does not hit air machines', st.stats.airKills === ak && !e._dead);
  check('an air machine on top of a prowler does no damage', p.lives === lives && p.shield === shield);
}
{ // 3. flight form is unchanged: guns hit air, air collisions hurt
  const sim = fresh(), st = sim.state, p = st.players[0];
  p.invuln = 0;
  st.groundEnemies.push(ground(p.x, p.z - 9));
  st.airEnemies.push(air(p.x, p.z - 6));
  const gk = st.stats.groundKills, ak = st.stats.airKills;
  for (let i = 0; i < 40; i++) sim.step([{ fire: true }]);
  check('flight guns destroy air machines', st.stats.airKills === ak + 1);
  check('flight guns do not hit ground units', st.stats.groundKills === gk);
}
{ // 4. determinism with form changes
  const run = () => {
    const sim = createSim({ mode: 'campaign', difficulty: 'normal', startRegion: 3, seed: 77 });
    for (let i = 0; i < 2400; i++) sim.step([{ mx: Math.sin(i * 0.03), mz: Math.cos(i * 0.017) * 0.5, fire: true, bomb: i % 40 < 5, morph: i % 300 < 3 }]);
    const s = sim.state, p = s.players[0];
    return [s.score, s.worldZ.toFixed(4), p.x.toFixed(4), p.z.toFixed(4), p.form, s.stats.airKills, s.stats.groundKills, s.airEnemies.length, s.enemyShots.length].join('|');
  };
  const a = run(), b = run();
  check('same inputs give the same run', a === b, a);
}
{ // 5. the demo AI uses the crawler form and still survives a region
  const sim = createSim({ mode: 'demo', difficulty: 'normal', startRegion: 2, seed: 2026, isDemo: true, ranked: false });
  const ai = createDemoAI();
  let changes = 0, deckFrames = 0, frames = 0;
  for (let i = 0; i < 60 * 150 && sim.state.status !== 'gameover'; i++) {
    const ev = sim.step([ai.compute(sim.state, 0)]);
    for (const e of ev) if (e.type === 'morph') changes++;
    if (sim.state.players[0].form === 'ground') deckFrames++;
    frames++;
  }
  check('demo AI changes form during a region', changes >= 2, `changes=${changes} deckTime=${(100 * deckFrames / frames).toFixed(0)}%`);
  check('demo AI is still alive after 150 s', sim.state.status !== 'gameover', `lives=${sim.state.players[0].lives}`);
}
{ // 6. the crawler can hold and reverse the scroll, on a limited meter
  const sim = fresh(), st = sim.state, p = st.players[0];
  const z0 = st.worldZ; for (let i = 0; i < 60; i++) sim.step([{ hold: true }]);
  check('HOLD in flight does not stop the scroll', st.worldZ - z0 > 8, `moved ${(st.worldZ - z0).toFixed(1)}`);
  sim.step([{ morph: true }]); for (let i = 0; i < 40; i++) sim.step([{}]);
  const z1 = st.worldZ, t1 = st.regionTime; for (let i = 0; i < 30; i++) sim.step([{ hold: true }]);
  const held = st.worldZ - z1;
  check('HOLD as a prowler stops the scroll', held < 1.2, `moved ${held.toFixed(2)} in 0.5 s`);
  const z2 = st.worldZ; for (let i = 0; i < 90; i++) sim.step([{ hold: true }]);
  check('holding longer backs the scroll up', st.worldZ < z2 - 3, `moved ${(st.worldZ - z2).toFixed(1)}`);
  check('region progress does not advance while held or backing up', st.regionTime - t1 < 0.3, `+${(st.regionTime - t1).toFixed(2)} s`);
  for (let i = 0; i < 600; i++) sim.step([{ hold: true }]);
  check('the hold meter runs out', st.brake === 0);
  const z3 = st.worldZ; for (let i = 0; i < 60; i++) sim.step([{ hold: true }]);
  check('with the meter empty the scroll rolls on', st.worldZ - z3 > 3, `moved ${(st.worldZ - z3).toFixed(1)}`);
  check('it never backs up more than 30 from the furthest point', st.maxWorldZ - Math.min(z3, st.worldZ) <= 30.5, `${(st.maxWorldZ - z3).toFixed(1)}`);
  for (let i = 0; i < 60 * 14; i++) sim.step([{ mz: -0.2 }]);
  check('the meter refills while rolling', st.brake > 5.9, `${st.brake.toFixed(1)} s`);
}
{ // 6b. pulling back no longer touches the scroll
  const sim = fresh(), st = sim.state;
  sim.step([{ morph: true }]); for (let i = 0; i < 40; i++) sim.step([{}]);
  const z = st.worldZ; for (let i = 0; i < 60; i++) sim.step([{ mz: 1 }]);
  check('retreating as a prowler does not stop the scroll', st.worldZ - z > 3, `moved ${(st.worldZ - z).toFixed(1)}`);
}
{ // 7. form gates: a beam catches a flyer and spares a prowler; live plating does the opposite
  const run = (kind, morph) => {
    const sim = fresh(), st = sim.state, p = st.players[0];
    st.gateTimer = 999;
    if (morph) { sim.step([{ morph: true }]); for (let i = 0; i < 30; i++) sim.step([{}]); }
    st.gates.push({ id: 1, kind, z: p.z - 6, half: kind === 'deck' ? 2 : 0.7, hit: {}, age: 0 });
    p.invuln = 0; p.shield = 2;
    let hit = false;
    for (let i = 0; i < 240; i++) { for (const e of sim.step([{}])) if (e.type === 'gate_hit') hit = true; st.airEnemies.length = 0; st.groundEnemies.length = 0; st.enemyShots.length = 0; }
    return hit;
  };
  check('a beam gate hits a flyer', run('beam', false) === true);
  check('a beam gate spares a prowler', run('beam', true) === false);
  check('live plating hits a prowler', run('deck', true) === true);
  check('live plating spares a flyer', run('deck', false) === false);
}
{ // 8. boss core: sky-side to guns, keel vent to the cannon, alternating
  const sim = createSim({ mode: 'demo', difficulty: 'normal', startRegion: 3, seed: 5, bossOnly: 1, isDemo: true, ranked: false });
  const st = sim.state;
  for (let i = 0; i < 60 * 12 && st.status !== 'boss'; i++) sim.step([{}]);
  const b = st.boss, core = b.parts.find((x) => x.isCore);
  for (const pt of b.parts) if (!pt.isCore) pt.alive = false;
  b.coreShielded = false;
  check('boss fight starts with the core sky-side', st.status === 'boss' && b.corePlane === 'air');
  let flips = 0;
  for (let i = 0; i < 60 * 20; i++) { st.players[0].invuln = 1; for (const e of sim.step([{}])) if (e.type === 'boss_core_plane') flips++; }
  check('the core changes side about every 9 s', flips === 2, `flips=${flips}`);
  // same hit, both sides
  b.corePlane = 'air'; let h0 = core.hp; st.playerBullets.push({ x: core.x, z: core.z, vx: 0, vz: 0, dmg: 1, level: 1 }); st.players[0].invuln = 1; sim.step([{}]);
  const gunAir = h0 - core.hp;
  b.corePlane = 'ground'; b.corePlaneT = 0; h0 = core.hp; st.playerBullets.push({ x: core.x, z: core.z, vx: 0, vz: 0, dmg: 1, level: 1 }); st.players[0].invuln = 1; sim.step([{}]);
  const gunGround = h0 - core.hp;
  check('guns hurt the core sky-side and barely on the keel side', gunAir > 0.9 && gunGround < 0.2, `air=${gunAir.toFixed(2)} keel=${gunGround.toFixed(2)}`);
}
{ // 9. salvage upgrades
  const sim = fresh(), st = sim.state;
  const offer = sim.upgradeOffer();
  check('three upgrades are offered', offer.length === 3 && offer.every((o) => o.cost > 0 && !o.affordable));
  st.salvageBank = 10;
  const ok = sim.buyUpgrade('holdPlus');
  check('buying spends cores and applies', ok && st.salvageBank === 7 && st.brakeMax === 9 && !sim.buyUpgrade('holdPlus'));
  const save = sim.exportSaveData();
  check('upgrades are saved with the run', save.upgrades.includes('holdPlus') && save.salvageBank === 7);
}
if (failed) { console.error('FAIL: transform check'); process.exit(1); }
console.log('PASS: both forms behave as designed');
