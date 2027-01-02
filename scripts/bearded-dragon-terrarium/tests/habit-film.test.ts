import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {habitat} from './locomotion-fixture';
import {hide, sand, type Place} from './places';
import {Director} from '../lib/Director';
import type {Habit} from '../lib/Habits';
import {Notebook, fits} from '../lib/Journal';
import {MOMENTS} from '../lib/JournalNotes';
import {Kept} from '../lib/Kept';
import {type Eye, clarity, sightings} from '../lib/Sightings';
import {Sightlines} from '../lib/Sightlines';
import {TANK} from '../lib/Case';
import {mulberry32} from '../lib/Textures';
import {View} from '../lib/View';
import {Watching} from '../lib/Watching';

const DT = 1 / 60, ALL: Habit[] = ['yawn', 'sneeze', 'stretch', 'scratch', 'wipe'];
const seeded = (seed: number, run: () => void) => {const was = Math.random; Math.random = mulberry32(seed); try {run();} finally {Math.random = was;}};
/** At rest and warm: on the ledge, or at a place on the sand. */
function resting(from?: Place, heading = 0) {
  const a = habitat(), b = a.brain as any; b.heat = 1; b.bodyTemp = .6; b.habits.wait = 1e9;
  if (from) {Object.assign(a.rig.inputs, {x: from[0], z: from[1], heading, clearance: .95, chestLift: .15, headPitch: .05}); a.rig.reset(); b.setMode('idle', 'Watching'); b.holdFor = 1e9;}
  for (let i = 0; i < 190; i++) b.update(DT);
  const home = new View(new THREE.PerspectiveCamera(33, 1.6, .004, 30), new THREE.Vector3()); home.begin(0); home.fit(1280, 800);
  const sight = new Sightlines(a.surface), limbs = a.rig.model.data.limbs, paw = (side: number, kind: string) => new THREE.Vector3().setFromMatrixPosition(a.rig.model.bones[limbs.find((l: any) => l.side === side && l.kind === kind)!.bones.hand].matrix);
  return {...a, b, sight, paw, direct: (seed: number, wild?: () => boolean) => new Director({surface: a.surface, sight, rig: a.rig as any, act: () => b.act, prey: () => b.prey, way: () => b.path.slice(b.pathI), crickets: () => [], home: (p, t) => home.home(p, t), habit: () => b.habits.now, wild}, seed)};
}
/** It is going to do this in so many seconds. */
const soon = (b: any, what: Habit, wait = 1.3) => {b.habits.next = what; b.habits.wait = wait;};

test('it can be told a moment before what it will do, on which side and where; asking changes nothing', () => {
  for (const what of ALL) for (const seed of [1, 2]) seeded(seed, () => {
    const {b, paw} = resting(sand(0, .3), seed * 2); b.habits.seed = seed * 999; soon(b, what, 1.5); let told: any = null, lead = 0, near = Infinity;
    for (let i = 0; i < 600 && !b.habits.doing; i++) {const n = b.habits.now; if (n) {told ??= n; assert.ok(n.t <= 0 && n.what === what && n.side === told.side); lead += DT;} b.update(DT);}
    assert.equal(b.habits.doing, what); assert.ok(lead > 1.2 && lead < 1.4, `${lead}`);
    if (!told.paw) return; assert.equal(told.side, b.habits.side);
    while (b.habits.doing) {b.update(DT); near = Math.min(near, paw(told.side, what === 'wipe' ? 'front' : 'hind').distanceTo(told.paw));}
    assert.ok(near < .016, `${what}: ${(near * 1000).toFixed(0)} mm from where it works`);
  });
  // Fifty seconds with one after another, once asked at every step and once not at all.
  const run = (ask: boolean) => {let trace = '', begun = 0, was = false; seeded(4, () => {const {b, rig} = resting(); b.habits.shuffle(3); for (let i = 0; i < 3000; i++) {if (!b.habits.doing) b.habits.wait = Math.min(b.habits.wait, 3); if (ask) b.habits.now; b.update(DT); if (b.habits.doing && !was) begun++; was = !!b.habits.doing; if (i % 60 === 0) trace += [rig.snout.x, rig.snout.z, b.habits.wait, b.holdFor, b.baskFor, b.habits.doing].join();}}); assert.ok(begun >= 4, `${begun}`); return trace;};
  assert.equal(run(true), run(false));
});

