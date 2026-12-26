// Models for everything version 2 put in the caves: old lanterns, singing crystals, the ore chute, the shrine, the mole
// and his stall, signposts, the pack rat, powder barrels, bounce caps, power-ups, critters, minerals, fish and the pit
// canary. Same kit, same shared materials and the same conventions as models.js (metres, +Y up, faces +X, feet at 0).
import * as THREE from '../vendor/three.module.min.js';
import * as MD from './models.js?v=22';
import { hdr, relic, oilCan, dynamite, flare, canteen, keg, Kit, protoMake as make, by, PAL as C, modelRng as rng, box, cyl, sph, hemi, cap, tor, cone, octa, rbox, lathe, tube, plate, lump, roughen, prism } from './models.js?v=22';
import { CRITTERS, MINERALS, FISH, DOGS } from './content.js?v=22';

const P2 = Math.PI / 2;
const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
export const CHIME_COL = [0xff5a86, 0x5ad0ff, 0xffd24a];

// ------------------------------------------------------------------ an old lantern on an iron crook
export function lampPost() {
  const g = make('v2lamp', () => {
    const K = new Kit(), R = K.root;
    K.add(lump('lpbase', 0.2, 1, 0.25, 3, 3, 1.3, 0.55, 1.1), 'rough', C.rockDk, [0, 0.06, 0], null, 1, R, { grime: 0.4 });
    K.add(lump('lpb2', 0.11, 1, 0.3, 3, 8, 1.2, 0.7, 1), 'rough', C.rock, [0.2, 0.05, 0.1], null, 1, R);
    K.add(cyl(0.022, 0.03, 1.75, 8), 'metal', C.ironDk, [0, 0.9, 0], null, 1, R, { grime: 0.35 });
    K.add(tube('lpcrook', [[0, 1.7, 0], [0.02, 1.95, 0], [0.16, 2.06, 0], [0.32, 2.0, 0], [0.36, 1.88, 0]], 0.02, 20, 7), 'metal', C.ironDk, null, null, 1, R);
    K.add(tube('lpcurl', [[0, 1.5, 0], [0.1, 1.56, 0], [0.17, 1.66, 0], [0.12, 1.74, 0], [0.06, 1.69, 0]], 0.01, 18, 5), 'metal', C.ironDk, null, null, 1, R);
    for (const y of [0.5, 1.2]) K.add(tor(0.034, 0.012, 10, 5), 'metal', C.brass, [0, y, 0], [P2, 0, 0], 1, R);
    const L = K.group('lan', R, 0.36, 1.86, 0);
    K.add(tor(0.05, 0.008, 14, 5), 'metal', 0x3a3632, [0, -0.04, 0], null, 1, L);
    K.add(cone(0.15, 0.12, 8), 'metal', 0x5a4630, [0, -0.13, 0], null, 1, L, { grime: 0.35 });
    K.add(cyl(0.12, 0.12, 0.025, 8), 'metal', C.brass, [0, -0.195, 0], null, 1, L);
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; K.rod('metal', 0x3a3632, [Math.cos(a) * 0.115, -0.2, Math.sin(a) * 0.115], [Math.cos(a) * 0.115, -0.5, Math.sin(a) * 0.115], 0.007, L, 4); }
    K.add(cyl(0.13, 0.14, 0.06, 8), 'metal', 0x5a4630, [0, -0.52, 0], null, 1, L, { grime: 0.3 });
    K.add(cyl(0.095, 0.1, 0.28, 12), 'gloss', 0x2a2620, [0, -0.35, 0], null, 1, L, { own: 'dark', grime: 0.5 });
    K.add(lathe('lpfl', [[0, -0.48], [0.055, -0.44], [0.075, -0.36], [0.05, -0.27], [0, -0.21]], 14), 'glow', hdr(0xffb050, 5), null, null, 1, L, { own: 'lit' });
    K.add(cyl(0.1, 0.1, 0.27, 14, true), 'ghost', hdr(0xffa040, 0.8), [0, -0.35, 0], null, 1, L, { own: 'lit' });
    return K.build();
  });
  return { group: g, lan: by(g, 'lan'), lit: g.getObjectsByProperty('name', 'lit'), dark: by(g, 'dark') };
}

// ------------------------------------------------------------------ a geode, still shut, with light leaking from its seams
export function geodeShut(hex = 0xa060ff, v = 0) {
  return make(`v2geode${hex},${v}`, () => {
    const K = new Kit(), R = K.root, r = rng(40 + v);
    K.add(lump('gsh' + v, 0.33, 3, 0.2, 2.4, 20 + v, 1.12, 0.95, 1), 'rough', 0x6a6058, [0, 0.3, 0], [0, v, 0.1], 1, R, { grime: 0.5, freq: 9 });
    for (let k = 0; k < 7; k++) { const a = -0.9 + k * 0.32; K.add(octa(0.055), 'glow', hdr(hex, 2.4 + r()), [Math.cos(a + 0.4) * 0.27, 0.32 + Math.sin(a) * 0.24, 0.24 - Math.abs(k - 3) * 0.018], [r() * 3, r() * 3, 0], [1.3, 0.55, 0.8], R); }
    for (let k = 0; k < 5; k++) K.add(prism(0.035, 0.16 + r() * 0.08), 'crystal', mix(hex, 0xffffff, 0.35), [-0.1 + k * 0.06, 0.4 + r() * 0.12, 0.2], [0.8 + r() * 0.4, 0, (k - 2) * -0.35], 1, R);
    for (let k = 0; k < 5; k++) K.add(lump('gsb' + (k % 3), 0.07, 1, 0.3, 3, k, 1.2, 0.7, 1), 'rough', C.rockDk, [Math.cos(k * 1.4) * 0.4, 0.03, Math.sin(k * 1.4) * 0.25 + 0.05], [0, k, 0], 1, R);
    return K.build();
  });
}

// ------------------------------------------------------------------ the singing crystals: three tuned prisms on a carved stone step
export function chimes() {
  const g = make('v2chimes', () => {
    const K = new Kit(), R = K.root;
    K.add(roughen('chst', rbox(4.6, 0.16, 0.95, 0.04), 0.014, 4, 3), 'rough', C.stone, [0, 0.08, 0], null, 1, R, { grime: 0.4 });
    K.add(roughen('chst2', rbox(4.2, 0.08, 0.7, 0.03), 0.01, 5, 6), 'rough', 0x766e60, [0, 0.2, 0], null, 1, R, { grime: 0.35 });
    for (let k = 0; k < 15; k++) K.add(box(0.12, 0.035, 0.012), 'glow', hdr(0x8a7ad8, 0.7), [-2.1 + k * 0.3, 0.08, 0.478], [0, 0, k % 2 ? 0.7 : -0.7], 1, R);
    [0, 1, 2].forEach((i) => {
      const x = (i - 1) * 1.6, h = 1.35 - i * 0.22, col = CHIME_COL[i], c = K.group('c' + i, R, x, 0.24, 0);
      K.add(cyl(0.27, 0.33, 0.14, 6), 'rough', 0x5c554c, [0, 0.05, 0], null, 1, c, { grime: 0.4 });
      K.add(tor(0.27, 0.025, 18, 6), 'polish', C.brass, [0, 0.12, 0], [P2, 0, 0], 1, c);
      K.add(prism(0.2, h, 0.28), 'crystal', mix(col, 0xffffff, 0.3), [0, 0.1, 0], [0, 0.3, 0], 1, c, { grime: 0.05 });
      K.add(prism(0.085, h * 0.85, 0.3), 'glow', hdr(col, 0.9), [0, 0.13, 0], null, 1, c);
      for (const s of [-1, 1]) K.add(prism(0.07, h * 0.42), 'crystal', mix(col, 0xffffff, 0.2), [s * 0.2, 0.08, 0.06], [0.15, 0, -s * 0.35], 1, c);
      K.add(prism(0.24, h * 1.06, 0.3), 'ghost', hdr(col, 1.5), [0, 0.08, 0], [0, 0.3, 0], 1, c, { own: 'halo' + i });
    });
    return K.build();
  });
  return { group: g, halo: [0, 1, 2].map((i) => by(g, 'halo' + i)), c: [0, 1, 2].map((i) => by(g, 'c' + i)) };
}

// ------------------------------------------------------------------ a timber ore chute with a brass lever
export function chute() {
  const g = make('v2chute', () => {
    const K = new Kit(), R = K.root, W = (x, y, z, sx, sy, sz, col, rz = 0, ry = 0) => K.add(rbox(sx, sy, sz, 0.012), 'rough', col, [x, y, z], [0, ry, rz], 1, R, { grime: 0.45, freq: 9 });
    for (const [x, z] of [[-0.25, -0.4], [1.0, -0.4], [-0.25, 0.3], [1.0, 0.3]]) W(x, 1.0, z, 0.13, 2.0, 0.13, C.woodDk);
    for (const z of [-0.4, 0.3]) { W(0.37, 1.95, z, 1.55, 0.13, 0.12, C.wood); K.rod('rough', C.woodDk, [-0.25, 0.3, z], [1.0, 1.7, z], 0.04, R, 6, { grime: 0.4 }); }
    // the hopper, wide at the top, heaped with ore
    for (let k = 0; k < 4; k++) { W(0.37, 2.1 + k * 0.12, 0.34 + k * 0.05, 1.3 + k * 0.1, 0.115, 0.035, k % 2 ? C.wood : C.wood2); W(0.37, 2.1 + k * 0.12, -0.44 - k * 0.05, 1.3 + k * 0.1, 0.115, 0.035, C.woodDk); }
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) W(0.37 + s * (0.66 + k * 0.05), 2.1 + k * 0.12, -0.05, 0.035, 0.115, 0.8 + k * 0.09, C.wood);
    for (const x of [-0.05, 0.8]) W(x, 2.28, 0.44, 0.06, 0.56, 0.02, C.iron);
    const r = rng(8);
    for (let k = 0; k < 22; k++) K.add(lump('chr' + (k % 4), 0.12, 1, 0.3, 2.6, k % 4), k % 3 ? 'rough' : 'polish', k % 3 ? (k % 2 ? C.rock : C.rockDk) : C.gold, [0.37 + (r() - 0.5) * 1.2, 2.5 + r() * 0.2, -0.05 + (r() - 0.5) * 0.75], [r() * 3, r() * 3, 0], k % 3 ? 1.1 : 0.75, R, { grime: 0.25 });
    // the tongue it pours down
    W(0.5, 1.92, 0.42, 0.62, 0.04, 0.5, C.wood2, 0, 0); for (const s of [-1, 1]) W(0.5 + s * 0.32, 1.98, 0.42, 0.035, 0.16, 0.52, C.woodDk);
    K.add(rbox(0.56, 0.02, 0.5, 0.005), 'metal', 0x8a8078, [0.5, 1.945, 0.42], null, 1, R, { grime: 0.4 });
    // a painted board
    W(0.37, 1.55, 0.38, 0.95, 0.28, 0.03, 0x8a6a3a); for (let k = 0; k < 3; k++) K.add(box(0.12, 0.13, 0.01), 'rough', 0xe8d8b0, [0.12 + k * 0.25, 1.55, 0.4], [0, 0, 0], 1, R, { grime: 0.1 });
    // the lever, on a stone foot
    K.add(rbox(0.34, 0.24, 0.34, 0.03), 'rough', C.stone, [-0.9, 0.12, 0], null, 1, R, { grime: 0.4 });
    K.add(rbox(0.12, 0.2, 0.2, 0.02), 'metal', C.iron, [-0.9, 0.3, 0], null, 1, R);
    const L = K.group('lever', R, -0.9, 0.34, 0.02);
    K.add(cyl(0.022, 0.028, 0.85, 8), 'metal', 0x9a938a, [0, 0.42, 0], null, 1, L, { grime: 0.25 });
    K.add(sph(0.075, 14, 10), 'gloss', 0xc02a1a, [0, 0.88, 0], null, 1, L, { grime: 0.1 });
    K.add(tube('chrope', [[-0.9, 0.42, -0.05], [-0.5, 1.3, -0.1], [-0.2, 1.95, -0.1]], 0.014, 18, 5), 'rough', C.hemp, null, null, 1, R);
    return K.build();
  });
  return { group: g, lever: by(g, 'lever') };
}

