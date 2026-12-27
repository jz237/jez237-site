// The Dragon's Hoard, drawn: the dragon (one chain of joints for the neck, one for the tail), her gold, and her fire.
import * as THREE from '../vendor/three.module.min.js';
import { hdr, Kit, protoMake as make, by, cyl, sph, cone, rbox, tor } from './models.js?v=26';
import { CALM } from './fx.js?v=26';

const HIDE = 0x3f1410, DARK = 0x1c0a0a, BELLY = 0x8a5c28, HORN = 0xb8a680, NECK = 8, TAIL = 9, SEG = 0.8, TS = 0.86;
// neck angles from the hips to the head, above the horizon, for each mood
const POSE = { sleep: [0.45, 0.12, -0.3, -0.52, -0.5, -0.3, -0.12, -0.02], up: [1.15, 1.32, 1.35, 1.2, 0.85, 0.35, -0.05, -0.25], blow: [0.85, 0.95, 0.85, 0.55, 0.1, -0.35, -0.6, -0.62] }, HEAD = { sleep: 0, up: -0.12, blow: -0.5 };

function dragon() {
  const g = make('gd_dragon', () => {
    const K = new Kit(), R = K.root, body = K.group('body', R, 0, 1.75, 0);
    K.add(sph(1, 34, 24), 'rough', HIDE, [0, 0, 0], null, [3.3, 1.65, 1.35], body, { grime: 0.35, freq: 5 }); K.add(sph(1, 24, 16), 'rough', HIDE, [1.9, 0.25, 0], null, [1.5, 1.25, 1.05], body, { grime: 0.35, freq: 5 });
    for (let k = 0; k < 9; k++) K.add(rbox(0.55, 0.16, 1.5, 0.06), 'gloss', BELLY, [2.5 - k * 0.55, -1.02 - Math.sin(k / 8 * 3.14) * 0.45, 0.25], [0, 0, (k - 4) * -0.05], 1, body, { grime: 0.25 });
    for (let k = 0; k < 12; k++) { const u = k / 11, x = 2.6 - u * 5.6, y = 1.65 * Math.sqrt(Math.max(0.05, 1 - (x / 3.4) ** 2)); K.add(cone(0.2, 0.62 - Math.abs(u - 0.4) * 0.5, 5), 'gloss', DARK, [x, y + 0.16, 0], [0, 0, 0.45], [1, 1, 0.45], body); }
    for (let r = 0; r < 5; r++) for (let k = 0; k < 13; k++) { const x = 2.7 - k * 0.45 - (r % 2) * 0.22, a = 0.15 + r * 0.27, q = Math.sqrt(Math.max(0, 1 - (x / 3.3) ** 2)); if (q < 0.3) continue; K.add(sph(0.2, 8, 6), 'gloss', r % 2 ? 0x54190f : 0x360f0b, [x, Math.sin(a) * 1.62 * q, Math.cos(a) * 1.32 * q], [0, 0, -0.3], [1.15, 0.8, 0.4], body, { grime: 0.2 }); }
    for (const [n, x, s] of [['legB', -2.1, 1], ['legF', 1.75, 1], ['legB2', -2.4, -1], ['legF2', 1.45, -1]]) {
      const L = K.group(n, R, x, 1.2, s * 0.95), b = n.startsWith('legB'); K.add(sph(1, 18, 14), 'rough', HIDE, [0, 0, 0], [0, 0, b ? 0.3 : -0.2], b ? [1.15, 1.0, 0.6] : [0.62, 0.95, 0.45], L, { grime: 0.3, freq: 5 }); K.add(sph(1, 14, 10), 'rough', HIDE, [0.55, -0.85, 0.08], null, [0.85, 0.32, 0.42], L, { grime: 0.3 });
      for (let k = -1; k < 2; k++) K.add(cone(0.1, 0.42, 7), 'gloss', HORN, [1.42, -1.0, 0.08 + k * 0.24], [0, 0, -1.75], 1, L);
    }
    let p = K.group('neck0', R, 2.55, 2.35, 0); for (let k = 0; k < NECK; k++) {
      const r = 0.78 - k * 0.052; K.add(sph(1, 20, 14), 'rough', HIDE, [SEG / 2, 0, 0], null, [SEG * 0.78, r, r * 0.82], p, { grime: 0.32, freq: 6 }); K.add(rbox(SEG * 0.8, 0.12, r * 1.1, 0.05), 'gloss', BELLY, [SEG / 2, -r * 0.9, 0.1], null, 1, p); K.add(cone(0.15, 0.5, 5), 'gloss', DARK, [SEG / 2, r + 0.13, 0], [0, 0, 0.5], [1, 1, 0.45], p); for (let j = 0; j < 3; j++) K.add(sph(0.16, 8, 6), 'gloss', j % 2 ? 0x54190f : 0x360f0b, [0.12 + j * 0.27, 0.2 + (j % 2) * 0.18, r * 0.78], null, [1.1, 0.8, 0.35], p);
      p = K.group(k < NECK - 1 ? 'neck' + (k + 1) : 'head', p, SEG, 0, 0);
    }
    // the head: a wedge of a skull, brows, horns swept back, and a jaw that drops
    K.add(sph(1, 24, 18), 'rough', HIDE, [0.42, 0.12, 0], null, [0.78, 0.5, 0.52], p, { grime: 0.3, freq: 6 }); K.add(sph(1, 22, 14), 'rough', HIDE, [1.25, 0.03, 0], null, [0.92, 0.3, 0.36], p, { grime: 0.3, freq: 6 }); K.add(sph(0.17, 10, 8), 'gloss', DARK, [1.98, 0.17, 0.17], null, [1, 0.8, 0.7], p); K.add(sph(0.17, 10, 8), 'gloss', DARK, [1.98, 0.17, -0.17], null, [1, 0.8, 0.7], p);
    for (const s of [-1, 1]) { K.add(rbox(0.6, 0.13, 0.2, 0.05), 'gloss', DARK, [0.72, 0.5, s * 0.36], [0, 0, -0.28], 1, p); let a = [0.05, 0.42, s * 0.3]; for (let k = 0; k < 5; k++) { const b = [a[0] - 0.36, a[1] + 0.2 - k * 0.015 + (k > 2 ? 0.1 : 0), a[2] + s * 0.06]; K.rod('gloss', HORN, a, b, 0.14 - k * 0.024, p, 9); a = b; } for (let k = 0; k < 3; k++) K.add(cone(0.08, 0.42, 5), 'gloss', HORN, [0.0 - k * 0.1, -0.05 - k * 0.17, s * 0.48], [s * 0.5, 0, 1.75], 1, p); for (let k = 0; k < 7; k++) K.add(cone(0.05, 0.2, 5), 'gloss', 0xf0e6cc, [0.75 + k * 0.18, -0.2, s * (0.31 - k * 0.022)], [Math.PI, 0, 0], 1, p); }
    const E = K.group('eye', p, 0.84, 0.3, 0.42); K.add(sph(0.24, 16, 12), 'glow', hdr(0xff9a10, 1.25), [0, 0, 0], null, [1, 1, 0.5], E); K.add(sph(0.15, 12, 10), 'rough', 0x030201, [0.02, 0, 0.075], null, [0.3, 1.45, 0.5], E, { grime: 0 });
    K.add(sph(0.29, 14, 10), 'rough', 0x34100c, [0.84, 0.3, 0.38], null, [1.15, 0.95, 0.38], p);
    const J = K.group('jaw', p, 0.3, -0.18, 0); K.add(sph(1, 20, 12), 'rough', HIDE, [0.82, -0.08, 0], null, [0.98, 0.2, 0.33], J, { grime: 0.3 }); K.add(sph(1, 16, 8), 'gloss', 0x9c3a3a, [0.8, 0.06, 0], null, [0.8, 0.08, 0.22], J); for (const s of [-1, 1]) for (let k = 0; k < 6; k++) K.add(cone(0.045, 0.17, 5), 'gloss', 0xf0e6cc, [0.5 + k * 0.2, 0.13, s * (0.28 - k * 0.022)], null, 1, J);
    // the tail
    p = K.group('tail0', R, -2.9, 1.55, 0); for (let k = 0; k < TAIL; k++) { const r = 0.8 - k * 0.076; K.add(sph(1, 16, 12), 'rough', HIDE, [-TS / 2, 0, 0], null, [TS * 0.76, r, r * 0.8], p, { grime: 0.32, freq: 6 }); K.add(cone(0.14, 0.42 - k * 0.02, 5), 'gloss', DARK, [-TS / 2, r + 0.1, 0], [0, 0, 0.5], [1, 1, 0.45], p); if (k === TAIL - 1) K.add(cone(0.4, 0.95, 4), 'gloss', DARK, [-1.15, 0, 0], [0, 0, 1.571], [1, 1, 0.35], p); else p = K.group('tail' + (k + 1), p, -TS, 0, 0); }
    return K.build();
  });
  const list = (n, k) => Array.from({ length: k }, (_, i) => by(g, n + i));
  // wings: four fingers and the skin between them, spread by moving the corners
  const wing = (s) => { const W = new THREE.Group(), n = 5, geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n * 6) * 3), 3)); const skin = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x4a1510, roughness: 0.75, side: THREE.DoubleSide, emissive: 0x240502 })); skin.castShadow = true; skin.frustumCulled = false; W.add(skin); const bm = new THREE.MeshStandardMaterial({ color: 0x3a0f10, roughness: 0.5 }), bones = []; for (let i = 0; i < n; i++) { const c = new THREE.CylinderGeometry(0.05, i === 0 ? 0.17 : 0.1, 1, 8); c.translate(0, 0.5, 0); const b = new THREE.Mesh(c, bm); b.castShadow = true; b.frustumCulled = false; W.add(b); bones.push(b); } W.position.set(0.9, 2.95, s * 0.7); g.add(W); return { W, skin, bones, s, n }; };
  return { g, body: by(g, 'body'), neck: list('neck', NECK), tail: list('tail', TAIL), head: by(g, 'head'), eye: by(g, 'eye'), jaw: by(g, 'jaw'), wings: [wing(1), wing(-1)] };
}
const UP = new THREE.Vector3(0, 1, 0), v1 = new THREE.Vector3();
function poseWing(w, open, flap) {
  const p = w.skin.geometry.attributes.position, tip = []; for (let i = 0; i < w.n; i++) { const a = open * (0.62 + i * 0.42) + (1 - open) * (2.62 + i * 0.09) + flap * (1 - i * 0.12), l = (open * (5.2 - i * 0.55) + (1 - open) * (3.4 - i * 0.35)); tip.push([Math.cos(a) * l * (open > 0.5 ? 0.85 : 1), Math.sin(a) * l, w.s * (0.25 + open * 0.7)]); const b = w.bones[i]; v1.set(...tip[i]); b.scale.set(1, v1.length(), 1); b.quaternion.setFromUnitVectors(UP, v1.normalize()); }
  let k = 0; const put = (x, y, z) => { p.setXYZ(k++, x, y, z); }; for (let i = 0; i < w.n - 1; i++) { const a = tip[i], b = tip[i + 1], m = [(a[0] + b[0]) * 0.42, (a[1] + b[1]) * 0.42, (a[2] + b[2]) * 0.5]; put(0, 0, 0); put(...a); put(...m); put(0, 0, 0); put(...m); put(...b); } while (k < p.count) put(0, 0, 0); p.needsUpdate = true; w.skin.geometry.computeVertexNormals();
}

