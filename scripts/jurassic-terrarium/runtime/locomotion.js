import { giveWay, brakeForHerd, waiting, yieldingTo } from './spacing.js';
// Ground locomotion. Positions are terrarium units, angular rates are radians per second.
import { groundY } from './soil.js';
import { MathUtils } from 'three';
import { shoulders, finishBearing } from './clearance.js';
import { underFall } from './channels.js';

const { clamp, smoothstep } = MathUtils;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const approach = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const FAN = [0, 0.32, -0.32, 0.68, -0.68, 1.12, -1.12, 1.54, -1.54, 1.94, -1.94];
const ranges = {
  trex: [[7.04, 1.19, -1.25]],
  triceratops: [
    [-5, 1, 0.3],
    [-7.29, 1.47, 1.18],
    [-4.39, 2.67, 1.53],
  ],
  stegosaurus: [
    [1.83, 0.45, -1.18],
    [4.49, 0.78, -1.26],
  ],
  brachiosaurus: [[-0.77, -0.57, 1.43]],
};

// The centre can be on soil while a heel overhangs a boulder or a toe
// is in a fern. Only examine the hull for promising starting positions.
function stanceCost(d, x, z, fx, fz, budget) {
  const { footing, ctx, flora } = d.mod;
  let cost = 0;
  for (const { neutral: p, pad } of d.feet.legs) {
    if (!pad) continue;
    const px = x + p.x * fz + p.z * fx,
      pz = z + p.z * fz - p.x * fx;
    const y = footing.height(px, pz);
    let uneven = 0, stone = Math.abs(y - groundY(ctx, px, pz));
    for (const q of pad.points) {
      const u = px + (q.x * fz + q.z * fx) * 1.18,
        v = pz + (q.z * fz - q.x * fx) * 1.18;
      const h = footing.height(u, v);
      uneven = Math.max(uneven, Math.abs(h - y));
      stone = Math.max(stone, Math.abs(h - groundY(ctx, u, v)));
    }
    cost += Math.max(0, uneven - pad.width * 0.19) * 12 + Math.max(0, stone - 0.013) * 22;
    if (cost >= budget) break;
    for (const fern of flora.placements.fern) {
      const dx = fern.x - px, dz = fern.z - pz;
      const r = fern.scale * 0.083 + pad.width * 0.46;
      const distance = dx * dx + dz * dz;
      if (distance < r * r) cost += 0.48 * (1 - distance / (r * r));
    }
  }
  return cost;
}

