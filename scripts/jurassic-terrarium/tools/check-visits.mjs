// Controlled meetings on the dry track. Place the pair, then use the same
// social director, articulated poses, collision solver and footsteps as play.
export function checkVisits() {
  const m = window.__dinos,
    S = m.social,
    V = m.ctx.THREE.Vector3;
  const n = m.nest;
  n.t = n.hatchAt + 31;
  for (let i = 0; i < 12; i++) m.update(1 / 30);
  const calves = m.family.young,
    plates = m.dinos.filter((d) => d.sp.id === 'stegosaurus');
  const pose = (d, sign, gap, angle) => {
    d.root.visible = true;
    d.state = 'idle';
    d.rally = d.path = d.perf = d.soc = d._face = d._look = d.guarding = null;
    d.socialPose = null;
    d.inWater = d._emerging = d.speed = d._inspect = 0;
    d.pos.x = 3.37 + gap * 0.5 * sign;
    d.pos.z = 0.14;
    d.heading = d.prevHeading = (-sign * Math.PI) / 2 + angle;
    d.place();
    d.play('idle', 0);
    for (let i = 0; i < 30; i++) {
      m.clock += 1 / 30;
      d.finish(1 / 30);
    }
  };
  const test = (kind, gap, angle = 0) => {
    const [a, b] = kind === 'play' ? calves : kind === 'nuzzle' ? [m.mother, calves[0]] : plates;
    for (const scene of S.scenes) scene.end();
    S.scenes = [];
    for (const d of m.dinos) d.root.visible = false;
    pose(a, -1, gap, angle);
    pose(b, 1, gap, angle * 0.6);
    m.predator.state = 'sleep';
    const rand = Math.random;
    try {
      Math.random = () => 0.04;
      S.scanT = S.cool = 0;
      S.only = kind;
      S.update(0);
    } finally {
      Math.random = rand;
    }
    if (a.soc?.kind !== kind) return null;
    const sc = a.soc;
    const pt = (d) => m.weather.vert(d, d.skinMesh.geometry.userData.jtSkin.snoutIdx, new V());
    let closest = Infinity,
      clearance = Infinity,
      touched = 0,
      recoil = 0,
      windup = 0;
    for (let i = 0; i < 195 && a.soc === sc; i++) {
      m.clock += 1 / 30;
      m.separate(1 / 30);
      S.update(1 / 30);
      a.finish(1 / 30);
      b.finish(1 / 30);
      if (sc.touch > 0.87) {
        const tips = pt(a).distanceTo(pt(b));
        const heads = a.headBone.getWorldPosition(new V()).distanceTo(b.headBone.getWorldPosition(new V()));
        closest = Math.min(closest, tips);
        clearance = Math.min(clearance, heads);
        if (tips < 0.035) touched++;
      }
      if (sc.phase === 'swing') {
        const target = sc.target;
        const back = Math.hypot(target.root.position.x - target.pos.x, target.root.position.z - target.pos.z);
        if (sc.arc < 0.19) windup = Math.max(windup, back);
        if (sc.arc > 0.47 && sc.arc < 0.65) recoil = Math.max(recoil, back);
      }
    }
    return kind === 'spar' ? { windup, recoil } : { closest, clearance, touched };
  };
  return {
    blocked: test('play', 0.26),
    play: test('play', 0.49, 0.5),
    bow: test('nuzzle', 0.99, 0.26),
    crowded: test('spar', 0.84),
    spar: test('spar', 1.22),
  };
}
