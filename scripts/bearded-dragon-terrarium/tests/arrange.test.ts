import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {AT_FIRST, PIECES, RANGE, copyOf, extras, fits, onGrid, parsed, refused, roomFor, same, written, type Arrangement} from '../lib/Places';
import {LAYOUT, MOVED} from '../lib/Layout';

const seeded = (seed: number) => () => {seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296;};

test('nobody has moved anything: all stands where it stood', () => {
  assert.equal(MOVED, false); assert.deepEqual(LAYOUT, AT_FIRST); assert.equal(refused(AT_FIRST), null); assert.ok(fits(copyOf(AT_FIRST)));
  assert.ok(extras(AT_FIRST).plants.every(Boolean) && extras(AT_FIRST).stones.every(Boolean));
});

test('wherever a piece is put, everything finds a place by the rule', () => {
  const r = seeded(9), taken = new Set<string>(); let a: Arrangement = copyOf(AT_FIRST), slowest = 0;
  for (let i = 0; i < 1500; i++) {
    const piece = PIECES[i % 5], from = performance.now(), next = roomFor(a, piece, -1.2 + 2.4 * r(), -.6 + 1.2 * r()); slowest = Math.max(slowest, performance.now() - from);
    assert.ok(next, `${piece} has no place`); assert.equal(refused(next), null); assert.ok(fits(JSON.parse(JSON.stringify(next))));
    for (const p of PIECES) assert.deepEqual(next[p], onGrid(p, next[p].x, next[p].z), 'on the grid'); assert.deepEqual(parsed(written(next)), next, 'written and read again');
    taken.add(next.ledge.x < next.hide.x ? 'ledge left' : 'ledge right'); taken.add(next.water.x < 0 ? 'water left' : 'water right'); a = next;
  }
  assert.equal(taken.size, 4, 'both can change sides'); assert.ok(slowest < 400, `${slowest} ms`);
});

test('where it stands already, it stays, and nothing else moves', () => {
  for (const p of PIECES) assert.ok(same(roomFor(AT_FIRST, p, AT_FIRST[p].x, AT_FIRST[p].z)!, AT_FIRST), p);
  // One step with the arrow keys is the next place there is in that direction.
  const by = roomFor(AT_FIRST, 'ledge', 0, 0, {x: 1, z: 0})!; assert.ok(Math.abs(by.ledge.x - AT_FIRST.ledge.x - .02) < 1e-6 && by.ledge.z === AT_FIRST.ledge.z);
  assert.equal(roomFor({...AT_FIRST, ledge: {x: RANGE.ledge.x0, z: -.3}}, 'ledge', 0, 0, {x: -1, z: 0}), null, 'the end of the case');
});

test('what does not fit is not taken: damaged, foreign, out of reach or on top of each other', () => {
  for (const bad of [null, 7, {}, {ledge: {x: 0, z: 0}}, {...AT_FIRST, hide: {x: NaN, z: 0}}, {...AT_FIRST, hide: AT_FIRST.ledge}, {...AT_FIRST, ledge: {x: -.75, z: -.3}}, {...AT_FIRST, water: {x: 0, z: .3}}, {...AT_FIRST, ledge: {x: -.76, z: .3}}]) assert.ok(!fits(bad), JSON.stringify(bad));
  assert.ok(refused(parsed('ledge:zwei,hide:-9')));
});

test('the hands are worked out in a worker, which knows nothing of the arrangement and does not ask', () => {
  const seen = new Set<string>(), look = (file: string) => {
    if (seen.has(file)) return; seen.add(file);
    for (const [, from] of readFileSync(new URL(`../lib/${file}.ts`, import.meta.url), 'utf8').matchAll(/^import (?!type)[^;]*from '\.\/([^']+)'/gm)) look(from);
  };
  look('HandWork'); assert.ok(seen.size > 1); assert.ok(!seen.has('Layout'), [...seen].join());
});
