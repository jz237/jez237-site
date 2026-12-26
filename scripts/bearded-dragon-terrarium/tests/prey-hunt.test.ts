import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {habitat, Audit, SkinAudit} from './locomotion-fixture';
import {at, hide, ledge, sand, type Place} from './places';
import {Insects} from '../lib/Insects';
import {NATURE, type PreyKind} from '../lib/Prey';
import {Ball, Blueberry} from '../lib/Round';
import {Hornworm} from '../lib/Hornworm';
import {Roach} from '../lib/Roach';
import {Outline} from '../lib/Rolling';

const DT = 1 / 60, original = Math.random;
function seeded<T>(seed: number, run: () => T) {
  let s = seed >>> 0; Math.random = () => {s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296;};
  try {return run();} finally {Math.random = original;}
}
type Kind = Exclude<PreyKind, 'cricket'>;
/** The case, stepped in the order in which the app does it. */
function world(place?: Place, heading = 0) {
  const a = habitat(), insects = new Insects(a.surface, a.nav, null), b = a.brain as any, I = a.rig.inputs; b.insects = insects;
  if (place) {Object.assign(I, {...at(place), heading, clearance: .95, chestLift: .15, headPitch: .05}); a.rig.reset(); b.setMode('idle', 'Watching');}
  for (let i = 0; i < 30; i++) a.rig.update(DT);
  const outline = new Outline(a.rig);
  const drop = (kind: Kind, [x, z]: Place, high = .25) => {
    const p = new THREE.Vector3(x, a.surface.heightAt(x, z) + high, z);
    return insects.add(kind === 'ball' ? new Ball(p) : kind === 'blueberry' ? new Blueberry(p) : kind === 'roach' ? new Roach(p, a.surface) : new Hornworm(p)) as any;
  };
  const beside = (off = .09): Place => a.nav.nearestWalkable(a.rig.snout.x + off * Math.cos(I.heading), a.rig.snout.z + .065 - off * Math.sin(I.heading), a.nav.mainRegion)!;
  const step = () => {
    insects.dragon = a.rig.snout; insects.update(DT); b.update(DT); outline.follow(DT);
    for (const c of insects.others) {if (c instanceof Ball || c instanceof Blueberry) c.roll(DT, a.surface, outline.parts, a.rig.snout); if (c instanceof Hornworm) c.after(DT, a.surface);}
  };
  return {...a, b, I, insects, outline, drop, beside, step};
}
/** Watches the dragon's feet, skin and speed as the hunting tests do. */
function watch(w: ReturnType<typeof world>) {
  const audit = new Audit(), skin = new SkinAudit(w.lizard, true); let x = w.I.x, z = w.I.z, peak = 0, n = 0;
  return {
    sample() {audit.sample(w.rig, w.surface); if (n++ % 15 === 0) skin.sample(w.rig, w.surface, n); peak = Math.max(peak, Math.hypot(w.I.x - x, w.I.z - z) / DT); x = w.I.x; z = w.I.z;},
    check(name: string) {
      assert.ok(audit.maxSlide < .0001, `${name}: a planted foot slid ${audit.maxSlide}`); assert.ok(audit.maxFloat < .0005 && audit.maxPenetration < .0005, `${name}: soles ${audit.maxFloat} ${audit.maxPenetration}`);
      assert.ok(audit.maxLimbError < .00015, `${name}: limbs`); assert.ok(audit.maxJump < .01, `${name}: jumped ${audit.maxJump}`); assert.ok(peak < .37, `${name}: ${peak} m/s`); assert.ok(skin.maxPenetration < .003, `${name}: ${JSON.stringify(skin.worst)}`);
    },
  };
}