// ------------------------------------------------------------------ the shrine: a carved niche, a little hooded idol, candles, a bowl
export function shrine() {
  const g = make('v2shrine', () => {
    const K = new Kit(), R = K.root, st = C.stone, r = rng(5);
    K.add(roughen('sh1', rbox(2.2, 0.22, 1.1, 0.05), 0.02, 4, 2), 'rough', 0x6f685b, [0, 0.11, 0], null, 1, R, { grime: 0.45 });
    K.add(roughen('sh2', rbox(1.7, 0.2, 0.85, 0.05), 0.02, 4, 5), 'rough', st, [0, 0.31, -0.05], null, 1, R, { grime: 0.4 });
    for (const s of [-1, 1]) {
      K.add(roughen('shcol', cyl(0.14, 0.17, 1.7, 8), 0.018, 4, 1), 'rough', st, [s * 0.72, 1.24, -0.25], [0, s, 0], 1, R, { grime: 0.45 });
      K.add(rbox(0.42, 0.13, 0.42, 0.03), 'rough', 0x766e60, [s * 0.72, 2.12, -0.25], null, 1, R); K.add(rbox(0.4, 0.12, 0.4, 0.03), 'rough', 0x766e60, [s * 0.72, 0.45, -0.25], null, 1, R);
    }
    K.add(roughen('shlin', rbox(2.1, 0.26, 0.5, 0.05), 0.02, 4, 8), 'rough', st, [0, 2.31, -0.25], null, 1, R, { grime: 0.4 });
    K.add(plate('shped', [[-1.05, 0], [1.05, 0], [0.55, 0.3], [0, 0.48], [-0.55, 0.3]], 0.42, 0.02), 'rough', 0x7a7264, [0, 2.44, -0.25], null, 1, R, { grime: 0.4 });
    K.add(tor(0.13, 0.025, 20, 6), 'glow', hdr(0x6ff0d8, 1.8), [0, 2.62, 0.0], null, 1, R); K.add(octa(0.07), 'glow', hdr(0x9affe8, 2.6), [0, 2.62, 0.0], null, 1, R);
    K.add(rbox(1.2, 1.6, 0.1, 0.03), 'rough', 0x3a3530, [0, 1.25, -0.45], null, 1, R, { grime: 0.6 });
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; K.add(box(0.03, 0.14, 0.012), 'glow', hdr(0x5ad8c8, 1.1), [Math.cos(a) * 0.46, 1.42 + Math.sin(a) * 0.46, -0.39], [0, 0, a - P2], 1, R); }
    // the idol
    K.add(lathe('shid', [[0.26, 0], [0.24, 0.2], [0.17, 0.52], [0.19, 0.68], [0.08, 0.78], [0, 0.78]], 18), 'rough', 0x8d8574, [0, 0.42, -0.12], null, [1, 1, 0.85], R, { grime: 0.4 });
    K.add(roughen('shhd', hemi(0.21, 16, 8), 0.012, 4, 6), 'rough', 0x7a7264, [0, 1.2, -0.13], [0.35, 0, 0], [1, 1.35, 1.05], R, { grime: 0.4 });
    K.add(sph(0.14, 12, 8), 'rough', 0x14110f, [0, 1.25, 0.0], null, [1, 1.1, 0.6], R, { grime: 0 });
    for (const s of [-1, 1]) K.add(sph(0.024, 8, 6), 'glow', hdr(0x7affe8, 5), [s * 0.055, 1.27, 0.085], null, 1, R);
    K.add(cyl(0.2, 0.12, 0.09, 18), 'polish', C.brass, [0, 0.86, 0.17], null, 1, R, { grime: 0.2 });
    for (let k = 0; k < 7; k++) K.add(cyl(0.05, 0.05, 0.014, 12), 'polish', C.gold, [(r() - 0.5) * 0.2, 0.91 + k * 0.006, 0.17 + (r() - 0.5) * 0.16], [r() * 0.6, 0, r() * 0.6], 1, R);
    for (const [x, z, h] of [[-0.5, 0.25, 0.2], [-0.66, 0.2, 0.12], [0.5, 0.26, 0.15], [0.67, 0.18, 0.24], [-0.38, 0.34, 0.09], [0.36, 0.34, 0.1]]) {
      K.add(cyl(0.04, 0.05, h, 10), 'gloss', 0xe8dcc0, [x, 0.41 + h / 2, z], null, 1, R, { grime: 0.15 });
      K.add(cone(0.022, 0.09, 8), 'glow', hdr(0xffb040, 6), [x, 0.41 + h + 0.055, z], null, 1, R, { own: 'flame' });
    }
    for (let k = 0; k < 9; k++) K.add(lump('shr' + (k % 3), 0.09, 1, 0.3, 3, k), 'rough', C.rock, [(k % 2 ? 1 : -1) * (0.95 + r() * 0.35), 0.05, r() * 0.8 - 0.3], [0, k, 0], 1, R);
    return K.build();
  });
  return { group: g, flame: by(g, 'flame') };
}

// ------------------------------------------------------------------ the mole trader behind his stall
export function trader() {
  const g = make('v2mole', () => {
    const K = new Kit(), R = K.root, r = rng(21);
    const plank = (x, y, z, sx, sy, sz, col, rz = 0) => K.add(rbox(sx, sy, sz, 0.012), 'rough', col, [x, y, z], [0, 0, rz], 1, R, { grime: 0.4, freq: 9 });
    // the counter
    for (let k = 0; k < 5; k++) plank(-1.6 + k * 0.8, 0.42, 0.18, 0.77, 0.76, 0.05, k % 2 ? C.wood : C.wood2);
    plank(0, 0.84, 0.02, 4.25, 0.075, 0.62, 0x8a6238); plank(0, 0.12, 0.215, 4.05, 0.1, 0.03, C.woodDk); plank(0, 0.72, 0.215, 4.05, 0.08, 0.03, C.woodDk);
    K.add(rbox(3.6, 0.012, 0.44, 0.004), 'skin', 0x7a2030, [0, 0.885, 0.05], null, 1, R, { grime: 0.3 });
    // posts and a striped awning
    for (const s of [-1, 1]) K.add(cyl(0.05, 0.06, 2.5, 8), 'rough', C.woodDk, [s * 2.05, 1.25, -0.35], null, 1, R, { grime: 0.4 });
    for (let k = 0; k < 11; k++) { const x = -2.05 + k * 0.41, col = k % 2 ? 0xd8c8a0 : 0xa8322a; K.add(rbox(0.405, 0.03, 1.25, 0.008), 'skin', col, [x, 2.42, 0.1], [0.32, 0, 0], 1, R, { grime: 0.3 }); K.add(cyl(0.2, 0.2, 0.03, 12, false), 'skin', col, [x, 2.2, 0.7], [P2, 0, 0], 1, R, { grime: 0.3 }); }
    plank(0, 2.02, -0.4, 1.7, 0.36, 0.05, 0x6a4a2a); for (let k = 0; k < 4; k++) K.add(box(0.2, 0.17, 0.012), 'rough', 0xe8c878, [-0.55 + k * 0.37, 2.02, -0.365], [0, 0, (k % 2 - 0.5) * 0.1], 1, R, { grime: 0.15 });
    // shelves of clutter behind him
    for (const s of [-1, 1]) { plank(s * 1.35, 1.3, -0.5, 1.1, 0.05, 0.3, C.wood); for (let k = 0; k < 5; k++) { const x = s * 1.35 - 0.42 + k * 0.21, h = 0.12 + r() * 0.14; K.add(k % 2 ? cyl(0.05, 0.06, h, 10) : rbox(0.12, h, 0.12, 0.015), k % 2 ? 'gloss' : 'rough', [0x3a6a5a, 0x8a4a2a, 0x4a5a8a, 0xb08a3a, 0x6a3a6a][k], [x, 1.33 + h / 2, -0.5], null, 1, R, { grime: 0.3 }); } }
    // the mole himself
    const m = K.group('mole', R, 0, 0.62, -0.3), fur = 0x3a322e;
    K.add(sph(0.42, 24, 18), 'rough', fur, [0, 0.55, 0], null, [1.05, 1.15, 0.85], m, { grime: 0.35, freq: 16 });
    K.add(sph(0.4, 22, 14), 'rough', 0x5a2a22, [0, 0.42, 0.045], null, [1.04, 0.95, 0.9], m, { grime: 0.3 });   // waistcoat
    for (let k = 0; k < 3; k++) K.add(sph(0.028, 10, 8), 'polish', C.brass, [0, 0.62 - k * 0.16, 0.39 + (k === 1 ? 0.02 : 0)], null, 1, m);
    K.add(tube('mchain', [[0.02, 0.5, 0.42], [0.14, 0.42, 0.42], [0.26, 0.48, 0.36]], 0.008, 14, 5), 'polish', C.gold, null, null, 1, m);
    const h = K.group('head', m, 0, 1.05, 0.06);
    K.add(sph(0.3, 22, 16), 'rough', fur, [0, 0.05, 0], null, [1.05, 0.95, 1], h, { grime: 0.3, freq: 16 });
    K.add(cone(0.19, 0.38, 16), 'rough', 0x4a403a, [0, -0.02, 0.34], [P2 + 0.12, 0, 0], 1, h, { grime: 0.2 });
    K.add(sph(0.075, 14, 10), 'gloss', 0xe87a8a, [0, -0.03, 0.54], null, 1, h, { grime: 0.05 });
    for (const s of [-1, 1]) {
      K.add(tor(0.085, 0.014, 18, 6), 'polish', C.brass, [s * 0.105, 0.11, 0.285], [0, s * 0.25, 0], 1, h);
      K.add(sph(0.075, 14, 10), 'gloss', 0x16202a, [s * 0.105, 0.11, 0.262], null, [1, 1, 0.45], h, { grime: 0 });
      K.add(sph(0.014, 8, 6), 'glow', hdr(0xffe8b0, 3), [s * 0.105 + 0.025, 0.14, 0.302], null, 1, h);
      for (let k = 0; k < 3; k++) K.rod('rough', 0xb8a890, [s * 0.05, -0.05, 0.46], [s * 0.3, -0.1 + k * 0.06, 0.45], 0.004, h, 4);
      const a = K.group(s > 0 ? 'armR' : 'armL', m, s * 0.4, 0.62, 0.12);
      K.add(cap(0.1, 0.26, 10), 'rough', fur, [s * 0.05, -0.1, 0.14], [-0.9, 0, s * 0.25], 1, a, { grime: 0.3 });
      K.add(sph(0.13, 14, 10), 'gloss', 0xe09a98, [s * 0.05, -0.17, 0.33], null, [1.1, 0.55, 1.2], a, { grime: 0.1 });
      for (let k = 0; k < 4; k++) K.add(cone(0.026, 0.12, 7), 'gloss', 0xf0e4d0, [s * 0.05 + (k - 1.5) * 0.065, -0.18, 0.48], [P2, 0, 0], 1, a, { grime: 0.1 });
    }
    K.add(hemi(0.31, 22, 8), 'polish', 0xb89a40, [0, 0.13, -0.02], [-0.12, 0, 0], [1.05, 0.95, 1.08], h, { grime: 0.3 });
    K.add(cyl(0.38, 0.38, 0.025, 24), 'polish', 0xa88a38, [0, 0.14, 0.02], [-0.12, 0, 0], 1, h, { grime: 0.3 });
    K.add(cyl(0.07, 0.08, 0.07, 14), 'metal', 0x4a4640, [0, 0.27, 0.27], [P2 - 0.2, 0, 0], 1, h); K.add(cyl(0.06, 0.06, 0.02, 14), 'glow', hdr(0xffe0a0, 7), [0, 0.28, 0.315], [P2 - 0.2, 0, 0], 1, h);
    // a lantern on each post, coins on the counter
    for (const s of [-1, 1]) { K.add(cyl(0.05, 0.05, 0.16, 10), 'glow', hdr(0xffa040, 4), [s * 1.9, 1.88, 0.28], null, 1, R); K.add(cone(0.09, 0.08, 10), 'metal', C.ironDk, [s * 1.9, 2.0, 0.28], null, 1, R); K.add(cyl(0.07, 0.07, 0.03, 10), 'metal', C.ironDk, [s * 1.9, 1.79, 0.28], null, 1, R); }
    for (let k = 0; k < 9; k++) K.add(cyl(0.04, 0.04, 0.012, 12), 'polish', C.gold, [0.62 + (k % 3) * 0.03, 0.9 + Math.floor(k / 3) * 0.013 + 0.005, 0.18 + (k % 2) * 0.02], null, 1, R);
    return K.build();
  });
  return { group: g, mole: by(g, 'mole'), head: by(g, 'head'), armL: by(g, 'armL'), armR: by(g, 'armR') };
}
export function ware(k) {
  if (k === 'oil') return oilCan(); if (k === 'dyn') return dynamite(); if (k === 'flare') return flare().group; if (k === 'heart') return canteen();
  if (k === 'geode') { const g = geodeShut(0xffd070, 1); g.scale.setScalar(0.6); return g; }
  return make('v2ware' + k, () => {
    const K = new Kit(), R = K.root;
    if (k === 'buff') { K.add(lathe('wton', [[0, 0], [0.09, 0.01], [0.1, 0.12], [0.08, 0.18], [0.03, 0.23], [0.03, 0.3], [0.045, 0.31]], 16), 'crystal', 0xc8f0e0, null, null, 1, R); K.add(lathe('wtoi', [[0, 0.01], [0.08, 0.02], [0.088, 0.12], [0, 0.13]], 14), 'glow', hdr(0xb050ff, 2.4), null, null, 1, R); K.add(cyl(0.03, 0.026, 0.06, 10), 'rough', 0x9a7a4a, [0, 0.33, 0], null, 1, R); K.add(rbox(0.1, 0.07, 0.01, 0.003), 'skin', C.paper, [0, 0.1, 0.1], null, 1, R); }
    if (k === 'map') { K.add(cyl(0.05, 0.05, 0.34, 14), 'skin', 0xe6d3a3, [0, 0.06, 0], [0, 0, P2], 1, R, { grime: 0.3 }); K.add(tor(0.055, 0.014, 16, 6), 'gloss', 0xb01818, [0, 0.06, 0], [0, P2, 0], 1, R); }
    if (k === 'hat') { K.add(hemi(0.16, 20, 8), 'gloss', 0xf0b42a, [0, 0.03, 0], null, [1.1, 0.9, 1], R, { grime: 0.15 }); K.add(cyl(0.2, 0.2, 0.02, 22), 'gloss', 0xe0a020, [0, 0.03, 0.02], null, 1, R); K.add(cyl(0.035, 0.04, 0.05, 12), 'metal', 0x4a4640, [0, 0.11, 0.16], [P2, 0, 0], 1, R); K.add(cyl(0.03, 0.03, 0.012, 12), 'glow', hdr(0xffe8b0, 4), [0, 0.11, 0.187], [P2, 0, 0], 1, R); }
    return K.build();
  });
}

// ------------------------------------------------------------------ a signpost with a painted arrow
export function signpost(dir = 'r') {
  return make('v2sign' + dir, () => {
    const K = new Kit(), R = K.root;
    K.add(roughen('sgp', rbox(0.12, 1.55, 0.12, 0.02), 0.008, 6, 2), 'rough', C.woodDk, [0, 0.78, 0], [0, 0, 0.03], 1, R, { grime: 0.5 });
    const pts = [[-0.55, -0.16], [0.4, -0.16], [0.4, -0.25], [0.68, 0], [0.4, 0.25], [0.4, 0.16], [-0.55, 0.16], [-0.48, 0]];
    const rot = dir === 'l' ? [0, 0, Math.PI - 0.04] : dir === 'd' ? [0, 0, -P2 + 0.05] : [0, 0, 0.04];
    K.add(plate('sga', pts, 0.045, 0.01), 'rough', 0x9a7444, [0, 1.35, 0.085], rot, 1, R, { grime: 0.4, freq: 12 });
    K.add(plate('sgb', pts.map(([x, y]) => [x * 0.55, y * 0.42]), 0.012), 'rough', 0xf0dca8, [0, 1.35, 0.125], rot, 1, R, { grime: 0.15 });
    K.add(rbox(0.7, 0.2, 0.035, 0.012), 'rough', 0x7a5a34, [0.02, 0.92, 0.08], [0, 0, -0.06], 1, R, { grime: 0.4 });
    for (let k = 0; k < 3; k++) K.add(box(0.5 - k * 0.09, 0.018, 0.01), 'rough', 0xe0cc9a, [0, 0.965 - k * 0.045, 0.102], [0, 0, -0.06], 1, R, { grime: 0.1 });
    for (let k = 0; k < 4; k++) K.add(lump('sgr' + k, 0.1, 1, 0.3, 3, k, 1.2, 0.7, 1), 'rough', C.rock, [Math.cos(k * 1.7) * 0.16, 0.04, Math.sin(k * 1.7) * 0.14], null, 1, R);
    return K.build();
  });
}

