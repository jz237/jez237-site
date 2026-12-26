// Modelling helpers: coloured primitives merged into one mesh, candy materials, and shapes used more than once.
import { THREE, U, noise, fresnel, bump, cells } from '../../view/kit.mjs';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { inner, sugar } from './palette.mjs';
import { attribute, float, vec2, vec3, color, mix, positionGeometry, normalLocal, smoothstep, step, sin, fract, length, atan, cameraPosition, abs, floor } from 'three/tsl';

const C = new THREE.Color();
/** Tag a primitive with colour, roughness and glow so many can share one material and one draw call. */
export function paint(g, hex, { rough = 0.25, glow = 0, at = null, rot = null, scale = null } = {}) {
  if (!g.index) { const n = g.attributes.position.count, i = new Uint32Array(n); for (let k = 0; k < n; k++) i[k] = k; g.setIndex(new THREE.BufferAttribute(i, 1)); }
  if (scale) Array.isArray(scale) ? g.scale(...scale) : g.scale(scale, scale, scale); if (rot) g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot))); if (at) g.translate(...at);
  const n = g.attributes.position.count, t = new Float32Array(n * 3), m = new Float32Array(n * 2); C.set(hex); for (let k = 0; k < n; k++) { t[k * 3] = C.r; t[k * 3 + 1] = C.g; t[k * 3 + 2] = C.b; m[k * 2] = rough; m[k * 2 + 1] = glow; }
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); g.setAttribute('aTint', new THREE.BufferAttribute(t, 3)); g.setAttribute('aSheen', new THREE.BufferAttribute(m, 2)); g.morphAttributes = {}; return g;
}
export const merge = (list) => mergeGeometries(list, false);
export const sphere = (r, a = 20, b = 14) => new THREE.SphereGeometry(r, a, b), box = (x, y, z, r = 0.08, s = 2) => new RoundedBoxGeometry(x, y, z, s, r), cyl = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n), lathe = (pts, n = 32) => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), n), capsule = (r, h, a = 5, b = 14) => new THREE.CapsuleGeometry(r, h, a, b), torus = (r, t, a = 10, b = 40, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, a, b, arc);
export const tube = (pts, r, n = 48, s = 10, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed, 'catmullrom', 0.5), n, r, s, closed);

