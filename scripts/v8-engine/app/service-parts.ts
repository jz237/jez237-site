import * as T from 'three';
import type { DetailContext } from './engine-details';
import type { Service } from '@/lib/dyno';
import { RAD } from '@/lib/mechanics';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const TAU = Math.PI * 2;

export function thread(radius: number, pitch: number, turns: number) {
  const points = Array.from({ length: turns * 12 + 1 }, (_, i) =>
    V(radius * Math.cos((i * TAU) / 12), (pitch * i) / 12, radius * Math.sin((i * TAU) / 12)),
  );
  return new T.TubeGeometry(new T.CatmullRomCurve3(points), turns * 14, pitch * 0.32, 4);
}

// The electrode and its chamber arc share a position in the bank frame.
export function sparkGap(bank: number, z: number) {
  return V(bank * 0.186, 2.413, z);
}
export function addPlug(
  c: DetailContext,
  head: T.Group,
  sign: number,
  z: number,
  id: number,
  ceramic: T.Material,
) {
  const { part, mesh, steel, black, cyl, ring, box, tube } = c;
  const info = part(
    'Spark plug · cylinder ' + id,
    'Voltage across the insulated center electrode and ground strap initiates a spark near top dead center.',
    id,
  );
  const plug = new T.Group();
  head.add(plug);
  plug.position.copy(sparkGap(sign, z));
  const axis = V(sign * 0.514, 0.28, 0.355).normalize();
  plug.quaternion.setFromUnitVectors(V(0, 1, 0), axis);
  const length = V(0.514, 0.28, 0.355).length();
  cyl(0.068, 0.125, steel, plug, V(0, length, 0), info, 6);
  cyl(0.048, 0.18, ceramic, plug, V(0, length + 0.142, 0), info);
  for (let n = 0; n < 4; n++)
    ring(0.049, 0.008, ceramic, plug, V(0, length + 0.087 + n * 0.035, 0), true, info);
  cyl(
    0.066,
    0.167,
    black,
    plug,
    V(0, length + 0.284, 0),
    part(
      'Spark plug boot · ' + id,
      'A molded rubber boot insulates the terminal from the cylinder head.',
      id,
    ),
  );
  ring(0.065, 0.008, black, plug, V(0, length + 0.218, 0), true, info);
  cyl(0.053, length - 0.13, steel, plug, V(0, length * 0.5, 0), info);
  // A threaded counterbore in the aluminum head hides all but the first
  // crest. In section, the threads remain visible on the exposed plug.
  mesh(thread(0.053, 0.024, 20), steel, plug, V(0, 0.074, 0), info);
  const seatInfo = part(
    'Threaded spark-plug seat',
    'The plug screws into the machined head boss. Only its firing tip projects into the chamber.',
    id,
  );
  const seat = new T.Group();
  head.add(seat);
  seat.position.copy(plug.position);
  seat.quaternion.copy(plug.quaternion);
  const insert = mesh(
    new T.LatheGeometry(
      [
        [0.061, 0.094],
        [0.085, 0.094],
        [0.107, 0.126],
        [0.107, 0.255],
        [0.061, 0.26],
        [0.061, 0.094],
      ].map(([x, y]) => new T.Vector2(x, y)),
      40,
    ),
    c.headMat,
    seat,
    V(),
    seatInfo,
  );
  insert.castShadow = false;
  ring(0.066, 0.004, c.dark, seat, V(0, 0.094, 0), true, seatInfo);
  const fired = new T.MeshPhysicalMaterial({
    color: 0x928476,
    metalness: 0.86,
    roughness: 0.36,
    bumpMap: steel.bumpMap,
    bumpScale: 0.001,
    clearcoat: 0.14,
  });
  fired.name = 'Heat-discolored nickel alloy';
  ring(0.047, 0.007, fired, plug, V(0, 0.071, 0), true, info);
  cyl(0.033, 0.066, ceramic, plug, V(0, 0.058, 0), info);
  cyl(0.011, 0.045, fired, plug, V(0, 0.03, 0), info);
  cyl(0.007, 0.004, steel, plug, V(0, 0.007, 0), info);
  tube(
    [V(0.04, 0.08, 0), V(0.04, 0.012, 0), V(0.03, -0.014, 0), V(0, -0.014, 0)],
    0.008,
    fired,
    plug,
    info,
  );
  box(0.021, 0.009, 0.018, steel, plug, V(0, -0.013, 0), info);
  return plug.position.clone().addScaledVector(axis, length + 0.35);
}