// ------------------------------------------------------------------ the pack rat and its sack
export function packRat() {
  const g = make('v2rat', () => {
    const K = new Kit(), R = K.root, fur = 0x6a5444;
    const b = K.group('body', R, 0, 0, 0);
    K.add(sph(0.2, 20, 14), 'rough', fur, [0, 0.24, 0], null, [1.5, 0.95, 0.95], b, { grime: 0.35, freq: 16 });
    K.add(sph(0.14, 18, 12), 'rough', fur, [0.32, 0.33, 0], null, [1.15, 1, 1], b, { grime: 0.3, freq: 16 }); K.add(cone(0.085, 0.2, 14), 'rough', 0x7a6452, [0.47, 0.3, 0], [0, 0, -P2 - 0.1], 1, b);
    K.add(sph(0.028, 10, 8), 'gloss', 0xf08a90, [0.58, 0.29, 0], null, 1, b, { grime: 0 });
    for (const s of [-1, 1]) {
      K.add(cyl(0.085, 0.085, 0.018, 16), 'rough', fur, [0.24, 0.49, s * 0.1], [P2 - s * 0.3, 0, 0.2], 1, b); K.add(cyl(0.06, 0.06, 0.022, 14), 'skin', 0xd88a88, [0.246, 0.49, s * 0.1], [P2 - s * 0.3, 0, 0.2], 1, b);
      K.add(sph(0.026, 10, 8), 'glow', hdr(0xffd040, 2.4), [0.41, 0.38, s * 0.09], null, 1, b);
      for (let k = 0; k < 3; k++) K.rod('rough', 0xd8ccb8, [0.5, 0.29, s * 0.03], [0.5 - k * 0.03, 0.27 + k * 0.04, s * 0.2], 0.003, b, 4);
      for (const x of [-0.18, 0.18]) { const l = K.group((x > 0 ? 'f' : 'b') + (s > 0 ? 'R' : 'L'), R, x, 0.16, s * 0.13); K.add(cap(0.035, 0.08, 8), 'rough', fur, [0, -0.06, 0], null, 1, l); K.add(sph(0.045, 10, 6), 'skin', 0xd89a90, [0.03, -0.135, 0], null, [1.4, 0.5, 1], l); }
    }
    K.add(tube('rtail', [[-0.28, 0.22, 0], [-0.45, 0.14, 0.03], [-0.62, 0.2, -0.02], [-0.76, 0.34, 0.02]], 0.02, 24, 6), 'skin', 0xd08a88, null, null, 1, b);
    // the swag sack: patched, tied, gold poking out of the top
    K.add(lump('rsack', 0.27, 3, 0.14, 2.2, 4, 1.05, 1.05, 0.95), 'rough', 0x9a8250, [-0.14, 0.58, 0], [0, 0, 0.25], 1, b, { grime: 0.4, freq: 7 });
    K.add(cyl(0.07, 0.12, 0.14, 12), 'rough', 0x8a7244, [-0.24, 0.85, 0], [0, 0, 0.35], 1, b); K.add(tor(0.09, 0.02, 14, 6), 'rough', 0xb8322a, [-0.22, 0.8, 0], [P2, 0.35, 0], 1, b);
    K.add(rbox(0.13, 0.13, 0.02, 0.006), 'rough', 0x5a6a8a, [-0.05, 0.6, 0.25], [0, 0.1, 0.2], 1, b);
    for (let k = 0; k < 5; k++) K.add(lump('rn' + (k % 2), 0.045, 1, 0.3, 3, k), 'polish', C.gold, [-0.28 + (k % 3) * 0.04, 0.93 + (k % 2) * 0.03, (k - 2) * 0.03], null, 1, b);
    K.add(tube('rstrap', [[-0.02, 0.78, 0.2], [0.18, 0.5, 0.2], [0.1, 0.3, 0.18]], 0.016, 14, 5), 'gloss', C.leather, null, null, 1, b);
    return K.build();
  });
  return { group: g, body: by(g, 'body'), legs: ['fR', 'fL', 'bR', 'bL'].map((n) => by(g, n)) };
}

// ------------------------------------------------------------------ red powder barrel
export function tnt() {
  return make('v2tnt', () => {
    const K = new Kit(), R = K.root;
    K.add(lathe('tntb', [[0, 0], [0.25, 0], [0.29, 0.2], [0.3, 0.4], [0.29, 0.6], [0.25, 0.8], [0, 0.8]], 22), 'gloss', 0xa81c10, null, null, 1, R, { grime: 0.4, freq: 9 });
    for (const [y, q] of [[0.09, 0.275], [0.25, 0.298], [0.56, 0.298], [0.71, 0.275]]) K.add(tor(q, 0.013, 26, 5), 'metal', C.ironDk, [0, y, 0], [P2, 0, 0], 1, R);
    K.add(rbox(0.46, 0.22, 0.02, 0.006), 'rough', 0xf0e0b8, [0, 0.41, 0.295], null, 1, R, { grime: 0.25 });
    const ink = 0x2a1410, B = (x, y, w, h, rz = 0) => K.add(box(w, h, 0.01), 'rough', ink, [x, 0.41 + y, 0.309], [0, 0, rz], 1, R, { grime: 0 });
    for (const x of [-0.14, 0.14]) { B(x, 0.055, 0.1, 0.026); B(x, -0.01, 0.028, 0.13); }
    B(-0.038, 0, 0.024, 0.14); B(0.038, 0, 0.024, 0.14); B(0, 0, 0.022, 0.14, 0.52);
    K.add(tube('tntf', [[0, 0.8, 0], [0.03, 0.9, 0.02], [0.1, 0.94, 0.0], [0.12, 1.02, 0.03]], 0.012, 16, 5), 'rough', 0x3a3428, null, null, 1, R);
    K.add(sph(0.03, 8, 6), 'glow', hdr(0xffa030, 4), [0.12, 1.03, 0.03], null, 1, R, { own: 'spark' });
    return K.build();
  });
}

// ------------------------------------------------------------------ a bounce cap
export function bounceCap() {
  const g = make('v2bounce', () => {
    const K = new Kit(), R = K.root;
    K.add(lathe('bcst', [[0.24, 0], [0.17, 0.12], [0.15, 0.3], [0.2, 0.42]], 18), 'gloss', 0xe8dcc0, null, null, 1, R, { grime: 0.25 });
    for (const [x, z, s] of [[0.36, 0.12, 0.35], [-0.34, 0.16, 0.28]]) { K.add(cyl(0.04, 0.06, 0.4 * s + 0.08, 8), 'gloss', 0xe0d4b8, [x, 0.08, z], null, 1, R); K.add(hemi(0.4 * s, 14, 7), 'gloss', 0xd0302a, [x, 0.12 + 0.2 * s, z], null, [1, 0.7, 1], R); }
    const c = K.group('cap', R, 0, 0.36, 0);
    K.add(lathe('bccap', [[0, 0.34], [0.2, 0.32], [0.42, 0.22], [0.56, 0.08], [0.58, 0], [0.5, -0.03], [0.2, 0.03]], 30), 'gloss', 0xe0342a, null, null, 1, c, { grime: 0.12 });
    K.add(cyl(0.5, 0.18, 0.05, 26), 'glow', hdr(0xffa070, 1.3), [0, -0.015, 0], null, 1, c);
    const sp = [[0, 0.335, 0, 0.13], [0.3, 0.27, 0.12, 0.08], [-0.28, 0.27, 0.16, 0.09], [0.05, 0.25, 0.36, 0.08], [-0.44, 0.15, 0.14, 0.06], [0.44, 0.14, 0.18, 0.06], [-0.2, 0.17, 0.44, 0.06], [0.24, 0.15, 0.44, 0.055]];
    for (const [x, y, z, r] of sp) K.add(sph(r, 12, 8), 'gloss', 0xfff4e0, [x, y, z], null, [1, 0.4, 1], c, { grime: 0.05 });
    return K.build();
  });
  return { group: g, cap: by(g, 'cap') };
}

// ------------------------------------------------------------------ power-ups: a symbol inside a turning ring
export function buffOrb(k, hex) {
  const g = make('v2buff' + k, () => {
    const K = new Kit(), R = K.root, c = K.group('sym', R);
    if (k === 'midas') { K.add(cyl(0.17, 0.17, 0.05, 28), 'polish', C.gold, null, [P2, 0, 0], 1, c, { grime: 0.05 }); K.add(tor(0.15, 0.018, 28, 6), 'polish', 0xffd870, [0, 0, 0.026], null, 1, c); K.add(plate('mstar', Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2 + P2, q = i % 2 ? 0.045 : 0.1; return [Math.cos(a) * q, Math.sin(a) * q]; }), 0.07), 'glow', hdr(0xffd060, 2), null, null, 1, c); }
    if (k === 'magnet') { K.add(tor(0.12, 0.042, 22, 10, Math.PI), 'gloss', 0xd02418, [0, 0.02, 0], null, 1, c, { grime: 0.05 }); for (const s of [-1, 1]) { K.add(cyl(0.042, 0.042, 0.1, 12), 'gloss', 0xd02418, [s * 0.12, -0.03, 0], null, 1, c, { grime: 0.05 }); K.add(cyl(0.044, 0.044, 0.06, 12), 'metal', 0xe0e0e0, [s * 0.12, -0.105, 0], null, 1, c, { grime: 0 }); K.add(octa(0.025), 'glow', hdr(0x9ad8ff, 4), [s * 0.12, -0.17, 0], null, 1, c); } }
    if (k === 'drill') { K.add(cone(0.1, 0.3, 14), 'metal', 0xb8bec4, [0, -0.08, 0], [Math.PI, 0, 0], 1, c, { grime: 0.1 }); for (let i = 0; i < 5; i++) K.add(tor(0.09 - i * 0.016, 0.014, 16, 5), 'polish', 0xe8c060, [0, 0.04 - i * 0.052, 0], [P2 + 0.25, 0, 0], 1, c); K.add(cyl(0.12, 0.12, 0.09, 8), 'gloss', 0xd86a1a, [0, 0.12, 0], null, 1, c); }
    if (k === 'ember') { K.add(lathe('emfl', [[0, -0.16], [0.1, -0.09], [0.12, 0.0], [0.07, 0.1], [0.02, 0.2], [0, 0.23]], 16), 'glow', hdr(0xff5a18, 2.2), null, null, 1, c); K.add(lathe('emfl2', [[0, -0.12], [0.06, -0.07], [0.065, 0], [0.03, 0.08], [0, 0.13]], 14), 'glow', hdr(0xffd060, 5), [0, 0, 0.06], null, 1, c); }
    if (k === 'feather') { K.add(tube('ftq', [[-0.1, -0.19, 0], [0, 0, 0.01], [0.1, 0.19, 0]], 0.009, 14, 5), 'gloss', 0xf4f8ff, null, null, 1, c); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const t = i / 9; K.add(rbox(0.12 * (1 - Math.abs(t - 0.45) * 1.1), 0.026, 0.008, 0.003), 'skin', mix(0xffffff, 0x7ad0ff, t), [-0.07 + t * 0.17 + s * 0.045, -0.12 + t * 0.3 + 0.01, 0], [0, 0, 1.08 + s * 0.75 - P2 + (s > 0 ? 0 : P2) - 0.4], 1, c, { grime: 0 }); } }
    const ring = K.group('ring', R);
    K.add(tor(0.29, 0.014, 34, 6), 'glow', hdr(hex, 2.2), null, null, 1, ring);
    for (let i = 0; i < 4; i++) { const a = i * P2; K.add(octa(0.035), 'glow', hdr(hex, 4), [Math.cos(a) * 0.29, Math.sin(a) * 0.29, 0], null, 1, ring); }
    K.add(sph(0.3, 18, 12), 'ghost', hdr(hex, 0.35), null, null, 1, R);
    return K.build();
  });
  return { group: g, sym: by(g, 'sym'), ring: by(g, 'ring') };
}
export function wisp() {
  return make('v2wisp', () => {
    const K = new Kit(), R = K.root;
    K.add(sph(0.09, 14, 10), 'glow', hdr(0xb8f4ff, 5), null, null, 1, R); K.add(sph(0.2, 16, 12), 'ghost', hdr(0x6ad0ff, 1.1), null, null, 1, R); K.add(sph(0.34, 16, 12), 'ghost', hdr(0x4a90ff, 0.4), null, null, 1, R);
    for (const s of [-1, 1]) K.add(sph(0.018, 8, 6), 'gloss', 0x0a1420, [0.05, 0.02, s * 0.035 + 0.06], null, 1, R, { grime: 0 });
    return K.build();
  });
}
// ------------------------------------------------------------------ the old rod, propped on a stool with a bucket
export function rodStand() {
  const g = make('v2rod', () => {
    const K = new Kit(), R = K.root;
    K.add(cyl(0.2, 0.2, 0.05, 16), 'rough', C.wood2, [-0.1, 0.42, 0], null, 1, R, { grime: 0.4 }); for (let k = 0; k < 3; k++) { const a = k * 2.1; K.rod('rough', C.woodDk, [-0.1 + Math.cos(a) * 0.12, 0.4, Math.sin(a) * 0.12], [-0.1 + Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2], 0.022, R, 6); }
    K.add(cyl(0.13, 0.1, 0.22, 14, true), 'metal', 0x7a8288, [-0.42, 0.11, 0.1], null, 1, R, { grime: 0.35 }); K.add(cyl(0.12, 0.12, 0.01, 14), 'gloss', 0x2a4a5a, [-0.42, 0.17, 0.1], null, 1, R); K.add(tor(0.12, 0.007, 14, 5, Math.PI), 'metal', 0x4a5258, [-0.42, 0.22, 0.1], null, 1, R);
    for (const s of [-1, 1]) K.rod('rough', C.woodDk, [0.22, 0, s * 0.05], [0.25, 0.62, -s * 0.05], 0.018, R, 6);
    const r = K.group('rod', R, 0.05, 0.52, 0);
    K.rod('rough', 0x8a6a3a, [-0.35, -0.12, 0], [0.6, 0.45, 0], 0.02, r, 7); K.rod('rough', 0xa88a50, [0.6, 0.45, 0], [1.55, 1.05, 0], 0.011, r, 6);
    K.add(cyl(0.05, 0.05, 0.05, 14), 'polish', C.brass, [-0.12, -0.05, 0.03], [P2, 0, 0], 1, r); K.add(cyl(0.028, 0.026, 0.2, 10), 'rough', 0x6a3a2a, [-0.3, -0.09, 0], [0, 0, -1.04], 1, r);
    return K.build();
  });
  return { group: g, rod: by(g, 'rod') };
}
export function bobber() {
  return make('v2bob', () => { const K = new Kit(); K.add(sph(0.07, 14, 10), 'gloss', 0xf4f0e8, null, null, 1, K.root, { grime: 0 }); K.add(hemi(0.073, 14, 7), 'gloss', 0xe02a1a, null, null, 1, K.root, { grime: 0 }); K.add(cyl(0.008, 0.008, 0.12, 6), 'gloss', 0xe02a1a, [0, 0.1, 0], null, 1, K.root); K.add(cyl(0.003, 0.003, 1.6, 4), 'glow', hdr(0x9ab0c0, 0.35), [0, 0.95, 0], null, 1, K.root); return K.build(); });
}

