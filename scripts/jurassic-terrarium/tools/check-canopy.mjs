import { BASE_H, plantGeometry } from '../runtime/floragen.js';
import { Vector3 } from 'three';
import assert from 'node:assert/strict';

const a = new Vector3(),
  b = new Vector3(),
  c = new Vector3(),
  n = new Vector3();
for (const kind of Object.keys(BASE_H)) {
  for (let i = 0; i < 4; i++) {
    const geometry = plantGeometry(kind, i);
    const { position, normal } = geometry.attributes,
      index = geometry.index.array;
    for (const attribute of Object.values(geometry.attributes)) {
      assert.ok(attribute.array.every(Number.isFinite), kind + ' contains non-finite attributes');
      assert.equal(attribute.count, position.count, kind + ' has missing vertex attributes');
    }
    let backwards = 0;
    for (let k = 0; k < index.length; k += 3) {
      a.fromBufferAttribute(position, index[k]);
      b.fromBufferAttribute(position, index[k + 1]).sub(a);
      c.fromBufferAttribute(position, index[k + 2]).sub(a);
      const face = b.cross(c).normalize();
      n.fromBufferAttribute(normal, index[k]);
      if (face.dot(n) < -0.04) backwards++;
    }
    assert.equal(backwards, 0, kind + ' contains inside-out faces');
    if (kind === 'fern' || kind === 'fernlet') {
      const far = plantGeometry(kind, i, { far: true });
      assert.ok(far.index.count < geometry.index.count * 0.3);
      const drift = far.boundingBox.getCenter(a).distanceTo(geometry.boundingBox.getCenter(b));
      assert.ok(drift < BASE_H[kind] * 0.1, kind + ' jumps during the detail transition');
    }
  }
}

console.log('Canopy winding, attributes and fern transitions passed.');
