// The runaway cart: what you see. The rules are in ride.js. The line is built from four-metre pieces laid along the path
// just ahead of you and taken up behind you; every depth has its own rock, light and things standing beside the track.
import * as THREE from '../vendor/three.module.min.js';
import * as MD from './models.js?v=26';
import * as MD2 from './models2.js?v=26';
import { hdr, Kit, protoMake as make, PAL as C, modelRng as rng, modelFbm as fbm, box, cyl, sph, tor, cone, rbox, lump } from './models.js?v=26';
import { CALM } from './fx.js?v=26';
import { LANE, SEG, RIDE, at, world } from './ride.js?v=26';

const P2 = Math.PI / 2, obj = (x) => (x && x.group) ? x.group : x, AHEAD = 88;
const LOOK = [
  { fog: [0.055, 0.034, 0.020], den: 0.021, hs: [0.20, 0.14, 0.10], hg: [0.07, 0.05, 0.035], rock: 0x8d6a4c, floor: 0x6d5440, lan: [1, 0.62, 0.28], pit: [0.05, 0.10, 0.09], pk: 1 },
  { fog: [0.008, 0.050, 0.056], den: 0.020, hs: [0.08, 0.22, 0.24], hg: [0.02, 0.09, 0.09], rock: 0x4a6e68, floor: 0x3e564e, lan: [0.35, 1, 0.85], pit: [0.02, 0.34, 0.30], pk: 1.4 },
  { fog: [0.038, 0.020, 0.072], den: 0.019, hs: [0.20, 0.13, 0.32], hg: [0.07, 0.04, 0.12], rock: 0x6c5688, floor: 0x54466a, lan: [0.86, 0.5, 1], pit: [0.22, 0.07, 0.42], pk: 1.3 },
  { fog: [0.012, 0.040, 0.070], den: 0.021, hs: [0.11, 0.21, 0.31], hg: [0.03, 0.08, 0.12], rock: 0x5c7886, floor: 0x4c626c, lan: [0.5, 0.82, 1], pit: [0.02, 0.16, 0.30], pk: 1.2 },
  { fog: [0.092, 0.026, 0.010], den: 0.021, hs: [0.32, 0.12, 0.06], hg: [0.20, 0.05, 0.02], rock: 0x5e4038, floor: 0x46322c, lan: [1, 0.42, 0.14], pit: [1.5, 0.34, 0.05], pk: 2.2 },
];
// ------------------------------------------------------------------ the pieces
// tunnel wall: one shared profile at both ends so any piece meets any other, with its own bulges in between
const NA = 44, NX = 8;
const prof = (a) => { const c = Math.cos(a), s = Math.sin(a), e = 0.72, x = Math.sign(c) * Math.pow(Math.abs(c), e) * 4.9, y = s >= 0 ? Math.pow(s, 0.8) * 5.3 : 0; return [x, y]; };
function shellGeo(v) {
  const p = [], u = [], c = [], ix = []; for (let i = 0; i <= NX; i++) { const f = i / NX, w = Math.sin(f * Math.PI); for (let j = 0; j <= NA; j++) { const a = -0.06 + (j / NA) * (Math.PI + 0.12), [z, y] = prof(a), end = (fbm(Math.cos(a) * 2.1 + 9, Math.sin(a) * 2.1, 3) - 0.5) * 1.5, own = (fbm(Math.cos(a) * 3 + v * 7, Math.sin(a) * 3, f * 2.6 + v * 3) - 0.45) * 2.4 * w + (fbm(a * 9, f * 7, v) - 0.5) * 0.5 * w, k = 1 - (end + own) * 0.16; p.push((f - 0.5) * (SEG + 0.24), y * k - 0.1, z * k); u.push(f * 0.9 + v * 0.13, j / NA * 3.4); const sh = 0.62 + fbm(a * 5, f * 3, v + 4) * 0.62; c.push(sh, sh, sh); } }
  for (let i = 0; i < NX; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
function floorGeo(v) { const g = new THREE.PlaneGeometry(SEG + 0.24, 10.6, 8, 26); g.rotateX(-P2); const p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), w = Math.cos(x / (SEG + 0.24) * Math.PI); p.setY(i, (fbm(x * 1.3 + v * 9, 0, z * 1.3) - 0.5) * 0.3 * w + Math.max(0, Math.abs(z) - 3.4) * 0.35 - 0.05); const s = 0.55 + fbm(x * 2 + v, 3, z * 2) * 0.7; c.push(s, s, s); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g; }
// the rock face round a tunnel mouth, where the line comes out over nothing
function mouthGeo() { const p = [], u = [], c = [], ix = [], M = 9, A = 60; for (let i = 0; i <= M; i++) for (let j = 0; j <= A; j++) { const a = j / A * Math.PI * 2, [z0, y0] = a <= Math.PI ? prof(a) : [Math.cos(a) * 4.9, -Math.pow(-Math.sin(a), 0.5) * 0.5], k = i / M, R = 1 + k * k * 9, n = fbm(Math.cos(a) * (2 + i), Math.sin(a) * (2 + i), i * 0.8); p.push(-k * k * 7 + (n - 0.5) * 3.4 * Math.min(1, k * 4), y0 * (a > Math.PI ? 1 + k * k * 60 : R) - 0.1, z0 * R); u.push(j / A * 9, k * 5); const s = 0.5 + n * 0.8; c.push(s, s, s); } for (let i = 0; i < M; i++) for (let j = 0; j < A; j++) { const a = i * (A + 1) + j, b = a + A + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; }
// three tracks (mask says which are there), on sleepers underground or on a timber trestle out in the open
const track = (mask, cave) => make(`ride_track${mask}${cave ? 'c' : ''}`, () => {
  const K = new Kit(), R = K.root, r = rng(mask * 3 + (cave ? 50 : 0));
  for (const l of [-1, 0, 1]) {
    const z = l * LANE, on = mask & (1 << (l + 1));
    if (on) { for (let k = 0; k < 6; k++) K.add(rbox(0.22, 0.1, 1.42, 0.015), 'rough', 0x5a4028, [-SEG / 2 + (k + 0.5) * SEG / 6, 0.02, z], [0, (r() - 0.5) * 0.07, 0], 1, R, { grime: 0.45, freq: 7 }); for (const q of [-0.46, 0.46]) { K.add(box(SEG + 0.05, 0.09, 0.05), 'metal', 0x6d5446, [0, 0.12, z + q], null, 1, R, { grime: 0.35 }); K.add(box(SEG + 0.05, 0.02, 0.075), 'polish', 0xb8b2a8, [0, 0.17, z + q], null, 1, R, { grime: 0.1 }); } }
    else for (const e of [-1, 1]) { for (const q of [-0.46, 0.46]) K.add(box(0.5, 0.06, 0.05), 'metal', 0x6d5446, [e * (SEG / 2 - 0.12), 0.1, z + q], [0, 0, e * 0.35 * (0.6 + r())], 1, R); K.add(rbox(0.22, 0.1, 1.3, 0.015), 'rough', 0x5a4028, [e * (SEG / 2 - 0.1), 0.0, z], [0.1, 0.12 * e, 0], 1, R); K.add(rbox(0.05, 0.05, 1.5, 0.01), 'glow', hdr(0xff3a18, 1.7), [-SEG / 2 + 0.03, 0.02, z], null, e > 0 ? 1 : 0.001, R); }
    if (cave && on) { for (const q of [-0.62, 0.62]) K.add(rbox(SEG + 0.05, 0.2, 0.16, 0.02), 'rough', 0x4a3322, [0, -0.14, z + q], null, 1, R, { grime: 0.45, freq: 5 }); }
  }
  if (cave) { for (const x of [-SEG / 2 + 0.2]) { K.add(rbox(0.26, 0.26, 7.6, 0.02), 'rough', 0x4a3322, [x, -0.36, 0], null, 1, R, { grime: 0.45, freq: 5 }); for (const s of [-1, 1]) { K.rod('rough', 0x3e2a1c, [x, -0.4, s * 2.9], [x, -17, s * 5.4], 0.17, R, 7); K.rod('rough', 0x3e2a1c, [x, -0.4, s * 0.7], [x, -17, s * 1.6], 0.14, R, 7); } for (let j = 0; j < 4; j++) { const y = -1.2 - j * 3.6; K.rod('rough', 0x33231a, [x, y, -3.1 - j * 0.5], [x, y - 3.3, 3.6 + j * 0.5], 0.08, R, 5); K.rod('rough', 0x33231a, [x, y - 3.3, -3.6 - j * 0.5], [x, y, 3.1 + j * 0.5], 0.08, R, 5); } } }
  return K.build();
});
const frame = () => make('ride_frame', () => { const K = new Kit(), R = K.root; for (const s of [-1, 1]) { K.add(rbox(0.34, 4.6, 0.34, 0.03), 'rough', 0x5a4028, [0, 2.2, s * 4.05], [s * 0.05, 0, 0], 1, R, { grime: 0.45, freq: 5 }); K.rod('rough', 0x4a3322, [0, 3.2, s * 4.0], [0, 4.35, s * 2.7], 0.1, R, 6); for (const y of [0.9, 3.9]) K.add(rbox(0.38, 0.09, 0.38, 0.01), 'metal', C.ironDk, [0, y, s * (4.13 - y * 0.05)], null, 1, R); } K.add(rbox(0.4, 0.4, 8.7, 0.03), 'rough', 0x5a4028, [0, 4.5, 0], null, 1, R, { grime: 0.45, freq: 5 }); return K.build(); });
const lampOn = (b) => make('ride_lamp' + b, () => { const K = new Kit(), R = K.root, c = new THREE.Color(...LOOK[b].lan); K.rod('metal', C.ironDk, [0, 0.55, 0], [0, 0.2, 0], 0.012, R, 5); K.add(cyl(0.11, 0.13, 0.3, 12), 'glow', c.clone().multiplyScalar(4.2), [0, 0, 0], null, 1, R); for (const y of [-0.17, 0.17]) K.add(cyl(0.16, 0.16, 0.05, 12), 'metal', C.ironDk, [0, y, 0], null, 1, R); K.add(cone(0.17, 0.13, 12), 'metal', C.ironDk, [0, 0.26, 0], null, 1, R); for (let k = 0; k < 4; k++) K.rod('metal', C.ironDk, [Math.cos(k * P2) * 0.14, -0.16, Math.sin(k * P2) * 0.14], [Math.cos(k * P2) * 0.14, 0.17, Math.sin(k * P2) * 0.14], 0.01, R, 4); return K.build(); });
const rock = (v) => make('ride_rock' + v, () => { const K = new Kit(), R = K.root, r = rng(v + 3); for (let k = 0; k < 7; k++) K.add(lump('riderock' + k % 4, 0.5, 2, 0.28, 2.2, k % 4, 1, 0.85, 1), 'rough', k % 2 ? 0x8a7a6a : 0x6a5c50, [(r() - 0.5) * 0.7, 0.22 + (k > 3 ? 0.42 : 0), (k - (k > 3 ? 5 : 1.5)) * 0.42], [r() * 3, r() * 3, 0], 0.62 + r() * 0.5, R, { grime: 0.4, freq: 4 }); K.add(rbox(0.06, 0.62, 0.5, 0.015), 'rough', 0xe8b030, [-0.62, 1.0, 0], [0, 0, 0.1], 1, R, { grime: 0.25 }); for (const y of [0.8, 1.0, 1.2]) K.add(rbox(0.065, 0.09, 0.51, 0.01), 'rough', 0x1a1614, [-0.625 - (y - 1) * 0.1, y, 0], [0.5, 0, 0.1], 1, R); return K.build(); });
const crate = () => make('ride_crate', () => { const K = new Kit(), R = K.root; for (let k = 0; k < 5; k++) for (const s of [-1, 1]) { K.add(rbox(0.05, 0.17, 0.96, 0.01), 'rough', k % 2 ? 0x9a7044 : 0x855c34, [s * 0.44, 0.24 + k * 0.185, 0], null, 1, R, { grime: 0.45, freq: 7 }); K.add(rbox(0.96, 0.17, 0.05, 0.01), 'rough', k % 2 ? 0x9a7044 : 0x855c34, [0, 0.24 + k * 0.185, s * 0.44], null, 1, R, { grime: 0.45, freq: 7 }); K.add(rbox(0.17, 0.05, 0.96, 0.01), 'rough', k % 2 ? 0xa87c4c : 0x8f663a, [-0.37 + k * 0.185, 1.08, 0], null, 1, R, { grime: 0.45, freq: 7 }); } for (const s of [-1, 1]) { for (const y of [0.24, 1.0]) K.add(rbox(1.02, 0.14, 0.05, 0.01), 'rough', 0x6a4826, [0, y, s * 0.49], null, 1, R), K.add(rbox(0.05, 0.14, 1.02, 0.01), 'rough', 0x6a4826, [s * 0.49, y, 0], null, 1, R); } K.add(rbox(0.03, 0.34, 0.34, 0.02), 'glow', hdr(0xffc040, 1.5), [-0.5, 0.62, 0], [P2 / 2, 0, 0], 1, R); return K.build(); });
const beam = () => make('ride_beam', () => { const K = new Kit(), R = K.root; for (const s of [-1, 1]) { K.add(rbox(0.3, 2.2, 0.3, 0.02), 'rough', 0x5a4028, [0, 1.0, s * 3.45], null, 1, R, { grime: 0.45 }); K.add(cyl(0.09, 0.09, 0.2, 10), 'glow', hdr(0xff3018, 3.6), [-0.22, 2.2, s * 3.45], null, 1, R); } K.add(rbox(0.36, 0.5, 7.3, 0.03), 'rough', 0x6a4a2c, [0, 1.86, 0], [0.012, 0, 0], 1, R, { grime: 0.4, freq: 4 }); for (let k = 0; k < 13; k++) K.add(rbox(0.03, 0.62, 0.24, 0.01), k % 2 ? 'glow' : 'rough', k % 2 ? hdr(0xffb020, 0.75) : 0x181412, [-0.185, 1.86, -3.3 + k * 0.55], [0.6, 0, 0], [1, 0.82, 1], R); for (let k = 0; k < 9; k++) K.rod('rough', 0x6a543c, [0, 1.65, -3 + k * 0.75], [0.05, 1.42 - (k % 3) * 0.06, -3 + k * 0.75 + 0.05], 0.014, R, 4); return K.build(); });
const wagon = () => make('ride_cart', () => {
  const K = new Kit(), R = K.root, body = (a, b, h, f) => { const g = new THREE.CylinderGeometry(a, b, h, 4, 1, true); g.rotateY(Math.PI / 4); g.scale(1.2 * f, 1, 0.86); return g.toNonIndexed(); };
  const g1 = body(0.96, 0.76, 0.74, 1), g2 = body(0.93, 0.73, 0.73, -1); g1.computeVertexNormals(); g2.computeVertexNormals(); K.add(g1, 'metal', 0x7a4a34, [0, 0.76, 0], null, 1, R, { grime: 0.4, freq: 5 }); K.add(g2, 'metal', 0x3e2c22, [0, 0.76, 0], null, 1, R); K.add(box(1.25, 0.05, 0.9), 'metal', 0x3e2c22, [0, 0.42, 0], null, 1, R);
  for (const s of [-1, 1]) { K.add(rbox(1.74, 0.08, 0.08, 0.02), 'polish', 0x9a7a4a, [0, 1.13, s * 0.585], null, 1, R, { grime: 0.2 }); K.add(rbox(0.08, 0.08, 1.24, 0.02), 'polish', 0x9a7a4a, [s * 0.815, 1.13, 0], null, 1, R, { grime: 0.2 }); for (const x of [-0.5, 0, 0.5]) K.add(box(0.07, 0.72, 0.03), 'metal', 0x4a3428, [x, 0.76, s * 0.545], [-s * 0.16, 0, 0], 1, R); for (const z of [-0.36, 0.36]) K.add(box(0.03, 0.72, 0.07), 'metal', 0x4a3428, [s * 0.765, 0.76, z], [0, 0, s * -0.2], 1, R); }
  for (const x of [-0.52, 0.52]) { K.add(cyl(0.035, 0.035, 1.1, 8), 'metal', 0x2e2c2a, [x, 0.3, 0], [P2, 0, 0], 1, R); for (const z of [-0.46, 0.46]) { K.add(cyl(0.2, 0.2, 0.08, 20), 'metal', 0x4a4642, [x, 0.3, z], [P2, 0, 0], 1, R); K.add(cyl(0.24, 0.24, 0.025, 20), 'metal', 0x33302c, [x, 0.3, z - Math.sign(z) * 0.045], [P2, 0, 0], 1, R); K.add(cyl(0.06, 0.06, 0.11, 10), 'polish', 0x9a958e, [x, 0.3, z], [P2, 0, 0], 1, R); } }
  for (const z of [-0.3, 0.3]) { K.add(cyl(0.13, 0.11, 0.12, 14), 'polish', C.brass, [0.9, 0.92, z], [0, 0, P2], 1, R); K.add(cyl(0.1, 0.1, 0.02, 14), 'glow', hdr(0xffdc9a, 5), [0.965, 0.92, z], [0, 0, P2], 1, R); } K.add(rbox(0.05, 0.36, 0.36, 0.02), 'rough', 0xf0dca8, [-0.83, 0.76, 0], [0, 0, 0.2], 1, R); K.add(tor(0.1, 0.018, 18, 6), 'polish', C.gold, [-0.862, 0.76, 0], [0, P2, 0.2], 1, R);
  return K.build();
});
const buffer = () => make('ride_buffer', () => { const K = new Kit(), R = K.root; for (const l of [-1, 0, 1]) { const z = l * LANE; for (const q of [-0.45, 0.45]) { K.rod('rough', 0x5a4028, [0, 0, z + q], [0, 1.25, z + q], 0.11, R, 7); K.rod('rough', 0x5a4028, [1.1, 0, z + q], [0, 1.1, z + q], 0.09, R, 7); } K.add(rbox(0.26, 0.42, 1.5, 0.03), 'rough', 0xb03a2a, [-0.06, 0.95, z], null, 1, R, { grime: 0.3 }); for (const q of [-0.4, 0.4]) K.add(cyl(0.16, 0.16, 0.16, 14), 'metal', C.steel, [-0.24, 0.95, z + q], [0, 0, P2], 1, R); } return K.build(); });
const DRESS = [
  () => [[MD.barrel, 0], [MD.crate, 0], [MD.oreHeap], [MD2.lampPost], [MD.pipes, 3], [MD.sack, 0], [MD.beamEnd, 0]],
  () => [[MD.mushroom, 1.5], [MD.tallcap, 1.4], [MD.minicaps, 0x40fff0], [MD.mushroom, 2.3], [MD.fern, 0x3a7a4a], [MD.tallcap, 2]],
  () => [[MD.crystal, 1.5, 0xa060ff], [MD.crystal, 2.3, 0x60c0ff], [MD.geode, 1, 0xff9ac0], [MD.crystal, 1.8, 0xff70c0]],
  () => [[MD.pillarRuin], [MD.statue], [MD.icicles, 2], [MD.saltCubes, 1], [MD.anemone, 0x40f0d0], [MD.urn, 0]],
  () => [[MD.basalt, 2.4], [MD.vent], [MD.basalt, 3.4], [MD.girder, 1.6, 2.4], [MD.basalt, 1.6]],
];

// ------------------------------------------------------------------ the scene
export function loadRide(R, o, biome) {
  if (R.living) { R.living.dispose(); R.living = null; } if (R.loose) { R.loose.dispose(); R.loose = null; }
  if (R.ride) leaveRide(R);
  for (const c of [...R.level.children]) { R.level.remove(c); c.traverse?.((q) => { if (q.geometry && !q.geometry.userData.shared) q.geometry.dispose(); }); }
  R.views.clear(); R.emitters = []; R.fx.clear(); R.boss = null; R.cave = null; R.M = null; R.camp = null;
  R.leaveRide = () => leaveRide(R);
  const L = LOOK[biome] || LOOK[0]; R.scene.fog.color.setRGB(...L.fog); R.scene.fog.density = L.den; R.hemi.color.setRGB(...L.hs); R.hemi.groundColor.setRGB(...L.hg); R.r.setClearColor(new THREE.Color(...L.fog), 1);
  const G = new THREE.Group(); R.level.add(G); if (!R.player) R.makePlayer();
  const map = R.tex.rock.alb, wallM = new THREE.MeshStandardMaterial({ map, color: new THREE.Color(L.rock).multiplyScalar(1.7), vertexColors: true, roughness: 0.92, side: THREE.DoubleSide }), floorM = new THREE.MeshStandardMaterial({ map, color: new THREE.Color(L.floor).multiplyScalar(1.6), vertexColors: true, roughness: 0.96 });
  const V = R.ride = { G, o, biome, L, wallM, floorM, shells: [0, 1, 2, 3, 4, 5].map(shellGeo), floors: [0, 1, 2].map(floorGeo), mouth: mouthGeo(), segs: new Map(), its: new Map(), lamps: [], t: 0, roll: 0, fov: R.camera.fov, sh: 0, tilt: 0, cam: null, dress: DRESS[biome]() };
  V.cart = new THREE.Group(); V.body = wagon(); V.cart.add(V.body); V.seat = new THREE.Group(); V.cart.add(V.seat); G.add(V.cart);
  const pl = R.player; pl.root.visible = true; if (pl.dig) { V.home = pl.dig.root.parent; V.seat.add(pl.dig.root); }
  // the coins, all in one draw
  const cg = cyl(0.3, 0.3, 0.07, 22).clone(); cg.rotateX(P2); V.coins = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ color: 0xffc030, metalness: 0.85, roughness: 0.25, emissive: 0xb06a08, emissiveIntensity: 0.9 }), 160); V.coins.frustumCulled = false; V.coins.count = 0; G.add(V.coins);
  // what is far below the bridges: a slow glowing river
  V.pit = new THREE.Mesh(new THREE.PlaneGeometry(320, 320, 1, 1), new THREE.ShaderMaterial({ fog: false, uniforms: { uT: { value: 0 }, uC: { value: new THREE.Vector3(...L.pit) }, uF: { value: new THREE.Vector3(...L.fog) } }, vertexShader: 'varying vec2 vP; varying float vD; void main(){ vec4 w = modelMatrix * vec4(position,1.); vP = w.xz; vec4 p = viewMatrix * w; vD = length(p.xyz); gl_Position = projectionMatrix * p; }', fragmentShader: `varying vec2 vP; varying float vD; uniform float uT; uniform vec3 uC, uF; float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    void main(){ vec2 q = vP * .11 + vec2(uT*.12, uT*.05); float a = n(q + n(q*1.7 + uT*.1)*1.6), b = 1. - abs(a*2. - 1.); vec3 c = uC * (.18 + 1.5 * pow(clamp(b, 0., 1.), 5.)) + uC * .35 * n(vP*.7 + uT*.4) * b; gl_FragColor = vec4(mix(uF, c, exp(-vD * .016)), 1.); }` })); V.pit.rotation.x = -P2; G.add(V.pit);
  // air rushing past
  { const N = CALM.on ? 0 : 90, p = new Float32Array(N * 6); V.windS = Array.from({ length: N }, () => [Math.random() * 40, (Math.random() - 0.5) * 9, 0.4 + Math.random() * 4.4]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); V.wind = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: new THREE.Color(L.lan[0] * 0.5, L.lan[1] * 0.5, L.lan[2] * 0.5), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); V.wind.frustumCulled = false; G.add(V.wind); }
  // build one of everything now, off to the side, so nothing is made for the first time at speed
  const warm = new THREE.Group(); warm.add(frame(), lampOn(biome), rock(0), rock(1), crate(), beam(), buffer(), obj(MD.gem(0x40e0ff))); for (let m = 0; m < 8; m++) warm.add(track(m, true)); warm.add(track(7, false)); for (const [f, ...a] of V.dress) warm.add(obj(f(...a))); warm.position.set(20, -6, 0); G.add(warm);
  // and draw it all once, behind the black, with every kind of spark and dust: a first draw is what makes the driver finish a shader
  sync(R, V); warm.traverse((q) => { q.frustumCulled = false; }); const w = world(o, 8, 0, 1); R.fx.debris(w[0], w[1], w[2], { n: 2, speed: 1, s: 0.1 }); R.fx.dust(w[0], w[1], w[2], { n: 1, s0: 0.3, s1: 0.6, life: 0.2, a: 0.2 }); R.fx.sparks(w[0], w[1], w[2], { n: 2, speed: 1 }); R.fx.glint(w[0], w[1], w[2], 0.5); R.flash(w[0], w[1], w[2], 1, 0xffa050, 0.1, 5);
  V.wind.material.opacity = 0.01; rideFrame(R, 0.016); rideFrame(R, 0.016); G.remove(warm); R.fx.clear(); V.t = 0;
}
export function leaveRide(R) {
  const V = R.ride; if (!V) return; R.ride = null; R.camera.fov = V.fov; R.camera.up.set(0, 1, 0); R.camera.updateProjectionMatrix();
  const d = R.player && R.player.dig; if (d) { d.root.scale.y = d.root.scale.x; (V.home || R.scene).add(d.root); }
  V.wallM.dispose(); V.floorM.dispose(); for (const g of [...V.shells, ...V.floors, V.mouth]) g.dispose(); for (const m of [V.coins, V.pit, V.wind]) { m.geometry.dispose(); m.material.dispose(); } V.coins.dispose(); for (const k in V) if (/^pil\d/.test(k)) (V[k].geometry || V[k]).dispose?.(); R.level.remove(V.G);
  R.lamp.color.set(0xffd6a0);
}
const place = (o, g, s) => { const a = at(o, s - SEG / 2), b = at(o, s + SEG / 2), dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]; g.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); g.rotation.order = 'YZX'; g.rotation.set(0, Math.atan2(-dz, dx), Math.asin(dy / Math.hypot(dx, dy, dz))); };
function buildSeg(V, i) {
  const o = V.o, q = o.segs[i], g = new THREE.Group(), s = i * SEG + SEG / 2, r = rng(q.v), prev = o.segs[i - 1], next = o.segs[i + 1]; place(o, g, s); g.add(track(q.mask, q.cave)); g.userData.lamps = [];
  const lamp = (x, y, z) => { const l = lampOn(V.biome); l.position.set(x, y, z); g.add(l); g.userData.lamps.push([x, y, z]); };
  if (!q.cave) {
    const m = new THREE.Mesh(V.shells[q.v % 6], V.wallM); m.receiveShadow = true; if (q.v % 2) m.rotation.y = Math.PI; g.add(m); const f = new THREE.Mesh(V.floors[q.v % 3], V.floorM); f.receiveShadow = true; g.add(f);
    if (i % 3 === 0) { g.add(frame()); if (i % 2 === 0) lamp(-0.1, 3.75, (i % 4 ? 1 : -1) * 2.9); }
    if (r() < 0.62) { const [f2, ...a] = V.dress[Math.floor(r() * V.dress.length)], d = obj(f2(...a)); d.position.set((r() - 0.5) * 2.4, -0.02, (r() < 0.5 ? -1 : 1) * (3.75 + r() * 0.35)); d.rotation.y = r() * 6; const k = 0.75 + r() * 0.3; d.scale.multiplyScalar(k); g.add(d); }
    for (const [n, dir] of [[prev, 1], [next, -1]]) if (n && n.cave) { const w = new THREE.Mesh(V.mouth, V.wallM); w.position.x = -dir * SEG / 2; if (dir > 0) w.rotation.y = Math.PI; g.add(w); }
  } else {
    if (i % 3 === 0) { const s2 = i % 2 ? 1 : -1, K = lampPole(); K.position.set(-1.6, 0, s2 * 3.6); K.rotation.y = s2 > 0 ? 0 : Math.PI; g.add(K); lamp(-1.6, 2.1, s2 * 3.05); }
    // pillars and crystals standing up out of the dark, stone teeth hanging from above
    if (r() < 0.75) { const p = pillar(V, Math.floor(r() * 3)); p.position.set(0, -18, (r() < 0.5 ? -1 : 1) * (9 + r() * 15)); p.rotation.y = r() * 6; const k = 0.8 + r() * 0.9; p.scale.set(k, 0.75 + r() * 0.75, k); g.add(p); if (r() < 0.6) { const [f2, ...a] = V.dress[Math.floor(r() * V.dress.length)], d = obj(f2(...a)); d.position.set(0, p.position.y + 15.6 * p.scale.y, p.position.z); d.scale.multiplyScalar(2); g.add(d); } }
    if (r() < 0.6) { const p = pillar(V, 3 + Math.floor(r() * 3)); p.position.set(0, 20, (r() - 0.5) * 34); p.rotation.x = Math.PI; p.scale.set(0.8, 0.45 + r() * 0.35, 0.8); g.add(p); }
  }
  if (o.len && i === Math.floor(o.len / SEG)) { const b = buffer(); g.add(b); lamp(-1.4, 2.4, -3.2); lamp(-1.4, 2.4, 3.2); }
  return g;
}
const lampPole = () => make('ride_pole', () => { const K = new Kit(), R = K.root; K.add(rbox(0.14, 2.9, 0.14, 0.02), 'rough', 0x4a3322, [0, 1.2, 0], null, 1, R, { grime: 0.4 }); K.add(rbox(0.09, 0.09, 0.8, 0.01), 'rough', 0x4a3322, [0, 2.62, -0.35], null, 1, R); return K.build(); });
const pillar = (V, v) => { const key = 'pil' + v; if (!V[key]) { const g = new THREE.CylinderGeometry(v > 2 ? 0.1 : 1.2, 3.4, 16, 18, 16), p = g.attributes.position, c = []; g.translate(0, 8, 0); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 0.65 + fbm(x * 0.5 + v * 9, y * 0.3, z * 0.5) * 0.8; p.setX(i, x * n * (v < 3 && y > 14.5 ? 0.86 : 1)); p.setZ(i, z * n * (v < 3 && y > 14.5 ? 0.86 : 1)); if (y > 15) p.setY(i, y - Math.hypot(x, z) * 0.7 - fbm(x * 2, v, z * 2) * 0.9); const s = 0.4 + fbm(x, y * 0.6, z + v) * 0.8; c.push(s, s, s); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); V[key] = g; } return new THREE.Mesh(V[key], V.wallM); };
function buildItem(V, it) {
  const g = new THREE.Group(), p = at(V.o, it.s); let m = null;
  if (it.k === 'rock') m = rock(Math.floor(it.s) % 2); else if (it.k === 'crate') m = crate(); else if (it.k === 'beam') m = beam(); else if (it.k === 'gem') { m = obj(MD.gem([0x40e0ff, 0xff50a0, 0x60ff90][Math.floor(it.s) % 3])); m.scale.multiplyScalar(2.1); m.position.y = it.y; }
  if (!m) return null; g.add(m); g.position.set(p[0] + Math.sin(p[3]) * (it.k === 'beam' ? 0 : it.lane * LANE), p[1], p[2] + Math.cos(p[3]) * (it.k === 'beam' ? 0 : it.lane * LANE)); g.rotation.y = p[3]; g.userData.m = m; return g;
}
function sync(R, V) {
  const o = V.o, i0 = Math.max(0, Math.floor((o.s - 12) / SEG)), i1 = Math.min(o.segs.length - 2, Math.floor((o.s + AHEAD) / SEG));
  for (const [i, g] of V.segs) if (i < i0 || i > i1) { V.G.remove(g); V.segs.delete(i); }
  let made = 0; for (let i = i0; i <= i1; i++) if (!V.segs.has(i)) { const g = buildSeg(V, i); V.segs.set(i, g); V.G.add(g); if (++made > 3 && V.t > 0.5) break; }
  for (const [it, g] of V.its) if (it.s < o.s - 10 || (it.got && it.k !== 'rock' && it.k !== 'beam')) { V.G.remove(g); V.its.delete(it); }
  for (let i = o.head; i < o.items.length; i++) { const it = o.items[i]; if (it.s > o.s + AHEAD - 8) break; if (it.k === 'coin' || it.k === 'gap' || it.got || V.its.has(it)) continue; const g = buildItem(V, it); if (g) { V.its.set(it, g); V.G.add(g); } }
}
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S1 = new THREE.Vector3(1, 1, 1), T1 = new THREE.Vector3();
// things the rules say have just happened
export function rideEvent(R, e) {
  const V = R.ride; if (!V) return; const o = V.o, w = world(o, e.s ?? o.s, e.lane != null ? e.lane * LANE : o.x, e.y ?? o.y + 0.8);
  if (e.k === 'coin') { for (let i = 0; i < 3; i++) R.fx.glint(w[0], w[1] + (Math.random() - 0.5) * 0.5, w[2], 0.7, [1.8, 1.2, 0.4]); }
  else if (e.k === 'gem') { for (let i = 0; i < 12; i++) R.fx.glint(w[0] + (Math.random() - 0.5), w[1] + (Math.random() - 0.5), w[2] + (Math.random() - 0.5), 1.1, [0.7, 1.7, 2]); R.flash(w[0], w[1], w[2], 14, 0x80e0ff, 0.4, 9); }
  else if (e.k === 'crate') { V.sh = Math.max(V.sh, 0.25); for (let i = 0; i < 9; i++) R.fx.debris(w[0] + (Math.random() - 0.5) * 0.7, w[1] + (Math.random() - 0.5) * 0.7, w[2] + (Math.random() - 0.5) * 0.7, { n: 1, speed: 7, s: 0.16 }); for (let i = 0; i < 8; i++) R.fx.glint(w[0], w[1] + Math.random(), w[2] + (Math.random() - 0.5), 0.9, [1.8, 1.2, 0.4]); R.fx.dust(w[0], w[1], w[2], { n: 5, s0: 0.3, s1: 1.6, life: 0.8, a: 0.4 }); }
  else if (e.k === 'bump' || e.k === 'crash') { V.sh = 1; V.tilt = (Math.random() < 0.5 ? -1 : 1) * 0.5; R.fx.sparks(w[0], w[1], w[2], { n: 34, speed: 9, grav: 9, s: 0.12 }); R.fx.dust(w[0], w[1], w[2], { n: 10, s0: 0.5, s1: 2.4, life: 1.1, a: 0.5 }); R.flash(w[0], w[1] + 1, w[2], 24, 0xffa050, 0.35, 12); }
  else if (e.k === 'land') { V.sh = Math.max(V.sh, 0.3); V.squash = 1; for (const z of [-0.5, 0.5]) { const q = world(o, o.s, o.x + z, 0.15); R.fx.sparks(q[0], q[1], q[2], { n: 12, speed: 5, grav: 9, s: 0.09 }); } }
}
export function rideFrame(R, dt) {
  const V = R.ride; if (!V) return; const o = V.o, L = V.L; R.time += dt; V.t += dt; const t = R.time; sync(R, V);
  if (R.beam) R.beam.visible = false; if (R.blob) R.blob.visible = false; V.sh = Math.max(0, V.sh - dt * 2.2); V.tilt *= Math.exp(-dt * 4); V.squash = Math.max(0, (V.squash || 0) - dt * 4);
  const p = at(o, o.s), lean = Math.max(-1, Math.min(1, (o.lane * LANE - o.x) / LANE)), w = world(o, o.s, o.x, o.y), rattle = (Math.sin(t * 71) + Math.sin(t * 47)) * 0.006 * Math.min(1, o.v / 20), fall = o.over === 'crash' ? Math.min(1, o.overT * 1.8) : 0;
  V.cart.position.set(w[0], w[1] + 0.02 + rattle, w[2]); V.cart.rotation.order = 'YZX'; V.cart.rotation.set(lean * 0.2 + V.tilt + fall * 1.15, p[3] - lean * 0.34, p[4] + Math.max(-0.35, Math.min(0.3, o.vy * 0.035))); const sq = Math.sin(V.squash * 3.14) * 0.1; V.cart.scale.set(1 + sq * 0.5, 1 - sq, 1 + sq * 0.5);
  V.roll += dt * o.v; const dk = o.duck > 0 ? 1 : 0; V.dk = (V.dk || 0) + (dk - (V.dk || 0)) * Math.min(1, dt * 16);
  const d = R.player.dig; if (d) { V.seat.position.set(-0.12 - V.dk * 0.42, 0.44 - V.dk * 0.1, 0); V.seat.rotation.set(-lean * 0.3, 0, -V.dk * 1.12); d.update(dt, { x: 0, y: 0, z: 0, yaw: 0, face: 1, vx: 0, vy: 0, ground: true, pickF: -1, throwF: -1, aim: 0 }); for (const m of R.player.mats) m.emissive.setRGB(0, 0, 0); d.root.visible = !(o.inv > 0 && !o.over && Math.floor(t * 14) % 2); }
  // coins and gems turning in the air
  let n = 0; for (let i = o.head; i < o.items.length && n < 160; i++) { const it = o.items[i]; if (it.s > o.s + AHEAD) break; if (it.k !== 'coin' || it.got || it.s < o.s - 4) continue; const c = world(o, it.s, it.lane * LANE, it.y + Math.sin(t * 3 + it.s) * 0.05); V.coins.setMatrixAt(n++, M4.compose(T1.set(c[0], c[1], c[2]), Q.setFromEuler(E.set(0, t * 3.4 + it.s * 0.35, 0)), S1)); } V.coins.count = n; V.coins.instanceMatrix.needsUpdate = true;
  for (const [it, g] of V.its) if (it.k === 'gem') g.userData.m.rotation.y = t * 2.4;
  // sparks off the wheels in the bends, fire and dust of the depth
  if (o.v > 8 && o.y <= 0 && !o.over && Math.random() < dt * (10 + Math.abs(lean) * 120)) { const q = world(o, o.s - 0.5, o.x + (Math.random() < 0.5 ? -0.5 : 0.5), 0.18); R.fx.sparks(q[0], q[1], q[2], { n: 2, speed: 3.5, grav: 8, s: 0.07, life: 0.5 }); }
  if (Math.random() < dt * 9) { const q = world(o, o.s + 12 + Math.random() * 26, (Math.random() - 0.5) * 9, Math.random() * 4); if (V.biome === 4) R.fx.sparks(q[0], q[1], q[2], { n: 1, speed: 1.2, grav: -1.4, life: 2, s: 0.09 }); else R.fx.glint(q[0], q[1], q[2], 0.6, L.lan.map((c) => c * 0.8)); }
  // camera: behind and above, swinging wide in the bends, wider lens the faster you go
  const cam = R.camera, asp = cam.aspect, back = (asp < 1 ? 8.2 : 6.1) + (o.over === 'station' ? Math.min(3, o.overT) : 0), k = V.cam ? 1 - Math.exp(-dt * 9) : 1; V.cam = V.cam || { x: o.x, y: 0 }; V.cam.x += (o.x * 0.72 - V.cam.x) * k; V.cam.y += (o.y * 0.35 - V.cam.y) * k;
  const c = world(o, Math.max(0, o.s - back), V.cam.x, (asp < 1 ? 4.1 : 3.35) + V.cam.y), f = world(o, o.s + 9, V.cam.x * 0.85, 0.7 + V.cam.y), sh = (CALM.on ? 0.3 : 1) * (V.sh * V.sh * 0.32 + Math.min(1, o.v / 27) * 0.016); if (o.s < back) { c[0] -= back - o.s; }
  cam.position.set(c[0] + (Math.random() - 0.5) * sh, c[1] + (Math.random() - 0.5) * sh, c[2] + (Math.random() - 0.5) * sh); cam.up.set(0, 1, 0); cam.lookAt(f[0], f[1], f[2]); cam.rotateZ(-lean * 0.035 + (at(o, o.s + 14)[3] - p[3]) * 0.3); const fv = (asp < 1 ? 66 : 54) + (CALM.on ? 0 : 14 * Math.max(0, (o.v - 12) / 18)); if (Math.abs(cam.fov - fv) > 0.05) { cam.fov += (fv - cam.fov) * Math.min(1, dt * 3); cam.updateProjectionMatrix(); }
  V.pit.position.set(w[0], w[1] - 17, w[2]); V.pit.material.uniforms.uT.value = t;
  if (V.windS.length) { const a = V.wind.geometry.attributes.position, st = Math.max(0, o.v - 13) * 0.075; V.windS.forEach((q, i) => { q[0] -= o.v * 1.5 * dt; if (q[0] < -4) { q[0] = 30 + Math.random() * 12; q[1] = (Math.random() < 0.5 ? -1 : 1) * (1.6 + Math.random() * 2.8); q[2] = 0.6 + Math.random() * 3.6; } const h = world(o, Math.max(0, o.s + q[0]), q[1], q[2]), e = world(o, Math.max(0, o.s + q[0] + st), q[1], q[2]); a.setXYZ(i * 2, ...h); a.setXYZ(i * 2 + 1, ...e); }); a.needsUpdate = true; V.wind.material.opacity = Math.min(0.42, Math.max(0, (o.v - 13) * 0.04)); }
  // lights: the lanterns coming up, the cart's own lamps, and a warm fill on you
  const near = []; for (const [i, g] of V.segs) { const s = i * SEG + 2; if (s < o.s - 7 || s > o.s + 46) continue; g.updateMatrixWorld(); for (const l of g.userData.lamps) { T1.set(l[0], l[1], l[2]).applyMatrix4(g.matrixWorld); near.push([s < o.s ? (o.s - s) * 3 : s - o.s, T1.x, T1.y, T1.z]); } } near.sort((a, b) => a[0] - b[0]);
  R.pool.forEach((q, i) => { const e = near[i]; q.key = null; if (!e) { q.l.intensity = 0; return; } q.l.position.set(e[1], e[2], e[3]); q.l.color.setRGB(...L.lan); q.l.distance = 15; q.l.intensity = 26 * Math.min(1, (46 - Math.min(46, e[0])) / 12) * (0.94 + Math.sin(t * 13 + i * 2.7) * 0.05); });
  for (const F of R.flashes) { if (F.t > 0) { F.t = Math.max(0, F.t - dt); F.l.intensity = F.i0 * F.t / F.max; } else F.l.intensity = 0; }
  const h = world(o, o.s - 1.2, o.x * 0.9, 3.3 + o.y), a = world(o, o.s + 15, o.x * 0.5, 0.2); R.lamp.color.setRGB(1, 0.86, 0.64); R.lamp.position.set(...h); R.lamp.target.position.set(...a); R.lamp.intensity = 330; R.lamp.distance = 62; R.lamp.angle = 0.55; const fl = world(o, o.s - 3.2, o.x + 1.4, 3.2); R.fill.color.setRGB(1, 0.86, 0.7); R.fill.position.set(...fl); R.fill.intensity = 9;
  R.fx.U.uLampPos.value.copy(R.lamp.position); R.fx.U.uLampDir.value.copy(R.lamp.target.position).sub(R.lamp.position).normalize(); R.fx.U.uLampCol.value.setRGB(1, 0.86, 0.64);
  R.fx.update(dt); if (!V.tint) V.tint = new THREE.Vector3(1.02, 1, 0.98); R.flashScreen.w = Math.max(0, R.flashScreen.w - dt * 1.4);
  R.post.render(R.scene, cam, { bloom: 0.8, exposure: 1.25, chroma: 0.0012 + Math.max(0, o.v - 16) * 0.0002 + V.sh * 0.003, time: t, desat: 0, fade: 0, vignette: 0.75, flash: R.flashScreen, tint: V.tint, shocks: [], lens: [], threshold: 0.95 });
}