// ------------------------------------------------------------------ critters (all face +X)
const eyes = (K, g, x, y, z, r = 0.022) => { for (const s of [-1, 1]) { K.add(sph(r, 10, 8), 'gloss', 0x0a0a0c, [x, y, s * z], null, 1, g, { grime: 0 }); K.add(sph(r * 0.36, 6, 5), 'glow', hdr(0xffffff, 2), [x + r * 0.7, y + r * 0.5, s * (z + r * 0.35)], null, 1, g); } };
function lizard(K, R, col, belly, o = {}) {
  const b = K.group('body', R);
  K.add(tube('lz' + col, [[-0.62, 0.05, 0.08], [-0.4, 0.05, -0.05], [-0.18, 0.09, 0.0], [0.05, 0.1, 0.02], [0.2, 0.11, 0]], 0.07, 26, 10), 'gloss', col, null, null, 1, b, { grime: 0.12, freq: 14 });
  K.add(cone(0.068, 0.22, 10), 'gloss', col, [-0.7, 0.05, 0.12], [0, 0.6, P2], 1, b); K.add(sph(0.1, 16, 12), 'gloss', col, [0.29, 0.14, 0], null, [1.25, 0.72, 1], b, { grime: 0.1 }); K.add(sph(0.075, 12, 8), 'gloss', belly, [0.08, 0.07, 0], null, [2, 0.8, 1.02], b);
  eyes(K, b, 0.34, 0.2, 0.07);
  for (let k = 0; k < 6; k++) K.add(sph(0.022, 8, 6), o.spot ? 'glow' : 'gloss', o.spot ? hdr(o.spot, 2.4) : belly, [-0.3 + k * 0.1, 0.165 - Math.abs(k - 3) * 0.008, (k % 2 - 0.5) * 0.05], null, [1, 0.5, 1], b);
  for (const x of [-0.12, 0.14]) for (const s of [-1, 1]) { const l = K.group('leg', R, x, 0.09, s * 0.06); K.add(cap(0.02, 0.1, 6), 'gloss', col, [0.02, -0.02, s * 0.06], [s * 1.1, 0, 0], 1, l); K.add(sph(0.03, 8, 6), 'gloss', belly, [0.04, -0.07, s * 0.11], null, [1.3, 0.4, 1.2], l); }
  return b;
}
function frog(K, R, col, belly, o = {}) {
  const b = K.group('body', R);
  K.add(sph(0.16, 18, 14), 'gloss', col, [0, 0.15, 0], [0, 0, 0.3], [1.25, 0.85, 1.05], b, { grime: 0.12, freq: 12 }); K.add(sph(0.13, 14, 10), 'gloss', belly, [0.06, 0.11, 0], [0, 0, 0.3], [1.15, 0.8, 1], b);
  for (const s of [-1, 1]) { K.add(sph(0.052, 12, 10), 'gloss', col, [0.13, 0.27, s * 0.085], null, 1, b); K.add(sph(0.036, 10, 8), 'glow', hdr(o.eye || 0xffd040, 1.4), [0.155, 0.28, s * 0.1], null, 1, b); K.add(sph(0.018, 8, 6), 'gloss', 0x0a0a0a, [0.182, 0.282, s * 0.108], null, 1, b, { grime: 0 });
    K.add(cap(0.05, 0.16, 8), 'gloss', col, [-0.1, 0.09, s * 0.15], [0, s * 0.3, 1.15], 1, b); K.add(sph(0.05, 8, 6), 'gloss', belly, [0.04, 0.025, s * 0.19], null, [1.7, 0.4, 1], b); K.add(cap(0.026, 0.1, 6), 'gloss', col, [0.16, 0.07, s * 0.1], [0, 0, 0.3], 1, b); }
  for (let k = 0; k < 7; k++) K.add(sph(0.022 + (k % 3) * 0.006, 8, 6), o.glow ? 'glow' : 'gloss', o.glow ? hdr(o.glow, 2) : belly, [-0.12 + (k % 4) * 0.06, 0.255 - (k % 3) * 0.02, (k % 3 - 1) * 0.07], null, [1, 0.55, 1], b);
}
function wings(K, R, col, o = {}) {
  const b = K.group('body', R, 0, 0, 0);
  K.add(cap(0.032, 0.14, 8), 'rough', o.body || 0x5a4a3a, [0, 0, 0], [0, 0, P2 - 0.2], 1, b, { grime: 0.2 }); K.add(sph(0.045, 12, 8), 'rough', o.body || 0x5a4a3a, [0.12, 0.03, 0], null, 1, b); eyes(K, b, 0.145, 0.045, 0.028, 0.014);
  for (const s of [-1, 1]) {
    K.add(tube('ant' + s, [[0.13, 0.06, s * 0.02], [0.2, 0.13, s * 0.05], [0.26, 0.15, s * 0.09]], 0.004, 10, 4), 'rough', 0x3a2c20, null, null, 1, b);
    const w = K.group(s > 0 ? 'wR' : 'wL', R, 0.02, 0.03, s * 0.02), up = [[0.04, 0], [0.12, 0.12], [0.1, 0.26], [-0.02, 0.3], [-0.12, 0.2], [-0.1, 0.05]], dn = [[-0.06, 0], [-0.1, 0.14], [-0.2, 0.18], [-0.26, 0.09], [-0.18, 0]];
    const add = (key, pts, mat, c, k = 1, off = 0) => K.add(plate(key, pts, 0.006), mat, c, [0, off * 0.004, 0], [s * P2, 0, 0], [k, k, 1], w, { grime: 0.08 });
    add('wu', up, 'skin', col); add('wd', dn, 'skin', mix(col, 0x402010, 0.25)); add('wu', up, 'glow', hdr(col, o.glow ?? 0.5), 0.62, 2); add('wd', dn, 'glow', hdr(o.inner || col, o.glow ?? 0.6), 0.55, 2);
  }
  if (o.tail) K.add(sph(0.05, 12, 10), 'glow', hdr(o.tail, 5), [-0.12, -0.03, 0], null, [1.3, 1, 1], b);
}
function beetle(K, R, col, o = {}) {
  const b = K.group('body', R);
  K.add(hemi(0.16, 20, 10), o.gem ? 'gem' : 'gloss', col, [-0.02, 0.06, 0], null, [1.3, 1.05, 1], b, { grime: 0.05 }); K.add(sph(0.075, 14, 10), 'gloss', 0x1a1820, [0.2, 0.1, 0], null, 1, b); eyes(K, b, 0.25, 0.13, 0.04, 0.016); K.add(box(0.36, 0.006, 0.008), 'gloss', 0x101014, [-0.02, 0.228, 0], null, 1, b);
  if (o.gem) for (let k = 0; k < 5; k++) K.add(octa(0.03), 'glow', hdr([0xff5a7a, 0xffd24a, 0x5aff9a, 0x5ad0ff, 0xb07aff][k], 2.6), [-0.14 + k * 0.06, 0.2 - Math.abs(k - 2) * 0.014, (k % 2 - 0.5) * 0.1], null, 1, b);
  for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { const l = K.group('leg', R, -0.1 + k * 0.11, 0.07, s * 0.1); K.add(tube('blg' + s, [[0, 0, 0], [0.01, 0.03, s * 0.08], [0.02, -0.07, s * 0.13]], 0.011, 10, 5), 'gloss', 0x1a1820, null, null, 1, l); }
}
export function critter(i) {
  const g = make('v2cr' + i, () => {
    const K = new Kit(), R = K.root, col = CRITTERS[i][3];
    if (i === 0) { const b = K.group('body', R); K.add(cap(0.065, 0.22, 10), 'gloss', col, [0, 0.14, 0], [0, 0, P2 - 0.15], 1, b); K.add(sph(0.075, 14, 10), 'gloss', 0x9a4a1a, [0.18, 0.18, 0], null, 1, b); eyes(K, b, 0.22, 0.21, 0.045, 0.02); for (const s of [-1, 1]) { K.add(tube('crl' + s, [[-0.02, 0.12, s * 0.06], [-0.14, 0.3, s * 0.1], [-0.2, 0.02, s * 0.12]], 0.016, 14, 6), 'gloss', 0xa85a24, null, null, 1, b); K.add(tube('cra' + s, [[0.22, 0.24, s * 0.03], [0.34, 0.36, s * 0.07], [0.24, 0.46, s * 0.12]], 0.005, 14, 4), 'gloss', 0x7a3a14, null, null, 1, b); K.add(plate('crw', [[-0.2, 0], [0.1, 0.03], [0.08, 0.08], [-0.22, 0.06]], 0.006), 'skin', 0xe8a860, [0, 0.17, s * 0.05], [0, 0, 0.08], 1, b); for (const x of [0.04, 0.12]) K.rod('gloss', 0xa85a24, [x, 0.12, s * 0.04], [x + 0.05, 0, s * 0.1], 0.009, b, 5); } }
    if (i === 1) { const b = K.group('body', R); K.add(sph(0.12, 16, 12), 'rough', col, [-0.02, 0.13, 0], null, [1.35, 1, 1], b, { grime: 0.2, freq: 18 }); K.add(sph(0.08, 14, 10), 'rough', col, [0.17, 0.17, 0], null, [1.2, 1, 1], b, { grime: 0.2 }); K.add(sph(0.018, 8, 6), 'gloss', 0xf08a90, [0.27, 0.165, 0], null, 1, b); eyes(K, b, 0.215, 0.2, 0.05, 0.017); for (const s of [-1, 1]) { K.add(cyl(0.062, 0.062, 0.012, 16), 'skin', 0xd8a898, [0.12, 0.27, s * 0.07], [P2, 0, 0.1], 1, b); const l = K.group('leg', R, 0.05, 0.05, s * 0.07); K.add(sph(0.025, 8, 6), 'skin', 0xd8a898, [0.02, -0.03, 0], null, [1.4, 0.6, 1], l); } K.add(tube('mtl', [[-0.16, 0.1, 0], [-0.3, 0.05, 0.04], [-0.42, 0.12, 0], [-0.5, 0.24, 0.02]], 0.011, 20, 5), 'skin', 0xd8a898, null, null, 1, b); }
    if (i === 2) wings(K, R, col, { glow: 0.8, body: 0x8a7050 });
    if (i === 3) { const b = K.group('body', R); K.add(tube('snb', [[-0.24, 0.02, 0], [-0.05, 0.04, 0], [0.14, 0.05, 0], [0.24, 0.13, 0]], 0.045, 18, 8), 'gloss', 0xc8b89a, null, null, 1, b); for (const s of [-1, 1]) { K.rod('gloss', 0xc8b89a, [0.24, 0.15, s * 0.02], [0.3, 0.27, s * 0.06], 0.008, b, 5); K.add(sph(0.018, 8, 6), 'gloss', 0x101010, [0.3, 0.28, s * 0.06], null, 1, b); } K.add(cyl(0.05, 0.07, 0.16, 12), 'gloss', 0xd8e0e0, [-0.05, 0.14, 0], [0, 0, 0.1], 1, b); K.add(hemi(0.2, 20, 9), 'gloss', 0x2a7a98, [-0.06, 0.2, 0], [0, 0, 0.1], [1, 0.85, 1], b); K.add(cyl(0.18, 0.08, 0.02, 20), 'glow', hdr(col, 2.6), [-0.06, 0.195, 0], [0, 0, 0.1], 1, b); for (let k = 0; k < 6; k++) K.add(sph(0.026, 8, 6), 'glow', hdr(0x9af8ff, 2.4), [-0.06 + Math.cos(k * 1.05) * 0.13, 0.3 + (k % 2) * 0.03, Math.sin(k * 1.05) * 0.13], null, [1, 0.5, 1], b); }
    if (i === 4) frog(K, R, col, 0xd8f0a0, { glow: 0xc8ff8a }); if (i === 14) frog(K, R, 0x5a1a14, 0x3a1410, { glow: 0xff6a1a, eye: 0xff8a20 });
    if (i === 5) wings(K, R, 0x4a5a3a, { glow: 0.25, body: 0x3a3020, tail: 0xc8ff5a }); if (i === 6) beetle(K, R, col, { gem: true }); if (i === 7) lizard(K, R, 0xb8c8e8, 0xf4f8ff, { spot: 0xc8d8ff });
    if (i === 8) wings(K, R, col, { glow: 1.1, inner: 0x7ad8ff, body: 0x4a3a5a }); if (i === 13) wings(K, R, 0x6a2a14, { glow: 1.6, inner: 0xffd04a, body: 0x2a1a14, tail: 0xff7a1a });
    if (i === 9) { const b = K.group('body', R); K.add(lathe('crsh', [[0, 0.26], [0.03, 0.22], [0.07, 0.2], [0.08, 0.14], [0.13, 0.11], [0.14, 0.02], [0, 0]], 18), 'gem', 0xf4e8f0, [-0.05, 0.08, 0], [0, 0, 0.5], 1, b, { grime: 0.05 }); K.add(sph(0.1, 14, 10), 'gloss', 0xe07050, [0.05, 0.09, 0], null, [1.2, 0.7, 1.1], b); for (const s of [-1, 1]) { K.rod('gloss', 0xe07050, [0.12, 0.12, s * 0.03], [0.16, 0.21, s * 0.05], 0.009, b, 5); K.add(sph(0.018, 8, 6), 'gloss', 0x0a0a0a, [0.16, 0.22, s * 0.05], null, 1, b); K.add(sph(0.055, 12, 8), 'gloss', 0xe87a58, [0.2, 0.08, s * 0.14], null, [1.4, 0.8, 0.7], b); K.add(cone(0.024, 0.09, 6), 'gloss', 0xe87a58, [0.3, 0.1, s * 0.13], [0, 0, -P2], 1, b); for (let k = 0; k < 3; k++) { const l = K.group('leg', R, -0.02 + k * 0.06, 0.07, s * 0.09); K.add(tube('blg' + s, [[0, 0, 0], [0.01, 0.03, s * 0.08], [0.02, -0.07, s * 0.13]], 0.011, 10, 5), 'gloss', 0xc85a3a, null, null, 1, l); } } }
    if (i === 10) { const b = lizard(K, R, 0x2a6a9a, 0x9ad8f0, { spot: 0x6ae0ff }); K.add(tube('nst', [[0.32, 0.2, 0], [0.38, 0.34, 0], [0.48, 0.36, 0]], 0.009, 14, 5), 'gloss', 0x2a6a9a, null, null, 1, b); K.add(sph(0.04, 12, 8), 'glow', hdr(0xffe08a, 6), [0.49, 0.34, 0], null, 1, b); }
    if (i === 11) { const b = K.group('body', R); K.add(cap(0.045, 0.2, 10), 'gem', 0x3ad8b8, [0, 0.16, 0], [0, 0, P2], 1, b); K.add(sph(0.05, 12, 8), 'gloss', 0x2a9a88, [0.16, 0.17, 0], null, 1, b); eyes(K, b, 0.19, 0.19, 0.03, 0.015); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) K.add(tube('skl' + s + k, [[-0.06 + k * 0.07, 0.15, s * 0.03], [(k - 1) * 0.16, 0.24, s * 0.16], [(k - 1) * 0.24, 0.01, s * 0.28]], 0.007, 12, 5), 'gloss', 0x2a9a88, null, null, 1, b); K.add(octa(0.04), 'glow', hdr(col, 3), [-0.05, 0.21, 0], null, 1, b); }
    if (i === 12) lizard(K, R, 0x2a1512, 0xff7a2a, { spot: 0xff5a14 });
    return K.build();
  });
  const legs = []; g.traverse((o) => { if (o.name === 'leg') legs.push(o); });
  return { group: g, wL: by(g, 'wL'), wR: by(g, 'wR'), body: by(g, 'body'), legs };
}

