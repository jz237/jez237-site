// A body can move several simulation steps between two draws. A skinned
// mesh's inverse bind matrix is normally refreshed by the renderer. Reading
// the new world transform with the inverse from the previous draw applied
// the animal's movement twice. Use just the bones that influence this point.
// Apply the calf's relative shape key before the same skeletal transform.
import { Vector3 } from 'three';

const base = new Vector3();
const sample = new Vector3();
export function worldPoint(mesh, i, out) {
  const { position, skinIndex, skinWeight } = mesh.geometry.attributes;
  const { bones, boneInverses } = mesh.skeleton;
  base.fromBufferAttribute(position, i);
  const young = mesh.morphTargetInfluences?.[0];
  if (young) base.addScaledVector(sample.fromBufferAttribute(mesh.geometry.morphAttributes.position[0], i), young);
  base.applyMatrix4(mesh.bindMatrix);
  out.set(0, 0, 0);
  for (let j = 0; j < 4; j++) {
    const w = skinWeight.getComponent(i, j);
    if (w <= 0) continue;
    const k = skinIndex.getComponent(i, j),
      bone = bones[k];
    bone.updateWorldMatrix(true, false);
    sample.copy(base).applyMatrix4(boneInverses[k]).applyMatrix4(bone.matrixWorld);
    out.addScaledVector(sample, w);
  }
  return out;
}
