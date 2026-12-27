import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {Audit, SkinAudit, habitat} from './locomotion-fixture';
import {Dish} from '../lib/Dish';
import {groundHeight} from '../lib/Ground';
import {FOOD_DISH} from '../lib/FoodTray';
import {Meanwhile, eaten, tell, type Left, type Past} from '../lib/Meanwhile';
import {SandGround} from '../lib/SandGround';
import type {Footfall} from '../lib/SandTracks';
import {mulberry32} from '../lib/Textures';
import {Treads} from '../lib/Treads';

// A page to be left and come back to, and the browser's store.
const heard: Record<string, (() => void)[]> = {}, listen = (name: string, f: () => void) => {(heard[name] ??= []).push(f);}, kept = new Map<string, string>(), KEY = 'bearded-dragon-away';
Object.assign(globalThis, {addEventListener: listen, document: {hidden: false, addEventListener: listen}, location: {search: ''},
  localStorage: {getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k)}});
const HOUR = 36e5, clock = Date.now;

/** The real animal in the real case with real sand; nothing is drawn. */
function world() {
  const h = habitat(), b = h.brain as any, sand = new SandGround(new THREE.MeshStandardMaterial()), tracks = sand.settle(h.surface, 9e5), said: string[] = [], told: string[] = [], greeted: number[] = [];
  const dish = b.dish = new Dish({heightAt: groundHeight}, FOOD_DISH.x, FOOD_DISH.z);
  const insects = {crickets: [] as any[], others: [] as any[], nearest: () => null, available: () => [], scatter() {}, clear() {insects.crickets.length = 0; insects.others = insects.others.filter(c => c.kind === 'ball');}};
  b.insects = insects;
  const app: any = {...h, dish, insects, treads: new Treads(h.rig, h.surface, tracks), habitat: {sand}, hours: 11.5, trust: {level: .1}, camera: new THREE.PerspectiveCamera(),
    stage: {owner: null, next: null}, tools: {active: null}, watching: {mode: null, dissolve: (ms: number) => told.push('dissolve ' + ms), stop: () => told.push('stop')},
    moments: {happened: (m: string) => told.push(m)}, notice: {greet: (d: number) => greeted.push(d)}, say: (t: string) => said.push(t)};
  const falls: Footfall[] = [], print = tracks.print.bind(tracks); tracks.print = f => {falls.push(f); print(f);};
  /** Fresh sand, a full dish, daylight and the dragon on its ledge, as at a first visit. */
  const fresh = () => {
    for (let k = 0; k < 2; k++) h.surface.sand.relax(1e5, {x: 9, z: 9, r: 0});
    tracks.pass(1e5); h.surface.sand.dirty = null; dish.refill(); falls.length = said.length = told.length = greeted.length = 0; insects.crickets.length = 0; insects.others = [];
    app.hours = 11.5; app.trust.level = .1; app.stage.owner = null; b.night = false; b.water = b.guide = null; Object.assign(b.needs, {hungry: 0, satiety: .5, greens: .5});
    b.found(b.haunts.bask, 'bask', 'Basking');
  };
  return {...h, b, app, sand, tracks, dish, insects, said, told, greeted, falls, fresh};
}
const w = world(), I = w.rig.inputs;
/** Back after so many hours, by `?away=`, with every mark made. */
function back(hours: number, seed: number, change: () => void = () => {}) {
  w.fresh(); change(); const m = new Meanwhile(w.app, new URLSearchParams(`away=${hours},${seed}`)); (m as any).mark(); return m;
}
const left = (more: Partial<Left> = {}): Left => ({at: clock() - 5 * HOUR, greens: 1, wilt: 0, hungry: 0, x: -.67, z: -.31, prey: 0, seed: 5, ...more});
const run = (m: Meanwhile, seconds: number, each: (i: number) => void = () => {}) => {for (let i = 0; i < seconds * 60; i++) {m.before(1 / 60); w.brain.update(1 / 60); each(i);}};

test('the dish empties hour by hour, and what one long absence takes, two short ones never exceed', () => {
  let last = 1;
  for (let h = .33; h < 30; h += .5) {const {left} = eaten(1, h); assert.ok(left <= last && left >= 0); last = left;}
  assert.ok(eaten(1, .34).left > .75); assert.ok(eaten(1, 3).left > .3 && eaten(1, 3).left < .7); assert.equal(eaten(1, 24).left, 0);
  assert.equal(eaten(0, 10).left, 0); assert.equal(eaten(0, 10).without, 10); assert.ok(eaten(1, 24).without > 10);
});

