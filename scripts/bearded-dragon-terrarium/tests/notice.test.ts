import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {DT, aim, pane, visit} from './visitor';

test('it notices a moving hand late, in jumps, and one eye really points at it', () => {
  const offs: number[] = [];
  for (const [seed, heading] of [[1, 2.8], [2, .3], [3, -1.2], [4, 4.4]]) {
    const h = visit(seed, {trust: .4, heading});
    try {
      let first = 0, t = 0, still = 0, jumps = 0; const before = h.rig.headForward.clone(), was = before.clone();
      const look = () => {
        t += DT; if (!first && h.I.gaze) first = t;
        const d = was.angleTo(h.rig.headForward); if (d > .012) jumps++; else still++; was.copy(h.rig.headForward);
      };
      h.glide(pane(-.3), pane(.35), .3, look); h.glide(pane(.35), pane(-.2, .3), .3, look);
      assert.ok(first > .25 && first < 3, `seed ${seed} sees it after ${first} s`); assert.ok(still > jumps * 2, `holds between the jumps: ${still}/${jumps}`);
      for (let i = 0; i < 120; i++) {h.step(pane(-.2, .3), false); const a = aim(h); if (i > 60 && a !== null) offs.push(a);}
      h.sound();
    } finally {h.done();}
  }
  offs.sort((a, b) => a - b); assert.ok(offs.length > 100, 'it is still looking'); assert.ok(offs[offs.length >> 1] < .3, `eye off by ${offs[offs.length >> 1]} rad`);
});

test('it tires of a hand that waves on and on, loses a still one, and takes interest again later', () => {
  const h = visit(5, {trust: .4});
  try {
    const wave = (seconds: number) => {let n = 0; for (let i = 0; i < seconds * 60; i++) {const t = i / 60; h.step(pane(.12 * Math.sin(t * 2.2), .2 + .04 * Math.sin(t * 1.3))); if (h.I.gaze) n++;} return n / (seconds * 60);};
    const early = wave(15); wave(40); const late = wave(20); assert.ok(early > .6, `looks at first (${early})`); assert.ok(late < early * .75, `and less later (${late})`);
    h.wait(12, pane(0)); assert.equal(h.I.gaze, null, 'a hand that rests is forgotten');
    h.wait(82); assert.ok(h.guest.over, 'nobody there any more'); assert.equal(h.b.status === 'Watching you', false);
    assert.ok(wave(15) > late, 'fresh again'); h.sound();
  } finally {h.done();}
});

test('a hand that comes fast frightens a wary dragon, not a trusting one', () => {
  const run = (trust: number) => {
    let afraid = 0;
    for (const seed of [1, 2, 3, 4]) {
      const h = visit(seed, {trust, z: .42});
      try {
        const s = h.rig.snout.clone(), from = s.clone().add(new THREE.Vector3(-.1, .2, .45)), to = s.clone().add(new THREE.Vector3(0, .06, .07));
        h.wait(.5, from); let low = 0;
        h.glide(from, to, 1.4, () => {low = Math.max(low, h.I.flatten);}); for (let i = 0; i < 180; i++) {h.step(to, false); low = Math.max(low, h.I.flatten);}
        if (h.felt.includes('startled') || low > .3) afraid++;
        h.wait(8); h.sound(); assert.notEqual(h.b.mode, 'startle');
      } finally {h.done();}
    }
    return afraid;
  };
  assert.ok(run(.05) >= 3, 'wary'); assert.equal(run(.95), 0, 'trusting');
});
