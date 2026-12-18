import assert from 'node:assert/strict';
import { EYES, faceEyes, eyeUniforms } from '../runtime/eyes.js';

const neutral = () => 0.5;
function animal(id) {
  return { sp: { id }, eyeU: eyeUniforms(id), mod: { ctx: { modules: { life: { env: {} } } } } };
}

for (const id of Object.keys(EYES)) {
  for (const fps of [24, 30, 60, 120]) {
    const a = animal(id),
      dt = 1 / fps,
      E = a.eyeU;
    a._blinkT = 0;
    a._look = { yaw: 0.7, pitch: 0.42 };
    let seal = 0;
    for (let i = 0; i < fps * 0.6; i++) {
      faceEyes(a, dt, neutral);
      seal = Math.max(seal, E.uBlink.value);
      assert.ok(E.uBlink.value >= 0 && E.uBlink.value <= 1);
      assert.ok(E.uEyeRot.value.x > 0 && E.uEyeRot.value.y < 0);
    }
    assert.ok(seal > 0.89 && E.uBlink.value < 0.002, id + ' at ' + fps + ' fps, seal ' + seal + ' then ' + E.uBlink.value);
    const day = E.uPupil.value.clone();
    a.mod.ctx.modules.life.env.night = 1;
    for (let i = 0; i < fps * 2; i++) faceEyes(a, dt, neutral, 1);
    assert.ok(E.uBlink.value > 0.999 && E.uPupil.value.x > day.x && E.uPupil.value.y > day.y);
    const sleeping = JSON.stringify(E);
    faceEyes(a, 0, () => assert.fail('A paused eye advanced'));
    assert.equal(sleeping, JSON.stringify(E));
  }
}
const baby = animal('triceratops');
baby._emerging = 2.55;
faceEyes(baby, 1 / 30, neutral);
assert.equal(baby.eyeU.uBlink.value, 1);
for (let i = 0; i < 48; i++) {
  baby._emerging -= 1 / 30;
  faceEyes(baby, 1 / 30, neutral);
}
assert.ok(baby.eyeU.uBlink.value < 0.001);
console.log('Eyelids, gaze, hatching and pupil adaptation passed at 24–120 fps.');
