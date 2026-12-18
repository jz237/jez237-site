// Pick a real, traversable patch at an animal's next decision. An animal
// remembers its own range, and can also see a neighbour heading for the
// same patch. No forces on the body and no boundary between territories.
const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const bound = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const toward = (d) => (d.state === 'walk' ? d.path?.at(-1) : null);
const active = (d) => !d.parent && !d.leaving && d.root.visible;

function overlap(x, z, p, r) {
  const dx = Math.abs(x - p.x),
    dz = Math.abs(z - p.z);
  if (dx > 3.3 * r || dz > 5.1 * r) return 0;
  // Valleys have much less north-south space. A neighbour directly
  // across the narrow path is already using some of the same forage.
  const along = Math.max(0, 1 - dx / (2.57 * r)) * Math.max(0, 1 - dz / (5 * r));
  const close = Math.max(0, 1 - Math.hypot(dx, dz) / (2.06 * r));
  return along * along * 2.1 + close * close * 4.5;
}

export function pressure(d, x, z) {
  let cost = 0;
  for (const o of d.mod.walkers) {
    if (o === d || !active(o)) continue;
    const end = toward(o);
    const size = o.sp.tooBig || d.sp.tooBig ? 1.21 : o.sp === d.sp ? 0.93 : 1;
    const now = overlap(x, z, o.pos, size),
      next = end ? overlap(x, z, end, size) : 0;
    cost += Math.max(now * (end ? 0.66 : 1), next);
  }
  return cost;
}

export function wantsRoom(d, t) {
  const b = d.mind;
  if (!b || d.parent || b.alert > 0.28 || b.energy < 0.31 || t < (b.spaceAt || 0)) return false;
  const away = gap(d.pos, b.home);
  const busy = pressure(d, d.pos.x, d.pos.z);
  const outer = Math.abs(b.home.x) > 3.72;
  return busy > 1.83 || (away > 3.18 && busy > 0.45) || (outer && away > 3.5);
}

// Score a stratified sample of the connected terrain, including the
// quieter end clearings. Never bypass the shared routes or leg clearance.
export function rangeWalk(d, rand, room = false) {
  const m = d.mod,
    b = d.mind,
    home = b?.home || d.pos;
  const L = d.layer,
    grid = L.g,
    open = L.open;
  if (!open.length) return false;
  const rex = m.predator;
  const wary = rex !== d && rex && rex.state !== 'sleep' && !d.sp.tooBig;
  const slice = open.length / 96;
  const aim = 1.67 + rand() * 2.6;
  const wander = b?.curious ?? 0.5;
  const emptyLanes = [true, true];
  for (const o of m.walkers) {
    if (o === d || !active(o)) continue;
    const p = toward(o) || o.pos;
    if (Math.abs(p.x) > 4.96) emptyLanes[+(p.x > 0)] = false;
  }
  let best = Infinity,
    choice;
  for (let i = 0; i < 96; i++) {
    const k = open[Math.floor((i + rand()) * slice)];
    if (grid.water[k] > 0.13 || grid.slope[k] > 0.241) continue;
    const p = L.centre(k),
      { x, z } = p;
    if (!d.clearOfGlass(x, z)) continue;
    const dist = gap(d.pos, p);
    if (dist < 1.04 || dist > Math.max(6.6, Math.min(10, gap(d.pos, home) + 1.5))) continue;
    const fromHome = gap(home, p);
    // Exploration can take an individual out of its usual part of the
    // valley. An empty meadow is a reason to take the longer path.
    let score = Math.abs(dist - aim) * 0.145 + Math.max(0, dist - 4) * 0.15;
    score += Math.max(0, fromHome - 1.75) * (room ? 0.59 : 0.38 - 0.21 * wander);
    score += grid.slope[k] * 1.9 + grid.water[k] * 2.2;
    const turn = Math.atan2(x - d.pos.x, z - d.pos.z) - d.heading;
    score += 0.19 * (1 - Math.cos(turn));
    if (emptyLanes[+(x > 0)]) score -= bound((Math.abs(x) - 3.73) * 0.83, 0, 1.78);
    if (wary) score += Math.max(0, 3.46 - gap(rex.pos, p)) * 3.3;
    if (score >= best) continue;
    score += pressure(d, x, z);
    if (score >= best) continue;
    if (b?.lastPatch) score += Math.max(0, 1.19 - gap(p, b.lastPatch)) * 0.94;
    if (!L.lineClear(d.pos.x, d.pos.z, x, z, Infinity)) score += 0.34;
    if (score < best) {
      best = score;
      choice = p;
    }
  }
  if (!choice) return false;
  if (!d.goTo(choice.x, choice.z, null, !room && !d.sp.noRun && rand() < 0.048 ? 'run' : 'walk')) return false;
  if (b) {
    b.lastPatch = { x: d.pos.x, z: d.pos.z };
    b.spaceAt = m.ecology.t + 17 + rand() * 14;
  }
  return true;
}
