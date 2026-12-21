import * as T from 'three';
import { V, X, Y, Z, Q, PI, H, frame, pos, clamp, doorA, doorB, drip, capY, cab } from './math.js';
export class Gate {
  constructor(room, id, base, width, height, att = 0) {
    this.room = room;
    this.id = id;
    this.width = width;
    this.height = height;
    this.base = pos(base);
    this.q = typeof att === 'number' ? Q(Y, att) : att.clone();
    this.m = frame(this.base, this.q);
    this.inv = this.m.clone().invert();
    this.n = Z.clone().applyQuaternion(this.q);
    this.up = Y.clone().applyQuaternion(this.q);
    this.center = this.base.clone().addScaledVector(this.up, height * 0.5);
    this.plane = new T.Plane().setFromNormalAndCoplanarPoint(this.n, this.base);
    // The skylight identifies two orientations of the court. Objects
    // traversing it carry their sheet, as does each ray through the aperture.
    this.flip = id === 'oculus' ? 1 : 0;
    this.open = true;
    this.enabled = true;
    this.corners = [
      [-0.5, 0],
      [0.5, 0],
      [0.5, 1],
      [-0.5, 1],
    ].map(([u, v]) => V(u * width, v * height, 0).applyMatrix4(this.m));
    room.gates.push(this);
  }
  side(p) {
    return this.plane.distanceToPoint(p);
  }
  contains(p, pad = 0) {
    const q = p.clone().applyMatrix4(this.inv);
    return Math.abs(q.x) <= this.width * 0.5 - pad && q.y >= pad && q.y <= this.height - pad;
  }
  point(p) {
    return pos(p).applyMatrix4(this.map);
  }
  direction(d) {
    return pos(d).applyQuaternion(this.rot);
  }
  orientation(q) {
    return this.rot.clone().multiply(q);
  }
  // The sweep starts on the front. Horizon and motion are not re-derived
  // from a yaw angle: transform the entire right-handed local frame.
  hit(p0, p1, pad = 0) {
    if (!this.enabled || !this.open || this.passable === false) return null;
    const a = this.side(p0),
      b = this.side(p1);
    if (a < -1e-6 || b > 0 || a - b < 1e-9) return null;
    const t = clamp(a / (a - b)),
      p = p0.clone().lerp(p1, t);
    return this.contains(p, pad) ? { gate: this, t, p } : null;
  }
}
export function link(a, b) {
  for (const [gate, out] of [
    [a, b],
    [b, a],
  ]) {
    gate.out = out;
    gate.map = out.m.clone().multiply(new T.Matrix4().makeRotationY(PI)).multiply(gate.inv);
    gate.rot = new T.Quaternion().setFromRotationMatrix(gate.map);
  }
}
export const stepHeight = 2.04,
  stairTop = 4 * stepHeight;
