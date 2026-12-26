import test from 'node:test';
import assert from 'node:assert/strict';
import {FRONT} from '../lib/Layout';
import {pane, visit} from './visitor';

test('pestered, it warns with a black, flared beard, and calms down again', () => {
  for (const [seed, x, z, heading] of [[1, .02, .3, 2.8], [2, -.1, .42, -1.5], [3, .25, .36, .2]]) {
    const h = visit(seed, {x, z, heading});
    try {
      h.knock(1); assert.equal(h.b.warning, null, 'one knock is no reason'); assert.deepEqual(h.felt, ['tapped']);
      h.knock(5); assert.ok(h.felt.includes('pestered')); assert.equal(h.b.mode, 'display');
      const at = h.seconds(); let black = 0, open = 0, wide = 0, end = 0;
      while (h.seconds() - at < 46) {h.step(); black = Math.max(black, h.I.beardDark); open = Math.max(open, h.I.jaw); wide = Math.max(wide, h.I.display); if (!end && !h.b.warning) end = h.seconds() - at;}
      assert.ok(black > .95 && wide > .95 && open > .3, `black ${black} wide ${wide} open ${open}`); assert.ok(h.hisses.n >= 1);
      assert.ok(end > 3 && end < 20, `ends after ${end} s`); assert.ok(h.I.beardDark < .1 && h.I.display < .02 && h.I.jaw < .05, 'and it is over'); h.sound();
    } finally {h.done();}
  }
});

test('endless knocking does not hold it for ever, and trust makes it patient', () => {
  const h = visit(7);
  try {let longest = 0, t = 0; for (let i = 0; i < 150; i++) {h.guest.knock(pane(h.rig.snout.x, .16)); h.wait(.4); t = h.b.warning ? t + .4 : 0; longest = Math.max(longest, t);} assert.ok(longest < 26, `${longest} s`); h.sound();} finally {h.done();}
  const g = visit(8, {trust: .9}); try {g.knock(5); assert.ok(!g.felt.includes('pestered')); g.knock(14, .3); assert.ok(g.felt.includes('pestered'), 'but not endlessly so');} finally {g.done();}
});

test('sleep, food and climbing come first', () => {
  const h = visit(9);
  try {
    h.b.sleepiness = 1; h.b.setMode('sleep', 'Asleep'); h.knock(6); assert.equal(h.b.mode, 'sleep'); assert.ok(!h.felt.length); assert.equal(h.b.warning, null);
    for (const mode of ['hunt', 'graze', 'climb']) {h.b.setMode(mode, ''); assert.ok(!h.b.calm && !h.b.warn(pane(0)), mode); assert.ok(!h.b.heeds);}
  } finally {h.done();}
  // In the hide it stays where it is, and on the ledge it does not turn about.
  const d = visit(10, {x: .60, z: -.11, heading: 1.5}); try {d.b.setMode('shelter', 'Resting in the cave'); d.knock(8); assert.equal(d.b.warning, null); d.wait(10); d.sound();} finally {d.done();}
});

test('a stroke calms the one and makes the other duck', () => {
  const calm = visit(11, {trust: .7}), wary = visit(11, {trust: .05});
  try {
    assert.equal(wary.guest.stroked(), 'ducks'); wary.wait(1); assert.ok(wary.I.lid > .4, 'eyes open'); assert.ok(!wary.felt.includes('stroked')); wary.wait(4); assert.notEqual(wary.b.mode, 'petted');
    assert.equal(calm.guest.stroked(), 'calm'); calm.wait(1.2); assert.ok(calm.I.lid < .4, `eyes closed ${calm.I.lid}`); assert.deepEqual(calm.felt, ['stroked']); calm.wait(4); assert.notEqual(calm.b.mode, 'petted');
    wary.sound(); calm.sound();
  } finally {wary.done(); calm.done();}
});

test('one that trusts comes to the glass and looks out; a wary one never does', () => {
  let came = 0;
  for (const [seed, trust] of [[1, .95], [2, .95], [3, .95], [1, .05]]) {
    const h = visit(seed, {trust, x: -.15, z: .1, heading: 0});
    try {
      h.glide(pane(-.1), pane(.15), .3); let there = false;
      for (let i = 0; i < 60 * 60 && !there; i++) {h.step(pane(.15), false); if (h.b.status === 'Looking out at you' && h.rig.snout.z > FRONT - .14) there = true;}
      if (trust > .5) came += +there; else assert.ok(!there); h.sound();
    } finally {h.done();}
  }
  assert.ok(came >= 2, `${came} of 3 came`);
});

test('what it swallows and grazes is reported once', () => {
  const h = visit(12); const fed: string[] = [];
  try {h.b.onGrazed = () => fed.push('greens'); h.b.meal = {served: true, seen: true, trips: 1}; h.b.grazeBites = 4; h.b.finishMeal(); h.b.meal = {served: false, seen: true, trips: 1}; h.b.finishMeal(); assert.deepEqual(fed, ['greens']);} finally {h.done();}
});