test('everything edible is caught and eaten, on sand, on the ledge and by the glass', {timeout: 200000}, () => {
  const done: Record<string, number> = {};
  for (const [kind, seed, place, heading] of [['hornworm', 3, sand(-.1, .2), 0], ['hornworm', 5, undefined, 0], ['roach', 1, sand(-.1, .2), 0], ['roach', 3, undefined, 0], ['roach', 5, sand(.5, .25), Math.PI],
    ['blueberry', 1, sand(-.1, .2), 0], ['blueberry', 6, sand(.3, .1), Math.PI]] as [Kind, number, Place | undefined, number][]) seeded(seed, () => {
    const w = world(place, heading), hunger = w.b.needs.prey, c = w.drop(kind, w.beside(kind === 'roach' ? .18 : .09)), limits = watch(w), said = new Set<string>(); let eaten = 0, bites = 0, wet = 0, last = 0, i = 0;
    w.insects.onEaten = () => {eaten++;}; w.b.onCrunch = (_p: any, _s: number, _soft: number, juicy: boolean) => {bites++; if (juicy) wet++;};
    for (; i < 60 * 45 && !c.eaten; i++) {
      w.step(); limits.sample(); said.add(w.b.status); assert.ok(c.consumed >= last); last = c.consumed;
      if (kind === 'hornworm') for (let k = 1; k < 13; k++) assert.ok(c.rings[k].distanceTo(c.rings[k - 1]) < .012, 'the worm stays in one piece');
    }
    limits.check(`${kind} ${seed}`);
    if (!c.caught) {assert.equal(kind, 'roach', `${kind} ${seed} was left: ${[...said]}`); return;}
    done[kind] = (done[kind] ?? 0) + 1; w.step();
    assert.equal(eaten, 1); assert.equal(w.insects.others.length, 0); assert.equal(bites, NATURE[kind].bites + 1); assert.equal(wet, NATURE[kind].crisp ? 0 : bites); assert.ok(w.b.needs.prey < hunger);
    assert.ok(said.has(`Spotted ${NATURE[kind].a}`) && said.has(NATURE[kind].going) && !said.has('Chasing a cricket'), [...said].join());
  });
  assert.equal(done.hornworm, 2); assert.equal(done.blueberry, 2); assert.ok(done.roach >= 1, `${done.roach} roaches`);
});

test('jaws that meet a hornworm anywhere along its body have it', {timeout: 120000}, () => {
  const jaws = new THREE.Line3(), q = new THREE.Vector3(); let strikes = 0;
  for (let seed = 41; seed <= 56; seed++) seeded(seed * 7919, () => {
    const w = world(sand(-.3, .2)), c = w.drop('hornworm', [-.05 + .14 * Math.random(), .16 + .14 * Math.random()], .05); let near = 1, was = false;
    for (let i = 0; i < 60 * 40 && !c.caught; i++) {
      w.b.needs.prey = 1; w.step(); const now = w.b.mode === 'hunt' && w.b.huntPhase === 'strike' && !w.b.tongueStrike;
      if (now && !was) {near = 1; strikes++;}
      if (now && w.b.captureWith === 'mouth') {jaws.set(w.rig.mouth, w.rig.snout); for (const p of c.rings) near = Math.min(near, jaws.closestPointToPoint(p, true, q).distanceTo(p));}
      if (was && !now && !c.caught) assert.ok(near > .012, `${seed}: the jaws shut ${(near * 1000).toFixed(1)} mm from it and it got away`);
      was = now;
    }
    assert.ok(c.caught, `${seed}: caught`);
  });
  assert.ok(strikes > 8, `${strikes} strikes with the jaws`);
});

test('it looks where a roach vanished, waits a while, and then goes about its day', () => {
  let waited = 0;
  for (const seed of [1, 2, 3, 4, 5, 6]) seeded(seed, () => {
    const w = world(sand(-.1, .2)), c = w.drop('roach', w.beside(.18)), said: string[] = []; let gone = 0;
    const step = () => {w.step(); if (said.at(-1) !== w.b.status) said.push(w.b.status);}, wait = 'Waiting for the roach to come out';
    for (let i = 0; i < 60 * 25 && !c.caught && w.b.status !== wait; i++) step();
    // It got away in one or two of these at least; once is enough to see what follows.
    if (w.b.status !== wait || waited++) return;
    assert.ok(said.includes('Checking where the roach disappeared') && c.hidden, said.join(' | '));
    // From now on it stays in.
    for (let i = 0; i < 60 * 40 && !gone; i++) {c.wait = 1e9; step(); if (w.b.status !== wait) gone = i;}
    assert.ok(gone > 60 * 5, said.join(' | ')); assert.notEqual(w.b.mode, 'hunt');
  });
  assert.ok(waited >= 2, `${waited}`);
});

