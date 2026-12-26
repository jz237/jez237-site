// Finery for the moving parts of generated courses: the plain collision shape plus trim, inlays, hubs and bands in the
// world's own metals. Nothing here rises where a marble rolls; inlays sit two hundredths above the surface.
import { THREE, U } from '../view/kit.mjs'; import { sin, uv, vec3, color, mix, smoothstep, abs, fract, positionLocal, mx_fractal_noise_float } from 'three/tsl';
import { shapeMesh } from '../sim/shapes.mjs';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const H = Math.PI / 2, TAU = Math.PI * 2;
const TINT = { // body, trim (metal?), inlay, second inlay, planet
  workbench: [0xd9a860, [0xc79445, 1], 0xb4402c, 0x33658c, [0x2c5a78, 0xe0c890, 0xb9482e]], clockwork: [0xb88238, [0x2f5fb0, 1], 0x4a2b14, 0xb0203a, [0x7a4a18, 0xe8b860, 0x2f5fb0]], porcelain: [0xe8ecec, [0xe3aa45, 1], 0x1d3f9c, 0x8fb2e0, [0xe8ecec, 0x2348a4, 0x9db9df]],
  papersky: [0xfff2dc, [0xd23a2c, 0], 0x2f8f8e, 0xe9ab3c, [0xf6bf8a, 0xe8694a, 0x6f3f63]], sweetshop: [0xffe9ec, [0xff5f8f, 0], 0x55c9b8, 0x8c5bf0, [0xfff0d8, 0xff7fa8, 0x8c5bf0]], starglass: [0x16224e, [0xe0b060, 1], 0x4fd0f0, 0x9a6cff, [0x0b1a3a, 0x3fa7d8, 0xe8d0ff]],
};
function set(kit, id) {
  if (kit.dreamDress) return kit.dreamDress; const [body, [trim, metal], a, b, globe] = TINT[id] || TINT.workbench, glow = id === 'starglass' ? 0.55 : 0, m = (c, o = {}) => kit.mat({ color: c, rough: 0.35, coat: 0.6, ...o, ...(glow ? { emissive: color(c).mul(glow * (o.metal ? 0.12 : 1)) } : {}) });
  const n = mx_fractal_noise_float(vec3(positionLocal.x, positionLocal.y.mul(4), positionLocal.z), 4).mul(0.5).add(0.5);
  return (kit.dreamDress = { body: m(body, { rough: 0.45 }), trim: metal ? m(trim, { metal: 1, rough: 0.25, coat: 0 }) : m(trim), a: m(a), b: m(b), globe: kit.mat({ color: mix(mix(color(globe[0]), color(globe[1]), smoothstep(0.38, 0.55, n)), color(globe[2]), smoothstep(0.62, 0.7, n)), rough: 0.35, coat: 0.7, emissive: color(globe[1]).mul(glow * 0.3) }), stripe: kit.mat({ color: mix(color(a), color(body), smoothstep(0.48, 0.52, abs(fract(uv().x.mul(5)).sub(0.5)).mul(2))), rough: 0.35, coat: 0.6 }) });
}
const cyl = (r, h, s = 32, r1 = r) => new THREE.CylinderGeometry(r, r1, h, s), tor = (R, r, s = 48) => new THREE.TorusGeometry(R, r, 10, s).rotateX(H), box = (x, y, z, a = 0, b = 0, c = 0) => new THREE.BoxGeometry(x, y, z).translate(a, b, c), sph = (r, a = 0, b = 0, c = 0) => new THREE.SphereGeometry(r, 20, 14).translate(a, b, c);
const ring = (r0, r1, y, a0 = 0, a1 = TAU) => new THREE.RingGeometry(r0, r1, Math.max(6, Math.ceil((a1 - a0) * 12)), 1, a0, a1 - a0).rotateX(-H).translate(0, y, 0);
const frame = (x, z, w, y, i = 0.22) => { const X = x - i * 2, Z = z - i * 2; return [box(X, 0.024, w, 0, y, Z / 2 - w / 2), box(X, 0.024, w, 0, y, -Z / 2 + w / 2), box(w, 0.024, Z - w * 2, X / 2 - w / 2, y, 0), box(w, 0.024, Z - w * 2, -X / 2 + w / 2, y, 0)]; };
const diamond = (x, z, y) => new THREE.CircleGeometry(1, 4).rotateX(-H).scale(x, 1, z).translate(0, y, 0);
const DRESS = {
  gear: (d) => { const r = d.shape.r, y = d.shape.h / 2 + 0.012, n = 6, a = []; for (let k = 0; k < n; k++) a.push(ring(r * 0.36, r * 0.7, y, (k / n) * TAU + 0.13, ((k + 1) / n) * TAU - 0.13)); return { body: 'body', a, trim: [ring(r * 0.78, r * 0.83, y), ring(r * 0.24, r * 0.29, y), tor(r * 0.8, 0.06).translate(0, -y, 0)], b: [ring(0, r * 0.13, y)] }; },
  bumper: (d) => { const { r, h } = d.shape; return { body: 'stripe', trim: [tor(r + 0.02, 0.09).translate(0, h / 2 - 0.08, 0), tor(r + 0.02, 0.07).translate(0, -h / 2 + 0.12, 0)], b: [new THREE.SphereGeometry(r * 0.96, 28, 10, 0, TAU, 0, H).scale(1, 0.42, 1).translate(0, h / 2, 0)], a: [sph(0.14, 0, h / 2 + r * 0.42, 0)] }; },
  hub: (d) => { const { r, h } = d.shape; return { body: 'body', trim: [tor(r, 0.07).translate(0, h / 2 - 0.05, 0), tor(r, 0.07).translate(0, -h / 2 + 0.25, 0), new THREE.SphereGeometry(r * 0.9, 28, 10, 0, TAU, 0, H).scale(1, 0.5, 1).translate(0, h / 2, 0)], a: [sph(0.17, 0, h / 2 + r * 0.48, 0)] }; },
  hand: (d) => { const { len, w, h } = d.shape, y = h / 2 + 0.012; return { body: 'trim', a: [box(len - 1.2, 0.024, w * 0.4, 0, y, 0)], b: [cyl(w * 0.62, h + 0.05, 20).translate(len / 2 - 0.3, 0, 0), cyl(w * 0.62, h + 0.05, 20).translate(-len / 2 + 0.3, 0, 0)] }; },
  fan: (d) => { const r = d.shape.r, blades = (o) => [0, 1].map((k) => box(r - 0.12, 0.07, 0.46, r / 2 + 0.08, 0, 0).rotateX(0.35).rotateY(k * Math.PI + o)); return { body: null, a: blades(0), b: blades(H), trim: [tor(r + 0.06, 0.05), sph(0.24)] }; },
  pendulum: (d) => { const { arm, r } = d.shape; return { body: 'body', trim: [sph(0.26), tor(0.17, 0.07, 20).translate(0, -arm + r + 0.12, 0), cyl(0.09, Math.max(0.2, arm - r), 12).translate(0, -(arm - r) / 2, 0)] }; },
  piston: (d) => { const [x, y, z] = d.shape.size; return { body: 'body', trim: [-1, 1].map((s) => box(x + 0.07, y + 0.07, 0.2, 0, 0, s * (z / 2 - 0.28))), a: [-1, 1].flatMap((s) => [box(x * 0.62, y * 0.55, 0.024, 0, 0, s * (z / 2 + 0.01))]), b: [-1, 1].map((s) => new THREE.CircleGeometry(0.22, 24).rotateY(s < 0 ? Math.PI : 0).translate(0, 0, s * (z / 2 + 0.026))) }; },
  bridge: (d) => { const [x, y, z] = d.shape.size, t = y / 2 + 0.008; return { body: 'body', trim: [...frame(x, z, 0.12, t), box(x + 0.05, 0.12, z + 0.05, 0, -y / 2 + 0.1, 0)], a: [diamond(x * 0.27, z * 0.27, t + 0.004)], b: [diamond(x * 0.13, z * 0.13, t + 0.009)] }; },
  turnbridge: (d) => { const { len, w, h } = d.shape, t = h / 2 + 0.008; return { body: 'body', trim: [...frame(len, w, 0.12, t), ring(w * 0.3, w * 0.36, t + 0.004)], a: [-1, 1].map((s) => diamond(w * 0.24, w * 0.24, t + 0.004).translate(s * len * 0.31, 0, 0)), b: [ring(0, w * 0.17, t + 0.004)] }; },
  crumble: (d) => { const [x, y, z] = d.shape.size, t = y / 2 + 0.008, crack = (a, b, c, e) => { const l = Math.hypot(c - a, e - b), g = box(l, 0.02, 0.055, 0, 0, 0); return g.rotateY(-Math.atan2(e - b, c - a)).translate((a + c) / 2, t, (b + e) / 2); }; const X = x / 2 - 0.1, Z = z / 2 - 0.1; return { body: 'body', a: [crack(-X, -Z * 0.5, -X * 0.2, -Z * 0.15), crack(-X * 0.2, -Z * 0.15, X * 0.1, -Z), crack(-X * 0.2, -Z * 0.15, X * 0.25, Z * 0.3), crack(X * 0.25, Z * 0.3, X, Z * 0.15), crack(X * 0.25, Z * 0.3, -X * 0.1, Z)] }; },
  globe: () => ({ body: 'globe' }), planetring: () => ({ body: 'trim' }),
  stamper: (d) => { const r = d.shape.r; return { body: 'body', trim: [tor(r + 0.01, 0.1), cyl(0.2, 2.4, 16).translate(0, r + 1.1, 0), cyl(0.46, 0.3, 24, 0.7).translate(0, r - 0.02, 0)], a: [tor(r * 0.8, 0.07).translate(0, r * 0.62, 0), tor(r * 0.8, 0.07).translate(0, -r * 0.62, 0)] }; },
};
DRESS.lift = DRESS.bridge;
/** A dressed mover for a dream, or null when its look has no finery. */
export function dressed(d, kit, id) {
  const f = DRESS[d.look]; if (!f) return null; const S = set(kit, id), parts = f(d), G = new THREE.Group(); if (parts.body) G.add(kit.mesh(kit.geometry(shapeMesh(d.shape)), S[parts.body]));
  for (const k of ['trim', 'a', 'b']) if (parts[k]?.length) { const g = mergeGeometries(parts[k].map((q) => (q.index ? q.toNonIndexed() : q))); parts[k].forEach((q) => q.dispose()); kit.disposables.push(g); G.add(kit.mesh(g, S[k])); } return G;
}
/** Running arrows on boosts and catapults, a pulsing target on springboards: laid on the real floor, slope and all. */
export function pads(course, kit) {
  const tris = []; for (const s of course.statics) if (s.kind === 'top') for (let k = 0; k < s.indices.length; k += 3) tris.push([0, 1, 2].map((j) => { const i = s.indices[k + j] * 3; return [s.positions[i], s.positions[i + 1], s.positions[i + 2]]; }));
  const floor = (x, z, lo, hi) => { let best = null; for (const [a, b, c] of tris) { if ((a[0] < x && b[0] < x && c[0] < x) || (a[0] > x && b[0] > x && c[0] > x)) continue; const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(d) < 1e-9) continue; const u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, v = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d; if (u < -1e-4 || v < -1e-4 || u + v > 1.0001) continue; const y = a[1] * u + b[1] * v + c[1] * (1 - u - v); if (y > lo && y < hi && (best === null || y > best)) best = y; } return best; };
  const pos = [], uvs = [], quad = (P, U4) => { if (P.some((p) => p[1] === null)) return; for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(P[i][0], P[i][1] + 0.035, P[i][2]); uvs.push(...U4[i]); } };
  for (const z of course.zones) {
    if (!['boost', 'launch', 'bounce'].includes(z.kind)) continue; const b = z.box, cx = b.x + b.w / 2, cz = b.z + b.d / 2, F = (x, q) => floor(x, q, b.y - 1.6, b.y + b.h);
    if (z.kind === 'bounce') { if (course.theme === 'sweetshop') continue; const R = Math.min(b.w, b.d) / 2 - 0.25; for (const [r0, r1, t] of [[R * 0.78, R, 0], [R * 0.42, R * 0.6, 0.5], [0, R * 0.22, 1]]) for (let k = 0; k < 32; k++) { const a = (k / 32) * TAU, e = ((k + 1) / 32) * TAU, p = (r, q) => { const x = cx + Math.cos(q) * r, w = cz + Math.sin(q) * r; return [x, F(x, w), w]; }; quad([p(r0, e), p(r1, e), p(r1, a), p(r0, a)], [[t, 1], [t, 1], [t, 1], [t, 1]]); } continue; }
    const d = z.kind === 'boost' ? z.dir : [z.to[0] - cx, 0, z.to[2] - cz], l = Math.hypot(d[0], d[2]) || 1, f = [d[0] / l, d[2] / l], s = [-f[1], f[0]], L = Math.abs(f[0]) * b.w / 2 + Math.abs(f[1]) * b.d / 2, W = Math.min(1.15, Math.abs(s[0]) * b.w / 2 + Math.abs(s[1]) * b.d / 2 - 0.35), P = (a, c) => { const x = cx + f[0] * a + s[0] * c, w = cz + f[1] * a + s[1] * c; return [x, F(x, w), w]; }, n = Math.max(1, Math.floor((L * 2 - 1) / 1.15));
    for (let k = 0; k < n; k++) { const a = (k - (n - 1) / 2) * 1.15 - 0.4, t = k / 3; for (const q of [-1, 1]) { const Q = [P(a, q * W), P(a + 0.42, q * W), P(a + 1.05, 0), P(a + 0.63, 0)]; quad(q > 0 ? Q : Q.reverse(), [[t, 0], [t, 0], [t, 0], [t, 0]]); } }
  }
  if (!pos.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.computeVertexNormals(); kit.disposables.push(g);
  const run = smoothstep(0.5, 1, sin(U.time.mul(5).sub(uv().x.mul(6.283))).mul(0.5).add(0.5)), c = { workbench: 0xd8432b, clockwork: 0x2f6fd8, porcelain: 0xe8a63c, papersky: 0xd23a2c, sweetshop: 0xffffff, starglass: 0x7fe8ff }[course.theme] || 0xff7a30; return kit.mesh(g, kit.mat({ color: c, rough: 0.5, side: THREE.DoubleSide, emissive: color(c).mul(run.mul(0.9).add(0.08)) }), { cast: false });
}
