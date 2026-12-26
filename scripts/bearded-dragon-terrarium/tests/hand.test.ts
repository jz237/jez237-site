import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {visit} from './hand-fixture';
import {dish, sand} from './places';
import {HandShape, LEFT, RIGHT, atOnce, bothHands} from '../lib/HandShape';

test('the hands are of a person\'s size, closed, and low enough to climb', () => {
  const shapes = [new HandShape(RIGHT), new HandShape(LEFT)] as const;
  for (const s of shapes) {
    const length = -Math.min(...s.tips.map(t => t.at[2] - t.r)); assert.ok(length > 165 && length < 205, `wrist to finger tip ${length} mm`);
  }
  const g = atOnce(bothHands(...shapes, 4)), index = g.index!, sides = new Map<string, number>();
  for (let i = 0; i < index.count; i += 3) for (let k = 0; k < 3; k++) {
    const a = index.getX(i + k), b = index.getX(i + (k + 1) % 3), key = a < b ? `${a},${b}` : `${b},${a}`; sides.set(key, (sides.get(key) ?? 0) + 1);
  }
  assert.ok([...sides.values()].filter(n => n % 2).length <= 4, 'the solid has no holes');
});

test('trusting, it climbs onto the hands, is lifted, let down, and walks off; and they leave no trace', () => {
  const v = visit(14, .9, sand(.24, .30), 1), {surface, nav, hands} = v;
  const map = [surface.height, surface.top, surface.normal, surface.kind, nav.cost].map(a => a.slice());
  hands.come(); assert.ok(v.run(50, () => hands.state === 'up'), `lies on the hands: ${v.seen.phases}`);
  assert.ok(v.run(40, () => hands.state === 'down'), 'is let down again'); assert.ok(v.seen.lift > .10 && v.seen.lift < .14);
  assert.ok(v.seen.movedAloft < .004, `stays put in the air: ${v.seen.movedAloft}`); assert.ok(v.trust.level > .95, 'trusts a little more');
  assert.ok(v.run(25, () => !hands.manners.aboard && !hands.manners.engaged), 'walks off');
  hands.leave(); assert.ok(v.run(25, () => hands.state === 'away'), 'the hands go out'); assert.equal(v.stage.owner, null); assert.equal(surface.tailContacts.sunk, 0); assert.equal(v.raised.y, 0);
  surface.sand.relax(1e5, {x: 9, z: 9, r: 0}); surface.sand.relax(1e5, {x: 9, z: 9, r: 0});
  assert.deepEqual([surface.height, surface.top, surface.normal, surface.kind, nav.cost], map);
  assert.deepEqual(v.sound(), []);
});

test('nightfall while it is held: it is let down first, then goes to sleep somewhere else', () => {
  const v = visit(21, .9, dish(.22, -.1), 5), {hands, b} = v;
  hands.come(); assert.ok(v.run(60, () => v.raised.y > .1), `lifted: ${v.seen.phases}`);
  b.night = true; b.heat = 0; b.restInHide();
  assert.ok(v.run(30, () => !hands.manners.aboard && hands.state === 'down'), 'down and off the hands'); assert.ok(v.seen.movedAloft < .004, `stays put in the air: ${v.seen.movedAloft}`);
  assert.ok(v.run(20, () => b.after === 'sleep' || b.mode === 'sleep'), 'on its way to bed'); assert.deepEqual(v.sound(), []);
});
