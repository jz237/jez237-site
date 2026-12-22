import * as T from 'three';
import { instruments, type Build, type Drive } from '@/lib/dyno';
import { RAD } from '@/lib/mechanics';
import type { Settings } from './engine-scene';
import type { DetailContext } from './engine-details';
import { batchHardware } from './batching';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const turn = Math.PI * 2;

// A physical display in the room. The two screens use the same brake curve.
function dataScreen() {
  const surface = document.createElement('canvas');
  surface.width = 960;
  surface.height = 504;
  const g = surface.getContext('2d')!;
  const tex = new T.CanvasTexture(surface);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  const material = new T.MeshBasicMaterial({ map: tex, toneMapped: false });
  let prev = '';
  return {
    material,
    tex,
    draw(d: Drive, build: Build) {
      const { torque, power } = instruments(d, build);
      const key = [d.mode, d.rpm.toFixed(0), power.toFixed(), torque.toFixed()].join('/');
      if (key === prev) return;
      prev = key;
      g.fillStyle = '#08141d';
      g.fillRect(0, 0, 960, 504);
      const label = (s: string, x: number, y: number, size: number, color: string) => {
        g.font = 'bold ' + size + 'px "Consolas",monospace';
        g.fillStyle = color;
        g.fillText(s, x, y);
      };
      label('JEZ237  /  TEST CELL    08', 40, 60, 39, '#d0e0e9');
      label(d.mode.toUpperCase(), 712, 60, 34, d.mode === 'off' ? '#feb16b' : '#74e2ce');
      g.fillStyle = '#365569';
      g.fillRect(41, 86, 878, 3);
      for (const [k, [title, n, limit, accent]] of (
        [
          ['RPM', d.rpm, 7000, '#d2eaff'],
          ['LB-FT', torque, 650, '#55ceff'],
          ['HP', power, 670, '#ff8c43'],
        ] as const
      ).entries()) {
        const x = 45 + 304 * k;
        label(title, x, 164, 40, accent);
        label(String(Math.round(n)), x, 291, 99, '#f8fbff');
        for (let i = 0; i < 24; i++) {
          g.fillStyle = i / 24 < n / limit ? accent : '#223546';
          g.fillRect(x + i * 10, 332, 7, 54);
        }
      }
      label('SIMULATED   /   ABSORPTION BRAKE', 41, 463, 33, '#7ba6bc');
      tex.needsUpdate = true;
    },
  };
}

