import * as T from 'three';
import { RAD } from '@/lib/mechanics';
import { gearRatio, pinionTeeth, centerDistance, rootRadius, toothProfile } from '@/lib/starter';
import type { Settings } from './engine-scene';
import type { DetailContext } from './engine-details';
import { castingType } from './emboss';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const tau = 2 * Math.PI;

export function toothGeometry(teeth: number, width: number) {
  const shape = new T.Shape(toothProfile(teeth).map(([x, y]) => new T.Vector2(x, y)));
  return new T.ExtrudeGeometry(shape, {
    depth: width,
    bevelSegments: 2,
    bevelSize: 0.0007,
    bevelThickness: 0.003,
  }).translate(0, 0, -width / 2);
}

export function fitDrive(c: DetailContext) {
  const {
    part,
    mesh,
    box,
    cyl,
    ring,
    axisCylinder,
    steel,
    headMat,
    dark,
    black,
    copper,
    block,
    crank,
    tube,
  } = c;
  const cover = new T.Group();
  block.add(cover);
  const caseInfo = part(
    'Timing cover',
    'A removable ribbed casting shields the lubricated chain. Open the cover in Service inspection to see the 2:1 drive.',
  );
  const seal = part(
    'Timing cover seal',
    'The narrow elastomer bead keeps oil inside the chain case.',
  );
  const casting = headMat.clone();
  casting.color.set(0x697781);
  const perimeter = new T.Shape();
  perimeter.moveTo(-0.415, 0.357);
  perimeter.lineTo(-0.548, 0.922);
  perimeter.bezierCurveTo(-0.566, 1.19, -0.428, 1.439, -0.208, 1.465);
  perimeter.lineTo(0.208, 1.465);
  perimeter.bezierCurveTo(0.428, 1.439, 0.566, 1.19, 0.548, 0.922);
  perimeter.lineTo(0.415, 0.357);
  perimeter.quadraticCurveTo(0, 0.744, -0.415, 0.357);
  perimeter.closePath();
  const plate = (thickness: number, edge: number, z: number, m: T.Material, info = caseInfo) =>
    mesh(
      new T.ExtrudeGeometry(perimeter, {
        depth: thickness,
        curveSegments: 16,
        bevelThickness: edge,
        bevelSize: edge,
        bevelSegments: 3,
      }),
      m,
      cover,
      V(0, 0, z),
      info,
    );
  const skirt = perimeter.clone();
  const opening = new T.Path();
  opening.moveTo(-0.35, 0.468);
  opening.quadraticCurveTo(0, 0.713, 0.35, 0.468);
  opening.lineTo(0.49, 0.919);
  opening.bezierCurveTo(0.519, 1.14, 0.372, 1.408, 0.184, 1.418);
  opening.lineTo(-0.184, 1.418);
  opening.bezierCurveTo(-0.372, 1.408, -0.519, 1.14, -0.49, 0.919);
  opening.closePath();
  skirt.holes.push(opening);
  mesh(
    new T.ExtrudeGeometry(skirt, { depth: 0.187, bevelEnabled: false, curveSegments: 16 }),
    casting,
    cover,
    V(0, 0, 2.78),
    caseInfo,
  );
  plate(0.014, 0.012, 2.967, black, seal);
  plate(0.028, 0.018, 2.986, dark);
  plate(0.057, 0.012, 3.029, casting);
  axisCylinder(0.407, 0.066, casting, cover, V(0, 0.966, 3.103), caseInfo);
  ring(0.402, 0.018, casting, cover, V(0, 0.966, 3.13), false, caseInfo);
  axisCylinder(0.155, 0.051, dark, cover, V(0, 0.966, 3.13), caseInfo);
  ring(0.151, 0.012, steel, cover, V(0, 0.966, 3.155), false, caseInfo);
  mesh(castingType('V8', 0.121), steel, cover, V(0, 0.966, 3.158), caseInfo);
  for (let k = 0; k < 12; k++) {
    const a = (tau * k) / 12;
    const rib = box(
      0.031,
      0.234,
      0.062,
      casting,
      cover,
      V(0.278 * Math.sin(a), 0.966 + 0.278 * Math.cos(a), 3.132),
      caseInfo,
    );
    rib.rotation.z = -a;
  }
  for (const side of [-1, 1])
    for (const [x, y] of [
      [0.41, 0.508],
      [0.515, 0.872],
      [0.466, 1.22],
      [0.234, 1.443],
    ]) {
      axisCylinder(0.074, 0.142, casting, cover, V(x * side, y, 3.041), caseInfo);
      ring(0.05, 0.008, steel, cover, V(x * side, y, 3.114), false, caseInfo);
      cyl(0.041, 0.042, dark, cover, V(x * side, y, 3.128), caseInfo, 6).rotation.x = Math.PI / 2;
      cyl(0.021, 0.006, black, cover, V(x * side, y, 3.15), caseInfo, 6).rotation.x = Math.PI / 2;
    }
  // Seal the lower half behind the crank pulley. This carrier remains on
  // the snout when the upper inspection lid is slid out.
  const carrier = new T.Group();
  block.add(carrier);
  axisCylinder(0.498, 0.048, casting, carrier, V(0, 0, 2.99), caseInfo);
  mesh(
    new T.CylinderGeometry(0.498, 0.498, 0.203, 48, 1, true),
    casting,
    carrier,
    V(0, 0, 2.874),
    caseInfo,
  ).rotation.x = Math.PI / 2;
  ring(0.452, 0.017, black, carrier, V(0, 0, 3.019), false, seal);
  for (const side of [-1, 1])
    box(0.185, 0.46, 0.062, casting, carrier, V(side * 0.365, 0.271, 2.999), caseInfo);

  const starter = new T.Group(),
    gear = new T.Group();
  block.add(starter);
  starter.add(gear);
  starter.position.set(centerDistance, 0, -3.03);
  const motor = part(
    'Starter motor',
    'An electric motor turns the flywheel through the sliding pinion during cranking.',
  );
  const solenoid = part(
    'Starter solenoid',
    'The solenoid moves the pinion into mesh before the electric motor spins.',
  );
  const pinion = part(
    'Starter pinion',
    'Twelve teeth engage the 60-tooth ring in this model. An overrunning clutch frees the starter when the engine catches.',
  );
  axisCylinder(0.228, 0.943, black, starter, V(0, 0, 0.897), motor);
  axisCylinder(0.211, 0.173, casting, starter, V(0, 0, 0.471), motor);
  axisCylinder(0.163, 0.118, dark, starter, V(0, 0, 0.342), motor);
  axisCylinder(0.058, 0.41, steel, starter, V(0, 0, 0.166), motor);
  for (const z of [0.518, 1.285, 1.351])
    ring(0.225, 0.017, steel, starter, V(0, 0, z), false, motor);
  for (const side of [-1, 1]) {
    axisCylinder(0.018, 0.913, steel, starter, V(0.195 * side, -0.139, 0.922), motor);
    box(0.188, 0.168, 0.137, casting, starter, V(-0.174, 0.18 * side, 0.485), motor);
    cyl(0.052, 0.067, steel, starter, V(-0.184, 0.18 * side, 0.405), motor, 6).rotation.x =
      Math.PI / 2;
  }
  axisCylinder(0.114, 0.547, dark, starter, V(0.289, 0.081, 0.788), solenoid);
  for (const z of [0.521, 1.047])
    ring(0.108, 0.011, steel, starter, V(0.289, 0.081, z), false, solenoid);
  axisCylinder(0.033, 0.087, copper, starter, V(0.289, 0.081, 1.11), solenoid);
  tube(
    [V(0.289, 0.081, 1.148), V(0.32, 0.16, 1.27), V(0.156, 0.201, 1.443), V(0, 0.14, 1.418)],
    0.021,
    copper,
    starter,
    solenoid,
  );
  axisCylinder(rootRadius(pinionTeeth), 0.132, dark, gear, V(), pinion);
  axisCylinder(0.094, 0.157, steel, gear, V(), pinion);
  axisCylinder(0.044, 0.169, black, gear, V(), pinion);
  const tooth = toothGeometry(pinionTeeth, 0.124);
  for (let i = 0; i < pinionTeeth; i++) {
    const a = ((i + 0.5) * tau) / pinionTeeth;
    mesh(tooth, steel, gear, V(), pinion).rotation.z = -a;
  }
  const surface = part(
    'Flywheel friction face',
    'The flat machined face transfers torque to the test coupling.',
  );
  axisCylinder(0.639, 0.019, steel, crank, V(0, 0, -3.116), surface);
  for (const r of [0.629, 0.588, 0.579, 0.393, 0.379, 0.326])
    ring(r, 0.004, dark, crank, V(0, 0, -3.126), false, surface);
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12;
    axisCylinder(
      0.027,
      0.006,
      dark,
      crank,
      V(0.663 * Math.cos(a), 0.663 * Math.sin(a), -3.114),
      surface,
    );
  }
  let opened = 0,
    freeAngle = 0,
    previous = 0;
  return {
    batches: [cover, carrier, starter, gear],
    update(s: Settings, reveal: boolean, explosion: number, dt: number) {
      const remove = s.service === 'timing';
      opened = T.MathUtils.damp(opened, remove ? 1 : 0, 6, dt);
      const offset = Math.max(opened, explosion);
      const slide = T.MathUtils.smoothstep(offset, 0.18, 0.98);
      const lift = T.MathUtils.smoothstep(offset, 0, 0.25);
      // Rotate about the casting itself. Its vertices are in block space,
      // three model units ahead of the origin of the crankshaft.
      const yaw = -0.31 * slide;
      cover.position.set(
        1.29 * slide - 3.04 * Math.sin(yaw),
        0.07 * slide,
        0.452 * lift + 0.256 * slide + 3.04 * (1 - Math.cos(yaw)),
      );
      cover.rotation.y = yaw;
      cover.visible = !reveal && !s.transparent;
      carrier.visible = !reveal && !s.transparent && !remove;
      const d = s.drive;
      gear.position.z = 0.222 * (1 - d.pinion);
      if (d.pinion > 0.26 || (d.mode === 'starting' && d.seconds < 0.45))
        freeAngle = s.angle * gearRatio * RAD;
      else if (d.mode === 'starting' && d.seconds > 2.21)
        freeAngle += (s.angle - previous) * RAD * 1.42 * Math.exp(-(d.seconds - 2.21) * 9);
      gear.rotation.z = freeAngle;
      previous = s.angle;
      return opened;
    },
  };
}