test('wherever it is found, it lies as an animal can lie, over many absences', {timeout: 90000}, t => {
  const ends: Record<string, number> = {}; let worst = {skin: 0, jump: 0, shift: 0}, took = 0;
  for (let seed = 1; seed <= 27; seed++) {
    const night = seed % 9 === 0, m = back([.4, 2, 7, 30, 700][seed % 5], seed * 7919, () => {if (night) {w.app.hours = 23; w.b.night = true;}}), elsewhere = seed % 9 === 4;
    // Left at the glass, it may be back on its ledge as well.
    if (elsewhere) {(m as any).started = true; for (let s = seed; !s || m.past!.end !== 'ledge'; s++) (m as any).comeBack(left({x: .1, z: .37, seed: s}), 7, true); (m as any).mark();}
    const p = m.past!, what = `${seed} ${p.end}`;
    took = Math.max(took, m.took); ends[p.end!] = (ends[p.end!] ?? 0) + 1;
    if (night) {assert.equal(p.end, 'hide'); assert.ok(p.asleep); assert.equal(w.brain.mode, 'sleep'); assert.equal(p.dug, null);}
    w.b.holdFor = 60; w.b.boredom = 1e6; w.b.needs.prey = 0; w.b.dish = null; const audit = new Audit(), skin = new SkinAudit(w.lizard, true), start = {x: I.x, z: I.z}, tail = w.rig.tail, lengths = (tail as any).lengths as number[], points = (tail as any).points as THREE.Vector3[];
    for (let i = 0; i < 40; i++) {
      w.brain.update(1 / 60); audit.sample(w.rig, w.surface); if (i % 20 === 0) skin.sample(w.rig, w.surface, i);
    }
    w.b.dish = w.dish;
    const r = audit.report() as any;
    assert.ok(r.slide < 1e-4 && r.anchor < 1e-3, `${what}: a paw slides ${r.slide} ${r.anchor}`);
    assert.ok(r.float < .0005 && r.penetration < .0005, `${what}: paws on the ground ${r.float} ${r.penetration}`);
    assert.ok(skin.maxPenetration < .003, `${what}: in something solid ${skin.maxPenetration} ${skin.worst.bone} @${skin.worst.frame} ${w.brain.mode} ${I.x} ${I.z} ${I.heading}`);
    assert.ok(r.jump < .005, `${what}: it leaps ${r.jump}`);
    for (let i = 1; i < points.length; i++) assert.ok(Math.abs(points[i].distanceTo(points[i - 1]) / lengths[i] - 1) < .1, `${what}: its tail keeps its length`);
    worst = {skin: Math.max(worst.skin, skin.maxPenetration), jump: Math.max(worst.jump, r.jump), shift: Math.max(worst.shift, Math.hypot(I.x - start.x, I.z - start.z))};
  }
  t.diagnostic(JSON.stringify({ends, worst, took}));
  for (const end of ['glass', 'hollow', 'doorway', 'ledge', 'hide']) assert.ok(ends[end], `${end} comes up`);
  assert.ok(worst.shift < .02, 'it stays where it lies');
});

test('its tracks lie on open sand, lead to where it is, and miss nothing', () => {
  for (let seed = 1; seed <= 16; seed++) {
    const m = back([.5, 3, 9, 60][seed % 4], seed * 104729), p = m.past!;
    assert.ok(w.falls.length > 12, `${seed}: ${w.falls.length} prints`); assert.ok(p.walks.length <= 3);
    for (const f of w.falls) assert.ok(w.surface.kindAt(f.x, f.z) % 4 === 0 && w.surface.heightAt(f.x, f.z) < .12, `${seed}: a print at ${f.x} ${f.z}`);
    for (const {way} of p.walks) for (let i = 1; i < way.length; i++) {
      assert.ok(Math.hypot(way[i].x - way[i - 1].x, way[i].z - way[i - 1].z) < .012);
    }
    for (let i = 1; i < p.walks.length; i++) {const a = p.walks[i - 1].way.at(-1)!, b = p.walks[i].way[0]; assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < .05, 'each walk begins where the last one ended'); assert.ok(p.walks[i].ago < p.walks[i - 1].ago);}
    if (p.end !== 'ledge' && p.end !== 'hide') {const e = p.walks.at(-1)!.way.at(-1)!; assert.ok(Math.hypot(e.x - I.x, e.z - I.z) < .06, `${seed} ${p.end}: the last walk ends under it`);}
  }
});

