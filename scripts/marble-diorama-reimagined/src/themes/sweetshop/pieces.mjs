// Lollipops, wafers, gummy bears, chattering teeth, wrapped crystals and the goal.
import { THREE, U, noise, cells, fresnel, gridMask } from '../../view/kit.mjs';
import { paint, merge, sphere, box, cyl, lathe, capsule, torus, tube, painted, caneMat, swirlMat, bear, arm } from './parts.mjs';
import { inner, pick, rand2 } from './palette.mjs';
import { positionLocal, positionGeometry, normalLocal, color, mix, float, vec2, vec3, smoothstep, step, abs, fract, sin, uniform, length, floor, max, min, sqrt, atan } from 'three/tsl';

const memo = new WeakMap(); // one copy of every shared model per loaded world
const shared = (kit, key, make) => { let m = memo.get(kit); if (!m) memo.set(kit, m = new Map()); if (!m.has(key)) { const v = make(); if (v.isBufferGeometry) kit.disposables.push(v); m.set(key, v); } return m.get(key); };
const BEARS = [0xe8001f, 0x3fc414, 0xff7a00, 0xffc400, 0x0a8cff, 0x9a2bff];

// ---------- movers ----------
function lollipop(def, kit) {
  const r = def.shape.r, h = def.shape.h / 2, n = +def.look.at(-1), cols = [[0xff2f68, 0xfff4ec, 0xffb01f], [0x39c96a, 0xfffbe6, 0xff5fa0], [0x7d4dff, 0xfff0fb, 0x2fd0e8]][n];
  const g = lathe([[0, -h], [r - 0.32, -h], [r - 0.1, -h * 0.62], [r, 0], [r - 0.1, h * 0.72], [r - 0.26, h], [0, h]], 72), G = new THREE.Group(), mesh = kit.mesh(g, swirlMat(kit, { cols, r, arms: 4, twist: 2.6 })); kit.disposables.push(g); G.add(mesh);
  const s = shared(kit, 'stick', () => cyl(0.42, 0.42, 13.2, 24).translate(0, -6.9, 0)), collar = shared(kit, 'collar', () => torus(0.62, 0.2, 10, 28).rotateX(Math.PI / 2).translate(0, -0.42, 0)); G.add(kit.mesh(s, shared(kit, 'stickM', () => caneMat(kit, { a: 0xffffff, b: 0xffb9cc, pitch: 3, pin: false })))); G.add(kit.mesh(collar, shared(kit, 'collarM', () => kit.mat({ color: 0xfff1e6, rough: 0.5 })))); return G;
}
function wafer(def, kit) {
  const [x, y, z] = def.shape.size, g = shared(kit, 'wafer', () => box(x, y, z, 0.07, 3)), crack = uniform(0).onObjectUpdate(({ object }) => object.userData.crack || 0);
  const m = shared(kit, 'waferM', () => { const p = positionLocal, q = p.xz.mul(2).add(vec2(0, 0.3)), groove = gridMask(q, float(0.34)), unit = gridMask(p.xz.add(vec2(0.45, 0.3)), float(0.09)), top = smoothstep(0.35, 0.8, abs(normalLocal.y)), lay = smoothstep(0.35, 0.42, abs(fract(p.y.mul(3.6)).sub(0.5))), n = noise(p, 3).mul(0.5).add(0.5);
    const crumb = mix(color(0xf0b45e), color(0xc67826), n.mul(0.6).add(groove.mul(-0.45)).add(0.25)), cracks = smoothstep(0.055, 0.02, abs(noise(p.add(def.pos[0]), 1.1))).mul(smoothstep(0, 0.35, crack)), side = mix(color(0xe9ab58), color(0xfff2dc), lay), c = mix(mix(side, crumb, top), color(0x5a2a0c), max(cracks, unit.mul(top).mul(0.55)));
    return kit.mat({ color: mix(c, color(0xd4582a), crack.mul(0.25)), rough: 0.68, bumpHeight: groove.oneMinus().mul(0.055).mul(top).sub(cracks.mul(0.08)).add(lay.mul(0.03).mul(top.oneMinus())), emissive: color(0xff7a1a).mul(cracks).mul(0.35) }); });
  const o = kit.mesh(g, m); return { object: o, update(dt, s) { o.userData.crack = s.shake || (s.solid < 1 ? 1 : 0); if (s.solid < 1) { o.rotation.z += 0.0; } } };
}
function gobstopper(def, kit) {
  const { r, arm: a } = def.shape, G = new THREE.Group(), p = positionLocal, spots = cells(p, 1.35), c = mix(mix(color(0xfff6ef), color(0xffd3e2), noise(p, 1.2).mul(0.5).add(0.5)), pick(noise(p, 1.1).mul(0.9).add(0.5), [0xff3d7a, 0x33c6e8, 0xffc21f, 0x58d264, 0x9a5cff]), smoothstep(0.38, 0.33, spots));
  const ball = kit.mesh(sphere(r * 1.12, 48, 32).translate(0, -a, 0), kit.mat({ color: c, rough: 0.09, coat: 1, emissive: inner(c, 0.6) })); G.add(ball);
  const lace = shared(kit, 'lace', () => { const A = []; for (const s of [0, Math.PI]) A.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 40 }, (_, k) => { const t = k / 39, w = t * 26 + s; return new THREE.Vector3(Math.cos(w) * 0.075, -t * (a - r * 0.9), Math.sin(w) * 0.075); })), 120, 0.09, 7)); return merge(A.map((g) => paint(g, 0x1a0a12, { rough: 0.2 }))); }); G.add(kit.mesh(lace, painted(kit, { gummy: 0.3 }))); return G;
}
function turnstile(def, kit) {
  const { r } = def.shape, G = new THREE.Group(), g = shared(kit, 'arm', () => capsule(0.27, r * 2 - 0.5, 8, 18)), m = shared(kit, 'armM', () => caneMat(kit, { r: 0.27, pitch: 1.5 }));
  for (const [x, z] of [[0, Math.PI / 2], [Math.PI / 2, 0]]) { const o = kit.mesh(g, m); o.rotation.set(x, 0, z); G.add(o); } const hub = kit.mesh(sphere(0.6, 32, 20), painted(kit, {})); hub.geometry = paint(hub.geometry, 0x35d07f, { rough: 0.12 }); hub.scale.y = 0.85; G.add(hub);
  const post = kit.mesh(cyl(0.3, 0.42, 0.7, 20).translate(0, -0.5, 0), kit.mat({ color: 0x35140a, rough: 0.25, coat: 1 })); G.add(post); return G;
}

