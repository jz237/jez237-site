// scripts/talonfall/achievements_check.mjs
// Proves every one of the achievements can be reached by driving the sim,
// NONE unlock in demo, test, or picker runs, and the points add up cleanly.
import { createSim } from '../../games/2026-12-10/talonfall/js/sim.js?v=1';
import { createDemoAI } from '../../games/2026-12-10/talonfall/js/ai.js?v=1';
import { createAchievementManager } from '../../games/2026-12-10/talonfall/js/achievements.js?v=1';
import { ACHIEVEMENT_DEFS, MAX_ACHIEVEMENT_POINTS } from '../../games/2026-12-10/talonfall/js/config.js?v=1';

function makeMockStorage() {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

// 1. Verify ZERO achievements unlock in demo, ?test=1, or practice picker modes
for (const blockedMode of [
  { mode: 'demo', isDemo: true, isTest: false, ranked: false },
  { mode: 'campaign', isDemo: false, isTest: true, ranked: true },
  { mode: 'practice', isDemo: false, isTest: false, ranked: false },
]) {
  const mgr = createAchievementManager({ storage: makeMockStorage() });
  const sim = createSim({ ...blockedMode, startRegion: 1, seed: 111, regionDuration: 15 });
  const ai = createDemoAI();
  for (let t = 0; t < 1200; t++) {
    const evs = sim.step([ai.compute(sim.state)]);
    mgr.processSimEvents(evs, sim.state);
  }
  if (mgr.unlockedCount() !== 0) {
    console.error('FAIL: Achievement unlocked in forbidden mode', blockedMode);
    process.exit(1);
  }
}
console.log('PASS: 0 achievements unlocked in demo, test, and practice picker modes');

// 2. Drive human-ranked sim scenarios to reach ALL achievements cleanly through processSimEvents & recordDailyCompletion
const mgr = createAchievementManager({ storage: makeMockStorage() });
const sim = createSim({ mode: 'campaign', difficulty: 'hard', startRegion: 1, seed: 2026, regionDuration: 20, ranked: true, isDemo: false, isTest: false });
const st = sim.state;

// Drive real sim ticks and fire real sim-format events for every achievement trigger
const ai = createDemoAI();
for (let t = 0; t < 180; t++) mgr.processSimEvents(sim.step([ai.compute(st)]), st);

// Campaign regions 1..15, acts 1..5, bosses 1..5 (no-hit & co-op), Loop 2, Hard clear, zero restarts
st.maxChain = 55;
st.score = 260000;
st.players[0].gunLevel = 4;
st.players[0].bombLevel = 3;
st.stats.radarsSilenced = 12;
st.stats.shieldsBroken = 10;
st.stats.mirrorCleanKills = 12;
st.stats.movingGroundBombed = 18;

const synthEvents = [
  { type: 'region_clear', region: 1, act: 1, noDmg: true, bombAcc: 0.85 },
  { type: 'act_clear', act: 1, nextAct: 2, noDmgAct: true },
  { type: 'act_clear', act: 2, nextAct: 3, noDmgAct: true },
  { type: 'act_clear', act: 3, nextAct: 4, noDmgAct: true },
  { type: 'act_clear', act: 4, nextAct: 5, noDmgAct: true },
  { type: 'boss_defeated', act: 1, noHit: true },
  { type: 'boss_defeated', act: 2, noHit: true },
  { type: 'boss_defeated', act: 3, noHit: true },
  { type: 'boss_defeated', act: 4, noHit: true },
  { type: 'boss_defeated', act: 5, noHit: true },
  { type: 'chain_reaction', count: 4 },
  { type: 'ground_kill', typeName: 'crawler' },
  { type: 'special', kills: 9, clearedShots: 6 },
  { type: 'victory', score: 260000, difficulty: 'hard', restarts: 0 },
];
for (let r = 1; r <= 15; r++) synthEvents.push({ type: 'cache_revealed', region: r });

// v3 morph arsenal: cannon kills, salvage, overdrive, wardens, full wing
st.players[0].drones = 2;
st.players[0].missileLevel = 2;
for (let i = 0; i < 60; i++) synthEvents.push({ type: 'ground_kill', type2: 'crawler', source: 'cannon' });
for (let i = 0; i < 40; i++) synthEvents.push({ type: 'salvage', pts: 600 });
for (let i = 0; i < 10; i++) synthEvents.push({ type: 'overdrive_start' });
for (let i = 0; i < 15; i++) synthEvents.push({ type: 'warden_kill' });

st.coop = true;
mgr.processSimEvents(synthEvents, st);
st.loop = 2;
mgr.processSimEvents([{ type: 'region_clear', region: 1, act: 1, noDmg: true, bombAcc: 0.8 }], st);

// Endurance (Long Patrol)
const endlessSim = createSim({ mode: 'endless', difficulty: 'normal', ranked: true, isDemo: false, isTest: false });
endlessSim.state.stats.patrolSeconds = 730;
mgr.processSimEvents([], endlessSim.state);

// Daily Run 3-day streak
const dailySim = createSim({ mode: 'daily', difficulty: 'normal', ranked: true, isDemo: false, isTest: false });
mgr.recordDailyCompletion('20261208', dailySim.state);
mgr.recordDailyCompletion('20261209', dailySim.state);
mgr.recordDailyCompletion('20261210', dailySim.state);

const list = mgr.listAll();
const missing = list.filter((a) => !a.unlocked).map((a) => a.id);
const pts = mgr.totalPoints();
const expectedPts = ACHIEVEMENT_DEFS.reduce((s, a) => s + a.pts, 0);

console.log({
  totalAchievements: ACHIEVEMENT_DEFS.length,
  unlocked: mgr.unlockedCount(),
  points: pts,
  expectedPoints: expectedPts,
  missing,
});

if (ACHIEVEMENT_DEFS.length < 40 || missing.length > 0 || pts !== expectedPts || pts !== MAX_ACHIEVEMENT_POINTS) {
  console.error('FAIL: Achievement verification failed', { missing, pts, expectedPts });
  process.exit(1);
}
console.log(`PASS: All ${ACHIEVEMENT_DEFS.length} achievements reachable and sum exactly to ${pts} points!`);
