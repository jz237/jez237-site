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
  let y = Math.max(
    f.alt + 0.18 * Math.sin(angle * 2 + f.dir),
    T.height(point.x, point.z) + 0.94,
    T.height(ahead.x, ahead.z) + 0.94,
  );
  // Give the other flier vertical room before their projected paths cross.
  for (const other of f.mod.dinos) {
    if (other === f || !other.sp.flyer || other.state !== 'fly') continue;
    const x = other.pos.x + 0.72 * other.speed * Math.sin(other.heading);
    const z = other.pos.z + 0.72 * other.speed * Math.cos(other.heading);
    const near = Math.min(Math.hypot(point.x - other.pos.x, point.z - other.pos.z), Math.hypot(ahead.x - x, ahead.z - z));
    const weight = 1 - smoothstep(near, 0.52, 2.35);
    if (weight > 0) {
      // An avoidance maneuver can put the upper flyer temporarily below
      // its partner. Finish that crossing before reverting to cruise lanes.
      const gap = (f.y ?? f.pos.y) + (f.airOffset || 0) - other.pos.y;
      const above = near < 1.32 && Math.abs(gap) > 0.19 ? gap > 0 : f.lane > 0;
      const level = above ? Math.max(y, other.pos.y + 0.78) : Math.min(y, other.pos.y - 0.78);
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
  const other = f.mod.dinos.find((o) => o !== f && o.sp.flyer && o.state === 'fly');
  // Test candidate arcs against the companion's future horizontal track.
  // Include a little time beyond the merge where both fly normally again.
  const perched = f.mod.dinos.find((o) => o !== f && o.sp.flyer && o.state === 'perch');
  const forecast = [];
  if (other) {
    let angle = other.a;
    for (let tick = 0; tick <= 90; tick++) {
      forecast.push(other.orbit(angle, new Vector3()));
      const r = other.orbit(angle + other.dir * 0.01, a).distanceTo(other.orbit(angle, b)) * 100;
      angle += (other.dir * 0.15 * (other.airspeed || other.speed)) / Math.max(0.55, r);
    }
  }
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
    const prev = origin.clone();
    let elapsed = 0;
    for (let j = 1; j <= 14; j++) {
      const point = curve.getPoint(j / 14, a);
      elapsed += point.distanceTo(prev) / (0.87 + ((f.speed - 0.87) * (j - 0.5)) / 14);
      prev.copy(point);
      if (forecast.length && point.y > other.pos.y - 1.25) {
        const partner = forecast[Math.min(90, Math.round(elapsed / 0.15))];
        const prox = Math.hypot(point.x - partner.x, point.z - partner.z);
        cost += (1 - smoothstep(prox, 0.62, 1.66)) * (3 + (6 * j) / 14);
      }
      const direction = curve.getTangent(j / 14, b);
      cost += 7 * (1 - facing.dot(direction));
      facing.copy(direction);
      // Steering around an airborne partner must not send a wing through
      // a ridge or across an occupied perch.
      if (perched && perched.pos.distanceToSquared(point) < 0.84) cost += 94;
      const terrain = f.mod.ctx.terrain;
      const clearance = point.y - terrain.height(point.x, point.z);
      if (clearance < 0.52) cost += 21 + 360 * (0.52 - clearance);
      for (const side of [-0.42, 0.42]) {
        const wing = point.y - terrain.height(point.x + direction.z * side, point.z - direction.x * side);
        if (wing < 0.24) cost += 14 + 180 * (0.24 - wing);
      }
    }
    if (forecast.length) {
      const partner = forecast[Math.min(90, Math.round((elapsed + 0.66) / 0.15))];
      const past = f.orbit(angle + (0.66 * f.speed * f.dir) / Math.max(1, f.rx), a);
      cost += 11 * (1 - smoothstep(Math.hypot(past.x - partner.x, past.z - partner.z), 0.6, 1.45));
    }
    if (cost < best) {
      // Narrow pinnacles can fit between the scoring samples. Recheck
      // promising curves at fixed distances before accepting a merge.
      const count = Math.ceil(curve.getLength() / 0.076);
      for (let j = 1; j < count && cost < best; j++) {
        curve.getPointAt(j / count, a);
        const clearance = a.y - f.mod.ctx.terrain.height(a.x, a.z);
        if (clearance < 0.37) cost += 90 + 1800 * (0.37 - clearance);
      }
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

// Before leaving the circuit, check the first seconds against the
// companion's curved path. An animal directly below a turning diver
// cannot yield enough altitude after that diver has already committed.
export function clearDescent(f, leg, landing = false) {
  const other = f.mod.dinos.find((o) => o !== f && o.sp.flyer && o.state === 'fly');
  if (!other || other.pos.distanceTo(f.pos) > 6.5) return true;
  const track = new CubicBezierCurve3(...leg);
  track.arcLengthDivisions = 28;
  const len = track.getLength();
  let angle = other.a,
    u = 0;
  const dt = 0.15;
  for (let step = 1; step <= 18; step++) {
    const r = other.orbit(angle + other.dir * 0.01, a).distanceTo(other.orbit(angle, b)) * 100;
    angle += (other.dir * dt * (other.airspeed || other.speed)) / Math.max(0.55, r);
    other.orbit(angle, b);
    u += (dt * (landing ? 0.95 * (1 - 0.55 * u) : 1.14)) / Math.max(0.1, len);
    if (u > 1) break;
    if (landing) track.getPoint(u, a);
    else track.getPointAt(u, a);
    if (a.y < other.pos.y - 1.24) break;
    const d = Math.hypot(a.x - b.x, a.z - b.z);
    if (d < 1.15 && a.y > other.pos.y - 0.75 && a.y < other.pos.y + 1.15) return false;
  }
  return true;
}

// If one animal is committed to a landing or dive, the animal still circling
// yields. Resolve the predicted closest horizontal approach, then hold a lane
// until they're past each other to avoid repeatedly swapping sides.
export function yieldAir(f, dt) {
  if (dt <= 0) return;
  const other = f.mod.dinos.find((o) => o !== f && o.sp.flyer && o.state !== 'fly' && o.state !== 'perch');
  const last = f.airOffset || 0,
    current = f.y + last;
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
      if (!f.passSide) f.passSide = level <= current || level - 0.84 < low ? 1 : -1;
      const comingDown = other.state === 'toPerch' || (other.state === 'dive' && other.dive.leg === 0);
      if ((comingDown && level < high - 0.8) || level - 0.81 < low) f.passSide = 1;
      if (level + 0.77 > high && (Math.hypot(dx, dz) > 1.31 || other.pos.y > current)) f.passSide = -1;
      const gap = f.passSide * (level - f.y) + 0.94;
      goal = f.passSide * clamp(gap, 0, 1.66) * (1 - smoothstep(closest, 0.69, 1.42));
      goal = clamp(f.y + goal, low, high) - f.y;
    } else f.passSide = null;
  } else f.passSide = null;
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
    const face = f.perch.depart ?? f.perch.face;
    if (face != null) f.heading += clamp(delta(face - f.heading), -dt * 1.55, dt * 1.55);
  } else if (v.lengthSq() > 1e-11) {
    const dh = delta(Math.atan2(v.x, v.z) - f.heading);
    const turn = clamp(dh / dt, -2.25, 2.25);
    f.heading += turn * dt;
    const bank =
      f.state === 'dive'
        ? 0.035 + 0.39 * smoothstep(f.pos.y - (f.mod.ctx.modules.water?.level ?? 0.1), 0.12, 0.84)
        : f.state === 'fly'
          ? 0.56
          : 0.43;
    f.roll = mix(f.roll, clamp(-turn * 0.82, -bank, bank), 4.6, dt);
    const climb = v.y / dt;
    const incline = -Math.atan2(v.y, Math.hypot(v.x, v.z));
    f.pitch = mix(f.pitch, clamp(0.72 * incline, -0.48, 0.51), 3.4, dt);
    f.eyeX = clamp(turn * 0.29, -0.21, 0.21);
    f.eyeY = f.state === 'dive' ? -0.105 : -f.pitch * 0.2;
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
      f.actions.flap.timeScale = mix(
        f.actions.flap.timeScale,
        f.beat + 0.24 * Math.max(0, climb) + (strong ? 0.14 : 0),
        3.5,
        dt,
      );
  }
  f.flapW = mix(f.flapW, wanted, wanted > 0 ? 3.3 : 2.4, dt);
  f.actions.flap?.setEffectiveWeight(f.flapW);
  f.actions.glide?.setEffectiveWeight(1 - f.flapW);
}

