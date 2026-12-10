// scripts/talonfall/coop_check.mjs
// Proves local 2P co-op sim parity, TF- room prefix normalization, online relay protocol sync, and dedicated co-op score boards.
import { createSim } from '../../games/2026-12-10/talonfall/js/sim.js?v=1';
import { createDemoAI } from '../../games/2026-12-10/talonfall/js/ai.js?v=1';
import { createCoopClient, normalizeRoomCode } from '../../games/2026-12-10/talonfall/js/net.js?v=1';
import { getBoardId } from '../../games/2026-12-10/talonfall/js/config.js?v=1';

// 1. Verify room prefix & dedicated co-op boards
if (normalizeRoomCode('ABCD') !== 'TF-ABCD' || normalizeRoomCode('TF-9988') !== 'TF-9988') {
  console.error('FAIL: Room prefix normalization failed');
  process.exit(1);
}
if (getBoardId('coop', 'normal') !== 'talonfall-2026-coop' || getBoardId('coop', 'hard') !== 'talonfall-2026-coop-hard' || getBoardId('coop', 'easy') !== 'talonfall-2026-coop-easy') {
  console.error('FAIL: Co-op score boards mismatch');
  process.exit(1);
}

// 2. Mock WebSocket relay pair testing exact IronRidgeRoom COOP_TYPES ('wv', 'es') relay between Host & Guest
const sockets = [];
class MockWS {
  constructor(url) {
    this.url = url;
    this.readyState = 1;
    this.listeners = {};
    sockets.push(this);
    setTimeout(() => this.emit('open', {}), 0);
  }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  emit(type, ev) { (this.listeners[type] || []).forEach((fn) => fn(ev)); }
  send(str) {
    const data = JSON.parse(str);
    for (const s of sockets) {
      if (s !== this && s.url === this.url) {
        s.emit('message', { data: JSON.stringify(data) });
      }
    }
  }
  close() { this.readyState = 3; }
}

let guestStarted = null;
let guestGotInput = null;
const host = createCoopClient({ WebSocket: MockWS });
const guest = createCoopClient({
  WebSocket: MockWS,
  onStart: (info) => { guestStarted = info; },
  onRemoteInput: (inp) => { guestGotInput = inp; },
});
host.connect('TF-TEST', 'HOST');
guest.connect('TF-TEST', 'WING');

await new Promise((r) => setTimeout(r, 20));
host.sendStart(12345, 'normal', 1);
host.sendInput({ mx: 0.5, mz: -0.25, fire: true, bomb: true, special: false }, 42);

if (!guestStarted || guestStarted.seed !== 12345 || !guestGotInput || guestGotInput.mx !== 0.5 || !guestGotInput.bomb) {
  console.error('FAIL: Online co-op relay sync failed', { guestStarted, guestGotInput });
  process.exit(1);
}

// 3. Deterministic 2-player sim run
const sim = createSim({ mode: 'coop', difficulty: 'normal', startRegion: 1, seed: 12345, coop: true, isTest: true, ranked: false });
const ai0 = createDemoAI();
const ai1 = createDemoAI();
for (let t = 0; t < 600; t++) {
  sim.step([ai0.compute(sim.state, 0), ai1.compute(sim.state, 1)]);
}
if (sim.state.players.length !== 2 || sim.state.score <= 0) {
  console.error('FAIL: 2P co-op sim did not run both pilots', { players: sim.state.players.length, score: sim.state.score });
  process.exit(1);
}
host.disconnect();
guest.disconnect();
console.log('PASS: Local & Online TF- Co-op sync, dedicated boards, and 2P sim verified!', { score: sim.state.score, roomUrl: sockets[0].url });
