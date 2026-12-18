// Run inside the already loaded browser. Observe the actual skinned tooth
// tips on the same frame as each bite, including the final and cancelled reach.
export function checkMeals() {
  const m = window.__dinos,
    feed = m.feeding,
    r = m.predator,
    T = m.ctx.terrain,
    dt = 1 / 60;
  const env = { night: 0, rain: 0, wet: 0, storm: 0 };
  const actual = feed.bite;
  const upper = r.teeth,
    size = upper.geometry.userData.crownSize;
  const tip = (i) => upper.localToWorld(upper.getVertexPosition(i * size - 2, r.pos.clone()));
  const delta = r.pos.clone();
  const joints = [...r.flex.neck, r.headBone, r.flex.jaw];
  const q = joints.map((b) => b.quaternion.clone());
  const walkerList = m.walkers;
  const stats = [];
  const lens = m.guide.camera,
    rig = m.ctx.cameraRig,
    camera = m.ctx.camera;
  m.walkers = [r];
  function tick() {
    m.clock += dt;
    for (let i = m.timers.length - 1; i >= 0; i--) {
      const a = m.timers[i];
      if ((a.t -= dt) <= 0) {
        m.timers.splice(i, 1);
        a.fn();
      }
    }
    feed.update(dt);
    r.update(dt, env);
    r.root.updateMatrixWorld(true);
  }
  try {
    for (const mode of ['scraps', 'held', 'cancel']) {
      m.timers.length = 0;
      r.rest(0);
      r.root.visible = true;
      r.timer = 60;
      r.pos.set(-2.922, 0, 2.998);
      r.heading = r.prevHeading = -1;
      r._floor = T.height(r.pos.x, r.pos.z);
      r._face = r._wall = r.soc = r.prey = r.perf = r._eating = r._tear = r._mouthful = r._look = r._scavenge = null;
      r._chew = r._dripT = r._swallow = r._braceMeal = r.bankTurn = r.bankLift = r._pressTime = r.yawRate = 0;
      r.full = 0.14;
      for (let i = 0; i < 90; i++) tick();
      m.guide.select(r);
      lens.closeUp(true);
      rig.update(0);
      const at = r.pos.clone();
      at.x += Math.sin(r.heading) * r.length * 0.48;
      at.z += Math.cos(r.heading) * r.length * 0.48;
      at.y = T.height(at.x, at.z) + 0.02;
      const scrap = mode === 'scraps';
      const f = feed.add('meat', at, scrap ? { source: m.dinos.find((d) => d.sp.flyer), remains: true } : { held: true });
      if (scrap) m.ecology.scavenge(r);
      else feed.held = f;
      const last = r.headBone.getWorldPosition(r.pos.clone());
      joints.forEach((b, i) => q[i].copy(b.quaternion).normalize());
      const bites = [];
      let jump = 0,
        frames = 0,
        edge = 0,
        carried = 0,
        missing = 0,
        gap = 0,
        swallowed = 0,
        opened = 0,
        pulses = 0,
        bearing = -Infinity,
        turn = 0,
        cancelled = false,
        drift = 0,
        settled = 0;
      const p = f.p.clone();
      feed.bite = function (d, food, ...args) {
        if (food === f) {
          upper.updateMatrixWorld(true);
          const v = tip(12).lerp(tip(24), 0.5);
          bites.push({ jaw: r._mouthful.open, gap: v.distanceTo(f.g.position), scale: f.g.scale.x });
        }
        return actual.call(this, d, food, ...args);
      };
      for (let i = 0; i < 22 / dt; i++) {
        if (mode === 'cancel' && !cancelled && r._tear?.bow > 0.81) {
          feed.finish(f);
          cancelled = true;
        }
        tick();
        lens.update(dt);
        rig.update(dt);
        if (r._tear && lens.meal?.blend > 0.96) {
          const marks = lens.landmarksOf(r);
          const face = delta.copy(marks.eyes[0].point).lerp(marks.eyes[1].point, 0.5);
          for (const point of [face, marks.nose, f.g.position]) {
            const v = point.clone().project(camera);
            edge = Math.max(edge, Math.abs(v.x), Math.abs(v.y));
          }
          frames++;
        }
        if (r._tear?.bow > 0.95) opened = Math.max(opened, r._mouthful?.open || 0);
        if (r._piece?.mesh.visible) {
          carried++;
          if (r._piece.age < 0.29) {
            const v = tip(12)
              .lerp(tip(24), 0.5)
              .lerp(tip(34).lerp(tip(44), 0.5), 0.42);
            gap = Math.max(gap, v.distanceTo(r._piece.mesh.getWorldPosition(r.pos.clone())));
          }
        } else if (r._chew > 0.5) missing++;
        const motion = r.skinU.uSwallow.value;
        if (motion.w > 1e-6) {
          swallowed = Math.max(swallowed, motion.w);
          if (motion.z > bearing) pulses++;
          bearing = motion.z;
        }
        drift = Math.max(drift, Math.hypot(f.p.x - p.x, f.p.z - p.z));
        r.headBone.getWorldPosition(delta);
        jump = Math.max(jump, delta.distanceTo(last) / r.feet.hipH);
        last.copy(delta);
        for (const [k, b] of joints.entries()) {
          const y = b.quaternion.clone().normalize();
          turn = Math.max(turn, q[k].angleTo(y));
          q[k].copy(y);
        }
        if (f.gone && (settled += dt) > 2.62) break;
      }
      stats.push({
        mode,
        bites,
        cancelled,
        jump,
        turn,
        drift,
        carried,
        missing,
        gap,
        swallowed,
        opened,
        pulses,
        frames,
        edge,
        clear:
          !lens.meal &&
          !!f.gone &&
          !r._tear &&
          !r._mouthful &&
          !feed.held &&
          !r._piece?.mesh.visible &&
          !r.skinU.uSwallow.value.w,
      });
    }
  } finally {
    feed.bite = actual;
    m.walkers = walkerList;
  }
  return stats;
}
