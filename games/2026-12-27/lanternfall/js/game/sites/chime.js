// The plain case: a sleeping chime. Shoot it until it wakes, then outlast what comes.
import { task, STAY, plainLeft } from './say.js';
const AWAKE = task('Shoot it awake');
export function createChime(G, D, c, i) {
  return {
    kind: 'chime', busy: false, goal: () => c.pos,
    text() { return c.state === 'waking' ? 'Hold until the note settles' : plainLeft(D); }, shot: () => c.state === 'asleep' ? AWAKE : STAY,
    hit(amount) { if (c.state !== 'asleep') return 'nothing'; if (c.charge === 0) G.enemies.alarm?.(c.pos, 60); c.charge = Math.min(1, c.charge + amount / 260); c.t = 0; if (c.charge >= 1) D.wake(c, i); return 'worked'; },
    update(dt) { if (c.state === 'asleep') { if (c.charge > 0 && c.t > 2) c.charge = Math.max(0, c.charge - dt * .05); G.props.setChime?.(i, { charge: c.charge, state: 'asleep' }); } else if (c.state === 'waking') D.outlast(c, i); }
  };
}
