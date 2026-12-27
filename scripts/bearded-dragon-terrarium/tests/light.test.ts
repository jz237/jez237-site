import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {TailContacts} from '../lib/TailContacts';
import {Footholds} from '../lib/Footholds';
import {desertPlanting} from '../lib/DesertPlants';
import {plantFlexFor} from '../lib/PlantFlex';
import {Dish} from '../lib/Dish';
import {Merged, type Part} from '../lib/Merged';
import {making, type Part as HandPart} from '../lib/HandWork';
import {atOnce} from '../lib/HandShape';
import {upright} from '../lib/PhotoWork';
import {cardName, middleAndSlow} from '../lib/Report';
import {groundHeight, MAX_GROUND_HEIGHT} from '../lib/Ground';
import {mulberry32, tileNoise} from '../lib/Textures';
import {TANK} from '../lib/Case';
import {habitat, hardscape} from './locomotion-fixture';

// Everything here was made cheaper for phones and must answer as it did before.

test('a tail that rests or drifts beside the stones meets them as one that remembers nothing', () => {
  const {hard} = hardscape(), make = () => new TailContacts(hard.map(h => h.mesh), groundHeight, MAX_GROUND_HEIGHT), exact = make(), quick = make();
  Object.assign(exact, {known: () => false});
  // Something visiting comes and goes meanwhile: nothing known of the room round it may outlast that.
  const guest = new THREE.Mesh(new THREE.BoxGeometry(.12, .10, .12, 6, 6, 6)); guest.position.set(.05, .1, .2); guest.updateMatrixWorld(true);
  const random = mulberry32(31), step = (by: number) => new THREE.Vector3(random() - .5, random() - .5, random() - .5).multiplyScalar(by), V = () => new THREE.Vector3();
  let touched = 0, clear = 0;
  for (let round = 0; round < 150; round++) {
    if (round % 30 === 10) for (const c of [exact, quick]) c.place(c.fit(guest));
    if (round % 30 === 20) for (const c of [exact, quick]) c.remove(guest);
    const by = round % 3 ? new THREE.Vector3((random() - .5) * (TANK.w - .1), .06 + random() * .2, (random() - .5) * (TANK.d - .1)) : guest.position.clone().add(step(.2)), a = by.clone(), b = by.clone().add(step(.08)), drift = round % 2 ? .0004 : .004;
    for (let i = 0; i < 40; i++) {
      a.add(step(drift)); b.add(step(drift)); (exact as unknown as {rounds: unknown[]}).rounds = [];
      const got = [exact, quick].map(c => {
        const p = a.clone(), q = b.clone(), n = V(), m = V(); c.beginStep();
        const hit = c.projectSegment(p, q, .006, .005, false, n, m, 3), u = a.clone(), one = c.projectPoint(b, u, .004, V());
        return [hit, one, c.touchesSolid, ...[p, q, n, m, u].flatMap(v => v.toArray())];
      });
      assert.deepEqual(got[1], got[0], `round ${round}, step ${i}`); if (got[0][0]) touched++;
      // What it calls clear without looking has to be so.
      if (quick.clear(a, .01)) {clear++; assert.equal(exact.projectPoint(a, a.clone(), .01, V()), false, `round ${round}, step ${i}: not clear`);}
    }
  }
  assert.ok(touched > 300 && clear > 1000, `${touched} touching, ${clear} clear`);
});

test('a paw looking for a better place again finds what a first look would, also when the sand has been dug', () => {
  const {surface, rig} = habitat(), foot = rig.legs[0].footprint, random = mulberry32(8);
  const forgetful = Object.create(surface, {version: {value: undefined}}) as typeof surface, quick = new Footholds(surface), slow = new Footholds(forgetful);
  let found = 0, differ = 0, last = '';
  for (let k = 0; k < 40; k++) {
    const x = (random() - .5) * (TANK.w - .2), z = (random() - .5) * (TANK.d - .16), wanted = new THREE.Vector3(x, surface.heightAt(x, z), z), heading = random() * 6;
    for (let again = 0; again < 4; again++) {
      if (again === 2) surface.sand.carve?.(x, z, .03, .008);
      const shoulder = wanted.clone().add(new THREE.Vector3(.01 + random() * .002, .05, random() * .002)), ask = (f: Footholds) => JSON.stringify(f.find(wanted, shoulder, .09, heading, 1, undefined, foot));
      const a = ask(quick), b = ask(slow); assert.equal(a, b, `place ${k}, look ${again}`); if (a !== 'null') found++; if (again && a !== last) differ++; last = a;
    }
  }
  assert.ok(found > 60, `${found} found`); assert.ok(differ > 5, `the ground or the shoulder made a difference ${differ} times`);
});

