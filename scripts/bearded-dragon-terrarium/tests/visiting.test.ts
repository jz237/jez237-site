import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {habitat} from './locomotion-fixture';
import {Trust} from '../lib/Trust';
import {Kept, trying} from '../lib/Kept';

test('something put into the case is solid while it stands there, and leaves no trace', () => {
  const {surface, nav} = habitat(), x = .1, z = .3;
  const block = new THREE.Mesh(new THREE.BoxGeometry(.12, .05, .1), new THREE.MeshBasicMaterial()); block.position.set(x, .085, z);
  const map = [surface.height, surface.top, surface.normal, surface.kind, nav.cost, nav.region].map(a => a.slice()), main = nav.mainRegion;
  const paw = () => surface.cast(x, z, .2, {y: 0, normal: new THREE.Vector3()}).y;
  const eye = [new THREE.Vector3(x - .2, .09, z), new THREE.Vector3(x + .2, .09, z)] as const, floor = paw();
  assert.ok(surface.visibleFrom(...eye)); assert.ok(nav.lineClear(x - .2, z, x + .2, z, Infinity));
  surface.place(block); nav.reserve(block, {x0: x - .1, x1: x + .1, z0: z - .09, z1: z + .09}, () => Infinity);
  assert.ok(Math.abs(paw() - .11) < 1e-6); assert.ok(Math.abs(surface.heightAt(x, z) - .11) < 1e-6);
  assert.ok(surface.tailContacts.overlapsSolid(new THREE.Vector3(x, .09, z)));
  assert.ok(!surface.visibleFrom(...eye)); assert.ok(!nav.lineClear(x - .2, z, x + .2, z, Infinity));
  surface.sand.scoop({x: x - .1, z: z + .08}, {x: 1, z: 0}, 1);
  surface.remove(block); nav.release(block);
  surface.sand.relax(1e5, {x: 9, z: 9, r: 0}); surface.sand.relax(1e5, {x: 9, z: 9, r: 0});
  assert.equal(paw(), floor); assert.ok(!surface.tailContacts.overlapsSolid(new THREE.Vector3(x, .09, z))); assert.ok(surface.visibleFrom(...eye));
  assert.deepEqual([surface.height, surface.top, surface.normal, surface.kind, nav.cost, nav.region], map); assert.equal(nav.mainRegion, main);
});

test('a visit for trying something out reads and keeps nothing of the visitor, any other does', () => {
  const g = globalThis as any, was = ['location', 'localStorage'].map(k => [k, Object.getOwnPropertyDescriptor(g, k)] as const), kept = new Map<string, string>(), set = (k: string, value: unknown) => Object.defineProperty(g, k, {value, configurable: true, writable: true}); let asked = 0;
  set('localStorage', {getItem: (k: string) => {asked++; return kept.get(k) ?? null;}, setItem: (k: string, v: string) => {asked++; kept.set(k, v);}, removeItem: (k: string) => {asked++; kept.delete(k);}});
  try {
    const mine = JSON.stringify({level: .8, at: Date.now()}), visit = (search: string) => {
      set('location', {search}); kept.clear(); kept.set('bearded-dragon-trust', mine); kept.set('bearded-dragon-other', '7'); asked = 0;
      const t = new Trust(), k = new Kept<number>('other'), {level} = t, read = k.read(Number.isFinite); t.feel('fed'); t.save(); clearTimeout((t as any).saving); return {level, read, wrote: k.write(8), touched: kept.get('bearded-dragon-trust') !== mine || kept.get('bearded-dragon-other') !== '7'};
    };
    for (const q of ['?shed=.5', '?away=9', '?layout=ledge:.34', '?trust=.4', '?journal=new', '?hours=20&sim=5', '?frames=3', '?capture']) {assert.deepEqual(visit(q), {level: .1, read: null, wrote: false, touched: false}, q); assert.equal(asked, 0); assert.ok(trying());}
    for (const q of ['', '?clip=1', '?report', '?hours=22', '?quality=high']) {const v = visit(q); assert.ok(Math.abs(v.level - .8) < 1e-6 && v.read === 7 && v.wrote && v.touched, q);}
    // What brings a store of its own along, as tests do, uses it.
    set('location', {search: '?shed=.5'}); const own = new Map<string, string>(); assert.ok(new Kept<number>('x', {getItem: k => own.get(k) ?? null, setItem: (k, v) => void own.set(k, v), removeItem: k => void own.delete(k)}).write(1)); assert.equal(own.size, 1);
  } finally {for (const [k, d] of was) if (d) Object.defineProperty(g, k, d); else delete g[k];}
});

test('trust grows with meals, falls with frights, fades slowly and is remembered', () => {
  let now = 1e12; const kept = new Map<string, string>();
  const store = {getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v)}, open = () => new Trust(store, () => now);
  const a = open(), stages: string[] = []; a.onStage = s => stages.push(s); assert.equal(a.stage, 'Wary');
  for (let i = 0; i < 9; i++) {a.feel('fed'); now += 6e4;}
  assert.deepEqual(stages, ['Curious', 'At ease', 'Trusting']);
  a.feel('startled'); a.feel('startled'); assert.ok(Math.abs(a.level - .88) < 1e-9, 'one fright at a time');
  a.save(); now += 10 * 864e5; const b = open(); assert.ok(Math.abs(b.level - .68) < 1e-6); assert.equal(b.stage, 'At ease');
  // In two windows the one that met it last counts.
  const c = open(), d = open(); now += 1000; c.feel('fed'); c.save(); clearTimeout((c as any).saving); now += 1000; d.feel('fed'); assert.ok(Math.abs(d.level - .86) < 1e-6, `${d.level}`);
  kept.set('bearded-dragon-trust', '{oops'); assert.equal(open().stage, 'Wary');
  assert.equal(new Trust(null).level, .1);
  assert.doesNotThrow(() => {const t = new Trust({getItem() {throw Error();}, setItem() {throw Error();}}); t.feel('fed'); t.save();});
});
