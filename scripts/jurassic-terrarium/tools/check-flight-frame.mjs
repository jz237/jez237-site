// Follow a real landing and launch. Measure the skin after the orbit
// and panel projection have both run, including frames with no draw.
export function checkFlightFrame() {
  const m = window.__dinos,
    { camera, cameraRig: rig, THREE } = m.ctx;
  const g = m.guide,
    [f, other] = m.dinos.filter((d) => d.sp.flyer);
  const mesh = f.skinMesh,
    bind = mesh.geometry.attributes.aBind;
  const pos = new THREE.Vector3();
  let left = 0,
    right = 0,
    crest = 0;
  for (let i = 0; i < bind.count; i++) {
    if (bind.getY(i) > bind.getY(crest)) crest = i;
    if (bind.getX(i) > bind.getX(left)) left = i;
    if (bind.getX(i) < bind.getX(right)) right = i;
  }
  let held = 0,
    wide = 0,
    near = 0,
    air = 0,
    land = 0,
    lost = 0,
    peak = 0;
  const dt = 1 / 30;
  // The previous close-contact test hid animals outside the pair.
  f.root.visible = other.root.visible = true;
  g.select(f);
  rig.update(0);
  const measure = () => {
    const close = g.camera.portrait;
    const vertices = [crest, mesh.geometry.userData.jtSkin.snoutIdx];
    if (!close) vertices.push(left, right);
    camera.updateMatrixWorld();
    f.root.updateMatrixWorld(true);
    const rect = g.el.getBoundingClientRect();
    for (const j of vertices) {
      mesh.localToWorld(mesh.getVertexPosition(j, pos)).project(camera);
      peak = Math.max(peak, Math.abs(pos.x), Math.abs(pos.y));
      const x = (1 + pos.x) * innerWidth * 0.5,
        y = (1 - pos.y) * innerHeight * 0.5;
      if (Math.abs(pos.z) > 1 || Math.abs(pos.x) > 1 || Math.abs(pos.y) > 1) lost++;
      if (close && f.perch?.act && x > rect.left && x < rect.right && y > rect.top && y < rect.bottom) held++;
    }
  };
  let after = 0,
    transition = 0;
  for (let frame = 0; frame < 3000; frame++) {
    m.clock += dt;
    f.full = 1;
    f.fishT = other.perchT = other.fishT = 1e6;
    if (f.state === 'fly' && frame % 23 === 0) f.perchT = -1;
    const prev = f.state;
    f.update(dt, { night: 0 });
    other.update(dt, { night: 0 });
    const p = f.perch;
    if (f.state === 'perch') {
      land++;
      if (prev !== 'perch') {
        p.t = 8.2;
        p.preen = 14;
      }
      if (land === 30 || land === 207) {
        g.expand(land === 30);
        g.camera.closeUp(land === 30);
        rig.update(0);
        transition = 19;
      }
      if (land === 66) p.act = { t: 0, kind: 'preen', side: -1, len: 3.52, rate: 13.8 };
      if (p.act) near++;
    }
    g.update(dt);
    rig.update(dt);
    if (transition-- <= 0 && frame > 38) measure();
    if (f.state === 'takeoff') air++;
    if (!g.camera.portrait) wide++;
    if (air && f.state === 'rejoin' && ++after >= 52) break;
  }
  // One manual zoom should retain its distance and angle through a turn.
  rig.zoom(0.13);
  const { theta, radius } = rig.goal;
  for (let i = 0; i < 30; i++) {
    m.clock += dt;
    f.update(dt, { night: 0 });
    g.update(dt);
    rig.update(dt);
  }
  const manual = g.camera.manual && Math.abs(rig.goal.radius - radius) < 1e-5 && Math.abs(rig.goal.theta - theta) < 1e-5;

  // Keep the real director, including shot switches, while isolating
  // its candidate list to one flight. Force one expired shot in the
  // middle of the pass to check that the strike is a continuous shot.
  m.interact.enterPhoto();
  const film = m.interact.docu,
    candidates = film.candidates;
  film.candidates = () => candidates.call(film).filter((e) => e.d === f);
  film.story = null;
  film.scan = 0;
  film.direct(0);
  let perch = 0,
    preen = 0,
    skim = 0,
    taken = 0,
    interrupt = 0,
    clipped = 0;
  const vertices = [crest, left, right, mesh.geometry.userData.jtSkin.snoutIdx];
  for (let frame = 0; frame < 3600; frame++) {
    m.clock += dt;
    if (f.state === 'fly' && frame % 23 === 0) {
      if (preen) f.fishT = -1;
      else f.perchT = -1;
    }
    const prev = f.state;
    f.update(dt, { night: 0 });
    other.update(dt, { night: 0 });
    if (f.state === 'perch') {
      if (prev !== 'perch') {
        f.perch.t = 5.5;
        f.perch.preen = 20;
      }
      if (++perch === 38) f.perch.act = { t: 0, kind: 'preen', side: 1, len: 3.19, rate: 14 };
    }
    const pass = f.dive?.leg === 1;
    const clock = film.story.shotT;
    if (pass && ++skim === 6) film.story.shotLen = clock;
    // A nearby tree may also call for a fresh angle. Hold through
    // this second cut request at the moment of contact.
    if (pass && skim === 11) {
      film.story.blocked = 5;
      film.story.checkT = dt * 2;
    }
    f.root.updateMatrixWorld(true);
    g.update(dt);
    film.update(dt);
    rig.update(dt);
    if (pass && film.story.shotT < clock) interrupt++;
    if (film.story.kind === 'preen' && film.capEl.textContent.includes('preening')) preen++;
    if (f.fishHold > 0 && film.story.kind === 'catch') taken++;
    camera.updateMatrixWorld();
    for (const j of vertices) {
      mesh.localToWorld(mesh.getVertexPosition(j, pos)).project(camera);
      if (Math.abs(pos.x) > 1 || Math.abs(pos.y) > 0.84 || Math.abs(pos.z) > 1) clipped++;
    }
    if (taken > 30 && !pass) break;
  }
  film.candidates = candidates;
  m.interact.exitPhoto();
  return { wide, near, land, air, lost, held, peak, manual, preen, skim, taken, interrupt, clipped };
}