test('plants bend as far as when every step of every leaf is asked about, in a hundredth of the questions', () => {
  const contacts = new TailContacts(hardscape().hard.map(h => h.mesh).filter(m => m.name !== 'cactus-post'), () => -Infinity, -Infinity), limits: number[][] = [], asked = [0, 0];
  for (const way of [0, 1]) limits.push(desertPlanting().flatMap(g => {
    const f = plantFlexFor(g); if (!f) return [];
    return [f.constrainToHardscape((p, r) => {asked[way]++; return contacts.overlapsSolid(p, r);}, way ? p => contacts.roomAt(p) : undefined), ...(f as unknown as {bendLimits: number[]}).bendLimits];
  }));
  assert.deepEqual(limits[1], limits[0]); assert.ok(limits[0].length > 100 && asked[1] < asked[0] / 100, asked.join(' and '));
});

test('noise repeats after its period, before and behind nought', () => {
  const random = mulberry32(3);
  for (let i = 0; i < 4000; i++) {
    const period = [8, 45, 256, 380][i % 4], x = Math.floor(random() * period * 64) / 64, y = Math.floor(random() * period * 64) / 64, v = tileNoise(x, y, period, 5);
    assert.equal(tileNoise(x + period, y, period, 5), v); assert.equal(tileNoise(x, y - period, period, 5), v); assert.ok(v >= 0 && v <= 1);
  }
});

test('many small things drawn as one lie where each of them lies, and one eaten is gone', () => {
  const material = new THREE.MeshBasicMaterial(), parts: Part[] = [0, 1, 2].map(i => {
    const mesh = new THREE.Mesh(i === 1 ? new THREE.SphereGeometry(.02, 6, 4) : new THREE.BoxGeometry(.03, .01, .02), material); mesh.rotation.set(i, .3 * i, .1); mesh.scale.set(1, 1 + i / 5, 1);
    return {mesh, at: new THREE.Vector3(i * .1, .02, -.05 * i)};
  });
  const all = new Merged(parts, material), corners = () => {
    all.updateMatrixWorld(); const {index, attributes: {position}, drawRange} = all.geometry, out: number[] = [];
    for (let k = 0; k < drawRange.count; k++) for (const v of new THREE.Vector3().fromBufferAttribute(position, index!.getX(k)).toArray()) out.push(v);
    return out;
  }, wanted = () => parts.filter(p => p.mesh.visible).flatMap(({mesh, at}) => {
    const {index, attributes: {position}} = mesh.geometry, m = new THREE.Matrix4().compose(at, mesh.quaternion, mesh.scale);
    return Array.from(index!.array).flatMap(k => new THREE.Vector3().fromBufferAttribute(position, k).applyMatrix4(m).toArray());
  }), same = (what: string) => {const a = corners(), b = wanted(); assert.equal(a.length, b.length, what); a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 1e-6, what));};
  same('as laid'); parts[1].mesh.visible = false; all.changed(); same('one eaten'); parts[2].at.x += .04; all.changed(); same('one pushed');
  for (const p of parts) p.mesh.visible = false; all.changed(); all.updateMatrixWorld(); assert.equal(all.visible, false);
  parts[0].mesh.visible = true; all.changed(); all.updateMatrixWorld(); assert.equal(all.visible, true); same('a new one');
});

