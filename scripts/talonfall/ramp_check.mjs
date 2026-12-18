// scripts/talonfall/ramp_check.mjs
// Measures Act 1-5 clear rates and damage ratios using the separate human-like autopilot (0.35s delay).
// Target NORMAL act clear rates: ~95 / 80 / 60 / 40 / 25% with monotonic progression across regions.
import { createSim } from '../../games/2026-12-10/talonfall/js/sim.js?v=1';
import { createHumanBot } from '../../games/2026-12-10/talonfall/js/ai.js?v=1';

const RUNS_PER_ACT = Number(process.argv[2] || 48);
const REGION_DUR = 48; // compressed test-length per region (keeps proportional wave/shot pressure while running 240 full act trials fast)

function runActTrial(act, seed) {
  const startRegion = (act - 1) * 3 + 1;
  const endRegion = act * 3;
  const sim = createSim({
    mode: 'campaign',
    difficulty: 'normal',
    startRegion,
    seed,
    regionDuration: REGION_DUR,
    isTest: true,
    ranked: false,
  });
  const bot = createHumanBot(seed ^ 0x9e3779b9);

  // Give mid-campaign acts realistic carried-over weapon upgrades
  const p = sim.state.players[0];
  p.gunLevel = [1, 2, 2, 3, 4][act - 1];
  p.bombLevel = [1, 2, 2, 3, 3][act - 1];
  p.shield = act <= 2 ? 2 : 1;

  let hitsTaken = 0;
  let cleared = false;
  let maxRegionReached = startRegion;
  const maxTicks = 60 * (REGION_DUR * 3 + 95);

  for (let t = 0; t < maxTicks; t++) {
    const inp = bot.compute(sim.state, 0);
    const events = sim.step([inp]);
    for (const ev of events) {
      if (ev.type === 'player_hit' || ev.type === 'shield_hit') {
        if (!ev.grace) hitsTaken++;
      }
      if (ev.type === 'act_clear' && ev.act === act) {
        cleared = true;
      }
      if (ev.type === 'victory' && act === 5) {
        cleared = true;
      }
    }
    if (sim.state.region > maxRegionReached) maxRegionReached = sim.state.region;
    if (cleared || sim.state.status === 'gameover') break;
  }

  return { cleared, hitsTaken, maxRegionReached, score: sim.state.score };
}

console.log(`=== TALONFALL 2026 RAMP CHECK (${RUNS_PER_ACT} runs/act, human-like 0.35s delay bot) ===`);
const summary = [];
for (let act = 1; act <= 5; act++) {
  let wins = 0;
  let totalHits = 0;
  for (let i = 0; i < RUNS_PER_ACT; i++) {
    const res = runActTrial(act, 10000 + act * 1000 + i * 37);
    if (res.cleared) wins++;
    totalHits += res.hitsTaken;
  }
  const winRate = (wins / RUNS_PER_ACT) * 100;
  const dmgRatio = totalHits / RUNS_PER_ACT;
  summary.push({ act, wins, runs: RUNS_PER_ACT, winRate: Number(winRate.toFixed(1)), dmgRatio: Number(dmgRatio.toFixed(2)) });
  console.log(`Act ${act}: clear=${winRate.toFixed(1)}% (${wins}/${RUNS_PER_ACT}) | avgHits=${dmgRatio.toFixed(2)}`);
}

// Check Region 1 first-30s zero-death guarantee
const r1Sim = createSim({ mode: 'campaign', difficulty: 'normal', startRegion: 1, seed: 4242, isTest: true, ranked: false });
let r1Dead30 = false;
for (let t = 0; t < 60 * 30; t++) {
  r1Sim.step([{ mx: 0, mz: 0, fire: false, bomb: false, special: false }]); // idle player!
  if (r1Sim.state.players[0].lives < 3 || r1Sim.state.status === 'gameover') r1Dead30 = true;
}
console.log(`Region 1 30s idle-player survival: ${r1Dead30 ? 'FAIL' : 'PASS'}`);

const targets = [95, 80, 60, 40, 25];
let monotonic = true;
for (let i = 1; i < summary.length; i++) {
  if (summary[i].winRate > summary[i - 1].winRate + 4) monotonic = false;
}
const inBand = summary.every((s, idx) => Math.abs(s.winRate - targets[idx]) <= 16);
console.log(JSON.stringify({ summary, monotonic, inBand, r1Safe30: !r1Dead30 }));
if (r1Dead30 || !monotonic || !inBand) process.exitCode = 1;
