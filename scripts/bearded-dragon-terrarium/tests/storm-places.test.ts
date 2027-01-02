import test from 'node:test';
import assert from 'node:assert/strict';
import {stormy} from './storm-fixture';

/** From wherever it happens to be it gets under its roof, looks back from the door, and comes out again: no paw slides, nothing goes through stone. */
const PLACES: Record<string, [number, number, number]> = {
  'the warm ledge': [-.76, -.27, 2.9], 'the ramp': [-.45, -.15, -.25], 'the front glass': [0, .45, 0], 'the middle': [0, .10, 2], 'the greens dish': [-.80, .25, 3.1], 'the water bowl': [.80, .28, 0],
  'among the cacti': [.90, -.20, 1.2], 'behind the hide': [.30, -.30, 2], 'the door of the hide': [.60, .30, -1.57],
};
let seed = 3;
for (const [name, at] of Object.entries(PLACES)) test(`a storm finds it at ${name}`, {timeout: 120000}, async t => {
  const s = stormy(seed++, at); s.b.holdFor = 5; await s.run(1); await s.begin();
  assert.ok(await s.through(), 'it ends'); s.sound(name);
  const sees = s.first(e => e.status === 'Watching the sky'), fork = s.first(e => e.phase === 'near'), runs = s.first(e => e.status === 'Running for its hide'), inside = s.first(e => e.stage === 'hide'), out = s.first(e => e.stage === 'look');
  t.diagnostic(JSON.stringify({sees, runs, inside, out, end: s.log.at(-1)!.t}));
  assert.ok(sees < 5, `looks up at the first light (${sees})`); assert.ok(runs - fork < 4, `runs when a fork strikes (${runs - fork})`); assert.ok(inside - runs < 30, `is inside soon (${inside - runs})`);
  assert.ok(s.first(e => e.door === 'there') < inside, 'looks back from the door'); assert.ok(out - inside > 8 && out < 75, `comes out when it is over (${out})`); assert.ok(s.log.at(-1)!.t < 95);
  assert.ok(s.log.some(e => e.status === 'Flinching at the thunder'));
});