// The first tableau has a foreground grazer, a stream crossing and a clear line to
// the cave. Score feet, head and tail together before placing a long animal.
export function startingPlace(d, index, reserved = d.mod.walkers || []) {
  const { nav, ctx, den } = d.mod,
    layer = d.layer;
  let [x0, z0, h0] = ranges[d.sp.id][index] || ranges[d.sp.id][0];
  const nest = d.mod.nest?.site;
  const room = nest ? d.mod.nest.turnRadius(d.sp, nav.cell) : 0;
  if (nest && d.sp.id === 'triceratops' && index === 0) {
    x0 = nest.x + 0.84;
    z0 = nest.z + 0.25;
    h0 = -1.88;
  } else if (nest && d.sp.id === 'triceratops' && index === 2 && nest.x < -3.9) {
    // Some hillsides only have a level nest site in the west meadow.
    // Leave the guarding adult room and use the unoccupied bank.
    x0 = -1.56;
    z0 = 1.95;
    h0 = 1.29;
  }
  const T = ctx.terrain;
  let best = Infinity,
    place;
  for (const k of layer.open) {
    const { x, z } = layer.centre(k);
    const base = (x - x0) ** 2 + (z - z0) ** 2;
    if (base >= best || nav.water[k] > 0.22 || nav.slope[k] > 0.24 || !d.clearOfGlass(x, z)) continue;
    // Leave enough space to make the first turn beside the clutch.
    if (nest && (x - nest.x) ** 2 + (z - nest.z) ** 2 < room * room) continue;
    const ground = T.height(x, z);
    for (const offset of d.sp.tooBig ? [0, 0.22, -0.2, 0.42, -0.43, 0.67, -0.68, 1, -1, Math.PI] : [0, 0.48, -0.48, 1, -1, Math.PI]) {
      let cost = base + Math.abs(offset) * 0.14 + nav.slope[k] * 4;
      const heading = h0 + offset,
        fx = Math.sin(heading),
        fz = Math.cos(heading);
      // Favour a three-quarter view on the outer shelves, where the
      // sightline from the front pane is quite oblique.
      if (Math.abs(x) > 3.6) cost += Math.max(0, 0.75 - Math.abs(Math.sin(heading + Math.atan2(x, 20 - z)))) * 1.27;
      for (const u of [-0.36, -0.18, 0.16, 0.32, 0.46]) {
        const px = x + fx * u * d.length,
          pz = z + fz * u * d.length;
        if (!layer.walkable(px, pz)) cost += d.sp.tooBig && Math.abs(u) > 0.25 ? 0.26 : 0.68;
        const rise = Math.abs(T.height(px, pz) - ground);
        cost += Math.max(0, rise - d.height * 0.16) * 3.5;
        if (Math.abs(px - den.x) < den.hx * 1.05 && Math.abs(pz - den.z) < den.hz) cost += 5;
        if (nest && Math.hypot(px - nest.x, pz - nest.z) < 0.24) cost += 0.8;
      }
      // Check the actual feet, which can be well forward of the root.
      // A calm animal should start with all its toes away from a drop.
      if (cost >= best) continue;
      let fore = 0,
        back = 0;
      for (const { neutral: p, knee } of d.feet.legs) {
        const px = x + p.x * fz + p.z * fx,
          pz = z + p.z * fz - p.x * fx;
        const y = d.mod.footing.height(px, pz);
        if (knee < 0) fore += Math.sign(p.x) * y;
        else back += Math.sign(p.x) * y;
        const delta = Math.abs(y - ground);
        cost += Math.max(0, delta - 0.022) * 6.1;
        if (underFall(px, pz, 0.044)) cost += 2.45;
        else if (T.riverMask(px, pz) > 0.42) cost += 0.37;
      }
      if (d.sp.tooBig) {
        // Long, columnar legs tolerate much less uneven support than bent
        // knees. Prefer level footing for each pair and room to lift the head.
        cost += 19 * (Math.abs(fore) + Math.abs(back));
        const hx = x + fx * d.length * 0.45,
          hz = z + fz * d.length * 0.45;
        cost += 2.2 * (hx - 0.89) ** 2 + 0.22 * (hz + 0.47) ** 2;
        if (cost < best) for (const b of d.mod.trunks) if (b.top > 1.82 && Math.hypot(b.x - hx, b.z - hz) < 0.59) cost += 2;
      }
      for (const o of reserved) {
        const gap = Math.hypot(x - o.pos.x, z - o.pos.z) - 0.38 * (o.length + d.length);
        if (gap < 0) cost += 4 - 4 * gap;
        if (d.sp.id === 'triceratops' && o.sp.id === d.sp.id) {
          const dx = x + fx * d.front * 0.76 - o.pos.x;
          const dz = z + fz * d.front * 0.76 - o.pos.z;
          const sx = Math.sin(o.heading),
            sz = Math.cos(o.heading);
          const along = clamp(dx * sx + dz * sz, -o.length * 0.13, o.front * 0.83);
          if ((dx - sx * along) ** 2 + (dz - sz * along) ** 2 < 0.48 ** 2) cost += 3;
        }
      }
      if (cost < best) cost += stanceCost(d, x, z, fx, fz, best - cost);
      if (cost < best) {
        best = cost;
        place = { x, z, heading };
      }
    }
  }
  return place || { ...layer.nearestOpen(x0, z0), heading: h0 };
}