// ------------------------------------------------------------------ mineral specimens (a palm-sized piece, base at 0, about 0.45 m tall for show)
export function mineral(i) {
  return make('v2min' + i, () => {
    const K = new Kit(), R = K.root, col = MINERALS[i][2], r = rng(300 + i * 17), white = 0xffffff;
    const base = (c = 0x4a443e) => K.add(lump('mbase' + (i % 4), 0.2, 2, 0.25, 2.6, i % 4, 1.25, 0.45, 1.05), 'rough', c, [0, 0.06, 0], null, 1, R, { grime: 0.4, freq: 10 });
    const cluster = (n, h, rad, mat, c, glow, spread = 0.45) => { for (let k = 0; k < n; k++) { const a = k * 2.4, d = k ? 0.05 + r() * 0.12 : 0, q = k ? h * (0.45 + r() * 0.4) : h, t = k ? spread * (0.6 + r() * 0.6) : 0.05, p = [Math.cos(a) * d, 0.07, Math.sin(a) * d], ro = [Math.sin(a) * t, r() * 3, -Math.cos(a) * t]; K.add(prism(rad * (k ? 0.7 : 1), q), mat, mix(c, white, 0.12 + r() * 0.25), p, ro, 1, R, { grime: 0.06 }); if (glow) K.add(prism(rad * 0.35, q * 0.8), 'glow', hdr(c, glow), p, ro, 1, R); } };
    if (i === 0) { base(); for (let k = 0; k < 9; k++) { const q = 0.07 + r() * 0.06, x = (r() - 0.5) * 0.32, z = (r() - 0.5) * 0.24; K.add(sph(q, 18, 12), 'gloss', k % 2 ? 0x0f7a48 : 0x25b874, [x, 0.12 + r() * 0.12, z], null, 1, R, { grime: 0.1 }); K.add(tor(q * 0.6, q * 0.12, 18, 6), 'gloss', 0x7af0b0, [x, 0.12 + q * 0.75, z + 0.03], [P2, 0, 0], 1, R); } }
    if (i === 1) { base(); for (let k = 0; k < 7; k++) { const a = k * 0.9, x = Math.cos(a) * 0.13, z = Math.sin(a) * 0.08, h = 0.25 + r() * 0.2; K.add(tube('ncu' + k, [[x * 0.4, 0.06, z * 0.4], [x, h * 0.6, z], [x * 1.4 + 0.02, h, z]], 0.024, 14, 6), 'polish', 0xe07a40, null, null, 1, R, { grime: 0.25 }); K.add(lump('ncb' + (k % 3), 0.05, 1, 0.35, 4, k % 3), 'polish', 0xf09a5a, [x * 1.4 + 0.02, h, z], null, 1, R); } }
    if (i === 2) { base(); for (let k = 0; k < 12; k++) K.add(octa(0.09), 'gem', [0x6a4af0, 0xd04ab0, 0x2a9ad8, 0xe0a030, 0x3ac890][k % 5], [(r() - 0.5) * 0.3, 0.12 + r() * 0.2, (r() - 0.5) * 0.22], [r() * 3, r() * 3, 0], 0.7 + r() * 0.6, R, { grime: 0 }); }
    if (i === 3) { base(); for (let k = 0; k < 7; k++) { const p = [(r() - 0.5) * 0.28, 0.14 + r() * 0.14, (r() - 0.5) * 0.2], ro = [r(), r(), r()], s = 0.7 + r() * 0.6; K.add(rbox(0.15, 0.15, 0.15, 0.006), 'crystal', mix(col, white, 0.2), p, ro, s, R, { grime: 0 }); K.add(box(0.07, 0.07, 0.07), 'glow', hdr(col, 1.6), p, ro, s, R); } }
    if (i === 4) { K.add(lump('agat', 0.22, 3, 0.1, 2, 5, 1.1, 1, 0.75), 'gloss', 0xc8d8c0, [0, 0.23, 0], null, 1, R, { grime: 0.15 }); for (let k = 0; k < 26; k++) { const a = r() * 6.28, d = r() * 0.16; K.add(lump('mos' + (k % 3), 0.03, 1, 0.5, 5, k % 3), 'gloss', [0x2a5a2a, 0x4a8a3a, 0x3a6a4a][k % 3], [Math.cos(a) * d, 0.23 + Math.sin(a) * d, 0.15], null, 0.5 + r(), R); } }
    if (i === 5) { base(0x3a3430); K.add(lump('opal', 0.19, 3, 0.12, 2.4, 2, 1.1, 1, 0.9), 'gem', 0xc8f4ff, [0, 0.24, 0], null, 1, R, { grime: 0 }); for (let k = 0; k < 16; k++) { const a = k * 2.4, y = -0.8 + k / 10, q = Math.sqrt(Math.max(0.1, 1 - y * y)); K.add(octa(0.035), 'glow', hdr([0x5affd8, 0x7a9aff, 0xff7ad0, 0xffe06a][k % 4], 2), [Math.cos(a) * q * 0.19, 0.24 + y * 0.17, Math.abs(Math.sin(a)) * q * 0.17], [k, k, 0], [1.4, 0.5, 1], R); } }
    if (i === 6) { base(); cluster(9, 0.42, 0.07, 'crystal', col, 1.6); } if (i === 7) { base(0x6a5a58); cluster(6, 0.34, 0.1, 'crystal', col, 0.7, 0.35); }
    if (i === 8) { base(); K.add(hemi(0.2, 28, 14), 'gem', 0x2a50d8, [0, 0.12, 0], null, [1, 1.15, 0.9], R, { grime: 0 }); for (let k = 0; k < 3; k++) K.add(rbox(0.3, 0.012, 0.01, 0.003), 'glow', hdr(0xe8f0ff, 3), [0, 0.27, 0.13], [-0.5, 0, k * Math.PI / 3], 1, R); }
    if (i === 9) { base(); cluster(5, 0.5, 0.06, 'crystal', col, 1.1, 0.3); } if (i === 10) { base(0x7a7068); for (const [x, y, z, s, a] of [[0, 0.2, 0, 1, 0.3], [0.14, 0.14, 0.08, 0.6, 0.9], [-0.14, 0.13, 0.05, 0.7, 0.1], [0.03, 0.38, 0, 0.55, 0.7]]) K.add(rbox(0.2, 0.2, 0.2, 0.004), 'crystal', 0xfaf6f0, [x, y, z], [0, a, 0], s, R, { grime: 0.05 }); }
    if (i === 11) { K.add(lathe('shl', [[0, 0], [0.16, 0.03], [0.25, 0.1], [0.27, 0.14]], 22), 'gloss', 0xc8b8c8, [0, 0, 0], null, [1, 1, 0.85], R, { grime: 0.2 }); K.add(sph(0.15, 28, 20), 'gem', 0xf4ecff, [0, 0.2, 0], null, 1, R, { grime: 0 }); K.add(sph(0.05, 12, 8), 'glow', hdr(0xffffff, 1.5), [-0.05, 0.26, 0.105], null, [1, 0.6, 0.3], R); }
    if (i === 12) { K.add(lump('fag', 0.21, 3, 0.16, 2.2, 7, 1.15, 0.95, 0.9), 'gloss', 0x5a1a10, [0, 0.21, 0], null, 1, R, { grime: 0.2 }); for (let k = 0; k < 12; k++) K.add(tor(0.05 + (k % 4) * 0.03, 0.008, 18, 5), 'glow', hdr([0xff4a14, 0xffa02a, 0xffe05a][k % 3], 2), [(k % 3 - 1) * 0.08, 0.2 + (k % 2) * 0.07, 0.175 - (k % 4) * 0.012], [0, 0, 0], [1, 0.7, 1], R); }
    if (i === 13) { base(0x2a2428); for (let ring = 0; ring < 3; ring++) for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + ring * 0.5, t = 0.4 + ring * 0.35; K.add(plate('ros', [[-0.07, 0], [0.07, 0], [0.09, 0.12], [0, 0.2], [-0.09, 0.12]], 0.014, 0.004), 'gem', mix(0x14101c, 0x6a5a8a, ring * 0.25), [Math.sin(a) * 0.03 * ring, 0.12, Math.cos(a) * 0.03 * ring], [t, a, 0], 1 + ring * 0.12, R, { grime: 0 }); } }
    if (i === 14) { K.add(tor(0.15, 0.025, 20, 8), 'polish', C.gold, [0, 0.05, 0], [P2, 0, 0], 1, R); K.add(octa(0.2), 'gem', 0xfff0c8, [0, 0.27, 0], [0, 0.4, 0], [0.9, 1.15, 0.9], R, { grime: 0 }); K.add(octa(0.11), 'glow', hdr(0xffa030, 3), [0, 0.27, 0], [0, 0.4, 0], [0.9, 1.15, 0.9], R); for (let k = 0; k < 6; k++) K.add(cone(0.02, 0.13, 6), 'glow', hdr(0xff7a20, 2.5), [Math.cos(k * 1.05) * 0.16, 0.12, Math.sin(k * 1.05) * 0.16], [Math.sin(k * 1.05) * 0.5, 0, -Math.cos(k * 1.05) * 0.5], 1, R); }
    return K.build();
  });
}

// ------------------------------------------------------------------ fish (face +X, centred)
export function fish(i) {
  return make('v2fish' + i, () => {
    const K = new Kit(), R = K.root, col = FISH[i][2];
    if (i === 4) { K.add(rbox(0.36, 0.14, 0.17, 0.05), 'gloss', 0x5a3a20, [0.08, -0.12, 0], null, 1, R, { grime: 0.5 }); K.add(sph(0.1, 14, 10), 'gloss', 0x5a3a20, [0.24, -0.1, 0], null, [1.1, 0.8, 0.9], R, { grime: 0.5 }); K.add(cyl(0.1, 0.095, 0.32, 14, true), 'gloss', 0x664426, [-0.04, 0.08, 0], null, 1, R, { grime: 0.5 }); K.add(tor(0.1, 0.016, 16, 6), 'gloss', 0x3a2414, [-0.04, 0.24, 0], [P2, 0, 0], 1, R); K.add(rbox(0.46, 0.04, 0.19, 0.012), 'rough', 0x2a1a10, [0.08, -0.2, 0], null, 1, R); K.add(tube('blace', [[0.06, 0.12, 0.09], [0.1, 0.04, 0.1], [0.06, -0.02, 0.1], [0.14, -0.06, 0.09]], 0.008, 14, 5), 'rough', 0xd8c8a0, null, null, 1, R); K.add(tube('bweed', [[-0.05, 0.24, 0.03], [0.02, 0.32, 0.06], [0.12, 0.2, 0.1]], 0.012, 14, 5), 'gloss', 0x3a7a3a, null, null, 1, R); return K.build(); }
    if (i === 3) { K.add(tube('geel', [[-0.5, 0.02, 0], [-0.3, 0.1, 0.05], [-0.08, -0.04, 0], [0.14, 0.08, -0.03], [0.34, 0.02, 0]], 0.055, 34, 10), 'crystal', col, null, null, 1, R); K.add(tube('geels', [[-0.5, 0.02, 0], [-0.3, 0.1, 0.05], [-0.08, -0.04, 0], [0.14, 0.08, -0.03], [0.34, 0.02, 0]], 0.012, 34, 6), 'glow', hdr(0xd8fff8, 1.6), null, null, 1, R); eyes(K, R, 0.36, 0.05, 0.045, 0.018); return K.build(); }
    const big = i === 5 ? 1.25 : i === 2 ? 1.15 : i === 0 ? 0.8 : 1, m = i === 5 ? 'polish' : 'gloss', fin = mix(col, i === 5 ? 0xfff0a0 : 0x201820, 0.35);
    K.add(sph(0.16, 22, 16), m, col, [0, 0, 0], null, [1.75 * big, big, 0.6 * big], R, { grime: 0.12, freq: 20 }); K.add(sph(0.13, 16, 10), m, mix(col, 0xffffff, 0.5), [0.02, -0.05, 0], null, [1.7 * big, 0.75 * big, 0.62 * big], R);
    K.add(plate('ftail', [[0, 0], [-0.2, 0.17], [-0.16, 0], [-0.2, -0.17]], 0.014, 0.003), 'skin', fin, [-0.24 * big, 0, 0], null, big, R); K.add(plate('fdor', [[-0.14, 0], [-0.1, 0.13], [0.06, 0.1], [0.13, 0]], 0.012, 0.003), 'skin', fin, [0, 0.13 * big, 0], null, big, R);
    for (const s of [-1, 1]) K.add(plate('fpec', [[0, 0], [-0.13, -0.05], [-0.1, 0.05]], 0.01), 'skin', fin, [0.08, -0.04, s * 0.09 * big], [0, s * 0.6, 0], big, R);
    eyes(K, R, 0.19 * big, 0.04, 0.062 * big, 0.026); for (let k = 0; k < 12; k++) K.add(tor(0.026, 0.005, 10, 4, Math.PI), m, mix(col, 0x000000, 0.25), [-0.13 + (k % 4) * 0.075, 0.05 - Math.floor(k / 4) * 0.05, 0.092 * big - Math.abs(k % 4 - 1.5) * 0.008], [0, 0, P2], 1, R);
    if (i === 2) for (const s of [-1, 1]) for (let k = 0; k < 2; k++) K.add(tube('whk' + s + k, [[0.3, -0.03, s * 0.03], [0.38, -0.1 + k * 0.05, s * 0.12], [0.34, -0.2 + k * 0.08, s * 0.2]], 0.006, 12, 4), 'gloss', 0x4a3a5a, null, null, 1, R);
    if (i === 1) K.add(sph(0.03, 10, 8), 'glow', hdr(0xffd070, 5), [0.24, 0.16, 0], null, 1, R);
    if (i === 5) for (let k = 0; k < 5; k++) K.add(cone(0.02, 0.07, 6), 'polish', 0xffe08a, [0.12 - k * 0.035, 0.2 + (k === 2 ? 0.02 : 0), 0], null, 1, R);
    return K.build();
  });
}

