import * as T from 'three';
export const { PI, sin, cos, atan2, sqrt, pow, abs, min, max, floor, exp, hypot } = Math;
export const TAU = 2 * PI,
  H = PI / 2,
  deg = PI / 180;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const ramp = (a, b, t) => clamp((t - a) / (b - a));
export const ease = (t) => t * t * (3 - 2 * t);
export const smooth = (a, b, x) => ease(ramp(a, b, x));
export const fade = (x, a, b, c, d) => smooth(a, b, x) * (1 - smooth(c, d, x));
export const mod = (t, d) => ((t % d) + d) % d;
export const arc = (d) => mod(d + PI, TAU) - PI;
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const X = V(1),
  Y = V(0, 1),
  Z = V(0, 0, 1);
export const Q = (v = Y, a = 0) => new T.Quaternion().setFromAxisAngle(v, a);
export const pos = (v) => (Array.isArray(v) ? V(...v) : v.clone());
export const at = (x, y, z, angle = 0) => new T.Matrix4().makeRotationY(angle).setPosition(x, y, z);
export const frame = (p, q) => new T.Matrix4().makeRotationFromQuaternion(q).setPosition(p);
export const facing = (p, target, up = Y) =>
  new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(pos(p), pos(target), up));
export const rotate = (v, m) => pos(v).applyMatrix3(new T.Matrix3().setFromMatrix4(m));
export function seed(n = 73628) {
  return () => {
    n = (Math.imul(1664525, n) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}
export function path3(points, closed = false) {
  const curve = new T.CatmullRomCurve3(points.map(pos), closed, 'centripetal');
  curve.arcLengthDivisions = 1400;
  return curve;
}
export const place = (o, p, q) => {
  o.position.copy(p);
  o.quaternion.copy(q);
  o.updateMatrixWorld(true);
  return o;
};
export const toLocal = (p, m) => p.clone().applyMatrix4(m);
export const format = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
export const chapters = [
  [0, 'The Plumb Line'],
  [60, 'The Other Side'],
  [130, 'One More Pillar'],
  [200, 'The Cabinet'],
  [280, 'The Stair That Returns'],
  [360, 'The Missing Direction'],
  [445, 'The Fold'],
  [535, 'The Drop'],
];
export const chapter = (t) => chapters.findLastIndex(([s]) => s <= t);
export const numeral = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
export const poolY = -0.115,
  drip = V(0.48, poolY, -3.87),
  spire = V(4.45, 0, -5.4),
  pin = V(-1.5, 0, -4.13);
export const doorA = V(0, 0, -7.6),
  doorB = V(0, 5.65, 8.24),
  cab = V(12.19, 0, 2.1);
export const capY = 15.24;