// Score a small fan of possible trajectories ahead of the shoulders. A mildly
// preferred passing side stops two head-on animals swapping sides each frame.
export function steer(d, want, dt, hunting) {
  const L = d.layer,
    r = d.bodyRadius(),
    life = d.mod,
    p = d.pos;
  const scale = clamp(d.k * d.grow, 0.19, 1);
  const waypoint = d.path?.[d.pathIdx];
  const range = waypoint ? Math.hypot(waypoint.x - p.x, waypoint.z - p.z) : Infinity;
  const lead = Math.max(0.045, Math.min(range, clamp(d.length * d.grow * 0.29 + d.speed * 0.62, 0.19 * scale, 0.82)));
  const forecast = clamp(lead / Math.max(0.22, d.speed), 0.3, 1.35);
  let best = Infinity,
    offset = 0,
    slow = 1;
  const onRoute = L.walkable(p.x, p.z);
  // An obstacle at the corner of the current cell can be invisible to both
  // long-range samples. Test the first few centimetres of each route too.
  const restricted = !d._trailWalk && (onRoute || d._heldCorner > 0);
  const open = restricted && waypoint && range < lead * 2.4 &&
    L.lineClear(p.x, p.z, waypoint.x, waypoint.z, Infinity) &&
    life.walkers.some((o) => o !== d && o.root.visible && o.state === 'walk' &&
      (o.pos.x - p.x) ** 2 + (o.pos.z - p.z) ** 2 < (lead + o.length) ** 2);
  for (const a of FAN) {
    const h = want + a,
      fx = Math.sin(h),
      fz = Math.cos(h);
    const x = p.x + lead * fx,
      z = p.z + lead * fz;
    let score = Math.abs(a) * 0.95 + Math.abs(a - (d._avoid || 0)) * 0.27,
      room = 1;
    const first = Math.min(0.143, lead);
    if (restricted && !L.lineClear(p.x, p.z, p.x + first * fx, p.z + first * fz, Infinity)) {
      const close = !L.lineClear(p.x, p.z, p.x + 0.046 * fx, p.z + 0.046 * fz, Infinity);
      score += close ? 12 : 5;
      room = 0.42;
    }
    if (!L.walkable(x, z)) {
      score += 1.6;
      room = 0.72;
    }
    if (!L.walkable(p.x + lead * fx * 0.5, p.z + lead * fz * 0.5)) {
      score += 2.8;
      room = 0.44;
    }
    // A sidestep that cuts off the next waypoint can put both
    // shoulders into a dead end. Keep a way back to the crossing.
    if (a && open && !L.lineClear(x, z, waypoint.x, waypoint.z, Infinity)) score += 2.2;
    if (!L.walkable(x + fz * r * 0.58, z - fx * r * 0.58)) score += 0.45;
    if (!L.walkable(x - fz * r * 0.58, z + fx * r * 0.58)) score += 0.45;
    // Check the trajectory of the muzzle too. The pelvis may be on flat
    // ground while a low-slung head would be inside the bank on this heading.
    if (!d.sp.tooBig) {
      const reach = d.length * d.grow * (d.sp.predator ? 0.45 : d.sp.id === 'triceratops' ? 0.59 : 0.49);
      const front = reach + Math.min(0.24 * scale, 0.05 * scale + d.speed * 0.36);
      const bank = life.ctx.terrain.height(p.x + front * fx, p.z + front * fz) - d.root.position.y;
      const grade = smoothstep(bank / d.height, d.sp.predator ? 0.47 : 0.14, d.sp.predator ? 0.92 : 0.57);
      // At a crossing the higher ground just beyond the muzzle is the
      // destination. Commit to the connected route while the shoulders rise.
      const up = range < reach * 0.83 || d.crossingBank;
      score += grade * (up ? 0.38 : 2.84);
      room = Math.min(room, 1 - grade * (up ? 0.23 : 0.51));
    }
    for (const o of life.walkers) {
      if (o === d || !o.root.visible || o.swimming || yieldingTo(o, d) || (hunting && o === d.prey) || (d.soc && o.soc === d.soc)) continue;
      let dx = o.pos.x - p.x,
        dz = o.pos.z - p.z;
      if (dx * dx + dz * dz > (lead + o.length * 0.42 + 1.2) ** 2) continue;
      const ahead = dx * fx + dz * fz;
      if (ahead < -0.03) continue;
      const ox = Math.sin(o.heading),
        oz = Math.cos(o.heading);
      const tx = dx + (o.speed || 0) * ox * forecast,
        tz = dz + (o.speed || 0) * oz * forecast;
      const body = clamp((lead * fx - tx) * ox + (lead * fz - tz) * oz, -o.length * 0.24, o.length * 0.28);
      const closest = Math.hypot(tx + body * ox - lead * fx, tz + body * oz - lead * fz);
      const gap = (r + o.bodyRadius() + 0.1) * (o === d.parent || d === o.parent || (d.parent && o.parent === d.parent) ? 0.8 : 1);
      const pressure = 1 - smoothstep(closest, gap * 0.65, gap + 0.19);
      score += pressure * (ahead < lead * 0.9 ? 3 : 2.1);
      if (pressure > 0.1 && a < 0) score += 0.09;
      room = Math.min(room, 1 - pressure * (d.state === 'flee' ? 0.3 : 0.82));
    }
    if (score < best) {
      best = score;
      offset = a;
      slow = room;
    }
    if (best < 0.15) break;
  }
  d._avoid = approach(d._avoid || 0, offset, d._heldCorner > 0 ? 11 : 4.6, dt);
  d._yield = approach(d._yield ?? 1, slow, slow < 0.8 ? 6 : 2.3, dt);
  d._anticipate = clamp(wrap(want + offset - d.heading), -0.72, 0.72);
  return { angle: want + d._avoid, room: d._yield };
}

