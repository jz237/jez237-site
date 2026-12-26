// Turning, sawing and gluing: many little shapes become one mesh with per-vertex colour, metalness, roughness and grain.
import { THREE, quality } from '../../view/kit.mjs';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { attribute, vec2, vec3, float, mix, color, positionLocal, uv, mx_noise_float, smoothstep, clamp } from 'three/tsl';
import { grain, nse } from './surfaces.mjs';

const C = new THREE.Color(), V = new THREE.Vector3(), E = new THREE.Euler(), Q = new THREE.Quaternion(), S = new THREE.Vector3();
export const at = (x = 0, y = 0, z = 0, { rx = 0, ry = 0, rz = 0, s = 1, order = 'YXZ' } = {}) => new THREE.Matrix4().compose(V.set(x, y, z).clone(), Q.setFromEuler(E.set(rx, ry, rz, order)).clone(), (Array.isArray(s) ? S.set(...s) : S.setScalar(s)).clone());
/** Points along a path as a tube of radius r (number or function of 0..1). */
export const tube = (pts, r = 0.1, seg = 24, sides = 8, closed = false) => { const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed), g = new THREE.TubeGeometry(c, seg, typeof r === 'number' ? r : 1, sides, closed); if (typeof r === 'function') { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i <= seg; i++) for (let j = 0; j <= sides; j++) { const k = i * (sides + 1) + j, q = c.getPointAt(i / seg), R = r(i / seg); p.setXYZ(k, q.x + n.getX(k) * R, q.y + n.getY(k) * R, q.z + n.getZ(k) * R); } } return g; };
/** Sides enough for a round thing of radius r: small things are never seen close enough to need more. */
const sides = (r, seg) => (quality.level > 2 ? seg : Math.min(seg, Math.max(6, Math.round((7 + 15 * Math.sqrt(r)) * [0.55, 0.65, 1][quality.level]))));
export const lathe = (pts, seg = 32) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), sides(Math.max(...pts.map((p) => p[0])), seg));
export const box = (x, y, z, r = 0.06, seg = 2) => new RoundedBoxGeometry(x, y, z, quality.level > 2 ? seg : quality.level < 2 || r < 0.08 ? 1 : Math.min(seg, 2), r);
export const cyl = (r, h, seg = 24, r2 = r) => new THREE.CylinderGeometry(r2, r, h, sides(Math.max(r, r2), seg));
export const ball = (r, seg = 24) => { seg = sides(r, seg); return new THREE.SphereGeometry(r, seg, Math.round(seg * 0.66)); };
export const plate = (outline, depth, bevel = 0.08, holes = []) => { const s = outline instanceof THREE.Shape ? outline : new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y))); holes.forEach((h) => s.holes.push(h)); return new THREE.ExtrudeGeometry(s, { depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 14 }).translate(0, 0, -depth / 2 + bevel); };

export class Craft {
  constructor() { this.parts = []; this.count = 0; }
  /** look: { c colour, m metal, r rough, w wood grain 0..1, g glow } */
  add(geo, look, M = null) { const g = M ? new THREE.BufferGeometry().copy(geo).applyMatrix4(M) /* clone() would first build a standard box or ball and throw it away */ : geo; if (M && M.determinant() < 0 && g.index) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) [a[i], a[i + 1]] = [a[i + 1], a[i]]; } this.parts.push([g, { c: 0xffffff, m: 0, r: 0.6, w: 0, g: 0, ...look }]); return this; }
  geometry() {
    let nv = 0, ni = 0; for (const [g] of this.parts) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uvs = new Float32Array(nv * 2), col = new Float32Array(nv * 3), lk = new Float32Array(nv * 4), idx = new Uint32Array(ni); let v = 0, i = 0;
    for (const [g, L] of this.parts) { const n = g.attributes.position.count; pos.set(g.attributes.position.array, v * 3); nor.set(g.attributes.normal.array, v * 3); if (g.attributes.uv) uvs.set(g.attributes.uv.array, v * 2); C.set(L.c); for (let k = 0; k < n; k++) { col[(v + k) * 3] = C.r; col[(v + k) * 3 + 1] = C.g; col[(v + k) * 3 + 2] = C.b; lk[(v + k) * 4] = L.m; lk[(v + k) * 4 + 1] = L.r; lk[(v + k) * 4 + 2] = L.w; lk[(v + k) * 4 + 3] = L.g; } if (g.index) { const a = g.index.array; for (let k = 0; k < a.length; k++) idx[i++] = a[k] + v; } else for (let k = 0; k < n; k++) idx[i++] = v + k; v += n; }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); o.setAttribute('uv', new THREE.BufferAttribute(uvs, 2)); o.setAttribute('aCol', new THREE.BufferAttribute(col, 3)); o.setAttribute('aLook', new THREE.BufferAttribute(lk, 4)); o.setIndex(new THREE.BufferAttribute(idx, 1)); o.computeBoundingSphere(); return o;
  }
  mesh(kit, o = {}) { const g = this.geometry(); kit.disposables.push(g); return kit.mesh(g, craftMaterial(kit), o); }
}
/** The one material all crafted objects share. */
export function craftMaterial(kit) {
  if (kit.craftMat) return kit.craftMat; const c = attribute('aCol', 'vec3'), l = attribute('aLook', 'vec4'), p = positionLocal, g = grain(vec2(p.x.mul(0.9).add(p.y.mul(0.35)), p.z.add(p.y.mul(0.8))), float(2)), dust = nse(p.mul(0.9)), spots = nse(p.mul(4.3)), age = smoothstep(0.35, 0.75, spots.mul(0.6).add(dust.mul(0.6)));
  const wood = mix(float(1), g.mul(0.55).add(0.62), l.z), painted = l.x.oneMinus().mul(l.z.oneMinus());
  return (kit.craftMat = kit.mat({ color: c.mul(wood).mul(dust.mul(0.09).add(1)).mul(age.mul(painted).mul(0.14).oneMinus()), metal: l.x, rough: clamp(l.y.add(spots.mul(0.07)).add(age.mul(0.12)), 0.05, 1), coat: l.y.oneMinus().mul(l.x.oneMinus()).mul(0.5), coatRough: 0.2, emissive: c.mul(l.w) }));
}
export const WOOD = { birch: { c: 0xe6c48e, w: 1, r: 0.55 }, oak: { c: 0xb98650, w: 1, r: 0.6 }, cherry: { c: 0xa34c2b, w: 1, r: 0.36 }, walnut: { c: 0x5d3820, w: 1, r: 0.45 }, pine: { c: 0xf0d3a0, w: 1, r: 0.66 } };
export const METAL = { brass: { c: 0xd9a548, m: 1, r: 0.24 }, steel: { c: 0xb9c0c6, m: 1, r: 0.32 }, iron: { c: 0x4b4d50, m: 1, r: 0.5 } };
export const paint = (c, r = 0.38) => ({ c, r });
