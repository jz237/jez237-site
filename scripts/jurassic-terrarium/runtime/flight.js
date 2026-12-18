// Pteranodon flight. Keep the velocity tangent to each leg of the approach,
// skim, climb and return. A wider ellipse takes longer to cross at cruise speed.
import { MathUtils, Vector3, CubicBezierCurve3 } from 'three';

const { clamp, smoothstep } = MathUtils;
const a = new Vector3(),
  b = new Vector3(),
  c = new Vector3();
const delta = (x) => Math.atan2(Math.sin(x), Math.cos(x));
const mix = (from, to, k, dt) => from + (to - from) * (1 - Math.exp(-k * dt));

export function cruise(f, dt) {
  // Evaluate the speed along the ellipse, including the case-wall limits.
  const r = f.orbit(f.a + f.dir * 0.01, a).distanceTo(f.orbit(f.a, b)) * 100;
  const chase = f.speed * (1 + 0.11 * f.flapW + 0.055 * Math.sin(f.a * 2.3));
  f.airspeed = mix(f.airspeed || f.speed, chase, 1.7, dt);
  f.a += (f.dir * dt * f.airspeed) / Math.max(0.55, r);
}

export function altitude(f, point, angle) {
  const T = f.mod.ctx.terrain;
  const ahead = f.orbit(angle + f.dir * 0.4, a);
  let y = Math.max(f.alt + 0.18 * Math.sin(angle * 2 + f.dir), T.height(point.x, point.z) + 0.94, T.height(ahead.x, ahead.z) + 0.94);
  // Give the other flier vertical room before their projected paths cross.
  for (const other of f.mod.dinos) {
    if (other === f || !other.sp.flyer || other.state !== 'fly') continue;
    const x = other.pos.x + 0.72 * other.speed * Math.sin(other.heading);
    const z = other.pos.z + 0.72 * other.speed * Math.cos(other.heading);
    const near = Math.min(Math.hypot(point.x - other.pos.x, point.z - other.pos.z), Math.hypot(ahead.x - x, ahead.z - z));
    const weight = 1 - smoothstep(near, 0.52, 2.35);
    if (weight > 0) {
      const level = f.lane > 0 ? Math.max(y, other.pos.y + 0.65) : Math.min(y, other.pos.y - 0.65);
      y += weight * (level - y);
    }
  }
  for (const t of f.mod.airTrees || []) {
    const dx = ahead.x - t.x,
      dz = ahead.z - t.z;
    if (dx * dx + dz * dz < 0.82) y = Math.max(y, t.y + 0.35);
  }
  return clamp(y, Math.max(2.7, T.height(point.x, point.z) + 0.7), f.box.topY - 0.55);
}

// Rejoin the closest forward part of the circuit. Test several headings and
// prefer long, smooth arcs over a U-turn at the end of a climb.
export function returnArc(f) {
  const origin = f.pos.clone();
  const dir = new Vector3(Math.sin(f.heading), 0.43, Math.cos(f.heading)).normalize();
  let best = Infinity,
    path;
  for (let i = 0; i < 32; i++) {
    const angle = (i * Math.PI) / 16;
    const end = f.orbit(angle, new Vector3());
    end.y = altitude(f, end, angle);
    const tangent = f
      .orbit(angle + 0.02 * f.dir, b)
      .sub(end)
      .setY(0)
      .normalize();
    const distance = end.distanceTo(origin);
    const length = clamp(distance * 0.42, 0.67, 2.2);
    const control = origin.clone().addScaledVector(dir, length);
    const exit = end.clone().addScaledVector(tangent, -length);
    for (const p of [control, exit]) {
      p.x = clamp(p.x, 0.55 - f.box.halfW, f.box.halfW - 0.55);
      p.z = clamp(p.z, 0.45 - f.box.halfD, f.box.halfD - 0.45);
      p.y = Math.min(p.y, f.box.topY - 0.55);
    }
    const curve = new CubicBezierCurve3(origin, control, exit, end);
    curve.arcLengthDivisions = 38;
    let cost = distance + Math.max(0, 2 - distance) * 1.7;
    const facing = c.copy(dir);
    for (let j = 1; j <= 14; j++) {
      const point = curve.getPoint(j / 14, a);
      const direction = curve.getTangent(j / 14, b);
      cost += 7 * (1 - facing.dot(direction));
      facing.copy(direction);
      if (point.y < f.mod.ctx.terrain.height(point.x, point.z) + 0.45) cost += 8;
    }
    if (cost < best) {
      best = cost;
      path = { curve, angle, distance: curve.getLength(), t: 0 };
    }
  }
  f.rejoin = path;
  f.state = 'rejoin';
}

export function alongArc(f, dt) {
  const R = f.rejoin;
  R.t = Math.min(1, R.t + (dt * (0.87 + (f.speed - 0.87) * R.t)) / Math.max(0.1, R.distance));
  R.curve.getPointAt(R.t, f.pos);
  if (R.t === 1) {
    f.y = f.pos.y;
    f.a = R.angle;
    f.state = 'fly';
    f.rejoin = null;
  }
}