// ---------- gummy bears ----------
function mini(def, kit) {
  const G = new THREE.Group(), B = new THREE.Group(), k = +def.id.replace(/\D/g, ''), hue = BEARS[k % BEARS.length], m = shared(kit, 'bear' + hue, () => painted(kit, { tint: hue, gummy: 1.9, coat: 1, clear: 0.7 }));
  const body = kit.mesh(shared(kit, 'bearG', () => bear({ arms: false })), m), arms = [-1, 1].map((s) => { const o = kit.mesh(shared(kit, 'arm' + s, () => arm(s)), m); o.position.set(s * 0.25, 0.55, 0.05); B.add(o); return o; }); B.add(body); G.add(B); let fear = 0, t = k * 1.7, blink = 0;
  return { object: G, ownScale: true, update(dt, s) {
    const V = U.marble.value, d = Math.hypot(V.x - G.position.x, V.y - G.position.y, V.z - G.position.z), born = s.build ?? 1; fear += ((d < 5.5 ? 1 : 0) - fear) * Math.min(1, dt * 9);
    if (s.mode === 2) { const q = Math.min(1, s.param * 3), w = Math.exp(-s.param * 5) * Math.sin(s.param * 40) * 0.25; B.scale.set(1.35 + q * 0.75 + w, Math.max(0.1, 1.35 * (1 - q * 0.9) - w * 0.4), 1.35 + q * 0.75 + w); B.position.y = 0; B.rotation.set(0, 0, 0); arms.forEach((a, i) => (a.rotation.z = (i ? 1 : -1) * 1.5)); return; }
    t += dt * (1 + fear * 1.6); const step = Math.sin(t * 9), hop = Math.abs(Math.sin(t * 9)) * (0.05 + fear * 0.16), sq = 1 + Math.sin(t * 18) * (0.03 + fear * 0.05); B.position.y = hop; B.rotation.z = step * (0.1 + fear * 0.12); B.rotation.y = Math.sin(t * 2.1) * 0.25 * (1 - fear); B.scale.set((1.35 * born) / Math.sqrt(sq), 1.35 * born * sq, (1.35 * born) / Math.sqrt(sq));
    arms.forEach((a, i) => { const e = i ? 1 : -1; a.rotation.z = e * (fear * 2.5 + Math.sin(t * 22 + i * 2) * 0.35 * fear + step * 0.12); a.rotation.x = (1 - fear) * step * e * 0.5; });
  } };
}
// ---------- wind-up chattering teeth ----------
function teeth(def, kit) {
  const jaw = (up) => { const L = [], n = 9, sg = up ? 1 : -1; const gum = tube(Array.from({ length: 13 }, (_, k) => { const a = (k / 12) * Math.PI; return [Math.cos(a) * 0.62, 0, Math.sin(a) * 0.82 - 0.35]; }), 0.2, 40, 12); L.push(paint(gum, 0xff4f78, { rough: 0.16, scale: [1, 1.25, 1], at: [0, sg * 0.27, 0] })); L.push(paint(sphere(0.66, 24, 14), up ? 0xff4f78 : 0xd3143f, { rough: 0.2, scale: [0.98, up ? 0.42 : 0.3, 1.12], at: [0, sg * 0.3, -0.12] })); for (const s of [-1, 1]) L.push(paint(sphere(0.2, 14, 10), 0xff4f78, { rough: 0.16, scale: [1, 1.25, 1], at: [s * 0.62, sg * 0.27, -0.35] }));
    for (let k = 0; k < n; k++) { const a = ((k + 0.5) / n) * Math.PI, w = k === 4 || k === 3 || k === 5 ? 0.26 : 0.22; L.push(paint(box(w, 0.3, 0.17, 0.07, 3), 0xfffdf4, { rough: 0.08, glow: 0.12, rot: [0, Math.PI / 2 - a, 0], at: [Math.cos(a) * 0.64, sg * 0.08, Math.sin(a) * 0.86 - 0.35] })); }
    if (up) for (const s of [-1, 1]) { L.push(paint(sphere(0.19, 18, 14), 0xffffff, { rough: 0.05, glow: 0.15, at: [s * 0.24, 0.66, 0.28] }), paint(sphere(0.09, 12, 10), 0x120810, { rough: 0.05, at: [s * 0.22, 0.69, 0.435] })); }
    else for (const s of [-1, 1]) L.push(paint(sphere(0.25, 18, 12), 0x2b7bff, { rough: 0.14, scale: [0.85, 0.5, 1.35], at: [s * 0.34, -0.5, 0.18] })); return merge(L); };
  const G = new THREE.Group(), B = new THREE.Group(), m = shared(kit, 'teethM', () => painted(kit, { gummy: 0.4, coat: 1 })), lo = kit.mesh(shared(kit, 'jawL', () => jaw(false)), m), up = kit.mesh(shared(kit, 'jawU', () => jaw(true)), m), hinge = new THREE.Group(); hinge.position.set(0, 0.62, -0.5); up.position.set(0, 0, 0.5); hinge.add(up); lo.position.y = 0.62; B.add(lo, hinge);
  const key = kit.mesh(shared(kit, 'key', () => merge([paint(cyl(0.05, 0.05, 0.45, 12), 0xffc94a, { rough: 0.2, rot: [0, 0, Math.PI / 2], at: [0.2, 0, 0] }), ...[-1, 1].map((s) => paint(torus(0.15, 0.055, 8, 20), 0xffc94a, { rough: 0.2, rot: [0, Math.PI / 2 * 0, 0], at: [0.5, s * 0.16, 0] }))])), shared(kit, 'keyM', () => kit.mat({ color: 0xffc94a, metal: 1, rough: 0.22 }))); key.position.set(0.72, 0.45, -0.3); B.add(key); B.scale.setScalar(1.18); G.add(B);
  return { object: G, update(dt, s) { const x = s.param, fly = Math.max(0, (x - 0.3) / 0.7), rest = x < 0.3, t = U.time.value; hinge.rotation.x = rest ? -Math.abs(Math.sin(t * 34)) * 0.2 : -Math.sin(fly * Math.PI) * 0.85; key.rotation.x += dt * (rest ? 4 : 14); const sq = rest ? 1 - Math.sin((x / 0.3) * Math.PI) * 0.16 : 1 + Math.sin(fly * Math.PI) * 0.08; B.scale.set(1.18 / Math.sqrt(sq), 1.18 * sq, 1.18 / Math.sqrt(sq)); B.rotation.x = rest ? 0 : -0.35 * Math.cos(fly * Math.PI); } };
}

