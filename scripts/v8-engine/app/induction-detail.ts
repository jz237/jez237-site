import * as T from 'three';
import type { DetailContext } from './engine-details';
import type { Drive } from '@/lib/dyno';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const tau = Math.PI * 2;

// Woven hose is modeled at the ends and shaded at the scale of the strands.
function hoseWeave() {
  const n = 128,
    data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const a = (x + y) / 8,
        b = (x - y) / 8;
      const w = (Math.floor(a) + Math.floor(b)) & 1 ? a : b;
      const z = 0.46 + 0.45 * Math.abs(Math.sin(Math.PI * w)) + 0.07 * Math.sin(6 * tau * w);
      const k = (y * n + x) * 4;
      data[k] = data[k + 1] = data[k + 2] = Math.floor(z * 255);
      data[k + 3] = 255;
    }
  const t = new T.DataTexture(data, n, n);
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(13, 1);
  t.needsUpdate = true;
  t.anisotropy = 4;
  return t;
}

export function compressorVane(side: number, short: boolean) {
  // A swept leading edge turns into the radial diffuser, with alternating
  // full-length and splitter blades. Local +Z faces the intake bell.
  const g = new T.BoxGeometry(1, 1, 1, 14, 5, 1),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5,
      v = p.getY(i) + 0.5,
      thickness = p.getZ(i);
    const along = short ? 0.342 + 0.658 * u : u;
    const root = 0.053 + 0.142 * along ** 2.8;
    const shroud = 0.199 + 0.081 * along ** 1.6;
    const r = root + (shroud - root) * v;
    const a =
      side * (1.06 * along + 0.487 * (1 - v) * (1 - along) + 0.095 * Math.sin(4.1 * along)) -
      (0.009 * thickness) / r;
    const z = 0.465 - 0.221 * along - 0.043 * v * (1 - along);
    p.setXYZ(i, r * Math.cos(a), r * Math.sin(a), z);
  }
  g.computeVertexNormals();
  return g;
}

// The hottest segment faces the feed. The back of the scroll and the
// contact area around the bearing flange heat less strongly.
export function scrollHeat(side: number) {
  const w = 128,
    h = 48,
    data = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const u = (tau * ((i % w) + 0.5)) / w,
      v = (tau * (Math.floor(i / w) + 0.5)) / h;
    const arc = 0.5 + 0.5 * Math.cos(u + (side === 1 ? 0.62 : 2.52));
    const heat =
      0.18 +
      0.63 * arc +
      0.133 * Math.cos(v) +
      0.031 * Math.sin(21 * u + 9 * v) +
      0.028 * Math.cos(9 * u - v);
    data.set(
      [Math.round(Math.max(0.056, heat) * 255), Math.round(255 * heat ** 2), 24, 255],
      i * 4,
    );
  }
  const map = new T.DataTexture(data, w, h);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.magFilter = map.minFilter = T.LinearFilter;
  map.needsUpdate = true;
  return map;
}