test('a laid stride is the stride it walks: as long, as wide, in the same order', () => {
  const walked: Footfall[] = [];
  w.fresh(); Object.assign(I, {x: -.35, z: .3, heading: 0, clearance: 1.05, chestLift: .15}); w.rig.reset(); w.falls.length = 0;
  for (let i = 0; i < 60 * 5; i++) {I.speed = .15 * (1 - Math.exp(-i / 12)); I.x += I.speed / 60; w.rig.update(1 / 60); w.app.treads.step(1 / 60); walked.push(...w.app.treads.footfalls);}
  I.speed = 0;
  // The same from the trail: only the long straight middle of its walks counts.
  const laid: {f: Footfall; h: number}[] = [];
  for (let seed = 1; seed < 24; seed++) {
    w.falls.length = 0; w.fresh(); const marks: (() => void)[] = [], trail = (new Meanwhile(w.app, new URLSearchParams('away=0')) as any).trail; trail.later = (f: () => void) => marks.push(f); trail.random = mulberry32(seed);
    const walk = trail.walk({x: -.35, z: .3, heading: 0}, {x: .35, z: .3, heading: 0}); assert.ok(walk); marks.forEach(f => f());
    for (const f of w.falls) if (f.x > -.15 && f.x < .15 && f.load > 1.15) laid.push({f, h: 0});
  }
  const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length, mid = walked.filter(f => f.x > -.2);
  for (const front of [true, false]) for (const side of [1, -1]) {
    const a = mid.filter(f => f.front === front && f.side === side), b = laid.map(l => l.f).filter(f => f.front === front && f.side === side), z = (l: Footfall[]) => mean(l.map(f => f.z - .3));
    assert.ok(a.length > 2 && b.length > 20, `${a.length} ${b.length}`);
    assert.ok(Math.abs(z(a) - z(b)) < .006, `as wide: ${front} ${side} ${z(a)} ${z(b)}`);
    assert.ok(Math.abs(mean(a.map(f => f.heading)) - mean(b.map(f => f.heading))) < .06, 'turned out alike');
    assert.equal(b[0].toes.length, 5); assert.ok(Math.abs(b[0].along - a[0].along) < 1e-6);
  }
});

test('the hollow is there when it says so, with sand thrown out, and no plant stands in it', () => {
  let dug = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const m = back(8, seed * 31), d = m.past!.dug, sand = w.surface.sand;
    if (!d) {assert.equal(sand.offset.every(v => Math.abs(v) < 1e-5), true, `${seed}: no sand is moved`); assert.ok(!/dug/.test(tell(m.past!))); continue;}
    dug++; let deep = 0, high = 0; for (const v of sand.offset) {deep = Math.min(deep, v); high = Math.max(high, v);}
    assert.ok(deep < -.0015 && deep > -.012, `${seed}: ${deep} deep`); assert.ok(high > .0004, `${seed}: ${high} thrown`);
    assert.ok(w.brain.offPlants(d.x, d.z, d.heading)); assert.match(tell(m.past!), /dug a hollow/);
  }
  assert.ok(dug > 10 && dug < 20, `${dug} of 20`);
});

test('the sentence is short, and true to what was laid down', () => {
  const all = new Set<string>();
  for (let seed = 1; seed <= 36; seed++) {
    const prey = seed % 4 ? 0 : 2, m = back([.4, 1, 4, 12, 50, 900][seed % 6], seed * 13, () => {for (let i = 0; i < prey; i++) w.insects.crickets.push({pos: new THREE.Vector3(.2, .08, .2)});}), p = m.past!, s = tell(p); all.add(s);
    assert.match(s, /^While you were away it .+\.$/); assert.ok(s.length < 125, s);
    assert.equal(/\ball its greens|finished/.test(s), !w.dish.remaining, s); assert.equal(/dug/.test(s), !!p.dug); if (/hungry/.test(s)) assert.ok(w.b.needs.hungry > .5 && !w.dish.remaining);
    if (/nibbled/.test(s)) assert.ok(p.left > .65); if (/most/.test(s)) assert.ok(p.left < .4); if (/caught/.test(s)) assert.equal(p.caught, 2);
    assert.equal(w.insects.crickets.length, 0, 'what ran about is gone');
    assert.ok(!/ill|sick|dead|starv|abandon|lonely/.test(s));
  }
  assert.ok(all.size > 7, `${all.size} different ones`);
});

