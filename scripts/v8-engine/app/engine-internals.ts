import * as T from 'three';
import type { DetailContext } from './engine-details';
import { PHASES, R, RAD, stemHeight, rockerArm, rollerCenter, rollerRadius } from '@/lib/mechanics';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const tau = Math.PI * 2;

// Form a round opening in the curved journal rather than marking it with a
// dot. Remap the four sides of a small square of quads onto a circular rim.
export function journalGeometry(radius: number, length: number) {
  const cols = 64,
    rows = 32,
    half = 2;
  const geo = new T.CylinderGeometry(radius, radius, length, cols, rows, false, -Math.PI, tau);
  const p = geo.attributes.position;
  for (let j = -half; j <= half; j++)
    for (let i = -half; i <= half; i++) {
      if (Math.max(Math.abs(i), Math.abs(j)) !== half) continue;
      const a = Math.atan2(j, i),
        x = 0.031 * Math.cos(a);
      p.setXYZ(
        (j + rows / 2) * (cols + 1) + i + cols / 2,
        x,
        -0.031 * Math.sin(a),
        Math.sqrt(radius * radius - x * x),
      );
    }
  const idx = geo.index!,
    triangles = [];
  for (let k = 0; k < idx.count; k += 3) {
    const points = [idx.getX(k), idx.getX(k + 1), idx.getX(k + 2)];
    const face = points.every(
      (v) =>
        Math.abs((v % (cols + 1)) - cols / 2) <= half &&
        Math.abs(Math.floor(v / (cols + 1)) - rows / 2) <= half,
    );
    if (!face) triangles.push(...points);
  }
  geo.setIndex(triangles);
  geo.computeVertexNormals();
  return geo;
}

type Valve = {
  id: number;
  type: string;
  moving: T.Group;
  rocker: T.Group;
  bank: T.Group;
  z: number;
};

