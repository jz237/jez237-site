// A sleeping animal is much lower and often longer than its standing pose.
// Test the real folded silhouette against the current waterline, including
// the calf that has stopped in midstream when its parent goes to sleep.
import { Vector3 } from 'three';
import { worldPoint } from './landmarks.js';
import { underFall } from './channels.js';

const sample = new Vector3();
const beds = new WeakMap();
const turn = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

// Record in model units. Siblings share the clip, while each juvenile has
// its own scale and may have grown since it last rested.
export function measureRest(d) {
  if (!d.actions.rest || beds.has(d.info)) return;
  const marks = [];
  d.sampleClip('rest', [0.45], () => {
    for (const b of [...d.pushBones, d.headBone]) {
      if (b) marks.push(b.getWorldPosition(new Vector3()).divideScalar(d.model.scale.x));
    }
    const i = d.skinMesh?.geometry.userData.jtSkin?.snoutIdx ?? -1;
    if (i >= 0) marks.push(worldPoint(d.skinMesh, i, new Vector3()).divideScalar(d.model.scale.x));
  });
  beds.set(d.info, marks);
}

function water(m, x, z) {
  const w = m.ctx.modules.water;
  if (w?.lakeDepth(x, z) > 0.004) return w.level;
  return m.waterSurface(x, z);
}

function wetGround(m, x, z) {
  const surface = water(m, x, z);
  return surface != null && surface > m.footing.height(x, z) - 0.003;
}

// Return an increasing cost for uneven support. A narrow stream between the
// feet can still be underneath a chest or nose, so sample the body as well.
function suitability(d, x, z, a) {
  const m = d.mod,
    T = m.ctx.terrain,
    scale = d.model.scale.x;
  if (wetGround(m, x, z) || underFall(x, z, 0.014)) return Infinity;
  const ground = m.footing.height(x, z);
  const dx = Math.sin(a),
    dz = Math.cos(a),
    width = d.bodyRadius() * 0.72;
  for (const side of [-width, width]) {
    if (wetGround(m, x + dz * side, z - dx * side)) return Infinity;
  }
  const tolerance = Math.max(0.021, Math.min(0.09, d.height * d.grow * 0.12));
  let cost = 0;
  const marks = beds.get(d.info) || [];
  for (let j = 0; j < marks.length; j++) {
    const p = marks[j],
      px = x + (p.x * dz + p.z * dx) * scale,
      pz = z + (p.z * dz - p.x * dx) * scale;
    const floor = m.footing.height(px, pz),
      sy = water(m, px, pz);
    if (sy != null && (j < 2 || ground + p.y * scale < sy + tolerance)) return Infinity;
    if (j >= 2 && ground + p.y * scale > floor + 0.32) continue;
    const rise = floor - ground;
    const depth = rise - p.y * scale;
    if (depth > tolerance || (j < 2 && Math.abs(rise) > 2.2 * tolerance)) return Infinity;
    cost += Math.max(0, Math.abs(rise) - tolerance * 0.54) * 3;
  }
  return cost + 0.18 * T.slope(x, z);
}

function bedHeading(d, x, z, preferred) {
  let heading = preferred,
    best = Infinity;
  // The flat floor can continue under the walls. Keep the resting jaw
  // inside the arch instead of turning into the slightly flatter rock.
  const den = d.sp.den && Math.abs(x - d.mod.den.x) < d.mod.den.hx * 0.7 && Math.abs(z - d.mod.den.z) < d.mod.den.hz * 0.8;
  if (den) preferred = Math.atan2(d.mod.den.x - x, 1.46);
  for (const offset of den ? [0, 0.19, -0.19] : [0, 0.63, -0.63, 1.29, -1.29, 2.13, -2.13, Math.PI]) {
    const a = preferred + offset;
    const score = suitability(d, x, z, a) + Math.abs(offset) * 0.16;
    if (score < best) {
      best = score;
      heading = a;
    }
    if (best < 0.13) break;
  }
  return Number.isFinite(best) ? { heading, cost: best } : null;
}