/** Material for painted, merged geometry. gummy: how much light the sugar lets through. */
export function painted(kit, { tint = null, gummy = 0.5, clear = 0, coat = 0.8, dusting = 0, wobble = null, ...o } = {}) {
  const base = attribute('aTint', 'vec3'), sh = attribute('aSheen', 'vec2'); let c = tint ? base.mul(tint.isNode ? tint : color(tint)) : base; const n = dusting ? noise(positionGeometry, 9).mul(0.5).add(0.5) : null, top = dusting ? smoothstep(0.45, 0.8, n).mul(dusting) : float(0);
  if (clear) c = mix(c, c.mul(c).mul(0.75), clear);
  const m = kit.mat({ color: dusting ? mix(c, vec3(1), top) : c, rough: dusting ? mix(sh.x, float(0.8), top) : sh.x, coat: coat ? float(1).sub(sh.x).mul(coat) : 0, coatRough: 0.06, emissive: inner(c, gummy).add(c.mul(sh.y)), ...o });
  if (wobble) m.positionNode = wobble; return m;
}
/** Diagonal pulled-sugar stripes around a rod whose axis is local y (or along `axis`). */
export function caneMat(kit, { a = 0xfff8f2, b = 0xc80420, r = 0.5, pitch = 2.4, axis = 'y', pin = true, ...o } = {}) {
  const p = positionGeometry, [u, v, w] = axis === 'y' ? [p.y, p.x, p.z] : axis === 'x' ? [p.x, p.y, p.z] : [p.z, p.x, p.y], t = fract(u.div(pitch).add(atan(v, w).div(6.28318))), band = (x, y) => smoothstep(x - 0.012, x + 0.012, t).mul(smoothstep(y + 0.012, y - 0.012, t)), m = pin ? band(0.08, 0.5).add(band(0.66, 0.72)).add(band(0.84, 0.87)) : band(0.02, 0.5), c = mix(color(a), color(b), m);
  return kit.mat({ color: c, rough: 0.12, coat: 1, coatRough: 0.03, emissive: inner(c, 0.8), bumpHeight: m.mul(-0.01), ...o });
}
/** Swirl of a big flat lollipop in local xz (or xy). */
export function swirlMat(kit, { cols = [0xff2f68, 0xfff4ec], arms = 5, r = 3.5, twist = 3.2, plane = 'xz', ...o } = {}) {
  const p = plane === 'xz' ? positionGeometry.xz : positionGeometry.xy, d = length(p).div(r), t = fract(atan(p.y, p.x).div(6.28318).mul(arms).add(d.pow(0.8).mul(twist))), s = d.mul(r).mul(arms).max(0.35), e = float(0.05).div(s).add(0.012), m = smoothstep(0, e, t).mul(smoothstep(float(0.5).add(e), 0.5, t)), c0 = mix(color(cols[1]), color(cols[0]), m), c = cols[2] ? mix(c0, color(cols[2]), smoothstep(0.7, 0.72, t).mul(smoothstep(0.82, 0.8, t))) : c0;
  const ringD = abs(fract(length(p)).sub(0.5)), ring = smoothstep(0.47, 0.5, ringD);
  return kit.mat({ color: c.mul(ring.mul(-0.12).add(1)), rough: 0.1, coat: 1, coatRough: 0.03, bumpHeight: m.mul(0.05).sub(ring.mul(0.03)), emissive: inner(c, 0.9).add(c.mul(c).mul(smoothstep(0.5, 1, d)).mul(0.12)), ...o });
}
/** Star-nozzle blob of whipped cream, base at y = 0, about 1 unit wide and tall. */
export function dollop(seg = 24, rows = 12) {
  const g = new THREE.CylinderGeometry(1, 1, 1, seg, rows, true), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const v = p.getY(k) + 0.5, a = Math.atan2(p.getZ(k), p.getX(k)), prof = Math.pow(1 - v, 0.62) * (0.92 + 0.13 * Math.sin(v * 19)) * 0.56, rib = 1 + 0.17 * Math.cos((a + v * 3.4) * 6) * Math.min(1, v * 6 + 0.3), r = prof * rib, bend = v * v * 0.14; p.setXYZ(k, Math.cos(a) * r + bend, v ** 0.9 * 1.05, Math.sin(a) * r); } g.computeVertexNormals(); return g;
}
/** The bear everyone loves: about 1 unit tall, feet at y = 0, facing +z. arms: false leaves them off. */
export function bear({ arms = true, up = false, fine = 1 } = {}) {
  const sphere = (r, a, b) => new THREE.SphereGeometry(r, Math.max(5, Math.round(a * fine)), Math.max(4, Math.round(b * fine)));
  const W = 0xffffff, L = [paint(sphere(0.3, 18, 14), W, { scale: [1, 1.08, 0.88], at: [0, 0.4, 0] }), paint(sphere(0.255, 18, 14), W, { scale: [1.06, 0.95, 0.95], at: [0, 0.8, 0.02] }), paint(sphere(0.12, 12, 8), W, { scale: [1, 0.75, 0.8], at: [0, 0.74, 0.23] })];
  for (const s of [-1, 1]) { L.push(paint(sphere(0.105, 12, 8), W, { at: [s * 0.2, 1.0, 0] }), paint(sphere(0.135, 12, 9), W, { scale: [1, 0.85, 1.35], at: [s * 0.18, 0.13, 0.13] }), paint(sphere(0.068, 10, 8), 0xffffff, { rough: 0.1, glow: 0.25, at: [s * 0.1, 0.86, 0.225] }), paint(sphere(0.04, 8, 6), 0x000000, { rough: 0.05, at: [s * 0.095, 0.862, 0.272] })); if (arms) L.push(arm(s, fine).rotateZ(up ? s * 2.4 : 0).translate(s * 0.25, 0.55, 0.05)); }
  L.push(paint(sphere(0.034, 8, 6), 0x000000, { rough: 0.1, scale: [1.3, 0.8, 1], at: [0, 0.785, 0.32] })); return merge(L);
}
export const arm = (s, fine = 1) => paint(capsule(0.09, 0.13, Math.round(4 * fine), Math.round(10 * fine)), 0xffffff, { rot: [0.9, 0, s * 0.5], at: [s * 0.05, -0.08, 0.09] });
