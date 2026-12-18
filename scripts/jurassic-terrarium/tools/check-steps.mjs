// Keep the same gait through a winding climb, direction reversals and a
// sideways nudge. Check actual soles, including the unlocked swing. Looking
// only at the ankle misses a long toe sweeping through the ground.
import assert from 'node:assert/strict';
import { Vector3, Quaternion } from 'three';
import { Feet } from '../runtime/feet.js';

export function checkSteps({ model, root, field, skin, ids, mixer, animations, id, clips, dt }) {
  const v = new Vector3(),
    feet = new Feet(model, root, field, { skin });
  feet.breathT = 0.42;
  const home = skin.skeleton.bones.map((b) => ({ b, q: b.quaternion.clone(), s: b.scale.clone(), pos: b.position.clone() }));
  const copy = (pose, save = false) => {
    for (const { b, q, s, pos } of pose) {
      if (save) {
        q.copy(b.quaternion);
        s.copy(b.scale);
        pos.copy(b.position);
      } else {
        b.quaternion.copy(q);
        b.scale.copy(s);
        b.position.copy(pos);
      }
    }
  };
  const animated = home.map(({ b, q, s, pos }) => ({ b, q: q.clone(), s: s.clone(), pos: pos.clone() }));
  const anchors = feet.legs.map(() => ({ p: new Vector3(), spot: new Vector3() }));
  let x = 0,
    z = 0,
    h = 0;
  let buried = 0,
    air = 0,
    travel = 0,
    moved = 0,
    held = 0,
    swings = 0,
    unsupported = 0,
    n = 0,
    steps = 0,
    sidesteps = 0;
  const H = feet.hipH;
  const prints = new Set();
  feet.onPlant = (p, running, leg, bearing) => {
    assert.ok(Number.isFinite(bearing) && leg.lockW >= 0.9 && leg.down);
    assert.ok(!prints.has(leg.lock));
    prints.add(leg.lock);
    assert.equal(p.y, field.height(p.x, p.z));
    let left = Infinity,
      right = -Infinity,
      rear = Infinity,
      tip = -Infinity;
    for (const i of ids[feet.legs.indexOf(leg)]) {
      skin.getVertexPosition(i, v).applyMatrix4(skin.matrixWorld).sub(p);
      left = Math.min(left, v.x);
      right = Math.max(right, v.x);
      rear = Math.min(rear, v.z);
      tip = Math.max(tip, v.z);
    }
    assert.ok(left < 0 && right > 0 && rear < 0 && tip > 0, 'Print must be inside the skinned sole bounds');
  };
  for (const [name, angle, sx, sz, sec, pressure] of [
    ['walk', 1.32, 0, 0, 4],
    ['run', 1.57, 0, 0, 4],
    ['walk', -0.49, 0.12, -0.19, 4],
    ['run', -1.1, -0.12, 0.16, 4],
    ['idle', 0, -0.12, 0.16, 3],
    // A walking neighbour passes a stationary animal. With no forward
    // animation to help, its feet still need to lift and take new weight.
    ['idle', 0, -0.12, 0.16, 4, true],
  ]) {
    copy(animated);
    mixer.stopAllAction();
    const action = mixer
      .clipAction(animations.find((a) => a.name === name))
      .reset()
      .play();
    const pace = name === 'idle' ? 0 : clips[name].speed * model.scale.x;
    field.sx = sx;
    field.sz = sz;
    for (let i = 0; i < Math.round(sec / dt); i++) {
      const t = i * dt;
      const turn = Math.max(-1.9, Math.min(1.9, angle * (1.5 * Math.sin(t * 4.8 + 0.2) + 0.87 * Math.sin(t * 1.28 - 0.76))));
      const rate = (1 + 0.18 * Math.sin(0.82 * t + 0.13)) * (1 - 0.215 * Math.abs(turn));
      const speed = pace * rate;
      action.timeScale = Math.max(0.64, rate);
      h += dt * turn;
      x += dt * Math.sin(h) * speed;
      z += dt * Math.cos(h) * speed;
      if (pressure) {
        const shift = t > 0.47 && t < 1.61 ? 1.58 : t > 2.33 && t < 3.21 ? -1.37 : 0;
        x += dt * H * shift * Math.cos(h);
        z -= dt * H * shift * Math.sin(h);
      } else if (name === 'idle' && t < 1.29) x += 0.38 * H * dt;
      root.position.set(x, field.height(x, z), z);
      const grade = sx * Math.sin(h) + sz * Math.cos(h);
      root.rotation.set(-Math.atan(grade) * (id === 'trex' ? 0.29 : 0.74), h, 0, 'YXZ');
      copy(animated);
      mixer.update(dt);
      copy(animated, true);
      feet.update(dt, {
        plant: true,
        moving: !!speed,
        speed,
        turning: turn,
        running: name === 'run',
        phase: pace ? action.time / action.getClip().duration : undefined,
      });
      root.updateMatrixWorld(true);
      let support = 0;
      feet.legs.forEach((l, j) => {
        const a = anchors[j];
        l.contact.getWorldPosition(v);
        if (t > 0.24) travel = Math.max(travel, a.p.distanceTo(v) / (H * dt));
        a.p.copy(v);
        if (t < 0.24) return;
        let gap = Infinity;
        for (const k of ids[j]) {
          skin.getVertexPosition(k, v).applyMatrix4(skin.matrixWorld);
          gap = Math.min(gap, (v.y - field.height(v.x, v.z)) / H);
        }
        assert.ok(Number.isFinite(gap));
        if (gap < -0.037) buried++;
        if (!l.down && gap > 0.04) swings++;
        if (l.lock && l.down && l.lockW > 0.91) {
          support++;
          held++;
          if (gap > 0.035) air++;
          if (a.anchor !== l.lock) {
            a.anchor = l.lock;
            a.spot.copy(a.p);
            if (pressure) sidesteps++;
            else if (name === 'idle') steps++;
          }
          if (Math.hypot(a.p.x - a.spot.x, a.p.z - a.spot.z) > 0.06 * H) moved++;
        }
      });
      if (t >= 0.24) {
        n++;
        if (!support) unsupported++;
      }
    }
  }
  mixer.stopAllAction();
  copy(home);
  root.position.set(0, 0, 0);
  root.rotation.set(0, 0, 0, 'YXZ');
  root.updateMatrixWorld(true);
  checkWalk({ model, root, skin, id, dt, mixer, animations, clips, animated, copy, home });
  if (feet.legs.length === 4) checkBank({ model, root, skin, id, dt, mixer, animations, clips, animated, copy, home });
  const detail = JSON.stringify({ id, dt, travel, buried, air, moved, held, swings, unsupported, n, steps, sidesteps });
  // Distances use hip height and travel is per second. Require real
  // swings and firm supports so a frozen leg cannot pass by staying put.
  assert.ok(prints.size > 10, detail);
  assert.ok(travel < 9 && swings > 0.35 * n && held > 0.85 * n, detail);
  assert.ok(!buried && !air && !moved, detail);
  assert.ok(unsupported / n < (id === 'trex' ? 0.09 : 0.04), detail);
  assert.ok(sidesteps >= 2 * feet.legs.length, detail);
  assert.ok(steps >= feet.legs.length && steps <= 2 * feet.legs.length, detail);
}