test('it notices them, says it once, and reports that they have returned', () => {
  const m = back(6, 3); assert.equal(w.greeted.length, 1); run(m, 1); assert.equal(w.said.length, 0); run(m, 3);
  assert.equal(w.said.length, 1); assert.deepEqual(w.told, ['returned']); run(m, 3); assert.equal(w.said.length, 1);
  const night = back(6, 3, () => {w.app.hours = 23; w.b.night = true;}); assert.equal(w.greeted.length, 0, 'asleep'); run(night, 3); assert.equal(w.said.length, 1); assert.equal(w.brain.mode, 'sleep');
});

test('after weeks it is hungry and glad of food, and never worse', () => {
  for (const hours of [24 * 7, 24 * 90, 24 * 3650]) {
    const m = back(hours, 11), {needs} = w.b; assert.ok(needs.hungry > .9 && needs.hungry <= 1); assert.equal(needs.fatigue, 0); assert.ok(needs.thirst <= .3); assert.ok(m.past!.hungry <= 1);
    // It takes more before it has had enough, and then it is as any other.
    let bites = 0; while (needs.greens > .06 && bites < 50) {needs.graze(); bites++;}
    assert.ok(bites > 7 && bites < 16, `${bites} mouthfuls`); for (let i = 0; i < 80; i++) needs.graze(); assert.equal(needs.hungry, 0);
  }
  const m = back(.5, 11); assert.equal(w.b.needs.hungry, 0); assert.ok(m.past!.left > .5);
});

test('first visit, empty or damaged store, a trust or a picture asked for: nothing happens', () => {
  const state = () => JSON.stringify([I.x, I.z, I.heading, w.brain.mode, w.dish.remaining, w.b.needs]), now = clock();
  const bad = [undefined, '', '{', 'null', '7', '[]', JSON.stringify({at: 'x'}), JSON.stringify(left({greens: 4})), JSON.stringify({...left(), hungry: undefined}), JSON.stringify(left({at: now + 9 * HOUR})), JSON.stringify(left({at: now - .2 * HOUR}))];
  const check = (stored: string | undefined, query: string) => {
    w.fresh(); kept.clear(); if (stored !== undefined) kept.set(KEY, stored); const was = state(), m = new Meanwhile(w.app, new URLSearchParams(query)); (m as any).mark();
    assert.equal(state(), was, `${stored} ${query}`); assert.equal(w.falls.length, 0); assert.equal(m.past, null); m.before(1 / 60); m.before(3); assert.equal(w.said.length, 0); assert.deepEqual(w.told, []); return m;
  };
  for (const stored of bad) check(stored, '');
  for (const query of ['trust=.4', 'sim=5', 'capture=1', 'frames=3', 'film=1', 'shed=.5', 'layout=ledge:.34', 'journal=new']) {check(JSON.stringify(left()), query); assert.equal(kept.get(KEY), JSON.stringify(left({at: JSON.parse(kept.get(KEY)!).at})), 'and nothing is kept');}
  // Asked for by its address, it reads and keeps nothing either.
  kept.clear(); kept.set(KEY, 'mine'); const m = back(5, 2); for (const f of Object.values(heard).flat()) void f; run(m, 2); assert.equal(kept.get(KEY), 'mine');
});

