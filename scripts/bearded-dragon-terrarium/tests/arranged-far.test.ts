import assert from 'node:assert/strict';
import test from 'node:test';
import {parsed, refused} from '../lib/Places';
import {lives} from './arranged-fixture';

// (One arrangement to a file: everything hangs from it from the first import on, and every file has a process of its own.)
test('with the hide pushed back on the left and the driftwood behind the ledge the dragon finds all it needs, and keeps its feet', async () => {
  const a = parsed('ledge:.10,hide:-.465:-.31,log:.44,water:.93:.36,greens:-.93:.19'); assert.equal(refused(a), null);
  const r = await lives(a, 6, 0, ['hide', 'greens', 'hunt', 'bask', 'water', 'night']);
  assert.deepEqual(r.faults, []); assert.equal(r.livable, null); assert.equal(r.slide, 0); assert.ok(r.hide < 0 && r.walked > 4);
});
