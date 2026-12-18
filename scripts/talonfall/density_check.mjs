// scripts/talonfall/density_check.mjs
// Verifies >= 80% on-screen target density across all 15 regions and exact replay determinism.
import { createSim } from '../../games/2026-12-10/talonfall/js/sim.js?v=1';
import { createDemoAI } from '../../games/2026-12-10/talonfall/js/ai.js?v=1';

let allPass = true;
console.log('=== ON-SCREEN TARGET DENSITY CHECK (Target >= 80%) ===');
for (let r = 1; r <= 15; r++) {
  const sim = createSim({ mode: 'campaign', difficulty: 'normal', startRegion: r, seed: 700 + r, regionDuration: 55, isTest: true, ranked: false });
  const ai = createDemoAI();
  for (let t = 0; t < 60 * 50; t++) {
    const inp = ai.compute(sim.state, 0);
    sim.step([inp]);
    if (sim.state.region !== r || sim.state.status !== 'playing') break;
  }
  const pct = sim.state.densityTicks > 0 ? (sim.state.densityOccupiedTicks / sim.state.densityTicks) * 100 : 0;
  console.log(`Region ${String(r).padStart(2)}: ${pct.toFixed(1)}% occupied (${sim.state.densityOccupiedTicks}/${sim.state.densityTicks} ticks)`);
  if (pct < 80) allPass = false;
}

// Determinism check: 2 sims with same seed + inputs must match bit-for-bit
const a = createSim({ mode: 'campaign', difficulty: 'normal', startRegion: 1, seed: 99123, isTest: true, ranked: false });
const b = createSim({ mode: 'campaign', difficulty: 'normal', startRegion: 1, seed: 99123, isTest: true, ranked: false });
const aiA = createDemoAI();
const aiB = createDemoAI();
for (let t = 0; t < 1800; t++) {
  a.step([aiA.compute(a.state, 0)]);
  b.step([aiB.compute(b.state, 0)]);
}
const exact =
  a.state.score === b.state.score &&
  a.state.worldZ === b.state.worldZ &&
  a.state.players[0].x === b.state.players[0].x &&
  a.state.players[0].z === b.state.players[0].z &&
  a.state.airEnemies.length === b.state.airEnemies.length;
console.log(`Determinism exact replay check: ${exact ? 'PASS' : 'FAIL'} (score=${a.state.score})`);
if (!exact || !allPass) process.exit(1);
