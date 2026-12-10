// scripts/talonfall/save_check.mjs
// Proves save, reload and continue produce identical world state, checkpoint restart rolls back score,
// and an older save version is dropped cleanly with a short message without crashing.
import { createSim } from '../../games/2026-12-10/talonfall/js/sim.js?v=1';
import { createDemoAI } from '../../games/2026-12-10/talonfall/js/ai.js?v=1';
import { createSaveManager } from '../../games/2026-12-10/talonfall/js/save.js?v=1';
import { SAVE_KEY } from '../../games/2026-12-10/talonfall/js/config.js?v=1';

function makeMockStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

const storage = makeMockStorage();
const saveMgr = createSaveManager(storage);

// 1. Test incompatible older save version drops cleanly without crash
storage.setItem(SAVE_KEY, JSON.stringify({ version: 0, run: { broken: true } }));
const cleaned = saveMgr.readMeta();
const notice = saveMgr.consumeNotice();
if (cleaned.run !== null || !notice.includes('older version')) {
  console.error('FAIL: Old save version was not dropped cleanly', { cleaned, notice });
  process.exit(1);
}
console.log('PASS: Incompatible older save dropped cleanly:', notice);

// 2. Drive sim past mid-region checkpoint, save, reload into a brand-new sim, verify exact restored state
const simA = createSim({ mode: 'campaign', difficulty: 'normal', startRegion: 1, seed: 4444, regionDuration: 30, isTest: true, ranked: false });
const aiA = createDemoAI();
let sawMidCp = false;
for (let t = 0; t < 60 * 24; t++) {
  const evs = simA.step([aiA.compute(simA.state)]);
  if (evs.some((e) => e.type === 'checkpoint' && e.cp === 1)) {
    sawMidCp = true;
    break;
  }
}
if (!sawMidCp) { console.error('FAIL: Did not reach mid-region checkpoint'); process.exit(1); }

const exported = simA.exportSaveData();
saveMgr.saveCheckpointRun(exported);

// Simulate tab close & reload
const saveMgr2 = createSaveManager(storage);
const loadedMeta = saveMgr2.readMeta();
if (!loadedMeta.run) { console.error('FAIL: Reloaded save missing'); process.exit(1); }

const simB = createSim({
  mode: loadedMeta.run.mode,
  difficulty: loadedMeta.run.difficulty,
  startRegion: loadedMeta.run.snapshot.region,
  seed: loadedMeta.run.seed,
  regionDuration: 30,
  isTest: true,
  ranked: false,
});
simB.restoreFromSave(loadedMeta.run);

const match =
  simB.state.region === exported.snapshot.region &&
  simB.state.checkpoint === exported.snapshot.checkpoint &&
  simB.state.score === exported.snapshot.score &&
  simB.state.worldZ === exported.snapshot.worldZ &&
  simB.state.players[0].gunLevel === exported.snapshot.players[0].gunLevel &&
  simB.state.players[0].bombLevel === exported.snapshot.players[0].bombLevel &&
  simB.state.restarts === exported.restarts;

if (!match) {
  console.error('FAIL: Restored save state mismatch', { expected: exported.snapshot, got: simB.state });
  process.exit(1);
}
console.log('PASS: Save -> Reload -> Continue restored exact state:', {
  region: simB.state.region, cp: simB.state.checkpoint, score: simB.state.score, worldZ: Math.round(simB.state.worldZ),
});

// 3. Checkpoint restart must roll score back to exact checkpoint value and increment restarts
const scoreAtCp = simB.state.score;
for (let t = 0; t < 300; t++) simB.step([aiA.compute(simB.state)]);
const scoreAfterPlay = simB.state.score;
simB.restartFromCheckpoint();
if (simB.state.score !== scoreAtCp || simB.state.restarts !== 1) {
  console.error('FAIL: Checkpoint restart did not roll back score or increment restarts', { scoreAtCp, scoreAfterPlay, afterRestart: simB.state.score, restarts: simB.state.restarts });
  process.exit(1);
}
console.log('PASS: Checkpoint restart rolled score back cleanly:', { scoreAtCp, scoreAfterPlay, afterRestart: simB.state.score, restarts: simB.state.restarts });
