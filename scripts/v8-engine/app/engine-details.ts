import * as Three from 'three';
import type { Part } from './engine-scene';

// Stationary detail is authored in the owning assembly's local frame. Rotating
// detail is parented to its existing shaft/chain link, never animated separately.
import { castingType } from './emboss';
type Materials =
  | 'steel'
  | 'aluminum'
  | 'dark'
  | 'black'
  | 'blockMat'
  | 'headMat'
  | 'coverMat'
  | 'copper';
export type DetailContext = Record<Materials, Three.MeshPhysicalMaterial> & {
  T: typeof Three;
  banks: { sign: number; block: Three.Group; head: Three.Group; covers: Three.Object3D[] }[];
  block: Three.Group;
  crank: Three.Group;
  damper: Three.Group;
  pan: Three.Mesh;
  lower: Three.Group;
  upper: Three.Group;
  mesh: (
    g: Three.BufferGeometry,
    m: Three.Material,
    p: Three.Object3D,
    v?: Three.Vector3,
    i?: Part,
  ) => Three.Mesh;
  box: (
    x: number,
    y: number,
    z: number,
    m: Three.Material,
    p: Three.Object3D,
    v?: Three.Vector3,
    i?: Part,
  ) => Three.Mesh;
  cyl: (
    r: number,
    h: number,
    m: Three.Material,
    p: Three.Object3D,
    v?: Three.Vector3,
    i?: Part,
    n?: number,
  ) => Three.Mesh;
  axisCylinder: (
    r: number,
    h: number,
    m: Three.Material,
    p: Three.Object3D,
    v?: Three.Vector3,
    i?: Part,
  ) => Three.Mesh;
  ring: (
    r: number,
    t: number,
    m: Three.Material,
    p: Three.Object3D,
    v?: Three.Vector3,
    h?: boolean,
    i?: Part,
  ) => Three.Mesh;
  bolt: (p: Three.Object3D, v: Three.Vector3) => void;
  tube: (
    points: Three.Vector3[],
    r: number,
    m: Three.Material,
    p: Three.Object3D,
    i: Part,
  ) => Three.Mesh;
  part: (name: string, description: string, cylinder?: number) => Part;
  markingTexture: (text: string) => Three.Texture;
  markingTextures: Three.Texture[];
};
export function addExhibitDetails(c: DetailContext) {
  const {
    T,
    banks,
    block,
    damper,
    pan,
    lower,
    upper,
    steel,
    aluminum,
    dark,
    black,
    blockMat,
    headMat,
    coverMat,
    copper,
    mesh,
    box,
    cyl,
    axisCylinder,
    ring,
    bolt,
    tube,
    part,
  } = c;
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const casting = part(
    'Cast rocker-cover wall',
    'A profiled aluminum shell encloses the rocker mechanism. The cover lifts away in exploded view and is removed in cutaway view.',
  );
  banks.forEach(({ sign, head, block: bank, covers }) => {
    // A hollow cover: roof already exists; walls surround, rather than fill, the rockers.
    for (const side of [-1, 1]) {
      // Rockers extend 0.72 toward the valley. Allow clearance for their full
      // swept envelope instead of putting the inner cover wall through them.
      const wallX = side * 0.55 + (side === -sign ? -sign * 0.32 : 0);
      const outline = new T.Shape();
      outline.moveTo(-2.55, 3.07);
      outline.lineTo(2.55, 3.07);
      outline.lineTo(2.55, 3.48);
      outline.lineTo(2.3, 3.5);
      outline.lineTo(-2.3, 3.5);
      outline.lineTo(-2.55, 3.48);
      outline.closePath();
      const wall = mesh(
        new T.ExtrudeGeometry(outline, {
          depth: 0.055,
          bevelEnabled: true,
          bevelSize: 0.018,
          bevelThickness: 0.015,
          bevelSegments: 3,
        }),
        coverMat,
        head,
        V(wallX, 0, 0),
        casting,
      );
      wall.rotation.y = Math.PI / 2;
      covers.push(wall);
      covers.push(
        box(
          0.12,
          0.065,
          5.25,
          aluminum,
          head,
          V(wallX, 3.06, 0),
          part(
            'Machined cover flange',
            'A flat machined rail distributes clamp load evenly along the cover gasket.',
          ),
        ),
      );
      covers.push(
        box(
          0.12,
          0.018,
          5.24,
          black,
          head,
          V(wallX, 3.015, 0),
          part(
            'Rocker-cover gasket',
            'Elastomer sealing strip prevents oil leakage at the cover joint.',
          ),
        ),
      );
      for (const z of [-2.35, -1.18, 0, 1.18, 2.35]) {
        covers.push(cyl(0.105, 0.085, coverMat, head, V(wallX + side * 0.06, 3.095, z), casting));
        covers.push(
          cyl(
            0.06,
            0.075,
            steel,
            head,
            V(wallX + side * 0.06, 3.16, z),
            part('Cover flange screw', 'Clamps the rocker cover to its gasket.'),
            6,
          ),
        );
        covers.push(
          cyl(
            0.025,
            0.003,
            black,
            head,
            V(wallX + side * 0.06, 3.199, z),
            part('Cover screw socket', 'Recess for the fastener tool.'),
            6,
          ),
        );
      }
    }
    for (const z of [-2.53, 2.53])
      covers.push(box(1.4, 0.43, 0.065, coverMat, head, V(-sign * 0.16, 3.285, z), casting));
    const crest = part(
      'JEZ237 V8 emblem',
      'Raised, bevelled lettering between the two machined pairs of cover ribs.',
    );
    const label = mesh(
      castingType('JEZ237 V8', 0.35),
      steel,
      head,
      V(-sign * 0.16, 3.724, 0.12),
      crest,
    );
    label.quaternion.setFromRotationMatrix(
      new T.Matrix4().makeBasis(V(0, 0, -sign), V(-sign, 0, 0), V(0, 1, 0)),
    );
    covers.push(label);
    covers.push(box(0.48, 0.045, 2.93, coverMat, head, V(-sign * 0.16, 3.7, 0.12), crest));
    const die = mesh(
      castingType('555', 0.125),
      headMat,
      bank,
      V(sign * 0.755, 2.05, 1.44),
      part(
        'Displacement casting',
        'A raised foundry mark identifies the nominal 5.55-liter casting.',
      ),
    );
    die.rotation.y = (sign * Math.PI) / 2;
    const ends = part(
      'Head end plate',
      'Cast ribs stiffen the end of the head. Bolts close off access to the coolant passages.',
    );
    for (const direction of [-1, 1]) {
      const z = 2.703 * direction;
      box(1.016, 0.224, 0.037, headMat, head, V(0, 2.648, z), ends);
      for (const x of [-0.408, 0.408]) {
        axisCylinder(0.094, 0.078, headMat, head, V(x, 2.648, z + 0.023 * direction), ends);
        const hex = cyl(0.054, 0.045, steel, head, V(x, 2.648, z + 0.077 * direction), ends, 6);
        hex.rotation.x = Math.PI / 2;
        axisCylinder(0.024, 0.004, dark, head, V(x, 2.648, z + 0.101 * direction), ends);
      }
      for (const y of [2.603, 2.692])
        box(0.561, 0.023, 0.042, aluminum, head, V(0, y, z + 0.018 * direction), ends);
      const plug = part(
        'Block gallery plug',
        'A removable plug closes the end of a drilled passage in the casting.',
      );
      axisCylinder(0.143, 0.066, blockMat, bank, V(0, 2.202, z), plug);
      ring(0.116, 0.013, steel, bank, V(0, 2.202, z + 0.041 * direction), false, plug);
      cyl(0.089, 0.075, copper, bank, V(0, 2.202, z + 0.045 * direction), plug, 6).rotation.x =
        Math.PI / 2;
      cyl(0.038, 0.003, dark, bank, V(0, 2.202, z + 0.083 * direction), plug, 6).rotation.x =
        Math.PI / 2;
      for (const x of [-0.354, 0.354]) {
        box(
          0.082,
          0.866,
          0.058,
          blockMat,
          bank,
          V(x, 1.797, z),
          part('Cast end rib', 'A vertical web spreads load across the end of the cylinder bank.'),
        );
        for (const y of [1.415, 2.146])
          axisCylinder(0.079, 0.056, steel, bank, V(x, y, z + 0.031 * direction), plug);
      }
    }
    for (let j = 0; j < 4; j++) {
      const id = j * 2 + (sign === 1 ? 1 : 2),
        z = 1.95 - j * 1.3 + sign * 0.14;
      // Layered core plugs and stiffening webs give the casting depth at grazing angles.
      for (const side of [-1, 1]) {
        const boss = cyl(
          0.21,
          0.055,
          blockMat,
          bank,
          V(side * 0.724, 1.73, z),
          part(
            'Core-plug casting boss',
            'Extra casting thickness supports the press-fit core plug.',
          ),
        );
        boss.rotation.z = Math.PI / 2;
        const lip = ring(
          0.165,
          0.015,
          steel,
          bank,
          V(side * 0.765, 1.73, z),
          false,
          part('Core-plug rim', 'The rolled edge seats in the machined casting opening.'),
        );
        lip.rotation.y = Math.PI / 2;
        for (const y of [1.43, 2.16]) {
          const web = box(
            0.075,
            0.075,
            0.84,
            blockMat,
            bank,
            V(side * 0.735, y, z),
            part(
              'Cast strengthening web',
              'External webs stiffen the water-jacket wall without filling the cylinder bore.',
            ),
          );
          web.rotation.x = (y > 2 ? 1 : -1) * 0.15;
        }
        const face = box(
          0.065,
          0.25,
          0.24,
          headMat,
          head,
          V(side * 0.725, 2.6, z + 0.49),
          part('Machined head mounting pad', 'A flat boss accepts the external port fastener.'),
        );
        const fasteners = new T.Group();
        head.add(fasteners);
        fasteners.position.copy(face.position).add(V(side * 0.05, 0, 0));
        fasteners.rotation.z = (-side * Math.PI) / 2;
        bolt(fasteners, V());
      }
      // Visible circumferential welds follow the actual header centerline tangent.
      const path = new T.CatmullRomCurve3([
        V(sign * 0.7, 2.61, z),
        V(sign * 1.1, 2.66, z),
        V(sign * 1.63, 2.25, z - 0.1),
        V(sign * 1.77, 1.54, z - 0.3),
        V(sign * 1.53, 1.1, z - 0.42),
      ]);
      const outlet = ring(
        0.17,
        0.018,
        steel,
        head,
        path.getPoint(1),
        false,
        part(
          `Header outlet · cylinder ${id}`,
          'The primary pipe joins the longitudinal exhaust collector at this welded socket.',
          id,
        ),
      );
      outlet.quaternion.setFromUnitVectors(V(0, 0, 1), path.getTangent(1));
    }
    tube(
      [
        V(sign * 1.53, 1.1, 2.0),
        V(sign * 1.53, 1.1, -1.4),
        V(sign * 1.62, 0.95, -2.65),
        V(sign * 1.78, 0.76, -3.0),
      ],
      0.24,
      dark,
      head,
      part(
        'Exhaust collector',
        'The four primary pipes merge into a common outlet. This compact routing is illustrative, not tuned for a particular engine.',
      ),
    );
    for (const z of [-2.5, 1.95]) {
      const flange = ring(
        0.25,
        0.035,
        steel,
        head,
        V(sign * 1.53, 1.1, z),
        false,
        part('Exhaust collector collar', 'Reinforced collar around the common exhaust collector.'),
      );
      if (z < 0) flange.position.set(sign * 1.61, 0.96, -2.6);
    }
  });
  // A perimeter-only front casting leaves both timing sprockets and chain visible.
  const frontInfo = part(
    'Timing-case perimeter',
    'The structural perimeter and mounting face of the front cover. Its inspection opening deliberately exposes the timing chain.',
  );
  const outline = new T.Shape();
  outline.moveTo(-0.58, -0.48);
  outline.lineTo(0.58, -0.48);
  outline.lineTo(0.72, 0.9);
  outline.lineTo(0.52, 1.52);
  outline.lineTo(-0.52, 1.52);
  outline.lineTo(-0.72, 0.9);
  outline.closePath();
  const hole = new T.Path();
  hole.moveTo(-0.36, -0.25);
  hole.lineTo(-0.51, 0.91);
  hole.lineTo(-0.35, 1.3);
  hole.lineTo(0.35, 1.3);
  hole.lineTo(0.51, 0.91);
  hole.lineTo(0.36, -0.25);
  hole.closePath();
  outline.holes.push(hole);
  mesh(
    new T.ExtrudeGeometry(outline, {
      depth: 0.13,
      bevelEnabled: true,
      bevelSize: 0.035,
      bevelThickness: 0.025,
      bevelSegments: 3,
    }),
    blockMat,
    block,
    V(0, 0, 2.64),
    frontInfo,
  );
  for (const [x, y] of [
    [-0.48, -0.32],
    [0.48, -0.32],
    [-0.6, 0.45],
    [0.6, 0.45],
    [-0.49, 1.2],
    [0.49, 1.2],
  ]) {
    const screw = new T.Group();
    block.add(screw);
    screw.position.set(x, y, 2.84);
    screw.rotation.x = Math.PI / 2;
    bolt(screw, V());
  }
  for (const gear of [lower, upper]) {
    const r = gear === upper ? 0.27 : 0.12;
    const mark = part(
      'Timing index mark',
      'The two brass marks face each other once per two crank revolutions, at 0° on this model’s timeline.',
    );
    const timingIndex = gear === upper ? -0.325 : 0.143;
    axisCylinder(0.018, 0.012, copper, gear, V(0, timingIndex, 0.067), mark);
    const hardware = part(
      'Cam sprocket fixing',
      'Three high-strength bolts fasten the driven sprocket to the camshaft flange.',
    );
    if (gear === upper) {
      ring(0.161, 0.008, steel, gear, V(0, 0, 0.061), false, hardware);
      ring(0.22, 0.005, dark, gear, V(0, 0, 0.061), false, hardware);
      for (let i = 0; i < 3; i++) {
        const a = ((i * 2 + 1) * Math.PI) / 3,
          x = 0.125 * Math.sin(a),
          y = 0.125 * Math.cos(a);
        axisCylinder(0.041, 0.012, steel, gear, V(x, y, 0.067), hardware);
        cyl(0.032, 0.035, dark, gear, V(x, y, 0.081), hardware, 6).rotation.x = Math.PI / 2;
        cyl(0.017, 0.002, black, gear, V(x, y, 0.099), hardware, 6).rotation.x = Math.PI / 2;
      }
    }
    for (let n = 0; n < 6; n++) {
      const a = (n * Math.PI) / 3;
      axisCylinder(
        r * 0.22,
        0.007,
        black,
        gear,
        V(Math.sin(a) * r, Math.cos(a) * r, 0.061),
        part('Sprocket face recess', 'Shallow recessed machining on the timing sprocket face.'),
      );
    }
    axisCylinder(
      0.085,
      0.06,
      steel,
      gear,
      V(0, 0, 0.09),
      part(
        'Sprocket retaining hub',
        'Locates and secures the timing sprocket concentrically on its shaft.',
      ),
    );
  }
  for (const side of [-1, 1]) {
    const info = part(
      'Timing chain guide',
      'A fixed wear strip steadies the straight span of the timing chain.',
    );
    const guide = box(0.066, 0.71, 0.175, black, lower.parent!, V(side * 0.422, 0.43, 2.88), info);
    guide.rotation.z = -side * 0.231;
    for (const y of [0.23, 0.62])
      axisCylinder(0.048, 0.19, steel, lower.parent!, V(side * (0.405 + y * 0.225), y, 2.88), info);
  }
  const panInfo = part(
    'Sump stiffening rib',
    'Pressed ribs stiffen the oil reservoir and reduce panel vibration.',
  );
  for (let j = 0; j < 9; j++)
    box(1.28, 0.045, 0.065, dark, pan, V(0, -0.215, -2.25 + j * 0.56), panInfo);
  for (const side of [-1, 1])
    for (let j = 0; j < 6; j++) {
      box(
        0.065,
        0.2,
        0.085,
        aluminum,
        pan,
        V(side * 0.74, 0, -2.3 + j * 0.92),
        part('Sump flange reinforcement', 'Reinforced tabs support the bolted oil-pan flange.'),
      );
    }
  // Pump volute and hose clamps add serviceable hardware without a fictitious drive.
  const pump = part(
    'Water-pump mounting flange',
    'Machined mounting face behind the belt-driven water-pump pulley.',
  );
  axisCylinder(0.34, 0.075, headMat, block, V(0, 1.85, 2.92), pump);
  ring(0.245, 0.025, steel, block, V(0, 1.85, 3.2), false, pump);
  for (let n = 0; n < 4; n++) {
    const a = Math.PI / 4 + (n * Math.PI) / 2;
    const g = new T.Group();
    block.add(g);
    g.position.set(Math.sin(a) * 0.29, 1.85 + Math.cos(a) * 0.29, 3.02);
    g.rotation.x = Math.PI / 2;
    bolt(g, V());
  }
  const caseInfo = part(
    'Timing-case register',
    'Machined ribs and circular bolt pads stiffen the front face around the cam drive.',
  );
  for (const side of [-1, 1]) {
    for (const y of [0.29, 0.64, 0.99]) {
      const rib = box(
        0.082,
        0.344,
        0.135,
        aluminum,
        block,
        V(side * (0.57 + y * 0.061), y, 2.79),
        caseInfo,
      );
      rib.rotation.z = -side * 0.105;
      axisCylinder(0.049, 0.061, dark, block, V(side * (0.57 + y * 0.061), y, 2.861), caseInfo);
    }
  }
  const hosePath = new T.CatmullRomCurve3([V(0, 1.85, 3.19), V(0.5, 2, 3.15), V(0.85, 2, 2.72)]);
  for (const t of [0.12, 0.85]) {
    const clamp = ring(
      0.099,
      0.016,
      steel,
      block,
      hosePath.getPoint(t),
      false,
      part('Coolant-hose clamp', 'A stainless band compresses the hose onto its outlet fitting.'),
    );
    clamp.quaternion.setFromUnitVectors(V(0, 0, 1), hosePath.getTangent(t));
  }
  const pulleyInfo = part(
    'Harmonic-damper face',
    'Concentric machined faces and an elastomer ring help identify the crankshaft vibration damper.',
  );
  // Hide the face and the elastomer insert together during timing inspection.
  axisCylinder(0.439, 0.079, dark, damper, V(0, 0, 3.243), pulleyInfo);
  axisCylinder(0.436, 0.027, steel, damper, V(0, 0, 3.295), pulleyInfo);
  for (const r of [0.34, 0.39, 0.44])
    ring(r, 0.013, dark, damper, V(0, 0, 3.31), false, pulleyInfo);
}
