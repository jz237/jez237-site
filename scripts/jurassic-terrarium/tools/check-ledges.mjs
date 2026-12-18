// Compare the cached up-facing triangles against actual Three.js hits.
// Cover both instanced stones and the large mesh path used by the den.
import assert from 'node:assert/strict';
import { BoxGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { ledges } from '../runtime/ledges.js';
import { support } from '../runtime/perch.js';
import { landing } from '../runtime/landing.js';

const model = new Group(),
  group = new Group();
const mat = new MeshBasicMaterial();
const boulder = new InstancedMesh(new BoxGeometry(0.51, 0.45, 0.53), mat, 2);
const m = new Matrix4();
boulder.setMatrixAt(0, m.makeRotationX(0.162).setPosition(0.02, 0.91, -0.05));
boulder.setMatrixAt(1, m.makeRotationZ(-0.19).setPosition(-0.36, 0.68, 0.33));
group.add(boulder);
const den = new Mesh(new BoxGeometry(0.9, 0.84, 0.72, 16, 16, 16).toNonIndexed(), mat);
den.name = 'den';
den.position.set(0.7, 1.55, -0.076);
den.rotation.set(-0.12, 0.57, 0.24);
model.add(group, den);

const only = { x: 0, y: 1.205, z: 0, kind: 'rock' };
const mod = {
  rocks: { group },
  group: model,
  dinos: [],
  ctx: { terrain: { height: () => 0 } },
  perchSpots: () => [only],
};
const height = ledges(mod);
const ray = new Raycaster();
const down = new Vector3(0, -1, 0);
let count = 0;
for (let x = -0.75; x < 1.4; x += 0.039) {
  for (let z = -0.85; z < 0.82; z += 0.046) {
    ray.set(new Vector3(x, 6, z), down);
    const y = ray.intersectObject(model, true)[0]?.point.y;
    if (y == null) assert.equal(height(x, z), -Infinity);
    else {
      assert.ok(Math.abs(y - height(x, z)) < 1e-5, 'Incorrect support plane');
      count++;
    }
  }
}
assert.ok(count > 430);

const f = {
  mod,
  model: { scale: new Vector3(1, 1, 1).multiplyScalar(1 / 5.5) },
  box: { halfW: 7, halfD: 4, topY: 5 },
  pos: new Vector3(0, 3.56, -2.4),
  heading: 0,
  alt: 3.7,
};
mod.dinos.push(f);
const level = (x, z) => (Math.hypot(x, z) < 0.2 ? 1.2 : -Infinity);
mod.ledgeHeight = (x, z) => (x > 0.051 && z > 0.071 ? -Infinity : level(x, z));
assert.equal(support(f, only, new Vector3(0, 0, 1)), null, 'Missed a drop below one palm');
mod.ledgeHeight = (x, z) => (x > 0.19 && z < -0.08 ? 1.43 : level(x, z));
assert.equal(support(f, only, new Vector3(0, 0, 1)), null, 'No space to unfold the wing');
mod.ledgeHeight = level;
const result = landing(f, () => 0.5);
assert.ok(result);
assert.equal(result.face, result.lane.h);
assert.ok(result.legs[3].distanceTo(result.lane.leg[0]) < 1e-5);
f.lastPerch = only;
assert.equal(
  landing(f, () => 0.5),
  undefined,
);
f.returnPerch = true;
assert.ok(landing(f, () => 0.5));
mod.dinos.push({ state: 'perch', perch: { spot: only }, sp: { flyer: true } });
assert.equal(
  landing(f, () => 0.5),
  undefined,
  'Target already occupied',
);
