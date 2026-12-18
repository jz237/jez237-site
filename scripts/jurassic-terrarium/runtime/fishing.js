// Short, targeted fishing passes for the two existing flyers. The sampled
// centre of the animal is behind and below the tip of the bill. Pose and
// test that tip after the clip mixer has advanced, before awarding a catch.
import { Vector3, Quaternion, CubicBezierCurve3, MathUtils } from 'three';
import { worldPoint } from './landmarks.js';
import { offering, wriggle } from './morsel.js';
import { returnArc, clearDescent } from './flight.js';

const { clamp, smoothstep } = MathUtils;
const tip = new Vector3(),
  jaw = new Vector3(),
  grip = new Vector3(),
  axis = new Vector3(),
  q = new Quaternion();
const local = new Vector3(),
  aim = new Vector3(),
  offset = new Vector3();
const rotate = (f, bone, angle, yaw = false) => {
  if (!bone || Math.abs(angle) < 1e-6) return;
  if (yaw) axis.set(0, 1, 0);
  else axis.set(Math.cos(f.heading), 0, -Math.sin(f.heading));
  axis.applyQuaternion(bone.getWorldQuaternion(q).invert());
  bone.rotateOnAxis(axis, angle);
};

export function billRig(f) {
  const b = {};
  f.model.traverse((o) => {
    if (o.isBone) b[o.name] = o;
  });
  f.bill = b;
  f.headBone = b.head || b.jaw;
  f.fish = offering();
  f.fish.name = 'pteranodon-fish';
  f.fish.visible = false;
  f.root.add(f.fish);
}

function points(f) {
  const b = f.bill;
  const mesh = f.skinMesh;
  worldPoint(mesh, mesh.geometry.userData.jtSkin.snoutIdx, tip);
  b.jaw.getWorldPosition(jaw);
  grip.copy(jaw).lerp(tip, 0.75);
}

// Pick a tangent through the food. The shortest line from a circling
// flyer often points straight out of the front pane. In that case turn
// above the water, skim across the pool, then bank back into the valley.
const probe = new Vector3(),
  last = new Vector3(),
  tangent = new Vector3(),
  facing = new Vector3();
const offsets = [0, 0.29, -0.29, 0.6, -0.6, 0.91, -0.91, 1.23, -1.23, 1.56, -1.56, 1.91, -1.91, 2.23, -2.23];

function courseClear(f, legs, level) {
  const T = f.mod.ctx.terrain,
    b = f.box;
  facing.set(Math.sin(f.heading), 0, Math.cos(f.heading));
  last.copy(legs[0][0]);
  for (let k = 0; k < 3; k++) {
    const curve = new CubicBezierCurve3(...legs[k]);
    const steps = k === 1 ? 8 : k === 0 ? 33 : 23;
    for (let i = 1; i <= steps; i++) {
      curve.getPoint(i / steps, probe);
      const { x, y, z } = probe;
      tangent.subVectors(probe, last);
      const span = Math.hypot(tangent.x, tangent.z);
      if (span < 0.002) return false;
      tangent.set(tangent.x / span, 0, tangent.z / span);
      const dot = tangent.dot(facing);
      if (dot < 0.88 || 1 - dot > Math.max(0.015, 2.1 * probe.distanceToSquared(last))) return false;
      last.copy(probe);
      facing.copy(tangent);
      // Include the wingtip turning toward the nearest pane.
      if (Math.abs(x) > b.halfW - 0.68 || Math.abs(z) > b.halfD - 0.2 - 0.433 * Math.abs(tangent.x)) return false;
      if (y < T.height(x, z) + 0.045 || y < level - 0.003) return false;
      if (y < level + 0.81) {
        for (const side of [-0.51, -0.26, 0.26, 0.51]) {
          const h = T.height(x + tangent.z * side, z - tangent.x * side);
          if (h > y + 0.02 + Math.abs(side) * 0.2) return false;
        }
      }
    }
  }
  return true;
}

