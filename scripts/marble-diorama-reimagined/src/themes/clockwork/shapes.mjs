// Geometry for gears, wire trees, turned columns and other watch parts.
import { THREE } from '../../view/kit.mjs';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, TAU, lerp, clamp } from '../../sim/math.mjs';
export const V3 = THREE.Vector3;
export const merge = (list) => { const L = list.map((g) => { let q = g.index ? g.toNonIndexed() : g; q = q === g ? g.clone() : q; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); if (!q.attributes.uv) q.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(q.attributes.position.count * 2), 2)); return q; }); return mergeGeometries(L); };
export const at = (g, x = 0, y = 0, z = 0) => g.translate(x, y, z);
export const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
export const cyl = (r, h, s = 32, r2 = r) => new THREE.CylinderGeometry(r2, r, h, s);
export const lathe = (pts, s = 40) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), s);

/** Outline of a wheel with cycloidal clock teeth. */
export function gearShape(r, teeth, { depth = null, root = null, plain = false } = {}) {
  const s = new THREE.Shape(), d = depth ?? Math.min(r * 0.12, (TAU * r / teeth) * 0.55), ri = root ?? r - d, p = TAU / teeth;
  for (let k = 0; k < teeth; k++) { const a = k * p, P = (t, q) => [Math.cos(a + t * p) * q, Math.sin(a + t * p) * q]; const pts = [P(-0.28, ri), P(-0.24, ri + d * 0.45), P(-0.17, ri + d * 0.8), P(-0.05, r), P(0.05, r), P(0.17, ri + d * 0.8), P(0.24, ri + d * 0.45), P(0.28, ri)].filter((_, i) => !plain || i % 7 === 0 || i === 3 || i === 4); pts.forEach((q, i) => (k === 0 && i === 0 ? s.moveTo(...q) : s.lineTo(...q))); }
  s.closePath(); return s;
}
const circlePath = (x, y, r, n = 20) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, TAU, true); return p; };
/** Spoked wheel lying flat (axis y), centred on its mid-plane. */
export function wheelGeometry({ r, teeth, h = 0.3, spokes = 5, rim = null, hub = null, bore = 0, bevel = 0.03, curve = 8, solid = false, spokeW = null, plain = false }) {
  const s = gearShape(r, teeth, { plain }), R = rim ?? r * 0.8, H = hub ?? r * 0.24, w = (spokeW ?? r * 0.09);
  if (!solid) for (let k = 0; k < spokes; k++) { // windows between spokes, with rounded corners
    const a0 = (k / spokes) * TAU, a1 = ((k + 1) / spokes) * TAU, p = new THREE.Path(), i0 = a0 + w / H, i1 = a1 - w / H, o0 = a0 + (w * 0.62) / R, o1 = a1 - (w * 0.62) / R, n = curve; const pts = [];
    for (let j = 0; j <= n; j++) { const a = lerp(o0, o1, j / n); pts.push([Math.cos(a) * R, Math.sin(a) * R]); } if (i1 > i0) for (let j = 0; j <= 3; j++) { const a = lerp(i1, i0, j / 3); pts.push([Math.cos(a) * H, Math.sin(a) * H]); } else pts.push([Math.cos((a0 + a1) / 2) * H * 1.4, Math.sin((a0 + a1) / 2) * H * 1.4]);
    pts.reverse().forEach((q, j) => (j ? p.lineTo(...q) : p.moveTo(...q))); p.closePath(); s.holes.push(p); }
  if (bore) s.holes.push(circlePath(0, 0, bore));
  return new THREE.ExtrudeGeometry(s, { depth: h - bevel * 2, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelOffset: -bevel * 0.8, bevelSegments: 1, curveSegments: 10 }).translate(0, 0, -h / 2 + bevel).rotateX(-Math.PI / 2);
}
/** Extruded plate from an outline, lying flat with its top at y=0. */
export function plateGeometry(shape, h, bevel = 0.12, seg = 2) { return new THREE.ExtrudeGeometry(shape, { depth: h - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: seg, curveSegments: 40 }).rotateX(-Math.PI / 2).translate(0, -h + bevel, 0); }
/** Turned column of unit height, radius about 1, to be scaled. */
export const columnGeometry = () => lathe([[0, 0], [1.5, 0], [1.5, 0.02], [1.25, 0.035], [1.25, 0.05], [1, 0.07], [0.82, 0.12], [0.74, 0.3], [0.72, 0.5], [0.74, 0.7], [0.82, 0.88], [1, 0.93], [1.25, 0.945], [1.25, 0.96], [1.5, 0.98], [1.5, 1], [0, 1]], 28);
export function tube(points, r, seg = 40, radial = 8, closed = false) { return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new V3(...p)), closed), seg, r, radial, closed); }

