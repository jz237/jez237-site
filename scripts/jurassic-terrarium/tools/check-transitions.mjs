// Switch direction during a fade, pause and accelerate again. At the
// instant of an interruption the visible pose must stay exactly put.
import assert from 'node:assert/strict';
import { Quaternion } from 'three';
import { closeCycle } from '../runtime/cycle.js';
import { mixClips, playClip, strideWave } from '../runtime/transitions.js';

export function checkTransitions(mixer, animations, bones, dt) {
  const actions = Object.fromEntries(animations.map((a) => [a.name, mixer.clipAction(a)]));
  const d = { actions, mixer, sp: {}, speed: 0, clipSpeed: () => 1 };
  const active = () => Object.values(actions).filter((a) => a.isScheduled());
  const pose = bones.map((b) => b.quaternion.clone());
  let layers = 0;
  for (const [name, duration, fade] of [
    ['idle', 0.6, 0],
    ['walk', 0.07, 0.5],
    ['run', 0.09, 0.36],
    ['walk', 0.28, 0.44],
    ['idle', 0.063, 0.42],
    ['run', 0.39, 0.33],
    ['idle', 0.37, 0.5],
    ['alert', 0.07, 0.28],
    ['idle', 0.91, 0.46],
  ]) {
    if (!actions[name]) continue;
    d.speed = name === 'run' ? 1.38 : name === 'walk' ? 0.62 : 0;
    bones.forEach((b, i) => pose[i].copy(b.quaternion));
    playClip(d, name, fade, d.speed || 1);
    const time = d.current.time;
    mixClips(d, 0);
    assert.equal(d.current.time, time);
    if (fade) {
      for (const [i, b] of bones.entries())
        assert.ok(1 - Math.abs(b.quaternion.dot(pose[i])) < 1e-5, 'Jump on ' + name + ' at ' + b.name);
    }
    for (let t = 0; t < duration; t += dt) {
      mixClips(d, dt);
      const playing = active();
      layers = Math.max(layers, playing.length);
      const sum = playing.reduce((s, a) => s + a.getEffectiveWeight(), 0);
      assert.ok(Math.abs(sum - 1) < 1e-6);
      const gait = strideWave(d, dt);
      if (gait) {
        assert.ok(gait.amp > 0 && gait.weight <= 1 + 1e-6);
        for (const a of [actions.run, actions.walk]) {
          if (!a.isScheduled()) continue;
          const delta = a.time / a.getClip().duration - gait.phase;
          assert.ok(Math.abs(delta - Math.round(delta)) < 1e-6);
        }
      }
    }
  }
  assert.ok(layers >= 3 && active().length === 1 && !d.blend);
  mixer.stopAllAction();
}

// All four walkers use the same clip timings for both geometry levels.
// Check the seam at 60 Hz, including the forearms on a stationary loop.
export function checkCycles(animations, clips) {
  const a = new Quaternion(),
    b = new Quaternion();
  for (const clip of animations) {
    if (!clips[clip.name]?.loop) continue;
    const duration = clip.duration;
    closeCycle(clip);
    assert.equal(clip.duration, duration);
    const moving = clip.name === 'walk' || clip.name === 'run';
    for (const track of clip.tracks) {
      assert.equal(track.times[0], 0);
      assert.equal(track.times.at(-1), duration);
      assert.ok(track.times.every((t, i, x) => !i || t > x[i - 1]));
      const values = track.values,
        stride = track.getValueSize();
      assert.ok(values.every(Number.isFinite));
      for (let k = 0; k < stride; k++) assert.equal(values[k], values[values.length - stride + k]);
      if (track.ValueTypeName !== 'quaternion') continue;
      const curve = track.createInterpolant();
      a.fromArray(curve.evaluate(duration - 1 / 60)).normalize();
      b.fromArray(curve.evaluate(0)).normalize();
      const angle = (a.angleTo(b) * 180) / Math.PI;
      assert.ok(angle < (moving ? 6.5 : 1), `${track.name} jumped ${angle} degrees across ${clip.name}`);
      if (!moving) {
        a.fromArray(curve.evaluate(1 / 60)).normalize();
        assert.ok(b.angleTo(a) < Math.PI / 180, 'Sharp weight shift after ' + clip.name);
      }
    }
  }
}
