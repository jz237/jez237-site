import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {Album} from '../lib/Album';
import {Journal, Notebook, SIZE, fits} from '../lib/Journal';
import {MOMENTS, NOTES} from '../lib/JournalNotes';
import {Kept} from '../lib/Kept';
import {HIDE} from '../lib/Layout';
import {ASPECT, type Eye, clarity, frame, sightings} from '../lib/Sightings';
import {pane, visit} from './visitor';

/** Local storage of its own, and one that is full. */
test('it says whether it will be kept', () => {
  for (const [store, lasts] of [[box(), true], [box(true), false], [null, false]] as const) {const b = new Notebook(new Kept('journal', store as any)); assert.ok(b.lasting); b.note('bask', .8, 1); assert.equal(b.lasting, lasts);}
});
const box = (full = false) => {const m = new Map<string, string>(); return {m, getItem: (k: string) => m.get(k) ?? null, removeItem: (k: string) => void m.delete(k), setItem(k: string, v: string) {if (full) throw new Error('full'); m.set(k, v);}};};
/** Somebody before the case at `from`, looking at `to`. */
function look(h: ReturnType<typeof visit>, from: number[], to: THREE.Vector3, more: Partial<Eye> = {}): Eye {
  const camera = new THREE.PerspectiveCamera(33, 1.6, .01, 30); camera.position.set(from[0], from[1], from[2]); camera.lookAt(to); camera.updateMatrixWorld(); camera.updateProjectionMatrix();
  return {camera, width: 1280, height: 800, sees: (a, b) => h.surface.visibleFrom(a, b), open: () => true, ...more};
}
type Found = NonNullable<ReturnType<Notebook['look']>>;
/** Lets the dragon go on for so many seconds, somebody watching; what is found is noted, as the journal does. */
function watch(h: ReturnType<typeof visit>, book: Notebook, eye: Eye | (() => Eye), seconds: number, hand: THREE.Vector3 | null = null) {
  const found: (Found & {jaw: number; black: number})[] = [], scene = {brain: h.brain, raised: new THREE.Vector3()};
  for (let i = 0; i < seconds * 60; i++) {
    h.step(hand, false); const f = book.look(scene, typeof eye === 'function' ? eye() : eye, 100 + h.seconds());
    if (f) {found.push({...f, jaw: h.I.jaw, black: h.guest.black}); book.note(f.it.moment, f.picture ? f.good : 0, 100 + h.seconds());}
  }
  return found;
}

test('every moment has its page: a name, a few sentences, a hint, all in the calm voice', () => {
  const said = readFileSync(new URL('../lib/Moments.ts', import.meta.url), 'utf8'), all = [...said.slice(said.indexOf('type Moment'), said.indexOf("'moved';") + 8).matchAll(/'(\w+)'/g)].map(m => m[1]);
  assert.ok(all.length > 20); assert.deepEqual([...MOMENTS].sort(), all.sort());
  for (const m of MOMENTS) {
    const {name, text, hint} = NOTES[m], words = text.split(' ').length;
    assert.ok(name.length < 30, name); assert.ok(words >= 18 && words <= 52, `${m}: ${words} words`); assert.ok(hint.length < 125, `${m}: ${hint.length}`);
    assert.doesNotMatch(name + text + hint, /[!—]|\b(unlock|badge|points?|score|collect|achieve|congrat)/i, m); assert.match(text, /[.]$/); assert.match(hint, /[.]$/);
  }
});

