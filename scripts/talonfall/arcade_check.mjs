// Complete each route with an ordinary input stream, including the boss and escape.
import assert from 'node:assert/strict';
import { createRun, WINGS, LIMIT } from '../../games/2026-12-10/talonfall/js/arcade.js';

for (const [index, wing] of WINGS.entries()) {
  for (const branch of [-1, 1]) {
    const run = createRun(index, 'normal'), { a } = run;
    const phases = new Set(), views = new Set(), hazards = new Set();
    let overtaken = false;
    for (let i = 0; i < 12000 && a.phase !== 'won' && a.phase !== 'lost'; i++) {
      const aim = a.phase === 'boss' ? a.targets.find(e => e.hp > 0) : a.hoops.find(e => !e.checked);
      const steer = x => Math.max(-1, Math.min(1, x * .33));
      const mx = a.s > 720 && a.s < 761 ? branch : aim ? steer(aim.x - a.x) : 0;
      const mz = aim ? steer(a.y - aim.y) : 0;
      run.step(1 / 60, { mx, mz, fire: true, special: a.hp < 3 && a.shots.some(b => b.foe), roll: i % 133 === 0 });
      a.fx.length = 0;
      phases.add(a.phase);
      views.add(a.wanted);
      for (const h of a.hazards) hazards.add(h.type);
      if (a.enemies.some(e => e.rear && e.s > a.s)) overtaken = true;
      assert.ok(Math.abs(a.x) <= 11.2 && Math.abs(a.y) <= 5.1);
    }
    console.log(wing.name, a.branch, a.phase, Math.floor(a.s), a.rings, 'rings', a.hp, 'shield');
    assert.equal(a.branch, branch);
    assert.deepEqual([...phases], ['run', 'boss', 'escape', 'won']);
    assert.deepEqual([...views], ['chase', 'cockpit', 'side']);
    assert.deepEqual([...hazards], ['spire', branch < 0 ? 'bolt' : 'fire', 'gate', 'debris']);
    assert.ok(a.s >= LIMIT && a.hp && a.score > 0 && a.rings >= 14 && overtaken);
    assert.ok(a.targets.every(e => e.hp === 0));
  }
}

const run = createRun(0, 'normal'), { a } = run;
run.recover(1800, -1);
assert.equal(a.eye, 1);
assert.equal(a.score, 0);
for (let i = 0; i < 60; i++) run.step(1 / 60, { mx: 1, mz: 0, boost: true, roll: true });
assert.ok(a.s > 1850 && a.fuel < .8 && a.rollCd && !a.rolling && a.branch === -1);
for (let i = 0; i < 12000 && a.phase !== 'lost'; i++) run.step(1 / 60, { mx: 0, mz: 0 });
assert.equal(a.phase, 'lost');
assert.equal(a.hp, 0);
console.log('Recovery, boost, roll and defeat passed');