export function detailInduction(
  c: DetailContext,
  injected: T.Group,
  classic: T.Group,
  turbo: T.Group,
) {
  const { mesh, box, cyl, axisCylinder, tube, part, ring, steel, aluminum, dark, black, copper } =
    c;
  const blue = new T.MeshPhysicalMaterial({ color: 0x305d8e, metalness: 0.24, roughness: 0.59 });
  const red = new T.MeshPhysicalMaterial({ color: 0xad2515, metalness: 0.68, roughness: 0.35 });
  const green = new T.MeshStandardMaterial({ color: 0x279894, roughness: 0.68 });
  const hoseTex = hoseWeave();
  c.markingTextures.push(hoseTex);
  const braid = new T.MeshPhysicalMaterial({
    color: 0xb7c4cf,
    metalness: 0.82,
    roughness: 0.35,
    map: hoseTex,
    bumpMap: hoseTex,
    bumpScale: 0.0025,
  });
  braid.name = 'Braided stainless hose';
  const h = (
    parent: T.Group,
    points: T.Vector3[],
    r: number,
    m: T.Material,
    info: ReturnType<typeof part>,
    clipAt: number[] = [],
  ) => {
    const path = new T.CatmullRomCurve3(points);
    mesh(new T.TubeGeometry(path, Math.max(points.length * 5, 12), r, 10), m, parent, V(), info);
    for (const f of clipAt) {
      const p = path.getPointAt(f),
        a = path.getTangentAt(f);
      const tie = cyl(r + 0.007, 0.032, black, parent, p, info, 12);
      tie.quaternion.setFromUnitVectors(V(0, 1, 0), a);
      box(0.028, 0.016, 0.031, dark, parent, p.clone().add(V(0, r + 0.007, 0)), info);
    }
  };
  const wire = part(
    'Injector wiring loom',
    'The main harness branches into paired leads at each injector. Clips hold the woven sleeve clear of the throttle.',
  );
  const fuel = part(
    'Braided fuel feed',
    'A braided flexible feed and hex unions connect the supply to the two fuel rails.',
  );
  const carb = part(
    'Carburetor fuel line',
    'The two float bowls receive fuel through the braided feed and brass elbows.',
  );
  const regulator = part(
    'Fuel pressure regulator',
    'A diaphragm controls fuel rail pressure. A small signal hose references manifold pressure.',
  );
  for (const side of [-1, 1]) {
    const x = side * 1.169;
    h(
      injected,
      [
        V(x, 3.259, 2.127),
        V(x, 3.308, 1.852),
        V(x, 3.301, 0),
        V(x, 3.315, -1.75),
        V(x, 3.266, -2.449),
        V(side * 0.907, 3.148, -2.77),
        V(side * 0.51, 2.78, -2.976),
      ],
      0.042,
      black,
      wire,
      [0.05, 0.23, 0.42, 0.65, 0.835, 0.965],
    );
    for (let i = 0; i < 4; i++) {
      const id = 2 * i + (side === 1 ? 1 : 2),
        z = 1.95 - 1.3 * i + side * 0.14;
      const plug = part(
        'Injector connector · ' + id,
        'A latch locks the two-pin electrical plug to the injector. A colored seal keeps dirt and moisture out.',
        id,
      );
      box(0.123, 0.133, 0.139, black, injected, V(side * 1.124, 3.128, z), plug).rotation.z =
        side * 0.41;
      box(0.026, 0.147, 0.148, green, injected, V(side * 1.152, 3.158, z), plug).rotation.z =
        side * 0.41;
      box(0.094, 0.12, 0.147, dark, injected, V(side * 1.196, 3.172, z), plug).rotation.z =
        side * 0.41;
      box(0.057, 0.019, 0.081, steel, injected, V(side * 1.169, 3.216, z), plug);
      for (const sign of [-1, 1]) {
        const dz = 0.031 * sign;
        h(
          injected,
          [
            V(side * 1.21, 3.186, z + dz),
            V(side * 1.263, 3.241, z + dz),
            V(side * 1.253, 3.283, z + dz - 0.047),
            V(x, 3.294, z + dz - 0.116),
          ],
          0.011,
          sign > 0 ? red : black,
          plug,
        );
      }
    }
    // The front crossover curves down under the bell mouth, leaving a
    // clear view of the moving throttle plate.
    for (const [z, r, m] of [
      [2.625, 0.071, red],
      [2.702, 0.065, steel],
    ] as const)
      cyl(r, 0.078, m, injected, V(side * 0.94, 3.185, z), fuel, 6).rotation.x = Math.PI / 2;
    h(
      injected,
      [
        V(side * 0.94, 3.185, 2.718),
        V(side * 0.91, 3.089, 2.82),
        V(side * 0.64, 2.885, 2.839),
        V(0, 2.869, 2.826),
      ],
      0.046,
      braid,
      fuel,
    );
    const fuelZ = 0.56 * side;
    cyl(0.073, 0.112, copper, classic, V(0.524, 3.515, fuelZ), carb, 6).rotation.z = Math.PI / 2;
    h(
      classic,
      [
        V(0.579, 3.515, fuelZ),
        V(0.767, 3.456, fuelZ),
        V(0.836, 3.382, 0.71 * side),
        V(0.846, 3.365, 0),
      ],
      0.045,
      braid,
      carb,
    );
  }
  h(
    classic,
    [
      V(0.836, 3.369, 0),
      V(0.93, 3.292, -0.221),
      V(0.952, 3.258, -2.321),
      V(0.614, 3.139, -2.67),
      V(0.298, 2.694, -2.912),
    ],
    0.044,
    braid,
    carb,
    [0.32, 0.62],
  );
  cyl(0.14, 0.223, dark, injected, V(0.058, 3.384, -2.721), regulator);
  cyl(0.145, 0.062, red, injected, V(0.058, 3.481, -2.721), regulator, 12);
  cyl(0.06, 0.099, steel, injected, V(0.058, 3.544, -2.721), regulator, 6);
  h(
    injected,
    [
      V(0.074, 3.367, -2.715),
      V(0.383, 3.408, -2.774),
      V(0.581, 3.085, -2.85),
      V(0.649, 2.206, -2.98),
      V(0.31, 1.35, -2.662),
    ],
    0.045,
    braid,
    fuel,
    [0.45, 0.77],
  );
  h(
    injected,
    [
      V(0.036, 3.57, -2.723),
      V(-0.144, 3.613, -2.641),
      V(-0.447, 3.323, -2.258),
      V(-0.386, 3.272, -1.841),
    ],
    0.018,
    black,
    regulator,
  );

  const map = part(
    'Boost pressure sensor',
    'A sensor after the charge coolers measures the pressure in the common intake manifold.',
  );
  box(0.18, 0.118, 0.327, black, turbo, V(0.246, 3.542, -0.83), map);
  box(0.104, 0.081, 0.26, dark, turbo, V(0.236, 3.606, -0.842), map);
  box(0.154, 0.094, 0.109, blue, turbo, V(0.252, 3.568, -1.031), map);
  h(
    turbo,
    [
      V(0.26, 3.564, -1.044),
      V(0.398, 3.567, -1.38),
      V(0.642, 3.331, -1.709),
      V(1.166, 3.318, -2.091),
    ],
    0.023,
    black,
    map,
    [0.42],
  );
  const cool = part(
    'Charge cooler',
    'A separate finned air-to-air intercooler cools each compressed air stream before the two branches meet at the throttle.',
  );
  const coupler = part(
    'Charge pipe coupler',
    'A reinforced silicone sleeve and two T-bolt clamps join the cooler to the boost pipe.',
  );
  const feed = part(
    'Turbo oil feed',
    'The small braided feed carries filtered oil from the block to the turbo bearing housing.',
  );
  const drain = part(
    'Turbo oil return',
    'A larger, downhill line drains oil from the bearing housing into the sump.',
  );
  const actuator = part(
    'Wastegate actuator',
    'Rising boost moves a diaphragm and linkage to bypass part of the exhaust flow around the turbine.',
  );
  const shield = part(
    'Turbine heat shield',
    'A formed metal shield protects nearby oil lines from radiant heat.',
  );
  const arms: T.Group[] = [],
    gate: T.Group[] = [];
  for (const side of [-1, 1]) {
    const x = side * 3.56,
      z = 2.565;
    const core = new T.Group();
    core.position.set(x, 1.425, z);
    turbo.add(core);
    box(0.791, 0.563, 0.255, dark, core, V(), cool);
    for (let i = 0; i < 26; i++) {
      const dx = -0.369 + i * 0.0295;
      mesh(new T.BoxGeometry(0.012, 0.551, 0.263), aluminum, core, V(dx, 0, 0), cool);
    }
    for (let i = 0; i < 8; i++)
      mesh(new T.BoxGeometry(0.798, 0.009, 0.27), steel, core, V(0, i * 0.071 - 0.248, 0), cool);
    for (const sign of [-1, 1]) {
      box(0.068, 0.63, 0.298, steel, core, V(0.418 * sign, 0, 0), cool);
      box(0.881, 0.109, 0.308, aluminum, core, V(0, 0.323 * sign, 0), cool);
      const tank = mesh(
        new T.CylinderGeometry(0.18, 0.438, 0.154, 30),
        aluminum,
        core,
        V(0, 0.439 * sign, 0),
        cool,
      );
      tank.scale.z = 0.41;
      tank.rotation.z = sign < 0 ? Math.PI : 0;
      cyl(0.156, 0.129, aluminum, core, V(0, 0.492 * sign, 0), cool);
      const y = 0.608 * sign;
      cyl(0.174, 0.193, blue, core, V(0, y, 0), coupler);
      for (const dy of [-0.059, 0.059]) {
        cyl(0.179, 0.036, steel, core, V(0, y + dy, 0), coupler);
        box(0.097, 0.054, 0.044, dark, core, V(0.058 * side, y + dy, 0.17), coupler);
        cyl(0.014, 0.142, steel, core, V(0.071 * side, y + dy, 0.189), coupler, 10).rotation.z =
          Math.PI / 2;
      }
    }
    // Bearing center section between the exhaust scroll and the intake.
    const bx = side * 3.04;
    h(
      turbo,
      [
        V(side * 0.773, 0.747, 2.531),
        V(side * 1.426, 0.818, 2.655),
        V(side * 2.165, 1.282, 2.823),
        V(side * 2.868, 1.256, 2.533),
        V(bx, 1.05, 2.285),
        V(bx, 0.697, 2.285),
      ],
      0.032,
      braid,
      feed,
      [0.12, 0.426, 0.68],
    );
    for (const y of [0.752, 0.865]) cyl(0.075, 0.096, copper, turbo, V(bx, y, 2.285), feed, 6);
    h(
      turbo,
      [
        V(bx, 0.267, 2.292),
        V(bx, -0.117, 2.274),
        V(side * 2.627, -0.53, 2.353),
        V(side * 1.22, -0.698, 2.174),
        V(side * 0.712, -0.73, 2.171),
      ],
      0.064,
      black,
      drain,
      [0.08, 0.19, 0.87],
    );
    const can = V(side * 2.637, 0.953, 2.324);
    axisCylinder(0.157, 0.279, steel, turbo, can, actuator);
    ring(0.157, 0.011, copper, turbo, V(can.x, can.y, 2.393), false, actuator);
    const arm = new T.Group();
    arm.position.set(can.x, can.y, 2.124);
    turbo.add(arm);
    arms.push(arm);
    axisCylinder(0.025, 0.742, steel, arm, V(0, 0, -0.137), actuator);
    cyl(0.047, 0.114, copper, arm, V(0, 0, -0.162), actuator, 6).rotation.x = Math.PI / 2;
    const valve = new T.Group();
    valve.position.set(side * 2.717, 0.815, 1.66);
    turbo.add(valve);
    gate.push(valve);
    const tab = box(0.057, 0.215, 0.056, steel, valve, V(-side * 0.038, 0.071, 0), actuator);
    tab.rotation.z = side * 0.506;
    axisCylinder(0.052, 0.104, dark, valve, V(), actuator);
    h(
      turbo,
      [
        V(can.x, can.y + 0.14, 2.382),
        V(can.x, 1.167, 2.376),
        V(side * 3.214, 1.307, 2.279),
        V(side * 3.52, 1.437, 2.437),
      ],
      0.021,
      black,
      actuator,
    );
    const shroud = mesh(
      new T.CylinderGeometry(0.663, 0.663, 0.446, 32, 1, true, 0.718, 1.96),
      steel,
      turbo,
      V(bx, 0.49, 2.045),
      shield,
    );
    shroud.rotation.set(Math.PI / 2, 0, side > 0 ? 0 : Math.PI, 'ZXY');
  }
  const joint = V(0, 3.2, 2.742);
  axisCylinder(0.28, 0.184, blue, turbo, joint, coupler);
  for (const z of [2.687, 2.802]) ring(0.278, 0.016, steel, turbo, V(0, 3.2, z), false, coupler);
  return {
    update(drive: Drive) {
      const travel = T.MathUtils.smoothstep(drive.boost, 0.52, 0.96);
      arms.forEach((arm, i) => {
        arm.position.z = 2.124 - 0.111 * travel;
        gate[i].rotation.x = -0.744 * travel;
      });
    },
  };
}