test('a ball is licked, pushed about for a while and left; prey comes first, and at night it is nothing', {timeout: 120000}, () => {
  let pushes = 0, enough = 0;
  for (const seed of [1, 3]) seeded(seed, () => {
    const w = world(sand(-.15, .25)), c = w.drop('ball', sand(.12, .22)), limits = watch(w), said: string[] = []; let hunting = 0;
    for (let i = 0; i < 60 * 45 && !said.includes('Had enough of the ball'); i++) {if (i === 90) c.soon = .3; w.step(); limits.sample(); if (said.at(-1) !== w.b.status) said.push(w.b.status); hunting = w.b.mode === 'hunt' ? hunting + 1 : 0; assert.ok(hunting < 60 * 60, 'it never gets stuck on it');}
    limits.check(`ball ${seed}`); assert.ok(said.includes('Licking the ball'), said.join(' | ')); assert.ok(!said.includes('Strike!') && !c.caught && !c.eaten);
    pushes += said.filter(s => s === 'Pushing the ball').length; if (said.includes('Had enough of the ball')) enough++;
  });
  assert.ok(pushes >= 3, `${pushes}`); assert.equal(enough, 2);
  seeded(6, () => {
    const w = world(sand(-.15, .25)), ball = w.drop('ball', sand(.12, .22), .024), worm = w.drop('hornworm', sand(.1, .32), .01); ball.tempting = true; ball.left = 99;
    for (let i = 0; i < 60 * 12 && w.b.mode !== 'hunt'; i++) w.step(); assert.equal(w.b.prey, worm);
    w.insects.others.splice(1, 1); w.b.leavePrey(worm); w.b.night = true; assert.equal(w.b.canHunt(ball), false);
  });
});

test('a ball gives way to the dragon, which walks as if it were not there', () => {
  const walk = (ball: boolean) => seeded(2, () => {
    const w = world(sand(-.35, .3)), trail: number[] = []; let near = 0, deep = 0, c: any = null;
    if (ball) {c = new Ball(new THREE.Vector3(0, w.surface.heightAt(0, .33), .33)); c.moving = false;}
    // (Driven by hand: what is asked here is only who gives way.)
    for (let i = 0; i < 60 * 9; i++) {
      Object.assign(w.I, {x: -.35 + Math.min(.6, i * .0016), z: .326, heading: 0, speed: i * .0016 < .6 ? .096 : 0}); w.rig.update(DT); w.outline.follow(DT); trail.push(w.rig.snout.x, w.rig.snout.y, w.rig.snout.z);
      if (c) {c.body.step(DT, w.surface, w.outline.parts); if (c.body.touched) near++; for (const p of w.outline.parts.slice(0, 6)) deep = Math.max(deep, -c.body.gap(p));}
    }
    return {trail, near, deep, at: c?.body.at};
  });
  const alone = walk(false), met = walk(true);
  assert.deepEqual(met.trail, alone.trail); assert.ok(met.near > 20, `touched ${met.near}`); assert.ok(met.deep < .010, `${met.deep} deep in the dragon`); assert.ok(Math.hypot(met.at.x, met.at.z - .33) > .05);
});

test('asleep, in the hide or full, it leaves what is dropped in alone, and nothing breaks', () => {
  for (const kind of ['roach', 'ball'] as const) seeded(9, () => {
    const w = world(hide(0, .02), -Math.PI / 2), c = w.drop(kind, hide(-.115, .30)), limits = watch(w); w.b.setMode('sleep', 'Asleep'); w.b.night = true;
    for (let i = 0; i < 60 * 6; i++) {w.step(); limits.sample(); w.b.night = true;}
    assert.equal(w.b.prey, null); assert.ok(!c.caught); limits.check(`${kind} in the hide`);
  });
  seeded(9, () => {const w = world(ledge(0, 0)); w.b.needs.catch(1, 1); const c = w.drop('hornworm', w.beside()); for (let i = 0; i < 300; i++) w.step(); assert.ok(!c.caught);});
});
