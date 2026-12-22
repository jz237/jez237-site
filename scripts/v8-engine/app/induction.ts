import * as T from 'three';
import type { DetailContext } from './engine-details';
import type { Build, Drive } from '@/lib/dyno';
import { turbineStep } from '@/lib/dyno';
import { detailInduction, compressorVane, scrollHeat } from './induction-detail';
import { RAD } from '@/lib/mechanics';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const turn = Math.PI * 2;

function group(parent: T.Object3D, pos = V()) {
  const g = new T.Group();
  g.position.copy(pos);
  parent.add(g);
  return g;
}

// These induction assemblies share one short block. Each assembly owns its
// fasteners and follows its parent during inspection and separation.
export function createInduction(c: DetailContext, intake: T.Group, plenum: T.Group, plate: T.Mesh) {
  const { steel, aluminum, dark, black, copper, mesh, box, axisCylinder, cyl, ring, tube, part } =
    c;
  const gold = new T.MeshPhysicalMaterial({ color: 0xffbc55, metalness: 0.82, roughness: 0.24 });
  gold.name = 'Anodized gold';
  const red = new T.MeshPhysicalMaterial({
    color: 0xd42012,
    metalness: 0.35,
    roughness: 0.3,
    clearcoat: 0.6,
  });
  red.name = 'Painted metal';
  const paper = new T.MeshStandardMaterial({ color: 0xf4c086, metalness: 0.05, roughness: 0.84 });
  paper.name = 'Pleated filter paper';
  const alloy = new T.MeshPhysicalMaterial({
    color: 0xe6eff3,
    metalness: 0.96,
    roughness: 0.16,
    clearcoat: 0.22,
  });
  alloy.name = 'Polished aluminum';
  const vaneFinish = new T.MeshPhysicalMaterial({
    color: 0xd9e1eb,
    metalness: 0.81,
    roughness: 0.32,
    clearcoat: 0.25,
  });
  vaneFinish.name = 'Milled compressor alloy';
  const injected = group(intake);
  const classic = group(intake);
  const blower = group(intake);
  const belt = group(c.block);
  const turbo = group(intake);
  const blades: T.Group[] = [];
  const hotHousings: T.Mesh[] = [];
  const details = detailInduction(c, injected, classic, turbo);
  const shutters: T.Mesh[] = [];
  const flared = part(
    'Throttle inlet',
    'A radiused lip guides air into the throttle. Hold the accelerator to rotate the plate.',
  );
  ring(0.258, 0.031, alloy, plenum, V(0, 3.2, 2.668), false, flared);
  const spindle = cyl(0.023, 0.61, steel, plenum, V(0, 3.2, 2.49), flared);
  spindle.rotation.z = Math.PI / 2;
  for (const x of [-0.105, 0.105]) axisCylinder(0.025, 0.034, steel, plate, V(x, 0, 0), flared);
  const actuator = part(
    'Throttle linkage',
    'The accelerator rotates this lever and the shaft through the center of the butterfly.',
  );
  const lever = group(plenum, V(0.316, 3.2, 2.49));
  cyl(0.11, 0.081, dark, lever, V(), actuator).rotation.z = Math.PI / 2;
  box(0.042, 0.24, 0.068, alloy, lever, V(0.048, 0.067, 0), actuator);
  cyl(0.041, 0.078, gold, lever, V(0.054, 0.16, 0), actuator, 6).rotation.z = Math.PI / 2;
  cyl(0.047, 0.107, gold, lever, V(0.043, 0, 0), actuator, 6).rotation.z = Math.PI / 2;
  const sensor = part(
    'Throttle position sensor',
    'The sensor housing sits at the opposite end of the butterfly shaft.',
  );
  box(0.14, 0.21, 0.18, black, plenum, V(-0.324, 3.2, 2.49), sensor);
  tube(
    [V(-0.39, 3.2, 2.49), V(-0.5, 3.23, 2.35), V(-0.57, 3.12, 1.81), V(-0.76, 3.06, 1.7)],
    0.027,
    black,
    plenum,
    sensor,
  );
  for (const z of [2.305, 2.376]) ring(0.249, 0.016, alloy, plenum, V(0, 3.2, z), false, flared);
  // Raised plenum ribs, studs, braided lines and end fittings stay clear
  // of the removable covers and the swept arc of the throttle linkage.
  for (const side of [-1, 1]) {
    const info = part(
      'Fuel rail',
      'A common fuel supply feeds the four port injectors on this bank.',
    );
    axisCylinder(0.077, 4.99, gold, injected, V(side * 0.94, 3.185, 0), info);
    for (const z of [-2.48, 2.48]) {
      const end = cyl(0.092, 0.13, dark, injected, V(side * 0.94, 3.185, z), info, 6);
      end.rotation.x = Math.PI / 2;
      ring(0.079, 0.011, red, injected, V(side * 0.94, 3.185, z * 0.963), false, info);
    }
    for (const z of [-1.79, 0.03, 1.83]) {
      const saddle = part(
        'Fuel rail saddle',
        'A split clamp secures the injector rail above the intake runners.',
      );
      box(0.231, 0.11, 0.128, dark, injected, V(side * 0.927, 3.139, z), saddle);
      ring(0.081, 0.02, steel, injected, V(side * 0.94, 3.185, z), false, saddle);
      cyl(0.033, 0.069, alloy, injected, V(side * 0.855, 3.215, z), saddle, 6);
    }
    const fitting = part(
      'Rail end fitting',
      'Flats on this threaded coupling accept a service wrench.',
    );
    axisCylinder(0.056, 0.125, alloy, injected, V(0.94 * side, 3.185, 2.57), fitting);
    ring(0.038, 0.008, black, injected, V(0.94 * side, 3.185, 2.634), false, fitting);
    tube(
      [V(side * 0.94, 3.185, -2.52), V(side * 0.93, 3.36, -2.74), V(0, 3.4, -2.72)],
      0.038,
      black,
      injected,
      info,
    );
    for (let i = 0; i < 4; i++) {
      const id = 2 * i + (side === 1 ? 1 : 2),
        z = 1.95 - 1.3 * i + side * 0.14;
      const injector = group(injected, V(side * 0.94, 3.18, z));
      injector.rotation.z = side * 0.43;
      const feed = part(
        'Port injector · ' + id,
        'The injector meters fuel near the intake port. The blue mist illustrates the incoming charge.',
        id,
      );
      cyl(0.065, 0.29, dark, injector, V(0, -0.18, 0), feed);
      cyl(0.042, 0.185, steel, injector, V(0, -0.35, 0), feed);
      for (const y of [-0.09, -0.25]) ring(0.064, 0.013, red, injector, V(0, y, 0), true, feed);
      box(0.12, 0.095, 0.13, black, injector, V(0.075 * side, -0.15, 0), feed);
    }
  }
  // Carbureted manifold and air cleaner.
  const carb = part(
    'Four-barrel carburetor',
    'Four throttle plates beneath the venturis meter the mixture entering this common manifold.',
  );
  box(
    1.13,
    0.42,
    4.45,
    aluminum,
    classic,
    V(0, 3.19, 0),
    part('Intake plenum', 'A shared manifold feeds the eight curved intake runners.'),
  );
  box(1.22, 0.105, 1.38, alloy, classic, V(0, 3.45, 0), carb);
  for (const x of [-0.215, 0.215])
    for (const z of [-0.215, 0.215]) {
      const barrel = mesh(
        new T.CylinderGeometry(0.209, 0.175, 0.53, 36, 1, true),
        gold,
        classic,
        V(x, 3.745, z),
        carb,
      );
      ring(0.192, 0.02, copper, barrel, V(), true, carb);
      shutters.push(cyl(0.17, 0.019, steel, classic, V(x, 3.67, z), carb));
    }
  for (const z of [-0.56, 0.56]) {
    box(
      0.96,
      0.37,
      0.24,
      gold,
      classic,
      V(0, 3.73, z),
      part('Carburetor float bowl', 'This reservoir supplies fuel to the metering circuits.'),
    );
    for (const x of [-0.34, 0, 0.34])
      axisCylinder(0.045, 0.27, steel, classic, V(x, 3.74, z), carb);
  }
  const filter = part(
    'Air cleaner',
    'Pleated paper increases the filter surface around the four-barrel inlet.',
  );
  const pleats = new T.CylinderGeometry(1.13, 1.13, 0.442, 240, 1, true);
  const p = pleats.attributes.position;
  for (let i = 0; i < p.count; i++)
    if ((i % 241) % 2 === 1) {
      p.setX(i, p.getX(i) * 0.94);
      p.setZ(i, p.getZ(i) * 0.94);
    }
  pleats.computeVertexNormals();
  mesh(pleats, paper, classic, V(0, 4.214, 0), filter);
  for (const y of [3.98, 4.445]) {
    cyl(1.177, 0.062, alloy, classic, V(0, y, 0), filter);
    ring(1.167, 0.028, alloy, classic, V(0, y, 0), true, filter);
  }
  for (const r of [0.95, 0.81, 0.39]) ring(r, 0.027, steel, classic, V(0, 4.48, 0), true, filter);
  cyl(0.31, 0.054, red, classic, V(0, 4.49, 0), filter);
  const nut = part('Air cleaner wing nut', 'Undo this fastener to remove the filter lid.');
  cyl(0.07, 0.127, alloy, classic, V(0, 4.55, 0), nut, 6);
  for (const side of [-1, 1])
    box(0.11, 0.095, 0.04, alloy, classic, V(side * 0.09, 4.58, 0), nut).rotation.z = side * 0.42;

  // Lobed rotors have the same pitch, opposite spin and a half-lobe offset.
  const roots = part(
    'Roots supercharger',
    'A belt turns two counter-rotating lobed rotors. Air is carried around the housing into the intake manifold.',
  );
  box(
    1.35,
    0.31,
    4.41,
    dark,
    blower,
    V(0, 3.19, 0),
    part('Intake plenum', 'The blower discharges into this shared intake manifold.'),
  );
  for (const y of [3.36, 4.19]) box(1.67, 0.115, 3.67, steel, blower, V(0, y, 0), roots);
  for (const z of [-1.75, 1.75]) {
    box(1.66, 0.83, 0.145, aluminum, blower, V(0, 3.765, z), roots);
    for (const x of [-0.66, 0.66])
      for (const y of [3.5, 4.04]) axisCylinder(0.055, 0.19, alloy, blower, V(x, y, z), roots);
  }
  const shells: T.Mesh[] = [];
  const rotors: T.Group[] = [];
  for (const side of [-1, 1]) {
    const rotor = group(blower, V(side * 0.343, 3.777, 0));
    rotors.push(rotor);
    const rotorInfo = part(
      'Blower rotor',
      'Helical lobes carry pockets of intake air. Timing gears keep the two rotors phased.',
    );
    const surface = new T.CylinderGeometry(1, 1, 3.34, 84, 40, true);
    const pos = surface.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const a = Math.atan2(pos.getX(i), pos.getZ(i)),
        y = pos.getY(i);
      const r = 0.333 + 0.061 * Math.cos(3 * a + side * y * 1.15);
      pos.setX(i, r * Math.sin(a));
      pos.setZ(i, r * Math.cos(a));
    }
    surface.rotateX(Math.PI / 2);
    surface.computeVertexNormals();
    mesh(surface, alloy, rotor, V(), rotorInfo);
    axisCylinder(0.135, 3.7, dark, rotor, V(), rotorInfo);
    const wall = box(0.104, 0.78, 3.36, aluminum, blower, V(side * 0.798, 3.77, 0), roots);
    shells.push(wall);
    for (let n = -5; n <= 5; n++)
      shells.push(box(0.146, 0.74, 0.062, steel, blower, V(side * 0.8, 3.77, n * 0.289), roots));
    for (const y of [3.51, 4.02])
      box(0.08, 0.073, 3.45, steel, blower, V(side * 0.838, y, 0), roots);
  }
  const scoop = part('Blower scoop', 'Three butterflies control the inlet to the supercharger.');
  box(1.47, 0.185, 1.64, aluminum, blower, V(0, 4.315, 0), scoop);
  box(1.92, 0.72, 1.75, alloy, blower, V(0, 4.724, 0.02), scoop);
  const butterflies: T.Mesh[] = [];
  for (const x of [-0.598, 0, 0.598]) {
    axisCylinder(0.274, 0.07, black, blower, V(x, 4.72, 0.887), scoop);
    mesh(
      new T.CylinderGeometry(0.277, 0.277, 0.29, 40, 1, true),
      alloy,
      blower,
      V(x, 4.72, 1.046),
      scoop,
    ).rotation.x = Math.PI / 2;
    ring(0.271, 0.022, alloy, blower, V(x, 4.72, 1.19), false, scoop);
    butterflies.push(axisCylinder(0.254, 0.019, red, blower, V(x, 4.72, 1.078), scoop));
    cyl(0.022, 0.538, steel, blower, V(x, 4.72, 1.075), scoop).rotation.z = Math.PI / 2;
  }
  const pulley = part(
    'Blower drive',
    'The crank drives a separate front belt. Matching pulley diameters give an illustrative one-to-one ratio.',
  );
  axisCylinder(0.165, 2.02, steel, belt, V(0, 3.78, 2.81), pulley);
  axisCylinder(0.12, 0.31, steel, belt, V(0, 0, 3.8), pulley);
  const wheels = [0, 3.78].map((y) => {
    const g = group(belt, V(0, y, 3.93));
    axisCylinder(0.33, 0.239, black, g, V(), pulley);
    axisCylinder(0.28, 0.28, alloy, g, V(), pulley);
    for (let i = 0; i < 8; i++)
      axisCylinder(
        0.045,
        0.025,
        dark,
        g,
        V(0.19 * Math.cos((i * turn) / 8), 0.19 * Math.sin((i * turn) / 8), 0.14),
        pulley,
      );
    return g;
  });
  for (const x of [-0.317, 0.317]) box(0.038, 3.78, 0.236, black, belt, V(x, 1.89, 3.93), pulley);
  const marker = box(0.045, 0.058, 0.24, gold, belt, V(), pulley);

  // Each collector feeds its own turbine. Separate cold-side pipes return to
  // a common throttle, with the compressor open at the front for inspection.
  const turbine = part(
    'Turbocharger turbine',
    'Exhaust flowing through the hot side drives a coaxial compressor. Rotor speed is illustrative.',
  );
  const compressor = part(
    'Turbo compressor',
    'The exposed wheel draws air axially and discharges it into the curved volute.',
  );
  const charge = part(
    'Charge pipe',
    'Two finned charge coolers reduce the air temperature before the compressor outlets meet ahead of the throttle.',
  );
  for (const side of [-1, 1]) {
    const center = V(side * 3.04, 0.49, 2.33);
    const turboUnit = group(turbo, center);
    const bladesGroup = group(turboUnit);
    blades.push(bladesGroup);
    tube(
      [
        V(side * 1.86, -0.303, 1.93),
        V(side * 2.42, -0.31, 1.94),
        V(side * 2.95, -0.12, 1.98),
        V(side * 3.38, 0.28, 2.02),
      ],
      0.196,
      dark,
      turbo,
      turbine,
    );
    const heatMap = scrollHeat(side);
    c.markingTextures.push(heatMap);
    const hot = mesh(
      new T.TorusGeometry(0.415, 0.19, 18, 64),
      new T.MeshPhysicalMaterial({
        color: 0x846047,
        metalness: 0.75,
        roughness: 0.49,
        emissive: 0xff4204,
        emissiveMap: heatMap,
        emissiveIntensity: 0,
      }),
      turboUnit,
      V(0, 0, -0.285),
      turbine,
    );
    hotHousings.push(hot);
    ring(0.44, 0.024, steel, hot, V(0, 0, 0.171), false, turbine);
    axisCylinder(0.185, 0.453, dark, turboUnit, V(0, 0, -0.048), turbine);
    axisCylinder(0.071, 0.72, steel, bladesGroup, V(0, 0, -0.093), turbine);
    tube(
      [V(0, 0, -0.3), V(0, 0, -0.89), V(side * 0.19, -0.3, -1.29), V(side * 0.19, -0.45, -2.9)],
      0.22,
      dark,
      turboUnit,
      turbine,
    );
    const outlet = part(
      'Turbine downpipe outlet',
      'A rolled exit lip surrounds the carbon-darkened inner wall of the downpipe.',
    );
    ring(0.219, 0.009, steel, turboUnit, V(side * 0.19, -0.45, -2.9), false, outlet);
    const deposits = mesh(
      new T.CylinderGeometry(0.204, 0.215, 0.37, 36, 1, true),
      new T.MeshStandardMaterial({ color: 0x161411, roughness: 0.954, side: T.DoubleSide }),
      turboUnit,
      V(side * 0.19, -0.433, -2.717),
      outlet,
    );
    deposits.rotation.x = Math.PI * 0.47;
    const spiral: T.Vector3[] = [];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48,
        a = t * turn;
      spiral.push(
        V(side * Math.cos(a) * (0.431 + 0.089 * t), Math.sin(a) * (0.431 + 0.089 * t), 0.21),
      );
    }
    tube(spiral, 0.148, alloy, turboUnit, compressor);
    axisCylinder(0.345, 0.117, black, turboUnit, V(0, 0, 0.164), compressor);
    ring(0.303, 0.043, alloy, turboUnit, V(0, 0, 0.373), false, compressor);
    const mouth = [
      [0.306, 0.408],
      [0.282, 0.401],
      [0.261, 0.37],
      [0.263, 0.321],
      [0.286, 0.266],
      [0.302, 0.236],
      [0.328, 0.239],
      [0.348, 0.367],
      [0.306, 0.408],
    ];
    mesh(
      new T.LatheGeometry(
        mouth.map(([x, y]) => new T.Vector2(x, y)),
        56,
      ),
      alloy,
      turboUnit,
      V(),
      compressor,
    ).rotation.x = Math.PI / 2;
    axisCylinder(0.281, 0.017, dark, turboUnit, V(0, 0, 0.231), compressor);
    ring(0.324, 0.006, steel, turboUnit, V(0, 0, 0.412), false, compressor);
    const hub = [
      [0, 0.235],
      [0.21, 0.235],
      [0.185, 0.255],
      [0.117, 0.303],
      [0.069, 0.377],
      [0.054, 0.45],
      [0.053, 0.482],
      [0, 0.483],
    ];
    mesh(
      new T.LatheGeometry(
        hub.map(([x, y]) => new T.Vector2(x, y)),
        32,
      ),
      vaneFinish,
      bladesGroup,
      V(),
      compressor,
    ).rotation.x = Math.PI / 2;
    cyl(0.042, 0.041, dark, bladesGroup, V(0, 0, 0.5), compressor, 6).rotation.x = Math.PI / 2;
    axisCylinder(0.022, 0.012, steel, bladesGroup, V(0, 0, 0.52), compressor);
    axisCylinder(0.011, 0.003, black, bladesGroup, V(0, 0, 0.527), compressor);
    const mount = part(
      'Compressor backplate',
      'The diffuser and backplate bolt to the bearing housing behind the rotating wheel.',
    );
    for (let i = 0; i < 8; i++) {
      const a = (i * turn) / 8;
      const x = 0.522 * Math.cos(a),
        y = 0.522 * Math.sin(a);
      axisCylinder(0.045, 0.052, dark, turboUnit, V(x, y, 0.34), mount);
      cyl(0.032, 0.032, steel, turboUnit, V(x, y, 0.37), mount, 6).rotation.x = Math.PI / 2;
    }
    for (let i = 0; i < 14; i++) {
      const blade = mesh(compressorVane(side, !!(i % 2)), vaneFinish, bladesGroup, V(), compressor);
      blade.rotation.z = (turn * i) / 14;
      const wheel = mesh(compressorVane(-side, false), dark, bladesGroup, V(0, 0, -0.061), turbine);
      wheel.rotation.set(Math.PI, 0, (turn * i) / 14);
    }
    tube([V(side * 3.56, 0.49, 2.54), V(side * 3.56, 0.86, 2.565)], 0.15, alloy, turbo, charge);
    tube(
      [
        V(side * 3.56, 2.012, 2.565),
        V(side * 3.54, 2.274, 2.585),
        V(side * 2.72, 2.78, 2.8),
        V(side * 1.66, 3.03, 2.93),
        V(side * 0.52, 3.19, 2.93),
        V(0, 3.2, 2.8),
      ],
      0.15,
      alloy,
      turbo,
      charge,
    );
  }
  axisCylinder(0.267, 0.31, steel, turbo, V(0, 3.2, 2.811), charge);
  ring(0.264, 0.018, red, turbo, V(0, 3.2, 2.847), false, charge);
  let previousAngle = 0,
    spoolAngle = 0;
  const batches: T.Object3D[] = [];
  for (const assembly of [injected, classic, turbo])
    assembly.traverse((o) => {
      if (o instanceof T.Group) batches.push(o);
    });
  for (const o of shutters) o.userData.dynamic = true;
  return {
    batches,
    update(
      build: Build,
      angle: number,
      drive: Drive,
      cut: boolean,
      explosion: number,
      heat: boolean,
      detached = false,
    ) {
      const rootsOn = build === 'roots';
      classic.visible = build === 'classic' || build === 'patina';
      blower.visible = rootsOn;
      belt.visible = rootsOn && !detached;
      turbo.visible = build === 'turbo';
      if (turbo.visible) {
        details.update(drive);
        for (const hot of hotHousings) {
          const m = hot.material as T.MeshPhysicalMaterial;
          m.emissiveIntensity = heat
            ? T.MathUtils.smoothstep(drive.turbineHeat, 0.27, 0.94) * 2.15
            : 0;
        }
      }
      injected.visible = !classic.visible;
      plenum.visible = !classic.visible && !rootsOn;
      const open = 0.14 + 1.34 * drive.throttle;
      lever.rotation.x = open;
      plate.rotation.set(Math.PI / 2 + open, 0, 0);
      for (const shutter of shutters) shutter.rotation.x = open;
      for (const b of butterflies) b.rotation.x = Math.PI / 2 + open;
      if (rootsOn) {
        shells.forEach((s) => (s.visible = !(cut || explosion > 0.2)));
        rotors[0].rotation.z = -angle * RAD;
        rotors[1].rotation.z = angle * RAD + Math.PI / 3;
        for (const wheel of wheels) wheel.rotation.z = -angle * RAD;
        const arc = Math.PI * 0.317,
          perimeter = 2 * (arc + 3.78),
          s = (((angle * RAD * 0.317) % perimeter) + perimeter) % perimeter;
        if (s < 3.78) marker.position.set(0.317, 3.78 - s, 3.93);
        else if (s < 3.78 + arc)
          marker.position.set(
            0.317 * Math.cos((s - 3.78) / 0.317),
            -0.317 * Math.sin((s - 3.78) / 0.317),
            3.93,
          );
        else if (s < perimeter - arc) marker.position.set(-0.317, s - 3.78 - arc, 3.93);
        else
          marker.position.set(
            0.317 * Math.cos((perimeter - s) / 0.317),
            3.78 + 0.317 * Math.sin((perimeter - s) / 0.317),
            3.93,
          );
        belt.position.z = explosion * 0.9;
      }
      spoolAngle = (spoolAngle + turbineStep(angle - previousAngle, drive.boost)) % 360;
      previousAngle = angle;
      if (turbo.visible)
        blades.forEach((g, i) => (g.rotation.z = (i === 0 ? 1 : -1) * spoolAngle * RAD));
    },
  };
}
