// A ball that really breaks: the sphere is cut once into about forty convex splinters that fit together exactly.
// Each death launches them; the vertex shader flies, tumbles and bounces every piece on its own.
import { THREE, U } from '../kit.mjs';
import { attribute, uniform, float, vec3, vec4, positionGeometry, normalGeometry, normalize, cross, dot, cos, sin, exp, max, min, step, smoothstep, clamp, mix, length, fract, varying, transformNormalToView, abs, select, positionViewDirection, normalView, viewportTexture, screenUV, vec2 } from 'three/tsl';
import { rng } from '../../sim/math.mjs'; import { bounceHeight } from './particles.mjs'; import { BallMaterial, R } from '../marble/optics.mjs'; import { solidLook } from '../marble/types.mjs';
let cached = null; const shotFrame = viewportTexture();
/** Voronoi cells of a ball as polygons: clip a box by every bisector and by planes that approximate the sphere. */
function splinters(count = 40) {
  if (cached) return cached; const rand = rng('splinters'), sites = [], shell = [], P = [], N = [], C = [], H = [];
  for (let i = 0; i < count; i++) { const y = 1 - (2 * (i + 0.5)) / count, a = i * 2.39996, r = Math.sqrt(1 - y * y), k = i % 4 === 0 ? 0.35 + rand() * 0.2 : 0.72 + rand() * 0.25; sites.push([(Math.cos(a) * r + (rand() - 0.5) * 0.35) * k * R, (y + (rand() - 0.5) * 0.35) * k * R, (Math.sin(a) * r + (rand() - 0.5) * 0.35) * k * R]); }
  for (let i = 0; i < 220; i++) { const y = 1 - (2 * (i + 0.5)) / 220, a = i * 2.39996, r = Math.sqrt(1 - y * y); shell.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
  const D = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], S = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], nrm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
  const box = () => { const s = R * 1.1, f = []; for (const ax of [0, 1, 2]) for (const sg of [-1, 1]) { const u = (ax + 1) % 3, v = (ax + 2) % 3, q = [[-s, -s], [s, -s], [s, s], [-s, s]].map(([a, b]) => { const p = [0, 0, 0]; p[ax] = sg * s; p[u] = a; p[v] = b; return p; }); f.push({ pts: sg > 0 ? q : q.reverse(), n: [0, 1, 2].map((k) => (k === ax ? sg : 0)), cut: 1 }); } return f; };
  const clip = (faces, n, d, cut) => { // keep dot(n,p) <= d
    const out = [], rim = []; let any = false; for (const f of faces) { const q = []; for (let k = 0; k < f.pts.length; k++) { const a = f.pts[k], b = f.pts[(k + 1) % f.pts.length], da = D(n, a) - d, db = D(n, b) - d; if (da <= 1e-9) q.push(a); if ((da < -1e-9 && db > 1e-9) || (da > 1e-9 && db < -1e-9)) { const t = da / (da - db), p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; q.push(p); rim.push(p); any = true; } } if (q.length > 2) out.push({ ...f, pts: q }); }
    if (any && rim.length > 2) { const c = [0, 1, 2].map((k) => rim.reduce((s, p) => s + p[k], 0) / rim.length), e1 = nrm(S(rim[0], c)), e2 = X(n, e1); rim.sort((a, b) => Math.atan2(D(S(a, c), e2), D(S(a, c), e1)) - Math.atan2(D(S(b, c), e2), D(S(b, c), e1))); out.push({ pts: rim, n, cut }); } return out; };
  sites.forEach((s, i) => { let f = box(); sites.forEach((o, j) => { if (i === j) return; const n = nrm(S(o, s)), m = [0, 1, 2].map((k) => (o[k] + s[k]) / 2); f = clip(f, n, D(n, m), 1); }); for (const n of shell) f = clip(f, n, R * 0.992, 0); if (!f.length) return;
    const c = [0, 0, 0]; let q = 0; for (const a of f) for (const p of a.pts) { c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; q++; } for (let k = 0; k < 3; k++) c[k] /= q; const h = [rand(), rand(), rand(), rand()];
    for (const a of f) for (let k = 1; k < a.pts.length - 1; k++) { const tri = [a.pts[0], a.pts[k], a.pts[k + 1]]; if (D(X(S(tri[1], tri[0]), S(tri[2], tri[0])), a.n) < 0) tri.reverse(); for (const p of tri) { P.push(...p); N.push(...(a.cut ? a.n : nrm(p))); C.push(...c, a.cut); H.push(...h); } } });
  const g = new THREE.BufferGeometry(), A = (k, a, n) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n)); A('position', P, 3); A('normal', N, 3); A('aPiece', C, 4); A('aRand', H, 4); return (cached = g);
}
export class Shatter {
  constructor(kit, { type, tint }) {
    const o = (this.u = { pos: uniform(new THREE.Vector3()), quat: uniform(new THREE.Vector4(0, 0, 0, 1)), vel: uniform(new THREE.Vector3()), t0: uniform(-1e3), ground: uniform(-1e4), power: uniform(5), life: uniform(1.5) }); const piece = attribute('aPiece', 'vec4'), rnd = attribute('aRand', 'vec4');
    const rq = (v) => v.add(cross(o.quat.xyz, cross(o.quat.xyz, v).add(v.mul(o.quat.w))).mul(2)), t = max(U.time.sub(o.t0), 0), c = rq(piece.xyz), out = normalize(c.add(0.0001)), v0 = o.vel.mul(rnd.x.mul(0.3).add(0.22)).add(out.mul(o.power).mul(rnd.y.mul(0.9).add(0.45))).add(vec3(0, rnd.z.mul(3.2).add(1.2), 0)), ds = float(1).sub(exp(t.mul(-1.4))).div(1.4), w = o.pos.add(c), y = bounceHeight(w.y, v0.y, float(24), o.ground.add(rnd.w.mul(0.05).add(0.05)), t, float(0.38));
    const axis = normalize(rnd.xyz.sub(0.5).add(0.001)), ang = rnd.w.mul(26).add(6).mul(float(1).sub(exp(t.mul(-1.3)))), spin = (v) => { const cs = cos(ang), sn = sin(ang); return v.mul(cs).add(cross(axis, v).mul(sn)).add(axis.mul(dot(axis, v)).mul(float(1).sub(cs))); };
    const left = smoothstep(1, 0.72, t.div(o.life).add(rnd.x.mul(0.18))), place = vec3(w.x.add(v0.x.mul(ds)), y, w.z.add(v0.z.mul(ds))).add(spin(rq(positionGeometry.sub(piece.xyz))).mul(left)), n = spin(rq(normalGeometry));
    const look = solidLook(type, tint, positionGeometry, varying(piece.w)), m = new THREE.MeshPhysicalNodeMaterial(); m.positionNode = place; m.normalNode = normalize(transformNormalToView(varying(n))); m.colorNode = look.color; m.roughnessNode = float(look.rough); m.metalnessNode = float(look.metal || 0); m.clearcoatNode = float(look.coat ?? 0.6); m.clearcoatRoughnessNode = float(0.04);
    if (look.clear) { // real glass: bend what is behind each splinter, stained by its colour, with bright edges
      const nv = normalView, rim = float(1).sub(abs(dot(nv, positionViewDirection))), see = shotFrame.sample(screenUV.add(vec2(nv.x, nv.y.negate()).mul(vec2(0.035, 0.05)))).level(0).rgb.min(4); m.colorNode = look.color.mul(look.clear.oneMinus()); m.emissiveNode = see.mul(mix(look.stain, vec3(1), rim.mul(0.5))).mul(look.clear).add(look.stain.mul(rim.pow(2)).mul(0.5)); } this.mesh = new THREE.Mesh(splinters(), m); this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.mesh.renderOrder = 24; this.mat = m; this.warm = 0;
  }
  fire(pos, quat, vel, ground, power = 5, life = 1.5) { const u = this.u; u.pos.value.set(pos[0], pos[1], pos[2]); u.quat.value.copy(quat); u.vel.value.set(vel[0], vel[1], vel[2]); u.t0.value = U.time.value; u.ground.value = ground; u.power.value = power; u.life.value = life; }
  update() { this.mesh.visible = ++this.warm < 4 || U.time.value - this.u.t0.value < this.u.life.value; }
  dispose() { this.mat.dispose(); }
}
