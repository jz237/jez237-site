// Each offering owns one indexed mesh, including its exposed bone. Each
// animal that takes a bite reuses one soft piece for the rest of its life.
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  MathUtils,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
} from 'three';
import { worldPoint } from './landmarks.js';

const { smoothstep, clamp } = MathUtils;

export function portion(scrap = false, small = false) {
  const p = [],
    c = [],
    index = [];
  const sides = small ? 14 : 28;
  function tube(n, vertex) {
    // Each end is one vertex so the surface normals and colour also
    // meet cleanly in a close-up of the rounded tip.
    const first = p.length / 3,
      last = first + (n - 1) * sides + 1;
    vertex(0, 0);
    for (let j = 1; j < n; j++) {
      const row = p.length / 3;
      for (let i = 0; i < sides; i++) {
        vertex(j / n, (2 * Math.PI * i) / sides);
        const a = row + i,
          b = row + ((i + 1) % sides);
        if (j === 1) index.push(first, b, a);
        if (j === n - 1) index.push(a, b, last);
        else index.push(a, b, a + sides, b, b + sides, a + sides);
      }
    }
    vertex(1, 0);
  }
  const grain = new Color(scrap ? 0xed9860 : 0xc84133);
  const lean = new Color(scrap ? 0xa33c26 : 0x780e13);
  const trim = new Color(scrap ? 0xe6cca1 : 0xf5c89f);
  const grey = new Color(0x345755),
    skin = new Color(0x416762),
    scale = new Color(0xc9d6cf);
  const color = new Color();
  tube(small ? 13 : 33, (t, a) => {
    const x = Math.cos(a),
      y = Math.sin(a);
    const stripe = 3.3 * x + 1.7 * y + 21 * t + 0.48 * Math.sin(5 * a + t * 26);
    const ridge = Math.sin(stripe);
    const r =
      (4 * t * (1 - t)) ** (small ? 0.41 : 0.28) *
      (1.16 - 0.36 * t) *
      (1 + 0.095 * Math.sin(3 * a + t * 6) + 0.046 * Math.sin(5 * a - t * 7) + 0.028 * ridge);
    const u = 0.053 * r * x + 0.009 * Math.sin(t * 7);
    const v = 0.04 * r * y + 0.003 * Math.sin(t * 9) - 0.002;
    p.push(u, small ? v : Math.max(-0.038, v * (v < 0 ? 1.18 : 1)), -0.072 + 0.147 * t + 0.01 * r * x);
    const line = Math.abs(0.49 - y - 0.22 * Math.cos(9 * t + 2 * x) + 0.08 * ridge);
    const seam = Math.max(1 - smoothstep(line, 0.012, 0.17), 0.38 * smoothstep(ridge, 0.89, 1));
    color.copy(lean).lerp(grain, 0.39 + 0.23 * ridge + 0.19 * Math.sin(30 * a + 55 * t));
    color.lerp(trim, seam * 0.86);
    if (scrap)
      color.lerp(
        skin.lerpColors(scale, grey, clamp(0.46 + 0.39 * Math.cos(3 * a + t * 2) + 0.12 * ridge, 0, 1)),
        smoothstep(-x + 0.22 * Math.sin(t * 14), 0.01, 0.38),
      );
    color.multiplyScalar(0.48 + 0.52 * smoothstep(v, -0.04, 0.026));
    c.push(color.r, color.g, color.b);
  });
  if (!small && !scrap) {
    const bone = new Color(0xab7750);
    tube(14, (t, a) => {
      const end = Math.exp(-((t - 0.84) ** 2) * 81);
      const r = (0.009 + end * (0.0045 + 0.003 * Math.cos(a * 2)) + 0.003 * (1 - t)) * Math.min(1, 9 * t, 9 * (1 - t));
      p.push(-0.013 * t + r * Math.cos(a), -0.006 - 0.011 * Math.sin(Math.PI * t) + r * Math.sin(a), 0.039 + 0.086 * t);
      color.lerpColors(bone, trim, 0.91 * smoothstep(t, 0.26, 0.68)).multiplyScalar(0.78 + 0.17 * Math.sin(a));
      c.push(color.r, color.g, color.b);
    });
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(p), 3));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(c), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const m = new Mesh(geometry, new MeshStandardMaterial({ vertexColors: true, roughness: 0.54 }));
  m.name = small ? 'Morsel' : scrap ? 'Fish remains' : 'Meat';
  m.receiveShadow = true;
  return m;
}

const left = new Vector3(),
  right = new Vector3(),
  centre = new Vector3(),
  low = new Vector3();
const axis = new Vector3(),
  up = new Vector3(),
  forward = new Vector3(),
  q = new Quaternion(),
  basis = new Matrix4();

// The actual tips move with the jaw, the head shake and the bank correction.
// Follow both rows as the piece rolls from the incisors into the mouth.
export function takePortion(d, f) {
  const mesh = d.teeth;
  if (!mesh?.geometry.userData.lowerBite) return;
  const piece = (d._piece ||= { mesh: portion(false, true) });
  if (!piece.mesh.parent) d.root.add(piece.mesh);
  piece.mesh.material.color.setHex(f.remains ? 0xffddba : 0xffffff);
  piece.size = Math.cbrt(1 / f.maxBites) * (f.source ? (f.remains ? 0.66 : 0.76) : 1);
  piece.age = 0;
  piece.mesh.visible = true;
}

export function carryPortion(d, dt) {
  const piece = d._piece,
    m = piece.mesh;
  if (!m.visible) return;
  const t = (piece.age += dt);
  if (t >= 1.18 || !(d._chew > 0)) {
    m.visible = false;
    return;
  }
  const teeth = d.teeth;
  const { bite, lowerBite } = teeth.geometry.userData;
  worldPoint(teeth, bite[0], left);
  worldPoint(teeth, bite[1], right);
  centre.lerpVectors(left, right, 0.5);
  axis.subVectors(right, left).normalize();
  worldPoint(teeth, lowerBite[0], low);
  low.lerp(worldPoint(teeth, lowerBite[1], left), 0.5);
  d.headBone.getWorldPosition(forward);
  forward.subVectors(centre, forward).normalize();
  up.crossVectors(forward, axis).normalize();
  forward.crossVectors(axis, up).normalize();
  const roll = smoothstep(t, 0.29, 1.13);
  const k = piece.size * (1 - smoothstep(t, 0.62, 1.18));
  const squeeze = clamp(centre.distanceTo(low) / (0.078 * piece.size), 0.44, 1);
  centre.lerp(low, 0.42).addScaledVector(forward, k * 0.032 - roll * 0.12);
  m.position.copy(d.root.worldToLocal(centre));
  m.quaternion.setFromRotationMatrix(basis.makeBasis(axis, up, forward));
  m.quaternion.premultiply(d.root.getWorldQuaternion(q).normalize().invert());
  m.scale.set(k * 1.21, k * squeeze, k * 0.88);
}
