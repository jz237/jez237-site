// THE FROZEN MINE, the drawing half: sheets of ice, drifts of snow, flakes in the lamplight, strings of coloured bulbs, and
// the models for the gifts, the snowmen and the great tree.
import * as THREE from '../vendor/three.module.min.js';
import { hdr, Kit, protoMake as make, by, box, cyl, sph, cone, rbox, tor, hemi } from './models.js?v=23';
import { CALM } from './fx.js?v=23';
import { solidT, tileAt } from './physics.js?v=23';
import { T } from './config.js?v=23';

const P2 = Math.PI / 2, SNOW = 0xa3b0c6, COLS = [0xff4a3a, 0xffc040, 0x5ad0ff, 0x8aff7a, 0xff8ad8];
const PALE = { crust: [0.42, 0.48, 0.56], crustA: 0.55, stain: [0.4, 0.47, 0.54], stainA: 0.3, rubble: [0.4, 0.45, 0.52], spark: [0.6, 0.7, 0.85] };
export const FROST_LOOKS = [
  { ...PALE, rock: [0.2, 0.235, 0.29], rock2: [0.26, 0.295, 0.35] },
  { ...PALE, rock: [0.14, 0.185, 0.28], rock2: [0.19, 0.235, 0.34], fog: [0.012, 0.03, 0.07], hemiS: [0.06, 0.1, 0.2], glow: [0.35, 0.7, 1], accent: [1, 0.72, 0.4], partAmb: [0.05, 0.07, 0.13], tint: [0.95, 1.0, 1.08], exposure: 1.15 },
  { ...PALE, rock: [0.15, 0.24, 0.255], rock2: [0.21, 0.3, 0.32], fog: [0.008, 0.045, 0.05], hemiS: [0.05, 0.15, 0.15], glow: [0.3, 1, 0.75], accent: [0.45, 1, 0.8], partAmb: [0.04, 0.1, 0.1], tint: [0.94, 1.03, 1.04], exposure: 1.15 },
];
export const gift = (hue) => make('wn_gift' + hue, () => {
  const K = new Kit(), R = K.root, [a, b] = [[0xb8242c, 0xf0c860], [0x1f7a46, 0xe8e2d4], [0x2a56b0, 0xf0c860], [0x7a2f9a, 0xe8e2d4]][hue], s = [0.5, 0.42, 0.46, 0.38][hue], h = [0.38, 0.48, 0.34, 0.52][hue];
  K.add(rbox(s, h, s, 0.025), 'rough', a, [0, h / 2, 0], null, 1, R, { grime: 0.05 }); K.add(rbox(s + 0.05, 0.1, s + 0.05, 0.02), 'rough', a, [0, h, 0], null, 1, R, { grime: 0.05 });
  K.add(box(s + 0.06, h + 0.07, 0.085), 'polish', b, [0, h / 2 + 0.03, 0], null, 1, R); K.add(box(0.085, h + 0.07, s + 0.06), 'polish', b, [0, h / 2 + 0.03, 0], null, 1, R);
  for (const q of [-1, 1]) { K.add(tor(0.085, 0.024, 18, 7), 'polish', b, [q * 0.085, h + 0.13, 0], [0, 0, q * 0.5], [1, 0.75, 1], R); K.add(rbox(0.05, 0.16, 0.02, 0.008), 'polish', b, [q * 0.1, h + 0.04, s / 2 + 0.03], [0, 0, q * 0.5], 1, R); } K.add(sph(0.045, 10, 8), 'polish', b, [0, h + 0.11, 0], null, 1, R);
  return K.build();
});
export function snowman() {
  const g = make('wn_snowman', () => {
    const K = new Kit(), R = K.root; K.add(sph(1, 22, 16), 'rough', SNOW, [0, 0.36, 0], null, [0.47, 0.42, 0.47], R, { grime: 0.05 });
    const u = K.group('top', R, 0, 0.72, 0); K.add(sph(1, 22, 16), 'rough', SNOW, [0, 0.2, 0], null, 0.33, u, { grime: 0.04 }); const h = K.group('head', u, 0, 0.62, 0); K.add(sph(1, 20, 14), 'rough', SNOW, [0, 0, 0], null, 0.235, h, { grime: 0.04 });
    K.add(cone(0.04, 0.3, 9), 'rough', 0xe07a2a, [0.33, -0.01, 0.03], [0, 0, -P2], 1, h); for (const s of [-1, 1]) { K.add(sph(0.034, 8, 6), 'rough', 0x14110f, [0.185, 0.07, 0.03 + s * 0.09], null, 1, h); K.add(rbox(0.02, 0.022, 0.09, 0.006), 'rough', 0x14110f, [0.2, 0.13, 0.03 + s * 0.09], [s * 0.45, 0, 0], 1, h); } for (let k = 0; k < 5; k++) K.add(sph(0.017, 7, 5), 'rough', 0x14110f, [0.2, -0.1 + Math.abs(k - 2) * -0.012, 0.03 + (k - 2) * 0.045], null, 1, h);
    K.add(cyl(0.27, 0.27, 0.025, 22), 'rough', 0x1d1b22, [0, 0.17, 0], [0, 0, 0.12], 1, h); K.add(cyl(0.165, 0.175, 0.28, 20), 'rough', 0x1d1b22, [-0.02, 0.31, 0], [0, 0, 0.12], 1, h); K.add(cyl(0.18, 0.18, 0.05, 20), 'rough', 0xb8242c, [-0.005, 0.21, 0], [0, 0, 0.12], 1, h);
    K.add(tor(0.215, 0.052, 20, 8), 'rough', 0xb8242c, [0, 0.43, 0], [P2, 0, 0], 1, u); K.add(rbox(0.09, 0.32, 0.045, 0.015), 'rough', 0xb8242c, [0.24, 0.26, 0.14], [0, 0.4, 0.12], 1, u); for (let k = 0; k < 3; k++) K.add(sph(0.034, 8, 6), 'rough', 0x14110f, [0.315 - Math.abs(k - 1) * 0.015, 0.08 + k * 0.11, 0.05], null, 1, u);
    for (const [n, s] of [['armL', -1], ['armR', 1]]) { const a = K.group(n, u, 0, 0.28, s * 0.27); K.rod('rough', 0x4a3322, [0, 0, 0], [0.42, 0.12, s * 0.16], 0.022, a, 6); K.rod('rough', 0x4a3322, [0.3, 0.085, s * 0.115], [0.42, 0.22, s * 0.08], 0.013, a, 5); }
    return K.build();
  });
  return { group: g, top: by(g, 'top'), head: by(g, 'head'), armL: by(g, 'armL'), armR: by(g, 'armR') };
}
export function greatTree() {
  const g = make('wn_tree', () => {
    const K = new Kit(), R = K.root; K.add(cyl(0.17, 0.24, 0.8, 10), 'rough', 0x4a3322, [0, 0.35, 0], null, 1, R); K.add(cyl(0.5, 0.42, 0.42, 14), 'rough', 0x6b4326, [0, 0.21, 0], null, 1, R); for (const y of [0.1, 0.34]) K.add(tor(0.47 + (y - 0.2) * 0.2, 0.02, 24, 6), 'metal', 0x6a6258, [0, y, 0], [P2, 0, 0], 1, R);
    const L = K.group('lights', R), O = K.group('dark', R);
    for (let j = 0; j < 8; j++) {
      const y = 0.75 + j * 0.42, w = 1.45 - j * 0.17; K.add(cone(1, 0.85, 16), 'rough', j % 2 ? 0x1c4630 : 0x235438, [0, y + 0.25, 0], [0, j, 0], [w, 1, w], R, { grime: 0.45, freq: 9 });
      for (let k = 0; k < 11; k++) { const a = k / 11 * 6.283 + j * 0.7, c = COLS[(j * 3 + k) % 5]; K.add(sph(0.12, 8, 6), 'rough', SNOW, [Math.cos(a) * w * 0.87, y - 0.07, Math.sin(a) * w * 0.87], null, [1.4, 0.5, 1.4], R, { grime: 0.03 }); if (k % 2 === j % 2) { const p = [Math.cos(a + 0.28) * w * 0.95, y - 0.03, Math.sin(a + 0.28) * w * 0.95]; K.add(sph(0.062, 9, 7), 'glow', hdr(c, 2.8), p, null, 1, L); K.add(sph(0.06, 9, 7), 'polish', new THREE.Color(c).multiplyScalar(0.25).getHex(), p, null, 1, O); } }
    }
    for (const [G2, m, c] of [[L, 'glow', hdr(0xffd050, 3.6)], [O, 'polish', 0x7a6428]]) { for (let k = 0; k < 5; k++) K.add(cone(0.09, 0.32, 4), m, c, [Math.cos(k * 1.257 + P2) * 0.14, 4.5 + Math.sin(k * 1.257 + P2) * 0.14, 0], [0, 0, k * 1.257], [1, 1, 0.5], G2); K.add(sph(0.1, 10, 8), m, c, [0, 4.5, 0], null, 1, G2); }
    return K.build();
  });
  return { group: g, lights: by(g, 'lights'), dark: by(g, 'dark') };
}

