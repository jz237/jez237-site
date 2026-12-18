// Run with the close-up selected, before the first crack. Exercise the
// same view, moving feet and settling fragments that a visitor sees.
export function checkHatch() {
  const m = window.__dinos,
    g = m.guide,
    n = m.nest,
    ctx = m.ctx,
    V = ctx.THREE.Vector3;
  const T = ctx.terrain,
    p = new V(),
    q = new V();
  const { x, z } = n.site;
  const pose = new ctx.THREE.Quaternion();
  function clearOfClutch(d, point, part) {
    if (point.y < n.site.y + 0.11 && Math.hypot(point.x - x, point.z - z) < 0.14)
      throw Error(d.displayName + ' crossed the clutch with ' + part + ' at ' + n.t.toFixed(2));
  }
  let shoots = 0,
    raised = 0,
    clipped = 0,
    samples = 0;
  for (const mesh of [ctx.modules.vegetation.grass, ctx.modules.vegetation.flowers]) {
    const geo = mesh?.geometry;
    if (!geo) continue;
    const roots = geo.attributes.aRoot;
    for (let i = 0; i < geo.instanceCount; i++) if (Math.hypot(roots.getX(i) - x, roots.getZ(i) - z) < 0.28) shoots++;
  }
  for (const l of m.ground?.logs || []) {
    const t = Math.max(-0.5 * l.len, Math.min(0.5 * l.len, (x - l.x) * l.dx + (z - l.z) * l.dz));
    if (Math.hypot(l.x + t * l.dx - x, l.z + t * l.dz - z) < 0.336 + l.width) throw Error('fallen log across the nest');
  }
  const stages = n.eggs.map(() => ({ cracked: false, folded: false, stood: false, walked: false, held: false }));
  const target = n.eggs.at(-1).at + 2.74;
  while (n.t < target) {
    m.update(1 / 30);
    ctx.cameraRig.update(1 / 30);
    ctx.camera.updateMatrixWorld();
    // A route can clear the nest while the toes cut across it. Check
    // the moving heel and toe vertices, including when turning in place.
    for (const d of m.walkers) {
      if (d.parent || Math.hypot(d.pos.x - x, d.pos.z - z) > d.length) continue;
      const ratio = d.model.scale.x / d.feet.birthScale;
      for (const leg of d.feet.legs) {
        if (!leg.pad) continue;
        for (const [points, bone] of [[leg.pad.heel, leg.c], [leg.pad.tips, leg.contact]]) {
          bone.getWorldPosition(q);
          bone.getWorldQuaternion(pose);
          for (const v of points) clearOfClutch(d, p.copy(v).multiplyScalar(ratio).applyQuaternion(pose).add(q), 'foot');
        }
      }
      for (const bone of d.flex.tail) clearOfClutch(d, bone.getWorldPosition(p), 'tail');
      if (d.muzzlePoint(p)) clearOfClutch(d, p, 'muzzle');
    }
    n.eggs.forEach((e, i) => {
      const age = n.t - e.at;
      if (age < -0.65 || age > 2.66) return;
      const d = m.family.young[i],
        state = stages[i];
      if (!e.done) state.cracked ||= e.fissure.visible && e.fissure.geometry.drawRange.count > 38;
      if (d && age < 0.21) state.folded ||= d.grow < 0.31;
      if (d && age > 0.12 && age < 0.18 && !state.held) {
        // One tick with the parent resting, one fleeing, and one direct tap.
        // Each calf must be able to finish standing before reacting.
        const update = d.update;
        d.update = function (dt, env) {
          const previous = d.parent.state;
          try {
            if (i === 2) m.touch.poke(d, d.root.position);
            else d.parent.state = i === 0 ? 'sleep' : 'flee';
            update.call(d, dt, env);
            state.held = d.state === 'idle' && d._emerging > 0;
          } finally {
            d.parent.state = previous;
            delete d.update;
          }
        };
      }
      if (d && age > 1) {
        const feet = d.feet.legs.filter((leg) => {
          leg.contact.getWorldPosition(p);
          const pad = (leg.neutral.y * d.model.scale.x) / d.feet.birthScale;
          return Math.abs(p.y - m.footing.height(p.x, p.z) - pad) < 0.003;
        });
        const away = Math.hypot(d.pos.x - e.p.x, d.pos.z - e.p.z);
        state.stood ||= feet.length >= 3;
        state.walked ||= d.currentName === 'walk' && away > 0.013;
        if (m.footing.height(d.pos.x, d.pos.z) > T.height(d.pos.x, d.pos.z) + 0.003) raised++;
      }
      if (age < 0.9) {
        samples++;
        if (d) d.headBone.getWorldPosition(q);
        else q.copy(e.p);
        q.project(ctx.camera);
        if (!Number.isFinite(q.x + q.y + q.z) || Math.max(Math.abs(q.x), Math.abs(q.y)) > 0.975 || q.z > 1) clipped++;
      }
    });
  }
  let floating = 0;
  for (const s of n.shells) {
    let gap = Infinity;
    for (const v of s.m.geometry.userData.support) {
      p.copy(v).multiply(s.m.scale).applyQuaternion(s.m.quaternion).add(s.m.position);
      const h = n.debrisLevel(p.x, p.z);
      gap = Math.min(gap, p.y - (Number.isFinite(h) ? h : n.floor(p.x, p.z)));
    }
    if (!s.rest || !Number.isFinite(gap) || gap < -0.001 || gap > 0.002) floating++;
  }
  return { shoots, stages, raised, clipped, samples, pieces: n.shells.length, floating, close: g.camera.portrait };
}
