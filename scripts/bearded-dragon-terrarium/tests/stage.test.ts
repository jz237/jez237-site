import assert from 'node:assert/strict';
import test from 'node:test';
import {START, stage, type Name} from './stage-fixture';

/** Asked for `second` in the middle of what it does with the first, whichever that is. */
async function change(phase: string, first: Name, second: Name, seed: number) {
  const what = `${phase} -> ${second} (${seed})`, w = stage(seed, START[first] as never), {all, app} = w;
  w.pick(first); assert.ok(w.lit(first)); assert.ok(await w.run(110, () => {if (w.b.rival) w.b.rival.answer = 'threat'; return w.reached[phase]();}), what + ' is reached');
  const from = app.time; w.pick(second); assert.ok(w.lit(second) && !w.lit(first), what + ': the menu shows what is chosen');
  assert.ok(first === 'mirror' || app.stage.owner === all[first] && /go(es)? out first, then/.test(w.said.at(-1)!), what + ': ' + w.said.at(-1));
  assert.ok(await w.run(40, () => !all[first].inside), what + ': the first goes'); assert.ok(app.time - from < 20, `${what}: gone after ${app.time - from} s`);
  assert.ok(await w.run(25, () => second === 'bath' ? w.bath.state === 'in' : second === 'hand' ? w.hand.state === 'down' : all.mirror.inside && !w.mirror.way), what + ': the second comes ' + w.said.at(-1));
  assert.ok(w.clear(second), what + ': not on the dragon'); await w.run(1);
  w.pick(second); assert.ok(!w.lit(second)); assert.ok(await w.run(40, () => !all[second].inside), what + ': and goes'); w.clean(what); w.sound(what);
}
test('from the bath to the hands or the mirror: the dish goes first', async () => {
  for (const [phase, second] of [['taste', 'hand'], ['taste', 'mirror'], ['lie', 'hand'], ['lie', 'mirror']] as const) await change(phase, 'bath', second, 2);
});
test('from the hands to the bath or the mirror: the dragon steps off, then the hands go', async () => {
  for (const [phase, second] of [['climb', 'bath'], ['climb', 'mirror'], ['held', 'bath'], ['held', 'mirror']] as const) await change(phase, 'hand', second, 4);
});
test('from the mirror to the bath or the hands: the mirror goes at once', async () => {
  for (const second of ['bath', 'hand'] as const) await change('bob', 'mirror', second, 3);
});
