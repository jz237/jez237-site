import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {Notice} from '../lib/Notice';
import {Treats} from '../lib/Treats';
import {Tools, type Touch} from '../lib/Tools';
import {Trust} from '../lib/Trust';
import {FRONT, LEDGE} from '../lib/Layout';
import {habitat} from './locomotion-fixture';

/** A page of nothing but a canvas inside a window: enough for whoever listens to the pointer. An event goes down to the canvas past the window and up again, and stops where it is stopped. */
function page() {
  const heard: {on: 'window' | 'canvas'; type: string; capture: boolean; f: (e: any) => void}[] = [];
  const listen = (on: 'window' | 'canvas') => (type: string, f: (e: any) => void, o?: {capture?: boolean}) => void heard.push({on, type, f, capture: !!o?.capture});
  const canvas = {addEventListener: listen('canvas'), getBoundingClientRect: () => ({left: 0, top: 0, width: 800, height: 500}), clientHeight: 500, style: {}} as unknown as HTMLElement;
  const g = globalThis as any, before = {addEventListener: g.addEventListener, document: g.document, matchMedia: g.matchMedia};
  Object.assign(g, {addEventListener: listen('window'), document: {querySelector: () => null, querySelectorAll: () => []}, matchMedia: () => ({matches: false})});
  const send = (type: string, x: number, y: number, more = {}) => {
    let on = true; const e = {type, target: canvas, clientX: x, clientY: y, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, buttons: type === 'pointerdown' ? 1 : 0, preventDefault() {}, stopImmediatePropagation() {on = false;}, ...more};
    for (const [where, capture] of [['window', true], ['canvas', true], ['canvas', false], ['window', false]] as const) for (const h of heard) if (on && h.on === where && h.capture === capture && h.type === type) h.f(e);
  };
  return {canvas, send, done: () => Object.assign(g, before)};
}

function visit(level = .6) {
  const p = page(), h = habitat(), b = h.brain as any, said: string[] = [], camera = new THREE.PerspectiveCamera(33, 1.6, .01, 30);
  camera.position.set(0, .6, 3); camera.lookAt(0, .2, 0); camera.updateMatrixWorld();
  b.mode = 'idle'; b.modeT = 5; b.bodyTemp = .6; b.trust = level;
  const quiet = new Proxy({}, {get: () => () => {}}), others: any[] = [];
  const app: any = {...h, scene: new THREE.Scene(), camera, renderer: {domElement: p.canvas}, trust: Object.assign(new Trust(null), {level}), tools: new Tools(), sound: quiet, raised: new THREE.Vector3(), time: 0,
    insects: {crickets: [], others}, habitat: {panes: {children: [0, 0, {position: new THREE.Vector3(), scale: new THREE.Vector3(1, 1, 1)}]}}, watching: {mode: null, up: [] as number[], released(id: number) {this.up.push(id);}}, view: {guest: null}, say: (t: string) => said.push(t), compile: async () => {}};
  const notice = app.notice = new Notice(app), treats = new Treats(app);
  return {...p, app, b, said, notice: notice as any, treats: treats as any};
}

test('after the ball has been tapped the dragon still follows the pointer', () => {
  const v = visit();
  try {
    const at = new THREE.Vector3(.1, .1, .3), px = at.clone().project(v.app.camera), x = (px.x + 1) * 400, y = (1 - px.y) * 250, flicked: number[] = [];
    v.treats.ball = {body: {at, r: .016}, flick: (...a: number[]) => flicked.push(...a)};
    v.send('pointermove', 100, 100); const first = v.notice.spot.clone();
    v.send('pointerdown', x, y); v.send('pointerup', x, y); assert.ok(flicked.length, 'the ball was hit'); assert.equal(v.app.watching.up.length, 1, 'the camera hears that the finger is up');
    v.send('pointermove', 600, 200); assert.ok(v.notice.spot.distanceTo(first) > .5, 'the hand has moved');
    // Even if the end of a press was never heard, the next move without a button makes up for it.
    v.send('pointerdown', 300, 100, {pointerId: 1}); v.send('pointermove', 700, 300); assert.ok(Math.abs(v.notice.spot.x - .75) < 1e-9);
  } finally {v.done();}
});

