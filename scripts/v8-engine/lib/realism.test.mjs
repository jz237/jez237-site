import assert from 'node:assert/strict';
import * as T from 'three';
import { inspectionMaterials } from '../app/inspection-materials.ts';
import {
  cylinderState,
  ORDER,
  valvetrainState,
  CAM_BASE,
  camRadius,
  RAD,
  rockerArm,
  rollerCenter,
  rollerRadius,
  stemHeight,
  sparkAngle,
  mod,
} from './mechanics.ts';
import {
  advanceDrive,
  initialDrive,
  builds,
  coldStart,
  startAngle,
  startLength,
  catchTime,
  startStage,
  exhaustShot,
  fired,
  instruments,
  shutDown,
  idle,
  showcase,
} from './dyno.ts';
import {
  centerDistance,
  ringTeeth,
  pinionTeeth,
  gearRatio,
  rootRadius,
  toothProfile,
} from './starter.ts';

const close = (actual, expected, eps = 1e-8) =>
  assert.ok(Math.abs(actual - expected) < eps, `${actual} vs ${expected}`);
for (const id of ORDER) {
  const top = ORDER.indexOf(id) * 90;
  for (const advance of [0, 12, 30]) {
    const spark = sparkAngle(id, advance);
    close(cylinderState(id, spark, true, advance).sparkPhase, 0);
    close(mod(spark + advance), top);
    close(cylinderState(1, showcase(20 + 14 / 13, advance).angle, true, advance).sparkPhase, 0);
  }
  for (const overlap of [false, true]) {
    let both = 0;
    for (let k = 0; k < 1440; k++) {
      const angle = top + (k + 0.5) / 2;
      const s = cylinderState(id, angle, overlap, 19);
      both += s.intake > 0 && s.exhaust > 0 ? 0.5 : 0;
      for (const type of ['intake', 'exhaust']) {
        const v = valvetrainState(id, angle, type, overlap);
        assert.ok(v.lift >= 0 && v.lift <= 0.16);
        close(Math.hypot(v.upperX - v.lowerX, v.upperY - v.lowerY), v.pushrodLength);
        const rollerY =
          3.23 +
          s.bank * rockerArm * Math.sin(v.rockerAngle) +
          rollerCenter * Math.cos(v.rockerAngle);
        close(rollerY - rollerRadius, stemHeight - v.lift);
        close(camRadius(id, s.beta - (angle * RAD) / 2, type, overlap), CAM_BASE + v.followerLift);
        assert.ok(2.48 - v.lift > s.distance + 0.236, 'Piston must clear both valve faces');
      }
    }
    close(both, overlap ? 24 : 0);
  }
}
console.log(
  'All 16 valve paths, cam profiles, roller contact, clearance, overlap and spark advance verified.',
);

// Check successive gear positions across one full tooth pitch. Both root
// circles must clear opposing tips. Check flanks in the other gear's frame.
const gear = (teeth) => ({ teeth, profile: toothProfile(teeth), pitch: (Math.PI * 2) / teeth });
const wheel = gear(ringTeeth),
  pinion = gear(pinionTeeth);
function clearOf(x, y, other, phase) {
  const radius = Math.hypot(x, y);
  assert.ok(radius > rootRadius(other.teeth) + 0.0007);
  const points = other.profile;
  const arc = Math.abs(
    mod(Math.atan2(x, y) - phase + other.pitch * 0.5, other.pitch) - other.pitch * 0.5,
  );
  for (let i = 1; i < points.length / 2; i++) {
    const [x0, y0] = points[i - 1],
      [x1, y1] = points[i];
    const r0 = Math.hypot(x0, y0),
      r1 = Math.hypot(x1, y1);
    if (radius > r1 || radius < r0) continue;
    const t = (radius - r0) / (r1 - r0);
    const half = (1 - t) * Math.atan2(-x0, y0) + t * Math.atan2(-x1, y1);
    assert.ok((arc - half) * radius > 0.0014, 'Opposing gear teeth must clear');
  }
}
for (let i = 0; i <= 240; i++) {
  const a = (wheel.pitch * i) / 240,
    b = pinion.pitch / 2 - a * gearRatio;
  for (const [current, other, rotation, opp] of [
    [wheel, pinion, a, b],
    [pinion, wheel, b, a],
  ]) {
    for (const [x, y] of current.profile)
      for (let j = -1; j <= 1; j++) {
        const phi = rotation + j * current.pitch;
        clearOf(
          x * Math.cos(phi) + y * Math.sin(phi),
          y * Math.cos(phi) - x * Math.sin(phi) - centerDistance,
          other,
          opp,
        );
      }
  }
}
console.log('Involute starter and flywheel tooth clearances verified through a full mesh cycle.');