test('what is kept on leaving is what is found on coming back', () => {
  w.fresh(); kept.clear(); for (const k in heard) heard[k] = [];
  new Meanwhile(w.app, new URLSearchParams('')); w.dish.eatenDownTo(20, w.dish.centre); w.b.needs.hungry = .25; heard.pagehide.forEach(f => f());
  const was = JSON.parse(kept.get(KEY)!) as Left; assert.ok(Math.abs(was.greens - 20 / w.dish.capacity) < .006); assert.equal(was.hungry, .25); assert.ok(Math.abs(was.x - I.x) < .006); assert.ok(kept.get(KEY)!.length < 160);
  const later = (h: number) => {w.fresh(); Date.now = () => was.at + h * HOUR; try {const m = new Meanwhile(w.app, new URLSearchParams('')); (m as any).mark(); return m;} finally {Date.now = clock;}};
  const a = later(2), first = JSON.stringify([a.past, I.x, I.z]); assert.ok(a.past!.left <= was.greens && a.past!.hours > 1.99); const b = later(2); assert.equal(JSON.stringify([b.past, I.x, I.z]), first, 'the same past, however often it is looked at');
  // It is not where it was left.
  for (let s = 1; s < 14; s++) {
    kept.set(KEY, JSON.stringify(left({x: .1, z: .37, seed: s, at: clock() - 3 * HOUR}))); w.fresh(); const m = new Meanwhile(w.app, new URLSearchParams('')); (m as any).mark();
    if (m.past!.end !== 'ledge') assert.ok(Math.hypot(I.x - .1, I.z - .37) > .12, `${m.past!.end} ${I.x} ${I.z}`);
  }
});

test('a page left open in the background: a dissolve, then the same; and what stands in the case keeps it where it is', () => {
  const later = (change: () => void) => {
    w.fresh(); kept.clear(); const m = new Meanwhile(w.app, new URLSearchParams('')); (w.app.poseInterpolation = {jump() {}}); m.before(1 / 60); change(); const at = [I.x, I.z];
    Date.now = () => clock() + 8 * HOUR; try {m.before(1 / 60);} finally {Date.now = clock;} (m as any).seen = clock(); (m as any).mark(); return {m, moved: Math.hypot(I.x - at[0], I.z - at[1])};
  };
  const a = later(() => {}); assert.equal(w.told[0], 'dissolve 1100'); assert.ok(a.m.past!.end); assert.ok(w.falls.length > 5); assert.ok(w.dish.remaining < w.dish.capacity * .5, `${w.dish.remaining}`);
  for (const [name, hold] of Object.entries({stage: () => {w.app.stage.owner = {};}, hand: () => {w.b.guide = {};}, asleep: () => {w.b.found(w.b.haunts.hide, 'sleep', 'Asleep');}})) {
    const {m, moved} = later(hold); assert.equal(moved, 0, name); assert.equal(m.past!.end, null); assert.equal(w.falls.length, 0); assert.match(tell(m.past!), /greens/); assert.ok(!/dug|came to|lay in/.test(tell(m.past!)));
  }
  // Nor on a page with a trust of its own.
  w.fresh(); const set = new Meanwhile(w.app, new URLSearchParams('trust=.4')); Date.now = () => clock() + 8 * HOUR; try {set.before(1 / 60);} finally {Date.now = clock;} assert.equal(set.past, null); assert.equal(w.dish.remaining, w.dish.capacity);
  // A ball stays, and nobody is put down on it.
  for (let s = 1; s < 12; s++) {const m = back(8, s, () => {w.insects.others.push({kind: 'ball', pos: new THREE.Vector3(.0, .1, .36)}, {kind: 'worm', pos: new THREE.Vector3(.3, .1, .3)});}); assert.equal(w.insects.others.length, 1); if (m.past!.end !== 'ledge') assert.ok(Math.hypot(I.x, I.z - .36) > .12, `${s} ${m.past!.end}`);}
  // Short pauses are none.
  w.fresh(); const m = new Meanwhile(w.app, new URLSearchParams('')); Date.now = () => clock() + .3 * HOUR; try {m.before(1 / 60);} finally {Date.now = clock;} assert.equal(m.past, null); assert.deepEqual(w.told, []);
});

test('the hollows of the case as it is set up are told as they always were', () => {
  const dug = (x: number, z: number) => tell({had: 0, left: 0, dug: {x, z, heading: 0}, caught: 0, hungry: 0, asleep: false, walks: [], end: 'hollow'} as any);
  for (const [x, z] of w.b.haunts.digs) assert.ok(dug(x, z).endsWith(x < -.36 ? 'near the warm ledge.' : x > .355 ? 'in front of the hide.' : z > .27 ? 'by the front glass.' : 'in the open sand.'), `${x},${z}: ${dug(x, z)}`);
});