test('an arm waved is noted while it is up, but not from behind a stone, from afar, from behind, or under a page', () => {
  const h = visit(3, {trust: .05, x: .1, z: .25, heading: 2.9});
  try {
    const at = h.rig.spinePoints()[1].clone(), front = [.1, .4, 1.4], store = box(), book = new Notebook(new Kept('journal', store), () => 1e12);
    const blind: [string, Eye][] = [['turned away', look(h, front, new THREE.Vector3(.1, .4, 3))], ['afar', look(h, [.1, 1, 9], at)], ['behind a page', look(h, front, at, {open: () => false})],
      ['a stone before it', look(h, front, at, {sees: () => false})], ['from behind', look(h, [1.6, .25, .7], at)]];
    const others = blind.map(([name, eye]) => ({name, eye, book: new Notebook(null)})), scene = {brain: h.brain, raised: new THREE.Vector3()};
    h.wait(1); assert.ok(h.b.wave()); let n = 0, high = 0, up = 0;
    let covered = 1; const paw = () => Math.max(...h.lizard.data.limbs.filter(l => l.kind === 'front').map(l => h.lizard.bones[l.bones.hand].matrix.elements[13])), low = paw();
    for (let i = 0; i < 60 * 6; i++) {
      h.step(null); high = Math.max(high, paw()); const time = h.seconds();
      for (const o of others) assert.equal(o.book.look(scene, o.eye, time), null, o.name);
      // Low behind its elbow the arm is before its head.
      const it = sightings(scene).find(s => s.moment === 'wave'); if (it) {const head = h.rig.snout.clone().lerp(h.rig.spinePoints()[0], .35), from = it.arm![1].clone().sub(head).setLength(.6).add(head); from.y = Math.max(from.y, .1); covered = Math.min(covered, clarity(it, scene, look(h, from.toArray(), at)));}
      const f = book.look(scene, look(h, front, at), time); if (!f) continue;
      assert.equal(f.it.moment, 'wave'); n++; up = paw(); assert.ok(f.picture && f.good > .3); book.note('wave', f.good, time);
    }
    assert.ok(covered < .45, `behind its arm ${covered}`); assert.equal(n, 1); assert.ok(up - low > .6 * (high - low), `the arm is ${up - low} of ${high - low} up`);
    assert.deepEqual(book.order, ['wave']); assert.ok(book.fresh.has('wave'));
    // It is kept, and found again.
    const again = new Notebook(new Kept('journal', store)); assert.deepEqual(again.notes, book.notes); assert.equal(again.fresh.size, 0);
  } finally {h.done();}
});

test('the black beard is noted when it is black and the mouth is open, a stroke when its eyes are shut', () => {
  const wary = visit(5, {trust: .05, x: .1, z: .25, heading: 2.9}), calm = visit(6, {trust: .95, x: .1, z: .25, heading: 2.9});
  try {
    const book = new Notebook(null), eye = () => look(wary, [.1, .4, 1.4], wary.rig.spinePoints()[1]); wary.wait(.5); let f: Found & {jaw: number; black: number} | undefined;
    for (let i = 0; i < 16 && !f; i++) {wary.guest.knock(pane(wary.rig.snout.x, .16)); f = watch(wary, book, eye, .6, pane(wary.rig.snout.x, .16)).find(x => x.it.moment === 'warning');}
    assert.ok(f?.picture, 'it was noted'); assert.ok(f.black > .6 && f.jaw > .2, `black ${f.black}, jaw ${f.jaw}`);
    calm.wait(.5); assert.equal(calm.guest.stroked(), 'calm'); const g = watch(calm, new Notebook(null), look(calm, [.1, .4, 1.4], calm.rig.snout.clone()), 5).find(x => x.it.moment === 'stroke');
    assert.ok(g?.picture); assert.ok(g.it.worth > .5);
  } finally {wary.done(); calm.done();}
});

test('the picture shows the head and what it is about, in the right shape, and hardly more than the visitor sees', () => {
  const h = visit(8, {x: HIDE.x - .3, z: .3, heading: 0});
  try {
    const raised = new THREE.Vector3(), scene = {brain: h.brain, raised};
    for (const [from, about] of [[[0, .4, 1.6], 'body'], [[.5, .3, .9], 'face'], [[-.4, .5, 1.2], 'hind'], [[HIDE.x - .25, .12, .62], 'body']] as const) for (const up of [0, .13]) {
      raised.y = up; const {camera} = look(h, [...from], h.rig.spinePoints()[1].clone().add(raised)), look2 = [h.rig.mouth.clone()], f = frame({moment: 'greens', worth: 1, about, look: about === 'hind' ? [] : look2}, scene, camera);
      assert.ok(Math.abs(f.w / f.h - ASPECT) < 1e-6); assert.ok(f.h <= 2 * 1.15 + 1e-9 && f.w <= 2 * 1.15 * camera.aspect + 1e-9);
      const inside = (p: THREE.Vector3) => {const q = p.clone().add(raised).project(camera), x = q.x * camera.aspect; return Math.abs(x - f.x) < f.w / 2 && Math.abs(q.y - f.y) < f.h / 2;};
      for (const p of about === 'hind' ? [h.rig.spinePoints()[4], h.rig.tailPoint(0)] : [h.rig.snout, h.rig.mouth]) assert.ok(inside(p), `${about} from ${from}`);
    }
  } finally {h.done();}
});

