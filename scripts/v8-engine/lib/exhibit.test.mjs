import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import * as T from 'three';
import { timingPath, createTimingChain } from '../app/timing-chain.ts';
import { CAM_Y, ORDER, cylinderState } from './mechanics.ts';
import {
  advanceDrive,
  initialDrive,
  showcase,
  showcaseLength,
  maxRpm,
  idle,
  turbineStep,
} from './dyno.ts';
import { batchHardware } from '../app/batching.ts';

const drive = { ...initialDrive };
for (let i = 0; i < 600; i++) advanceDrive(drive, 1, 1 / 60);
assert.ok(Math.abs(drive.rpm - maxRpm) < 0.01);
assert.ok(drive.heat > 0.94 && drive.heat <= 1);
assert.ok(drive.boost > 0.98);
assert.equal(turbineStep(0, drive.boost), 0);
assert.ok(turbineStep(1, drive.boost) > turbineStep(1, 0) * 3);
assert.equal(turbineStep(5, 0) + turbineStep(-5, 0), 0);
for (let i = 0; i < 600; i++) advanceDrive(drive, 0, 1 / 60);
assert.ok(Math.abs(drive.rpm - idle) < 0.01);
assert.ok(drive.heat < 0.25 && drive.heat > 0);
assert.ok(drive.boost < 0.001);
const indexes = new Set();
let last = showcase(0).angle;
for (let i = 0; i <= showcaseLength * 120; i++) {
  const shot = showcase(i / 120);
  indexes.add(shot.shot);
  assert.ok(shot.angle >= last && shot.angle - last < 0.61);
  for (const key of ['lift', 'reveal', 'explode', 'progress', 'throttle'])
    assert.ok(shot[key] >= 0 && shot[key] <= 1);
  last = shot.angle;
}
assert.equal(indexes.size, 6);
assert.equal(showcase(30).explode, 1);
assert.equal(cylinderState(1, showcase(20 + 14 / 13).angle).cycle, 0);
console.log('Drive response, cooldown, all six shots and spark cue verified.');

const timing = timingPath(CAM_Y),
  p = new T.Vector3(),
  q = new T.Vector3();
for (let i = -580; i <= 580; i++) {
  timing.position(i / 10, p);
  timing.position(i / 10 + 1, q);
  assert.ok(Math.abs(p.distanceTo(q) - timing.pitch) < 0.0003);
  assert.ok(Math.hypot(p.x, p.y) >= timing.r - 1e-8);
  assert.ok(Math.hypot(p.x, p.y - CAM_Y) >= 2 * timing.r - 1e-8);
}
const root = new T.Group(),
  mat = new T.MeshStandardMaterial();
const advance = createTimingChain(root, CAM_Y, mat, mat, () => {});
for (let i = 0; i <= 1440; i += 15) {
  advance(i);
  for (const m of root.children) {
    m.computeBoundingBox();
    const bounds = m.boundingBox;
    assert.ok(bounds.min.z > 2.77 && bounds.max.z < 2.99);
    assert.ok(bounds.min.x > -0.48 && bounds.max.x < 0.48);
    assert.ok(bounds.min.y > -0.26 && bounds.max.y < 1.43);
  }
}
const pin = new T.Matrix4(),
  nextPin = new T.Matrix4();
advance(0);
root.children[1].getMatrixAt(0, pin);
advance(360);
root.children[1].getMatrixAt(20, nextPin);
assert.ok(pin.equals(nextPin));
console.log('Timing drive wrap, plate pitch, physical clearance and crank ratio verified.');

const assembly = new T.Group(),
  cast = new T.Raycaster();
for (let i = 0; i < 4; i++) {
  const m = new T.Mesh(new T.BoxGeometry(0.5, 0.5, 0.5), mat);
  m.position.set(i, 0, 0);
  assembly.add(m);
}
const pieces = [...assembly.children],
  batch = batchHardware([assembly], cast);
batch(undefined, undefined, false);
assembly.updateMatrixWorld();
cast.set(new T.Vector3(2, 0, 4), new T.Vector3(0, 0, -1));
assert.equal(cast.intersectObjects(pieces, false)[0].object, pieces[2]);
assert.ok(!pieces[0].layers.isEnabled(0) && assembly.children.at(-1).visible);
batch(pieces[2], undefined, false);
assert.ok(pieces[2].layers.isEnabled(0) && !assembly.children.at(-1).visible);
batch(undefined, undefined, true);
assert.ok(pieces.every((m) => m.layers.isEnabled(0)));
console.log('Merged hardware can be picked, isolated and highlighted.');

let Sound;
const sampleRate = 48000;
vm.runInNewContext(readFileSync(new URL('../app/v8-sound.js', import.meta.url), 'utf8'), {
  AudioWorkletProcessor: class {
    port = {};
  },
  sampleRate,
  registerProcessor(name, processor) {
    assert.equal(name, 'v8-sound');
    Sound = processor;
  },
});
const engine = new Sound({ processorOptions: { order: ORDER } });
function record(rpm, throttle, volume) {
  const left = new Float32Array(sampleRate * 2),
    right = new Float32Array(left.length);
  engine.port.onmessage({
    data: { step: { rpm, throttle, volume, pan: 1, depth: 0, build: 'turbo' } },
  });
  assert.equal(engine.process([], [[left, right]]), true);
  let energy = 0,
    difference = 0;
  for (let i = sampleRate; i < left.length; i++) {
    assert.ok(Math.abs(left[i]) <= volume + 0.0001 && Math.abs(right[i]) <= volume + 0.0001);
    energy += left[i] * left[i];
    difference += Math.abs(left[i] - right[i]);
  }
  if (volume) assert.ok(difference > 10);
  return Math.sqrt(energy / sampleRate);
}
assert.equal(record(750, 0, 0), 0);
engine.port.onmessage({ data: { start: true } });
const low = record(750, 0, 0.5),
  high = record(7000, 1, 0.5);
assert.ok(low > 0.005 && high > low);
assert.equal(record(750, 0, 0), 0);
console.log(
  'Audio starts silent, stereo banks differ, revs increase level and mute returns to silence.',
);