// A curved stride can leave the shortened A* segment alongside a trunk.
// Rejoin it slightly ahead of the hip before trying to turn past the
// far corner. Never cut a blocked cell to get back to the route.
function rejoin(d, goal) {
  const start = d.path[d.pathIdx - 1];
  if (!start || d._trailWalk || d.sp.id !== 'triceratops') return;
  const p = d.pos, L = d.layer;
  if (L.lineClear(p.x, p.z, goal.x, goal.z, Infinity)) return;
  const dx = goal.x - start.x,
    dz = goal.z - start.z;
  const len = Math.hypot(dx, dz);
  if (len < 0.26) return;
  const near = ((p.x - start.x) * dx + (p.z - start.z) * dz) / len;
  for (let lead = 0.28; lead >= -0.025; lead -= 0.06) {
    const t = clamp((near + lead) / len, 0, 1);
    const x = start.x + dx * t,
      z = start.z + dz * t;
    if (!L.walkable(x, z) || (x - p.x) ** 2 + (z - p.z) ** 2 < 0.025 ** 2) continue;
    if (d._edgeCell == null && !L.lineClear(p.x, p.z, x, z, Infinity)) continue;
    return { x, z, h: Math.atan2(dx, dz) };
  }
}

// Blend into and out of the planted part of a stride. Keep taking short steps
// through a tight turn even when the hips have very little forward travel.
export function advance(d, dt, route, v, remaining, hunting) {
  const gait = d.gait || 'walk',
    fast = gait === 'run';
  const p = d.pos;
  // Displacement by a heavier neighbour can put the pelvis just off the
  // walkable strip. Aim back onto the route before resuming the long look-ahead.
  if (!d._trailWalk && !d.layer.walkable(p.x, p.z)) {
    const cell = d.layer.cellOf(p.x, p.z);
    if (d._edgeCell !== cell || !d._edgePoint) {
      d._edgeCell = cell;
      d._edgePoint = d.layer.nearestOpen(p.x + Math.sin(route) * 0.12, p.z + Math.cos(route) * 0.12);
    }
    if (d._edgePoint) {
      const dir = Math.atan2(d._edgePoint.x - p.x, d._edgePoint.z - p.z);
      route += wrap(dir - route) * 0.84;
    }
  } else d._edgeCell = null;
  const nav = d.mod.nav,
    cell = d.layer.cellOf(p.x, p.z);
  if (d.swimming || nav.water[cell] > 0.1 || nav.inFord[cell]) d.bankUntil = d.mod.clock + 1.1;
  d.crossingBank = d.bankUntil > d.mod.clock;
  const { angle, room } = d._edgeCell != null ? { angle: route, room: 0.82 } : steer(d, route, dt, hunting);
  // A last short step out of the shallows used to see obstacles beyond
  // the destination. Give the known route priority for the final approach.
  const resting = !!d.then && d.bedTrip === d.then;
  const waypoint = d.path?.[d.pathIdx];
  const range = waypoint ? Math.hypot(waypoint.x - p.x, waypoint.z - p.z) : Infinity;
  const recovery = waypoint && !hunting && (d._prog?.t > 0.42 || d._prog?.tries || d._edgeCell != null) && rejoin(d, waypoint);
  const branch=!d.path?.[d.pathIdx+1]&&d.then?.greens?.kind==='branch'&&range<.83;
  const committed =
    waypoint &&
    !d._trailWalk &&
    (branch || range < Math.min(0.37, d.length * 0.31) || d._prog?.t > 0.61 || d._prog?.tries > 0 || d._heldCorner > 0 || remaining < 0.34) &&
    d.layer.lineClear(p.x, p.z, waypoint.x, waypoint.z, Infinity);
  const aiming = !!recovery || resting || d._edgeCell != null || committed;
  if (aiming || (waypoint && d.layer.lineClear(p.x, p.z, waypoint.x, waypoint.z, Infinity))) d.supportUntil = d.mod.clock + 0.32;
  const next = d.path?.[d.pathIdx + 1];
  // Step across short inside corners before turning onto the next stretch.
  // The nearest viable footfall can be beside the hips, even behind them.
  const side = committed && next && range < Math.min(0.24, 0.15 * d.length) &&
    !d.layer.lineClear(p.x, p.z, next.x, next.z, Infinity);
  const aligned = recovery ? recovery.h : side
    ? Math.atan2(next.x - waypoint.x, next.z - waypoint.z)
    : committed
      ? Math.atan2(waypoint.x - p.x, waypoint.z - p.z)
      : aiming
        ? route + clamp(wrap(angle - route), -0.16, 0.16)
        : angle;
  // Face a nearby offering before a pane stops the nose short. Keep the
  // last step inside the planned corridor and leave room to turn the tail.
  const meal = !next && d.then?.meat;
  let direction = aligned;
  if (meal && range < .46) {
    const turn = wrap(Math.atan2(meal.p.x - p.x, meal.p.z - p.z) - aligned);
    if (Math.abs(turn) < 1.52) direction += turn * .88 * clamp((.46 - range) / .31, 0, 1);
  }
  // A long neck can clear the glass while facing the hanging branch
  // even when turning the head toward the final waypoint would wedge
  // the tail against a rock. Take a measured side step on the clear path.
  const broadside=branch && committed && Math.abs(wrap(direction-d.heading))<1.86;
  if(broadside) {
    const fruit=d.then.greens.p;
    const turn=wrap(Math.atan2(fruit.x-p.x,fruit.z-p.z)-direction);
    direction+=clamp(turn,-1.48,1.48)*clamp((.91-range)/.42,.15,1);
  }
  let face = broadside?direction:shoulders(d, direction, range);
  // If the last few steps are in an aisle between trunks, take them
  // sideways. Turning the frill directly toward the goal can wedge it
  // in the tree just beyond it while the hips remain outside the gap.
  const shuffle = d.sp.id === 'triceratops' && !next && !meal && !hunting && !d._trailWalk &&
    (committed || d._edgeCell != null) && range < Math.min(0.33, d.length * 0.21) && d.aisle?.until > d.mod.clock;
  if (shuffle) face = finishBearing(d, waypoint, range, face);
  let dh = giveWay(d, wrap(face - d.heading));
  // Even if a clear route exists, a running animal may need another half
  // stride to turn onto it. Brake before that stride puts its head in rock.
  let bankRoom = 1;
  if (!d.sp.tooBig) {
    const len = d.length * d.grow * (d.sp.predator ? 0.45 : d.sp.id === 'triceratops' ? 0.59 : 0.49);
    const margin = clamp(0.12 + d.speed * 0.43, 0.12, 0.46) * clamp(d.k * d.grow, 0.18, 1);
    const probe = (offset, r) => {
      const a = d.heading + offset;
      return d.mod.ctx.terrain.height(p.x + Math.sin(a) * r, p.z + Math.cos(a) * r) - d.root.position.y;
    };
    const barrier = Math.max(probe(0, len), probe(0, len + margin), probe(d.yawRate * 0.12, len + margin * 0.42));
    // Judge remaining clearance after the next foothold, not just from
    // the bottom of the channel. A sheer face still stops the animal.
    const climb = clamp(probe(0, len * 0.58), 0, d.height * d.grow * (d.crossingBank ? 0.56 : 0.33));
    const risk = smoothstep((barrier - climb) / (d.height * d.grow), d.sp.predator ? 0.45 : 0.29, d.sp.predator ? 0.84 : 0.69);
    if (aiming) bankRoom = 1 - risk * (committed && !d.crossingBank ? 0.48 : 0.26);
    else if (risk > 0) {
      bankRoom = 1 - risk * (d.crossingBank ? 0.44 : 0.71);
      const diff = probe(-0.59, len + margin * 0.4) - probe(0.59, len + margin * 0.4);
      const side = Math.abs(dh) > 0.46 ? Math.sign(dh) : Math.sign(diff + 0.06 * dh) || 1;
      dh += side * risk * Math.max(0, (d.crossingBank ? 0.12 : 0.89) - Math.abs(dh));
    }
  }
  const size = clamp(Math.sqrt(1.48 / d.length), 0.62, 1.48);
  const maxTurn = (fast ? 1.49 : 1.03) * size;
  const maxSpeed = v * (d.pace || 1);
  const drive = Math.max(0.05, maxSpeed * (fast ? 2.25 : 1.4) * size);
  const brake = drive * 1.32;
  const holding = waiting(d);
  let goal = clamp(dh * 2.45, -maxTurn, maxTurn);
  if (Math.abs(dh) > 2.91 && Math.abs(d.yawRate) > 0.15) goal = Math.sign(d.yawRate) * maxTurn;
  d.yawRate = approach(d.yawRate, holding ? 0 : goal, fast ? 6 : 4, dt);
  const yaw = clamp(d.yawRate * dt, -Math.abs(dh), Math.abs(dh));
  d.heading += yaw;
  const align = 1 - 0.98 * smoothstep(Math.abs(dh), 0.28, 1.72);
  const finish = remaining < Infinity ? Math.min(Math.sqrt(2 * brake * Math.max(0, remaining)), remaining * 2.65 + 0.008) : maxSpeed;
  const bank = Math.min(1, d.mod.ctx.terrain.slope(d.pos.x, d.pos.z) * 4);
  const target = holding
    ? 0
    : Math.min(
        committed ? Math.max(0.038, range * 1.72) : Infinity,
        finish,
        maxSpeed *
          brakeForHerd(d) *
          align *
          (aiming ? Math.max(0.82, room) : room) *
          bankRoom *
          (1 - bank * 0.18) *
          (d.inWater > 0.3 ? 0.81 : 1),
      );
  const accel = clamp((target - d.speed) * 4.4, -brake, drive);
  d._drive = approach(d._drive || 0, accel, fast ? 8.2 : 6.4, dt);
  let speed = clamp(d.speed + d._drive * dt, 0, Math.max(d.speed, maxSpeed));
  if (bankRoom < 0.25) speed = Math.max(0, Math.min(speed, d.speed - brake * dt * 1.21));
  if (Math.abs(target - d.speed) < 0.006 && Math.abs(d._drive) < 0.015) speed = target;
  if (recovery && !holding && dt > 0) {
    speed = Math.min(Math.hypot(recovery.x - p.x, recovery.z - p.z) / dt, 0.179, Math.max(0.135, speed));
  } else if ((broadside || side || shuffle) && !holding && dt > 0) {
    speed = broadside?Math.min(range/dt,.211,Math.max(.092,speed)):Math.min(range / dt, shuffle ? 0.201 : 0.135, Math.max(shuffle ? 0.155 : 0.071, speed));
  }
  const stride = d.heading - yaw * 0.5;
  const stepPoint = recovery || ((broadside || side || shuffle) && waypoint);
  const h = stepPoint
      ? Math.atan2(stepPoint.x - p.x, stepPoint.z - p.z)
      : d.aisle?.until > d.mod.clock
        ? stride + clamp(wrap(aligned - stride), -0.6, 0.6)
        : stride,
    fx = Math.sin(h),
    fz = Math.cos(h);
  const canStep = (len) => d.layer.lineClear(p.x, p.z, p.x + fx * len, p.z + fz * len, Infinity);
  if (!canStep(Math.max(0.004, speed * dt)) && d.layer.walkable(d.pos.x, d.pos.z) && !d._trailWalk) {
    // Pivot at a blocked corner. Replanning will take over if the turn cannot clear it.
    speed = Math.max(0, d.speed - brake * dt);
    d._drive = Math.min(0, d._drive);
    d._heldCorner = (d._heldCorner || 0) + dt;
    // A pivot exactly on a grid seam may have no forward way out until the
    // supporting foot moves back on to the current open cell.
    if (d._heldCorner > 0.2) {
      const pt = d.layer.centre(d.layer.cellOf(p.x, p.z));
      const ux = pt.x - p.x,
        uz = pt.z - p.z;
      const step = Math.min(1, (dt * 0.09) / Math.max(0.001, Math.hypot(ux, uz)));
      p.x += ux * step;
      p.z += uz * step;
    }
  } else {
    d._heldCorner = 0;
    d.pos.x += fx * speed * dt;
    d.pos.z += fz * speed * dt;
  }
  d.speed = speed;
  d.play(gait, fast ? 0.32 : 0.42);
  if (d.current) {
    const pivot = Math.abs(d.yawRate) * Math.min(0.29, d.length * 0.115);
    const pace = Math.hypot(d._heldCorner ? 0 : d.speed, pivot) / Math.max(0.01, v);
    d.current.timeScale = clamp(pace, 0.06, 1.42) * (d.swimming ? 1.7 : 1);
  }
}

