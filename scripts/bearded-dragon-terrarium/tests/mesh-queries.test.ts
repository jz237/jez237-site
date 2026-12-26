import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {MeshBVH} from 'three-mesh-bvh';
import {MeshQueries} from '../lib/MeshQueries';
import {Surface} from '../lib/Surface';
import {TailContacts} from '../lib/TailContacts';
import {mulberry32} from '../lib/Textures';
import {TANK} from '../lib/Case';
import {hardscape} from './locomotion-fixture';

const {hard} = hardscape();

test('flat mesh queries answer exactly as three-mesh-bvh does', () => {
  const random = mulberry32(5), spread = () => random() - .5;
  let hits = 0, near = 0;
  for (const {mesh} of hard) {
    mesh.updateMatrixWorld(true);
    const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld), tree = new MeshBVH(geometry), queries = new MeshQueries(tree, geometry);
    geometry.computeBoundingBox();
    const box = geometry.boundingBox!, size = box.getSize(new THREE.Vector3()).addScalar(.03), centre = box.getCenter(new THREE.Vector3());
    const p = new THREE.Vector3(), d = new THREE.Vector3(), n = new THREE.Vector3(), ray = new THREE.Ray();
    for (let i = 0; i < 400; i++) {
      p.set(spread(), spread(), spread()).multiply(size).add(centre);
      // Every third ray is exactly vertical, as a foot's are.
      if (i % 3) d.set(spread(), spread(), spread()).normalize(); else d.set(0, random() < .5 ? -1 : 1, 0);
      const far = i % 2 ? Infinity : .05, cull = i % 5 === 0;
      const expected = tree.raycastFirst(ray.set(p, d), cull ? THREE.FrontSide : THREE.DoubleSide, 0, far);
      assert.equal(queries.raycastFirst(p, d, 0, far, cull), !!expected);
      if (expected) {
        hits++;
        assert.deepEqual([queries.x, queries.y, queries.z, queries.distance, queries.face], [...expected.point.toArray(), expected.distance, expected.faceIndex]);
        assert.deepEqual(queries.normal(n).toArray(), expected.face!.normal.toArray());
      }
      const limit = i % 2 ? Infinity : .02, closest = tree.closestPointToPoint(p, undefined, 0, limit);
      assert.equal(queries.closestPoint(p, limit), !!closest);
      if (closest) {
        near++;
        assert.deepEqual([queries.x, queries.y, queries.z, queries.distance, queries.face], [...closest.point.toArray(), closest.distance, closest.faceIndex]);
      }
    }
  }
  assert.ok(hits > 1000 && near > 4000, `${hits} hits, ${near} nearest points`);
});

test('whether a point touches the hardscape is told without measuring how far it is', () => {
  const contacts = new TailContacts(hard.map((h: {mesh: THREE.Mesh}) => h.mesh), () => .073), random = mulberry32(33), spread = () => random() - .5;
  const trees = hard.map(({mesh}: {mesh: THREE.Mesh}) => {
    mesh.updateMatrixWorld(true);
    const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld); geometry.computeBoundingBox();
    return {tree: new MeshBVH(geometry), box: geometry.boundingBox!};
  });
  const ways = [new THREE.Vector3(0, 1, 0), new THREE.Vector3(.91, .21, .35).normalize(), new THREE.Vector3(-.35, .31, -.89).normalize()], ray = new THREE.Ray();
  // The plain way: the distance itself, then all three rays.
  const plain = (p: THREE.Vector3, radius: number) => trees.some(({tree, box}: {tree: MeshBVH; box: THREE.Box3}) => {
    if (box.distanceToPoint(p) > radius) return false;
    if (tree.closestPointToPoint(p)!.distance < radius) return true;
    return box.containsPoint(p) && ways.filter(d => {const hit = tree.raycastFirst(ray.set(p, d), THREE.DoubleSide); return hit && hit.face!.normal.dot(d) > .00001;}).length >= 2;
  });
  const p = new THREE.Vector3(); let touching = 0;
  for (let i = 0; i < 6000; i++) {
    const {box} = trees[i % trees.length], radius = [.0001, .0035, .012][i % 3];
    p.set(spread(), spread(), spread()).multiply(box.getSize(new THREE.Vector3()).addScalar(.02)).add(box.getCenter(new THREE.Vector3()));
    const answer = plain(p, radius);
    assert.equal(contacts.overlapsSolid(p, radius), answer); if (answer) touching++;
  }
  assert.ok(touching > 500 && touching < 5500, `${touching} of 6000 touch`);
});

test('a foothold query repeated from memory follows sand that has been dug since', () => {
  const surface = new Surface(new THREE.Mesh(), hard), fresh = () => ({y: 0, normal: new THREE.Vector3()});
  const at = {x: .1, z: .3}, before = {...surface.cast(at.x, at.z, .12, fresh())};
  for (let i = 0; i < 3; i++) surface.sand.scoop(at, {x: 1, z: 0}, 1);
  const after = surface.cast(at.x, at.z, .12, fresh());
  assert.ok(before.y - after.y > .001, 'the hollow is felt at once');
  assert.equal(after.y, surface.groundAt(at.x, at.z));
  // Over stone the second answer comes from memory.
  const random = mulberry32(9);
  let stone = 0;
  for (let i = 0; i < 3000; i++) {
    const x = (random() - .5) * (TANK.w - .1), z = (random() - .5) * (TANK.d - .05), y = .1 + random() * .4;
    const first = surface.cast(x, z, y, fresh()), again = surface.cast(x, z, y, fresh());
    if (first.y > surface.groundAt(x, z)) stone++;
    assert.deepEqual(again, first);
  }
  assert.ok(stone > 300, `${stone} points on stone or wood`);
});

test('what a collision query knows about free space never changes its answer', () => {
  // One instance has met the whole case before; the other meets each point new.
  const meshes = hard.map((h: {mesh: THREE.Mesh}) => h.mesh), random = mulberry32(21), spread = () => random() - .5;
  const floor = () => .073, warm = new TailContacts(meshes, floor);
  const point = () => new THREE.Vector3(spread() * TANK.w, .06 + random() * .4, spread() * TANK.d);
  const project = (contacts: TailContacts, from: THREE.Vector3, to: THREE.Vector3, radius: number) => {
    const out = to.clone(), normal = new THREE.Vector3();
    contacts.beginStep();
    return [contacts.projectPoint(from, out, radius, normal), contacts.touchesSolid, ...out.toArray(), ...normal.toArray()];
  };
  const questions = Array.from({length: 12000}, () => {const to = point(); return {to, from: random() < .5 ? to : to.clone().add(new THREE.Vector3(spread(), spread(), spread()).multiplyScalar(.02)), radius: [.0015, .006, .012, .02][Math.floor(random() * 4)]};});
  for (const {from, to, radius} of questions) project(warm, from, to, radius);
  const cold = new TailContacts(meshes, floor), reversed = [...questions].reverse();
  let touched = 0;
  for (const {from, to, radius} of reversed) {
    const answer = project(cold, from, to, radius);
    assert.deepEqual(project(warm, from, to, radius), answer);
    if (answer[1]) touched++;
  }
  assert.ok(touched > 500, `${touched} contacts`);
});
