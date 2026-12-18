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
    ['Flint', -5.137, 0.545, -0.659, -4.3, 2.4, 'run'],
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
