// What the living things are made with: one shared painted material, and instances that are moved by hand every frame.
import { THREE } from '../../view/kit.mjs'; import { attribute, clamp, float } from 'three/tsl';
export { Craft, at, box, cyl, ball, lathe, tube, plate, WOOD, METAL, paint } from '../workbench/craft.mjs';
/** For geometry from a Craft. No see-through window: whatever moves here keeps clear of the marble by itself. */
export const tin = (kit) => { if (kit.livingTin) return kit.livingTin; const c = attribute('aCol', 'vec3'), l = attribute('aLook', 'vec4'); return (kit.livingTin = kit.mat({ color: c, metal: l.x, rough: clamp(l.y, 0.05, 1), coat: float(1).sub(l.x).mul(float(1).sub(l.y)).mul(0.8), coatRough: 0.12, emissive: c.mul(l.w), xray: false })); };
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
/** Some of a shape, all out of sight until put() says where. */
export class Many {
  constructor(kit, geometry, material, n, { cast = true, receive = true, shade = null } = {}) { const o = (this.object = new THREE.InstancedMesh(geometry, material, n)); o.frustumCulled = false; o.castShadow = cast; o.receiveShadow = receive; kit.disposables.push(o, geometry); M.makeScale(0, 0, 0); for (let i = 0; i < n; i++) o.setMatrixAt(i, M); this.n = n; if (cast && shade) this.shade = kit.shadeWith(o, shade); }
  /** Draw only the first k: the rest are away. */
  only(k) { this.object.count = k; if (this.shade) this.shade.count = k; }
  /** Turned by yaw, then pitch (nose up along +x), then roll. */
  put(i, x, y, z, yaw = 0, pitch = 0, roll = 0, s = 1, sy = s, sz = s) { this.object.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(roll, yaw, pitch, 'YZX')), S.set(s, sy, sz))); }
  matrix(i, m) { this.object.setMatrixAt(i, m); }
  done() { this.object.instanceMatrix.needsUpdate = true; }
}
export const ease = (x) => { x = Math.min(1, Math.max(0, x)); return 1 - (1 - x) ** 3; };
/** Out past the mark and back to it, like something on a spring. */
export const spring = (x) => { x = Math.max(0, x); return 1 - Math.exp(-5.5 * x) * Math.cos(x * 11); };
export const TAU = Math.PI * 2;
/** The place a marble comes home to: centre, the height of the floor (or the rim of a bowl) round it, and how wide that opening is. */
export function finishOf(course, S) {
  const g = course.goal.box, x = g.x + g.w / 2, z = g.z + g.d / 2, ring = (r) => { let low = 1e9; for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; let y = -1e9; for (const v of S.under(x + Math.cos(a) * r, z + Math.sin(a) * r)) if (v < g.y + 7) y = Math.max(y, v); low = Math.min(low, y); } return low; };
  let y = -1e9, r = Math.max(g.w, g.d) / 2; for (let q = 1; q < 6.5; q += 0.5) { const h = ring(q); if (h > y + 0.3) { y = h; r = Math.max(Math.max(g.w, g.d) / 2, q); } } return { x, z, y: y > -1e8 ? y : g.y, r };
}
/** What stands above the water, cell by cell: near(x, z, r) tells whether any of it is closer than r. */
export function shores(course, more = []) {
  const cells = new Set(), put = (x, z) => cells.add(x * 4096 + z); for (const s of course.statics) { if (s.mat === 'seabed' || s.kind === 'ghost') continue; const P = s.positions, I = s.indices; for (let k = 0; k < I.length; k += 3) { const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3; for (let x = Math.floor(Math.min(P[a], P[b], P[c])); x <= Math.max(P[a], P[b], P[c]); x++) for (let z = Math.floor(Math.min(P[a + 2], P[b + 2], P[c + 2])); z <= Math.max(P[a + 2], P[b + 2], P[c + 2]); z++) put(x, z); } }
  for (const m of [...course.movers.map((m) => [m.pos[0], m.pos[2], 2]), ...more]) for (let x = -m[2]; x <= m[2]; x++) for (let z = -m[2]; z <= m[2]; z++) put(Math.floor(m[0]) + x, Math.floor(m[1]) + z);
  return (x, z, r) => { for (let i = -Math.ceil(r); i <= r; i++) for (let j = -Math.ceil(r); j <= r; j++) if (i * i + j * j <= r * r + 0.5 && cells.has(Math.floor(x + i) * 4096 + Math.floor(z + j))) return true; return false; };
}
/** Looks for a straight way through open air that crosses the picture h below marble m: w gets a middle x, y, z and a heading dx, dz.
    Nothing stands at that height for `from` units before the middle and `to` behind it, and no floor lies below that it could cover. */
export function flight(S, R, w, m, low, { from, to, h0 = 6, h1 = 17, wide = 2.6, tries = 24 }) {
  const up = wide + 1; for (let k = 0; k < tries; k++) {
    const h = h0 + R() * (h1 - h0), a = -Math.PI / 4 + (R() - 0.5) * 1.5 + (R() < 0.5 ? Math.PI : 0), off = (R() - 0.5) * 12, dx = Math.cos(a), dz = Math.sin(a), x = m[0] - h * 0.81 - dz * off, y = m[1] - h, z = m[2] - h * 0.81 + dx * off; let ok = y > low;
    for (let d = -from; ok && d <= to; d += 2.5) for (let i = -1; ok && i <= 1; i++) for (let j = -1; ok && j <= 1; j++) { const l = S.under(x + dx * d + i * wide, z + dz * d + j * wide); for (let q = 0; q < l.length; q++) if (l[q] < y + up) ok = false; }
    if (ok) { w.x = x; w.y = y; w.z = z; w.dx = dx; w.dz = dz; return true; }
  } return false;
}
