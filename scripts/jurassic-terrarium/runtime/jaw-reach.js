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
      if (a.bank) d.turnBone(a.b, 'z', a.z);
    }
    read(d, point);
    const err = pivot.set(t.x - point.x, t.y - point.y, t.z - point.z).applyQuaternion(local);
    if (err.lengthSq() < 1e-7) break;
    const { x, y, z } = err;
    // Work in the tilted rig's frame. J consists of the pitch and yaw
    // columns (0,-z,y), (z,0,-x) at each pivot, plus (-y,x,0) for a
    // raised neck. A small sideways bend lets a near-vertical segment
    // contribute even when it has almost no leverage about the Y axis.
    let xx = damping,
      yy = damping,
      xy = 0,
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
      xx += a.dz * a.dz * w;
      yy += a.dz * a.dz * w;
      if (a.bank) {
        xx += a.dy * a.dy * w * a.bank;
        yy += a.dx * a.dx * w * a.bank;
        xy -= a.dx * a.dy * w * a.bank;
      }
      xz -= a.dx * a.dz * w;
      yz -= a.dy * a.dz * w;
      zz += (a.dx * a.dx + a.dy * a.dy) * w;
    }
    // Eliminate the first two rows of J W J^T + damping.
    const off = xy / xx;
    const diag = yy - off * xy,
      cross = yz - off * xz,
      height = y - off * x;
    const forward = (z - (x * xz) / xx - (height * cross) / diag) / (zz - (xz * xz) / xx - (cross * cross) / diag);
    const up = (height - cross * forward) / diag;
    const sideways = (x - xz * forward - xy * up) / xx;
    for (let i = 0; i < j.length; i++) {
      const a = j[i],
        w = a.weight;
      const pitch = (a.dy * forward - a.dz * up) * w;
      const yaw = (a.dz * sideways - a.dx * forward) * w;
      if (a.bank) {
        const roll = (a.dx * up - a.dy * sideways) * w * a.bank;
        a.z = clamp(a.z + clamp(roll, -0.09, 0.09), -0.062, 0.062);
      }
      a.x = clamp(a.x + clamp(pitch, -0.16, 0.16), a.min, a.max);
      a.y = clamp(a.y + clamp(yaw, -0.14, 0.14), -a.side, a.side);
    }
  }
  for (const a of j) a.b.quaternion.copy(a.q);
}
