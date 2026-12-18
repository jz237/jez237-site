// scripts/talonfall/playthrough_check.mjs
// Proves the smart Demo AI completes the entire 5-Act 15-Region campaign from start to finish.
import { createSim } from '../../games/2026-12-10/talonfall/js/sim.js?v=1';
import { createDemoAI } from '../../games/2026-12-10/talonfall/js/ai.js?v=1';

const sim = createSim({
  mode: 'demo',
  difficulty: 'normal',
  startRegion: 1,
  seed: 20261210,
  regionDuration: 32,
  isTest: true,
  ranked: false,
});
const ai = createDemoAI();

let regionsSeen = new Set([1]);
let bossesKilled = [];
const maxTicks = 60 * (32 * 15 + 360);

for (let t = 0; t < maxTicks; t++) {
  const inp = ai.compute(sim.state, 0);
  const events = sim.step([inp]);
  regionsSeen.add(sim.state.region);
  for (const ev of events) {
    if (ev.type === 'boss_defeated') bossesKilled.push(ev.id);
  }
  if (sim.state.status === 'victory' || sim.state.status === 'gameover') break;
}

console.log('=== SMART DEMO AI FULL CAMPAIGN PLAYTHROUGH CHECK ===');
console.log({
  status: sim.state.status,
  score: sim.state.score,
  regionsVisited: regionsSeen.size,
  bossesKilled,
  livesLeft: sim.state.players[0].lives,
  airKills: sim.state.stats.airKills,
  groundKills: sim.state.stats.groundKills,
  cachesFound: sim.state.stats.cachesFound,
});

if (sim.state.status !== 'victory' || regionsSeen.size < 15 || bossesKilled.length < 5) {
  console.error('FAIL: Demo AI did not finish the full 15-region 5-boss campaign');
  process.exit(1);
}
console.log('PASS: Demo AI completed all 15 regions and all 5 bosses!');