// Navigation, the feet and the camera need to agree on the exposed parts of
// rocks. The baked terrain alone describes the soil underneath these meshes.
export function groundContacts(mod) {
  const T = mod.ctx.terrain,
    cells = new Map(),
    blocks = [];
  const key = (x, z) => Math.floor(x * 4) + 256 * Math.floor(z * 4);
  for (const rock of [...(mod.ctx.modules.terrain?.rocks || []), ...(mod.rocks?.stones || []), ...(mod.paths?.stones || [])]) {
    const { x, z, r, top } = rock;
    const base = T.height(x, z);
    if (!(top > base + 0.016) || r < 0.043) continue;
    const flat = rock.kind === 'stepping';
    if (!flat && top - base > 0.145 && r > 0.13 && T.slope(x, z) < 0.52 && !rock.arch) {
      blocks.push({ x, z, r: r * 0.81, y0: base, crownY: top, kind: 'boulder' });
    }
    const stone = { x, z, top, r, flat };
    for (let i = Math.floor(4 * (x - r)); i <= Math.floor(4 * (x + r)); i++)
      for (let j = Math.floor(4 * (z - r)); j <= Math.floor(4 * (z + r)); j++) {
        const k = i + j * 256;
        if (!cells.has(k)) cells.set(k, []);
        cells.get(k).push(stone);
      }
  }
  // The same tilted trunk the visitor sees is also a rounded support.
  // Keep the main route clear of it, but let a foot step on the end
  // and let a jaw rise over it instead of pushing the whole animal away.
  for (const log of mod.ground?.logs || []) {
    const x = log.x,
      z = log.z,
      r = log.len * 0.5 + log.width;
    for (let i = Math.floor(4 * (x - r)); i <= Math.floor(4 * (x + r)); i++)
      for (let j = Math.floor(4 * (z - r)); j <= Math.floor(4 * (z + r)); j++) {
        const k = i + j * 256;
        if (!cells.has(k)) cells.set(k, []);
        cells.get(k).push(log);
      }
  }
  for (const p of mod.ground?.obstacles || []) {
    if (p.r < 0.08) continue;
    const g = T.height(p.x, p.z);
    blocks.push({ ...p, kind: p.timber ? 'log' : 'stump', y0: g, crownY: g + p.r * 1.52 });
  }
  return {
    blocks,
    height(x, z) {
      let h = mod.nest?.floor(x,z) ?? groundY(mod.ctx,x,z);
      const nearby = cells.get(key(x, z));
      if (nearby)
        for (const rock of nearby) {
          if (rock.len) {
            const dx = x - rock.x,
              dz = z - rock.z;
            const t = (dx * rock.dx + dz * rock.dz) / rock.len + 0.5;
            const u = (dx * rock.dz - dz * rock.dx) / rock.width;
            if (t < -0.025 || t > 1.025 || Math.abs(u) >= 1) continue;
            const top = rock.left + (rock.right - rock.left) * t + 0.045 + rock.height * Math.sqrt(1 - u * u);
            h = Math.max(h, top);
            continue;
          }
          const k = ((x - rock.x) ** 2 + (z - rock.z) ** 2) / (rock.r * rock.r);
          if (k >= 1 || rock.top <= h) continue;
          h += (rock.top - h) * (1 - smoothstep(k, rock.flat ? 0.61 : 0.08, 1));
        }
      return h;
    },
  };
}

// A look, touch or food offer can request a new direction in a single frame.
// Carry a pending turn through the following frames without snapping the skeleton.
export function settleTurn(d, dt) {
  if (!(dt > 0) || !Number.isFinite(d.prevHeading)) return;
  const delta = wrap(d.heading - d.prevHeading);
  const walking = ['walk', 'flee', 'hunt', 'circle', 'turn'].includes(d.state);
  const limit = dt * (d.sp.tooBig ? 0.84 : d.parent ? 3.1 : d.sp.predator ? 1.92 : 2.24);
  if (Math.abs(delta) > limit + 0.0001) d._face = d.heading;
  else if (walking || d.soc || d.state === 'sleep') d._face = null;
  if (d._face != null) {
    const change = wrap(d._face - d.prevHeading);
    d.heading = d.prevHeading + clamp(change, -limit, limit);
    if (Math.abs(change) <= limit) d._face = null;
  }
}
