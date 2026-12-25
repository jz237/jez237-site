import test from 'node:test';
import assert from 'node:assert/strict';
import {habitat, Audit} from './locomotion-fixture';
import {hide, sand, type Place} from './places';
import {HIDE} from '../lib/Layout';

/** A dragon standing at a place, with nothing on its mind and a fixed set of random draws. */
function placed([x, z]: Place, heading: number, seed = 99) {
  const original = Math.random;
  Math.random = () => {seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296;};
  const a = habitat(), b = a.brain as any, r = a.rig as any, I = r.inputs, T = r.tailDynamics;
  const full = T.lengths.reduce((s: number, l: number) => s + l, 0), audit = new Audit();
  b.chooseActivity = () => b.setMode('idle', 'Watching'); b.boredom = 1e6; b.bodyTemp = b.envTemp = .6; b.heat = 1;
  Object.assign(I, {x, z, heading, clearance: .35, chestLift: .9, speed: 0, turnRate: 0});
  b.setMode('idle', 'Watching'); b.path = []; b.caveExit = 0; b.speed = b.turn = 0; r.reset();
  const step = () => {b.update(1 / 60); audit.sample(r, a.surface);};
  for (let i = 0; i < 20; i++) step();
  return {...a, b, r, I, step, reach: () => T.points.at(-1).distanceTo(T.anchor) / full, done: () => {Math.random = original;},
    clean() {
      const q = audit.report() as any;
      assert.ok(q.slide < .0001, `planted feet stay put (${q.slide})`);
      assert.ok(q.float < .0005 && q.penetration < .0005, `soles stay on the sand (${q.float}, ${q.penetration})`);
      assert.ok(q.jump < .01, `the body never jumps (${q.jump})`);
    }};
}

test('a brisk run across open sand ends in a dead stop with the chest held high', () => {
  const s = placed(sand(.03, .14), 0), {b, I, r} = s;
  try {
    assert.ok(b.goTo(...sand(.46, .14), 'idle'));
    b.dash = .34; b.burstLeft = .36;
    let peak = 0, stopped = 0, from = 0, chest = 0, airborne = 0, x = I.x;
    for (let i = 0; i < 360; i++) {
      s.step();
      const v = (I.x - x) * 60; x = I.x; peak = Math.max(peak, v);
      if (!from && v > .25) from = i;
      if (from && !stopped && v < .01) stopped = i;
      if (stopped && i > stopped + 30 && i < stopped + 80) {assert.ok(Math.abs(v) < .01, 'it stands still'); chest = Math.max(chest, I.chestLift); airborne = Math.max(airborne, r.legs.filter((l: any) => l.swing).length);}
    }
    assert.ok(peak > .28 && peak < .42, `runs at a real lizard's pace (${peak})`);
    assert.ok(stopped && stopped - from < 120, 'it does stop');
    assert.ok(chest > 1.3, `forelegs straighten (${chest})`);
    assert.ok(airborne < 2, `squares up one foot at a time (${airborne})`);
    s.clean();
  } finally {s.done();}
});

for (const [x, z, heading, name] of [[...sand(.22, .15), 0, 'middle'], [...sand(.22, .15), Math.PI, 'middle'], [...sand(.40, .13), Math.PI, 'right'], [...sand(.45, .16), 0, 'right'], [...sand(.45, .16), Math.PI, 'right'], [...sand(-.35, .14), 0, 'left'], [...sand(-.35, .14), Math.PI, 'left']] as const)
  test(`about-turn at ${x} on the ${name} of the front strip, facing ${heading ? 'left' : 'right'}, keeps the tail out behind`, () => {
    const s = placed([x, z], heading), {b, I} = s, goal = sand(x + (heading ? .25 : -.25), .15);
    try {
      assert.ok(b.goTo(...goal, 'idle'));
      let least = 1, curled = 0, i = 0;
      for (; i < 1800 && b.mode === 'travel'; i++) {s.step(); const q = s.reach(); least = Math.min(least, q); if (q < .75) curled++;}
      assert.notEqual(b.mode, 'travel', 'the walk ends');
      assert.ok(Math.hypot(I.x - goal[0], I.z - goal[1]) < .06, 'where it meant to go');
      assert.ok(least > .68 && curled < 45, `tail reaches ${least.toFixed(2)}, short of three quarters for ${(curled / 60).toFixed(2)} s`);
      s.clean();
    } finally {s.done();}
  });

test('it scratches out a hollow with both sides in turn and lies down in it', () => {
  const s = placed(sand(.12, .17), 0, 7), {b, I, r, surface} = s;
  try {
    assert.ok(b.goDigging());
    const strokes: any[] = [], told = r.onDigStroke;
    r.onDigStroke = (e: any) => {strokes.push({kind: e.kind, side: e.side, x: e.at.x, z: e.at.z}); told(e);};
    let dug = false, i = 0;
    for (; i < 60 * 150 && !(dug && b.mode === 'idle'); i++) {s.step(); dug ||= b.mode === 'dig';}
    assert.equal(b.status, 'Resting in the hollow');
    const scoops = strokes.filter(e => e.kind === 'scoop'), kicks = strokes.filter(e => e.kind === 'kick');
    assert.ok(scoops.length >= 12 && kicks.length >= 3 && scoops.length > kicks.length, `${scoops.length} scoops, ${kicks.length} kicks`);
    assert.ok(new Set(scoops.map(e => e.side)).size === 2, 'both forepaws work');
    let deepest = 0;
    for (let x = -.1; x <= .1; x += .004) for (let z = -.1; z <= .1; z += .004) deepest = Math.max(deepest, surface.sand.depthAt(I.x + x, I.z + z));
    assert.ok(deepest > .003, `a hollow under it (${deepest})`);
    for (let k = 0; k < 600; k++) s.step();
    assert.equal(b.mode, 'idle'); assert.equal(r.digging, null);
    s.clean();
  } finally {s.done();}
});

