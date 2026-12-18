import { Float32BufferAttribute, MathUtils, Vector3 } from 'three';

// The adult can turn in place at the back of the den. Leave clearance
// for a full stride and the raised muzzle without moving the resting
// shelf, the summit (a perch) or the outside edge used by pathfinding.
export function fitArch(root, den) {
  const v = new Vector3();
  const ease = MathUtils.smoothstep;
  root.updateMatrixWorld(true);
  root.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const geo = mesh.geometry;
    const src = geo.attributes.position;
    // The two GLBs can use different node transforms and quantization.
    const dest = new Float32BufferAttribute(new Float32Array(src.count * 3), 3);
    const back = mesh.matrixWorld.clone().invert();
    for (let i = 0; i < src.count; i++) {
      v.fromBufferAttribute(src, i).applyMatrix4(mesh.matrixWorld);
      const x = v.x - den.x,
        w = Math.abs(x),
        z = v.z - den.z,
        h = v.y - den.y;
      const front = ease(z, -0.32, 0.65);
      const inside = 1 - ease(w, 0.84, 1.86);
      // Keep the weight of the stone in the feet of the two pillars.
      const clearance = ease(h, 0.02, 0.5) * (1 - ease(h, 0.96, 1.57));
      v.x += Math.sign(x) * (0.09 + 0.35 * clearance) * ease(w, 0, 0.66) * inside;
      v.y += 0.34 * ease(h, 0.03, 0.71) * (1 - ease(h, 0.95, 1.96)) * inside;
      v.z -= 0.68 * (1 - front) * ease(z, -2.13, -0.55) * inside;
      v.z -= 0.18 * front * ease(w, 0.66, 1.12) * (0.21 + 0.79 * clearance);
      v.applyMatrix4(back);
      dest.setXYZ(i, v.x, v.y, v.z);
    }
    geo.setAttribute('position', dest);
    // Don't accumulate face normals into a packed, normalized attribute.
    // The small triangles around the mouth would round to zero and a
    // single invalid lighting sample can bleed across the bloom pass.
    geo.deleteAttribute('normal');
    geo.computeVertexNormals();
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
  });
}
