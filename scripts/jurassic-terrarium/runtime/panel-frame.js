// Compose into the visible part of the scene. The controls can change
// size when a name wraps, when a family grows or when a phone rotates.
// Measure only on layout changes. A lens shift preserves the camera's
// position and all the existing sight lines to the animal.
import { silhouette } from './flight-frame.js';
import { MathUtils, Vector3 } from 'three';

const { clamp } = MathUtils;
const point = new Vector3();

export class PanelFrame {
  constructor(guide) {
    this.guide = guide;
    this.camera = guide.mod.ctx.camera;
    this.x = this.y = 0;
    this.invalidate = () => {
      this.bounds = null;
    };
    if (window.ResizeObserver) {
      this.layout = new ResizeObserver(this.invalidate);
      this.layout.observe(guide.el);
    }
    window.addEventListener('resize', this.invalidate);
  }

  reset() {
    if (this.camera.view?.enabled) this.camera.clearViewOffset();
    this.x = this.y = 0;
  }

  update(dt) {
    const guide = this.guide,
      controller = guide.camera,
      d = guide.follow,
      cam = this.camera;
    const h = window.innerHeight,
      w = h * cam.aspect;
    if (guide.mod.interact?.photo) return this.reset();
    if (!d || document.body.classList.contains('no-ui')) {
      if (this.x || this.y) this.place(dt, w, h, 0, 0);
      return;
    }
    const r = (this.bounds ||= guide.el.getBoundingClientRect());
    if (!r.width || !r.height) return this.place(dt, w, h, 0, 0);
    const below = r.left + r.width * 0.5 < w * 0.64 && r.bottom > h * 0.56;
    const margin = clamp(h * 0.076, 26, 85);
    const side = clamp(w * 0.066, 35, 96);
    const flyer = d.sp.flyer && !controller.manual ? silhouette(controller, d) : null;
    const meal = controller.meal?.owner === d && controller.meal.blend > 0.04 ? controller.meal : null;
    // A docked panel well outside the action does not need lens shifts.
    if (!meal && !flyer && !below && r.left > w * 0.8 && !this.x && !this.y) return;
    const top = Math.min(89, h * 0.14);
    const preferred = !guide.card.hidden && !guide.tab ? h * 0.5 - (top + r.top) * 0.5 : 0;
    const compact = !below && h <= 620 && w < 1060;
    const room = compact ? (w - r.left) * 0.42 : 0;
    // During a pinch or orbit, keep the open space in view but let
    // the user alone decide which part of the animal to look at.
    if (controller.manual) return this.place(dt, w, h, room, below ? Math.max(0, preferred) : 0);
    const f = (h * 0.5) / Math.tan((cam.fov * Math.PI) / 360);
    cam.updateMatrixWorld();
    const { head, nose, hasNose } = d.headBone ? controller.landmarksOf(d) : { head: controller.focus };
    let x1 = Infinity,
      x2 = -Infinity,
      y1 = Infinity,
      y2 = -Infinity;
    const count = hasNose ? 2 : 1;
    const marks = flyer ? (controller.portrait ? flyer.face : flyer.n) : count + (meal ? 1 : 0);
    let across = 0;
    for (let i = 0; i < marks; i++) {
      point.copy(flyer ? flyer.marks[i].v : i === count ? meal.anchor : i ? nose : head).applyMatrix4(cam.matrixWorldInverse);
      if (point.z >= -0.001) continue;
      const px = w * 0.5 - (point.x * f) / point.z,
        py = h * 0.5 + (point.y * f) / point.z;
      if (flyer && py < r.bottom + margin * 1.48) across = Math.max(across, px);
      x1 = Math.min(x1, px);
      x2 = Math.max(x2, px);
      y1 = Math.min(y1, py);
      y2 = Math.max(y2, py);
    }
    if (!Number.isFinite(x1) || x1 > w * 1.3 || x2 < -w * 0.3 || y2 < -h * 0.3 || y1 > h * 1.3) return;
    let dx = 0,
      dy = 0;
    if (below) {
      // Avoid chasing the walking cycle. Keep the eyes and muzzle within
      // a band above the card, leaving room for horns and the upper toolbar.
      const low = r.top - margin;
      const edge = Math.min(side, w * 0.065);
      if (x2 - x1 < w - edge * 2) dx = clamp(clamp(0, x2 + edge - w, x1 - edge), -w * 0.16, w * 0.16);
      const upper = Math.min(y1 - top - margin * 0.45, h * 0.43);
      dy = clamp(Math.max(0, preferred, y2 - low), 0, Math.max(0, upper));
    } else if (r.left > w * 0.31) {
      // On short landscape phones compose in the open half. Keep the
      // baseline independent of the head's vertical movement, or a
      // dipping beak would also pull the camera sideways.
      // A raised wing can cross a card while the whole face is clear.
      // Give the shot a quiet, consistent bias towards the open space.
      const boundary = flyer && !compact ? across : x2;
      const drift = flyer && !compact ? Math.min((w - r.left) * 0.19, w * 0.048) : room;
      dx = clamp(Math.max(drift, boundary + side - r.left), 0, Math.max(0, Math.min(w * 0.47, x1 - side)));
      if (meal && !compact) {
        // Leave space above the hand and weather tools during a feed.
        const bottom = h - 79 - margin * 0.49;
        dy = clamp(y2 - bottom, 0, Math.max(0, Math.min(y1 - top - margin * 0.28, h * 0.14))) * meal.blend;
      }
      if (compact) {
        const bottom = h - 78 - margin * 0.5;
        const top = (x1 - dx < 130 ? 87 : 56) + margin * 0.27;
        const rise = y2 - bottom,
          drop = y1 - top;
        dy = rise > drop ? (rise + drop) * 0.5 : clamp(0, rise, drop);
        dy = clamp(dy, -h * 0.21, h * 0.21);
      }
    }
    this.place(dt, w, h, dx, dy);
  }

  place(dt, w, h, dx, dy) {
    const cam = this.camera;
    const ease = dt && !this.guide.camera.reduced ? 1 - Math.exp(-dt * 10) : 1;
    this.x += (dx - this.x) * ease;
    this.y += (dy - this.y) * ease;
    if (Math.max(Math.abs(this.x), Math.abs(this.y)) < 0.08) this.reset();
    else if (
      !cam.view?.enabled ||
      cam.view.fullHeight !== h ||
      cam.view.fullWidth !== w ||
      Math.abs(this.x - cam.view.offsetX) > 0.04 ||
      Math.abs(this.y - cam.view.offsetY) > 0.04
    )
      cam.setViewOffset(w, h, this.x, this.y, w, h);
  }
}