// ---------- crystals: rock candy in a twist wrapper ----------
function crystal(c, kit) {
  const G = new THREE.Group(), gem = kit.mesh(shared(kit, 'gem', () => { const g = new THREE.IcosahedronGeometry(0.42, 0); g.scale(0.92, 1.12, 0.92); return g; }), shared(kit, 'gemM', () => { const p = positionLocal; return kit.mat({ color: mix(color(0x0fb6ff), color(0xc9fbff), smoothstep(-0.4, 0.45, p.y)), rough: 0.03, coat: 1, coatRough: 0.02, flat: true, emissive: mix(color(0x0a6dff), color(0x57f0ff), smoothstep(-0.4, 0.5, p.y)).mul(sin(U.time.mul(3)).mul(0.15).add(0.62)), env: 1.6 }); }));
  const wrap = shared(kit, 'wrap', () => { const L = []; for (const s of [-1, 1]) { const g = new THREE.CylinderGeometry(0.34, 0.05, 0.36, 28, 5, true), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const a = Math.atan2(p.getZ(k), p.getX(k)), v = p.getY(k) / 0.36 + 0.5, q = 1 + 0.24 * v * Math.sin(a * 7); p.setX(k, p.getX(k) * q); p.setZ(k, p.getZ(k) * q); } g.rotateX(s > 0 ? 0 : Math.PI).translate(0, s * 0.5, 0); g.computeVertexNormals(); L.push(paint(g, 0xffd34d, { rough: 0.2 })); } L.push(paint(torus(0.43, 0.035, 8, 36), 0xffd34d, { rough: 0.2, rot: [Math.PI / 2, 0, 0] })); return merge(L); });
  G.add(gem, kit.mesh(wrap, shared(kit, 'wrapM', () => kit.mat({ color: 0xffc83a, metal: 1, rough: 0.24, side: THREE.DoubleSide, emissive: 0x4a2c00 })))); G.rotation.z = 0.35; G.scale.setScalar(1.12); return G;
}

