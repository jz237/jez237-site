// Move real skinned animals through Ember's close-up, including a
// second Stegosaurus whose buffers are shared with the subject.
export function checkPortrait() {
  const m = window.__dinos, guide = m.guide, g = guide.camera;
  const { camera, cameraRig: rig } = m.ctx;
  const [subject, sibling] = m.walkers.filter((d) => d.sp.id === 'stegosaurus');
  const tall = m.walkers.find((d) => d.sp.tooBig);
  // The preceding sidestep test isolates a calf and its parents.
  for (const d of [subject, sibling, tall]) d.root.visible = true;
  guide.select(subject);
  g.closeUp(true);
  g.update(0);
  rig.update(0);
  camera.updateMatrixWorld();
  const lens = camera.position.clone();
  const head = g.landmarksOf(subject).head.clone();
  const centre = lens.clone().lerp(head, 0.54);
  const result = [];
  const frame = () => {
    g.sampledAt = undefined;
    g.shot.update(g, 1 / 60);
  };
  for (const other of [tall, sibling]) {
    g.manual = other === sibling;
    const origin = other.root.position.clone();
    const hip = other.pushBones[0].getWorldPosition(origin.clone());
    const move = (point) => {
      other.root.position.copy(origin).add(point).sub(hip);
      other.root.updateMatrixWorld(true);
      frame();
    };
    move(centre);
    const mesh = other.skinMesh, geo = mesh.geometry;
    const draw = geo.drawRange;
    const count = (cam) => {
      const args = [m.ctx.renderer, m.ctx.scene, cam, geo, mesh.material, null];
      mesh.onBeforeRender(...args);
      const n = geo.drawRange.count;
      mesh.onAfterRender(...args);
      return n;
    };
    const clear = g.shot.hidden.has(other) && !g.shot.hidden.has(subject) && count(camera) === 0;
    const kept = geo.drawRange === draw && count(camera.clone()) > 0 && other.root.visible;
    move(head.clone().lerp(lens, -15));
    const background = !g.shot.hidden.has(other) && count(camera) > 0;
    move(lens);
    const inside = count(camera) === 0;
    g.portrait = false;
    frame();
    const restored = g.shot.hidden.size === 0 && count(camera) > 0;
    g.portrait = true;
    other.root.position.copy(origin);
    other.root.updateMatrixWorld(true);
    result.push({ clear, kept, background, inside, restored });
  }
  return result;
}