// Send the two shorter forelegs over a steep bank and a rock on just
// one side. In a flat stride test a pole reversal can go undetected,
// even if every single touch-down is exactly on the ground.
function checkBank({ model, root, skin, id, dt, mixer, animations, clips, animated, copy, home }) {
  let H;
  const field = {
    height(x, z) {
      const u = x / H,
        v = z / H;
      const bank = 0.305 * (1 + Math.tanh(4.5 * (v - 2.4))) - 0.245 * (1 + Math.tanh(3.8 * (v - 4.5)));
      const stone = 0.49 * Math.exp(-9 * ((u + 0.28) ** 2 + (v - 3.48) ** 2));
      return H * (bank + stone);
    },
  };
  const feet = new Feet(model, root, field, { skin });
  feet.breathT = 0.42;
  H = feet.hipH;
  const history = feet.legs.map((l) => [l.a, l.b, l.c].map((b) => b.quaternion.clone()));
  const clip = animations.find((a) => a.name === 'walk');
  const action = mixer.clipAction(clip).reset().play();
  const speed = clips.walk.speed * model.scale.x;
  copy(animated, true);
  let maxAngle = 0,
    low = Infinity,
    high = -Infinity,
    loaded = 0,
    n = 0,
    planted = 0,
    near = 0;
  const v = new Vector3(),
    rotation = new Quaternion();
  for (let i = 0; i * dt * speed < H * 6.4; i++) {
    const z = i * dt * speed;
    feet.slope(0, z, 0, 1, dt, id === 'brachiosaurus');
    root.position.set(0, feet.level, z);
    root.rotation.set(feet.grade, 0, feet.crossSlope, 'YXZ');
    copy(animated);
    mixer.update(dt);
    copy(animated, true);
    feet.update(dt, { moving: true, speed, plant: true, phase: action.time / clip.duration });
    root.updateMatrixWorld(true);
    feet.legs.forEach((l, j) => {
      for (const [i, b] of [l.a, l.b, l.c].entries()) {
        const q = history[j][i];
        if (z > H * 0.2) maxAngle = Math.max(maxAngle, q.angleTo(b.quaternion) / dt);
        q.copy(b.quaternion);
      }
      const dy = (l.a.matrixWorld.elements[13] - l.c.matrixWorld.elements[13]) / H;
      low = Math.min(low, dy);
      high = Math.max(high, dy);
      if (l.lock && l.lockW > 0.94) {
        loaded++;
        let gap = Infinity;
        for (const [pts, b] of [
          [l.pad.heel, l.c],
          [l.pad.tips, l.contact],
        ]) {
          b.getWorldQuaternion(rotation);
          for (const p of pts) {
            v.copy(p).applyQuaternion(rotation);
            v.x += b.matrixWorld.elements[12];
            v.y += b.matrixWorld.elements[13];
            v.z += b.matrixWorld.elements[14];
            gap = Math.min(gap, (v.y - field.height(v.x, v.z)) / H);
          }
        }
        if (Math.abs(gap) < 0.04) planted++;
        near = Math.max(near, Math.abs(gap));
      }
      n++;
    });
  }
  mixer.stopAllAction();
  copy(home);
  root.position.set(0, 0, 0);
  root.rotation.set(0, 0, 0, 'YXZ');
  root.updateMatrixWorld(true);
  const detail = JSON.stringify({ id, dt, low, high, maxAngle, loaded, n, planted, near });
  assert.ok(low > 0.06 && high - low > 0.2 && maxAngle < 27, detail);
  assert.ok(loaded > 0.4 * n && planted > 0.94 * loaded && near < 0.252, detail);
}

