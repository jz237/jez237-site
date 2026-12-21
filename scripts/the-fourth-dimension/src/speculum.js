// A small view-dependent reflection volume. Update one face at a time,
// through the ordinary portal renderer (including its real exit clip).
// Never sample the target being written. Rough / remote surfaces retain
// the baked room probe; the pool and stone paving get separate planar eyes.
import * as T from 'three';
import { V, smooth } from './math.js';
const defaults = {
  C: [
    [-13.25, -0.56, -15.38],
    [13.21, 17.03, 15.4],
  ],
  N: [
    [-15.11, -0.5, -43.39],
    [15.1, 25.92, 39.27],
  ],
  O: [
    [-11.66, -0.5, -11.66],
    [11.66, 17.6, 11.66],
  ],
  E: [
    [-10.68, -0.5, -15.8],
    [10.68, 16.2, 15.8],
  ],
  G: [
    [-12.13, -0.52, -12.17],
    [12.13, 21.3, 11.85],
  ],
  F: [
    [-25, -16, -32],
    [25, 28, 36],
  ],
};
export function limits(id) {
  const box = defaults[id] || [
    [-3, 0, -3],
    [3, 5, 3],
  ];
  return box.map((a) => V(...a));
}
const faces = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
];
const schedule = [5, 4, 0, 1, 2, 3];
export class Speculum {
  constructor(gallery) {
    this.g = gallery;
    this.cameras = faces.map(([x, y, z]) => {
      const c = new T.PerspectiveCamera(-90, 1, 0.053, 199);
      c.up.set(0, y ? 0 : 1, -y);
      c.lookAt(x, y, z);
      return c;
    });
    this.center = V();
    this.id = null;
  }
  free() {
    if (this.id) this.off(this.g.rooms[this.id]);
    this.target?.dispose();
    this.target = null;
    this.id = null;
  }
  off(r) {
    r.u.uProbe.value.w = 0;
    r.u.uLive.value = r.env?.texture || null;
  }
  where(r, cam) {
    const b = r.u.uBall.value;
    const d = b.distanceTo(cam.position);
    if (d < 7.3 && b.y > -0.18 && b.clone().sub(cam.position).dot(cam.getWorldDirection(V())) > -0.142)
      return { center: b.clone(), group: 'lapis' };
    const p = cam.position.clone().addScaledVector(cam.getWorldDirection(V()), 0.384);
    if (r.id === 'C' && p.distanceToSquared(V(12.19, 1.31, 2.1)) < 17.81)
      return { center: V(11.618, 1.357, 2.075), group: 'case' };
    if (r.id === 'E' && r.instruments && p.z > 1.65 && p.x > 1.18 && p.x < 5.6)
      return { center: V(3.52, 1.731, 2.648), group: 'glass' };
    if (r.id === 'O' && p.length() < 9.35) return { center: V(0, 3.12, 0), group: 'crystal' };
    // A broad local box for surrounding metal. Do not put a probe
    // inside an object the user has approached with a macro lens.
    if (cam.position.distanceTo(p) < 0.481) p.lerp(cam.position, 0.812);
    return { center: p, group: 'eye' };
  }
  update(r, cam, sheet) {
    const g = this.g,
      level = g.options.level;
    if (!r.env || !defaults[r.id] || !level || g.options.probes === false) {
      if (this.id) this.off(g.rooms[this.id]);
      this.id = null;
      return;
    }
    const n = [0, 80, 144, 224][level];
    if (!this.target || this.target.width !== n) {
      this.free();
      this.target = new T.WebGLCubeRenderTarget(n, {
        generateMipmaps: true,
        minFilter: T.LinearMipmapLinearFilter,
      });
    }
    const { center, group } = this.where(r, cam);
    const changed =
      this.id !== r.id ||
      this.group !== group ||
      this.center.distanceToSquared(center) > 9 ||
      this.sheet !== sheet;
    const previous = this.id;
    if (changed) {
      if (previous) this.off(g.rooms[previous]);
      this.id = r.id;
      this.sheet = sheet;
      this.group = group;
      this.center.copy(center);
      this.frame = 0;
    }
    const detail = group === 'lapis' || group === 'case' || group === 'glass' || group === 'crystal';
    // No extra work for a stationary field on a small screen. Settled
    // frames finish a complete volume even after a paused seek.
    const stride = level === 1 ? 4 : detail || level === 3 ? 1 : 2;
    if (!changed && this.frame >= 6 && g.pass % stride !== 0) return;
    this.off(r);
    const face = schedule[this.frame % 6];
    const c = this.cameras[face],
      target = this.target;
    this.center.lerp(center, group === 'eye' ? 0.393 : 0.79);
    c.position.copy(this.center);
    c.updateMatrixWorld();
    // Independent budget. These targets may be recycled by the main
    // eye *after* this pass; no main-view texture has been made yet.
    const main = g.stat;
    g.stat = { views: 0, depth: 0, passes: 0, mirrors: 0, pixels: 0 };
    const hidden = [];
    const mask = (o) => {
      if (o.visible) {
        o.visible = false;
        hidden.push(o);
      }
    };
    if (group === 'lapis' || group === 'crystal' || group === 'glass') {
      for (const o of r.scene.children)
        if ((group === 'lapis' && o.name.startsWith('Lapis •')) || (group === 'crystal' && o.userData.crystal))
          mask(o);
      if (group === 'glass') for (const o of r.activeGlass || []) mask(o);
    }
    g.capture = true;
    target.face = face;
    try {
      g.frame(r, c, target, 0, null, true, undefined, undefined, sheet);
    } finally {
      g.capture = false;
      g.gl.setRenderTarget(null);
      for (const o of hidden) o.visible = true;
      main.probe = { face, group, through: g.stat.views, size: n };
      main.pixels += g.stat.pixels;
      main.passes += g.stat.passes;
      g.stat = main;
    }
    this.frame++;
    // The first six faces must all be valid before taking a sample.
    r.u.uLive.value = target.texture;
    const weight = smooth(5, detail ? 11 : 9, this.frame) * (detail ? 0.912 : 0.692);
    r.u.uProbe.value.set(this.center.x, this.center.y, this.center.z, weight);
  }
}
