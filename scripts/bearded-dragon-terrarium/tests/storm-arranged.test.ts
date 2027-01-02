import test from 'node:test';
import assert from 'node:assert/strict';
import {parsed} from '../lib/Places';
import {arranged} from './arranged-fixture';

test('with the furniture the other way round it finds its hide and comes out of it all the same', {timeout: 200000}, async () => {
  const {hard, obstacles} = await arranged(parsed('ledge:.34,hide:-.605,log:-.38,water:-.97,greens:.97:.25')), {stormy} = await import('./storm-fixture'), {LEDGE, HIDE} = await import('../lib/Layout');
  assert.ok(HIDE.x < 0 && LEDGE.x > 0);
  let seed = 21;
  for (const at of [[LEDGE.x, LEDGE.z + .03, 2.9], [0, .42, 0], [-.85, .30, 2], [.85, .35, 1]] as [number, number, number][]) {
    const s = stormy(seed++, at, .5, false, {hard, obstacles}); s.b.holdFor = 5; await s.run(1); await s.begin();
    assert.ok(await s.through(), `${at}: it ends`); s.sound(`${at}`);
    const inside = s.first(e => e.stage === 'hide'), out = s.first(e => e.stage === 'look'); assert.ok(inside < 42, `${at} ${inside} ${JSON.stringify(s.log.slice(-5))}`); assert.ok(out < 80, `${at} ${out}`);
  }
});