// the Snow King: three great balls of old snow, a crown, and eyes like lamps
export function king() {
  const g = make('wn_king', () => {
    const K = new Kit(), R = K.root, r = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    const b = K.group('base', R, 0, 1.15, 0); K.add(sph(1, 30, 22), 'rough', SNOW, [0, 0, 0], null, [1.55, 1.25, 1.45], b, { grime: 0.12, freq: 3 }); for (let k = 0; k < 14; k++) { const a = k * 0.449 + 0.2; K.add(cone(0.1 + r() * 0.06, 0.5 + r() * 0.4, 7), 'polish', 0x7fb4d8, [Math.cos(a) * 1.42, -0.2 - r() * 0.25, Math.sin(a) * 1.32], [Math.PI, 0, Math.cos(a) * 0.3], 1, b); }
    const m = K.group('mid', R, 0, 2.55, 0); K.add(sph(1, 28, 20), 'rough', SNOW, [0, 0, 0], null, [1.12, 0.98, 1.05], m, { grime: 0.1, freq: 3 }); for (let k = 0; k < 3; k++) K.add(sph(0.1, 10, 8), 'rough', 0x14110f, [1.07 - Math.abs(k - 1) * 0.08, -0.4 + k * 0.38, 0.2], null, 1, m); K.add(tor(0.72, 0.17, 26, 10), 'rough', 0x8a1c26, [0, 0.82, 0], [P2, 0, 0], 1, m); K.add(rbox(0.3, 1.2, 0.1, 0.04), 'rough', 0x8a1c26, [0.82, 0.25, 0.62], [0, 0.55, 0.16], 1, m); for (let k = 0; k < 4; k++) K.add(rbox(0.05, 0.16, 0.06, 0.015), 'polish', 0xffc23a, [0.76 + k * 0.05, -0.38, 0.74 - k * 0.07], [0, 0.55, 0.16], 1, m);
    for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; K.add(cone(0.13, 0.55, 6), 'polish', 0x9fd0ee, [Math.cos(a) * 0.95, 0.62, Math.sin(a) * 0.9], [Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8], 1, m); }
    const h = K.group('head', R, 0, 3.95, 0); K.add(sph(1, 26, 18), 'rough', SNOW, [0, 0, 0], null, [0.76, 0.72, 0.74], h, { grime: 0.09, freq: 4 }); K.add(cone(0.13, 0.95, 12), 'rough', 0xd86a20, [1.1, -0.05, 0.05], [0, 0, -P2], 1, h);
    for (const s of [-1, 1]) { K.add(sph(0.15, 14, 10), 'rough', 0x0c0e14, [0.6, 0.17, 0.05 + s * 0.28], null, [0.6, 1, 1], h); K.add(sph(0.085, 12, 9), 'glow', hdr(0x40c8ff, 4), [0.68, 0.17, 0.05 + s * 0.28], null, [0.6, 1, 1], h); K.add(rbox(0.1, 0.09, 0.36, 0.02), 'rough', 0x14110f, [0.64, 0.39, 0.05 + s * 0.27], [s * 0.42, 0, 0], 1, h); } for (let k = 0; k < 7; k++) K.add(k % 2 ? cone(0.05, 0.16, 5) : sph(0.055, 8, 6), k % 2 ? 'polish' : 'rough', k % 2 ? 0xbfe4f6 : 0x14110f, [0.64 - Math.abs(k - 3) * 0.025, -0.28 + Math.abs(k - 3) * 0.035, 0.05 + (k - 3) * 0.12], k % 2 ? [Math.PI, 0, 0] : null, 1, h);
    K.add(cyl(0.62, 0.57, 0.24, 28), 'polish', 0xffc23a, [0, 0.62, 0], [0, 0, 0.08], 1, h); for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283; K.add(cone(0.13, 0.52, 5), 'polish', 0xffc23a, [Math.cos(a) * 0.57 - 0.05, 0.96, Math.sin(a) * 0.57], [Math.sin(a) * 0.16, 0, -Math.cos(a) * 0.16 + 0.08], 1, h); K.add(sph(0.065, 9, 7), 'glow', hdr(COLS[k % 3 === 0 ? 0 : k % 3 === 1 ? 2 : 3], 2.6), [Math.cos(a) * 0.61, 0.62, Math.sin(a) * 0.61], null, 1, h); }
    for (const [n, s] of [['armL', -1], ['armR', 1]]) { const a = K.group(n, R, 0, 2.8, s * 0.85); K.rod('rough', 0x3e2b1c, [0, 0, 0], [0.95, 0.35, s * 0.55], 0.09, a, 8); K.rod('rough', 0x3e2b1c, [0.95, 0.35, s * 0.55], [1.75, 1.0, s * 0.5], 0.065, a, 7); for (let k = -1; k < 2; k++) K.rod('rough', 0x3e2b1c, [1.72, 0.97, s * 0.5], [2.15 - Math.abs(k) * 0.08, 1.2 + k * 0.28, s * (0.5 + k * 0.15)], 0.035, a, 5); }
    return K.build();
  });
  return { group: g, base: by(g, 'base'), mid: by(g, 'mid'), head: by(g, 'head'), armL: by(g, 'armL'), armR: by(g, 'armR') };
}
export function animKing(R, V, B, W, dt, t, deadF) {
  const m = V.m, fy = W.M.arena.floorY, stuck = B.st === 'stuck', warn = W.ramp.bossWarn, wind = Math.min(1, B.t / warn), yaw = B.face > 0 ? -0.32 : Math.PI + 0.32; V.yaw = V.yaw ?? yaw; V.yaw += (yaw - V.yaw) * Math.min(1, dt * 6);
  const crouch = B.st === 'leap' && B.t < warn ? wind * 0.3 : 0, air = B.y > fy + 0.1, sq = stuck ? Math.max(0, 1 - B.t * 3) * 0.35 : 0, sy = 1 - crouch - sq + (air ? 0.1 : 0) - deadF * 0.75; V.root.position.set(B.x, B.y, -0.35); V.root.rotation.y = V.yaw; V.root.scale.set(1 + (1 - sy) * 0.4, Math.max(0.06, sy), 1 + (1 - sy) * 0.4);
  const walk = B.st === 'idle' ? Math.sin(t * 5) * 0.06 : 0; V.root.rotation.z = walk; m.mid.rotation.z = -walk * 1.5 + (B.st === 'volley' || B.st === 'roll' ? (B.t < warn ? wind * 0.2 : -0.15 * Math.max(0, 1 - (B.t - warn) * 2)) : 0);
  // the head rolls off when he lands, and hops back on
  const off = stuck ? Math.min(1, B.t * 3.5) * Math.min(1, B.vuln * 4) : 0; m.head.position.set(2.0 * off, 3.95 * (1 - off) + 0.72 * off + Math.sin(off * Math.PI) * 0.8, 0.5 * off); m.head.rotation.z = -off * 6.283 + (stuck ? Math.sin(t * 9) * 0.12 : Math.sin(t * 1.3) * 0.05); m.head.rotation.y = Math.sin(t * 0.8) * 0.15 * (1 - off);
  const up = B.st === 'volley' || B.st === 'roll' ? (B.t < warn ? wind * 1.3 : Math.max(-0.7, 1.3 - (B.t - warn) * 9)) : air ? 0.9 : stuck ? -0.5 + Math.sin(t * 14) * 0.25 : Math.sin(t * 1.6) * 0.1; m.armR.rotation.z = up; m.armL.rotation.z = B.st === 'roll' ? up : air ? 0.9 : stuck ? -0.5 - Math.sin(t * 14) * 0.25 : Math.sin(t * 1.4 + 1) * 0.1;
  if (stuck && Math.random() < dt * 14) R.fx.glint(B.weak.x + (Math.random() - 0.5) * 1.6, B.weak.y + 0.9 + Math.random() * 0.5, 0.5, 0.6, [1.8, 1.4, 0.4]);
  // the snowballs he bowls along the floor
  V.balls = V.balls || []; let i = 0; for (const z of W.zones) if (z.look === 'ball' && !z.dead) { let s = V.balls[i]; if (!s) { s = V.balls[i] = new THREE.Mesh(new THREE.IcosahedronGeometry(0.68, 3), new THREE.MeshStandardMaterial({ color: 0xa3b0c6, roughness: 0.95 })); s.castShadow = true; R.level.add(s); } i++; const k = Math.min(1, z.t / z.warn); s.visible = true; s.scale.setScalar(0.2 + 0.8 * k); s.position.set((z.x0 + z.x1) / 2, fy + 0.66 * (0.2 + 0.8 * k), 0.1); if (z.t > z.warn) s.rotation.z -= Math.sign(z.vx) * dt * 10; }
  for (; i < V.balls.length; i++) V.balls[i].visible = false;
}