export const stairsZ = -18;
export const stairM = (i) => new T.Matrix4().makeRotationY(-H * i).setPosition(0, i * stepHeight, stairsZ);
// First tread lies on x = -3.6; local motion along -Z. After four
// quarter turns, +8.16 metres is identified with the original landing.
export const stairPt = (i, x, y, z) => V(x, y, z).applyMatrix4(stairM(i));
export const tunnel = V(11, 2.2, -18);
export function connect(rooms) {
  const { C, N, O, F, R1, R2, R3 } = rooms;
  const g = (r, ...args) => new Gate(r, ...args);
  link(g(C, 'threshold', doorA, 4.24, 5.46), g(C, 'balcony', doorB, 4.24, 5.46, PI));
  const sky = g(C, 'oculus', V(drip.x, capY, drip.z - 2.44), 4.88, 4.88, Q(X, H));
  link(sky, sky);
  link(g(C, 'cabinet', cab, 1.94, 2.68, -H), g(N, 'keyhole', [0, 0, 37.54], 1.94, 2.68, PI - 0.746));
  link(g(C, 'register', [6.37, 0, 0.25], 2.54, 3.5, PI), g(R1, 'one-in', [0, 0, 2.75], 2.54, 3.5, PI));
  link(g(R1, 'one-out', [0, 0, -2.75], 2.54, 3.5), g(R2, 'two-in', [0, 0, 2.75], 2.54, 3.5, PI));
  link(g(R2, 'two-out', [0, 0, -2.75], 2.54, 3.5), g(R3, 'three-in', [0, 0, 2.75], 2.54, 3.5, PI));
  link(g(R3, 'three-out', [0, 0, -2.75], 2.54, 3.5), g(C, 'return', [6.37, 0, 5.6], 2.54, 3.5));
  // Up the last flight faces -X. The two thresholds are superposed in XZ.
  link(
    g(N, 'crown', [-2.6, stairTop, stairsZ + 3.6], 2.25, 3.25, H),
    g(N, 'foot', [-2.6, 0, stairsZ + 3.6], 2.25, 3.25, -H)
  );
  // The observatory floor meets the north wall of the nave. The eyes'
  // new up vector is +Z on the nave side.
  link(
    g(N, 'hinge', [11, 2.2, stairsZ - 2.2], 4.4, 4.4, Q(Y, -H).multiply(Q(Z, -H))),
    g(O, 'plinth', [0, 0, 11], 4.4, 4.4, PI)
  );
  link(g(O, 'iris', [0, 0, -9], 5.7, 6.5), g(F, 'unfold', [0, 0, 13], 5.7, 6.5, PI));
  link(g(F, 'latch', [-8.94, 0, -12], 4.0, 5.46), g(C, 'home', [-5.6, 0, 10.85], 4.0, 5.46, PI));
  return Object.fromEntries(Object.values(rooms).flatMap((r) => r.gates.map((a) => [a.id, a])));
}
export function firstCross(room, p0, p1, pad = 0) {
  let h = null;
  for (const g of room.gates) {
    const v = g.hit(p0, p1, pad);
    if (v && (!h || v.t < h.t)) h = v;
  }
  return h;
}
// Clip the four vertices against the homogeneous view volume BEFORE
// dividing. This matters at grazing incidence and inside the near plane.
export function windowBounds(g, vp, w = 1, h = 1) {
  let points = g.corners.map((p) => new T.Vector4(p.x, p.y, p.z, 1).applyMatrix4(vp));
  for (const [axis, sign] of [
    ['w', 0],
    ['x', 1],
    ['x', -1],
    ['y', 1],
    ['y', -1],
  ]) {
    const distance = (a) => (sign ? a.w + sign * a[axis] : a.w - 1e-6);
    const clipped = [];
    for (let i = 0; i < points.length; i++) {
      const a = points[i],
        b = points[(i + 1) % points.length],
        d = distance(a),
        e = distance(b);
      if (d >= 0) clipped.push(a);
      if (d >= 0 !== e >= 0) clipped.push(a.clone().lerp(b, d / (d - e)));
    }
    if (!clipped.length) return null;
    points = clipped;
  }
  const xs = points.map((p) => p.x / p.w),
    ys = points.map((p) => p.y / p.w);
  const x0 = Math.max(-1, Math.min(...xs) - 2 / w),
    x1 = Math.min(1, Math.max(...xs) + 2 / w);
  const y0 = Math.max(-1, Math.min(...ys) - 2 / h),
    y1 = Math.min(1, Math.max(...ys) + 2 / h);
  return { x0, x1, y0, y1, sx: (x1 - x0) / 2, sy: (y1 - y0) / 2, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
}
export function through(cam, g, b) {
  const c = new T.PerspectiveCamera();
  c.position.copy(g.point(cam.position));
  c.quaternion.copy(g.orientation(cam.quaternion));
  c.near = cam.near;
  c.far = cam.far;
  c.fov = cam.fov;
  c.aspect = cam.aspect;
  // Crop the asymmetric perspective frustum, never use a portal-centred eye.
  const crop = new T.Matrix4().set(
    1 / b.sx,
    0,
    0,
    -b.cx / b.sx,
    0,
    1 / b.sy,
    0,
    -b.cy / b.sy,
    0,
    0,
    1,
    0,
    0,
    0,
    0,
    1
  );
  c.projectionMatrix.multiplyMatrices(crop, cam.projectionMatrix);
  c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  c.updateMatrixWorld();
  return c;
}
