// scripts/talonfall/transform_check.mjs
// Proves the two forms behave as designed: crawler fire damages ground units and not air machines, air machines
// pass over a crawler, bombs are refused on the deck, a run with form changes is deterministic, and the demo AI
// actually uses the crawler form.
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
  check('changes to crawler form', p.form === 1 && p.morph === 1);
  for (let i = 0; i < 20; i++) sim.step([{}]);          // wait out the change cooldown
  sim.step([{ morph: true }]); for (let i = 0; i < 45; i++) sim.step([{}]);
  check('changes back to flight form', p.form === 0 && p.morph === 0);
  for (let i = 0; i < 90; i++) sim.step([{ morph: true }]);
  check('holding the button changes form once', p.form === 1);
}
{ // 2. crawler fire hits ground, not air; air machines pass overhead
  const sim = fresh(), st = sim.state, p = st.players[0];
  sim.step([{ morph: true }]); for (let i = 0; i < 25; i++) sim.step([{}]);
  p.invuln = 0;
  const target = ground(p.x, p.z - 9); st.groundEnemies.push(target);
  const e = air(p.x, p.z - 5); st.airEnemies.push(e);
  const over = air(p.x, p.z); over.id = 900999; st.airEnemies.push(over);
  const lives = p.lives, shield = p.shield, gk = st.stats.groundKills, ak = st.stats.airKills;
  let bombs = 0;
  for (let i = 0; i < 70; i++) { sim.step([{ fire: true, bomb: true }]); bombs += st.playerBombs.length; e.z = p.z - 5; e.x = p.x; over.x = p.x; over.z = p.z; }
  check('crawler fire destroys a ground unit', !!target._dead && st.stats.groundKills > gk);   // the level may send more units into the line of fire
  check('crawler fire does not hit air machines', st.stats.airKills === ak && !e._dead);
  check('an air machine on top of a crawler does no damage', p.lives === lives && p.shield === shield);
  check('no bombs on the deck', bombs === 0);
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
    if (sim.state.players[0].form) deckFrames++;
    frames++;
  }
  check('demo AI changes form during a region', changes >= 2, `changes=${changes} deckTime=${(100 * deckFrames / frames).toFixed(0)}%`);
  check('demo AI is still alive after 150 s', sim.state.status !== 'gameover', `lives=${sim.state.players[0].lives}`);
}
if (failed) { console.error('FAIL: transform check'); process.exit(1); }
console.log('PASS: both forms behave as designed');
