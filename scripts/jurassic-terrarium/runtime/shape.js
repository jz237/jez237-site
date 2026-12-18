// Builds a shared shape key before cloning. Transform the normals with
// the surface so seams, grazing light and the depth pass agree.
import { BufferAttribute, Vector3 } from 'three';

export function relativeShape(mesh, skip, offset) {
  const g = mesh.geometry;
  if (g.morphAttributes.position) return;
  const { aBind, normal } = g.attributes;
  const inv = 1 / g.userData.jtSkin.perUnit;
  const pos = new Float32Array(aBind.count * 3),
    normals = new Float32Array(aBind.count * 3);
  const p = new Vector3(),
    delta = new Vector3(),
    n = new Vector3();
  const t = new Vector3(),
    b = new Vector3(),
    point = new Vector3(),
    sample = new Vector3();
  const step = 0.0005;
  function tangent(v) {
    point.copy(p).addScaledVector(v, step);
    offset(point, sample);
    v.multiplyScalar(step).add(sample).sub(delta).normalize();
  }
  for (let i = 0; i < aBind.count; i++) {
    if (skip(aBind, i)) continue;
    p.fromBufferAttribute(aBind, i);
    offset(p, delta);
    if (delta.lengthSq() < 1e-12) continue;
    // Carry smooth normals through the deformation on either side of a UV seam.
    n.fromBufferAttribute(normal, i).normalize();
    if (Math.abs(n.x) > 0.86) t.set(0, 1, 0);
    else t.set(1, 0, 0);
    t.cross(n).normalize();
    b.crossVectors(n, t);
    tangent(t);
    tangent(b);
    t.cross(b)
      .normalize()
      .sub(n)
      .toArray(normals, i * 3);
    delta.multiplyScalar(inv).toArray(pos, i * 3);
  }
  g.morphTargetsRelative = true;
  g.morphAttributes.position = [new BufferAttribute(pos, 3)];
  g.morphAttributes.normal = [new BufferAttribute(normals, 3)];
  mesh.updateMorphTargets();
}