// ------------------------------------------------------------------ the pit canary
export function canary() {
  const g = make('v2canary', () => {
    const K = new Kit(), R = K.root, y = 0xffd82a;
    const b = K.group('body', R);
    K.add(sph(0.085, 18, 14), 'gloss', y, [0, 0, 0], [0, 0, 0.35], [1.3, 1, 0.95], b, { grime: 0.06 }); K.add(sph(0.062, 16, 12), 'gloss', y, [0.09, 0.075, 0], null, 1, b, { grime: 0.05 }); K.add(cone(0.02, 0.05, 8), 'gloss', 0xff8a2a, [0.165, 0.07, 0], [0, 0, -P2], 1, b); eyes(K, b, 0.125, 0.092, 0.038, 0.013);
    K.add(plate('ctail', [[0, -0.02], [-0.16, -0.035], [-0.16, 0.03], [0, 0.02]], 0.01), 'skin', 0xe0a81a, [-0.08, -0.01, 0], [P2, 0, -0.25], 1, b);
    for (const s of [-1, 1]) { const w = K.group(s > 0 ? 'wR' : 'wL', R, 0, 0.03, s * 0.06); K.add(plate('cwing', [[0.06, 0], [0.03, 0.15], [-0.05, 0.19], [-0.09, 0.1], [-0.07, 0]], 0.01), 'skin', 0xf0b81a, null, [s * P2, 0, 0], 1, w); }
    return K.build();
  });
  return { group: g, wL: by(g, 'wL'), wR: by(g, 'wR') };
}
// a small wooden plinth for the cabinet and the menagerie
export function showStand(gold = false) {
  return make('v2stand' + gold, () => { const K = new Kit(), R = K.root; K.add(rbox(0.72, 0.09, 0.72, 0.02), 'rough', C.woodDk, [0, 0.045, 0], null, 1, R, { grime: 0.35 }); K.add(rbox(0.56, 0.85, 0.56, 0.02), 'rough', C.wood, [0, 0.5, 0], null, 1, R, { grime: 0.4, freq: 8 }); K.add(rbox(0.7, 0.07, 0.7, 0.02), 'rough', C.wood2, [0, 0.95, 0], null, 1, R, { grime: 0.3 }); K.add(rbox(0.3, 0.11, 0.015, 0.004), 'polish', C.brass, [0, 0.72, 0.29], null, 1, R, { grime: 0.2 }); return K.build(); });
}
export { relic, keg };

// ------------------------------------------------------------------ the foreman's bell on its post
export function bellPost() {
  const g = make('v2bell', () => {
    const K = new Kit(), R = K.root;
    K.add(lump('bpbase', 0.24, 1, 0.25, 3, 5, 1.4, 0.5, 1.1), 'rough', C.rockDk, [0, 0.07, 0], null, 1, R, { grime: 0.4 });
    for (const s of [-1, 1]) { K.add(rbox(0.12, 2.15, 0.12, 0.015), 'rough', C.woodDk, [s * 0.46, 1.07, 0], [0, 0, s * 0.03], 1, R, { grime: 0.45, freq: 9 }); K.rod('rough', C.wood, [s * 0.46, 1.62, 0], [s * 0.18, 2.06, 0], 0.03, R, 6); }
    K.add(rbox(1.24, 0.13, 0.15, 0.015), 'rough', C.wood, [0, 2.14, 0], null, 1, R, { grime: 0.45, freq: 9 });
    for (const s of [-1, 1]) K.add(plate('bproof', [[-0.75, 0], [0.75, 0], [0.62, 0.32], [-0.62, 0.32]], 0.04), 'rough', 0x5a3a22, [0, 2.24, s * 0.12], [s * -0.95, 0, 0], 1, R, { grime: 0.5, freq: 12 });
    K.add(rbox(0.66, 0.2, 0.03, 0.01), 'rough', 0x7a5a34, [0, 0.72, 0.1], [0, 0, 0.03], 1, R, { grime: 0.3 }); K.add(tor(0.05, 0.014, 14, 5), 'polish', C.gold, [0, 0.72, 0.125], null, 1, R);
    const b = K.group('bell', R, 0, 2.05, 0);
    K.add(cyl(0.03, 0.03, 0.12, 8), 'metal', C.ironDk, [0, -0.05, 0], null, 1, b);
    K.add(lathe('bpbell', [[0.0, 0], [0.08, -0.01], [0.13, -0.06], [0.155, -0.16], [0.175, -0.28], [0.22, -0.38], [0.265, -0.43], [0.255, -0.45], [0.2, -0.4], [0.15, -0.28], [0.12, -0.1]], 28), 'polish', 0xd8a040, [0, -0.08, 0], null, 1, b, { grime: 0.22 });
    for (const y of [-0.24, -0.44]) K.add(tor(y < -0.4 ? 0.238 : 0.168, 0.009, 28, 5), 'polish', C.gold, [0, y, 0], [P2, 0, 0], 1, b);
    const c = K.group('clap', b, 0, -0.15, 0); K.add(cyl(0.012, 0.012, 0.32, 6), 'metal', C.iron, [0, -0.16, 0], null, 1, c); K.add(sph(0.05, 12, 8), 'metal', C.ironDk, [0, -0.34, 0], null, 1, c); K.add(tube('bprope', [[0, -0.36, 0], [0.02, -0.6, 0.02], [-0.01, -0.85, 0.03]], 0.014, 10, 5), 'rough', C.hemp, null, null, 1, c); K.add(sph(0.03, 8, 6), 'rough', C.hemp, [-0.01, -0.87, 0.03], null, 1, c);
    return K.build();
  });
  return { group: g, bell: by(g, 'bell'), clap: by(g, 'clap') };
}

// ------------------------------------------------------------------ 2.2: a chest with teeth, and a spider on a thread
export function mimic() {
  const base = MD.chest(), g = new THREE.Group(), box0 = base.group || base; g.add(box0); let lid = null; box0.traverse((o) => { if (o.name === 'lid') lid = o; });
  const low = make('v2mimic_low', () => { const K = new Kit(), R = K.root; K.add(box(0.8, 0.02, 0.5), 'rough', 0x4a0f14, [0, 0.4, 0], null, 1, R, { grime: 0.1 }); for (let k = 0; k < 8; k++) K.add(cone(0.042, 0.15 + (k % 3) * 0.03, 7), 'gloss', 0xf4ecd2, [-0.37 + k * 0.106, 0.45, 0.27], [0.12, 0, 0], 1, R, { grime: 0.1 }); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) K.add(cone(0.036, 0.12, 7), 'gloss', 0xf4ecd2, [s * 0.41, 0.44, -0.18 + k * 0.12], null, 1, R, { grime: 0.1 }); return K.build(); });
  const tongue = make('v2mimic_tongue', () => { const K = new Kit(), R = K.root; K.add(tube('mtongue', [[0, 0.42, -0.1], [0.02, 0.5, 0.16], [0.03, 0.42, 0.36], [0, 0.24, 0.44], [-0.03, 0.12, 0.42]], 0.055, 26, 10), 'gloss', 0xd8465a, null, null, [1.5, 1, 1], R, { grime: 0.1 }); return K.build(); });
  const up = make('v2mimic_up', () => { const K = new Kit(), R = K.root; for (let k = 0; k < 7; k++) K.add(cone(0.042, 0.17, 7), 'gloss', 0xf4ecd2, [-0.33 + k * 0.11, -0.07, 0.57], [Math.PI, 0, 0], 1, R, { grime: 0.1 }); for (const s of [-1, 1]) { K.add(sph(0.085, 16, 12), 'glow', hdr(0xffd020, 2.2), [s * 0.17, -0.02, 0.3], null, [1, 0.8, 0.6], R); K.add(sph(0.04, 12, 8), 'rough', 0x050302, [s * 0.165, -0.025, 0.355], null, [0.5, 1.3, 0.5], R, { grime: 0 }); } return K.build(); });
  g.add(low, tongue); if (lid) lid.add(up); return { group: g, lid, low, tongue, up };
}
export function spider(hex = 0x3dffb0) {
  const g = make('v2spider' + hex.toString(16), () => {
    const K = new Kit(), R = K.root, b = K.group('body', R, 0, 0, 0);
    K.add(sph(0.3, 24, 18), 'gloss', 0x1c1a22, [0, 0.24, -0.04], null, [1, 1.22, 1], b, { grime: 0.3, freq: 10 }); K.add(sph(0.17, 20, 14), 'gloss', 0x24222c, [0, -0.13, 0.03], null, [1, 0.95, 1], b, { grime: 0.3, freq: 12 });
    for (let k = 0; k < 4; k++) K.add(rbox(0.16 - k * 0.026, 0.035, 0.05, 0.012), 'glow', hdr(hex, 2.3), [0, 0.42 - k * 0.1, 0.235 + (k === 1 || k === 2 ? 0.02 : -0.01)], [0, 0, 0], 1, b); for (const s of [-1, 1]) { for (let k = 0; k < 3; k++) K.add(sph(0.026 - k * 0.005, 8, 6), 'glow', hdr(hex, 2), [s * (0.17 + k * 0.025), 0.4 - k * 0.12, 0.17], null, 1, b); K.add(sph(0.034, 12, 8), 'glow', hdr(0xff4030, 3), [s * 0.06, -0.2, 0.165], null, 1, b); K.add(sph(0.02, 10, 7), 'glow', hdr(0xff4030, 2.4), [s * 0.115, -0.16, 0.13], null, 1, b); K.add(cone(0.024, 0.13, 7), 'gloss', 0xc8b89a, [s * 0.05, -0.32, 0.11], [Math.PI, 0, s * 0.2], 1, b); }
    for (let k = 0; k < 26; k++) K.add(cone(0.006, 0.09, 4), 'rough', 0x3a3644, [Math.cos(k * 2.4) * 0.27, 0.12 + (k % 7) * 0.06, Math.sin(k * 2.4) * 0.27 - 0.04], [Math.sin(k * 2.4) * 1.3, 0, -Math.cos(k * 2.4) * 1.3], 1, b); K.add(cyl(0.02, 0.05, 0.08, 8), 'gloss', 0x2a2832, [0, 0.62, -0.04], null, 1, b);
    for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1, q = Math.floor(i / 2), a = 0.75 - q * 0.5, l = K.group('leg' + i, R, s * 0.12, -0.1 + q * 0.03, 0.02), ex = s * (0.36 + (q === 1 || q === 2 ? 0.05 : 0)), up1 = 0.3 - q * 0.14, z = 0.24 - q * 0.16; K.add(tube('sf' + i, [[0, 0, 0], [ex * 0.55, up1 * 0.9, z * 0.5], [ex, up1, z]], 0.028, 10, 6), 'gloss', 0x2a2833, null, null, 1, l); K.add(sph(0.032, 8, 6), 'glow', hdr(hex, 0.9), [ex, up1, z], null, 1, l); K.add(tube('st' + i, [[ex, up1, z], [ex * 1.45, up1 - 0.16, z * 1.3], [ex * 1.55, up1 - 0.55, z * 1.5]], 0.017, 10, 5), 'gloss', 0x1c1a22, null, null, 1, l); }
    return K.build();
  });
  const line = new THREE.Mesh(SILK, MD.MATS.ghost); const G = new THREE.Group(); G.add(g, line); return { group: G, sp: g, line, body: by(g, 'body'), legs: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => by(g, 'leg' + i)) };
}
const SILK = (() => { const g = new THREE.CylinderGeometry(0.011, 0.011, 1, 5, 1, true); g.translate(0, 0.5, 0); const c = new Float32Array(g.attributes.position.count * 3).fill(0.75); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.userData.shared = true; return g; })();