test('each part of the hands can be made by itself, whole and sound', () => {
  for (const part of [0, 1, 2] as HandPart[]) {
    const {position, index} = atOnce(making(part, 5)) as unknown as {position: ArrayLike<number>; index: ArrayLike<number>}, points = position.length / 3, edges = new Map<number, number>();
    assert.ok(index.length > 600 && index.length % 3 === 0, `part ${part}: ${index.length / 3} faces`);
    for (let i = 0; i < index.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {const p = index[i + a], q = index[i + b]; assert.ok(p < points); const key = Math.min(p, q) * points + Math.max(p, q); edges.set(key, (edges.get(key) ?? 0) + 1);}
    const shared = [...edges.values()]; assert.ok(shared.every(n => n % 2 === 0), 'closed: nowhere an open edge'); assert.ok(shared.filter(n => n > 2).length < 6, 'and hardly pinched anywhere');
  }
});

test('a photo is turned the right way up, strip by strip', () => {
  for (const rows of [1, 4, 5]) {
    const strip = Uint8ClampedArray.from({length: 3 * 4 * rows}, (_, i) => Math.floor(i / 12) * 10 + i % 12), was = strip.slice(); upright(strip, 3, rows);
    for (let y = 0; y < rows; y++) assert.deepEqual(strip.slice(y * 12, y * 12 + 12), was.slice((rows - 1 - y) * 12, (rows - y) * 12));
  }
});

test('the report tells the usual picture from the slow ones, and a graphics card from the words round it', () => {
  assert.equal(middleAndSlow([]), null);
  assert.deepEqual(middleAndSlow([...Array(94).fill(16), ...Array(5).fill(50), 300]), {middle: 16, slow: 50, worst: 300});
  assert.equal(cardName('ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 (0x00002504) Direct3D11 vs_5_0 ps_5_0, D3D11)'), 'NVIDIA GeForce RTX 3060');
  assert.equal(cardName('Apple GPU'), 'Apple GPU'); assert.equal(cardName('Adreno (TM) 640'), 'Adreno (TM) 640'); assert.equal(cardName(''), 'not told');
});

test('a merged heap goes limp and fresh again like the leaves it is made of', () => {
  const make = () => new Dish({heightAt: () => 0}, 0, 0), one = make(), apart = make(); one.asOne();
  const look = (dish: Dish) => {
    let points = 0; const colour = new THREE.Vector3(), box = new THREE.Box3();
    dish.group.updateMatrixWorld(true);
    dish.group.traverse(o => {
      if (!(o instanceof THREE.Mesh) || o === dish.bowl || !o.visible) return;
      const {position, color} = o.geometry.attributes, m = o.material as THREE.MeshStandardMaterial, index = o.geometry.index, n = Math.min(o.geometry.drawRange.count, index ? index.count : position.count), p = new THREE.Vector3();
      for (let k = 0; k < n; k++) {
        const i = index ? index.getX(k) : k; points++; box.expandByPoint(p.fromBufferAttribute(position, i).applyMatrix4(o.matrixWorld));
        colour.add(p.set(m.color.r, m.color.g, m.color.b).multiply(color ? new THREE.Vector3().fromBufferAttribute(color as THREE.BufferAttribute, i) : new THREE.Vector3(1, 1, 1)));
      }
    });
    return {points, colour: colour.divideScalar(points), box};
  };
  const same = () => {const a = look(one), b = look(apart); assert.equal(a.points, b.points); assert.ok(a.colour.distanceTo(b.colour) < 1e-4, `${a.colour.toArray()} ${b.colour.toArray()}`); assert.ok(a.box.min.distanceTo(b.box.min) < 1e-5 && a.box.max.distanceTo(b.box.max) < 1e-5); return a;};
  const fresh = same(); for (const d of [one, apart]) {d.eatenDownTo(20, d.centre.clone()); d.wilt(.8);}
  const limp = same(); assert.ok(limp.colour.distanceTo(fresh.colour) > .02); assert.ok(limp.points < fresh.points);
  for (const d of [one, apart]) d.refill(); assert.ok(same().colour.distanceTo(fresh.colour) < 1e-6);
});