test('a second finger makes a pinch of what began on the ball', () => {
  const v = visit(), handed: number[] = []; v.app.pinch = (e: PointerEvent) => handed.push(e.clientX);
  try {
    const at = new THREE.Vector3(.1, .1, .3), px = at.clone().project(v.app.camera), x = (px.x + 1) * 400, y = (1 - px.y) * 250, flicked: number[] = [];
    v.treats.ball = {body: {at, r: .016}, flick: (...a: number[]) => flicked.push(...a)};
    const finger = {pointerType: 'touch', pointerId: 5};
    v.send('pointerdown', x, y, finger); v.send('pointermove', x + 3, y, {...finger, buttons: 1}); v.send('pointerdown', x + 80, y, {...finger, pointerId: 6, isPrimary: false});
    assert.deepEqual(handed, [x + 3]); v.send('pointerup', x + 40, y, finger); assert.equal(flicked.length, 0, 'no flick at the end of it');
  } finally {v.done();}
});

test('a tap strokes the dragon and says what came of it, but not through its own eyes', () => {
  const v = visit(.6), {snout} = v.app.rig, tap = () => v.notice.tap({ray: {ray: new THREE.Ray(snout.clone().add(new THREE.Vector3(0, 0, 1)), new THREE.Vector3(0, 0, -1))}, point: null} as unknown as Touch);
  try {
    v.app.watching.mode = 'eye'; tap(); assert.equal(v.app.trust.level, .6); assert.deepEqual(v.said, []);
    v.app.watching.mode = null; tap(); assert.ok(v.app.trust.level > .6); assert.match(v.said.at(-1)!, /trusts you a little more/);
    v.b.mode = 'idle'; tap(); assert.equal(v.said.at(-1), 'The dragon closes its eyes.', 'the same again soon counts no more');
    v.b.mode = 'sleep'; tap(); assert.match(v.said.at(-1)!, /asleep/);
  } finally {v.done();}
  const w = visit(.1); try {w.notice.stroke(); assert.match(w.said.at(-1)!, /ducks/); assert.ok(w.app.trust.level <= .1); assert.ok(!w.app.trust.strokes);} finally {w.done();}
  // What the page says of strokes and what the dragon makes of them agree at the border.
  const u = visit(.331); try {assert.ok(u.app.trust.strokes); u.notice.stroke(); assert.match(u.said.at(-1)!, /closes its eyes/);} finally {u.done();}
});

test('what is dropped in is announced as the dragon will take it', () => {
  const v = visit(), {needs} = v.b;
  try {
    const say = (kind = 'cricket') => {v.treats.announce(kind); return v.said.at(-1)!;};
    Object.assign(needs, {satiety: .3, prey: 1, fatigue: 0}); assert.match(say(), /stalk and strike/); assert.match(say('hornworm'), /takes its time/);
    needs.satiety = .95; for (const kind of ['cricket', 'hornworm', 'roach', 'blueberry']) assert.match(say(kind), /is full/);
    assert.match(v.notice.standing(), /full/); needs.satiety = .5; needs.preySated = true; assert.match(say(), /is full/);
    v.b.night = true; assert.match(say('blueberry'), /^A blueberry drops in\. The dragon is asleep/);
  } finally {v.done();}
});

test('a berry for a dragon on its ledge falls where it can get at it, and one it cannot reach makes room for the next', () => {
  const v = visit(), I = v.app.rig.inputs, drops: THREE.Vector3[] = [];
  try {
    v.app.besideHead = (at: THREE.Vector3 | null) => {if (at) drops.push(at.clone()); return at && v.app.nav.nearestWalkable(at.x, at.z, v.app.nav.mainRegion);};
    v.treats.look = () => {throw Error('far enough');};
    I.x = LEDGE.x; I.z = LEDGE.z; v.app.rig.reset(); assert.ok(v.treats.perched);
    for (let i = 0; i < 20; i++) assert.throws(() => v.treats.drop('blueberry'), /far enough/);
    assert.equal(drops.length, 20); for (const p of drops) assert.ok(v.app.nav.reachable(p.x, p.z) && p.z < FRONT - .25 && v.app.surface.heightAt(p.x, p.z) < .09, `${p.x} ${p.z}`);
    const lost: any = {kind: 'blueberry', caught: false, eaten: false}, near: any = {kind: 'blueberry', caught: false, eaten: false}; v.app.insects.others.push(lost, near);
    v.treats.lost.set(lost, 10); v.app.time = 30; v.treats.clearLost(); assert.ok(!lost.eaten, 'not at once'); v.app.time = 41; v.treats.clearLost(); assert.ok(lost.eaten && !near.eaten);
  } finally {v.done();}
});
