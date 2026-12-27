import test from 'node:test';
import assert from 'node:assert/strict';
import {stage} from './stage-fixture';
import {hide, ledge, sand} from './places';
import {Dish} from '../lib/Dish';
import {groundHeight} from '../lib/Ground';
import {GREENS} from '../lib/Layout';

/** Until it has come up to the glass, and until it answers its image there. */
const met = (s: any) => s.b.rival?.met, answers = (s: any) => s.b.rival?.phase === 'bob' || s.rig.digging?.kind === 'wave';

test('a mirror just stood in the case is looked at, wherever the dragon is and whichever way the glass faces', {timeout: 100000}, async () => {
  const from: [string, any, number][] = [['on the ledge, turned away', ledge(.02, .12), 2.4], ['on the ledge', ledge(.02, .12), -1.2], ['far off on the sand', sand(-.45, .3), 3], ['by the hide', sand(.42, .30), .2]];
  for (const [k, [name, at, heading]] of from.entries()) for (const wish of [null, {x: .30, z: .40}, {x: -.35, z: .10}]) {
    const s = stage(40 + k, [at[0], at[1], heading], .12);
    s.pick('mirror'); if (wish) {await s.run(1.5); s.mirror.bring({...wish, y: 0});}
    let seen = 0, t = 0;
    assert.ok(await s.run(45, () => {t += 1 / 60; if (!seen && s.b.rival && s.b.rival.phase !== 'off') seen = t; return met(s);}), `${name}, ${JSON.stringify(wish)}: it comes (${s.b.status})`);
    assert.ok(seen < 9, `${name}: it takes note of it at once (${seen})`); assert.ok(await s.run(20, () => answers(s)), `${name}: and answers its image (${s.b.status})`);
    assert.ok(s.said.some(t => /has seen the mirror/.test(t)) || t < 5, s.said.join(' | ')); s.sound(name);
  }
});

test('greens, near or already between its jaws, only put it off a little; then it goes back to them', {timeout: 60000}, async () => {
  for (const seed of [3, 8]) {
    const s = stage(seed, [GREENS.x + .42, GREENS.z + .02, 3.0], .12);
    s.b.dish = new Dish({heightAt: groundHeight}, GREENS.x, GREENS.z); s.b.serveGreens();
    assert.ok(await s.run(40, () => s.b.mode === 'graze' && s.b.grazeBites > 0), 'it eats'); s.pick('mirror');
    assert.ok(await s.run(30, () => met(s)), `it looks up and comes (${s.b.status})`); s.b.needs.greens = .95;
    assert.ok(await s.run(150, () => s.b.mode === 'graze'), `then it eats on (${s.b.status})`); s.sound('greens');
  }
});

test('in its hide it does not stay for long, and the page says why nothing happens', {timeout: 60000}, async () => {
  const s = stage(12, [...hide(.01, .06), -1.57] as any, .12); s.pick('mirror');
  assert.ok(await s.run(70, () => met(s)), `it comes out to look (${s.b.status})`); assert.ok(s.said.some(t => /in its hide/.test(t)), s.said.join(' | ')); s.sound('hide');
});

test('stood somewhere else after it has tired of it, it is worth another look', {timeout: 90000}, async () => {
  const s = stage(21, [.05, .29, -.3], .5); s.pick('mirror');
  let bouts = 0; assert.ok(await s.run(180, () => {bouts = Math.max(bouts, s.b.rival?.bouts ?? 0); return s.b.rival?.phase === 'off' && bouts > 0;}));
  assert.ok(bouts >= 2, `${bouts}`); assert.ok(s.said.some(t => /had enough/.test(t)), s.said.join(' | '));
  await s.run(3); s.mirror.bring({x: -.30, y: 0, z: .35});
  assert.ok(await s.run(45, () => met(s) && answers(s)), `once more (${s.b.status})`); s.sound('again');
});

test('at night nothing is promised that does not come, nor said that is not true', {timeout: 60000}, async () => {
  for (const asleep of [true, false]) {
    const s = stage(30, [.05, .29, -.3], .12); s.b.night = true; s.b.heat = 0; s.b.bodyTemp = .28; if (asleep) s.b.setMode('sleep', 'Asleep'); else {s.b.restInHide(); await s.run(.5);}
    s.pick('mirror'); await s.run(14);
    assert.ok(/asleep|when it is light/.test(s.said[0]), s.said[0]); assert.equal(s.said.length, 1, s.said.join(' | '));
  }
});

test('moved about all the time it soon has enough, but gives each new place a look', {timeout: 90000}, async () => {
  const s = stage(33, [.05, .29, -.3], .5), places = [{x: .1, z: .2}, {x: -.3, z: .35}, {x: .3, z: .4}, {x: -.1, z: .1}]; s.pick('mirror');
  for (let k = 0; k < 9; k++) {await s.run(5); s.mirror.bring({...places[k % 4], y: 0});}
  assert.ok(await s.run(40, () => met(s)), `it still comes to look (${s.b.status})`);
  let t = 0; assert.ok(await s.run(45, () => {t += 1 / 60; return s.b.rival.phase === 'off';}), `and is done with it before long (${s.b.status}, ${t})`); s.sound('moved about');
});

test('something to eat calls it away between two bouts, not in the middle of one', {timeout: 60000}, async () => {
  const s = stage(35, [.05, .29, -.3], .5); s.pick('mirror');
  const threat = () => {if (s.b.rival) s.b.rival.answer = 'threat';};
  assert.ok(await s.run(80, () => {threat(); return s.b.rival?.phase === 'bob';}), 'it bobs'); assert.ok(!s.b.rival.pauses, 'the first answer is given to the end');
  assert.ok(await s.run(60, () => {threat(); return s.b.rival.bouts === 1;}), 'one bout'); assert.ok(s.b.rival.pauses || s.b.rival.phase === 'touch' || s.b.rival.phase === 'done', s.b.rival.phase);
});

test('the small one that waves may also be called away, once the arm has gone round, and at a new place it waves again', {timeout: 60000}, async () => {
  const s = stage(36, [.05, .29, -.3], .1), small = () => {if (s.b.rival) s.b.rival.answer = 'yield'; return s.b.rival;}; s.pick('mirror');
  const up = () => s.rig.digging?.kind === 'wave';
  assert.ok(await s.run(80, () => {if (small()?.phase === 'cower' && !up()) assert.ok(!s.b.rival.pauses, 'not before it has waved'); return up();}), `it waves (${s.b.status})`); assert.ok(!s.b.rival.pauses, 'nor with its arm up');
  assert.ok(await s.run(20, () => {small(); return !up();})); await s.run(.1); assert.ok(s.b.rival.pauses, `afterwards it may go (${s.b.rival.phase})`);
  s.mirror.bring({x: -.30, y: 0, z: .35}); let crouched = false, waved = false;
  assert.ok(await s.run(90, () => {const r = small(); if (r?.phase === 'cower') {crouched = true; waved ||= up();} return crouched && r?.phase !== 'cower';})); assert.ok(waved, 'it waves at the new place too'); s.sound('small');
});
