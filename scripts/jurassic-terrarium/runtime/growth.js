// A relative shape key shared by every Triceratops of a given model tier.
// Using the mesh's own morph channel keeps the shadow and surface together,
// including in the water reflection. All measurements below are in the
// bind pose, before the neck bends and the head tilts.
import { BufferAttribute, MathUtils, Vector3 } from 'three';
const { smoothstep } = MathUtils;

// Smooth the start of shortening without reversing the direction of the
// surface near the base of a horn.
function shorten(t, blend) {
  return t < 0 ? 0 : t < blend ? (t * t) / (2 * blend) : t - 0.5 * blend;
}

function offset(p, move) {
  const { x, y, z } = p;
  const side = Math.sign(x),
    wide = Math.abs(x);
  move.set(0, 0, 0);

  // Scale the entire fan from its attachment on the skull. A vertical
  // offset at the tip alone folds the middle of the frill into a ridge.
  const frill = smoothstep(z, 2.66, 3.216) * smoothstep(y, 1.01, 1.6) * (1 - smoothstep(z, 3.53, 4.02));
  if (frill > 0) move.set(-x * 0.228, (1.57 - y) * 0.285, (3.75 - z) * 0.22).multiplyScalar(frill);

  // The horn tips grow out along their axes. Keep the rounded bosses,
  // eye sockets, jaw hinge and beak seated on the skull.
  if (z > 4 && y > 1.51) {
    const dx = wide - 0.19,
      dy = y - 1.69,
      dz = z - 4.13;
    const t = 0.208 * dx + 0.5 * dy + 0.84 * dz;
    const w = smoothstep(dx - 0.24 * dz, -0.22, -0.108) * smoothstep(dy - 0.595 * dz, -0.262, -0.09);
    const cut = shorten(t, 0.202) * w,
      taper = smoothstep(t, 0, 0.24) * 0.31 * w;
    move.x -= side * (0.135 * cut + taper * (dx - t * 0.208));
    move.y -= 0.361 * cut + taper * (dy - t * 0.5);
    move.z -= 0.7 * cut + taper * (dz - t * 0.84);
  }
  if (z > 4.54 && y > 1.18) {
    const w = smoothstep(z, 4.54, 4.71) * (1 - smoothstep(wide, 0.1, 0.175)) * smoothstep(y, 1.18, 1.39);
    const t = shorten((y - 1.3 + z - 4.7) * 0.5, 0.053) * w;
    move.x -= x * 0.28 * smoothstep(t, 0, 0.065);
    move.y -= 0.62 * t;
    move.z -= 0.71 * t;
  }
  return move;
}

export function prepareCalf(mesh) {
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
    if (aBind.getZ(i) < 2.66 || aBind.getY(i) < 1.01) continue;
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