// ------------------------------------------------------------------ 2.2: the steam drill (nose toward +x, driver's platform in the middle)
export function steamDrill() {
  const g = make('v2drill', () => {
    const K = new Kit(), R = K.root, red = 0x9c2f22, blk = 0x24262a, Zx = [0, 0, -P2];
    // two tracks with their wheels, and the frame between them
    for (const s of [-1, 1]) { K.add(rbox(1.75, 0.34, 0.2, 0.15), 'rough', 0x1c1b1a, [0.05, 0.18, s * 0.42], null, 1, R, { grime: 0.5, freq: 12 }); for (let k = 0; k < 5; k++) { K.add(cyl(0.12, 0.12, 0.05, 16), 'metal', 0x5c5348, [-0.6 + k * 0.32, 0.18, s * 0.525], [P2, 0, 0], 1, R, { grime: 0.4 }); K.add(cyl(0.04, 0.04, 0.07, 8), 'polish', C.brass, [-0.6 + k * 0.32, 0.18, s * 0.53], [P2, 0, 0], 1, R); } for (let k = 0; k < 13; k++) K.add(box(0.05, 0.03, 0.22), 'metal', 0x3c3833, [-0.72 + k * 0.128, 0.355, s * 0.42], null, 1, R); }
    K.add(rbox(1.5, 0.12, 0.7, 0.02), 'metal', blk, [0.05, 0.2, 0], null, 1, R, { grime: 0.4 }); K.add(rbox(0.95, 0.04, 0.72, 0.01), 'rough', C.wood, [-0.2, 0.28, 0], null, 1, R, { grime: 0.4, freq: 12 });
    // behind the driver: coal box and a rail
    K.add(rbox(0.26, 0.42, 0.66, 0.03), 'rough', red, [-0.68, 0.5, 0], null, 1, R, { grime: 0.45, freq: 8 }); for (let k = 0; k < 9; k++) K.add(lump('dcoal' + (k % 3), 0.07, 1, 0.3, 3, k), 'gloss', 0x141416, [-0.75 + (k % 3) * 0.07, 0.73, -0.22 + Math.floor(k / 3) * 0.2], null, 1, R);
    // the boiler, banded in brass, with rivets, a firebox door, a steam dome and the stack
    K.add(cyl(0.4, 0.4, 0.62, 28), 'metal', red, [0.72, 0.86, 0], Zx, 1, R, { grime: 0.4, freq: 7 }); for (const x of [0.44, 0.72, 1.0]) K.add(tor(0.405, 0.024, 30, 8), 'polish', C.brass, [x, 0.86, 0], [0, P2, 0], 1, R); K.add(cyl(0.38, 0.4, 0.05, 28), 'metal', blk, [0.39, 0.86, 0], Zx, 1, R);
    for (let k = 0; k < 14; k++) K.add(sph(0.016, 6, 5), 'polish', 0xd8b060, [0.58, 0.86 + Math.sin(k / 14 * 6.283) * 0.4, Math.cos(k / 14 * 6.283) * 0.4], null, 1, R);
    K.add(cyl(0.12, 0.12, 0.03, 18), 'glow', hdr(0xff7a20, 2.6), [0.36, 0.76, 0], Zx, 1, R); K.add(tor(0.13, 0.02, 18, 6), 'metal', 0x4a4640, [0.355, 0.76, 0], [0, P2, 0], 1, R);
    K.add(sph(0.13, 18, 10), 'polish', C.brass, [0.6, 1.24, 0], null, [1, 1.1, 1], R); K.add(cyl(0.085, 0.075, 0.5, 18), 'metal', blk, [0.88, 1.45, 0], null, 1, R, { grime: 0.4 }); K.add(cyl(0.13, 0.085, 0.13, 18), 'polish', C.brass, [0.88, 1.74, 0], null, 1, R);
    K.add(tube('dpipe', [[0.6, 1.3, 0.05], [0.7, 1.42, 0.24], [0.95, 1.25, 0.36], [1.08, 0.95, 0.38]], 0.028, 20, 8), 'polish', 0xb87444, null, null, 1, R); K.add(tube('dlever', [[0.3, 0.3, 0.16], [0.26, 0.7, 0.18], [0.2, 0.98, 0.18]], 0.018, 10, 6), 'metal', 0x8a8478, null, null, 1, R); K.add(sph(0.045, 12, 8), 'gloss', 0xc02a20, [0.2, 1.0, 0.18], null, 1, R);
    // a headlamp, and the steam gauge the size of a dinner plate
    K.add(cyl(0.1, 0.07, 0.12, 16), 'polish', C.brass, [1.06, 1.3, 0.2], Zx, 1, R); K.add(sph(0.075, 14, 10), 'glow', hdr(0xffe0a0, 4), [1.12, 1.3, 0.2], null, [0.5, 1, 1], R);
    K.add(cyl(0.2, 0.2, 0.05, 26), 'polish', C.brass, [0.72, 0.9, 0.4], [P2, 0, 0], 1, R); K.add(cyl(0.17, 0.17, 0.055, 26), 'rough', 0xf0e6cc, [0.72, 0.9, 0.402], [P2, 0, 0], 1, R, { grime: 0.1 }); for (let k = 0; k < 7; k++) { const a = -0.9 + k * 0.83 - 0.8; K.add(box(0.012, 0.035, 0.008), 'rough', k < 2 ? 0xc02a20 : 0x22201c, [0.72 - Math.sin(a) * 0.135, 0.9 + Math.cos(a) * 0.135, 0.434], [0, 0, a], 1, R, { grime: 0 }); }
    const nd = K.group('needle', R, 0.72, 0.9, 0.44); K.add(box(0.018, 0.14, 0.01), 'rough', 0xc02a20, [0, 0.055, 0], null, 1, nd, { grime: 0 }); K.add(sph(0.022, 10, 6), 'polish', C.brass, [0, 0, 0], null, 1, nd);
    // the bit: a stepped cone with a spiral of teeth, turning about x
    const b = K.group('bit', R, 1.05, 0.9, 0); K.add(cyl(0.62, 0.52, 0.14, 26), 'metal', 0x4a4844, [0.07, 0, 0], Zx, 1, b, { grime: 0.35 }); K.add(cone(0.6, 0.98, 30), 'metal', 0x9a968c, [0.62, 0, 0], Zx, 1, b, { grime: 0.3, freq: 9 });
    const sp = [], at = (a, r, x) => [x, Math.cos(a) * r, Math.sin(a) * r]; for (let k = 0; k <= 60; k++) { const u = k / 60; sp.push(at(u * 19, 0.62 * (1 - u) + 0.01, 0.13 + u * 0.98)); } K.add(tube('dspiral', sp, 0.045, 160, 7), 'polish', 0xd8d2c2, null, null, 1, b, { grime: 0.2 });
    for (let k = 0; k < 24; k++) { const u = k / 25, a = u * 19, r = 0.62 * (1 - u) + 0.05; K.add(octa(0.055), 'polish', 0xe8c060, at(a, r, 0.13 + u * 0.98), [a, 0, 0], [1.5, 1, 1], b); }
    return K.build();
  });
  return { group: g, bit: by(g, 'bit'), needle: by(g, 'needle') };
}

// ------------------------------------------------------------------ 2.2: the mine dog (nose toward +x)
export function mineDog(coat = 0) {
  const [, back, belly, ear, collar] = DOGS[coat] || DOGS[0], g = make('v2dog' + coat, () => {
    const K = new Kit(), R = K.root, fr = { grime: 0.22, freq: 20 }, b = K.group('body', R, 0, 0.4, 0);
    K.add(cap(0.125, 0.3, 14), 'rough', back, [-0.02, 0, 0], [0, 0, P2], [1, 1, 0.92], b, fr); K.add(sph(0.15, 20, 14), 'rough', back, [0.15, 0.005, 0], null, [1.05, 1.12, 0.92], b, fr); K.add(sph(0.13, 18, 12), 'rough', back, [-0.2, 0.0, 0], null, [1, 1.05, 0.95], b, fr);
    K.add(sph(0.12, 18, 12), 'rough', belly, [0.2, -0.045, 0], null, [0.92, 1.05, 0.8], b, fr); K.add(cap(0.09, 0.22, 10), 'rough', belly, [0, -0.06, 0], [0, 0, P2], [1, 1, 0.9], b, fr);
    if (coat === 3) for (const [x, y, s, r] of [[-0.08, 0.06, 1, 0.075], [0.1, 0.07, -1, 0.07], [-0.22, 0.05, -1, 0.06], [0.05, 0.02, 1, 0.05]]) K.add(sph(r, 14, 10), 'rough', ear, [x, y, s * 0.085], null, [1.1, 0.9, 0.55], b, fr);
    // a little saddlebag each side with a rolled blanket on top
    for (const s of [-1, 1]) { K.add(rbox(0.17, 0.13, 0.06, 0.02), 'rough', 0x7a5a30, [-0.04, -0.01, s * 0.135], null, 1, b, { grime: 0.4 }); K.add(rbox(0.175, 0.05, 0.066, 0.015), 'gloss', C.leather, [-0.04, 0.045, s * 0.136], null, 1, b); K.add(sph(0.013, 8, 6), 'polish', C.brass, [-0.04, 0.015, s * 0.172], null, 1, b); }
    K.add(cyl(0.05, 0.05, 0.26, 14), 'rough', 0x8a3a30, [-0.04, 0.155, 0], [P2, 0, 0], 1, b, fr); for (const s of [-1, 1]) K.add(cyl(0.052, 0.052, 0.02, 14), 'gloss', C.leather, [-0.04, 0.155, s * 0.07], [P2, 0, 0], 1, b);
    // neck and head: broad skull, blunt snout, soft ears, a miner's cap with a lamp
    const h = K.group('head', b, 0.25, 0.09, 0); K.add(cap(0.085, 0.12, 12), 'rough', back, [0.01, 0.03, 0], [0, 0, -0.75], 1, h, fr); K.add(tor(0.092, 0.018, 20, 8), 'gloss', collar, [0.0, 0.035, 0], [P2, -0.75, 0], 1, h); K.add(sph(0.028, 12, 8), 'polish', C.gold, [0.075, -0.035, 0], null, 1, h);
    K.add(sph(0.12, 22, 16), 'rough', back, [0.1, 0.15, 0], null, [1.02, 0.95, 0.95], h, fr); K.add(cap(0.058, 0.09, 12), 'rough', belly, [0.215, 0.115, 0], [0, 0, P2 - 0.08], [1, 1, 1.05], h, fr); K.add(sph(0.03, 12, 8), 'gloss', 0x0c0a0a, [0.293, 0.137, 0], null, [0.8, 0.85, 1.15], h, { grime: 0 });
    const jaw = K.group('jaw', h, 0.15, 0.085, 0); K.add(cap(0.036, 0.085, 10), 'rough', belly, [0.055, -0.005, 0], [0, 0, P2 - 0.08], [1, 1, 1.05], jaw, fr); K.add(rbox(0.085, 0.012, 0.045, 0.005), 'gloss', 0xe0667a, [0.075, 0.016, 0], null, 1, jaw, { grime: 0 });
    for (const s of [-1, 1]) {
      K.add(sph(0.024, 14, 10), 'gloss', 0x120a06, [0.19, 0.185, s * 0.056], null, 1, h, { grime: 0 }); K.add(sph(0.007, 6, 5), 'glow', hdr(0xffffff, 2.2), [0.21, 0.195, s * 0.06], null, 1, h); K.add(sph(0.022, 10, 6), 'rough', belly, [0.185, 0.222, s * 0.055], null, [1, 0.5, 1], h, fr);
      const e = K.group(s > 0 ? 'earR' : 'earL', h, 0.07, 0.225, s * 0.095); K.add(sph(0.06, 14, 10), 'rough', ear, [-0.012, -0.05, s * 0.02], [s * 0.25, 0, 0.15], [0.75, 1.35, 0.32], e, fr);
    }
    K.add(hemi(0.105, 18), 'gloss', 0xe0a020, [0.075, 0.215, 0], [0, 0, 0.12], [1.1, 0.8, 1], h, { grime: 0.3 }); K.add(cyl(0.125, 0.125, 0.012, 20), 'gloss', 0xc88a18, [0.085, 0.215, 0], [0, 0, 0.12], [1.12, 1, 1], h); K.add(cyl(0.028, 0.034, 0.035, 12), 'polish', C.brass, [0.178, 0.25, 0], [0, 0, -P2 + 0.12], 1, h); K.add(sph(0.024, 12, 8), 'glow', hdr(0xffe0a0, 5), [0.197, 0.252, 0], null, [0.5, 1, 1], h);
    // tail, legs with paws
    const tl = K.group('tail', b, -0.31, 0.06, 0); K.add(tube('dogtail', [[0, 0, 0], [-0.09, 0.07, 0], [-0.13, 0.17, 0], [-0.1, 0.27, 0]], 0.033, 18, 8), 'rough', back, null, null, 1, tl, fr); K.add(sph(0.036, 12, 8), 'rough', belly, [-0.1, 0.275, 0], null, [0.9, 1.3, 0.9], tl, fr);
    for (const [n, x, s] of [['fR', 0.16, 1], ['fL', 0.16, -1], ['bR', -0.21, 1], ['bL', -0.21, -1]]) { const f = n[0] === 'f', l = K.group(n, b, x, -0.06, s * 0.08); K.add(cap(f ? 0.043 : 0.056, 0.1, 10), 'rough', back, [0, -0.05, 0], [0, 0, f ? 0 : 0.2], 1, l, fr); const k = K.group(n + 'k', l, f ? 0 : -0.025, -0.14, 0); K.add(cap(0.033, 0.12, 10), 'rough', belly, [0, -0.07, 0], [0, 0, f ? 0 : -0.12], 1, k, fr); K.add(sph(0.045, 12, 8), 'rough', belly, [0.02, -0.165, 0], null, [1.25, 0.75, 1], k, fr); }
    return K.build();
  });
  const q = (n) => by(g, n); return { group: g, body: q('body'), head: q('head'), jaw: q('jaw'), tail: q('tail'), ears: [q('earL'), q('earR')], legs: ['fR', 'fL', 'bR', 'bL'].map((n) => [q(n), q(n + 'k')]) };
}
// how it moves: st 'run' | 'sit' | 'stand' | 'dig' | 'pack', sp = speed, h = how glad it is (0..1)
export function poseDog(m, v, dt, t, st, sp, o = {}) {
  const e = (k, to, r = 12) => (v[k] = (v[k] ?? to) + (to - (v[k] ?? to)) * Math.min(1, dt * r)), run = st === 'run', gal = sp > 4.5; v.ph = (v.ph || 0) + dt * (run ? 5 + sp * 2.1 : 0); const s = Math.sin, p = v.ph;
  const sit = e('sit', st === 'sit' || st === 'pack' ? 1 : 0, 7), dig = e('dig', st === 'dig' ? 1 : 0), mv = e('mv', run ? 1 : 0), air = e('air', o.air ? 1 : 0);
  m.body.position.y = 0.4 - sit * 0.075 - dig * 0.04 + mv * Math.abs(s(p)) * (gal ? 0.07 : 0.025); m.body.position.x = -sit * 0.03; m.body.rotation.z = sit * 0.62 - dig * 0.38 + mv * (gal ? s(p + 0.6) * 0.16 : 0) + air * 0.18; m.body.rotation.x = dig * s(t * 22) * 0.04;
  m.legs.forEach(([l, k], i) => { const f = i < 2, off = gal ? (f ? 0 : 2.4) + (i % 2) * 0.5 : [0, Math.PI, Math.PI, 0][i], w = s(p + off), amp = gal ? 0.95 : 0.55; l.rotation.z = mv * w * amp * (1 - air) + air * (f ? 0.9 : -0.8) + sit * (f ? -0.62 : 0.55) + dig * (f ? 0.75 + s(t * 26 + (i % 2) * Math.PI) * 0.6 : 0.42); k.rotation.z = mv * Math.max(0, -Math.cos(p + off)) * (f ? -0.9 : 0.75) * (1 - air) + sit * (f ? 0 : -1.5) + dig * (f ? -0.5 : -0.1); });
  const pant = o.quiet ? 0 : Math.max(0, s(t * 0.7 + 1)) > 0.35 || run ? 1 : 0; m.jaw.rotation.z = -(o.bark ? 0.55 : 0.05 + pant * (0.16 + s(t * 15) * 0.06)); m.head.rotation.z = -sit * 0.5 + dig * 0.1 - mv * s(p + 1) * 0.07 + (o.grr ? -0.18 : 0) + (st === 'sit' ? s(t * 0.9) * 0.05 : 0); m.head.rotation.y = (st === 'sit' ? 0.5 + s(t * 0.43) * 0.45 : st === 'stand' ? s(t * 0.8) * 0.25 : 0) + (o.look || 0); m.head.rotation.x = o.tilt || 0;
  const gl = o.glad ?? 0.5; m.tail.rotation.x = o.grr ? 0 : s(t * (9 + gl * 13)) * (0.25 + gl * 0.5); m.tail.rotation.z = (o.grr ? -0.5 : 0) - sit * 0.3 + mv * 0.35; m.ears.forEach((x, i) => { x.rotation.x = (i ? 1 : -1) * (0.08 + mv * 0.35 * Math.abs(s(p))) ; x.rotation.z = mv * (0.5 + s(p * 1.0) * 0.3) + (o.grr ? 0.6 : 0); });
}