for (const fps of [12, 24, 60, 120]) {
  for (const advance of [0, 12, 30]) {
    const d = { ...initialDrive };
    coldStart(d);
    let last = startAngle(0, advance, 1 / 60),
      maxRpm = 0;
    const stages = new Set();
    const first = [];
    const cranking = [];
    for (let n = 1; n <= Math.ceil((startLength + 0.1) * fps); n++) {
      const seconds = n / fps;
      advanceDrive(d, 1, 1 / fps);
      const angle = startAngle(seconds, advance, 1 / 60);
      assert.ok(angle >= last);
      last = angle;
      maxRpm = Math.max(d.rpm, maxRpm);
      stages.add(startStage(seconds));
      if (seconds < 0.45) close(d.rpm, 0);
      if (seconds > 0.8 && seconds < catchTime) {
        close(d.pinion, 1);
        cranking.push(d.rpm);
      }
      for (const id of ORDER) {
        const s = cylinderState(id, angle, true, advance);
        if (fired(d, angle, advance, s.sparkPhase) && !first.includes(id)) {
          assert.ok(seconds >= catchTime && seconds <= exhaustShot);
          first.push(id);
        }
      }
    }
    close(startAngle(catchTime, advance, 1) + advance, 1440);
    close(startAngle(exhaustShot, advance, 1) + advance, 2160);
    assert.deepEqual(first, ORDER);
    assert.ok(Math.max(...cranking) - Math.min(...cranking) > 32);
    assert.ok(maxRpm > 1200);
    assert.equal(stages.size, 5);
    assert.equal(d.mode, 'running');
    close(d.pinion, 0);
    close(d.vapor, 0);
  }
  const drive = { ...initialDrive };
  for (let frame = 0; frame < fps * 8; frame++) advanceDrive(drive, 1, 1 / fps);
  for (const build of Object.keys(builds)) {
    const reading = instruments(drive, build);
    assert.ok(reading.torque > 0);
    close(reading.power, (reading.torque * drive.rpm) / 5252);
  }
  assert.ok(instruments(drive, 'turbo').torque > instruments(drive, 'injection').torque);
  assert.ok(drive.heat > drive.turbineHeat && drive.turbineHeat > 0.78);
  shutDown(drive);
  let previous = drive.rpm;
  for (let i = 0; i < 2 * fps; i++) {
    advanceDrive(drive, 1, 1 / fps);
    assert.ok(drive.rpm <= previous);
    previous = drive.rpm;
    close(instruments(drive, 'turbo').power, 0);
  }
  assert.equal(drive.mode, 'off');
  close(drive.rpm, 0);
  assert.ok(drive.heat > 0.5 && drive.turbineHeat > drive.heat);
  const film = drive.heatCycles;
  for (let i = 0; i < 85 * fps; i++) advanceDrive(drive, 0, 1 / fps);
  assert.ok(drive.heat < 0.005 && drive.turbineHeat < 0.005);
  assert.ok(drive.heatCycles >= film && film > 0);
  close(initialDrive.rpm, idle);
}
console.log(
  'First eight ignitions, starter release, idle, brake power, shutdown and heat soak verified at 12–120 fps.',
);

// Repeated tour stops must preserve the physical materials, clipping planes
// and shadow flags, including for parts outside the engine's moving frame.
{
  const engine = new T.Group(),
    crank = new T.Group(),
    stand = new T.Group(),
    cell = new T.Group();
  const geometry = new T.BoxGeometry(1, 1, 1);
  const casting = new T.MeshPhysicalMaterial(),
    lid = new T.MeshPhysicalMaterial(),
    steel = new T.MeshStandardMaterial();
  casting.clippingPlanes = [new T.Plane()];
  function part(group, name, material, cylinder) {
    const mesh = new T.Mesh(geometry, material);
    mesh.userData.part = { name, cylinder };
    group.add(mesh);
    return mesh;
  }
  engine.add(crank);
  const block = part(engine, 'Cylinder block', casting);
  const cover = part(engine, 'Valve cover', lid);
  const shaft = part(crank, 'Cross-plane crankshaft', steel);
  const valve = part(engine, 'Inlet valve 1', steel, 1);
  const rod = part(engine, 'Connecting rod 1', steel, 1);
  const other = part(engine, 'Connecting rod 2', steel, 2);
  const radiator = part(stand, 'Twin-fan radiator', steel);
  const brake = part(cell, 'Water brake dynamometer', steel);
  block.castShadow = brake.castShadow = true;
  const inspection = inspectionMaterials(engine, [casting], new Set([lid]));
  const update = (active, connected = false, transparent = false) =>
    inspection.update(active, crank, connected, transparent, transparent ? 0.5 : 1, [stand], cell);
  update(undefined, false, true);
  const shell = block.material;
  assert.ok(shell.transparent && !shell.depthWrite && !block.castShadow);
  assert.equal(cover.material.transparent, true);
  assert.equal(shaft.material, steel);
  inspection.restore();
  assert.equal(cover.material, lid);
  assert.equal(block.material, casting);
  assert.equal(casting.clippingPlanes.length, 1);
  assert.ok(block.castShadow && !casting.transparent && !cover.castShadow);
  update(valve, true);
  for (const p of [valve, shaft, rod]) assert.equal(p.material, steel);
  assert.ok(other.material.transparent && !other.material.depthWrite);
  assert.equal(brake.material, other.material);
  inspection.restore();
  update(brake);
  assert.equal(brake.material, steel);
  assert.ok(brake.castShadow && radiator.material.transparent);
  inspection.restore();
  update(radiator);
  assert.equal(radiator.material, steel);
  assert.ok(!brake.castShadow && brake.material.transparent);
  inspection.restore();
  update(undefined, false, true);
  assert.equal(block.material, shell);
  inspection.dispose();
  assert.equal(block.material, casting);
  assert.ok(block.castShadow && brake.castShadow);
  geometry.dispose();
  for (const material of [casting, lid, steel]) material.dispose();
  console.log(
    'Transparent housings, connected parts and isolation on the test stand and dyno verified.',
  );
}