// The returning finger passes behind the shoulder as the elbow opens.
// Check the moving tips as well as the centre of the trajectory.
export function wingRoom(mod, p, h, r, behind, lift) {
  const dx = Math.sin(h),
    dz = Math.cos(h);
  for (const side of [-r, r]) {
    const x = p.x + dz * side - dx * behind,
      z = p.z - dx * side - dz * behind;
    if (p.y + lift < Math.max(mod.ledgeHeight(x, z), mod.ctx.terrain.height(x, z)) + 0.016) return false;
  }
  return true;
}

// Leave the ledge in the same direction as the hands. When a straight
// departure would meet the case, turn towards open space during the
// climb, after the feet and the long fingers have cleared the surface.
export function launchLane(f, origin, h) {
  const { box, mod } = f;
  const open = delta(Math.atan2(-origin.x, -origin.z) - h);
  const sign = open < 0 ? -1 : 1;
  const point = (dir, s, height) =>
    new Vector3(origin.x + s * Math.sin(dir), Math.min(box.topY - 0.61, height), origin.z + s * Math.cos(dir));
  const ahead = new Vector3();
  for (const bend of [0, 0.54 * sign, 1.09 * sign, -0.6 * sign, 1.49 * sign, -1.2 * sign]) {
    const bearing = h + bend;
    const end = point(bearing, 2.37, Math.max(origin.y + 1.29, f.alt - 0.53));
    if (Math.abs(end.x) > box.halfW - 0.9 || Math.abs(end.z) > box.halfD - 0.65) continue;
    const leg = [origin.clone(), point(h, 0.31, origin.y + 0.39), point(h + 0.63 * bend, 1.28, origin.y + 1.04), end];
    const curve = new CubicBezierCurve3(...leg);
    let ok = true;
    for (let j = 1; j <= 36; j++) {
      const p = curve.getPoint(j / 36, a);
      if (
        Math.abs(p.x) > box.halfW - 0.53 ||
        Math.abs(p.z) > box.halfD - 0.49 ||
        p.y < mod.ctx.terrain.height(p.x, p.z) + Math.min(0.48, 0.034 + 0.019 * j) ||
        p.y < mod.ledgeHeight(p.x, p.z) + Math.min(0.25, 0.024 * j) ||
        mod.dinos.some((o) => o !== f && o.sp.flyer && o.perch && o.perch.target.distanceTo(p) < 0.89)
      ) {
        ok = false;
        break;
      }
    }
    if (!ok) continue;
    for (let i = 1; i <= 4; i++) {
      const p = curve.getPoint(i * 0.024, a);
      curve.getTangent(i * 0.024, b);
      if (
        !wingRoom(mod, p, Math.atan2(b.x, b.z), Math.min(0.51, 0.227 + 0.081 * i), 0.116 - 0.022 * i, 0.23 - 0.063 * i)
      ) {
        ok = false;
        break;
      }
    }
    if (!ok) continue;
    ahead.subVectors(end, leg[2]).setY(0).normalize();
    for (let i = 1; i <= 8; i++) {
      a.copy(end).addScaledVector(ahead, i * 0.084);
      if (
        Math.abs(a.x) > box.halfW - 0.31 ||
        Math.abs(a.z) > box.halfD - 0.27 ||
        end.y < Math.max(mod.ctx.terrain.height(a.x, a.z), mod.ledgeHeight(a.x, a.z)) + 0.4
      ) {
        ok = false;
        break;
      }
    }
    if (ok) return { h, leg };
  }
  return null;
}
