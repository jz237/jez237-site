// The orbit can take a second to get around a passing animal. Keep
// checking the actual lens during the move, including when the user
// controls the angle or prefers reduced motion.
import { Vector3, MathUtils } from 'three';

const empty = { start: 0, count: 0 };
const axis = new Vector3(), delta = new Vector3();

// Skip only the foreground animal's main colour pass. A mesh may
// share its geometry with the subject. Restore the draw range before
// the next draw, and leave shadows, reflections and picking alone.
function filterDraw(mesh, camera, hide) {
  const before = mesh.onBeforeRender, after = mesh.onAfterRender;
  let saved;
  mesh.onBeforeRender = function (renderer, scene, lens, geometry, ...args) {
    before.call(this, renderer, scene, lens, geometry, ...args);
    if (lens === camera && hide()) {
      saved = geometry.drawRange;
      geometry.drawRange = empty;
    }
  };
  mesh.onAfterRender = function (renderer, scene, lens, geometry, ...args) {
    if (saved) {
      geometry.drawRange = saved;
      saved = null;
    }
    after.call(this, renderer, scene, lens, geometry, ...args);
  };
}

export class PortraitSight {
  constructor() {
    this.hidden = new Set();
    this.watched = new WeakSet();
    this.gaps = new Map();
  }

  watch(d, camera) {
    if (this.watched.has(d)) return;
    this.watched.add(d);
    const hide = () => this.hidden.has(d);
    d.root.traverse((o) => {
      if (o.isMesh) filterDraw(o, camera, hide);
    });
    if (d.saliva?.obj) filterDraw(d.saliva.obj, camera, hide);
  }

  ray(camera, point, subject, bodies) {
    axis.subVectors(point, camera);
    const length = axis.length();
    if (length < 0.001) return;
    axis.multiplyScalar(1 / length);
    for (const { d, centre, r } of bodies) {
      if (d === subject) continue;
      delta.subVectors(centre, camera);
      const along = delta.dot(axis);
      // Never clear a background herd member because its tail happens
      // to be aligned with the face on the far side of the shot.
      if (along > length || along < -r) continue;
      const dist = delta.addScaledVector(axis, -Math.max(0, along)).length();
      const margin = MathUtils.clamp(length * 0.095, 0.028, 0.116);
      const gap = (dist - r) / margin;
      if (gap < (this.gaps.get(d) ?? 3)) this.gaps.set(d, gap);
    }
  }

  update(g, dt) {
    const d = g.animal;
    if (!g.portrait || !d || g.mod.interact?.docu?.on) {
      this.hidden.clear();
      this.subject = null;
      return;
    }
    const camera = g.ctx.camera;
    if (this.subject !== d) {
      this.hidden.clear();
      this.subject = d;
      this.delay = 0;
    }
    g.bodies();
    this.gaps.clear();
    const protect = (point) => this.ray(camera.position, point, d, g.occluders);
    protect(g.focus);
    if (d.headBone) {
      const { head, nose, hasNose, eyes } = g.landmarksOf(d);
      protect(head);
      if (hasNose) protect(nose);
      if (eyes) for (const e of eyes) protect(e.point);
    }

    // Steer away before a crossing reaches the face. Retain the normal
    // orbit speed and give a new shot time to settle before trying again.
    this.delay -= dt;
    if (this.gaps.size && this.delay <= 0 && !g.manual && !g.reduced && dt > 0) {
      g.hold = 0;
      g.obscured = Math.max(g.obscured, 2);
      this.delay = 0.58;
    }
    for (const other of this.hidden) {
      if ((this.gaps.get(other) ?? Infinity) > 2.15) this.hidden.delete(other);
    }
    for (const [other, gap] of this.gaps) {
      if (gap >= 1) continue;
      this.watch(other, camera);
      this.hidden.add(other);
    }
  }
}
