// Test the published bundle in the browser. Sample the upper beak and
// moving mandible independently of the pose solver. A valid sprig must
// leave the offering at the point that the animal has actually reached.
export function checkLeaves() {
  const m = window.__dinos,
    feed = m.feeding,
    walkers = m.walkers,
    bite = feed.bite;
  const env = { night: 0, rain: 0, wet: 0, storm: 0 };
  const V = m.ctx.THREE.Vector3,
    top = new V(),
    low = new V(),
    pt = new V();
  const terrain = m.ctx.terrain,
    dt = 1 / 30;
  const results = [];
  const prior = m.predator.state;
  m.predator.state = 'sleep';
  try {
    for (const species of ['triceratops', 'stegosaurus', 'brachiosaurus']) {
      const d = walkers.find((x) => x.sp.id === species && !x.parent);
      const branch = species === 'brachiosaurus';
      const horns = species === 'triceratops';
      const mesh = d.skinMesh,
        geo = mesh.geometry;
      const { aBind, skinIndex, skinWeight } = geo.attributes;
      const jaw = mesh.skeleton.bones.indexOf(d.flex.jaw);
      let edge = -1;
      for (let i = 0; i < aBind.count; i++) {
        if (edge >= 0 && aBind.getZ(i) <= aBind.getZ(edge)) continue;
        for (let j = 0; j < 4; j++) {
          if (skinIndex.getComponent(i, j) === jaw && skinWeight.getComponent(i, j) > 0.5) {
            edge = i;
            break;
          }
        }
      }
      const gap = (s) => {
        m.weather.vert(d, geo.userData.jtSkin.snoutIdx, top);
        m.weather.vert(d, edge, low);
        const stem = s.leaf.localToWorld(pt.copy(s.node));
        return top.lerp(low, horns ? 0.61 : 0.49).distanceTo(stem);
      };
      m.walkers = [d];
      const tick = () => {
        m.clock += dt;
        for (let i = m.timers.length - 1; i >= 0; i--) {
          const event = m.timers[i];
          if ((event.t -= dt) <= 0) {
            m.timers.splice(i, 1);
            event.fn();
          }
        }
        feed.update(dt);
        d.update(dt, env);
        d.root.updateMatrixWorld(true);
      };
      for (const mode of ['drop', 'hold', 'release', 'cancel']) {
        m.timers.length = 0;
        d.rest(0);
        d.root.visible = true;
        d.timer = 99;
        d.pos.set(-1.476, 0, 0.91);
        d.pos.y = d._floor = terrain.height(d.pos.x, d.pos.z);
        d.heading = d.prevHeading = -0.215;
        d._face = d._wall = d._look = d.guarding = d.soc = d.perf = d.then = d.turnThen = d._eating = null;
        d._chew = d._swallow = d._dripT = d.bankLift = d.bankTurn = d.yawRate = 0;
        d.full = 0.12;
        for (let i = 0; i < 35; i++) tick();
        const len = branch ? 1.781 : horns ? 0.875 : 0.525;
        const at = d.pos.clone();
        at.x += Math.sin(d.heading) * len;
        at.z += Math.cos(d.heading) * len;
        at.y = terrain.height(at.x, at.z);
        const f = feed.add(branch ? 'branch' : 'ferns', at, { held: mode !== 'drop' });
        if (f.held) feed.held = f;
        const cut = new Set();
        const count = f.g.children.filter((x) => x.userData.nodes).length;
        let ax = 0;
        let missed = 0,
          contacts = 0,
          close = 0,
          peak = 0,
          carried = 0,
          interrupted = false;
        feed.bite = function (visitor, food, ...rest) {
          if (food === f) {
            contacts++;
            const s = visitor._sprig;
            if (visitor !== d || !s || cut.has(s.leaf) || !(f.held || f.landed) || (mode === 'release' && f.held)) missed++;
            if (s) {
              cut.add(s.leaf);
              peak = Math.max(peak, gap(s));
            }
            close = Math.max(close, d._leafPose.open, d.flex.jaw.quaternion.angleTo(d.flex.jawClosed));
          }
          return bite.call(feed, visitor, food, ...rest);
        };
        for (let i = 0; i < 900; i++) {
          if (!interrupted && (mode === 'cancel' || mode === 'release') && d._greens?.press > 0) {
            interrupted = true;
            if (mode === 'cancel') feed.finish(f);
            else {
              feed.held = null;
              f.held = false;
              if (branch) feed.hang(f);
            }
          }
          tick();
          if (branch && f.rope && !f.gone) {
            // Both ends of the moving line stay tied, even as the wood swings.
            if (f.rope.localToWorld(pt.set(0, -0.5, 0)).distanceTo(f.g.position) > 0.0001) missed++;
            f.rope.localToWorld(pt.set(0, 0.5, 0));
            if (Math.hypot(pt.x - f.p.x, pt.y - m.ctx.box.topY, pt.z - f.p.z) > 0.0001) missed++;
            ax = Math.max(ax, Math.hypot(f.g.position.x - f.p.x, f.g.position.z - f.p.z));
          }
          if (d._sprig) {
            carried++;
            if (d._sprig.t < 0.19 && gap(d._sprig) > 0.004) missed++;
          }
          if (f.gone && !f.g.parent && !d._sprig) break;
        }
        results.push({
          species,
          mode,
          missed,
          contacts,
          count,
          ax,
          close,
          peak,
          carried,
          interrupted,
          clear: !d._greens && !d._sprig && !d._eating && !f.g.parent && !f.eaters.length && !f.rope?.parent,
        });
        if (!f.gone) feed.finish(f);
      }
    }
  } finally {
    feed.bite = bite;
    m.walkers = walkers;
    m.predator.state = prior;
  }
  return results;
}