export function detailInternals(c: DetailContext, valves: Valve[], stain: T.Texture) {
  const { mesh, part, box, cyl, axisCylinder, ring, steel, dark, black, copper, crank } = c;
  const alloy = new T.MeshPhysicalMaterial({
    color: 0xc68b36,
    metalness: 0.85,
    roughness: 0.265,
    clearcoat: 0.35,
  });
  alloy.name = 'Anodized aluminum';
  const scale = new T.MeshStandardMaterial({
    color: 0x544438,
    metalness: 0.19,
    roughness: 0.88,
    map: stain,
  });
  scale.name = 'Heat-aged steel';
  const oil = new T.MeshPhysicalMaterial({
    color: 0x6c441a,
    metalness: 0.64,
    roughness: 0.21,
    clearcoat: 0.94,
    clearcoatRoughness: 0.075,
  });
  oil.name = 'Oil-wet bronze';
  const ports = part(
    'Crankshaft oil drilling',
    'Oil enters through the main journal and feeds the connecting-rod bearing through the crank.',
  );
  const drill = (r: number, z: number, angle: number, x = 0, y = 0) => {
    const hole = new T.Group();
    hole.position.set(x, y, z);
    hole.rotation.z = angle;
    crank.add(hole);
    const wall = mesh(
      new T.CylinderGeometry(0.031, 0.029, 0.112, 16, 1, true),
      oil,
      hole,
      V(0, -r + 0.055, 0),
      ports,
    );
    (wall.material as T.Material).side = T.DoubleSide;
    cyl(0.031, 0.004, black, hole, V(0, -r + 0.11, 0), ports, 16);
    ring(0.031, 0.0035, steel, hole, V(0, -r + 0.001, 0), true, ports);
  };
  for (let k = 0; k <= 4; k++) drill(0.19, 2.6 - k * 1.3, k * 1.4);
  PHASES.forEach((phase, k) =>
    drill(0.16, 1.95 - k * 1.3, -phase * RAD, R * Math.sin(phase * RAD), R * Math.cos(phase * RAD)),
  );

  // The fork pivots with the rocker. The studs, bronze guides and seats
  // remain stationary while the retainers travel with the valve stem.
  const rollers: { roller: T.Mesh; sign: number }[] = [];
  for (const v of valves) {
    const { id, bank, rocker, moving, z } = v;
    const s = id % 2 ? 1 : -1;
    const ri = part(
      'Rocker arm ' + id,
      'The pushrod pivots this forged fork about the stud. A roller sweeps across the valve tip.',
      id,
    );
    const pad = part(
      'Rocker tip roller · ' + id,
      'The roller reduces sliding friction where the rocker presses the valve stem.',
      id,
    );
    const vi = part(
      'Valve guide · ' + id,
      'A fixed bronze sleeve controls side motion of the stem. The small elastomer seal meters oil.',
      id,
    );
    const seat = part(
      'Valve seat · ' + id,
      'The tapered face closes against the cut angle of this hardened insert.',
      id,
    );
    const adjust = part(
      'Rocker adjuster · ' + id,
      'A locking screw secures the setting on the rocker stud.',
      id,
    );
    const stem = mesh(
      new T.LatheGeometry(
        [
          [0.033, 2.555],
          [0.049, 2.56],
          [0.054, 2.595],
          [0.054, 2.856],
          [0.043, 2.88],
          [0.033, 2.88],
          [0.033, 2.555],
        ].map(([a, b]) => new T.Vector2(a, b)),
        16,
      ),
      copper,
      bank,
      V(0, 0, z),
      vi,
    );
    stem.castShadow = false;
    ring(0.049, 0.012, black, bank, V(0, 2.874, z), true, vi);
    ring(0.056, 0.005, steel, bank, V(0, 2.873, z), true, vi);
    const profile = [
      [0.171, 2.502],
      [0.191, 2.5],
      [0.192, 2.567],
      [0.143, 2.567],
      [0.143, 2.532],
      [0.171, 2.502],
    ];
    mesh(
      new T.LatheGeometry(
        profile.map(([a, b]) => new T.Vector2(a, b)),
        36,
      ),
      dark,
      bank,
      V(0, 0, z),
      seat,
    );
    ring(0.17, 0.004, steel, bank, V(0, 2.504, z), true, seat);
    const carbon = part(
      'Valve face deposits · ' + id,
      'A narrow polished margin surrounds a textured combustion deposit on the valve head.',
      id,
    );
    cyl(v.type === 'exhaust' ? 0.146 : 0.126, 0.003, scale, moving, V(0, 2.482, 0), carbon, 36);
    ring(0.144, 0.0025, oil, moving, V(0, 2.483, 0), true, carbon);
    cyl(0.109, 0.016, dark, bank, V(0, 2.818, z), vi);
    cyl(0.043, 0.024, steel, moving, V(0, stemHeight - 0.012, 0), pad, 16);
    for (const side of [-1, 1]) {
      const outline = new T.Shape();
      const points = [
        [-0.373, 0.037],
        [-0.328, 0.073],
        [-0.097, 0.114],
        [0.044, 0.116],
        [0.31, 0.08],
        [0.385, 0.068],
        [0.394, 0.008],
        [0.356, -0.007],
        [0.27, 0.004],
        [0.081, -0.033],
        [-0.078, -0.044],
        [-0.347, -0.028],
      ];
      points.forEach(([x, y], i) => (i ? outline.lineTo(s * x, y) : outline.moveTo(s * x, y)));
      outline.closePath();
      mesh(
        new T.ExtrudeGeometry(outline, {
          depth: 0.023,
          bevelSize: 0.008,
          bevelThickness: 0.006,
          bevelSegments: 2,
        }),
        alloy,
        rocker,
        V(0, 0, 0.064 * side - 0.0115),
        ri,
      );
      axisCylinder(0.025, 0.012, steel, rocker, V(rockerArm * s, rollerCenter, side * 0.084), pad);
      axisCylinder(0.014, 0.012, dark, rocker, V(rockerArm * s, rollerCenter, side * 0.09), pad);
      axisCylinder(0.046, 0.02, dark, rocker, V(0, 0, side * 0.088), ri);
    }
    box(0.505, 0.055, 0.105, alloy, rocker, V(-s * 0.077, 0.02, 0), ri);
    cyl(0.061, 0.042, dark, rocker, V(-s * 0.347, 0.001, 0), ri);
    const roller = axisCylinder(
      rollerRadius,
      0.086,
      steel,
      rocker,
      V(rockerArm * s, rollerCenter, 0),
      pad,
    );
    rollers.push({ roller, sign: s });
    ring(0.036, 0.004, dark, roller, V(0, 0.036, 0), true, pad);
    const nut = V(-s * 0.36, 3.355, z);
    cyl(0.073, 0.096, dark, bank, nut, adjust, 6);
    cyl(0.047, 0.021, steel, bank, V(nut.x, 3.409, z), adjust, 12);
    cyl(0.026, 0.003, black, bank, V(nut.x, 3.42, z), adjust, 6);
  }
  // Follow the moving contact, with the roller axle a fixed radius from the pivot.
  return () => {
    rollers.forEach(({ roller, sign }, i) => {
      const a = valves[i].rocker.rotation.z;
      const sweep = sign * rockerArm * (Math.cos(a) - 1) - rollerCenter * Math.sin(a);
      roller.rotation.y = -sweep / rollerRadius - a;
    });
  };
}