function findBed(d, near) {
  const m = d.mod,
    g = m.nav,
    spots = [];
  const lead = near?.pos || d.pos;
  const safe = Math.min(d.length * d.grow * 0.23, 0.55);
  const familyWeight = near ? (d.swimming || d.inWater > 0.1 ? 0.18 : 0.69) : 0;
  // Filter the existing connected route grid before detailed sampling.
  // Include dry sites across the bank if a flood has cut off this cell.
  for (const k of d.layer.open) {
    if (g.water[k] > 0.18 || g.slope[k] > 0.3) continue;
    const x = g.minX + ((k % g.nx) + 0.5) * g.cell,
      z = g.minZ + (Math.floor(k / g.nx) + 0.5) * g.cell;
    const distance = (x - d.pos.x) ** 2 + (z - d.pos.z) ** 2;
    const closeness = (x - lead.x) ** 2 + (z - lead.z) ** 2;
    if (distance < Math.max(0.022, safe * safe) || (!d.parent && !d.clearOfGlass(x, z))) continue;
    if (closeness > 10 && distance > 10) continue;
    if (near && closeness < (near.bodyRadius() + d.bodyRadius() + 0.12) ** 2) continue;
    const score = (1 - familyWeight) * distance + familyWeight * closeness + 0.9 * g.slope[k];
    spots.push({ x, z, score });
  }
  spots.sort((a, b) => a.score - b.score);
  let best = Infinity,
    spot;
  let checked = 0;
  for (const s of spots) {
    if (s.score >= best || checked++ > 105) break;
    if (
      m.walkers.some(
        (o) => o !== d && o.root.visible && Math.hypot(s.x - o.pos.x, s.z - o.pos.z) < d.bodyRadius() + o.bodyRadius() + 0.083,
      )
    )
      continue;
    const aim = Math.atan2(s.x - d.pos.x, s.z - d.pos.z);
    const bed = bedHeading(d, s.x, s.z, aim);
    if (!bed) continue;
    const score = s.score + bed.cost;
    if (score < best) {
      best = score;
      spot = s;
    }
  }
  return spot;
}

// Recheck on arrival. Paths can stop short of their destinations, and
// a bank can flood between choosing it and actually getting there.
export function settle(d, fade = 1.3, duration = 0) {
  const m = d.mod,
    now = m.clock;
  if (!d.actions.rest || d.bedRetry > now) return false;
  const parent = d.parent?.state === 'sleep' ? d.parent : null;
  const distant = parent && Math.hypot(parent.pos.x - d.pos.x, parent.pos.z - d.pos.z) > parent.length * 0.74 + 0.54;
  const here = bedHeading(d, d.pos.x, d.pos.z, d.heading);
  const lie = () => {
    if (!Number.isFinite(suitability(d, d.pos.x, d.pos.z, d.heading))) {
      d.bedRetry = m.clock + 0.55;
      d.rest(0.46);
      return;
    }
    d._napT = duration;
    d.speed = 0;
    d.state = 'sleep';
    d.bedCheck = m.clock + 0.25;
    d.play('rest', fade);
  };
  if (!here || (distant && !(d.triedParent > now))) {
    const spot = findBed(d, parent);
    if (distant) d.triedParent = now + 22;
    if (
      spot &&
      d.goTo(
        spot.x,
        spot.z,
        () => {
          const night = d.mod.env().night > 0.6;
          if (duration > 0 || night || d.parent?.state === 'sleep' || d.sp.den) settle(d, fade, duration);
        },
        d.parent && Math.hypot(d.pos.x - spot.x, d.pos.z - spot.z) > 0.44 ? 'run' : 'walk',
      )
    ) {
      d.bedTrip = d.then;
      d.replanT = 18;
      m.ecology?.intent(d, parent ? 'Joining ' + parent.displayName : 'Finding dry ground', 18);
      return true;
    }
    if (!here) {
      d.rest(0.6);
      d.bedRetry = now + 1.4;
      return false;
    }
  }
  if (Math.abs(turn(here.heading, d.heading)) > 0.26) {
    d.turnThen = lie;
    d.turnTo = here.heading;
    d.speed = 0;
    d.state = 'turn';
    m.ecology?.intent(d, 'Settling down', 4);
  } else lie();
  return true;
}

export function flooded(d) {
  const m = d.mod;
  if (m.clock < d.bedCheck) return false;
  d.bedCheck = m.clock + 0.25;
  if (wetGround(m, d.pos.x, d.pos.z)) return true;
  for (const b of d.pushBones) {
    b.getWorldPosition(sample);
    if (wetGround(m, sample.x, sample.z)) return true;
  }
  const idx = d.skinMesh?.geometry.userData.jtSkin?.snoutIdx ?? -1;
  if (idx >= 0) {
    worldPoint(d.skinMesh, idx, sample);
    const sy = water(m, sample.x, sample.z);
    if (sy != null && sy + 0.006 > sample.y) return true;
  }
  return false;
}