// ---------- goal: a doughnut halo over the last target, candles that light when you arrive ----------
function goal(def, kit) {
  const G = new THREE.Group(), halo = new THREE.Group(), R = 2.35, dough = [], ice = [];
  const ring = (r, s, f, cut) => { const g = new THREE.TorusGeometry(R, r, 28, 96), p = g.attributes.position; g.rotateX(Math.PI / 2); if (cut) for (let k = 0; k < p.count; k++) { const a = Math.atan2(p.getZ(k), p.getX(k)), lim = 0.1 + 0.16 * Math.sin(a * 9) + 0.1 * Math.sin(a * 5 + 1); if (p.getY(k) < -lim) p.setXYZ(k, p.getX(k) * 0.985, -lim, p.getZ(k) * 0.985); } g.computeVertexNormals(); return g; };
  halo.add(kit.mesh(ring(0.62, 0), kit.mat({ color: mix(color(0xe9a24e), color(0xb96a22), noise(positionLocal, 1.6).mul(0.5).add(0.5)), rough: 0.7, emissive: color(0x2a1404) }))); const pink = mix(color(0xff4f94), color(0xff86b6), noise(positionLocal, 0.8)); halo.add(kit.mesh(ring(0.68, 0, 0, true), kit.mat({ color: pink, rough: 0.14, coat: 1, emissive: inner(pink, 1.4) })));
  const items = [], rnd = kit.rng; for (let k = 0; k < 190; k++) { const a = rnd() * 6.283, b = 0.35 + rnd() * 2.45, r = 0.7; items.push({ pos: [Math.cos(a) * (R + Math.cos(b) * r), Math.sin(b) * r, Math.sin(a) * (R + Math.cos(b) * r)], yaw: rnd() * 6.3, tilt: [Math.PI / 2 + (rnd() - 0.5) * 0.5, 0], color: [0xffe14d, 0x38d0ff, 0xffffff, 0x72e06a, 0xff7a2f][k % 5] }); } halo.add(kit.scatter(capsule(0.045, 0.16, 2, 5), kit.mat({ color: 0xffffff, rough: 0.2, coat: 1 }), items, { cast: false }));
  halo.position.y = 2.7; G.add(halo);
  const d = length(positionLocal.xz), w = fract(d.mul(0.95).sub(U.time.mul(0.6))), pulse = smoothstep(0.55, 0.95, w).mul(smoothstep(1, 0.95, w)).mul(smoothstep(2.6, 1.8, d)), target = kit.mesh(new THREE.CircleGeometry(2.6, 64).rotateX(-Math.PI / 2).translate(0, 0.13, 0), kit.mat({ color: mix(color(0xffffff), color(0xff2d6b), step(0.5, fract(d.mul(0.72)))), rough: 0.12, coat: 1, emissive: mix(color(0xfff2b0), color(0xff3d86), step(0.5, fract(d.mul(0.72)))).mul(pulse.mul(1.5).add(0.12)) }), { cast: false }); G.add(target);
  // candles around the rim of the cake
  const lit = uniform(0.35), N = 12, cs = [], fs = []; for (let k = 0; k < N; k++) { const a = ((k + 0.5) / N) * 6.2832 + 0.0; if (Math.cos(a) > 0.93) continue; const p = [Math.cos(a) * 5.75, 0.1, Math.sin(a) * 5.75]; cs.push({ pos: p, color: [0xff5d8f, 0x59c9ff, 0xffd34d, 0x7ade7a][k % 4] }); fs.push({ pos: [p[0], 2.02, p[2]] }); }
  G.add(kit.scatter(merge([paint(cyl(0.17, 0.17, 1.6, 16).translate(0, 0.8, 0), 0xffffff), paint(cyl(0.02, 0.02, 0.2, 6).translate(0, 1.7, 0), 0x1a1010)]), (() => { const p = positionGeometry, s = step(0.5, fract(p.y.mul(1.8).add(atan(p.x, p.z).div(6.2832)))); return kit.mat({ color: mix(vec3(1), vec3(0.62), s), rough: 0.35, coat: 0.5 }); })(), cs));
  const fl = kit.mat({ color: 0x000000, emissive: mix(color(0xff7a18), color(0xfff0a8), smoothstep(-0.05, 0.2, positionGeometry.y.negate().add(0.1))).mul(lit.mul(5)), xray: false }), pl = positionGeometry; fl.positionNode = positionLocal.add(pl.mul(lit.mul(0.55).sub(0.5))).add(vec3(sin(U.time.mul(11).add(positionLocal.x.mul(5))), 0, sin(U.time.mul(13).add(positionLocal.z.mul(4)))).mul(pl.y.add(0.2).max(0).mul(0.16))); G.add(kit.scatter(sphere(0.15, 12, 12).scale(1, 1.9, 1), fl, fs, { cast: false, receive: false }));
  return { object: G, update(dt) { const V = U.marble.value, dd = Math.hypot(V.x - G.position.x, V.z - G.position.z) + Math.abs(V.y - G.position.y) * 0.8, t = U.time.value; lit.value += ((dd < 13 ? 1.15 : 0.45) - lit.value) * Math.min(1, dt * 3); halo.rotation.y += dt * 0.5; halo.position.y = 2.7 + Math.sin(t * 1.6) * 0.2; halo.rotation.x = Math.sin(t * 1.1) * 0.06; halo.rotation.z = Math.cos(t * 0.9) * 0.06; } };
}
export const pieces = {
  mover: (d, kit) => (d.look?.startsWith('lollipop') ? lollipop(d, kit) : d.look === 'wafer' ? wafer(d, kit) : d.look === 'gobstopper' ? gobstopper(d, kit) : d.look === 'turnstile' ? turnstile(d, kit) : null),
  actor: (d, kit) => (d.kind === 'mini' ? mini(d, kit) : d.kind === 'hopper' ? teeth(d, kit) : null),
  crystal, goal,
};