export function approachFish(f, target, food) {
  const water = f.mod.ctx.modules.water,
    level = water.level,
    p0 = f.pos.clone();
  const fwd = new Vector3(Math.sin(f.heading), 0, Math.cos(f.heading));
  const toward = target.clone().sub(p0).setY(0),
    dist = toward.length();
  if (dist < 1.92) return false;
  const direct = Math.atan2(toward.x, toward.z),
    y = target.y + 0.001;
  const start = p0.clone().addScaledVector(fwd, clamp(dist * 0.36, 1.12, 2.55));
  for (const offset of offsets) {
    const h = direct + offset,
      glide = new Vector3(Math.sin(h), 0, Math.cos(h));
    const s0 = target.clone().addScaledVector(glide, -0.796).setY(y);
    const s1 = target.clone().addScaledVector(glide, 0.204).setY(y);
    if (!food?.held && (!water.isLakeWater(s0.x, s0.z, 0.047) || !water.isLakeWater(s1.x, s1.z, 0.032))) continue;
    const down = s0
      .clone()
      .addScaledVector(glide, -0.98)
      .setY(y + 0.175);
    const exit = glide.clone();
    // Finish the climb facing away from the front or back wall.
    exit.z = clamp(exit.z, (-f.box.halfD + 0.85 - s1.z) / 2.76, (f.box.halfD - 0.85 - s1.z) / 2.76);
    exit.x = (Math.sign(glide.x) || 1) * Math.sqrt(1 - exit.z * exit.z);
    const legs = [
      [p0, start, down, s0],
      [s0, s0.clone().addScaledVector(glide, 1 / 3), s1.clone().addScaledVector(glide, -1 / 3), s1],
      [
        s1,
        s1
          .clone()
          .addScaledVector(glide, 0.77)
          .setY(y + 0.19),
        s1.clone().addScaledVector(exit, 1.56).setY(1.18),
        s1.clone().addScaledVector(exit, 2.65).setY(2.36),
      ],
    ];
    if (courseClear(f, legs, level) && clearDescent(f, legs[0])) return startFishing(f, legs, target, food);
  }
  return false;
}

function startFishing(f, legs, target, food) {
  const curves = legs.map((l) => {
    const curve = new CubicBezierCurve3(...l);
    curve.arcLengthDivisions = 48;
    return curve;
  });
  f.airOffset = 0;
  if (f._wf) for (const side of f._wf.sides) side.clear = 0;
  f.dive = {
    legs,
    curves,
    lens: curves.map((c) => c.getLength()),
    leg: 0,
    u: 0,
    target,
    wakeT: 0,
    offset: new Vector3(),
    food,
    held: !!food?.held,
    caught: false,
  };
  f.state = 'dive';
  return true;
}

export function fishingStep(f, dt) {
  const D = f.dive;
  let left = dt;
  while (left > 0) {
    const speed = D.leg === 0 ? 1.14 : D.leg === 1 ? 0.99 : 0.97 + 0.24 * Math.sin(Math.PI * D.u);
    const duration = D.lens[D.leg] / speed;
    const consume = Math.min(left, (1 - D.u) * duration);
    left -= consume;
    D.u = Math.min(1, D.u + consume / duration);
    if (D.u < 0.999999) break;
    if (D.leg === 2) {
      D.curves[2].getPointAt(1, f.pos);
      if (D.food && !D.caught) D.food.eaters = D.food.eaters.filter((e) => e !== f);
      returnArc(f);
      f.y = f.pos.y;
      f.dive = null;
      return;
    }
    D.leg++;
    D.u = 0;
  }
  D.curves[D.leg].getPointAt(D.u, f.pos);
  // A moving hand can lead a short distance. A longer change, or a
  // released offering falling to the water, requires another approach.
  const food = D.food;
  if (food && !food.gone && !D.caught) {
    offset.subVectors(food.p, D.target);
    if (offset.length() < 0.295 && food.held === D.held) {
      const response = 1 - Math.exp(-dt * 5);
      offset
        .sub(D.offset)
        .multiplyScalar(response)
        .clampLength(0, dt * 0.31);
      D.offset.add(offset);
    }
  }
  const follow = D.leg === 0 ? smoothstep(D.u, 0.13, 0.81) : D.leg === 1 ? 1 : 1 - smoothstep(D.u, 0.0, 0.58);
  f.pos.addScaledVector(D.offset, follow);
  if (!D.held) f.pos.y += ((f.mod.ctx.modules.water?.level ?? 0.1) - D.target.y) * follow;
}

