// The plain case: a sleeping chime. Strike it until it wakes, then outlast what comes.
export function createChime(G, D, c, i) {
  return {
    kind: 'chime', busy: false, goal: () => c.pos,
    text() { const left = D.chimes.filter(q => q.state !== 'singing').length; return c.state === 'waking' ? 'Hold until the note settles' : left === 3 ? 'Strike the three chimes' : left === 2 ? 'Two chimes still sleep' : 'Wake the last chime'; },
    hit(amount) { if (c.state !== 'asleep') return; if (c.charge === 0) G.enemies.alarm?.(c.pos, 60); c.charge = Math.min(1, c.charge + amount / 260); c.t = 0; if (c.charge >= 1) D.wake(c, i); },
    update(dt) { if (c.state === 'asleep') { if (c.charge > 0 && c.t > 2) c.charge = Math.max(0, c.charge - dt * .05); G.props.setChime?.(i, { charge: c.charge, state: 'asleep' }); } else if (c.state === 'waking') D.outlast(c, i); }
  };
}