export function buildCell(c: DetailContext, scene: T.Scene, raycaster: T.Raycaster) {
  const { mesh, box, cyl, ring, axisCylinder, part, steel, black, dark } = c;
  const root = new T.Group();
  scene.add(root);
  const add = (parent: T.Group, pos = V()) => {
    const g = new T.Group();
    g.position.copy(pos);
    parent.add(g);
    return g;
  };
  const chamber = add(root),
    equipment = add(root),
    rotor = add(equipment);
  const floor = add(root);
  const walls: T.Group[] = [],
    fans: T.Group[] = [];
  const coat = (color: number, metalness = 0.46, roughness = 0.54) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const paint = coat(0x24576a, 0.56, 0.39),
    steelBlue = coat(0x485764),
    concrete = coat(0x282f33, 0.13, 0.76),
    pearl = coat(0x8e9b9d, 0.73, 0.52),
    panel = coat(0x192733, 0.26),
    seal = coat(0x111a21, 0.34),
    amber = coat(0xe19a24, 0.36, 0.43),
    hot = coat(0xb44d22),
    cold = coat(0x178eb7),
    glass = coat(0x2c5266, 0.14, 0.13);
  const light = new T.MeshBasicMaterial({ color: new T.Color(3.2, 4.07, 4.5) });
  const warm = new T.MeshBasicMaterial({ color: new T.Color(3.51, 1.32, 0.249) });
  const rect = (
    parent: T.Group,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) => {
    const b = mesh(new T.BoxGeometry(w, h, d), m, parent, V(x, y, z));
    b.castShadow = false;
    return b;
  };
  const flex = (
    parent: T.Group,
    points: T.Vector3[],
    r: number,
    m: T.Material,
    n: number,
    info?: ReturnType<typeof part>,
  ) => {
    const curve = new T.CatmullRomCurve3(points);
    mesh(new T.TubeGeometry(curve, 52, r, 20), m, parent, V(), info);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const hoop = mesh(
        new T.TorusGeometry(r + 0.008, r > 0.3 ? 0.024 : 0.008, 5, 24),
        r > 0.3 ? dark : steelBlue,
        parent,
        curve.getPointAt(t),
        info,
      );
      hoop.quaternion.setFromUnitVectors(V(0, 0, 1), curve.getTangentAt(t));
    }
  };
  rect(floor, concrete, 0, -1.694, 0, 39, 0.13, 39);
  rect(floor, steelBlue, 0, -1.594, -1.76, 8.59, 0.071, 11.25);
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 8; i++)
      rect(floor, seal, sign * (0.73 + i * 0.452), -1.555, -1.76, 0.055, 0.012, 11.21);
    rect(floor, amber, sign * 4.76, -1.623, -1.8, 0.096, 0.015, 12.18);
    rect(floor, amber, 0, -1.623, sign * 6.071 - 1.8, 9.52, 0.015, 0.088);
    for (let j = 0; j < 10; j++) {
      rect(floor, seal, sign * 5.513, -1.62, -7.432 + 1.224 * j, 0.83, 0.021, 1.194);
      for (let k = 0; k < 10; k++)
        rect(
          floor,
          steelBlue,
          sign * 5.513,
          -1.609,
          -7.945 + 1.224 * j + k * 0.114,
          0.786,
          0.017,
          0.055,
        );
    }
  }
  // Acoustic bays. Only the walls opposite the camera are drawn, just like
  // a removable wall on a film set when orbiting outside the building.
  for (let j = 0; j < 4; j++) {
    const wall = add(chamber);
    walls.push(wall);
    wall.rotation.y = j * Math.PI * 0.5;
    rect(wall, panel, 0, 4.11, -12.63, 25.46, 11.74, 0.14);
    rect(wall, seal, 0, 0.06, -12.542, 25.3, 3.47, 0.13);
    rect(wall, amber, 0, 1.812, -12.454, 25.3, 0.085, 0.08);
    for (let i = -4; i <= 4; i++) {
      const x = i * 2.74;
      rect(wall, steelBlue, x, 3.95, -12.389, 0.126, 11, 0.141);
      rect(wall, pearl, x, 1.696, -12.32, 0.19, 0.216, 0.06);
      if (i === 0 || i === -1) {
        rect(wall, steelBlue, x + 1.37, 4.017, -12.329, 2.61, 3.37, 0.137);
        rect(wall, glass, x + 1.37, 4.007, -12.246, 2.416, 3.165, 0.056);
        rect(wall, light, x + 1.37, 5.258, -12.214, 2.11, 0.055, 0.03);
        rect(wall, panel, x + 1.37, 4.69, -12.191, 2.45, 0.086, 0.032);
      } else {
        for (let k = 0; k < 12; k++)
          rect(wall, seal, x + 0.22 + 0.203 * k, 4.057, -12.462, 0.067, 3.511, 0.131);
      }
      if (i % 2 === 0) {
        rect(wall, panel, x, 6.413, -12.142, 4.56, 0.48, 0.414);
        rect(wall, light, x, 6.418, -11.926, 4.21, 0.179, 0.033);
        rect(wall, warm, x, 1.36, -12.218, 0.113, 0.11, 0.096);
      }
    }
    for (let k = 0; k < 3; k++) {
      const z = -11.84 + k * 0.246;
      const y = 7.024 + 0.205 * k;
      const pipe = cyl(0.086, 24, [steelBlue, hot, cold][k], wall, V(0, y, z));
      pipe.rotation.z = Math.PI / 2;
      for (const x of [-9, -6, -3, 0, 3, 6, 9])
        cyl(0.108, 0.08, dark, wall, V(x, y, z)).rotation.z = Math.PI / 2;
    }
  }
  const roof = add(chamber);
  rect(roof, panel, 0, 9.477, 0, 25, 0.1, 25);
  for (let i = -2; i <= 2; i++) {
    rect(roof, steelBlue, i * 4.69, 8.412, 0, 0.18, 0.34, 24.5);
    for (const z of [-7.49, 0, 7.49]) {
      rect(roof, seal, i * 4.69, 8.04, z, 0.665, 0.269, 5.93);
      rect(roof, light, i * 4.69, 7.895, z, 0.55, 0.038, 5.737);
    }
  }
  // Water brake and flexible coupling. The rotor belongs to the crank's
  // reference frame even when the casting and floor are at rest.
  const brake = part(
    'Water brake dynamometer',
    'The shaft drives the absorber. Its reaction torque and shaft speed determine the displayed power. Values are simulated.',
  );
  const shaft = part(
    'Dynamometer coupling',
    'Bolted flanges and a flexible element transmit the crank torque to the water brake.',
  );
  const skid = part(
    'Dynamometer bed',
    'Machined feet align the absorber with the axis of the crankshaft.',
  );
  box(2.75, 0.196, 2.9, steelBlue, equipment, V(0, -1.452, -5.712), skid);
  for (const x of [-0.906, 0.906]) {
    box(0.352, 0.814, 1.825, paint, equipment, V(x, -1.034, -5.74), skid);
    for (const z of [-6.6, -4.913]) {
      box(0.702, 0.136, 0.387, dark, equipment, V(x, -1.296, z), skid);
      cyl(0.078, 0.092, steel, equipment, V(x, -1.203, z), skid, 6);
    }
  }
  axisCylinder(1.019, 2.041, paint, equipment, V(0, 0, -5.735), brake);
  for (const z of [-6.746, -4.715]) {
    axisCylinder(1.068, 0.172, steelBlue, equipment, V(0, 0, z), brake);
    ring(0.954, 0.037, steel, equipment, V(0, 0, z + (z < -6 ? -0.09 : 0.09)), false, brake);
    for (let k = 0; k < 18; k++) {
      const a = (turn * k) / 18;
      cyl(
        0.068,
        0.27,
        dark,
        equipment,
        V(0.864 * Math.sin(a), 0.864 * Math.cos(a), z),
        brake,
        6,
      ).rotation.x = Math.PI / 2;
    }
  }
  for (let k = 0; k < 28; k++) {
    const a = (turn * k) / 28;
    box(
      0.064,
      0.102,
      1.825,
      paint,
      equipment,
      V(1.018 * Math.sin(a), 1.018 * Math.cos(a), -5.747),
      brake,
    ).rotation.z = -a;
  }
  axisCylinder(0.203, 1.53, steel, rotor, V(0, 0, -3.911), shaft);
  for (const z of [-3.275, -3.76, -4.071, -4.511]) {
    axisCylinder(0.383, 0.142, dark, rotor, V(0, 0, z), shaft);
    for (let i = 0; i < 6; i++)
      cyl(
        0.047,
        0.187,
        steel,
        rotor,
        V(0.306 * Math.cos((turn * i) / 6), 0.306 * Math.sin((turn * i) / 6), z),
        shaft,
        6,
      ).rotation.x = Math.PI / 2;
  }
  axisCylinder(0.354, 0.179, black, rotor, V(0, 0, -3.913), shaft);
  box(0.048, 0.107, 0.295, amber, rotor, V(0, 0.365, -3.891), shaft);
  const guard = mesh(
    new T.CylinderGeometry(0.596, 0.596, 1.177, 30, 1, true, Math.PI * 0.54, Math.PI * 0.92),
    amber,
    equipment,
    V(0, 0, -3.912),
    shaft,
  );
  guard.rotation.x = Math.PI / 2;
  amber.side = T.DoubleSide;
  for (let i = 0; i < 6; i++)
    ring(0.603, 0.018, seal, equipment, V(0, 0, -4.435 + 0.21 * i), false, shaft);
  const exhaust = part(
    'Extraction duct',
    'The flexible duct draws the exhaust away from the collector. The small air gap keeps the engine free to move.',
  );
  const plenum = add(chamber);
  const normal = add(equipment),
    boost = add(equipment);
  for (const s of [-1, 1]) {
    const bell = (parent: T.Group, p: T.Vector3) => {
      const cone = mesh(
        new T.CylinderGeometry(0.419, 0.301, 0.518, 48, 1, true),
        pearl,
        parent,
        p,
        exhaust,
      );
      cone.rotation.x = Math.PI / 2;
      ring(0.419, 0.027, steel, parent, p.clone().add(V(0, 0, 0.253)), false, exhaust);
      axisCylinder(0.31, 0.009, black, parent, p.clone().add(V(0, 0, -0.232)), exhaust);
    };
    bell(normal, V(s * 1.793, -0.705, -3.548));
    flex(
      normal,
      [
        V(s * 1.793, -0.705, -3.79),
        V(s * 1.837, -0.67, -4.47),
        V(s * 3.216, -0.373, -5.641),
        V(s * 4.19, 0.543, -6.021),
        V(s * 4.19, 2.117, -6.021),
      ],
      0.303,
      pearl,
      32,
      exhaust,
    );
    bell(boost, V(s * 3.227, 0.04, -1.009));
    flex(
      boost,
      [
        V(s * 3.227, 0.04, -1.256),
        V(s * 3.087, -0.261, -2.24),
        V(s * 3.167, -0.364, -4.532),
        V(s * 4.19, 0.611, -6.021),
        V(s * 4.19, 2.117, -6.021),
      ],
      0.303,
      pearl,
      40,
      exhaust,
    );
    flex(
      plenum,
      [
        V(s * 4.19, 2.102, -6.021),
        V(s * 4.19, 5.828, -6.021),
        V(s * 4.19, 6.346, -6.419),
        V(s * 4.19, 6.421, -11.53),
      ],
      0.326,
      steelBlue,
      10,
    );
    cyl(0.364, 0.164, amber, plenum, V(s * 4.19, 2.112, -6.021));
    // Recirculating supply and return tank.
    const coolant = part(
      'Brake water circuit',
      'The tank supplies the water brake and accepts the warm return flow.',
    );
    const x = s * 5.995;
    cyl(0.636, 2.66, steelBlue, plenum, V(x, -0.184, -6.898), coolant);
    for (const y of [-1.312, -0.543, 0.402, 1.126])
      ring(0.643, 0.046, steel, plenum, V(x, y, -6.898), true, coolant);
    cyl(0.64, 0.238, s < 0 ? cold : hot, plenum, V(x, 0.825, -6.898), coolant);
    cyl(0.274, 0.198, dark, plenum, V(x, 1.264, -6.898), coolant);
    flex(
      plenum,
      [
        V(s * 0.438, 0.532, -6.804),
        V(s * 0.86, 0.735, -7.389),
        V(s * 4.612, 0.794, -7.971),
        V(x, 1.92, -7.569),
        V(x, 1.937, -6.898),
        V(x, 1.33, -6.898),
      ],
      0.097,
      s < 0 ? cold : hot,
      8,
      coolant,
    );
    const fan = add(plenum, V(s * 6.4, 3.42, -9.753));
    fans.push(fan);
    axisCylinder(1.93, 0.341, panel, plenum, V(s * 6.4, 3.42, -10.08));
    ring(1.822, 0.102, steelBlue, plenum, V(s * 6.4, 3.42, -9.674));
    for (let k = 0; k < 9; k++) {
      const angle = (k * turn) / 9;
      const b = rect(
        fan,
        steelBlue,
        1.05 * Math.sin(angle),
        1.05 * Math.cos(angle),
        0,
        0.532,
        1.386,
        0.067,
      );
      b.rotation.set(0.22, 0.16, -angle - 0.224, 'ZXY');
    }
    axisCylinder(0.421, 0.352, paint, fan, V());
    for (let i = 1; i <= 9; i++) ring(i * 0.192, 0.017, dark, plenum, V(s * 6.4, 3.42, -9.448));
    for (let i = 0; i < 4; i++)
      rect(plenum, dark, s * 6.4, 3.42, -9.441, 0.034, 3.564, 0.036).rotation.z = (i * Math.PI) / 4;
  }
  const display = dataScreen();
  const cabinet = add(equipment, V(1.68, 2.94, -6.782));
  cabinet.rotation.y = 0.758;
  rect(equipment, steelBlue, 1.61, 0.197, -6.88, 0.166, 3.372, 0.188);
  rect(equipment, steelBlue, 1.61, -1.482, -6.88, 0.783, 0.131, 0.792);
  rect(cabinet, seal, 0, 0, 0, 3.642, 1.975, 0.158);
  rect(cabinet, steelBlue, 0, -1.477, -0.099, 0.17, 1.033, 0.18);
  const screen = mesh(
    new T.PlaneGeometry(3.47, 1.822),
    display.material,
    cabinet,
    V(0, 0, 0.083),
    brake,
  );
  screen.castShadow = false;
  rect(cabinet, warm, 1.633, -0.951, 0.081, 0.076, 0.022, 0.008);
  const batch = batchHardware(
    [floor, roof, ...walls, rotor, equipment, plenum, boost, normal, ...fans],
    raycaster,
  );
  batch(undefined, undefined, false);
  let tick = 0;
  return {
    root,
    update(
      s: Settings,
      camera: T.PerspectiveCamera,
      active: T.Object3D | undefined,
      hover: T.Object3D | undefined,
      dt: number,
      bore: number,
    ) {
      const ghosted = !!((s.isolate || s.connected) && active);
      root.visible = s.room === 'cell' && !bore && (!ghosted || !!root.getObjectById(active!.id));
      if (!root.visible) return;
      const show = s.view !== 'exploded' && s.showTime === null && s.drive.mode !== 'starting';
      equipment.visible = show && s.macro !== 'starter';
      plenum.visible = show;
      floor.visible = !ghosted && camera.position.y > -1.56;
      roof.visible = !ghosted && camera.position.y < 8.05;
      walls.forEach((wall, i) => {
        wall.visible =
          !ghosted &&
          camera.position.dot(V(Math.sin(i * Math.PI * 0.5), 0, Math.cos(i * Math.PI * 0.5))) >
            -10.94;
      });
      normal.visible = s.build !== 'turbo';
      boost.visible = !normal.visible;
      rotor.rotation.z = -s.angle * RAD;
      if (s.playing || (s.drive.mode === 'off' && s.drive.heat > 0.01))
        fans.forEach((f, i) => (f.rotation.z += dt * (i ? 1 : -1) * (2.7 + 3.84 * s.drive.heat)));
      if (tick++ % 4 === 0 || !s.playing) display.draw(s.drive, s.build);
      batch(active, hover, ghosted);
    },
    dispose() {
      display.tex.dispose();
    },
  };
}