function snatch(f, D, wet, water) {
  const m = f.mod;
  f.fishHold = 2.86;
  f.fish.visible = true;
  D.caught = true;
  f.catchSize = D.food ? 1 : 0.83;
  if (wet) {
    m.effects.splash(grip.x, grip.z, water, 0.83);
    m.voice.play('splash', grip, 0.83);
  }
  if (D.food) {
    D.food.g.visible = false;
    m.feeding?.finish(D.food);
  }
  m.ecology?.catch(f, grip.clone(), !!D.food);
}

// A small change of dihedral anticipates the bank ahead of each wing.
// Lift promptly, then let the normal glide take over on the way out.
function skimWings(f, dt, level) {
  if (!f._wf || f.pos.y > level + 0.87) return;
  const T = f.mod.ctx.terrain,
    sin = Math.sin(f.heading),
    cos = Math.cos(f.heading);
  for (const side of f._wf.sides) {
    side.shoulder.getWorldPosition(local);
    let lift = 0;
    for (let j = 1; j < 5; j++) {
      side.joints[j].b.getWorldPosition(offset);
      const reach = Math.max(0.055, side.sign * ((offset.x - local.x) * cos - (offset.z - local.z) * sin));
      const floor = Math.max(
        Math.max(level, T.height(offset.x, offset.z)) + 0.038,
        T.height(offset.x + sin * 0.112, offset.z + cos * 0.112) + 0.017,
      );
      lift = Math.max(lift, (floor - offset.y) / reach);
    }
    side.clear = Math.max(clamp(lift * 1.12, 0, 0.51), (side.clear || 0) * Math.exp(-dt * 7.8));
    if (side.clear < 0.001) continue;
    for (const [bone, w] of [
      [side.shoulder, 0.86],
      [side.joints[0].b, 0.14],
    ]) {
      axis.set(sin, 0, cos).applyQuaternion(bone.getWorldQuaternion(q).invert());
      bone.rotateOnAxis(axis, side.sign * side.clear * w);
    }
  }
}

