// At large head angles a simple crossfade of two rigid transforms
// makes a sharp hinge. Add a short quadratic arc at each join. At
// rest the centre bone coincides with the next cervical vertebra.
import { Bone, Skeleton, Vector3 } from 'three';

// [joint, bind height, distance along the body, tangent slope, half-length]
const joints = [
  ['neck2', 0.556, 0.7, 0.218, 0.086],
  ['neck3', 0.596, 0.88, 0.203, 0.085],
];
const helperName = (name) => 'curve_' + name;
export function smoothNeck(mesh) {
  const { bones, boneInverses } = mesh.skeleton;
  if (bones.some((b) => b.name === helperName('neck2'))) return;
  const chain = bones.slice(),
    inv = boneInverses.slice();
  const { skinWeight: w, skinIndex: k, aBind: p } = mesh.geometry.attributes;
  for (const [name, y, z, slope, len] of joints) {
    const j = bones.findIndex((b) => b.name === name);
    const next = bones[j],
      start = bones.indexOf(next.parent);
    const via = new Bone();
    via.name = helperName(name);
    via.position.copy(next.position);
    via.quaternion.copy(next.quaternion);
    next.parent.add(via);
    const index = chain.length;
    chain.push(via);
    inv.push(boneInverses[j].clone());
    const den = 1 / Math.sqrt(1 + slope * slope);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        dy = p.getY(i) - y,
        dz = p.getZ(i) - z;
      if (Math.abs(x) > 0.07 || Math.abs(dy - slope * dz) > 0.067) continue;
      const t = ((dz + dy * slope) * den) / len;
      if (t <= -1 || t >= 1) continue;
      let rest = 0;
      for (let m = 0; m < 4; m++) {
        const n = k.getComponent(i, m);
        if (n !== start && n !== j) rest += w.getComponent(i, m);
      }
      if (rest > 0.001) continue;
      const v = 0.5 + 0.5 * t,
        u = 1 - v;
      k.setXYZW(i, start, j, index, 0);
      w.setXYZW(i, u * u, v * v, 0, 0);
      w.setZ(i, 1 - w.getX(i) - w.getY(i));
    }
  }
  mesh.skeleton = new Skeleton(chain, inv);
}

export function neckArcs(f) {
  const b = f.bill;
  f.arcs = joints.map(([name, , , , len]) => {
    const next = b[name],
      via = b[helperName(name)];
    const incoming = next.position.clone().setLength(0.5 * len);
    const rest = next.quaternion.clone();
    const outgoing = incoming.clone().applyQuaternion(rest.clone().invert());
    return { next, via, incoming, outgoing, rest };
  });
}
const v = new Vector3();
export function curveNeck(f) {
  for (const { next, via, incoming, outgoing, rest } of f.arcs) {
    v.copy(outgoing).applyQuaternion(next.quaternion);
    via.position.copy(next.position).add(v).sub(incoming);
    via.quaternion.slerpQuaternions(rest, next.quaternion, 0.5);
  }
}
