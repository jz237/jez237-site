// The clockmaker's bench: cut plates, wheels, swept tubes, one metal and a way to find room for a big machine. Used by every landmark of the Orrery.
// A vertex colour means: r = polish on a worn edge, g = inlaid light, b = the second matter (enamel, steel, ivory). No three.js import: K.THREE is the same one.
import { hallOf } from '../deep/orrery.js';
export const TAU = Math.PI * 2, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ease = t => { t = cl(t); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
export const BODY = [0, 0, 0], EDGE = [1, 0, 0], LIGHT = [0, 1, 0], SECOND = [0, 0, 1], SECOND_EDGE = [.8, 0, 1];
// In a Fathom the room called hall belongs to the great machine itself: nothing else may stand in it
export const taken = K => { const h = hallOf(K.level), p = K.zone.pos; return !!h && Math.hypot(h.c[0] - p[0], h.c[2] - p[2]) < 6; };
// The best side of the room for something big, `far` metres from the landmark's place: away from every way through, with the most room behind. Points are [out, up, across]
export function berth(K, far, points, { steps = 36, room = 4, like = null } = {}) {
  let best = null; for (let i = 0; i < steps; i++) { const a = i / steps * TAU, c = Math.cos(a), s = Math.sin(a); let lane = 1e9, rock = 1e9; for (const [o, y, q, r = 1] of points) { const x = c * (far + o) - s * q, z = s * (far + o) + c * q; lane = Math.min(lane, K.lane(x, y, z) - r); const w = K.world(x, y, z); rock = Math.min(rock, K.G.world.sd(w.x, w.y, w.z) - r); }
    const score = Math.min(lane - 7, 9) * 1.6 + Math.min(rock - room, 7) + (like === null ? 0 : 1.5 * Math.cos(a - like)); if (!best || score > best.score) best = { a, score, lane, rock }; } return best;
}
// A stand turned by a: its group, and the same turn for solids, targets and lamps. x points away from the middle of the room, z runs across.
export function stand(K, a, far = 0, y = 0) {
  const { THREE } = K, g = new THREE.Group(), c = Math.cos(a), s = Math.sin(a); g.position.set(c * far, y, s * far); g.rotation.y = -a; const p = (x, h, z) => [c * (far + x) - s * z, y + h, s * (far + x) + c * z];
  return { g, a, p, post: (u, v, r, r2) => K.post(p(...u), p(...v), r, r2), ball: (x, h, z, r) => { const b = K.ball(...p(x, h, z), r); b.go = (x, h, z) => b.set(...p(x, h, z)); return b; }, target: (x, h, z, r, o) => K.target(...p(x, h, z), r, o), light: (x, h, z, ...o) => K.light(...p(x, h, z), ...o), fill: (x, h, z, ...o) => K.fill(...p(x, h, z), ...o), world: (x, h, z, out) => K.world(...p(x, h, z), out) };
}
export function bench(K) {
  const { THREE } = K, M = new THREE.Matrix4(), N3 = new THREE.Matrix3(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), E = new THREE.Euler(), A = new THREE.Vector3(), v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), v2 = p => new THREE.Vector2(p[0], p[1]);
  const at = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, k = 1) => { P.set(x, y, z); Q.setFromEuler(E.set(rx, ry, rz)); typeof k === 'number' ? S.set(k, k, k) : S.set(...k); return new THREE.Matrix4().compose(P, Q, S); };
  // joins any number of shapes into one geometry
  class Heap {
    constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
    // c is a colour, or a function (point, normal, u, v) => colour, asked before the shape is moved into place
    add(geo, m = null, c = BODY) {
      const g = geo, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, b = this.p.length / 3; if (m) N3.getNormalMatrix(m); const f = typeof c === 'function';
      for (let i = 0; i < p.count; i++) { P.fromBufferAttribute(p, i); A.fromBufferAttribute(n, i); const uu = u ? u.getX(i) : 0, vv = u ? u.getY(i) : 0, k = f ? c(P, A, uu, vv) : c; this.c.push(k[0], k[1], k[2]); if (m) { P.applyMatrix4(m); A.applyMatrix3(N3).normalize(); } this.p.push(P.x, P.y, P.z); this.n.push(A.x, A.y, A.z); this.u.push(uu, vv); }
      if (g.index) for (const i of g.index.array) this.i.push(b + i); else for (let i = 0; i < p.count; i++) this.i.push(b + i); if (!g.keep) g.dispose(); return this;
    }
    geo() { const g = new THREE.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); f('position', this.p, 3); f('normal', this.n, 3); f('uv', this.u, 2); f('color', this.c, 3); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
  }
  // faces of a bevel are worn bright: used on anything cut from a plate that lies in the xy plane
  const worn = (flat = BODY, side = BODY) => (p, n) => { const z = Math.abs(n.z); return z > .95 ? flat : z > .2 ? EDGE : side; };
  const arc = (r, n, a0 = 0, a1 = TAU) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * i / (a1 - a0 >= TAU - 1e-6 ? n : n - 1); return [Math.cos(a) * r, Math.sin(a) * r]; });
  const plate = (out, holes = [], depth = 1, bev = .12) => { const s = new THREE.Shape(out.map(v2)); for (const h of holes) s.holes.push(new THREE.Path(h.map(v2))); return new THREE.ExtrudeGeometry(s, { depth: Math.max(.02, depth - bev * 2), bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 1, curveSegments: 1 }).translate(0, 0, -depth / 2 + bev); };
  const spur = (n, r0, r1, lean = 0) => Array.from({ length: n * 4 }, (_, i) => { const a = ((i >> 2) + [.0, .16 + lean, .36 + lean, .52][i % 4]) / n * TAU, r = i % 4 === 1 || i % 4 === 2 ? r1 : r0; return [Math.cos(a) * r, Math.sin(a) * r]; });
  // raked teeth that only let time through one way
  const hook = (n, r0, r1) => { const o = []; for (let i = 0; i < n; i++) for (const [f, k] of [[0, 0], [.35, .1], [.66, .42], [.88, 1], [.95, 1], [.86, .4], [.88, 0]]) { const a = (i + f) / n * TAU, r = r0 + (r1 - r0) * k; o.push([Math.cos(a) * r, Math.sin(a) * r]); } return o; };
  const windows = (n, r0, r1, web = .16) => Array.from({ length: n }, (_, i) => { const a0 = (i + web / 2) / n * TAU, a1 = (i + 1 - web / 2) / n * TAU, w = (a1 - a0) * .10; return [...arc(r1, 9, a0, a1), ...arc(r0, 5, a0 + w, a1 - w).reverse()]; });
  // a wheel: toothed plate with windows cut in it, a raised rim and a turned hub. Lies in the xy plane
  const wheel = (h, m, { n = 40, r = 5, tooth = .5, depth = .8, spokes = 6, hub = .16, rim = .78, rake = false, light = true } = {}) => { h.add(plate(rake ? hook(n, r - tooth, r) : spur(n, r - tooth, r), windows(spokes, r * (hub + .10), r * rim), depth, Math.min(.12, depth * .2)), m, worn()); const T = at(0, 0, 0, Math.PI / 2), mm = m ? m.clone().multiply(T) : T; h.add(lathe([[0, -depth * 1.3], [r * hub * .6, -depth * 1.3], [r * hub * .7, -depth * .9], [r * hub, -depth * .8], [r * hub * 1.05, 0], [r * hub, depth * .8], [r * hub * .7, depth * .9], [r * hub * .6, depth * 1.3], [0, depth * 1.3]], 20), mm, (p, k) => Math.abs(k.y) > .3 && Math.abs(k.y) < .97 ? EDGE : BODY); if (light) for (const q of [1, -1]) h.add(new THREE.TorusGeometry(r * (rim + .045), r * .009, 5, 48), m ? m.clone().multiply(at(0, 0, q * depth * .5)) : at(0, 0, q * depth * .5), LIGHT); return h; };
  // turned on a lathe: [radius, height] from the bottom up, sharp where the profile turns
  const lathe = (prof, n = 32, soft = false) => { const g = new THREE.LatheGeometry(prof.map(v2), n); if (soft) return g; const f = g.toNonIndexed(); g.dispose(); const pos = f.attributes.position, nor = f.attributes.normal; // smooth round the axis, sharp along it
    for (let i = 0; i < pos.count; i += 6) { let nr = 0, ny = 0; for (const [a, b, c] of [[0, 1, 2], [3, 4, 5]]) { const A1 = v3().fromBufferAttribute(pos, i + a), B1 = v3().fromBufferAttribute(pos, i + b), C1 = v3().fromBufferAttribute(pos, i + c), k = B1.clone().sub(A1).cross(C1.clone().sub(A1)), mid = A1.add(B1).add(C1); const l = Math.hypot(mid.x, mid.z) || 1; nr += (k.x * mid.x + k.z * mid.z) / l; ny += k.y; } const l = Math.hypot(nr, ny) || 1; nr /= l; ny /= l; for (let j = 0; j < 6; j++) { const x = pos.getX(i + j), z = pos.getZ(i + j), q = Math.hypot(x, z); if (q < 1e-4) nor.setXYZ(i + j, 0, ny < 0 ? -1 : 1, 0); else nor.setXYZ(i + j, x / q * nr, ny, z / q * nr); } } return f; };
  const tube = (pts, r, seg = 24, rad = 8, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => v3(...p)), closed), seg, r, rad, closed);
  // a tube whose thickness follows r(t), and which may be flattened
  const horn = (pts, r, seg = 20, rad = 8, flat = 1) => { const g = tube(pts, 1, seg, rad), c = new THREE.CatmullRomCurve3(pts.map(p => v3(...p))), p = g.attributes.position; for (let i = 0; i <= seg; i++) { c.getPointAt(i / seg, A); const k = r(i / seg); for (let j = 0; j <= rad; j++) { const q = i * (rad + 1) + j; P.fromBufferAttribute(p, q).sub(A); P.multiplyScalar(k); if (flat !== 1) P.y *= flat; p.setXYZ(q, A.x + P.x, A.y + P.y, A.z + P.z); } } g.computeVertexNormals(); return g; };
  const box = (x, y, z, bev = .1) => plate([[-x / 2, -y / 2], [x / 2, -y / 2], [x / 2, y / 2], [-x / 2, y / 2]], [], z, bev);
  return { v3, at, Heap, worn, arc, plate, spur, hook, windows, wheel, lathe, tube, horn, box, ring: (r, t, n = 64, k = 8) => new THREE.TorusGeometry(r, t, k, n), turned: (p, n) => Math.abs(n.y) > .28 && Math.abs(n.y) < .96 ? EDGE : BODY };
}
// The metal: brass or whatever `base` says, gone dull and stained in the hollows, bright where hands and teeth have rubbed it; b = the second matter; g = light let into it.
// `lit` is a uniform: brass.uniforms.uLit.value. extra is GLSL run at the end, with s, P (the piece's own metres), worn, dirt in scope.
export const brass = (K, key, { base = [.80, .52, .22], patina = [.07, .22, .19], second = [.55, .58, .62], secondMetal = 1, light = [1, .7, .35], age = .5, rough = .26, extra = '', head = '', uniforms = {}, uniformsGLSL = '', attributes = '', varyings = '', vertex = '' } = {}) => K.mat(key, () => K.gfx.gMaterial({ name: 'orrery-' + key, side: K.THREE.DoubleSide, defines: { HAS_COLOR: 1 }, attributes, varyings, vertex, head,
  uniformsGLSL: 'uniform vec3 uA,uB,uC,uL; uniform vec4 uK; uniform float uLit;' + uniformsGLSL, uniforms: { uA: new K.THREE.Color(...base), uB: new K.THREE.Color(...patina), uC: new K.THREE.Color(...second), uL: new K.THREE.Color(...light), uK: new K.THREE.Vector4(age, rough, secondMetal, 0), uLit: 1, ...uniforms }, surface: /* glsl */`
vec3 P=vObj,n=s.normal; float g=vfbm(P*.33+vSeed*9.),f=vnoise(P*2.3),fine=vnoise(P*9.),worn=sat(vCol.r),drip=vnoise(vec3(P.x*1.3,P.y*.16,P.z*1.3)+3.);
float dirt=smoothstep(.40,.64,g*.72+drip*.30+uK.x*.45-.26+(f-.5)*.18)*(1.-.92*worn); vec3 m0=mix(uA*(.62+.46*f),uC*(.70+.4*g),sat(vCol.b)); float mt=mix(1.,uK.z,sat(vCol.b));
s.albedo=mix(m0,uB*(.55+.9*g)*(.8+.4*fine),dirt); s.metal=(1.-dirt*.94)*mt; s.rough=mix(uK.y+.16*(f-.5)+.05*fine,.84,dirt); s.albedo=mix(s.albedo,m0*1.3+.03,worn*.8*(.5+.5*fine)); s.rough=mix(s.rough,.17,worn*.6);
s.normal=normalize(n+(vec3(f,vnoise(P*2.3+5.),vnoise(P*2.3+11.))-.5)*.10+(vec3(fine,vnoise(P*9.+5.),vnoise(P*9.+11.))-.5)*.07);
{float k=sat(vCol.g); if(k>.01){float e=pow(sat(abs(dot(n,V))),1.2); s.albedo=mix(s.albedo,uL*.12,k); s.metal*=1.-k; s.rough=mix(s.rough,.15,k); s.emissive+=mix(uL,vec3(1.),.22*e)*k*uLit*(.5+1.1*e)*(.75+.5*uBeat);}}
${extra}` }));
