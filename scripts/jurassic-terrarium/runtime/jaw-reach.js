// Share a small correction across the chain, without stretching the neck.
// The pose, joint limits and skinned point of contact depend on the animal.
import { MathUtils, Quaternion, Vector3 } from 'three';
const { clamp } = MathUtils;
const point = new Vector3(),
  pivot = new Vector3(),
  local = new Quaternion();

export function solveReach(d, j, t, read, damping) {
  d.root.getWorldQuaternion(local).normalize().invert();
  for (let iter = 0; iter < 6; iter++) {
    for (const a of j) {
      a.b.quaternion.copy(a.q);
      d.turnBone(a.b, 'x', a.x);
      d.turnBone(a.b, 'y', a.y);
    }
    read(d, point);
    const err = pivot.set(t.x - point.x, t.y - point.y, t.z - point.z).applyQuaternion(local);
    if (err.lengthSq() < 1e-7) break;
    const { x, y, z } = err;
    // Work in the tilted rig's frame. J consists of the pitch and yaw
    // columns (0,-z,y), (z,0,-x) at each pivot. Solve J W J^T + damping
    // directly. The side-to-up entry is zero and the first two diagonals match.
    let xy = damping,
      xz = 0,
      yz = 0,
      zz = damping;
    for (let i = 0; i < j.length; i++) {
      const a = j[i],
        w = a.weight;
      a.b.getWorldPosition(pivot);
      pivot.subVectors(point, pivot).applyQuaternion(local);
      a.dx = pivot.x;
      a.dy = pivot.y;
      a.dz = pivot.z;
      xy += a.dz * a.dz * w;
      xz -= a.dx * a.dz * w;
      yz -= a.dy * a.dz * w;
      zz += (a.dx * a.dx + a.dy * a.dy) * w;
    }
    const forward = (z - (x * xz + y * yz) / xy) / (zz - (xz * xz + yz * yz) / xy);
    const sideways = (x - xz * forward) / xy,
      up = (y - yz * forward) / xy;
    for (let i = 0; i < j.length; i++) {
      const a = j[i],
        w = a.weight;
      const pitch = (a.dy * forward - a.dz * up) * w;
      const yaw = (a.dz * sideways - a.dx * forward) * w;
      a.x = clamp(a.x + clamp(pitch, -0.16, 0.16), a.min, a.max);
      a.y = clamp(a.y + clamp(yaw, -0.14, 0.14), -a.side, a.side);
    }
  }
  for (const a of j) a.b.quaternion.copy(a.q);
}
