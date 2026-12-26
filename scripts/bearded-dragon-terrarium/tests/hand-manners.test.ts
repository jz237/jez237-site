import test from 'node:test';
import assert from 'node:assert/strict';
import {visit} from './hand-fixture';
import {log, sand} from './places';

test('wary, it keeps away from the hands and does not let them out of its sight', () => {
  const v = visit(18, .1, sand(.0, .34), 2), {hands} = v; hands.come();
  assert.match(v.said[0], /does not know you well enough/);
  assert.ok(v.run(20, () => hands.manners.phase === 'keep')); v.run(12);
  const far = Math.hypot(v.I.x - hands.place.x, v.I.z - hands.place.z + .06); assert.ok(far > .38, `stands ${far} m off`);
  assert.ok(!v.seen.phases.includes('reach')); assert.equal(v.seen.lift, 0); assert.deepEqual(v.sound(), []);
});

test('curious, it tastes the finger tips and goes; at ease, it lays its chin on them', () => {
  for (const [level, chin, seed] of [[.4, false, 5], [.7, true, 8]] as const) {
    const v = visit(seed, level, sand(.05, .45), 4), {hands} = v, m = hands.manners; hands.come();
    assert.ok(v.run(45, () => m.phase === 'gaze'), `tastes: ${v.seen.phases}`); assert.ok(v.run(30, () => m.phase === 'back' || m.phase === null));
    assert.equal(v.seen.phases.includes('chin'), chin); assert.ok(!v.seen.phases.includes('mount')); assert.equal(v.seen.lift, 0); assert.deepEqual(v.sound(), []);
  }
});

test('hands pulled away under it frighten it, and it does not stay in the air', () => {
  const v = visit(20, .9, log(.18, .26), 3), {hands, b} = v; hands.come(); assert.ok(v.run(60, () => v.raised.y > .1), `lifted: ${v.seen.phases}`);
  const p = {x: hands.place.x + .2, z: .3}; hands.moveTo(p); assert.equal(hands.state, 'up', 'asked first'); assert.ok(v.trust.level >= .9);
  hands.moveTo(p); assert.ok(v.trust.level < .9); assert.equal(b.mode, 'startle');
  assert.ok(v.run(3, () => v.raised.y === 0), 'down at once'); assert.ok(v.run(30, () => hands.state === 'away'), 'gone'); assert.ok(b.mode !== 'held' && b.mode !== 'hand');
});

test('asked to go while it is climbing on, the hands wait until it has stepped off', () => {
  const v = visit(3, .9, sand(-.35, .22), 0), {hands} = v; hands.come(); assert.ok(v.run(50, () => hands.manners.phase === 'mount' && hands.manners.aboard), `climbs: ${v.seen.phases}`);
  v.run(2); hands.leave(); let under = false;
  assert.ok(v.run(60, () => {under ||= !hands.here && hands.state !== 'away' && hands.manners.aboard; return hands.state === 'away';}), 'gone'); assert.ok(!under); assert.deepEqual(v.sound(), []);
});
