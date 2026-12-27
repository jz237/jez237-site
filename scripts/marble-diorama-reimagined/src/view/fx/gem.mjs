// Crystals: a cut stone that is really ray-traced. The view ray is bent into the convex solid, bounces between its
// facets and leaves in three slightly different directions for red, green and blue, so it throws rainbow fire.
import { THREE, U, quality } from '../kit.mjs'; import { byLevel, surround } from '../marble/optics.mjs';
import { Fn, uniform, uniformArray, float, vec2, vec3, vec4, positionLocal, normalLocal, positionWorld, cameraPosition, modelWorldMatrix, modelWorldMatrixInverse, normalize, dot, max, min, mix, clamp, smoothstep, step, exp, abs, select, Loop, int, reflect, uv, length, sin, color, attribute, varying, pow } from 'three/tsl';
const TAU = Math.PI * 2, shared = { planes: null, geometry: null };
/** Convex solid from planes [nx,ny,nz,d]: corner points by brute force, faces by sorting round the normal. */
function solid(planes) {
  const P = [], N = [], det = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]), n = planes.length, X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], E = [];
  for (let i = 0; i < n; i++) { const a = planes[i], pts = []; for (let j = 0; j < n; j++) for (let k = j + 1; k < n; k++) { if (j === i || k === i) continue; const b = planes[j], c = planes[k], D = det(a, b, c); if (Math.abs(D) < 1e-5) continue; const bc = X(b, c), ca = X(c, a), ab = X(a, b), p = [0, 1, 2].map((q) => (a[3] * bc[q] + b[3] * ca[q] + c[3] * ab[q]) / D); if (planes.every((o) => o[0] * p[0] + o[1] * p[1] + o[2] * p[2] <= o[3] + 1e-4) && !pts.some((o) => Math.hypot(o[0] - p[0], o[1] - p[1], o[2] - p[2]) < 1e-3)) pts.push(p); }
    if (pts.length < 3) continue; const c = [0, 1, 2].map((q) => pts.reduce((s, p) => s + p[q], 0) / pts.length), e1 = [pts[0][0] - c[0], pts[0][1] - c[1], pts[0][2] - c[2]], e2 = X(a, e1), at = (p) => { const d = [p[0] - c[0], p[1] - c[1], p[2] - c[2]]; return Math.atan2(d[0] * e2[0] + d[1] * e2[1] + d[2] * e2[2], (d[0] * e1[0] + d[1] * e1[1] + d[2] * e1[2]) * Math.hypot(...a.slice(0, 3))); }; pts.sort((p, q) => at(p) - at(q)); for (let k = 0; k < pts.length; k++) { const q = pts[(k + 1) % pts.length]; P.push(...c, ...pts[k], ...q); for (let r = 0; r < 3; r++) N.push(a[0], a[1], a[2]); E.push(0, 1, 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3)); g.setAttribute('aEdge', new THREE.BufferAttribute(new Float32Array(E), 1)); return g;
}
function cut() { // an elongated brilliant: table, two rows of crown facets, girdle, pavilion
  if (shared.planes) return shared; const L = [], add = (tilt, turn, r, y) => { const n = [Math.cos(turn) * Math.cos(tilt), Math.sin(tilt), Math.sin(turn) * Math.cos(tilt)]; L.push([...n, n[0] * Math.cos(turn) * r + n[1] * y + n[2] * Math.sin(turn) * r]); };
  L.push([0, 1, 0, 0.36]); const m = 6; for (let k = 0; k < m; k++) { const a = (k / m) * TAU; add(0.72, a, 0.36, 0.1); add(1.02, a + TAU / m / 2, 0.25, 0.27); add(0, a, 0.37, 0); add(-0.42, a + TAU / m / 2, 0.385, -0.02); add(-0.62, a, 0.25, -0.24); } shared.planes = L; shared.geometry = solid(L); return shared;
}
export function crystal(kit, { tint = 0x67e6ff, sun } = {}) {
  const { planes, geometry } = cut(), list = uniformArray(planes.map((p) => new THREE.Vector4(...p)), 'vec4'), m = new THREE.MeshPhysicalNodeMaterial(), dir = sun || uniform(new THREE.Vector3(0.4, 0.8, 0.2)), stain = color(tint);
  const trace = (builder, p0, d0, n0, ior) => {
    const p = p0.toVar(), d = d0.refract(n0, float(1 / ior)).toVar(), T = float(1).toVar(), sum = vec3(0).toVar(), run = float(0).toVar(), toWorld = (v) => normalize(modelWorldMatrix.mul(vec4(v, 0)).xyz), see = (v) => surround(builder, positionWorld.y.sub(1), positionWorld, v, float(0.03)).add(vec3(1, 0.96, 0.9).mul(pow(max(dot(v, dir), 0), 60).mul(30)));
    Loop(byLevel(2, 3, 4, 5), () => {
      const t = float(9).toVar(), n = vec3(0, 1, 0).toVar(); Loop(planes.length, ({ i }) => { const q = list.element(i), k = dot(d, q.xyz), s = q.w.sub(dot(p, q.xyz)).div(max(k, 1e-4)), hit = k.greaterThan(1e-4).and(s.lessThan(t)).and(s.greaterThan(1e-4)); n.assign(select(hit, q.xyz, n)); t.assign(select(hit, s, t)); });
      p.addAssign(d.mul(t)); run.addAssign(t); const c = dot(d, n), k = float(1).sub(float(ior * ior).mul(float(1).sub(c.mul(c)))), F = select(k.lessThan(0), float(1), float(0.14).add(float(0.86).mul(pow(float(1).sub(k.max(0).sqrt()), 5)))), out = d.mul(ior).sub(n.mul(c.mul(ior).sub(k.max(0).sqrt())));
      sum.addAssign(see(toWorld(out.add(1e-5))).mul(T).mul(F.oneMinus())); T.mulAssign(F); d.assign(d.sub(n.mul(c.mul(2))));
    });
    return sum.add(see(toWorld(d)).mul(T).mul(0.6)).mul(exp(float(1).sub(stain).mul(run).mul(-0.95)));
  };
  m.colorNode = vec3(0); m.roughnessNode = float(0.03); m.metalnessNode = float(0); m.ior = 2; m.flatShading = false; const edge = varying(attribute('aEdge', 'float'));
  m.emissiveNode = Fn((builder) => { const cam = modelWorldMatrixInverse.mul(vec4(cameraPosition, 1)).xyz, d = normalize(positionLocal.sub(cam)), n = normalize(normalLocal); const c = byLevel(0, 0, 1, 1) ? vec3(trace(builder, positionLocal, d, n, 1.92).r, trace(builder, positionLocal, d, n, 2.02).g, trace(builder, positionLocal, d, n, 2.16).b) : trace(builder, positionLocal, d, n, 2.02); return c.mul(1.4).add(stain.mul(0.2)).add(vec3(0.9, 1, 1).mul(smoothstep(0.965, 1, edge)).mul(0.16)).min(8); })();
  kit.disposables.push(m); kit.finish(m); const o = new THREE.Group(), stone = kit.mesh(geometry, m); stone.renderOrder = 10; /* after the floor it looks through, before the marbles */ o.add(stone);
  // soft halo and a slow four-point glint, drawn as one camera-facing sprite
  const h = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, fog: false }), q = uv().sub(0.5).mul(2), r = length(q), a = sin(U.time.mul(1.7)).mul(0.5).add(0.5), star = exp(abs(q.x).mul(-34)).mul(smoothstep(0.75, 0, abs(q.y))).add(exp(abs(q.y).mul(-34)).mul(smoothstep(0.75, 0, abs(q.x)))).mul(a.pow(6)).mul(1.5), soft = smoothstep(1, 0, r).pow(2.6).mul(a.mul(0.2).add(0.5)); h.colorNode = vec4(stain.mul(soft).add(star), soft.mul(0.45)); h.scaleNode = vec2(2.1); kit.disposables.push(h); const halo = new THREE.Sprite(h); halo.renderOrder = 30; o.add(halo);
  return { object: o, update() {} };
}