test('called away in the middle of digging, it puts the paw down first and leaves', () => {
  for (const [kind, when] of [['scoop', 20], ['kick', 12]] as const) {
    const s = placed(sand(.12, .17), 0, 11), {b, I, r} = s;
    try {
      b.after = 'dig'; b.arrive();
      for (let i = 0; i < 900 && !(r.digging?.kind === kind); i++) s.step();
      assert.equal(r.digging?.kind, kind);
      for (let i = 0; i < when; i++) s.step();
      const x = I.x, z = I.z;
      b.night = true; b.restInHide();
      for (let i = 0; i < 45; i++) s.step();
      assert.equal(r.digging, null, 'the paw is down within three quarters of a second');
      for (let i = 0; i < 240; i++) s.step();
      assert.ok(Math.hypot(I.x - x, I.z - z) > .05, 'and it walks off');
      s.clean();
    } finally {s.done();}
  }
});

test('the hide is a place to rest, not a way through to the sand behind it', () => {
  const s = placed(hide(-.025, .30), Math.PI / 2), {b, I} = s, behind = hide(0, -.27), den = hide(.01, .03);
  const walk = () => {for (let i = 0; i < 3600 && b.mode === 'travel'; i++) s.step();};
  try {
    assert.ok(b.nav.reachable(...den), 'it can go in');
    assert.ok(b.goTo(...den, 'idle')); walk();
    for (let i = 0; i < 60; i++) s.step();
    assert.ok(Math.hypot(I.x - den[0], I.z - den[1]) < .03, 'it lies inside');
    assert.ok(b.goTo(...behind, 'idle'), 'the sand behind can be reached round the side');
    let through = false;
    for (let i = 0; i < 3600 && b.mode === 'travel'; i++) {s.step(); through ||= Math.abs(I.x - HIDE.x) < .1 && I.z < HIDE.z - .08 && I.z > HIDE.z - .2;}
    assert.ok(!through, 'no route past the rear wall');
    assert.ok(Math.hypot(I.x - behind[0], I.z - behind[1]) < .06, `it does get there (${I.x}, ${I.z})`);
    const front = hide(-.25, .275);
    assert.ok(b.goTo(...front, 'idle')); walk();
    assert.ok(Math.hypot(I.x - front[0], I.z - front[1]) < .06, `and it comes out again (${I.x}, ${I.z})`);
    s.clean();
  } finally {s.done();}
});

test('bedtime is a slow walk, never a dash', () => {
  const s = placed(sand(-.05, .16), 0), {b} = s;
  try {
    b.bodyTemp = .8; b.night = true;
    for (let k = 0; k < 12; k++) {assert.ok(b.goTo(...hide(.01, .03), 'sleep', .08)); assert.equal(b.dash, 0);}
    b.night = false; let ran = 0;
    for (let k = 0; k < 40; k++) {b.goTo(...sand(.3, .15), 'idle'); if (b.dash) ran++;}
    assert.ok(ran > 5, 'by day a warm dragon does run now and then');
  } finally {s.done();}
});

test('a tail laid over beside the glass stays there while the feet shuffle', () => {
  const s = placed(sand(-.18, .10), 1.79), {b, I, r} = s;
  try {
    b.tailSide = -1; b.turnAhead = 0; b.turn = -.1; b.roomBehind;
    const side = -1, over = () => (r.tailPoint(10).x - r.spinePoints()[5].x) * side;
    // Lay it to the left, as the flick leaves it.
    for (let i = 0; i < 90; i++) {I.tailSteer = 0; b.steerTail(side, 1); r.update(1 / 60);}
    assert.ok(over() > .07, `laid over (${over()})`);
    I.tailSteer = 0; b.swingTail(1 / 60);
    assert.ok((I.tailSteer ?? 0) > .5, 'held, though no turn is planned');
    b.tailSide = 0; I.tailSteer = 0; b.swingTail(1 / 60);
    assert.ok(!(I.tailSteer! > 0), 'and only because it had been laid there');
  } finally {s.done();}
});

test('only an about-turn with room bends the trunk deeply', () => {
  const deepest = (wheeling: boolean) => {
    const s = placed(sand(.24, .15), 0), {r, I} = s; let most = 0;
    try {
      for (let i = 0; i < 30; i++) {I.turnRate = 2.5; I.wheeling = wheeling; r.update(1 / 60); most = Math.max(most, Math.abs(r.steerBend));}
      return most;
    } finally {s.done();}
  };
  const hunting = deepest(false), about = deepest(true);
  assert.ok(hunting <= .361, `a hunter stays shallower (${hunting})`);
  assert.ok(about > .45, `deeper when coming about (${about})`);
});