/** Where its face is, the part of the skull between the eyes. */
const face = (a: any) => a.rig.spinePoints()[0].clone().lerp(a.rig.snout, .5);
const cases: [string, Place | undefined, number][] = [['on the ledge', undefined, 0], ['on the sand', sand(0, .3), .5], ['facing away', sand(-.15, .35), 1.6], ['in the corner', sand(.8, .2), 5.6], ['before the glass', sand(-.3, .14), 3.3]];
const screens: [string, number][] = [['wide', 1.6], ['tall', 390 / 844]];
test('the film is there when a habit begins, shows what it is about, and stays to the end, on a wide and on a tall screen', {timeout: 100000}, t => {
  for (const [place, from, heading] of cases) for (const [k, what] of ALL.entries()) seeded(k + 5, () => {
    const a = resting(from, heading), {b, rig, sight} = a, p = new THREE.Vector3();
    // The same animal is filmed for both screens at once.
    const films = screens.map(([name, aspect]) => ({label: `${what} ${place}, ${name}`, aspect, d: a.direct(k * 7 + 3), cam: new THREE.PerspectiveCamera(33, aspect, .004, 30), cut: NaN, shown: 0, of: 0, cuts: 0, size: 0, shot: ''}));
    for (const {d} of films) d.start(); for (let i = 0; i < 200; i++) {b.update(DT); for (const {d, aspect} of films) d.step(DT, aspect);}
    b.habits.seed = k * 77 + 5; soon(b, what); let began = 0, over = 0;
    for (let i = 0; i < 60 * 14 && over < .9; i++) {
      b.update(DT); const turns = films.map(({d, aspect}) => d.step(DT, aspect)), {doing, now} = b.habits; for (const {d} of films) d.shown.position.toArray().forEach(x => assert.ok(Number.isFinite(x)));
      if (doing && doing !== what || began && now && now.what !== what) break; if (doing) began += DT; else if (began) over += DT; else if (!now) continue;
      for (const [n, f] of films.entries()) {
        const {d, cam, aspect, label} = f;
        if (turns[n]) {f.cuts++; if (Number.isNaN(f.cut)) f.cut = began || now.t; f.shot = d.shot!.kind.name;}
        if (!f.shot) continue; assert.ok(f.shot.startsWith(what), `${label} is shown by ${f.shot}`);
        const {position} = d.shown; if (Math.abs(position.x) < TANK.w / 2 && position.z < TANK.d / 2) assert.ok(position.y > a.surface.groundAt(position.x, position.z) + .003 && !a.surface.tailContacts.overlapsSolid(position, .002), `${label}: camera in something`);
        const dig = rig.digging, jaw = rig.inputs.jaw, high = what === 'yawn' ? jaw > 1.1 : what === 'sneeze' ? began > .5 && began < 1.5 : what === 'stretch' ? !!dig && dig.phase > .4 && dig.phase < .72 : !!dig && dig.stroke > 1 && dig.phase < 1;
        if (!high) continue;
        cam.position.copy(position); cam.quaternion.copy(d.shown.quaternion); cam.fov = d.shown.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
        const seen = (q: THREE.Vector3) => {p.copy(q).project(cam); return p.z < 1 && Math.abs(p.x) < .99 && Math.abs(p.y) < .96 && sight.sees(position, q);};
        const about = what === 'yawn' ? [face(a), rig.mouth] : what === 'sneeze' ? [face(a), rig.snout] : what === 'wipe' ? [face(a), a.paw(b.habits.side, 'front')] : [a.paw(b.habits.side, 'hind')];
        f.of++; if (about.every(seen)) f.shown++;
        // Ten centimetres of it, in shares of the picture's width.
        f.size += .10 / (2 * position.distanceTo(about[0]) * Math.tan(cam.fov * Math.PI / 360) * aspect);
      }
    }
    for (const {label, cut, cuts, shown, of, shot, size: all} of films) {const size = all / of;
      assert.ok(began > 1.8, `${label} ran`); assert.ok(cut <= .25, `${label}: first shown ${cut} s after it began`); assert.ok(cuts <= 2, `${label}: ${cuts} cuts`);
      assert.ok(shown / of > .9, `${label}: seen ${(100 * shown / of).toFixed(0)} % of the time by ${shot}`); assert.ok(size > .32 && size < 1.15, `${label}: ten centimetres are ${size.toFixed(2)} of the width`);
      t.diagnostic(`${label}: ${shot} at ${cut.toFixed(2)} s, seen ${(100 * shown / of).toFixed(0)} %, size ${size.toFixed(2)}`);
    }
    // The film goes on with something else.
    for (let i = 0; i < 60 * 4; i++) {b.update(DT); for (const {d, aspect} of films) d.step(DT, aspect);} for (const {d, label} of films) assert.ok(b.habits.now || !d.shot!.kind.name.startsWith(what), label);
  });
});