// If one animal is committed to a landing or dive, the animal still circling
// yields. Resolve the predicted closest horizontal approach, then hold a lane
// until they're past each other to avoid repeatedly swapping sides.
export function yieldAir(f, dt) {
  if (dt <= 0) return;
  const other = f.mod.dinos.find((o) => o !== f && o.sp.flyer && o.state !== 'fly' && o.state !== 'perch');
  let goal = 0;
  if (other) {
    const dx = other.pos.x - f.pos.x,
      dz = other.pos.z - f.pos.z;
    const vx = Math.sin(other.heading) * 0.85 - Math.sin(f.heading) * f.speed;
    const vz = Math.cos(other.heading) * 0.85 - Math.cos(f.heading) * f.speed;
    const approach = clamp(-(dx * vx + dz * vz) / (0.01 + vx * vx + vz * vz), 0, 1.45);
    const closest = Math.hypot(dx + approach * vx, dz + approach * vz);
    if (closest < 1.42) {
      const level = Math.min(f.box.topY - 0.54, other.pos.y - Math.sin(other.pitch) * approach * 0.78);
      const high = f.box.topY - 0.43;
      const low = Math.max(f.mod.ctx.terrain.height(f.pos.x, f.pos.z) + 0.62, 2.24);
      if (!f.passSide) f.passSide = level <= f.pos.y || level - 0.84 < low ? 1 : -1;
      if (other.state === 'dive' && other.dive.leg === 0 && level < high - 0.8) f.passSide = 1;
      if (level + 0.77 > high) f.passSide = -1;
      const gap = f.passSide * (level - f.y) + 0.94;
      goal = f.passSide * clamp(gap, 0, 1.18) * (1 - smoothstep(closest, 0.69, 1.42));
      goal = clamp(f.y + goal, low, high) - f.y;
    } else f.passSide = null;
  } else f.passSide = null;
  const last = f.airOffset || 0;
  f.airOffset = last + clamp((goal - last) * (1 - Math.exp(-dt * (goal ? 5.4 : 2))), -dt * 0.82, dt * 0.82);
  f.pos.y += f.airOffset;
}

export function flightPose(f, v, dt, rand) {
  if (dt <= 0) return;
  let wanted = 0;
  if (f.state === 'perch') {
    f.roll = mix(f.roll, 0, 3, dt);
    f.pitch = mix(f.pitch, -0.5, 3, dt);
    // Turn on the rock before launching when the next leg faces the glass.
    if (f.perch.depart != null) f.heading += clamp(delta(f.perch.depart - f.heading), -dt * 1.55, dt * 1.55);
  } else if (v.lengthSq() > 1e-11) {
    const dh = delta(Math.atan2(v.x, v.z) - f.heading);
    const turn = clamp(dh / dt, -2.25, 2.25);
    f.heading += turn * dt;
    const bank = f.state === 'dive' && f.dive.leg === 1 ? 0.08 : f.state === 'fly' ? 0.56 : 0.43;
    f.roll = mix(f.roll, clamp(-turn * 0.82, -bank, bank), 4.6, dt);
    const climb = v.y / dt;
    const incline = -Math.atan2(v.y, Math.hypot(v.x, v.z));
    f.pitch = mix(f.pitch, clamp(0.72 * incline, -0.48, 0.51), 3.4, dt);
    f.eyeX = clamp(turn * 0.29, -0.21, 0.21);
    f.eyeY = f.state === 'dive' ? -0.105 : f.pitch * 0.2;
    f.flapT -= dt;
    f.glideT -= dt;
    if (f.glideT <= 0 && f.state === 'fly') {
      f.flapT = 1.25 + rand() * 1.9;
      f.glideT = f.flapT + 4.3 + rand() * 8.4;
      f.beat = 0.47 + rand() * 0.18;
    }
    const strong = f.state === 'takeoff' || (f.state === 'rejoin' && climb > 0.25);
    wanted = strong ? 0.91 : f.flapT > 0 ? 0.69 : smoothstep(climb, 0.045, 0.26) * 0.71;
    if (f.state === 'dive' && f.dive.leg < 2) wanted = 0;
    if (f.actions.flap)
      f.actions.flap.timeScale = mix(f.actions.flap.timeScale, f.beat + 0.24 * Math.max(0, climb) + (strong ? 0.14 : 0), 3.5, dt);
  }
  f.flapW = mix(f.flapW, wanted, wanted > 0 ? 3.3 : 2.4, dt);
  f.actions.flap?.setEffectiveWeight(f.flapW);
  f.actions.glide?.setEffectiveWeight(1 - f.flapW);
}

// Don't set down on a face without an open departure lane. Test the leg as a
// curve, including the first few centimeters over the lip of the rock.
export function launchLane(f, origin, heading) {
  let best = Infinity,
    result;
  const { box, mod } = f;
  const open = Math.atan2(-origin.x, -origin.z);
  for (let i = 0; i <= 24; i++) {
    const h = i ? open + ((i - 1) * Math.PI) / 12 : heading;
    const cost = Math.abs(delta(h - heading)) + 0.58 * Math.abs(delta(h - open));
    if (cost >= best) continue;
    const forward = new Vector3(Math.sin(h), 0, Math.cos(h));
    const at = (s, y) =>
      origin
        .clone()
        .addScaledVector(forward, s)
        .setY(Math.min(box.topY - 0.66, y));
    const leg = [
      origin.clone(),
      at(0.31, origin.y + 0.39),
      at(1.28, origin.y + 1.04),
      at(2.37, Math.max(origin.y + 1.29, f.alt - 0.53)),
    ];
    if (Math.abs(leg[3].x) > box.halfW - 0.9 || Math.abs(leg[3].z) > box.halfD - 0.65) continue;
    const curve = new CubicBezierCurve3(...leg);
    let valid = true;
    for (let j = 1; j <= 36; j++) {
      const p = curve.getPoint(j / 36, a);
      if (p.y < mod.ctx.terrain.height(p.x, p.z) + Math.min(0.48, 0.034 + j * 0.019)) {
        valid = false;
        break;
      }
      if (mod.dinos.some((o) => o !== f && o.sp.flyer && o.perch && o.pos.distanceTo(p) < 0.61)) {
        valid = false;
        break;
      }
    }
    if (!valid) continue;
    best = cost;
    result = { h, leg };
  }
  return result;
}
