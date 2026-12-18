// Replay the same short climb at common and high refresh rates.
// Measure the tip in the skin rather than just the last finger joint.
import assert from 'node:assert/strict';
import { AnimationMixer, Vector2, Vector3 } from 'three';
import { closeCycle } from '../runtime/cycle.js';
import { prepareWings, flexWings } from '../runtime/wing.js';

export function checkWings(f, skin, animations) {
  const pos = skin.geometry.attributes.aBind;
  let tip = 0;
  for (let i = 1; i < pos.count; i++) if (pos.getX(i) > pos.getX(tip)) tip = i;
  const mixer = new AnimationMixer(f.model);
  for (const clip of animations) {
    closeCycle(clip);
    const sizes = clip.tracks.map((t) => t.times.length);
    closeCycle(clip);
    assert.deepEqual(
      clip.tracks.map((t) => t.times.length),
      sizes,
    );
    for (const t of clip.tracks) {
      assert.equal(t.times[0], 0);
      const stride = t.getValueSize();
      for (let k = 0; k < stride; k++) assert.equal(t.values[k], t.values[t.values.length - stride + k], 'Unclosed flight clip');
    }
    const action = mixer.clipAction(clip);
    action.setEffectiveWeight(clip.name === 'flap' ? 0.91 : 0.09);
    action.timeScale = clip.name === 'flap' ? 0.83 : 1;
    action.play();
  }
  const poses = Object.values(f.bill).map((b) => ({ b, q: b.quaternion.clone() }));
  const samples = [];
  f.skinU = { uFlight: { value: 1 }, uFlapW: { value: new Vector2() } };
  for (const fps of [240, 120, 60, 30, 24]) {
    f._wf = prepareWings(f);
    let previous = null,
      peak = 0,
      speed = 0;
    for (let i = 0; i <= fps * 2; i++) {
      for (const { b, q } of poses) b.quaternion.copy(q);
      mixer.setTime(i / fps);
      for (const { b, q } of poses) q.copy(b.quaternion);
      f.root.rotation.z = 0.32 * Math.sin((i / fps) * 4);
      flexWings(f, 1 / fps);
      f.root.updateMatrixWorld(true);
      const p = skin.getVertexPosition(tip, new Vector3());
      const frame = (i * 240) / fps;
      if (fps === 240) samples.push(p);
      else assert.ok(p.distanceTo(samples[frame]) < 0.026, 'Frame-rate dependent wingtip');
      if (previous) speed = Math.max(speed, previous.distanceTo(p) * fps);
      previous = p;
      for (const side of f._wf.sides) {
        peak = Math.max(peak, Math.abs(side.bend));
        assert.equal(f.skinU.uFlapW.value.getComponent(side.sign > 0 ? 1 : 0), side.w);
      }
    }
    assert.ok(peak > 0.27 && peak < 0.54, `Unexpected wing deflection at ${fps} fps: ${peak}`);
    assert.ok(speed > 11 && speed < 25, `Wingtip jump at ${fps} fps: ${speed}`);
  }
  mixer.stopAllAction();
}