export function buildHoard(R, W) {
  const M = W.M, F = M.arena.floorY, G = new THREE.Group(); R.level.add(G); let sd = 7331; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const D = dragon(); G.add(D.g); D.g.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
  // the gold: mounds of it, with coins lying all over them
  const hill = (x) => 0.16 + 1.15 * Math.exp(-(((x - 38) / 6.5) ** 2)) + 0.5 * Math.exp(-(((x - 27.5) / 2.2) ** 2)) + 0.6 * Math.exp(-(((x - 47) / 2.4) ** 2)) + 0.3 * Math.exp(-(((x - 20) / 1.8) ** 2)), gm = new THREE.MeshStandardMaterial({ color: 0xc88a22, roughness: 0.32, metalness: 0.9, emissive: 0x2a1500 });
  const x0 = 17.3, x1 = 49.6, nx = 120, nz = 9, g = new THREE.PlaneGeometry(1, 1, nx, nz), p = g.attributes.position, top = (x, zu) => hill(x) * Math.sin(Math.min(1, zu * 1.25) * 1.571) * (0.9 + 0.1 * Math.sin(x * 5.1 + zu * 7)); for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, zu = p.getY(i) + 0.5, x = x0 + (x1 - x0) * u; p.setXYZ(i, x, F + top(x, zu) - 0.03, -0.75 - zu * 2.6); } g.computeVertexNormals(); const mound = new THREE.Mesh(g, gm); mound.receiveShadow = true; G.add(mound);
  const N = CALM.on ? 700 : 1700, coin = new THREE.CylinderGeometry(0.115, 0.115, 0.03, 11), cm = new THREE.InstancedMesh(coin, new THREE.MeshStandardMaterial({ color: 0xffbe3c, roughness: 0.24, metalness: 0.95, emissive: 0x3a1e00 }), N), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1), glints = [];
  for (let i = 0; i < N; i++) { const x = x0 + (x1 - x0) * r(), front = r() < 0.16, zu = r(), y = front ? F + 0.02 : F + top(x, zu) + 0.02, z = front ? (r() < 0.6 ? 1.0 + r() * 0.6 : -0.75 + r() * 0.3) : -0.75 - zu * 2.6; cm.setMatrixAt(i, m4.compose(v.set(x, y, z), q.setFromEuler(e.set((r() - 0.5) * 1.5, r() * 6, (r() - 0.5) * 1.5)), s)); if (i % 9 === 0) glints.push([x, y + 0.05, z]); } cm.frustumCulled = false; cm.receiveShadow = true; G.add(cm);
  // jewels, goblets and candles among it, columns behind
  const T = new Kit(), cols = [0xff2a4a, 0x2ad07a, 0x3a7aff, 0xd04aff, 0xffd23a]; for (let i = 0; i < 34; i++) { const x = x0 + (x1 - x0) * r(), zu = 0.1 + r() * 0.6, y = F + top(x, zu), z = -0.75 - zu * 2.6, k = i % 4; if (k < 2) T.add(sph(0.13 + r() * 0.08, 6, 4), 'gem', cols[i % 5], [x, y + 0.08, z], [r() * 3, r() * 3, 0]); else if (k === 2) { T.add(cyl(0.15, 0.07, 0.24, 14), 'polish', 0xffc23a, [x, y + 0.34, z]); T.add(cyl(0.03, 0.03, 0.2, 8), 'polish', 0xffc23a, [x, y + 0.14, z]); T.add(cyl(0.12, 0.13, 0.04, 14), 'polish', 0xffc23a, [x, y + 0.04, z]); } else { T.add(tor(0.2, 0.035, 20, 8), 'polish', 0xffc23a, [x, y + 0.12, z], [1.2, r() * 3, 0]); for (let j = 0; j < 5; j++) T.add(cone(0.05, 0.16, 5), 'polish', 0xffc23a, [x + Math.cos(j * 1.257) * 0.19, y + 0.24, z + Math.sin(j * 1.257) * 0.12]); } }
  const candles = []; for (const [x, y, z] of [[15.2, F, -1.3], [21, F, -1.2], [26.6, F, -1.4], [23, 10, -1.0], [28, 13, -1.0], [41, 11, -1.0], [45.4, 11, -1.0], [49.4, F, -1.3], [52, F + 1, -1.2], [36.8, 15, -1.0]]) for (let j = 0; j < 3; j++) { const xx = x + (j - 1) * 0.2, h = 0.28 + r() * 0.4, zz = z + (j % 2) * 0.16; T.add(cyl(0.055, 0.065, h, 9), 'rough', 0xe8dcc0, [xx, y + h / 2, zz], null, 1, T.root, { grime: 0.05 }); T.add(sph(0.045, 8, 6), 'glow', hdr(0xffa030, 5), [xx, y + h + 0.07, zz], null, [0.8, 1.7, 0.8]); if (j === 1) candles.push([x, y + h + 0.1, z]); }
  G.add(T.build());
  poseWing(D.wings[0], 0, 0); poseWing(D.wings[1], 0, 0);
  const V = { D, neck: POSE.sleep.slice(), head: 0, yaw: 1, open: 0, jaw: 0, lid: 0, breath: 0, candles, mouth: { x: 0, y: 0 } }; const w3 = new THREE.Vector3();
  V.update = (t, dt, W) => {
    const H = W.hoard, up = H.st !== 'sleep', mood = !up ? 'sleep' : H.fire === 'warn' ? 'up' : H.fire === 'blow' ? 'blow' : 'up', P = POSE[mood], k = Math.min(1, dt * (H.st === 'rise' ? 2.6 : mood === 'blow' ? 7 : 3.6)), br = Math.sin(t * (up ? 2.4 : 1.15)); V.breath = br;
    V.yaw += ((H.face < 0 ? 1 : 0) - V.yaw) * Math.min(1, dt * 4); const cy = V.yaw * 2 - 1, sg = cy > 0 ? -1 : 1; D.g.scale.x = sg; D.g.rotation.y = sg * -(Math.acos(Math.min(1, Math.abs(cy)))) + sg * -0.12; D.g.position.set(H.x - H.face * 0 + (V.yaw * 2 - 1) * 9.0, F + (up ? 0.12 : 0.02) + (up && H.fire === 'rest' ? Math.abs(Math.sin(t * 4)) * 0.05 : 0), -1.75);
    D.body.scale.set(1 + br * 0.008, 1 + br * 0.022, 1 + br * 0.02); D.body.position.y = 1.75 + (up ? 0.35 : -0.15);
    let prev = 0; for (let i = 0; i < NECK; i++) { const wind = H.fire === 'warn' ? 0.12 : 0, a = P[i] + wind + Math.sin(t * (up ? 1.7 : 1.15) - i * 0.4) * (up ? 0.05 : 0.012); V.neck[i] += (a - V.neck[i]) * k; D.neck[i].rotation.z = V.neck[i] - prev; prev = V.neck[i]; }
    V.head += (HEAD[mood] - V.head) * k; D.head.rotation.z = V.head - prev * (up ? 0.9 : 1); D.head.rotation.x = H.st === 'rise' ? Math.sin(t * 16) * 0.06 : 0;
    const lid = up ? 1 : H.eye === 'open' ? 1 : H.eye === 'warn' ? 0.12 + 0.1 * Math.sin(t * 22) : 0.0; V.lid += (lid - V.lid) * Math.min(1, dt * 12); D.eye.scale.set(1, Math.max(0.02, V.lid), 1); D.eye.position.z = 0.4 + V.lid * 0.07;
    const jaw = H.st === 'rise' && H.t > 0.5 ? 0.75 + Math.sin(t * 30) * 0.05 : H.fire === 'blow' ? 0.7 : H.fire === 'warn' ? 0.35 : up ? 0.12 : 0.03 + Math.max(0, br) * 0.03; V.jaw += (jaw - V.jaw) * Math.min(1, dt * 9); D.jaw.rotation.z = -V.jaw;
    for (let i = 0; i < TAIL; i++) { D.tail[i].rotation.z = (i === 0 ? 0.2 : i < 4 ? 0.05 : -0.02) + Math.sin(t * (up ? 2.6 : 0.6) - i * 0.6) * (up ? 0.12 : 0.02); D.tail[i].rotation.y = -0.06 * i * (up ? 0.3 : 1); }
    V.open += ((up ? 1 : 0) - V.open) * Math.min(1, dt * 2.2); if (up || V.open > 0.01 || !V.once) { V.once = 1; for (const w of D.wings) poseWing(w, V.open, up ? Math.sin(t * 3.2) * 0.13 * V.open : 0); }
    D.head.updateWorldMatrix(true, false); w3.set(2.0, -0.1, 0.1).applyMatrix4(D.head.matrixWorld); V.mouth.x = w3.x; V.mouth.y = w3.y; const fx = R.fx;
    // sleep comes out as smoke; waking as a roar; and then the fire
    if (!up && br > 0.35 && Math.random() < dt * 7) fx.dust(w3.x, w3.y + 0.1, w3.z + 0.2, { n: 1, vx: -0.7, vy: 0.25, s0: 0.12, s1: 0.75, life: 1.8, a: 0.22, col: [0.5, 0.47, 0.45] });
    if (H.eye === 'warn' && Math.random() < dt * 26) fx.dust(w3.x, w3.y + 0.1, w3.z + 0.2, { n: 1, vx: -2.4, vy: 0.2, s0: 0.12, s1: 0.8, life: 0.9, a: 0.4, col: [0.7, 0.62, 0.55] });
    if (H.fire === 'warn') { if (Math.random() < dt * 40) fx.fire(w3.x, w3.y, w3.z + 0.2, { n: 1, s: 1.0, life: 0.3, r: 1.8, g: 0.6 }); }
    if (H.fire === 'blow') { const end = H.x + H.face * (1 + H.reach), ty = F + 0.75, n = CALM.on ? 4 : 11; for (let i = 0; i < n; i++) { const u = Math.random(), sx = Math.abs(end - w3.x); fx.fire(w3.x + (end - w3.x) * u, w3.y + (ty - w3.y) * Math.min(1, u * 1.9), 0.1 + (w3.z) * (1 - u), { n: 1, s: 1.3 + u * 2.6, sp: 0.3 + u * 0.9, vx: H.face * (6 + sx * 0.2), vy: 0.2, life: 0.4, r: 1.5, g: 0.16 + (1 - u) * 0.32, b: 0.02 }); } if (Math.random() < dt * 18) fx.sparks(end, ty, 0.2, { n: 4, speed: 5, r: 2, g: 0.8, b: 0.2 }); }
    if (Math.random() < dt * 9) { const c = glints[Math.floor(Math.random() * glints.length)]; if (Math.abs(c[0] - R.cam.x) < 14) fx.glint(c[0], c[1], c[2] + 0.05, 0.35, [1.8, 1.4, 0.6]); }
  };
  return V;
}
// lights for the pool in render.js
export function hoardLights(R, W, cand, t) {
  const V = R.hoard, H = W.hoard; V.candles.forEach((c, i) => cand.push({ key: 'hc' + i, x: c[0], y: c[1] + 0.3, z: c[2] + 0.9, col: [1, 0.62, 0.26], int: 9 * (0.9 + 0.1 * Math.sin(t * 9 + i * 2)), range: 9, pri: 3 }));
  if (H.eye === 'open' && V.lid > 0.4) cand.push({ key: 'deye', x: V.mouth.x - H.face * 1.2, y: V.mouth.y + 0.8, z: 1.0, col: [1, 0.66, 0.12], int: 12, range: 6, pri: 9 });
  cand.push({ key: 'dragon', x: H.x - H.face * 3.4, y: W.M.arena.floorY + 5.2, z: 3.4, col: [1, 0.66, 0.36], int: H.st === 'sleep' ? 52 : 60, range: 18, pri: 9 });
  if (H.fire === 'blow') cand.push({ key: 'dfire', x: H.x + H.face * (2 + H.reach * 0.6), y: W.M.arena.floorY + 1.6, z: 1.4, col: [1, 0.42, 0.12], int: CALM.on ? 34 : 60 * (0.8 + Math.random() * 0.4), range: 16, pri: 10 });
}
