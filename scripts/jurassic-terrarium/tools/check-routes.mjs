// Run in the generated page. Give each animal the crossing alone, so a
// grazing neighbour or a chase cannot mask a blocked turn.
export function checkRoutes() {
  const m = window.__dinos,
    L = m.layers.triceratops;
  const k = L.open.find((i) => (i % L.g.nx) + 1 < L.g.nx && [1, L.g.nx, L.g.nx + 1].every((j) => L.cost[i + j] < 4));
  const a = L.centre(k),
    b = L.centre(k + 1 + L.g.nx);
  const before = L.cost[k + 1];
  const clear = L.lineClear(a.x, a.z, b.x, b.z, Infinity);
  L.cost[k + 1] = Infinity;
  // The ray grazes the blocked diagonal; sampling every half-cell misses the short case.
  const blocked =
    !L.lineClear(a.x, a.z, b.x, b.z, Infinity) &&
    !L.lineClear(b.x, b.z, a.x, a.z, Infinity) &&
    !L.lineClear(a.x, a.z, b.x, b.z - 0.003, Infinity) &&
    L.lineClear(a.x, a.z, b.x, b.z + 0.003, Infinity);
  L.cost[k + 1] = before;
  const result = [];
  const T = m.ctx.terrain;
  for (const [name, x, z, h, gx, gz, gait] of [
    ['Cedar', -1.239, 1.047, -0.695, -5.9, 0.5, 'walk'],
    // Repeat the narrow approach. Starting at another point in the
    // step cycle can put a different shoulder against the last trunk.
    ...Array.from({ length: 9 }, () => ['Flint', -5.137, 0.545, -0.659, -4.3, 2.4, 'run']),
    ['Ash', 0.338, 2.82, -6.63, 0.7, 3.4, 'run'],
  ]) {
    const d = m.walkers.find((w) => w.displayName === name);
    for (const o of m.dinos) o.root.visible = o === d;
    d.pos.x = x;
    d.pos.z = z;
    d.heading = d.prevHeading = h;
    d.rest(0);
    d.place(0);
    d._floor = d.root.position.y;
    d._face = d._wall = d._prog = d._edgeCell = null;
    d.speed = d.yawRate = d._avoid = d._heldCorner = d._drive = 0;
    d._yield = 1;
    let arrived = false,
      elapsed = 0,
      stalled = 0,
      worst = 0;
    const ok = d.goTo(gx, gz, () => (arrived = true), gait);
    const goal = ok ? d.path.at(-1) : null;
    while (d.state === 'walk' && elapsed < 60) {
      const x = d.pos.x,
        z = d.pos.z,
        h = d.heading;
      m.clock += 1 / 30;
      elapsed += 1 / 30;
      d.inWater = Math.max(T.lakeMask(x, z), T.riverMask(x, z));
      d.walkStep(1 / 30, false);
      d.finish(1 / 30);
      const moved = Math.hypot(d.pos.x - x, d.pos.z - z) * 30;
      stalled = moved < 0.038 && Math.abs(d.heading - h) * 30 < 0.4 ? stalled + 1 / 30 : 0;
      worst = Math.max(worst, stalled);
    }
    const left = ok ? Math.hypot(d.pos.x - goal.x, d.pos.z - goal.z) : Infinity;
    result.push({ name, arrived, worst, left });
  }
  return { clear, blocked, result };
}

// Send two routes across each other. Both animals must actually finish
// their walks, with little help from the last-resort separation impulse.
export function checkPassing() {
  const m = window.__dinos,
    dt = 1 / 30;
  const result = [];
  for (const [one, two, x, z, yaw] of [
    ['Cedar', 'Flint', -1.15, 2.44, (5 * Math.PI) / 8],
    ['Ember', 'Ash', -0.53, 1.7, Math.PI / 8],
  ]) {
    const pair = [one, two].map((name) => m.walkers.find((d) => d.displayName === name));
    for (const o of m.dinos) o.root.visible = pair.includes(o);
    const costs = pair[0].layer.cost.slice();
    const goals = pair.map((d, i) => {
      d.heading = d.prevHeading = yaw + (i * Math.PI) / 2;
      const sx = Math.sin(d.heading) * 1.32,
        sz = Math.cos(d.heading) * 1.32;
      d.pos.x = x - sx;
      d.pos.z = z - sz;
      d.rest(100);
      d.place(0);
      d._floor = d.root.position.y;
      d._face = d._wall = d._prog = d._edgeCell = null;
      d.speed = d.yawRate = d._avoid = d._heldCorner = d._drive = 0;
      d._yield = 1;
      d.finish(0);
      return [x + sx, z + sz];
    });
    for (let j = 0; j < 3; j++) for (const d of pair) d.finish(dt);
    let arrived = 0,
      shift = 0,
      closest = Infinity,
      time = 0;
    pair.forEach((d, i) => d.goTo(...goals[i], () => arrived++));
    while (pair.some((d) => d.state === 'walk') && time < 55) {
      m.clock += dt;
      time += dt;
      const previous = pair.map((d) => [d.pos.x, d.pos.z]);
      m.separate(dt);
      pair.forEach((d, i) => {
        shift += Math.hypot(d.pos.x - previous[i][0], d.pos.z - previous[i][1]);
        if (d.state === 'walk') d.walkStep(dt);
        d.finish(dt);
      });
      const [a, b] = pair.map((d) => d.headBone.getWorldPosition(new m.ctx.THREE.Vector3()));
      closest = Math.min(closest, a.distanceTo(b));
    }
    result.push({ one, two, time, arrived, shift, closest, clean: costs.every((c, i) => pair[0].layer.cost[i] === c) });
  }
  return result;
}

// Two adults reach the same side of a grazing calf. Separate them
// as a group, without moving the calf twice as far in a single tick.
export function checkYield() {
  const m = window.__dinos;
  const calf = m.walkers.find((d) => d.parent);
  const adults = m.walkers.filter((d) => ['Flint', 'Cedar'].includes(d.displayName));
  const herd = [calf, ...adults];
  for (const d of m.walkers) d.root.visible = herd.includes(d);
  const step = [];
  for (const hz of [24, 30, 60]) {
    for (const [i, d] of herd.entries()) {
      d.heading = d.prevHeading = 0;
      d._emerging = 0;
      d.soc = null;
      d.rest();
      d.pos.x = -1.15 - (i ? d.bodyRadius() * 0.87 : 0);
      d.pos.z = 2.44 + (i === 1 ? -0.11 : i === 2 ? 0.11 : 0);
      d.place(0);
      d.root.updateMatrixWorld(true);
    }
    const from = calf.pos.clone();
    m.separate(1 / hz);
    step.push((calf.pos.distanceTo(from) * hz) / calf.feet.hipH);
  }
  return step;
}