test('begun without a word, or while the film is only starting, it is shown all the same; still pictures too', () => {
  for (const what of ALL) for (const calm of [false, true]) seeded(3, () => {
    const {b, direct} = resting(sand(.1, .3), 2.5), d = direct(5); d.calm = calm; d.start(); d.step(DT, 1.6); for (let i = 0; i < 90; i++) {b.update(DT); d.step(DT, 1.6);}
    assert.ok(b.habits.begin(what)); for (let i = 0; i < 20; i++) {b.update(DT); d.step(DT, 1.6);} assert.ok(d.shot!.kind.name.startsWith(what), `${what}: ${d.shot!.kind.name}`);
    const at = d.shown.position.clone(); for (let i = 0; i < 40; i++) {b.update(DT); d.step(DT, 1.6);} if (calm) assert.ok(at.distanceTo(d.shown.position) < 1e-9);
    d.start(); d.step(DT, 1.6); assert.ok(what === 'sneeze' || d.shot!.kind.name.startsWith(what), `${what}: begins with ${d.shot!.kind.name}`);
  });
});

test('a yawn in the hide is filmed in there, and prey ends the picture of a habit at once', () => seeded(8, () => {
  const {b, direct} = resting(hide(0, .05), Math.PI / 2), d = direct(2); d.start(); for (let i = 0; i < 60; i++) {b.update(DT); d.step(DT, 1.6);}
  assert.ok(b.habits.begin('yawn')); for (let i = 0; i < 90; i++) {b.update(DT); d.step(DT, 1.6);} assert.ok(d.shown.position.toArray().every(Number.isFinite));
  const c = resting(sand(0, .3), .5), e = c.direct(3); e.start(); e.step(DT, 1.6); assert.ok(c.b.habits.begin('stretch')); for (let i = 0; i < 120; i++) {c.b.update(DT); e.step(DT, 1.6);}
  assert.equal(e.shot!.kind.for.stretch !== undefined, true); c.b.goTo(.4, .2, 'idle'); let wait = 0; for (; wait < 400 && e.shot!.kind.for.stretch; wait++) {c.b.update(DT); e.step(DT, 1.6);} assert.ok(wait < 200, `${wait}`);
}));

test('the first lightning of each storm finds the whole case in the picture, for some seconds; a hunt goes on', () => {
  for (const [seed, aspect] of [[1, 1.6], [2, 390 / 844]]) seeded(seed, () => {
    const {b, direct} = resting(seed % 2 ? undefined : sand(0, .3), .5); let wild = false; const d = direct(seed, () => wild); d.start();
    const go = (secs: number) => {let of = 0; for (let i = 0; i < secs * 60; i++) {b.update(DT); d.step(DT, aspect); of += +(d.shot!.kind.name === 'case');} return of / secs / 60;};
    for (const _ of [1, 2]) {go(9); wild = true; go(2.7); assert.equal(go(3), 1); const more = go(16); assert.ok(more < .8, `${more}`); wild = false;}
  });
  seeded(5, () => {const {b, direct} = resting(sand(0, .3), .5), d = direct(5, () => true), act = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(b), 'act'); assert.ok(act); d.start(); d.step(DT, 1.6); Object.defineProperty(b, 'act', {get: () => 'hunt:chase'});
    let other = false; for (let i = 0; i < 900 && !other; i++) {b.update(DT); d.step(DT, 1.6); other ||= d.shot!.kind.name !== 'case';} assert.ok(other);});
});

/** The part of the film that decides when it begins, without a page: as the visitor left it. */
function waiting(a: ReturnType<typeof resting>, more: Record<string, unknown> = {}) {
  const g = globalThis as any, had = g.document; let menu = false, entered = 0;
  const body = {classList: {contains: () => true}}; g.document = {querySelector: () => menu ? {} : null, hidden: false, body, getElementById: () => null};
  const view = {guest: null as unknown, mode: 'home', offered: null as number | null}, tools = {active: null as unknown}, w: any = Object.assign(Object.create(Watching.prototype), {app: {view, tools, brain: a.b, raised: new THREE.Vector3()}, mode: null, never: false, auto: true, still: {matches: false}, dragging: null, down: new Set(), idle: 8, last: performance.now(), ...more});
  w.enter = () => {entered++; w.mode = 'film';};
  return {w, view, tools, menu: (on: boolean) => {menu = on;}, entered: () => entered, done: () => {g.document = had;}};
}
test('the film comes in for a habit when nobody is at it, and never takes the view from somebody who is', () => seeded(6, () => {
  const a = resting(sand(0, .3), .5), {b} = a; soon(b, 'yawn', 1);
  const tries: [string, number, (h: ReturnType<typeof waiting>) => void][] = [['left alone', 1, () => {}], ['touched lately', 0, h => {h.w.idle = 3;}], ['a menu is open', 0, h => h.menu(true)], ['a thing in hand', 0, h => {h.tools.active = {};}], ['hands held in', 0, h => {h.view.offered = .1;}],
    ['a view of their own', 0, h => {h.view.mode = 'free';}], ['following', 0, h => {h.view.mode = 'follow';}], ['the opening or a replay is shown', 0, h => {h.view.guest = {};}], ['a finger is down', 0, h => {h.w.down.add(1);}], ['switched off', 0, h => {h.w.never = true;}],
    ['no moves wanted', 0, h => {h.w.still = {matches: true};}], ['a page for a script', 0, h => {h.w.auto = false;}]];
  for (const [name, times, set] of tries) {const h = waiting(a); try {set(h); h.w.before(); h.w.before(); assert.equal(h.entered(), times, name);} finally {h.done();}}
  // Too late for the best of it, or nothing at all to be seen.
  const h = waiting(a); try {b.habits.wait = 5; h.w.before(); assert.equal(h.entered(), 0); assert.ok(b.habits.begin('sneeze')); b.habits.t = .8; h.w.before(); assert.equal(h.entered(), 0);} finally {h.done();}
}));

