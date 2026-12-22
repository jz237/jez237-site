import * as T from 'three';
import type { Part } from './engine-scene';

const links = 58;
const tau = 2 * Math.PI;
export function timingPath(distance: number) {
  // Solve the pitch radius so the common tangent path contains an exact
  // even number of pitches. The large sprocket radius is always twice this.
  let r = 0.22;
  for (let i = 0; i < 12; i++) {
    const a = Math.asin(r / distance);
    r = (2 * distance * Math.cos(a)) / ((links * tau) / 20 - 3 * Math.PI - 2 * a);
  }
  const alpha = Math.asin(r / distance);
  const straight = distance * Math.cos(alpha);
  const top = 2 * r * (Math.PI + 2 * alpha);
  const bottom = r * (Math.PI - 2 * alpha);
  const pitch = (tau * r) / 20;
  function position(t: number, out: T.Vector3) {
    const u = (((t % links) + links) % links) * pitch;
    if (u <= top) {
      const a = u / (2 * r) - alpha;
      return out.set(2 * r * Math.cos(a), distance + 2 * r * Math.sin(a), 2.88);
    }
    if (u <= top + straight) {
      const d = u - top;
      return out.set(
        -2 * r * Math.cos(alpha) + d * Math.sin(alpha),
        distance - 2 * r * Math.sin(alpha) - d * Math.cos(alpha),
        2.88,
      );
    }
    if (u <= top + straight + bottom) {
      const a = (u - top - straight) / r + Math.PI + alpha;
      return out.set(r * Math.cos(a), r * Math.sin(a), 2.88);
    }
    const d = u - top - straight - bottom;
    return out.set(
      r * Math.cos(alpha) + d * Math.sin(alpha),
      -r * Math.sin(alpha) + d * Math.cos(alpha),
      2.88,
    );
  }
  return { position, r, pitch, links };
}

export function createTimingChain(
  valveGroup: T.Group,
  distance: number,
  metal: T.Material,
  bronze: T.Material,
  register: (m: T.Mesh, info: Part) => void,
) {
  const { position, pitch } = timingPath(distance);
  const chain = (geometry: T.BufferGeometry, material: T.Material, n: number, info: Part) => {
    const mesh = new T.InstancedMesh(geometry, material, n);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    mesh.userData.dynamic = true;
    valveGroup.add(mesh);
    register(mesh, info);
    return mesh;
  };
  const die = new T.Shape();
  const R = 0.027,
    L = pitch / 2;
  die.absarc(-L, 0, R, Math.PI / 2, 1.5 * Math.PI, false);
  die.absarc(L, 0, R, -Math.PI / 2, Math.PI / 2, false);
  die.closePath();
  const plate = new T.ExtrudeGeometry(die, {
    depth: 0.012,
    curveSegments: 6,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.001,
    bevelSegments: 1,
  });
  const plates = chain(plate, bronze, links * 2, {
    name: 'Timing chain',
    description:
      'Paired link plates transfer motion between the crank and cam. Each crank revolution advances the chain by 20 pitches.',
  });
  const pins = chain(
    new T.CylinderGeometry(0.014, 0.014, 0.202, 10).rotateX(Math.PI / 2),
    metal,
    links,
    {
      name: 'Timing-chain rivet',
      description: 'A hardened pin joins adjacent articulated chain plates.',
    },
  );
  const rollers = chain(
    new T.CylinderGeometry(0.022, 0.022, 0.119, 12).rotateX(Math.PI / 2),
    metal,
    links,
    { name: 'Chain roller', description: 'The roller seats between successive sprocket teeth.' },
  );
  const a = new T.Vector3(),
    b = new T.Vector3(),
    link = new T.Object3D();
  return (angle: number) => {
    const phase = -angle / 18;
    for (let i = 0; i < links; i++) {
      position(i + phase, a);
      position(i + 1 + phase, b);
      link.position.copy(a);
      link.rotation.set(0, 0, 0);
      link.updateMatrix();
      pins.setMatrixAt(i, link.matrix);
      rollers.setMatrixAt(i, link.matrix);
      link.position.lerp(b, 0.5);
      link.rotation.z = Math.atan2(b.y - a.y, b.x - a.x);
      for (let s = 0; s < 2; s++) {
        link.position.z = 2.88 + (s === 0 ? 1 : -1) * (0.068 + 0.016 * (i % 2)) - 0.006;
        link.updateMatrix();
        plates.setMatrixAt(i * 2 + s, link.matrix);
      }
    }
    for (const obj of [plates, pins, rollers]) {
      obj.instanceMatrix.needsUpdate = true;
      obj.boundingSphere = null;
      obj.boundingBox = null;
    }
  };
}
