import * as T from 'three';
import type { Part } from './engine-scene';
export const DRIVE = [
  { x: 0, y: 0, r: 0.45 },
  { x: 0, y: 1.85, r: 0.32 },
  { x: -1.35, y: 1.1, r: 0.25 },
];
// Convex envelope of circular pulleys gives tangent straight runs and wrapped
// arcs. All shafts turn in the same sense on this external three-pulley belt.
export function beltPath() {
  const pts = DRIVE.flatMap((p) =>
    Array.from({ length: 128 }, (_, i) => {
      const a = (i * Math.PI) / 64;
      return new T.Vector2(p.x + p.r * Math.cos(a), p.y + p.r * Math.sin(a));
    }),
  );
  pts.sort((a, b) => a.x - b.x || a.y - b.y);
  const cross = (a: T.Vector2, b: T.Vector2, c: T.Vector2) =>
    (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  const half = (list: T.Vector2[]) => {
    const h: T.Vector2[] = [];
    for (const p of list) {
      while (h.length > 1 && cross(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop();
      h.push(p);
    }
    return h;
  };
  const hull = half(pts)
    .slice(0, -1)
    .concat(half([...pts].reverse()).slice(0, -1));
  const curve = new T.CurvePath<T.Vector3>();
  hull.forEach((p, i) => {
    const q = hull[(i + 1) % hull.length];
    curve.add(new T.LineCurve3(new T.Vector3(p.x, p.y, 3.55), new T.Vector3(q.x, q.y, 3.55)));
  });
  return curve;
}
export function createAccessories(
  parent: T.Group,
  crank: T.Group,
  register: (mesh: T.Mesh, part: Part) => void,
) {
  const root = new T.Group();
  parent.add(root);
  const steel = new T.MeshStandardMaterial({ color: 0x9daebc, metalness: 0.92, roughness: 0.25 });
  const casting = new T.MeshStandardMaterial({ color: 0x77848c, metalness: 0.8, roughness: 0.4 });
  const rubber = new T.MeshStandardMaterial({ color: 0x10171b, metalness: 0, roughness: 0.88 });
  const copper = new T.MeshStandardMaterial({ color: 0xf28b43, metalness: 0.78, roughness: 0.28 });
  const make = (
    geo: T.BufferGeometry,
    mat: T.Material,
    p: T.Object3D,
    pos: T.Vector3,
    name: string,
    description: string,
  ) => {
    const m = new T.Mesh(geo, mat);
    m.position.copy(pos);
    m.castShadow = true;
    m.receiveShadow = true;
    p.add(m);
    register(m, { name, description });
    return m;
  };
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const disc = (
    r: number,
    h: number,
    p: T.Object3D,
    pos: T.Vector3,
    mat: T.Material,
    name: string,
    desc: string,
  ) => {
    const g = new T.CylinderGeometry(r, r, h, 48);
    g.rotateX(Math.PI / 2);
    return make(g, mat, p, pos, name, desc);
  };
  const pulleys = DRIVE.map((p, i) => {
    const group = new T.Group();
    (i === 0 ? crank : root).add(group);
    group.position.set(p.x, p.y, 3.55);
    const name = ['Crank accessory pulley', 'Water-pump pulley', 'Alternator pulley'][i];
    const desc = `The crank drives this external belt at a fixed radius ratio. ${i === 0 ? 'Reference shaft.' : i === 1 ? 'Pump speed is 1.40625 times crank speed.' : 'Alternator speed is 1.8 times crank speed.'} Pulley diameters are illustrative.`;
    disc(p.r - 0.03, 0.12, group, V(), rubber, name, desc);
    for (const z of [-0.085, 0.085])
      make(new T.TorusGeometry(p.r, 0.022, 8, 64), steel, group, V(0, 0, z), name, desc);
    disc(p.r * 0.66, 0.025, group, V(0, 0, 0.09), steel, name, desc);
    for (let j = 0; j < 6; j++) {
      const a = (j * Math.PI) / 3;
      disc(
        0.035,
        0.027,
        group,
        V(Math.sin(a) * p.r * 0.43, Math.cos(a) * p.r * 0.43, 0.11),
        rubber,
        'Pulley face recess',
        'A recessed feature in the machined pulley face.',
      );
    }
    disc(
      0.07,
      0.08,
      group,
      V(0, 0, 0.14),
      steel,
      'Accessory pulley retaining bolt',
      'Secures the pulley to its shaft.',
    );
    disc(
      0.105,
      0.4,
      root,
      V(p.x, p.y, 3.31),
      steel,
      'Accessory drive shaft',
      'Connects the pulley to the housing behind it.',
    );
    return group;
  });
  const alt = DRIVE[2];
  disc(
    0.29,
    0.54,
    root,
    V(alt.x, alt.y, 3.02),
    rubber,
    'Alternator core',
    'The alternator converts shaft power into electrical energy. Electrical output is not simulated.',
  );
  for (const z of [2.77, 3.27])
    disc(
      0.3,
      0.065,
      root,
      V(alt.x, alt.y, z),
      casting,
      'Alternator end housing',
      'Cast end plates locate the rotor bearings and support the stator.',
    );
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    const rib = make(
      new T.BoxGeometry(0.045, 0.075, 0.47),
      casting,
      root,
      V(alt.x + 0.38 * Math.sin(a), alt.y + 0.38 * Math.cos(a), 3.02),
      'Alternator ventilation rib',
      'Open spaces between the housing ribs allow cooling air through the alternator.',
    );
    rib.rotation.z = -a;
  }
  for (const z of [2.77, 3.27]) {
    make(
      new T.TorusGeometry(0.383, 0.027, 8, 48),
      casting,
      root,
      V(alt.x, alt.y, z),
      'Alternator housing lip',
      'Outer cast ring around the ventilation slots.',
    );
  }
  for (let i = 0; i < 16; i++) {
    const a = ((i + 0.5) * Math.PI) / 8;
    for (const r of [0.312, 0.345]) {
      const coil = make(
        new T.TorusGeometry(0.054, 0.014, 6, 28),
        copper,
        root,
        V(alt.x + r * Math.sin(a), alt.y + r * Math.cos(a), 3.02),
        'Alternator stator winding',
        'Insulated copper coils sit between the ventilation ribs around the driven rotor.',
      );
      coil.scale.y = 3.9;
      coil.quaternion
        .setFromAxisAngle(V(0, 0, 1), -a)
        .multiply(new T.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI / 2));
    }
  }
  const fan = pulleys[2];
  disc(
    0.34,
    0.022,
    fan,
    V(0, 0, -0.212),
    steel,
    'Alternator fan disc',
    'The fan spins with the alternator pulley.',
  );
  for (let j = 0; j < 12; j++) {
    const a = (j * Math.PI) / 6;
    const blade = make(
      new T.BoxGeometry(0.022, 0.166, 0.081),
      steel,
      fan,
      V(0.29 * Math.sin(a), 0.29 * Math.cos(a), -0.165),
      'Alternator cooling fan',
      'Canted blades pull air through the open housing as the rotor turns.',
    );
    blade.rotation.set(0.22, 0, -a - 0.26, 'ZXY');
  }
  // The idler rides on the back of the tangent run and rotates in reverse.
  const pivot = new T.Group();
  root.add(pivot);
  pivot.position.set(0.91, 0.48, 3.55);
  const arm = make(
    new T.BoxGeometry(0.147, 0.54, 0.105),
    casting,
    pivot,
    V(-0.151, 0.185, -0.135),
    'Spring tensioner arm',
    'The spring-loaded arm keeps the back of the belt in contact with the idler.',
  );
  arm.rotation.z = 0.69;
  disc(
    0.152,
    0.5,
    root,
    V(0.91, 0.48, 3.23),
    casting,
    'Belt tensioner spring',
    'The spring sits behind the pivot and takes up small changes in belt tension.',
  );
  disc(
    0.081,
    0.14,
    pivot,
    V(0, 0, -0.01),
    steel,
    'Tensioner pivot bolt',
    'The arm oscillates about this fixed bolt.',
  );
  const idler = new T.Group();
  pivot.add(idler);
  idler.position.set(-0.303, 0.37, 0);
  disc(
    0.186,
    0.159,
    idler,
    V(),
    rubber,
    'Backside idler',
    'This roller follows the smooth back of the accessory belt.',
  );
  disc(
    0.152,
    0.046,
    idler,
    V(0, 0, 0.079),
    steel,
    'Idler bearing',
    'A sealed bearing supports the freely turning roller.',
  );
  for (let n = 0; n < 5; n++)
    disc(
      0.025,
      0.01,
      idler,
      V(0.102 * Math.cos(n * Math.PI * 0.4), 0.102 * Math.sin(n * Math.PI * 0.4), 0.106),
      rubber,
      'Idler counterbore',
      'Machined recess in the rotating idler face.',
    );
  disc(
    0.054,
    0.052,
    idler,
    V(0, 0, 0.11),
    casting,
    'Idler hub',
    'The tensioner arm supports the idler spindle.',
  );
  const mount = make(
    new T.BoxGeometry(1.0, 0.12, 0.2),
    casting,
    root,
    V(-0.93, 0.66, 2.89),
    'Alternator mounting bracket',
    'A rigid bracket supports the alternator on the front of the block.',
  );
  mount.rotation.z = -0.25;
  const curve = beltPath();
  const backing = new T.BufferGeometry(),
    positions: number[] = [],
    indices: number[] = [];
  for (let i = 0; i <= 384; i++) {
    const p = curve.getPointAt(i / 384),
      d = curve.getTangentAt(i / 384);
    p.addScaledVector(V(d.y, -d.x, 0), 0.021);
    for (const offset of [-0.084, 0.084]) positions.push(p.x, p.y, p.z + offset);
    if (i < 384) {
      const a = i * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  backing.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  backing.setIndex(indices);
  backing.computeVertexNormals();
  make(
    backing,
    rubber,
    root,
    V(),
    'Belt backing',
    'Continuous reinforced backing joins the five longitudinal ribs.',
  );
  for (const offset of [-0.068, -0.034, 0, 0.034, 0.068]) {
    const belt = make(
      new T.TubeGeometry(curve, 320, 0.017, 6, false),
      rubber,
      root,
      V(0, 0, offset),
      'Accessory drive belt',
      'A continuous five-rib belt wraps the crank, water pump, and alternator pulleys. Tangent runs connect the circular wraps; no slip is modeled.',
    );
    belt.castShadow = false;
  }
  const seam = make(
    new T.BoxGeometry(0.025, 0.05, 0.17),
    casting,
    root,
    V(),
    'Belt travel marker',
    'A light seam makes belt travel visible at slowed playback speed.',
  );
  return {
    update(angle: number, load = 0, detached = false) {
      root.visible = pulleys[0].visible = !detached;
      pivot.rotation.z = (0.003 + 0.009 * load) * Math.sin((angle * Math.PI) / 45);
      idler.rotation.z = (((angle * Math.PI) / 180) * 0.45) / 0.186 - pivot.rotation.z;
      pulleys.forEach(
        (g, i) =>
          (g.rotation.z = i === 0 ? 0 : (((-angle * Math.PI) / 180) * DRIVE[0].r) / DRIVE[i].r),
      );
      const t = ((((((-angle * Math.PI) / 180) * DRIVE[0].r) / curve.getLength()) % 1) + 1) % 1;
      seam.position.copy(curve.getPointAt(t));
      seam.quaternion.setFromUnitVectors(V(0, 1, 0), curve.getTangentAt(t));
    },
  };
}