test('the journal notes each of them at its best instant, with what it is about in sight, and not from the wrong side', () => {
  const raised = new THREE.Vector3();
  for (const what of ALL) for (const good of [true, false]) seeded(9, () => {
    const a = resting(sand(0, .3), .2), {b, rig, surface, paw} = a, book = new Notebook(null), cam = new THREE.PerspectiveCamera(33, 1.6, .01, 30); assert.ok(b.habits.begin(what));
    // From the side on which the paw works, a little from the front; or from the other one, low down.
    const h = rig.inputs.heading, side = b.habits.side * (good ? 1 : -1), fwd = new THREE.Vector3(Math.cos(h), 0, -Math.sin(h)), out = new THREE.Vector3(-fwd.z, 0, fwd.x).multiplyScalar(side), at = rig.spinePoints()[1].clone();
    cam.position.copy(at).addScaledVector(out, .5).addScaledVector(fwd, what === 'stretch' ? -.15 : good ? .2 : .03); cam.position.y += good ? .12 : .02; cam.lookAt(at); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    const eye: Eye = {camera: cam, width: 1280, height: 800, sees: (p, q) => surface.visibleFrom(p, q), open: () => true}; let n = 0;
    for (let i = 0; i < 60 * 12 && b.habits.doing; i++) {
      b.update(DT); const f = book.look({brain: b, raised}, eye, 100 + i * DT); if (!f) continue;
      assert.equal(f.it.moment, what); if (!f.picture) continue; n++; const t = b.habits.t, d = rig.digging; book.note(what, f.good, 100 + i * DT);
      if (what === 'yawn') assert.ok(rig.inputs.jaw > 1.05, `jaws ${rig.inputs.jaw}`); if (what === 'sneeze') assert.ok(Math.min(Math.abs(t - .65), Math.abs(t - 1.35)) < .12, `${t}`);
      if (what === 'stretch') assert.ok(d!.phase > .35 && d!.phase < .78); if (what === 'scratch' || what === 'wipe') {const off = paw(b.habits.side, what === 'wipe' ? 'front' : 'hind').distanceTo(b.habits.works); assert.ok(d!.stroke > 1 && off < .032, `${what} ${d!.stroke} ${d!.phase} ${off}`);};
    }
    if (good) assert.equal(n, 1, what); else if (what !== 'yawn' && what !== 'sneeze') assert.equal(n, 0, `${what} from behind its own body`);
  });
});

test('while it yawns no portrait of a basking dragon is taken', () => seeded(2, () => {
  const {b} = resting(); b.lampOnIt = 1; for (let i = 0; i < 300; i++) b.update(DT); assert.ok(sightings({brain: b, raised: new THREE.Vector3()}).some(s => s.moment === 'bask'));
  assert.ok(b.habits.begin('yawn')); for (let i = 0; i < 100; i++) b.update(DT); assert.deepEqual(sightings({brain: b, raised: new THREE.Vector3()}).map(s => s.moment), ['yawn']); void clarity;
}));

test('a journal begun before there were these pages is still good, and takes them', () => {
  const m = new Map<string, string>([['bearded-dragon-journal', '{"v":1,"begun":5,"seen":{"bask":{"at":7,"good":0.8},"moved":{"at":9,"good":0.5}}}']]), store = {getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k)};
  const book = new Notebook(new Kept('journal', store), () => 20); assert.deepEqual(book.notes, {v: 1, begun: 5, seen: {bask: {at: 7, good: .8}, moved: {at: 9, good: .5}}});
  for (const what of ALL) {assert.ok(MOMENTS.includes(what)); assert.ok(book.note(what, .5, 1));}
  const again = new Notebook(new Kept('journal', store)); assert.ok(fits(again.notes)); assert.equal(again.notes.begun, 5); assert.equal(again.order.length, 7); assert.equal(MOMENTS.length, 28);
});