// ------------------------------------------------------------------ 2.2: the golden idol on its pedestal, and the boulder that goes with it
// the cup game: a little striped theatre. The stage stands above a digger's head, so the cups are never hidden by whoever plays
export const CUP_Y = 2.02;
export function cupTable() {
  const g = make('v2cups', () => {
    const K = new Kit(), R = K.root, wood = 0x6a4628, dark = 0x4a2f1a, red = 0x9a2a26, cream = 0xdcc99c, Y = CUP_Y;
    for (let k = 0; k < 9; k++) K.add(rbox(0.325, Y - 0.12, 0.05, 0.012), 'rough', k % 2 ? cream : red, [-1.3 + k * 0.325, (Y - 0.12) / 2, 0.1], null, 1, R, { grime: 0.4, freq: 7 });
    K.add(rbox(3.02, 0.12, 0.09, 0.02), 'rough', dark, [0, 0.07, 0.11], null, 1, R, { grime: 0.4 }); K.add(rbox(3.1, 0.09, 0.86, 0.02), 'rough', wood, [0, Y - 0.06, -0.12], null, 1, R, { grime: 0.3 }); K.add(rbox(2.9, 0.014, 0.7, 0.004), 'rough', 0x1f6a48, [0, Y - 0.008, -0.12], null, 1, R);
    K.add(rbox(3.12, 0.05, 0.03, 0.01), 'polish', 0xd8a640, [0, Y - 0.06, 0.32], null, 1, R);
    for (const s of [-1, 1]) { K.add(cyl(0.05, 0.06, 3.5, 10), 'rough', dark, [s * 1.52, 1.75, -0.42], null, 1, R, { grime: 0.4 }); K.add(sph(0.085, 14, 10), 'polish', 0xd8a640, [s * 1.52, 3.55, -0.42], null, 1, R); K.add(rbox(0.32, 1.3, 0.04, 0.02), 'rough', red, [s * 1.34, Y + 0.72, -0.4], [0, 0, s * 0.05], 1, R, { grime: 0.25 }); }
    K.add(rbox(3.0, 1.45, 0.03, 0.01), 'rough', 0x3a1c3a, [0, Y + 0.7, -0.62], null, 1, R, { grime: 0.3 });
    for (let k = 0; k < 9; k++) { const x = -1.4 + k * 0.35, col = k % 2 ? cream : red; K.add(rbox(0.348, 0.03, 0.85, 0.008), 'skin', col, [x, 3.42, -0.18], [0.24, 0, 0], 1, R, { grime: 0.25 }); K.add(cyl(0.172, 0.172, 0.025, 14), 'skin', col, [x, 3.31, 0.235], [P2, 0, 0], 1, R, { grime: 0.25 }); }
    for (let k = 0; k < 8; k++) K.add(sph(0.034, 10, 8), 'glow', hdr(0xffc870, 3.2), [-1.225 + k * 0.35, 3.2, 0.25], null, 1, R);
    for (let i = 0; i < 3; i++) { const p = K.group('cup' + i, R, 0, Y, 0); K.add(lathe('tincup', [[0.0, 0.3], [0.1, 0.3], [0.115, 0.28], [0.15, 0.02], [0.165, 0.0], [0.15, 0.0]], 28), 'metal', 0xc2cad4, [0, 0, 0], null, 1.35, p); for (const y of [0.09, 0.3]) K.add(tor(0.198 - y * 0.12, 0.012, 26, 6), 'metal', 0x8e98a6, [0, y, 0], [P2, 0, 0], 1, p); }
    const n = K.group('nug', R, 0, Y + 0.07, 0); K.add(lump('cupn', 0.1, 2, 0.3, 3, 2), 'polish', C.gold, [0, 0, 0], null, 1, n);
    return K.build();
  });
  const rat = packRat(), hat = make('v2cuphat', () => { const K = new Kit(); K.add(cyl(0.17, 0.17, 0.016, 22), 'rough', 0x24201c, [0, 0, 0], null, 1, K.root); K.add(cyl(0.1, 0.115, 0.17, 20), 'rough', 0x24201c, [0, 0.09, 0], null, 1, K.root); K.add(cyl(0.117, 0.117, 0.035, 20), 'rough', 0xb8322a, [0, 0.035, 0], null, 1, K.root); return K.build(); });
  hat.position.set(0.26, 0.5, 0); hat.rotation.z = -0.14; rat.body.add(hat); rat.group.scale.setScalar(1.55); rat.group.position.set(0, CUP_Y - 0.02, -0.72); rat.group.rotation.y = -P2 + 0.25; g.add(rat.group);
  return { group: g, cups: [0, 1, 2].map((i) => by(g, 'cup' + i)), nug: by(g, 'nug'), rat: rat.group, body: rat.body };
}
// a zip line's two posts, its rope and the trolley: built for one line, in world shape around the top post
export function zipLine(pts, dx, dy) {
  const G = new THREE.Group(), post = make('v2zip', () => { const K = new Kit(), R = K.root; K.add(cyl(0.085, 0.11, 2.6, 10), 'rough', C.wood ?? 0x6a4a2c, [0, 1.3, 0], null, 1, R, { grime: 0.4 }); K.add(rbox(0.7, 0.13, 0.15, 0.03), 'rough', 0x5a3e24, [0, 2.38, 0.02], null, 1, R, { grime: 0.4 }); K.rod('rough', 0x5a3e24, [-0.42, 0.02, 0], [0, 1.25, 0], 0.05, R, 7); K.rod('rough', 0x5a3e24, [0.42, 0.02, 0], [0, 1.25, 0], 0.05, R, 7); K.add(tor(0.11, 0.03, 18, 8), 'metal', 0x9aa4b2, [0, 2.38, 0.14], null, 1, R); K.add(rbox(0.3, 0.2, 0.03, 0.02), 'rough', 0xd8b05a, [0, 1.62, 0.1], [0, 0, 0.06], 1, R); K.add(cone(0.07, 0.16, 3), 'rough', 0x7a2418, [0, 1.62, 0.125], [0, 0, Math.PI], 1, R); return K.build(); });
  post.position.z = -0.35; const p2 = make('v2zip'); p2.position.set(dx, dy, -0.35); p2.scale.y = 0.84; G.add(post, p2);
  const rope = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 40, 0.024, 6), new THREE.MeshStandardMaterial({ color: 0xc09a62, roughness: 0.95 })); rope.castShadow = true; G.add(rope);
  const car = new THREE.Group(), K = new Kit(); K.add(cyl(0.1, 0.1, 0.05, 16), 'metal', 0xb8c0cc, [0, 0.05, 0], [Math.PI / 2, 0, 0], 1, K.root); K.rod('metal', 0x7a828e, [0, 0.05, 0.04], [0, -0.3, 0.04], 0.02, K.root, 6); K.rod('rough', 0x5a3e24, [-0.24, -0.32, 0.04], [0.24, -0.32, 0.04], 0.032, K.root, 8); car.add(K.build()); G.add(car);
  return { group: G, car };
}
export function idol() {
  const g = make('v2idol', () => {
    const K = new Kit(), R = K.root, st = 0x6f685b; K.add(roughen('id1', rbox(1.5, 0.18, 1.0, 0.04), 0.02, 4, 2), 'rough', st, [0, 0.09, 0], null, 1, R, { grime: 0.45 }); K.add(roughen('id2', rbox(1.05, 0.16, 0.75, 0.04), 0.018, 4, 3), 'rough', C.stone, [0, 0.26, 0], null, 1, R, { grime: 0.4 });
    K.add(roughen('id3', rbox(0.62, 0.6, 0.5, 0.05), 0.015, 5, 4), 'rough', st, [0, 0.62, 0], null, 1, R, { grime: 0.45 }); K.add(roughen('id4', rbox(0.78, 0.12, 0.62, 0.03), 0.012, 5, 5), 'rough', C.stone, [0, 0.97, 0], null, 1, R, { grime: 0.35 });
    for (const s of [-1, 0, 1]) K.add(rbox(0.1, 0.22, 0.02, 0.01), 'glow', hdr(0x3de0b0, 1.5), [s * 0.17, 0.62, 0.255], [0, 0, s * 0.3], 1, R); for (const s of [-1, 1]) { K.add(cyl(0.05, 0.06, 0.16, 12), 'rough', 0xe8dcc0, [s * 0.55, 0.42, 0.2], null, 1, R); K.add(cone(0.028, 0.09, 8), 'glow', hdr(0xffa030, 4), [s * 0.55, 0.55, 0.2], null, 1, R); }
    const i = K.group('gold', R, 0, 1.03, 0), G1 = 0xffc23a; K.add(rbox(0.3, 0.07, 0.24, 0.02), 'polish', G1, [0, 0.035, 0], null, 1, i); K.add(sph(0.15, 20, 14), 'polish', G1, [0, 0.19, 0], null, [1.05, 1, 0.8], i); for (const s of [-1, 1]) { K.add(sph(0.07, 14, 10), 'polish', G1, [s * 0.12, 0.11, 0.08], null, [0.9, 0.7, 1.3], i); K.add(cap(0.035, 0.12, 8), 'polish', G1, [s * 0.15, 0.22, 0.05], [0.5, 0, s * 0.5], 1, i); }
    K.add(rbox(0.25, 0.23, 0.2, 0.05), 'polish', G1, [0, 0.42, 0], null, 1, i); for (const s of [-1, 1]) { K.add(sph(0.037, 14, 10), 'glow', hdr(0x30ffc0, 3), [s * 0.06, 0.45, 0.095], null, [1, 1, 0.5], i); K.add(tor(0.043, 0.01, 16, 6), 'polish', 0xd09020, [s * 0.06, 0.45, 0.103], null, 1, i); K.add(cyl(0.045, 0.045, 0.04, 14), 'polish', 0xd09020, [s * 0.145, 0.4, 0], [0, 0, P2], 1, i); }
    K.add(rbox(0.13, 0.05, 0.03, 0.008), 'rough', 0x2a1606, [0, 0.355, 0.095], null, 1, i); for (let k = 0; k < 4; k++) K.add(box(0.02, 0.025, 0.02), 'polish', G1, [-0.04 + k * 0.027, 0.365, 0.11], null, 1, i); for (let k = 0; k < 5; k++) K.add(cone(0.035, 0.16 - Math.abs(k - 2) * 0.03, 8), 'polish', G1, [-0.1 + k * 0.05, 0.6 - Math.abs(k - 2) * 0.015, 0], [0, 0, (2 - k) * 0.2], 1, i); K.add(octa(0.03), 'glow', hdr(0xff4060, 3), [0, 0.55, 0.1], null, [1, 1.3, 0.6], i);
    return K.build();
  });
  return { group: g, gold: by(g, 'gold') };
}
export function boulder() {
  const g = make('v2boulder', () => { const K = new Kit(), R = K.root, b = K.group('ball', R, 0, 0.85, 0); K.add(lump('bigrock', 0.86, 4, 0.07, 1.7, 9), 'rough', 0x7a6c5a, [0, 0, 0], null, 1, b, { grime: 0.5, freq: 3 }); const r = rng(5); for (let k = 0; k < 26; k++) { const a = r() * 6.283, h = r() * 2 - 1, q = Math.sqrt(1 - h * h); K.add(lump('bigrk' + (k % 3), 0.13 + r() * 0.1, 1, 0.25, 3, k % 3), 'rough', k % 3 ? 0x685b4b : 0x8a7a64, [Math.cos(a) * q * 0.8, h * 0.8, Math.sin(a) * q * 0.8], [r() * 3, r() * 3, 0], [1, 0.6, 1], b, { grime: 0.4 }); } for (let k = 0; k < 7; k++) { const a = k * 0.9; K.add(lump('bigore' + (k % 2), 0.06, 1, 0.3, 3, k % 2), 'polish', C.gold, [Math.cos(a) * 0.82, Math.sin(a) * 0.82, 0.18 * (k % 3 - 1)], null, 1, b); } return K.build(); });
  return { group: g, ball: by(g, 'ball') };
}
