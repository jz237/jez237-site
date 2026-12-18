// Ground locomotion. Positions are terrarium units, angular rates are radians per second.
import { MathUtils } from 'three';
import { underFall } from './channels.js';

const { clamp, smoothstep } = MathUtils;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const approach = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const FAN = [0, 0.32, -0.32, 0.68, -0.68, 1.12, -1.12, 1.54, -1.54, 1.94, -1.94];
const ranges = {
  trex: [[4.5, 0.78, -1.18]],
  triceratops: [
    [-5, 1, 0.3],
    [-1.35, 1.72, 1.29],
    [-3.75, -0.65, 1.02],
  ],
  stegosaurus: [
    [1.25, -0.58, -1.3],
    [2.72, -0.64, -1.55],
  ],
  brachiosaurus: [[-0.77, -0.57, 1.43]],
};

// The first tableau has a foreground grazer, a stream crossing and a clear line to
// the cave. Score feet, head and tail together before placing a long animal.
export function startingPlace(d, index) {
  const { nav, ctx, den } = d.mod,
    layer = d.layer;
  let [x0, z0, h0] = ranges[d.sp.id][index] || ranges[d.sp.id][0];
  const nest = d.mod.nest?.site;
  if (nest && d.sp.id === 'triceratops' && index === 0) {
    x0 = nest.x + 0.64;
    z0 = nest.z + 0.25;
    h0 = -1.88;
  }
  const T = ctx.terrain;
  let best = Infinity,
    place;
  for (const k of layer.open) {
    const { x, z } = layer.centre(k);
    const base = (x - x0) ** 2 + (z - z0) ** 2;
    if (base >= best || nav.water[k] > 0.22 || nav.slope[k] > 0.24 || !d.clearOfGlass(x, z)) continue;
    const ground = T.height(x, z);
    for (const offset of d.sp.tooBig ? [0, 0.22, -0.2, 0.42, -0.43, 0.67, -0.68, 1, -1, Math.PI] : [0, 0.48, -0.48, 1, -1, Math.PI]) {
      let cost = base + Math.abs(offset) * 0.14 + nav.slope[k] * 4;
      const heading = h0 + offset,
        fx = Math.sin(heading),
        fz = Math.cos(heading);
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
      for (const o of d.mod.walkers || []) {
        const gap = Math.hypot(x - o.pos.x, z - o.pos.z) - 0.38 * (o.length + d.length);
        if (gap < 0) cost += 4 - 4 * gap;
      }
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
  const lead = clamp(d.length * d.grow * 0.29 + d.speed * 0.62, 0.19 * scale, 0.82);
  const forecast = clamp(lead / Math.max(0.22, d.speed), 0.3, 1.35);
  let best = Infinity,
    offset = 0,
    slow = 1;
  const onRoute = L.walkable(p.x, p.z);
  // An obstacle at the corner of the current cell can be invisible to both
  // long-range samples. Test the first few centimetres of each route too.
  const restricted = !d._trailWalk && (onRoute || d._heldCorner > 0);
  for (const a of FAN) {
    const h = want + a,
      fx = Math.sin(h),
      fz = Math.cos(h);
    const x = p.x + lead * fx,
      z = p.z + lead * fz;
    let score = Math.abs(a) * 0.95 + Math.abs(a - (d._avoid || 0)) * 0.27,
      room = 1;
    if (restricted)
      for (const step of [0.024, 0.074, 0.143]) {
        if (!L.walkable(p.x + step * fx, p.z + step * fz)) {
          score += step < 0.05 ? 11 : step < 0.1 ? 7 : 4;
          room = 0.42;
          break;
        }
      }
    if (!L.walkable(x, z)) {
      score += 1.6;
      room = 0.72;
    }
    if (!L.walkable(p.x + lead * fx * 0.5, p.z + lead * fz * 0.5)) {
      score += 2.8;
      room = 0.44;
    }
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
      score += grade * (d.crossingBank ? 0.48 : 4.8);
      room = Math.min(room, 1 - grade * (d.crossingBank ? 0.41 : 0.8));
    }
    for (const o of life.walkers) {
      if (o === d || !o.root.visible || o.swimming || (hunting && o === d.prey) || (d.soc && o.soc === d.soc)) continue;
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
  const aiming = (resting || d._edgeCell != null) && !(d._heldCorner > 0.18);
  const aligned = aiming ? route + clamp(wrap(angle - route), -0.16, 0.16) : angle;
  let dh = wrap(aligned - d.heading);
  // Even if a clear route exists, a running animal may need another half
  // stride to turn onto it. Brake before that stride puts its head in rock.
  let bankRoom = 1;
  if (!d.sp.tooBig && d.speed > 0.015) {
    const len = d.length * d.grow * (d.sp.predator ? 0.45 : d.sp.id === 'triceratops' ? 0.59 : 0.49);
    const margin = clamp(0.12 + d.speed * 0.43, 0.12, 0.46) * clamp(d.k * d.grow, 0.18, 1);
    const probe = (offset, r) => {
      const a = d.heading + offset;
      return d.mod.ctx.terrain.height(p.x + Math.sin(a) * r, p.z + Math.cos(a) * r) - d.root.position.y;
    };
    const barrier = Math.max(probe(0, len), probe(0, len + margin), probe(d.yawRate * 0.12, len + margin * 0.42));
    // Judge remaining clearance after the next foothold, not just from
    // the bottom of the channel. A sheer face still stops the animal.
    const climb = d.crossingBank ? clamp(probe(0, len * 0.58), 0, d.height * d.grow * 0.42) : 0;
    const risk = smoothstep((barrier - climb) / (d.height * d.grow), d.sp.predator ? 0.35 : 0.13, d.sp.predator ? 0.72 : 0.43);
    if (aiming) bankRoom = 1 - risk * 0.18;
    else if (risk > 0) {
      bankRoom = 1 - risk * (d.crossingBank ? 0.66 : 1);
      const diff = probe(-0.59, len + margin * 0.4) - probe(0.59, len + margin * 0.4);
      const side = Math.abs(dh) > 0.46 ? Math.sign(dh) : Math.sign(diff + 0.06 * dh) || 1;
      dh += side * risk * Math.max(0, (d.crossingBank ? 0.15 : 1.14) - Math.abs(dh));
    }
  }
  const size = clamp(Math.sqrt(1.48 / d.length), 0.62, 1.48);
  const maxTurn = (fast ? 1.49 : 1.03) * size;
  const maxSpeed = v * (d.pace || 1);
  const drive = Math.max(0.05, maxSpeed * (fast ? 2.25 : 1.4) * size);
  const brake = drive * 1.32;
  let goal = clamp(dh * 2.45, -maxTurn, maxTurn);
  if (Math.abs(dh) > 2.91 && Math.abs(d.yawRate) > 0.15) goal = Math.sign(d.yawRate) * maxTurn;
  d.yawRate = approach(d.yawRate, goal, fast ? 6 : 4, dt);
  const yaw = clamp(d.yawRate * dt, -Math.abs(dh), Math.abs(dh));
  d.heading += yaw;
  const align = 1 - 0.98 * smoothstep(Math.abs(dh), 0.28, 1.72);
  const finish = remaining < Infinity ? Math.min(Math.sqrt(2 * brake * Math.max(0, remaining)), remaining * 2.65 + 0.008) : maxSpeed;
  const bank = Math.min(1, d.mod.ctx.terrain.slope(d.pos.x, d.pos.z) * 4);
  const target = Math.min(
    finish,
    maxSpeed * align * (aiming ? Math.max(0.82, room) : room) * bankRoom * (1 - bank * 0.18) * (d.inWater > 0.3 ? 0.81 : 1),
  );
  const accel = clamp((target - d.speed) * 4.4, -brake, drive);
  d._drive = approach(d._drive || 0, accel, fast ? 8.2 : 6.4, dt);
  let speed = clamp(d.speed + d._drive * dt, 0, Math.max(d.speed, maxSpeed));
  if (bankRoom < 0.25) speed = Math.max(0, Math.min(speed, d.speed - brake * dt * 1.21));
  if (Math.abs(target - d.speed) < 0.006 && Math.abs(d._drive) < 0.015) speed = target;
  const h = d.heading - yaw * 0.5,
    fx = Math.sin(h),
    fz = Math.cos(h);
  const canStep = (len) => d.layer.walkable(d.pos.x + fx * len, d.pos.z + fz * len);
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
  for (const p of mod.ground?.obstacles || []) {
    if (p.r < 0.08) continue;
    const g = T.height(p.x, p.z);
    blocks.push({ ...p, kind: 'log', y0: g, crownY: g + p.r * 1.52 });
  }
  return {
    blocks,
    height(x, z) {
      let h = T.height(x, z);
      const nearby = cells.get(key(x, z));
      if (nearby)
        for (const rock of nearby) {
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