export function addServiceParts(c: DetailContext, filter: T.Mesh) {
  const {
    part,
    steel,
    aluminum,
    black,
    copper,
    dark,
    mesh,
    ring,
    cyl,
    axisCylinder,
    tube,
    box,
    block,
    pan,
  } = c;
  const amber = new T.MeshPhysicalMaterial({
    color: 0xffb111,
    metalness: 0.26,
    roughness: 0.29,
    clearcoat: 0.5,
  });
  amber.name = 'Safety yellow polymer';
  const enamel = new T.MeshPhysicalMaterial({
    color: 0x15558c,
    metalness: 0.34,
    roughness: 0.27,
    clearcoat: 0.5,
  });
  enamel.name = 'Painted steel';
  const element = part(
    'Filter element',
    'Oil passes through a folded filter medium, leaving debris behind.',
  );
  const paper = new T.MeshStandardMaterial({ color: 0xe79b45, roughness: 0.85 });
  const foil = new T.CylinderGeometry(0.178, 0.178, 0.413, 96);
  const pos = foil.attributes.position;
  for (let i = 0; i < pos.count; i++)
    if ((i % 97) % 2 === 1) {
      pos.setX(i, pos.getX(i) * 0.71);
      pos.setZ(i, pos.getZ(i) * 0.71);
    }
  foil.computeVertexNormals();
  const cartridge = mesh(foil, paper, block, V(-0.966, 0.124, 2.48), element);
  for (const y of [-0.21, 0.21]) cyl(0.189, 0.033, steel, cartridge, V(0, y, 0), element);
  cyl(0.12, 0.023, black, cartridge, V(0, -0.233, 0), element);
  const filterInfo = part(
    'Oil filter',
    'A replaceable canister traps particles before oil returns to the galleries.',
  );
  filter.material = enamel;
  filter.userData.part.material = enamel.name;
  for (const y of [-0.24, 0.235, 0.26])
    ring(0.219, 0.012, steel, filter, V(0, y, 0), true, filterInfo);
  for (let i = 0; i < 14; i++) {
    const a = (i * TAU) / 14;
    box(
      0.037,
      0.12,
      0.017,
      enamel,
      filter,
      V(0.22 * Math.sin(a), -0.152, 0.22 * Math.cos(a)),
      filterInfo,
    ).rotation.y = a;
  }
  tube(
    [V(-0.966, 0.34, 2.48), V(-0.926, 0.54, 2.47), V(-0.64, 0.55, 2.37)],
    0.117,
    aluminum,
    block,
    filterInfo,
  );
  const dipstick = part(
    'Dipstick',
    'The loop withdraws a calibrated blade reaching into the oil in the sump.',
  );
  const stick = tube(
    [
      V(0.43, -0.89, 1.93),
      V(0.71, -0.52, 2.26),
      V(1.2, 0.38, 2.65),
      V(1.55, 1.12, 2.81),
      V(1.66, 1.76, 2.82),
    ],
    0.031,
    steel,
    block,
    dipstick,
  );
  const handle = new T.Group();
  stick.add(handle);
  handle.rotation.z = -0.165;
  cyl(0.062, 0.183, amber, handle, V(0, 0.043, 0), dipstick);
  ring(0.106, 0.034, amber, handle, V(0, 0.217, 0), false, dipstick).rotation.y = 0.37;
  const blade = new T.Group();
  handle.add(blade);
  box(0.06, 0.836, 0.009, steel, blade, V(0, -0.43, 0), dipstick);
  const wet = new T.MeshPhysicalMaterial({ color: 0xa9550f, clearcoat: 1, roughness: 0.12 });
  box(0.062, 0.184, 0.012, wet, blade, V(0, -0.757, 0), dipstick);
  for (let i = 0; i < 10; i++)
    box(
      i % 3 === 0 ? 0.055 : 0.034,
      0.006,
      0.014,
      black,
      blade,
      V(0.003, -0.802 + i * 0.022, 0),
      dipstick,
    );
  const bank = c.banks.find((b) => b.sign === 1)!;
  const lid = new T.Group();
  lid.position.set(-0.16, 3.76, -1.83);
  bank.head.add(lid);
  for (const obj of bank.covers)
    if (obj.userData.part?.name === 'Oil filler cap') {
      obj.position.sub(lid.position);
      lid.add(obj);
    }
  const neck = part(
    'Oil filler neck',
    'A threaded neck supports the filler cap on the near cover.',
  );
  const socket = new T.Group();
  bank.head.add(socket);
  socket.position.set(-0.16, 3.696, -1.83);
  ring(0.166, 0.017, aluminum, socket, V(), true, neck);
  cyl(0.147, 0.013, black, socket, V(), neck);
  ring(0.123, 0.007, copper, socket, V(0, 0.011, 0), true, neck);
  const travel = { cap: 0, filter: 0, dipstick: 0 };
  const pump = part(
    'Oil pump',
    'Two gears carry oil from the screened pickup to the pressure gallery. The front is open for inspection.',
  );
  const screen = part(
    'Oil pickup screen',
    'A coarse mesh keeps larger debris out of the pump inlet.',
  );
  const housing = new T.Group();
  block.add(housing);
  housing.position.set(0, -0.44, 2.925);
  box(0.725, 0.375, 0.147, dark, housing, V(0, 0, -0.069), pump);
  const gears: T.Group[] = [];
  for (const side of [-1, 1]) {
    const gear = new T.Group();
    gear.position.x = 0.147 * side;
    housing.add(gear);
    gears.push(gear);
    axisCylinder(0.131, 0.1, copper, gear, V(0, 0, 0.042), pump);
    axisCylinder(0.049, 0.136, steel, gear, V(0, 0, 0.067), pump);
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12;
      const tooth = mesh(
        new T.BoxGeometry(0.036, 0.041, 0.095),
        copper,
        gear,
        V(0.146 * Math.sin(a), 0.146 * Math.cos(a), 0.044),
        pump,
      );
      tooth.rotation.z = -a;
    }
    ring(0.176, 0.014, steel, housing, V(0.147 * side, 0, 0.088), false, pump);
  }
  tube(
    [V(0.28, -0.45, 2.86), V(0.53, -0.52, 2.665), V(0.55, -0.69, 1.33), V(0.18, -0.69, 0.36)],
    0.056,
    steel,
    block,
    pump,
  );
  const intake = new T.Group();
  block.add(intake);
  intake.position.set(0.18, -0.71, 0.36);
  ring(0.264, 0.026, steel, intake, V(), true, screen);
  cyl(0.26, 0.066, dark, intake, V(0, -0.06, 0), screen);
  for (let i = -6; i <= 6; i++) {
    const x = i * 0.038,
      w = 2 * Math.sqrt(0.26 ** 2 - x * x);
    mesh(new T.BoxGeometry(0.009, 0.009, w), steel, intake, V(x, 0.009, 0), screen);
    mesh(new T.BoxGeometry(w, 0.009, 0.009), steel, intake, V(0, 0.016, x), screen);
  }
  const hose = part(
    'Hose reinforcement',
    'Woven reinforcement beneath the molded outer rubber resists pressure and flexing.',
  );
  const path = new T.CatmullRomCurve3([V(0, 1.85, 3.19), V(0.5, 2, 3.15), V(0.85, 2, 2.72)]);
  for (let i = 0; i < 22; i++) {
    const t = 0.21 + i * 0.027;
    const rib = ring(0.095, 0.0035, black, block, path.getPoint(t), false, hose);
    rib.quaternion.setFromUnitVectors(V(0, 0, 1), path.getTangent(t));
  }
  const tag = c.markingTexture('EPDM • 19');
  c.markingTextures.push(tag);
  const marking = new T.MeshStandardMaterial({
    map: tag,
    transparent: true,
    depthWrite: false,
    roughness: 0.85,
  });
  const decal = mesh(
    new T.PlaneGeometry(0.283, 0.066),
    marking,
    block,
    V(0.391, 1.975, 3.283),
    hose,
  );
  decal.rotation.set(-0.1, 0.115, 0.254);
  for (const t of [0.12, 0.85]) {
    const pad = box(0.108, 0.045, 0.062, steel, block, path.getPoint(t).add(V(0, 0.103, 0)), hose);
    pad.rotation.y = t > 0.5 ? 0.92 : 0;
    cyl(0.019, 0.125, dark, pad, V(0, 0.019, 0), hose, 6).rotation.z = Math.PI / 2;
  }
  // Pan hardware stays below the crank webs when the assembly opens.
  const sump = part(
    'Sump inspection plate',
    'The pickup screen becomes visible when the sump separates from the crankcase.',
  );
  box(0.64, 0.021, 0.73, dark, pan, V(0.18, 0.212, 0.36), sump);
  return {
    lid,
    socket,
    update(angle: number, explosion: number, selected: Service | null, dt: number) {
      for (const key of ['cap', 'filter', 'dipstick'] as const) {
        travel[key] = T.MathUtils.damp(travel[key], selected === key ? 1 : 0, 4.5, dt);
      }
      handle.position.set(1.66 + travel.dipstick * 0.147, 1.76 + travel.dipstick * 0.89, 2.82);
      blade.scale.y = travel.dipstick;
      blade.visible = travel.dipstick > 0.01;
      filter.rotation.y = -travel.filter * 2.5 * TAU;
      filter.position.y = 0.087 - travel.filter * 0.632;
      lid.rotation.y = travel.cap * TAU * 2;
      lid.position.y = 3.76 + travel.cap * 0.56;
      gears[0].rotation.z = -angle * RAD;
      gears[1].rotation.z = angle * RAD + Math.PI / 12;
      intake.position.y = -0.71 + explosion * 0.15;
    },
  };
}