test('one good instant is waited for, but not for ever; a later picture must be clearly better', () => {
  const h = visit(9, {x: .1, z: .25, heading: 2.9});
  try {
    const book = new Notebook(null), scene = {brain: h.brain, raised: new THREE.Vector3()}, at = h.rig.spinePoints()[1].clone(), good = look(h, [-.1, .35, 1.1], at), poor = look(h, [1.2, .5, 1.9], at); let t = 50;
    const until = (eye: Eye, seconds: number) => {for (const end = t + seconds; t < end; t += 1 / 60) {const f = book.look(scene, eye, t); if (f) return f;} return null;};
    h.wait(.2); assert.equal(until(good, 1), null, 'nobody has reported anything');
    book.reported('moved', t); const from = t, first = until(poor, 20); assert.ok(first?.picture); assert.equal(first.it.moment, 'moved'); assert.ok(t - from > .5 && t - from < 6, `after ${t - from} s`);
    assert.ok(book.note('moved', first.good, t)); book.reported('moved', t); assert.equal(until(good, 5), null, 'not again at once');
    t += 30; book.reported('moved', t); assert.equal(until(poor, 5), null, 'no better'); const second = until(good, 5); assert.ok(second && second.good > first.good + .15);
    const {at: when} = book.notes.seen.moved!; assert.equal(book.note('moved', second.good, t), false); assert.equal(book.notes.seen.moved!.at, when, 'the day it was first seen stays');
    // Reported, but nobody could see it: it is not noted.
    book.reported('returned', t); assert.equal(until({...good, sees: () => false}, 400), null); assert.equal(until(good, 5), null); assert.ok(!book.notes.seen.returned);
  } finally {h.done();}
});

test('damaged notes are not used, a full or forbidden store changes nothing, and two windows write in one journal', async () => {
  for (const x of [null, 1, {}, {v: 2, begun: 1, seen: {}}, {v: 1, begun: 'x', seen: {}}, {v: 1, begun: 1, seen: []}, {v: 1, begun: 1, seen: {bask: null}}, {v: 1, begun: 1, seen: {bask: {at: 'x', good: 1}}}, {v: 1, begun: 1e300, seen: {}}, {v: 1, begun: 1, seen: {bask: {at: 1e300, good: 1}}}]) assert.ok(!fits(x), JSON.stringify(x));
  const odd = box(); odd.m.set('bearded-dragon-journal', '{"v":1,"begun":5,"seen":{"bask":{"at":7,"good":9},"flying":{"at":7,"good":1}}}'); assert.deepEqual(new Notebook(new Kept('journal', odd)).notes, {v: 1, begun: 5, seen: {bask: {at: 7, good: 1}}});
  const full = new Notebook(new Kept('journal', box(true)), () => 3); assert.ok(full.note('dig', .5, 1)); assert.deepEqual(full.order, ['dig']);
  const one = box(), a = new Notebook(new Kept('journal', one), () => 10); a.note('bask', .5, 1); const b = new Notebook(new Kept('journal', one), () => 20); b.note('dig', .4, 1); a.note('wave', .4, 1);
  assert.deepEqual(Object.keys(new Notebook(new Kept('journal', one)).notes.seen).sort(), ['bask', 'dig', 'wave']);
  a.anew(); assert.ok(a.empty); assert.equal(one.m.size, 0);
  // Without a data base the pictures last as long as the page.
  const album = new Album(true), picture = new Blob(['x'], {type: 'image/webp'}); assert.equal(await album.put('bask', picture), false); assert.equal(await album.get('bask'), picture); await album.clear(); assert.equal(await album.get('bask'), null);
});