/** Wire tree: every wire runs from a root through the twisted trunk to its own twig, as model-makers do it. */
export function wireTree(seed, { height = 8, tips = 15, spread = 3.4, fine = 3 } = {}) {
  const R = rng(seed), wires = [], shades = [], leaves = [], fruit = [], lean = [(R() - 0.5) * 0.9, (R() - 0.5) * 0.9], groups = 4 + Math.floor(R() * 2), split = 0.34 + R() * 0.08, main = Array.from({ length: groups }, (_, g) => { const a = (g / groups) * TAU + R() * 0.7, q = 0.62 + R() * 0.4; return { a, q, y: height * (0.62 + R() * 0.22) }; });
  const trunk = (t) => [lean[0] * t * t * height * 0.18 + Math.sin(t * 5 + seed) * 0.12, t * height, lean[1] * t * t * height * 0.18 + Math.cos(t * 4 + seed) * 0.12];
  for (let i = 0; i < tips; i++) {
    const g = main[i % groups], a = g.a + (R() - 0.5) * 1.2, reach = spread * (0.55 + R() * 0.5), end = [Math.cos(a) * reach + lean[0], g.y + (R() - 0.25) * height * 0.34, Math.sin(a) * reach + lean[1]], root = (i / tips) * TAU + R() * 0.4, pts = [], n = 22, tw = 7.5, fork = trunk(split + (i % 3) * 0.03), mid = [lerp(fork[0], Math.cos(g.a) * spread * g.q * 0.55, 0.8), lerp(fork[1], g.y, 0.62), lerp(fork[2], Math.sin(g.a) * spread * g.q * 0.55, 0.8)];
    for (let k = 0; k <= n; k++) { const t = k / n; let p; if (t < 0.42) { const s = t / 0.42, c = trunk(s * split), flare = Math.max(0, 1 - s * 4.5) ** 2, rr = 0.19 * Math.sqrt(tips / 12) * (1 - s * 0.25) + flare * 1.15, w = root + s * tw * (1 - flare * 0.4); p = [c[0] + Math.cos(w) * rr, Math.max(0.03, c[1] - flare * 0.1), c[2] + Math.sin(w) * rr]; } else { const s = Math.min(1, (t - 0.42) / 0.58), u = 1 - s, w = root + tw + s * 9, rr = 0.15 * (1 - s) ** 1.5, c = [0, 1, 2].map((j) => u * u * fork[j] + 2 * u * s * mid[j] + s * s * end[j]); p = [c[0] + Math.cos(w) * rr, c[1] + s * (1 - s) * 0.3, c[2] + Math.sin(w) * rr]; } pts.push(p); }
    wires.push(tube(pts, 0.062, [14, 14, 18, n][+fine], fine > 2 ? 4 : 3)); shades.push(tube(pts, 0.066, 10, 3)); const m = 46;
    for (let k = 0; k < m; k++) { const t = 0.62 + R() * 0.4, j = Math.min(n, Math.floor(t * n)), b = pts[j], q = R() * TAU, h = (R() - 0.35) * 1.5, rr = Math.sqrt(R()) * 1.25; leaves.push([b[0] + Math.cos(q) * rr, b[1] + h * 0.75, b[2] + Math.sin(q) * rr, R(), R(), R()]); }
    if (i % 3 === 0) fruit.push([end[0] + (R() - 0.5), end[1] - 0.55 - R() * 0.3, end[2] + (R() - 0.5)]);
  }
  return { wires: merge(wires), shade: merge(shades), leaves, fruit };
}
/** A folded, slightly curled leaf about one unit long lying in xz. */
export function leafGeometry(fine = true) {
  const p = [], n = fine ? 4 : 2, w = fine ? [0.04, 0.3, 0.36, 0.2, 0] : [0, 0.36, 0], idx = []; for (let k = 0; k <= n; k++) { const z = k / n - 0.5, y = Math.sin(k / n * 2.6) * 0.16; p.push(-w[k], y + w[k] * 0.42, z, 0, y, z, w[k], y + w[k] * 0.42, z); if (k < n) { const a = k * 3; if (w[k]) idx.push(a, a + 3, a + 1, a + 1, a + 4, a + 2); if (w[k + 1]) idx.push(a + 1, a + 3, a + 4, a + 2, a + 4, a + 5); /* a pointed end needs only half of them */ } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(p.flatMap((_, i) => (i % 3 === 0 ? [p[i] + 0.5, p[i + 2] + 0.5] : [])), 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** All that is left of a leaf in its shadow: a flat lozenge. */
export const leafShade = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.02, -0.5, -0.35, 0.28, 0, 0, 0.07, 0.5, 0.35, 0.28, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0.5, 0, 0.15, 0.5, 0.5, 1, 0.85, 0.5], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
/** Moulding swept round a closed outline of [x,z] points (clockwise or not), y = its top. profile: [out, down] pairs. */
export function moulding(outline, y, profile) {
  const n = outline.length, pos = [], nor = [], uvs = [], idx = []; let area = 0; for (let k = 0; k < n; k++) { const a = outline[k], b = outline[(k + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; } const s = area > 0 ? 1 : -1; let run = 0;
  const off = outline.map((p, k) => { const a = outline[(k + n - 1) % n], b = outline[(k + 1) % n], d1 = nrm(p[0] - a[0], p[1] - a[1]), d2 = nrm(b[0] - p[0], b[1] - p[1]), n1 = [d1[1] * s, -d1[0] * s], n2 = [d2[1] * s, -d2[0] * s], m = nrm(n1[0] + n2[0], n1[1] + n2[1]), q = 1 / Math.max(0.5, m[0] * n1[0] + m[1] * n1[1]); return [m[0] * q, m[1] * q]; });
  for (let k = 0; k < n; k++) { const a = outline[k], b = outline[(k + 1) % n], oa = off[k], ob = off[(k + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-4) continue; const t = nrm(b[0] - a[0], b[1] - a[1]), on = [t[1] * s, -t[0] * s];
    for (let j = 0; j < profile.length - 1; j++) { const [o0, d0] = profile[j], [o1, d1] = profile[j + 1], ny = o1 - o0, no = d1 - d0, l = Math.hypot(ny, no) || 1, N = [on[0] * no / l, ny / l, on[1] * no / l], i = pos.length / 3, q = (p, o, out, dn) => pos.push(p[0] + o[0] * out, y - dn, p[1] + o[1] * out); q(a, oa, o0, d0); q(b, ob, o0, d0); q(b, ob, o1, d1); q(a, oa, o1, d1); for (let e = 0; e < 4; e++) nor.push(...N); uvs.push(run, d0, run + L, d0, run + L, d1, run, d1); const flip = s > 0; flip ? idx.push(i, i + 1, i + 2, i, i + 2, i + 3) : idx.push(i, i + 2, i + 1, i, i + 3, i + 2); } run += L; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); fixWinding(g); return g;
}
const nrm = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
function fixWinding(g) { const I = g.index.array, P = g.attributes.position, N = g.attributes.normal, a = new V3(), b = new V3(), c = new V3(), n = new V3(); for (let k = 0; k < I.length; k += 3) { a.fromBufferAttribute(P, I[k]); b.fromBufferAttribute(P, I[k + 1]); c.fromBufferAttribute(P, I[k + 2]); n.fromBufferAttribute(N, I[k]); if (b.sub(a).cross(c.sub(a)).dot(n) < 0) { const t = I[k + 1]; I[k + 1] = I[k + 2]; I[k + 2] = t; } } }
export { clamp };
