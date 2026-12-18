// The line pivots at the lid. Work in the horizontal plane for the two
// small pendulum angles, with a little independent torsion about the knot.
// No timer removes leaves. Every tug comes from an actual bite.
import { leafGrip } from './fodder.js';
import { CylinderGeometry, MathUtils, Mesh, MeshStandardMaterial, Quaternion, Vector3 } from 'three';
const up = new Vector3(0, 1, 0),
  along = new Vector3();
const { clamp } = MathUtils;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function turnBranch(f, stance) {
  const angle = Math.atan2(f.p.x - stance.x, f.p.z - stance.z);
  if (f.aim == null) f.g.rotation.set(0, angle, 0, 'YXZ');
  f.aim = angle;
}

export function hangBranch(f, ctx) {
  f.landed = true;
  f.g.position.copy(f.p);
  if (f.rope) return;
  f.rope = new Mesh(new CylinderGeometry(0.00285, 0.0035, 1, 6), new MeshStandardMaterial({ color: 0x9b7951, roughness: 0.92 }));
  f.pendulum = { x: 0, z: 0, vx: 0.069, vz: -0.042, tilt: 0, speed: 0.36, twist: 0, spin: -0.21 };
  ctx.scene.add(f.rope);
  swingBranch(f, ctx.box.topY, 0);
}

export function tugBranch(f, d, at) {
  const p = f.pendulum;
  if (!p) return;
  const a = d.heading,
    fx = Math.sin(a),
    fz = Math.cos(a);
  const x = (at.x - f.g.position.x) * fz - (at.z - f.g.position.z) * fx;
  p.vx -= fx * 0.158 + x * fz * 0.26;
  p.vz -= fz * 0.158 - x * fx * 0.26;
  p.speed -= x * 2.34;
  p.spin += x * 2.7;
}

const nose = new Vector3(),
  head = new Vector3(),
  line = new Vector3(),
  p0 = new Vector3(),
  near = new Vector3();
const bend = new Quaternion(),
  forward = new Vector3(0, 0, 1),
  across = new Vector3(1, 0, 0);

// The snout separates the remaining sprays at their junctions with the
// twig. Work from their rest profiles so the response doesn't oscillate
// between a displaced leaf and its old location on the next frame.
function brush(f, dt) {
  if (f.gone) return;
  const d = f.eaters[0],
    g = f.g;
  const visiting = d?._greens?.f === f;
  if (!visiting && !f.flexing) return;
  if (visiting) {
    g.worldToLocal(d.headBone.getWorldPosition(head));
    g.worldToLocal(leafGrip(d, nose));
    line.subVectors(nose, head);
    head.y += 0.012;
  }
  let flexing = false;
  for (const leaf of g.children) {
    const data = leaf.userData;
    if (!data.rest || data.taken) continue;
    let push = 0,
      side = 0;
    if (visiting && leaf !== d._greens.leaf) {
      for (let i = 1; i < data.nodes.length; i += 3) {
        p0.copy(data.nodes[i]).applyQuaternion(data.rest).add(data.origin);
        const t = clamp(near.subVectors(p0, head).dot(line) / Math.max(0.0001, line.lengthSq()), 0, 1);
        near.copy(head).addScaledVector(line, t);
        const force = 1 - MathUtils.smoothstep(p0.distanceTo(near), 0.029, 0.137 - t * 0.034);
        if (force > push) {
          push = force;
          side = clamp((p0.x - near.x) * 31, -1, 1);
        }
      }
    }
    const k = 1 - Math.exp(-dt * (push > data.push ? 18 : 9.3));
    data.push += (push - data.push) * k;
    data.side += (side * push - data.side) * k;
    if (Math.abs(data.side) + data.push < 0.001) {
      data.push = data.side = 0;
      leaf.quaternion.copy(data.rest);
    } else {
      flexing = true;
      leaf.quaternion
        .copy(data.rest)
        .premultiply(bend.setFromAxisAngle(across, -data.push * 0.63))
        .premultiply(bend.setFromAxisAngle(forward, data.side * 0.41));
    }
  }
  f.flexing = flexing;
}

export function swingBranch(f, top, dt) {
  brush(f, dt);
  const g = f.g,
    p = f.pendulum;
  const aim = f.aim ?? 0;
  if (!p) {
    g.rotation.y += clamp(wrap(aim - g.rotation.y), -dt * 0.98, dt * 0.98);
    return;
  }
  const L = Math.max(0.024, top - f.p.y);
  const k = clamp(12 / L, 10, 28);
  const h = clamp(dt, 0, 0.052);
  const decay = Math.exp(-h * 2.32);
  p.vx = (p.vx - k * p.x * h) * decay;
  p.vz = (p.vz - k * p.z * h) * decay;
  p.x += p.vx * h;
  p.z += p.vz * h;
  p.speed = (p.speed - p.tilt * 37 * h) * decay;
  p.tilt += p.speed * h;
  p.spin = (p.spin - p.twist * 21 * h) * decay;
  p.twist += p.spin * h;
  const y = Math.sqrt(Math.max(0.0001, L * L - p.x * p.x - p.z * p.z));
  g.position.set(f.p.x + p.x, top - y, f.p.z + p.z);
  const a = g.rotation.y + clamp(wrap(aim + p.twist - g.rotation.y), -dt * 0.98, dt * 0.98);
  const s = Math.sin(a),
    c = Math.cos(a);
  g.rotation.set(-(s * p.x + c * p.z) / L, a, p.tilt + (c * p.x - s * p.z) / L, 'YXZ');
  along.set(-p.x, y, -p.z);
  const rope = f.rope;
  rope.position.copy(g.position).addScaledVector(along, 0.5);
  rope.scale.y = L;
  rope.quaternion.setFromUnitVectors(up, along.normalize());
}