test('in two windows: a journal thrown away in one stays away, a new one is taken over, and a picture counts once it is stored', async () => {
  const g = globalThis as any, was = g.addEventListener, ears: ((e: any) => void)[] = []; g.addEventListener = (what: string, f: any) => {if (what === 'storage') ears.push(f);};
  try {
    const one = box(), open = (at: number) => new Notebook(new Kept('journal', one), () => at), tell = (n: number) => ears[n]({key: 'bearded-dragon-journal'}), kept = () => JSON.parse(one.m.get('bearded-dragon-journal') ?? 'null');
    const a = open(10); a.note('bask', .5, 1); const b = open(20); let others = 0; b.onOther = () => {others++;}; b.note('bath', .5, 1); tell(0); assert.ok(a.notes.seen.bath);
    a.anew(); tell(1); assert.ok(b.empty); assert.equal(others, 1); b.note('drink', .4, 9); assert.deepEqual(Object.keys(kept().seen), ['drink']); tell(0); assert.deepEqual(a.order, ['drink']);
    // One that lay asleep meanwhile hears of it only when it wants to write.
    a.anew(); a.note('dig', .4, 1); b.note('wave', .4, 40); assert.deepEqual(Object.keys(kept().seen).sort(), ['dig', 'wave']); assert.equal(others, 2);
    a.note('hide', 0, 50); let stored!: (ok: boolean) => void; a.pictured('hide', .8, new Promise(r => {stored = r;})); assert.equal(a.notes.seen.hide!.good, .8); assert.equal(kept().seen.hide.good, 0); stored(true); await new Promise(r => setTimeout(r)); assert.equal(kept().seen.hide.good, .8);
  } finally {g.addEventListener = was;}
});

test('taking a picture leaves the view, the exposure and the marks as they were, even if it fails', () => {
  const g = globalThis as any, before = {document: g.document, location: g.location, addEventListener: g.addEventListener, matchMedia: g.matchMedia, innerWidth: g.innerWidth, innerHeight: g.innerHeight};
  Object.assign(g, {innerWidth: 1000, innerHeight: 500, location: {search: '?journal=new'}, addEventListener() {}, matchMedia: () => ({matches: false}), document: {getElementById: () => null, createElement: () => ({})}});
  const h = visit(2);
  try {
    const camera = new THREE.PerspectiveCamera(33, 2, .01, 30), settings = {grain: .03, vignette: .5, exposure: 1.1}, was = {...settings}, mark = {visible: true}, views: any[] = []; let fail = false; camera.updateProjectionMatrix();
    const app: any = {brain: h.brain, surface: h.surface, camera, moments: {listen() {}}, renderer: {domElement: {width: 2000, height: 1000}, getContext: () => ({isContextLost: () => false})}, post: {settings, taps: 11}, watching: {usual: {exposure: 1.1}}, notice: {marks: [mark]},
      draw() {views.push({...camera.view, mark: mark.visible, on: app.post.out?.viewport.clone()}); if (fail) throw new Error('lost');}};
    const j: any = new Journal(app), matrix = camera.projectionMatrix.clone();
    assert.ok(j.take({x: .4, y: -.2, w: .8, h: .6})); const [v] = views; assert.equal(v.mark, false);
    // The part asked for is in the middle of what is drawn, as large as it goes, and nothing else is copied.
    assert.ok(Math.abs(v.offsetX + v.width / 2 - 600) < 1e-6 && Math.abs(v.offsetY + v.height / 2 - 300) < 1e-6 && Math.abs(v.height - 150) < 1e-6 && Math.abs(v.width - 300) < 1e-6);
    assert.ok(Math.abs(v.on.w - SIZE.h) < 1e-9 && Math.abs(v.on.z / v.on.w - 2) < 1e-9 && v.on.y === 0 && Math.abs(v.on.x + v.on.z / 2 - SIZE.w / 2) < 1e-9);
    const same = () => {assert.deepEqual(settings, was); assert.ok(mark.visible); assert.ok(camera.projectionMatrix.equals(matrix)); assert.equal(j.busy, false); assert.equal(app.post.out, null);}; same();
    fail = true; assert.throws(() => j.take({x: 0, y: 0, w: .8, h: .6})); same();
    // Moved aside for the page, it is so afterwards too.
    fail = false; camera.setViewOffset(1000, 500, 80, 0, 1000, 500); matrix.copy(camera.projectionMatrix); j.take({x: 0, y: 0, w: .8, h: .6}); same();
  } finally {h.done(); Object.assign(g, before);}
});
