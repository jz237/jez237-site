import assert from 'node:assert/strict';
import test from 'node:test';
import {START, stage, type Name} from './stage-fixture';

test('chosen in quick succession, the last choice counts and the others never come in', async () => {
  const names: Name[] = ['bath', 'hand', 'mirror'];
  for (const a of names) for (const b of names) for (const pause of [.1, 1.8]) {
    if (a === b) continue;
    const c = names.find(n => n !== a && n !== b)!, w = stage(5, [-.62, .1, 2]), what = `${a}, ${b}, ${c} after ${pause} s`; let seen = false;
    w.pick(a); await w.run(pause); w.pick(b); w.pick(c); assert.ok(w.lit(c) && !w.lit(a) && !w.lit(b), what);
    assert.ok(await w.run(30, () => {seen ||= w.all[b].inside; return w.all[c].inside;}), what); assert.ok(!seen, what + ': the middle one has been passed over');
    await w.run(.4); w.pick(c); assert.ok(await w.run(30, () => !w.app.stage.owner), what); w.clean(what); w.sound(what);
  }
});

test('chosen again while it waits, it stays out; and the one that was to go can be kept', async () => {
  const w = stage(2, START.bath); w.pick('bath'); assert.ok(await w.run(90, () => w.reached.lie()));
  w.pick('hand'); assert.ok(w.lit('hand') && w.app.tools.active?.id === 'hand'); await w.run(.5); w.pick('hand'); assert.ok(!w.lit('hand')); assert.match(w.said.at(-1)!, /stay out/);
  assert.ok(await w.run(40, () => !w.bath.inside)); await w.run(3); assert.equal(w.app.stage.owner, null); w.clean('called off'); w.sound('called off');
  const v = stage(2, START.bath); v.pick('bath'); assert.ok(await v.run(20, () => v.bath.state === 'in')); v.pick('mirror'); v.pick('bath');
  assert.ok(!v.lit('mirror')); await v.run(12); assert.ok(!v.mirror.inside && v.lit('bath') && v.bath.state === 'in');
});