export function strike(f, dt) {
  const D = f.dive;
  if (!D || !f.bill?.jaw) return;
  const W = f.mod.ctx.modules.water;
  const y = W?.level ?? 0.1;
  skimWings(f, dt, y);
  const onRun = D.leg === 1;
  const u = onRun ? D.u : D.leg === 0 ? D.u - 1 : 1 + D.u;
  if (u < -0.18 || u > 1.09) return;
  const food = D.food;
  const water = !D.held;
  const b = f.bill;
  const approach = smoothstep(u, -0.145, 0.02) * (1 - smoothstep(u, 0.84, 1.065));
  const reach = smoothstep(u, 0.058, 0.37) * (1 - smoothstep(u, 0.55, 0.81));
  const snap = smoothstep(u, 0.18, 0.37) * (1 - smoothstep(u, 0.43, 0.55));
  const mouth = D.caught ? 0.07 : 0.012 + 0.133 * snap;
  if (!D.caught) rotate(f, b.jaw, mouth);
  // The wingbeats stay clear of the surface. Lower the head along the
  // cervical chain and counter the glide's residual pitch as the neck reaches out. Aim at the offering instead of the bank behind it.
  points(f);
  aim.copy(D.target).add(D.offset);
  if (food && !food.gone && food.held === D.held && food.p.distanceTo(aim) < 0.123) aim.copy(food.p);
  if (water) aim.y = y;
  b.neck1.getWorldPosition(local);
  const dirX = Math.sin(f.heading),
    dirZ = Math.cos(f.heading);
  const lateral = (aim.x - grip.x) * dirZ - (aim.z - grip.z) * dirX;
  const turn = clamp(lateral / 0.21, -0.32, 0.32) * approach;
  const high = 0.052 + 0.023 * smoothstep(u, 0.56, 1);
  const desired = aim.y + high * (1 - reach) - (water ? 0.011 : 0) * reach;
  const span = Math.max(0.124, (grip.x - local.x) * dirX + (grip.z - local.z) * dirZ);
  const bend = clamp((grip.y - desired) / span, -0.46, 0.63) * approach;
  rotate(f, b.neck1, 0.51 * bend);
  rotate(f, b.neck2, 0.31 * bend);
  rotate(f, b.neck3, 0.19 * bend);
  rotate(f, b.head, 0.28 * bend);
  rotate(f, b.neck1, 0.54 * turn, true);
  rotate(f, b.neck2, 0.29 * turn, true);
  rotate(f, b.head, 0.27 * turn, true);
  points(f);
  const error = clamp((grip.y - desired) / 0.21, -0.13, 0.13) * approach;
  rotate(f, b.neck1, 0.72 * error);
  rotate(f, b.neck3, 0.37 * error);
  points(f);
  if (!onRun || D.caught) return;
  const open = water && W?.isLakeWater(tip.x, tip.z) && W.iceAt(tip.x, tip.z) < 0.48;
  if (open && tip.y <= y + 0.008 && (D.wakeT -= dt) <= 0) {
    D.wakeT = 0.079;
    W.ripple(tip.x, tip.z, 0.036, 0.49);
    f.mod.wakes?.pulse(tip.x, y, tip.z, 0.027, 0.62, dirX * 0.39, dirZ * 0.39);
    local.copy(tip).setY(y + 0.003);
    f.mod.effects.spray(local, 3, 0.24, y, { x: dirX * 0.39, z: dirZ * 0.39 });
  }
  // Reject a pickup if the visitor moved or released the food, the
  // surface froze, or the bill never reached the chosen piece of food.
  if (food && (food.gone || D.held !== food.held || (!food.held && !food.landed))) return;
  const target = food ? food.g.position : aim;
  const near = Math.hypot(target.x - grip.x, target.z - grip.z);
  if (u > 0.29 && u < 0.71 && near < 0.044 && Math.abs(target.y - grip.y) < 0.034 && (!water || open)) snatch(f, D, water, y);
}

export function carry(f, dt) {
  if (!f.fishHold) return;
  const left = (f.fishHold = Math.max(0, f.fishHold - dt));
  const display = smoothstep(left, 0.02, 0.47);
  const gulp = smoothstep(left, 0.14, 0.48) * (1 - smoothstep(left, 0.54, 0.83));
  const b = f.bill;
  rotate(f, b.neck2, -0.29 * gulp);
  rotate(f, b.head, -0.36 * gulp);
  rotate(f, b.jaw, 0.067 * display + 0.12 * gulp);
  points(f);
  const fish = f.fish;
  local.copy(jaw).lerp(tip, 0.75 * display);
  fish.position.copy(f.root.worldToLocal(local));
  fish.rotation.set(0, Math.PI * 0.5 - 0.88 * gulp, 0.12 * Math.sin(21 * left) * display, 'YXZ');
  fish.scale.setScalar(Math.max(0.00001, display * (f.catchSize ?? 0.83)));
  wriggle(fish, dt, smoothstep(left, 0.2, 2.3));
  if (!left) {
    fish.visible = false;
    f.fishHold = undefined;
    f.mod.voice.play('croak', f.pos);
  }
}
