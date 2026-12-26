import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {habitat} from './locomotion-fixture';
import {Trust} from '../lib/Trust';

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

test('trust grows with meals, falls with frights, fades slowly and is remembered', () => {
  let now = 1e12; const kept = new Map<string, string>();
  const store = {getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v)}, open = () => new Trust(store, () => now);
  const a = open(), stages: string[] = []; a.onStage = s => stages.push(s); assert.equal(a.stage, 'Wary');
  for (let i = 0; i < 9; i++) {a.feel('fed'); now += 6e4;}
  assert.deepEqual(stages, ['Curious', 'At ease', 'Trusting']);
  a.feel('startled'); a.feel('startled'); assert.ok(Math.abs(a.level - .88) < 1e-9, 'one fright at a time');
  a.save(); now += 10 * 864e5; const b = open(); assert.ok(Math.abs(b.level - .68) < 1e-6); assert.equal(b.stage, 'At ease');
  kept.set('bearded-dragon-trust', '{oops'); assert.equal(open().stage, 'Wary');
  assert.equal(new Trust(null).level, .1);
  assert.doesNotThrow(() => {const t = new Trust({getItem() {throw Error();}, setItem() {throw Error();}}); t.feel('fed'); t.save();});
});