// The sole can be planted while the knee above it snaps straight.
// Measure each hinge through two continuous strides on a level floor.
function checkWalk({ model, root, skin, id, dt, mixer, animations, clips, animated, copy, home }) {
  const feet = new Feet(model, root, { height: () => 0 }, { skin });
  feet.breathT = 0.42;
  feet.columnar = id === 'brachiosaurus';
  // Align cycle boundaries with samples at both 30 and 60 Hz.
  const frames = Math.round(feet.walkStride() / (clips.walk.speed * model.scale.x * dt));
  const period = frames * dt;
  const speed = feet.walkStride() / period;
  const clip = animations.find((a) => a.name === 'walk');
  const walk = mixer.clipAction(clip).reset().play();
  walk.timeScale = clip.duration / period;
  copy(animated, true);
  const samples = feet.legs.map(() => ({ min: Infinity, max: 0, peak: 0, contacts: 0 }));
  const a = new Vector3(), b = new Vector3(), c = new Vector3();
  for (let i = 0; i < 3 * frames; i++) {
    root.position.set(0, 0, speed * i * dt);
    root.rotation.set(0, 0, 0, 'YXZ');
    copy(animated);
    mixer.update(dt);
    copy(animated, true);
    feet.update(dt, { moving: true, speed, plant: true, phase: walk.time / clip.duration });
    if (i < frames - 1) continue;
    for (const [j, leg] of feet.legs.entries()) {
      const s = samples[j];
      leg.a.getWorldPosition(a);
      leg.b.getWorldPosition(b);
      leg.c.getWorldPosition(c);
      c.sub(b);
      const angle = b.sub(a).angleTo(c);
      s.min = Math.min(s.min, angle);
      s.max = Math.max(s.max, angle);
      s.peak = Math.max(s.peak, Math.abs(angle - (s.prev ?? angle)) / dt);
      if (leg.down && s.down === false) s.contacts++;
      s.down = leg.down;
      s.prev = angle;
    }
  }
  mixer.stopAllAction();
  copy(home);
  root.position.set(0, 0, 0);
  root.rotation.set(0, 0, 0, 'YXZ');
  root.updateMatrixWorld(true);
  for (const s of samples) {
    assert.ok(s.contacts === 2 && s.max - s.min > 0.24 && s.peak < 7, JSON.stringify({ id, dt, ...s }));
  }
}
