import assert from 'node:assert/strict';
import test from 'node:test';
import {parsed, refused, roomFor, AT_FIRST} from '../lib/Places';
import {lives} from './arranged-fixture';

// (One arrangement to a file: everything hangs from it from the first import on, and every file has a process of its own.)
test('with everything on the other side the dragon finds all it needs, and keeps its feet', async () => {
  const a = parsed('ledge:.34,hide:-.605,log:-.38,water:-.97,greens:.97:.25'); assert.equal(refused(a), null);
  assert.ok(roomFor(AT_FIRST, 'ledge', .5, -.3)!.hide.x < 0, 'the hide makes way to the other side');
  const r = await lives(a, 5, 0, ['hide', 'greens', 'hunt', 'bask', 'water', 'night']);
  assert.deepEqual(r.faults, []); assert.equal(r.livable, null); assert.equal(r.slide, 0); assert.ok(r.hide < 0 && r.walked > 4);
  // And what is told of an absence names the places where they are now.
  const {tell} = await import('../lib/Meanwhile'), dug = (x: number, z: number) => tell({had: 0, left: 0, dug: {x, z, heading: 0}, caught: 0, hungry: 0, asleep: false, walks: [], end: 'hollow'} as any);
  assert.match(dug(-.5, .24), /front of the hide/); assert.match(dug(.3, .24), /near the warm ledge/); assert.match(dug(-.1, .4), /front glass/); assert.match(dug(-.1, .1), /open sand/);
});