// the level's winter clothes; kept in R.level, so the next load clears it
export function buildWinter(R, W) {
  const M = W.M, G = new THREE.Group(); R.level.add(G); let sd = (W.seed ^ 0x51ed) >>> 0; const r = () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
  // ice: one lumpy-edged slab for each run
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.32, 0.62, 0.85), roughness: 0.07, metalness: 0.15, transparent: true, opacity: 0.72, normalMap: R.tex.water.nrm, normalScale: new THREE.Vector2(0.16, 0.16), emissive: new THREE.Color(0.015, 0.05, 0.08), depthWrite: false });
  const slabs = M.iceRuns.map(([x0, y, w]) => {
    const g = new THREE.BoxGeometry(1, 0.12, 1, w * 5, 1, 6), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, e = Math.min(1, Math.min(u, 1 - u) * w / 1.1), wob = 0.86 + 0.14 * Math.sin(u * w * 2.3 + x0) * Math.sin(u * w * 1.1 + y); p.setX(i, x0 + u * w); p.setZ(i, p.getZ(i) * 2.9 * Math.sqrt(Math.max(0.02, e)) * wob + 0.12); p.setY(i, y + (p.getY(i) > 0 ? 0.035 : -0.12)); }
    g.computeVertexNormals(); const uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * 0.35, p.getZ(i) * 0.35);
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.renderOrder = 2; G.add(m); return { m, x0, y, w };
  });
  // snow lying along the back and front of the floors
  const pile = new THREE.SphereGeometry(1, 12, 8), sm = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.4, 0.46, 0.56), roughness: 0.95 }), at = [];
  for (let y = 1; y < M.h - 2; y++) for (let x = 1; x < M.w - 1; x++) if (tileAt(M, x, y - 1) === T.ROCK && tileAt(M, x, y) === T.AIR && r() < 0.62) at.push([x + r(), y - 0.05, r() < 0.7 ? -1.0 - r() * 0.7 : 1.15 + r() * 0.4, 0.45 + r() * 0.6, 0.12 + r() * 0.2, 0.3 + r() * 0.3, x, y - 1]);
  const im = new THREE.InstancedMesh(pile, sm, Math.max(1, at.length)), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(); im.count = at.length; im.receiveShadow = true; im.frustumCulled = false;
  const put = (i, k = 1) => { const a = at[i]; im.setMatrixAt(i, m4.compose(v.set(a[0], a[1], a[2]), q, s.set(a[3] * k, a[4] * k, a[5] * k))); }; at.forEach((a, i) => put(i)); G.add(im);
  // strings of bulbs under the ceilings of the bigger rooms
  const bulbs = [], pts = [];
  for (const c of M.rooms || []) {
    if (c.kind === 'solid' || r() < 0.12) continue; const cx = Math.floor(c.x0 + (c.w || 16) / 2), y0 = c.y0 + 4; let a = cx, b = cx, y = y0; if (solidT(M, cx, y0)) continue; while (y < y0 + 7 && !solidT(M, cx, y + 1)) y++; while (a > cx - 7 && !solidT(M, a - 1, y)) a--; while (b < cx + 7 && !solidT(M, b + 1, y)) b++; if (b - a < 5) continue;
    const n = Math.round((b - a + 1) * 1.7), sag = 0.5 + r() * 0.5, X = (u) => a - 0.1 + (b - a + 1.2) * u, top = Math.min(y + 0.45, y0 + 3.9), Y = (u) => top - 4 * sag * u * (1 - u) * (0.75 + 0.25 * Math.cos(u * 12.57)); for (let i = 0; i < n * 2; i++) for (const k of [i, i + 1]) pts.push(X(k / (n * 2)), Y(k / (n * 2)), -1.05); for (let i = 1; i < n; i++) bulbs.push([X(i / n), Y(i / n) - 0.09, -1.05, i % 5]);
  }
  if (M.arena) for (const [a, b, top, sag] of [[2, 14, 10.5, 1.3], [14, 30, 11.6, 1.6], [30, 42, 10.5, 1.3]]) { const n = Math.round((b - a) * 1.7), X = (u) => a + (b - a) * u, Y = (u) => top - 4 * sag * u * (1 - u); for (let i = 0; i < n * 2; i++) for (const k of [i, i + 1]) pts.push(X(k / (n * 2)), Y(k / (n * 2)), -1.05); for (let i = 1; i < n; i++) bulbs.push([X(i / n), Y(i / n) - 0.09, -1.05, i % 5]); }
  if (pts.length) { const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); G.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x14181c }))); }
  const bm = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: true }), Math.max(1, bulbs.length)), col = COLS.map((c) => new THREE.Color(c)), tc = new THREE.Color(); bm.count = bulbs.length; bm.frustumCulled = false; bulbs.forEach((b, i) => { bm.setMatrixAt(i, m4.makeTranslation(b[0], b[1], b[2])); bm.setColorAt(i, col[b[3]]); }); G.add(bm);
  // flakes round the camera
  const N = CALM.on ? 220 : 800, fg = new THREE.BufferGeometry(), fp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { fp[i * 3] = (r() - 0.5) * 26; fp[i * 3 + 1] = (r() - 0.5) * 16; fp[i * 3 + 2] = -1.4 + r() * 5; } fg.setAttribute('position', new THREE.BufferAttribute(fp, 3));
  const fl = new THREE.Points(fg, new THREE.PointsMaterial({ map: R.tex.glow, color: new THREE.Color(0.9, 1.05, 1.25), size: 0.1, transparent: true, opacity: 0.75, depthWrite: false })); fl.frustumCulled = false; G.add(fl);
  let tick = 0;
  return {
    update(t, dt, cx, cy) {
      for (let i = 0; i < N; i++) { let x = fp[i * 3] + (Math.sin(t * 0.7 + i) * 0.28 + 0.1) * dt, y = fp[i * 3 + 1] - (0.42 + (i % 7) * 0.08) * dt; const ox = x - cx, oy = y - cy; if (ox > 13) x -= 26; else if (ox < -13) x += 26; if (oy < -8) y += 16; else if (oy > 8) y -= 16; if (Math.abs(x - cx) > 14 || Math.abs(y - cy) > 9) { x = cx + (Math.random() - 0.5) * 26; y = cy + (Math.random() - 0.5) * 16; } fp[i * 3] = x; fp[i * 3 + 1] = y; } fg.attributes.position.needsUpdate = true;
      if ((tick = (tick + 1) % 6) === 0 && bulbs.length) { bulbs.forEach((b, i) => bm.setColorAt(i, tc.copy(col[b[3]]).multiplyScalar(1.5 + 1.3 * Math.max(0, Math.sin(t * 2.2 + b[3] * 1.257))))); bm.instanceColor.needsUpdate = true; }
    },
    // the floor has been dug: the snow goes, and a sheet of ice with a hole in it cracks away
    broke(x, y) { let n = 0; at.forEach((a, i) => { if (a[6] === x && a[7] === y) { put(i, 0); n++; } }); if (n) im.instanceMatrix.needsUpdate = true; },
    crack(x0, y) { for (const b of slabs) if (b.y === y && b.x0 === x0) b.m.visible = false; },
  };
}
