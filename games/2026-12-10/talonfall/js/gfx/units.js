// Talonfall 2026 graphics: the twelve air machines, eleven ground targets (each also as a boat and as an airship)
// and the pick-ups.
// Original designs. Air machines face +z (down the screen, toward the player). Sizes match the first build
// so hit areas still line up. Contract with render.js: userData.animParts, petals, baffle, turretHead.
import * as THREE from '../../vendor/three.module.min.js?v=21';
import { Kit, MAT, box, cyl, cone, sph, dome, torus, octa, slab, profile, instance, lamp } from './kit.js?v=21';

const H = Math.PI / 2;
const sub = (kit, name, x = 0, y = 0, z = 0) => { const g = kit.build(new THREE.Group(), name); g.position.set(x, y, z); return g; };
// v5.5: a vertical launch pod. Four cells under two armoured doors hinged at the outer edges (render.js opens them
// just before a launch and closes them after). Returns the door kits; the caller places them at x = -0.8 and +0.8.
function launchPod(k, y) {
  k.add(box(1.6, 0.8, 1.3), MAT.olive, 0, y + 0.4, 0).add(box(1.66, 0.1, 1.36), MAT.steelDark, 0, y + 0.05, 0);
  for (const [x, z] of [[-0.4, -0.3], [0.4, -0.3], [-0.4, 0.3], [0.4, 0.3]]) {
    k.add(box(0.5, 0.04, 0.5), MAT.dark, x, y + 0.81, z);
    k.add(cone(0.15, 0.36, 8), MAT.rustRed, x, y + 0.86, z);
  }
  k.add(box(1.62, 0.14, 0.12), MAT.hazard, 0, y + 0.72, 0.66).add(sph(0.06, 6, 4), MAT.amber, 0.7, y + 0.83, -0.6);
  const door = (m) => new Kit().add(box(0.8, 0.07, 1.26), MAT.plate, -m * 0.4, 0, 0).add(box(0.06, 0.09, 1.2), MAT.hazard, -m * 0.76, 0.02, 0)
    .add(box(0.5, 0.03, 0.1), MAT.steelDark, -m * 0.4, 0.05, -0.3).add(box(0.5, 0.03, 0.1), MAT.steelDark, -m * 0.4, 0.05, 0.3);
  return [door(-1), door(1)];   // left door hinges at x = -0.8 and spans to the middle; right mirrors it
}
const jet = (k, x, y, z, r = 0.14, len = 0.7) => k.add(cone(r, len, 8), MAT.jet, x, y, z - len / 2, -H);

// ---- v3.6 detail parts: the small things that reward a second look ----
const nozzle = (k, x, y, z, r = 0.15) => { k.add(cyl(r * 1.25, r, 0.26, 10), MAT.dark, x, y, z, H); k.add(torus(r * 1.24, 0.025, 12), MAT.brass, x, y, z - 0.13); k.add(cyl(r * 0.8, r * 0.8, 0.03, 10), MAT.amber, x, y, z - 0.135, H); };
const nav = (k, x, y, z) => { k.add(sph(0.05, 6, 4), MAT.glassRed, x, y, z); k.add(sph(0.05, 6, 4), MAT.navGreen, -x, y, z); };
const barrel = (k, x, y, z, len = 0.6, r = 0.035) => { k.add(cyl(r, r, len, 6), MAT.dark, x, y, z + len / 2, H); k.add(cyl(r * 1.7, r * 1.7, 0.08, 6), MAT.brass, x, y, z + len, H); };
const mast = (k, x, y, z, h = 0.4) => { k.add(cyl(0.012, 0.02, h, 4), MAT.steelDark, x, y + h / 2, z); k.add(sph(0.035, 5, 4), MAT.white, x, y + h, z); };
const rail = (k, x, y, z, len = 0.6) => { for (const s of [-1, 1]) { k.add(box(0.05, 0.05, len * 0.8), MAT.steelDark, s * x, y, z); k.add(cyl(0.042, 0.042, len, 6), MAT.bone, s * x, y - 0.07, z, H); k.add(cone(0.042, 0.14, 6), MAT.rustRed, s * x, y - 0.07, z + len / 2 + 0.07, H); } };
const intake = (k, x, y, z, w = 0.16, h = 0.1, d = 0.3) => { for (const s of [-1, 1]) { k.add(box(w, h, d), MAT.dark, s * x, y, z); k.add(box(w + 0.05, h + 0.05, 0.04), MAT.plate, s * x, y, z + d / 2); } };
const seam = (k, w, d, x, y, z, ry = 0) => k.add(box(w, 0.016, d), MAT.dark, x, y, z, 0, ry, 0);
const vents = (k, x, y, z, n = 4, w = 0.3) => { for (let i = 0; i < n; i++) k.add(box(w, 0.02, 0.035), MAT.dark, x, y, z + i * 0.08); };

const DETAIL = {
  dart(k) {
    nozzle(k, 0, 0.08, -0.68, 0.17); rail(k, 1.02, -0.02, -0.7, 0.6); intake(k, 0.27, 0.0, 0.05, 0.14, 0.1, 0.34);
    k.pair(box(0.02, 0.016, 0.8), MAT.dark, 0.6, 0.075, -0.45, 0, 0.55); seam(k, 1.5, 0.03, 0, 0.075, -0.62);
    k.pair(box(0.3, 0.02, 0.1), MAT.bone, 0.75, 0.08, -0.84, 0, 0.6);
    k.add(cyl(0.012, 0.012, 0.5, 4), MAT.steelDark, 0, 0.08, 1.42, H); barrel(k, 0, -0.1, 0.5, 0.55, 0.03);
    k.add(box(0.03, 0.2, 0.5), MAT.dark, 0, 0.2, 0.55); nav(k, 1.12, 0.04, -0.9); k.add(sph(0.04, 5, 4), MAT.white, 0, 0.66, -0.82);
  },
  weaver(k) {
    nozzle(k, 1.1, 0, -1.0, 0.12); nozzle(k, -1.1, 0, -1.0, 0.12);
    for (const z of [-0.5, 0.2, 0.9]) k.pair(torus(0.175, 0.02, 12), MAT.dark, 1.1, 0, z);
    barrel(k, 1.1, -0.14, 1.2, 0.5, 0.03); barrel(k, -1.1, -0.14, 1.2, 0.5, 0.03);
    k.pair(box(0.5, 0.016, 0.03), MAT.dark, 0.6, 0.045, 0.05); seam(k, 0.03, 0.5, 0.35, 0.045, -0.05); seam(k, 0.03, 0.5, -0.35, 0.045, -0.05);
    k.add(torus(0.3, 0.03, 14), MAT.brass, 0, 0.05, 0.05, H); k.add(box(0.5, 0.06, 0.12), MAT.dark, 0, 0.12, 0.32);
    vents(k, 0, 0.3, -0.35, 4, 0.3); mast(k, 0, 0.3, -0.2, 0.3); nav(k, 1.3, 0.02, -0.3);
    k.pair(box(0.24, 0.03, 0.12), MAT.rustRed, 0.75, 0.05, -0.28);
  },
  diver(k) {
    nozzle(k, 0, 0, -1.55, 0.2); rail(k, 0.7, -0.04, 0.1, 0.7); intake(k, 0.3, 0.02, -0.5, 0.14, 0.14, 0.4);
    k.pair(box(0.02, 0.016, 0.7), MAT.dark, 0.6, 0.11, 0.05, 0, -0.25); k.pair(box(0.02, 0.016, 0.6), MAT.dark, 1.0, 0.11, 0.2, 0, -0.25);
    k.pair(box(0.4, 0.02, 0.12), MAT.bone, 0.9, 0.11, -0.1, 0, -0.5);
    for (const z of [0.0, 0.35, 0.7]) k.add(torus(0.2 - z * 0.12, 0.018, 12), MAT.dark, 0, 0, z + 0.3);
    k.add(cyl(0.012, 0.012, 0.6, 4), MAT.steelDark, 0, 0, 1.9, H); k.add(box(0.03, 0.14, 0.5), MAT.dark, 0, 0.22, 0.6);
    k.pair(cyl(0.03, 0.03, 0.4, 6), MAT.dark, 1.36, 0.08, 0.6, H); nav(k, 1.42, 0.14, 0.2); mast(k, 0, 0.5, -1.25, 0.25);
  },
  splitter(k) {
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.52; k.add(box(0.16, 0.3, 0.06), MAT.dark, Math.cos(a) * 0.86, 0, Math.sin(a) * 0.86, 0, -a + H, 0); k.add(sph(0.045, 5, 4), MAT.amber, Math.cos(a) * 0.9, 0.2, Math.sin(a) * 0.9); }
    k.add(torus(0.5, 0.03, 20), MAT.brass, 0, 0.5, 0, H); k.add(torus(0.3, 0.025, 16), MAT.dark, 0, 0.72, 0, H);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + Math.PI / 2 + 1.05; k.add(cyl(0.05, 0.05, 0.5, 6), MAT.steelDark, Math.cos(a) * 0.55, 0.45, Math.sin(a) * 0.55, 0.5 * Math.sin(a), 0, -0.5 * Math.cos(a)); }
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + Math.PI / 2; k.add(box(0.06, 0.2, 0.3), MAT.rustRed, Math.cos(a) * 1.0, 0.12, Math.sin(a) * 1.0, 0, -a + H, 0); k.add(cone(0.07, 0.3, 6), MAT.jet, Math.cos(a) * 0.62, -0.02, Math.sin(a) * 0.62, 0, -a + H, H); }
    k.add(cyl(0.3, 0.2, 0.2, 10), MAT.dark, 0, -0.62, 0); k.add(cyl(0.16, 0.16, 0.04, 10), MAT.amber, 0, -0.73, 0); mast(k, 0.3, 0.7, -0.2, 0.3);
  },
  shutter(k) {
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; k.add(box(0.1, 0.12, 0.1), MAT.brass, Math.cos(a) * 0.62, 0.42, Math.sin(a) * 0.62); k.add(box(0.08, 0.1, 0.08), MAT.dark, Math.cos(a) * 0.64, -0.5, Math.sin(a) * 0.64); }
    k.add(cyl(0.22, 0.3, 0.2, 10), MAT.graphite, 0, 0.58, 0); mast(k, 0, 0.66, 0, 0.35);
    k.add(cyl(0.3, 0.2, 0.22, 10), MAT.dark, 0, -0.6, 0); k.add(cyl(0.15, 0.15, 0.04, 10), MAT.amber, 0, -0.72, 0);
    for (let i = 0; i < 4; i++) { const a = i * H + H / 2; k.add(cyl(0.035, 0.035, 0.9, 6), MAT.steelDark, Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5); }
  },
  interceptor(k) {
    nozzle(k, 0.18, 0, -1.25, 0.13); nozzle(k, -0.18, 0, -1.25, 0.13); rail(k, 0.62, -0.06, -0.85, 0.7);
    intake(k, 0.22, 0.0, -0.45, 0.12, 0.12, 0.4);
    k.pair(box(0.02, 0.016, 0.9), MAT.dark, 0.55, 0.055, -0.75, 0, 0.75); k.pair(box(0.3, 0.02, 0.1), MAT.bone, 0.7, 0.055, -1.08);
    k.add(cyl(0.01, 0.01, 0.7, 4), MAT.steelDark, 0, 0, 2.1, H); barrel(k, 0.1, -0.08, 0.9, 0.6, 0.025); barrel(k, -0.1, -0.08, 0.9, 0.6, 0.025);
    k.add(box(0.025, 0.08, 0.7), MAT.dark, 0, 0.2, 0.5);
    for (const z of [0.9, 1.2]) k.add(torus(0.13 - (z - 0.9) * 0.12, 0.014, 10), MAT.brass, 0, 0, z);
    nav(k, 0.97, 0.05, -1.12);
  },
  warden(k) {
    for (const x of [0.8, -0.8]) nozzle(k, x, -0.1, -1.95, 0.28); nozzle(k, 0, -0.1, -2.05, 0.22);
    for (const s of [-1, 1]) {
      for (const z of [-0.6, 0.0, 0.6, 1.1]) k.add(torus(0.48, 0.035, 14), MAT.dark, s * 2.1, -0.2, z);
      k.add(box(0.5, 0.3, 0.7), MAT.olive, s * 1.45, 0.1, -0.9); k.add(box(0.4, 0.04, 0.5), MAT.dark, s * 1.45, 0.27, -0.9);
      for (let i = 0; i < 3; i++) k.add(box(0.5, 0.05, 0.08), MAT.hazard, s * 1.95, -0.02, -1.25 + i * 0.16, 0, s * 0.4, 0);
      barrel(k, s * 1.95, -0.42, 2.0, 0.8, 0.05); barrel(k, s * 2.25, -0.42, 2.0, 0.8, 0.05);
      k.add(box(0.03, 0.03, 2.4), MAT.brass, s * 1.0, 0.72, 0.1); mast(k, s * 1.3, 0.7, -1.0, 0.7);
      for (const z of [-0.5, 0.3, 1.1]) k.add(box(0.36, 0.22, 0.3), MAT.steelDark, s * 2.62, -0.3, z - 0.2);
    }
    vents(k, 0, 1.02, -0.4, 6, 0.7); k.add(box(0.5, 0.1, 0.3), MAT.cyan, 0, 0.9, 0.35);
    k.add(dome(0.35, 12, 5), MAT.plate, 0, 1.0, -0.15); k.add(cyl(0.02, 0.02, 0.9, 4), MAT.steelDark, 0, 1.5, -0.15);
    k.add(torus(0.72, 0.05, 20), MAT.dark, 0, -0.72, 0.6, H); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; k.add(box(0.12, 0.1, 0.12), MAT.amber, Math.cos(a) * 0.82, -0.6, 0.6 + Math.sin(a) * 0.82); }
    k.pair(box(0.03, 0.016, 2.6), MAT.dark, 0.75, 0.71, 0.1); seam(k, 2.2, 0.03, 0, 0.71, -0.5); seam(k, 2.4, 0.03, 0, 0.71, 0.5);
    nav(k, 2.7, 0.0, 0.6); k.add(cyl(0.012, 0.012, 0.9, 4), MAT.steelDark, 0, -0.3, 2.9, H);
  },
  gunship(k) {
    nozzle(k, 0.3, -0.1, -1.35, 0.14); nozzle(k, -0.3, -0.1, -1.35, 0.14); jet(k, 0.3, -0.1, -1.4, 0.12, 0.7); jet(k, -0.3, -0.1, -1.4, 0.12, 0.7);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; k.add(cyl(0.025, 0.025, 0.36, 4), MAT.steelDark, s * 1.7 + Math.cos(a) * 0.78, 0.1, Math.sin(a) * 0.78); }
      k.add(torus(0.78, 0.05, 24), MAT.dark, s * 1.7, -0.06, 0, H); k.add(cyl(0.2, 0.26, 0.2, 10), MAT.graphite, s * 1.7, 0.1, 0);
      k.add(box(0.36, 0.24, 0.5), MAT.olive, s * 0.95, -0.2, 0.5); barrel(k, s * 0.95, -0.2, 0.7, 0.7, 0.04);
      k.add(box(0.03, 0.016, 1.8), MAT.dark, s * 0.45, 0.36, -0.1); mast(k, s * 0.5, 0.65, -0.9, 0.35);
    }
    rail(k, 0.6, -0.42, 0.2, 0.7); vents(k, 0, 0.66, -0.45, 5, 0.5); seam(k, 0.9, 0.03, 0, 0.66, 0.1);
    k.add(box(0.5, 0.2, 0.4), MAT.steelDark, 0, 0.72, -0.7); k.add(dome(0.16, 8, 4), MAT.cyan, 0, 0.82, -0.7);
    k.add(box(0.72, 0.03, 0.03), MAT.dark, 0, 0.5, 0.95); nav(k, 2.5, 0.28, 0); k.add(sph(0.05, 5, 4), MAT.white, 0, 0.9, -1.45);
  },
  minelayer(k) {
    nozzle(k, 0.35, 0, -0.8, 0.13); nozzle(k, -0.35, 0, -0.8, 0.13);
    for (const s of [-1, 1]) {
      for (const z of [-0.75, -0.25, 0.25, 0.75]) { k.add(sph(0.13, 8, 6), MAT.dark, s * 1.72, -0.05, z); for (const a of [0, 2.1, 4.2]) k.add(cone(0.03, 0.12, 4), MAT.rustRed, s * 1.72 + Math.cos(a) * 0.14 * s, -0.05 + Math.sin(a) * 0.14, z, 0, 0, s * -H + a); }
      k.add(box(0.06, 0.06, 1.9), MAT.steelDark, s * 1.72, 0.12, 0); k.add(box(0.3, 0.05, 0.12), MAT.hazard, s * 1.3, 0.34, 0.6); k.add(box(0.3, 0.05, 0.12), MAT.hazard, s * 1.3, 0.34, -0.6);
      k.add(box(0.03, 0.016, 1.1), MAT.dark, s * 0.55, 0.31, 0);
    }
    vents(k, 0, 0.51, -0.3, 4, 0.5); k.add(box(0.4, 0.12, 0.3), MAT.glass, 0, 0.5, 0.28); mast(k, 0.3, 0.5, -0.3, 0.4); mast(k, -0.3, 0.5, -0.3, 0.25);
    k.add(torus(0.45, 0.03, 16), MAT.brass, 0, -0.38, 0, H); k.add(cyl(0.14, 0.14, 0.05, 8), MAT.amber, 0, -0.8, 0); nav(k, 1.1, 0.32, 0.55);
  },
  mirror(k) {
    nozzle(k, 0, 0, -1.25, 0.18); intake(k, 0.4, 0.0, -0.2, 0.14, 0.12, 0.36);
    k.pair(box(0.02, 0.016, 1.0), MAT.dark, 0.4, 0.175, -0.4, 0, 0.3); seam(k, 0.9, 0.03, 0, 0.175, -0.5);
    k.pair(cyl(0.05, 0.05, 0.5, 6), MAT.steelDark, 0.95, 0, 0.75, H); k.pair(box(0.2, 0.36, 0.1), MAT.dark, 0.95, 0, 0.2);
    k.pair(box(0.3, 0.04, 0.16), MAT.cyan, 0.5, 0.2, 0.1); vents(k, 0, 0.36, -0.75, 3, 0.26); mast(k, 0, 0.36, -0.95, 0.3);
    k.pair(profile([[-1.15, 0.17], [-0.7, 0.17], [-1.1, 0.5]], 0.04), MAT.ochre, 0.4); nav(k, 1.0, 0.18, 0.15);
  },
  harrier(k) {
    nozzle(k, 0, 0, -1.4, 0.19); rail(k, 1.1, -0.03, -0.62, 0.6); intake(k, 0.3, -0.02, -0.4, 0.13, 0.13, 0.36);
    k.pair(box(0.02, 0.016, 0.34), MAT.dark, 0.6, 0.055, -0.62, 0, 0.3); k.pair(box(0.3, 0.02, 0.08), MAT.ochre, 0.85, 0.055, -0.74);
    k.pair(box(0.2, 0.016, 0.04), MAT.dark, 0.3, 0.055, 0.5); k.add(cyl(0.012, 0.012, 0.5, 4), MAT.steelDark, 0, 0, 1.6, H);
    barrel(k, 0, -0.12, 0.6, 0.6, 0.03); k.add(box(0.025, 0.1, 0.6), MAT.dark, 0, 0.24, 0.45);
    for (const z of [-0.2, 0.15]) k.add(torus(0.27 - (z + 0.2) * 0.1, 0.016, 12), MAT.rustRed, 0, 0, z);
    k.pair(cone(0.05, 0.2, 6), MAT.jet, 0.4, -0.08, -0.5, 0, 0, H * 1.0); nav(k, 1.17, 0.03, -0.78);
  },
  escort(k) {
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; k.add(box(0.12, 0.12, 0.2), MAT.dark, Math.cos(a) * 0.78, 0, Math.sin(a) * 0.78, 0, -a, 0); k.add(cone(0.05, 0.22, 6), MAT.jet, Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9, 0, -a, -H); k.add(sph(0.04, 5, 4), MAT.white, Math.cos(a + 1.05) * 0.42, 0.18, Math.sin(a + 1.05) * 0.42); }
    k.add(torus(0.3, 0.025, 14), MAT.brass, 0, 0.12, 0, H); mast(k, 0, 0.36, 0, 0.3); k.add(cyl(0.03, 0.03, 0.3, 6), MAT.dark, 0, -0.5, 0);
  },
};

// ---- v3.6 hulls. A ground-layer machine with no deck under it is fitted to one of these: a boat where there is
// fluid, an airship where there is nothing at all. Both return the height of the deck the machine stands on. ----
function seaHull(k, len, wid) {
  const L = len / 2, W = wid / 2;
  k.add(slab([[0, L + 0.9], [W * 0.72, L * 0.55], [W, -L * 0.8], [W * 0.8, -L]], 0.6, 0.08, true), MAT.plate, 0, 0, 0);
  k.add(slab([[0, L + 0.93], [W * 0.74, L * 0.56], [W + 0.03, -L * 0.8], [W * 0.83, -L - 0.03]], 0.16, 0.02, true), MAT.rustRed, 0, -0.06, 0);
  k.add(slab([[0, L + 0.68], [W * 0.62, L * 0.5], [W - 0.13, -L * 0.78], [W * 0.68, -L + 0.12]], 0.06, 0.02, true), MAT.timberDark, 0, 0.68, 0);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) k.add(cyl(0.02, 0.02, 0.3, 4), MAT.steelDark, s * (W - 0.1), 0.9, -L * 0.72 + i * (L * 1.15) / 5);
    k.add(box(0.03, 0.03, L * 1.2), MAT.steelDark, s * (W - 0.1), 1.05, -L * 0.14);
    k.add(torus(0.13, 0.04, 10), MAT.bone, s * (W + 0.02), 0.5, 0.1, 0, H); k.add(box(0.2, 0.14, 0.14), MAT.dark, s * (W - 0.3), 0.8, L * 0.45);
    k.add(box(0.06, 0.3, L * 0.6), MAT.tread, s * (W + 0.05), 0.3, -L * 0.3);                                 // rubbing strake
  }
  k.add(box(wid * 0.5, 0.3, 0.55), MAT.olive, 0, 0.88, -L + 0.5); vents(k, 0, 1.04, -L + 0.36, 4, wid * 0.36);
  k.pair(cyl(0.07, 0.09, 0.3, 8), MAT.dark, wid * 0.16, 1.15, -L + 0.3);
  k.add(cyl(0.03, 0.03, 0.4, 5), MAT.steelDark, 0, 0.95, L + 0.35); k.add(sph(0.06, 6, 4), MAT.white, 0, 1.18, L + 0.35);
  k.add(box(0.3, 0.1, 0.5), MAT.steelDark, 0, 0.76, L + 0.1); k.add(torus(0.1, 0.03, 8), MAT.steelDark, 0, 0.84, L - 0.05, H);  // capstan and anchor ring
  return 0.74;
}
function skyHull(k, len, wid, subs) {
  const L = len / 2, W = wid / 2;
  k.add(slab([[0, L + 0.8], [W * 0.75, L * 0.5], [W, -L * 0.7], [W * 0.7, -L]], 0.5, 0.1, true), MAT.graphite, 0, -0.5, 0);
  k.add(slab([[0, L + 0.5], [W * 0.6, L * 0.4], [W * 0.86, -L * 0.65], [W * 0.56, -L + 0.1]], 0.12, 0.03, true), MAT.plate, 0, 0, 0);
  k.add(slab([[0, L + 0.84], [W * 0.78, L * 0.52], [W + 0.04, -L * 0.7], [W * 0.73, -L - 0.03]], 0.1, 0.02, true), MAT.ochre, 0, -0.26, 0);   // belt
  k.add(profile([[-L * 0.85, -0.5], [L * 0.8, -0.5], [L * 0.45, -1.05], [-L * 0.55, -1.05]], wid * 0.34, 0.05), MAT.dark);                 // keel pod
  k.add(box(wid * 0.2, 0.06, 0.5), MAT.amber, 0, -1.08, L * 0.1); k.add(cyl(0.03, 0.03, 0.5, 5), MAT.steelDark, 0, -1.3, -L * 0.3); k.add(sph(0.05, 5, 4), MAT.glassRed, 0, -1.56, -L * 0.3);
  for (const s of [-1, 1]) {
    k.add(box(0.7, 0.14, 0.5), MAT.steelDark, s * (W + 0.3), -0.25, -L * 0.2); k.add(box(0.5, 0.06, 0.12), MAT.hazard, s * (W + 0.3), -0.16, -L * 0.2 + 0.2);
    k.add(cyl(0.62, 0.56, 0.3, 16), MAT.plate, s * (W + 0.95), -0.25, -L * 0.2); k.add(cyl(0.52, 0.52, 0.31, 16), MAT.dark, s * (W + 0.95), -0.245, -L * 0.2);
    k.add(torus(0.6, 0.05, 20), MAT.brass, s * (W + 0.95), -0.09, -L * 0.2, H);
    k.add(profile([[-L - 0.15, 0.1], [-L * 0.5, 0.1], [-L - 0.1, 0.95]], 0.06), MAT.ochre, s * W * 0.5);
    nozzle(k, s * W * 0.32, -0.25, -L - 0.02, 0.17); jet(k, s * W * 0.32, -0.25, -L - 0.1, 0.14, 0.9);
    for (let i = 0; i < 4; i++) k.add(cyl(0.018, 0.018, 0.24, 4), MAT.steelDark, s * (W * 0.82 - 0.05), 0.24, -L * 0.55 + i * L * 0.3);
    k.add(box(0.025, 0.025, L * 0.95), MAT.steelDark, s * (W * 0.82 - 0.05), 0.36, -L * 0.1);
    k.add(box(0.2, 0.2, 0.3), MAT.olive, s * W * 0.5, 0.22, L * 0.6);
    const fan = new Kit(); for (let b = 0; b < 4; b++) fan.add(box(1.0, 0.03, 0.14), MAT.steelDark, 0, 0, 0, 0, b * Math.PI / 4, 0.12); fan.add(cyl(0.1, 0.1, 0.1, 8), MAT.brass);
    subs.push([fan, s < 0 ? 'fanL' : 'fanR', s * (W + 0.95), -0.07, -L * 0.2]);
  }
  nav(k, W + 1.6, -0.2, -L * 0.2);
  k.add(sph(0.16, 8, 6), MAT.glass, 0, -0.2, L + 0.55); k.add(cyl(0.012, 0.012, 0.7, 4), MAT.steelDark, 0, -0.2, L + 1.1, H);
  seam(k, wid * 0.9, 0.03, 0, 0.125, L * 0.25); seam(k, wid * 1.2, 0.03, 0, 0.125, -L * 0.35);
  return 0.12;
}
const FIT = { turret: [4.0, 2.6], crawler: [3.8, 2.3], fueldepot: [4.6, 3.0], sam: [4.2, 2.8], radar: [4.0, 2.8], shieldgen: [3.8, 2.8], silo: [4.8, 3.6], bunker: [5.4, 4.2], train: [3.4, 1.9], gunboat: [4.4, 1.9], cache: [3.2, 2.6] };
// What each machine looks like once it is mounted on a hull (k = the hull's kit, y = deck height).
const TOP = {
  turret(k, y, sub2, big = 1) {
    k.add(cyl(0.95 * big, 1.05 * big, 0.22, 14), MAT.steelDark, 0, y + 0.11, 0); k.add(torus(1.0 * big, 0.04, 20), MAT.hazard, 0, y + 0.05, 0, H);
    const h = new Kit();
    h.add(dome(0.8, 14, 6), MAT.plate, 0, 0, 0, 0, 0, 0, 1, 0.75, 1).add(box(0.9, 0.36, 0.55), MAT.graphite, 0, 0.2, 0.55);
    twinBarrels(h, 0.22, 0.72, 1.2); h.add(sph(0.09, 6, 4), MAT.glassRed, 0, 0.62, -0.1).add(box(0.3, 0.24, 0.4), MAT.olive, -0.62, 0.16, -0.2).add(box(0.5, 0.04, 0.3), MAT.dark, 0, 0.42, 0.5);
    h.add(cyl(0.012, 0.012, 0.5, 4), MAT.steelDark, 0.4, 0.75, -0.3);
    sub2(h, 'head', 0, y + 0.22, 0);
    return { refs: { turretHead: 'head' } };
  },
  crawler(k, y, sub2) {
    k.add(box(1.5, 0.3, 2.0), MAT.olive, 0, y + 0.15, -0.1); k.add(box(1.3, 0.05, 0.5), MAT.dark, 0, y + 0.32, -0.8); vents(k, 0, y + 0.31, 0.3, 4, 0.9);
    const h = new Kit();
    h.add(slab([[0, 0.55], [0.5, 0.3], [0.5, -0.4], [0, -0.5]], 0.36, 0.05, true), MAT.plate).add(cyl(0.1, 0.12, 1.5, 8), MAT.dark, 0, 0.2, 1.2, H).add(cyl(0.16, 0.16, 0.25, 8), MAT.brass, 0, 0.2, 1.9, H).add(sph(0.08, 6, 4), MAT.glassRed, 0.25, 0.42, 0.1);
    sub2(h, 'head', 0, y + 0.32, 0.1);
    return { refs: { turretHead: 'head' } };
  },
  fueldepot(k, y) {
    for (const x of [-0.85, 0, 0.85]) {
      k.add(cyl(0.38, 0.38, 2.6, 14), MAT.fuelRed, x, y + 0.5, -0.1, H);
      k.add(sph(0.38, 14, 8), MAT.fuelRed, x, y + 0.5, 1.2, 0, 0, 0, 1, 1, 0.5).add(sph(0.38, 14, 8), MAT.fuelRed, x, y + 0.5, -1.4, 0, 0, 0, 1, 1, 0.5);
      for (const z of [-0.9, -0.1, 0.7]) k.add(torus(0.39, 0.035, 16), MAT.bone, x, y + 0.5, z);
      k.add(box(0.26, 0.2, 2.2), MAT.steelDark, x, y + 0.1, -0.1);
    }
    k.add(cyl(0.05, 0.05, 2.2, 6), MAT.steel, 0, y + 0.95, 0.3, 0, 0, H); k.add(box(2.4, 0.04, 0.16), MAT.hazard, 0, y + 0.03, 1.45).add(box(2.4, 0.04, 0.16), MAT.hazard, 0, y + 0.03, -1.65);
    k.add(box(0.4, 0.5, 0.4), MAT.steel, 1.2, y + 0.25, -1.3).add(sph(0.08, 6, 4), MAT.glassRed, 1.2, y + 0.56, -1.3);
    for (const x of [-0.42, 0.42]) k.add(cyl(0.06, 0.06, 0.3, 6), MAT.brass, x, y + 0.95, -0.6);
    return {};
  },
  sam(k, y, sub2) {
    k.add(cyl(0.9, 1.0, 0.3, 12), MAT.steelDark, 0, y + 0.15, 0); for (const [x, z] of [[1.0, 1.0], [-1.0, 1.0], [1.0, -1.0], [-1.0, -1.0]]) k.add(box(0.26, 0.1, 0.26), MAT.hazard, x, y + 0.05, z);
    const [dl, dr] = launchPod(k, y + 0.3);
    sub2(dl, 'hatchL', -0.8, y + 1.15, 0); sub2(dr, 'hatchR', 0.8, y + 1.15, 0);
    return { refs: { hatches: ['hatchL', 'hatchR'] } };
  },
  radar(k, y, sub2) {
    k.add(box(1.2, 0.7, 1.0), MAT.steel, 0.5, y + 0.35, -0.7).add(box(0.6, 0.1, 0.04), MAT.cyan, 0.5, y + 0.5, -0.19).add(box(1.3, 0.06, 1.1), MAT.steelDark, 0.5, y + 0.73, -0.7);
    k.add(cyl(0.2, 0.4, 1.3, 8), MAT.steelDark, -0.2, y + 0.65, 0.3); for (const a of [0.5, 2.6, 4.7]) k.add(cyl(0.02, 0.02, 1.2, 4), MAT.steelDark, -0.2 + Math.cos(a) * 0.4, y + 0.5, 0.3 + Math.sin(a) * 0.4, Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
    mast(k, 0.9, y + 0.76, -1.05, 0.6); vents(k, 0.5, y + 0.77, -0.9, 4, 0.7);
    const d = new Kit();
    d.add(new THREE.SphereGeometry(1.15, 18, 6, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), MAT.bone, 0, 1.05, 0.25, 0.75);
    d.add(new THREE.SphereGeometry(1.12, 18, 6, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), MAT.steelDark, 0, 1.02, 0.22, 0.75);
    d.add(cyl(0.025, 0.025, 1.0, 5), MAT.steelDark, 0, 0.5, 0.5, 0.75).add(sph(0.12, 8, 6), MAT.amber, 0, 0.85, 0.85).add(box(0.3, 0.3, 0.3), MAT.steelDark);
    sub2(d, 'dish', -0.2, y + 1.4, 0.3);
    return { anim: [{ name: 'dish', spinY: 2.8 }] };
  },
  shieldgen(k, y, sub2, root) {
    k.add(cyl(0.9, 1.1, 0.3, 6), MAT.steelDark, 0, y + 0.15, 0); k.add(cyl(0.28, 0.5, 2.0, 8), MAT.copper, 0, y + 1.3, 0);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; k.add(box(0.1, 1.7, 0.45), MAT.steelDark, Math.cos(a) * 0.5, y + 1.05, Math.sin(a) * 0.5, 0, -a, 0.22); }
    k.add(torus(0.65, 0.06, 20), MAT.cyan, 0, y + 1.8, 0, H).add(torus(0.46, 0.05, 20), MAT.cyan, 0, y + 2.12, 0, H);
    sub2(new Kit().add(octa(0.46), MAT.cyan), 'orb', 0, y + 2.6, 0);
    return { anim: [{ name: 'orb', spinY: 3.5 }], field: y };
  },
  silo(k, y) {
    k.add(cyl(1.5, 1.6, 0.2, 20), MAT.steelDark, 0, y + 0.1, 0); k.add(box(1.4, 0.1, 2.6), MAT.plate, -0.72, y + 0.24, 0).add(box(1.4, 0.1, 2.6), MAT.plate, 0.72, y + 0.24, 0);
    k.add(box(0.12, 0.12, 2.7), MAT.amber, 0, y + 0.26, 0); k.add(torus(1.6, 0.1, 28), MAT.hazard, 0, y + 0.14, 0, H);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; k.add(box(0.2, 0.18, 0.2), MAT.glassRed, Math.cos(a) * 1.75, y + 0.12, Math.sin(a) * 1.75); }
    for (const s of [-1, 1]) k.add(cyl(0.06, 0.06, 2.4, 6), MAT.steel, s * 1.42, y + 0.32, 0, H);
    return {};
  },
  bunker(k, y) {
    k.add(slab([[0, 1.5], [1.5, 1.5], [1.8, 0.7], [1.8, -1.2], [1.3, -1.6], [0, -1.6]], 0.9, 0.1, true), MAT.plate, 0, y, 0);
    k.add(slab([[0, 0.9], [1.0, 0.9], [1.2, 0.3], [1.2, -0.8], [0, -0.8]], 0.6, 0.08, true), MAT.graphite, 0, y + 0.95, 0);
    k.add(box(2.0, 0.14, 0.06), MAT.amber, 0, y + 0.6, 1.62).add(box(1.6, 0.2, 0.05), MAT.glass, 0, y + 1.3, 0.93);
    for (const s of [-1, 1]) { k.add(dome(0.42, 10, 5), MAT.plate, s * 1.2, y + 0.95, 1.0); barrel(k, s * 1.2, y + 1.1, 1.2, 0.8, 0.06); k.add(box(0.06, 0.14, 1.2), MAT.amber, s * 1.92, y + 0.6, -0.1); }
    mast(k, -0.7, y + 1.6, -0.4, 1.0); k.add(dome(0.3, 10, 5), MAT.bone, 0.5, y + 1.6, -0.3); vents(k, 0, y + 1.62, -0.6, 4, 0.8);
    return {};
  },
  train(k, y) {
    k.add(profile([[-0.75, y], [0.75, y], [0.58, y + 0.8], [-0.58, y + 0.8]], 3.0, 0.05), MAT.graphite, 0, 0, 0, 0, H, 0);
    k.add(box(0.95, 0.1, 2.9), MAT.copper, 0, y + 0.86, 0);
    for (const z of [-1.0, 0, 1.0]) k.add(box(0.05, 0.2, 0.4), MAT.amber, 0.7, y + 0.45, z).add(box(0.05, 0.2, 0.4), MAT.amber, -0.7, y + 0.45, z);
    k.add(cyl(0.2, 0.26, 0.5, 10), MAT.dark, 0, y + 1.15, 1.0).add(cyl(0.16, 0.16, 0.05, 10), MAT.amber, 0, y + 1.42, 1.0);
    k.add(cyl(0.42, 0.5, 0.3, 10), MAT.plate, 0, y + 1.05, -0.7); barrel(k, 0, y + 1.12, -0.7, 0.9, 0.06);
    return {};
  },
  gunboat(k, y) {
    k.add(box(0.95, 0.6, 1.2), MAT.bone, 0, y + 0.3, -0.75).add(box(0.8, 0.2, 0.06), MAT.glass, 0, y + 0.42, -0.13).add(box(0.78, 0.1, 1.0), MAT.steelDark, 0, y + 0.66, -0.75);
    mast(k, 0, y + 0.7, -0.95, 0.9); k.add(cyl(0.34, 0.4, 0.26, 10), MAT.graphite, 0, y + 0.13, 0.9); twinBarrels(k, y + 0.22, 1.0, 0.9, 0.12, 0.06);
    k.add(box(0.5, 0.28, 0.5), MAT.olive, 0, y + 0.14, -1.7); vents(k, 0, y + 0.72, -1.0, 4, 0.5);
    return {};
  },
  cache(k, y, sub2) {
    k.add(cyl(0.8, 0.95, 0.3, 6), MAT.stoneDark, 0, y + 0.15, 0); k.add(octa(0.8), MAT.gold, 0, y + 1.25, 0).add(octa(0.42), MAT.amber, 0, y + 1.25, 0);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.78; k.add(cone(0.11, 0.7, 4), MAT.gold, Math.cos(a) * 0.85, y + 0.5, Math.sin(a) * 0.85); }
    sub2(new Kit().add(torus(1.2, 0.06, 28), MAT.amber, 0, 0, 0, H), 'halo', 0, y + 1.0, 0);
    return { anim: [{ name: 'halo', spinY: 2.5 }] };
  },
};
function vessel(type, surf) {
  const [len, wid] = FIT[type] || FIT.turret;
  const k = new Kit(), subs = [];
  const y = surf === 'air' ? skyHull(k, len, wid, subs) : seaHull(k, len, wid);
  const out = (TOP[type] || TOP.turret)(k, y, (kit, name, x, yy, z) => subs.push([kit, name, x, yy, z])) || {};
  const root = k.build();
  for (const [kit, name, x, yy, z] of subs) root.add(sub(kit, name, x, yy, z));
  if (out.field !== undefined) {
    const field = new THREE.Mesh(dome(8.4, 28, 10), MAT.field); field.name = 'fieldDome';
    const rim = new THREE.Mesh(torus(8.4, 0.06, 64), MAT.fieldRim); rim.rotation.x = H; rim.position.y = 0.15;
    field.add(rim); field.position.y = out.field; root.add(field);
  }
  const anim = (out.anim || []).concat(surf === 'air' ? [{ name: 'fanL', spinY: 15 }, { name: 'fanR', spinY: -15 }] : []);
  if (type !== 'train') return { root, anim, refs: out.refs };
  const wrap = new THREE.Group(); root.rotation.y = H; wrap.add(root);        // a train car runs along x
  return { root: wrap, anim, refs: out.refs };
}

const AIR = {
  dart() { // small delta scout
    const k = new Kit();
    k.add(slab([[0, 1.35], [0.3, 0.35], [1.15, -0.7], [1.0, -0.95], [0.3, -0.62]], 0.12, 0.03, true), MAT.ochre, 0, -0.06, 0);
    k.add(cone(0.26, 1.9, 8), MAT.graphite, 0, 0.08, 0.3, H);
    k.add(profile([[-0.95, 0.08], [-0.25, 0.08], [-0.8, 0.62]], 0.06), MAT.rustRed);
    k.add(sph(0.11, 8, 6), MAT.glassRed, 0, 0.2, 0.7);
    k.pair(box(0.5, 0.04, 0.16), MAT.dark, 0.72, 0.03, -0.55, 0, 0.6);
    jet(k, 0, 0.08, -0.65, 0.15, 0.8);
    DETAIL.dart(k);
    return { root: k.build() };
  },
  weaver() { // twin-boom skimmer
    const k = new Kit();
    k.add(slab([[0, 0.3], [1.25, 0.05], [1.25, -0.35], [0, -0.2]], 0.08, 0.02, true), MAT.plate, 0, -0.04, 0);
    k.pair(cyl(0.17, 0.12, 2.1, 10), MAT.olive, 1.1, 0, 0.1, H);
    k.pair(cone(0.17, 0.5, 10), MAT.ochre, 1.1, 0, 1.4, H);
    k.pair(profile([[-0.95, 0.05], [-0.45, 0.05], [-0.85, 0.5]], 0.05), MAT.ochre, 1.1);
    k.add(sph(0.42, 12, 8), MAT.graphite, 0, 0.05, 0.05, 0, 0, 0, 1, 0.7, 1.3);
    k.add(sph(0.13, 8, 6), MAT.glassRed, 0, 0.2, 0.42);
    k.pair(sph(0.06, 6, 4), MAT.amber, 1.1, 0.02, 1.62);
    jet(k, 1.1, 0, -0.95, 0.1, 0.6); jet(k, -1.1, 0, -0.95, 0.1, 0.6);
    DETAIL.weaver(k);
    return { root: k.build() };
  },
  diver() { // long needle with a broad wing and warning lamps on the tips
    const k = new Kit();
    k.add(cone(0.3, 2.6, 8), MAT.copper, 0, 0, 0.35, H);
    k.add(cyl(0.3, 0.2, 0.7, 8), MAT.graphite, 0, 0, -1.2, H);
    k.add(slab([[0, 0.25], [1.35, 0.5], [1.4, 0.2], [0.35, -0.55], [0, -0.45]], 0.08, 0.02, true), MAT.plate, 0, 0.02, 0);
    k.pair(box(0.5, 0.03, 0.14), MAT.rustRed, 0.85, 0.11, 0.18, 0, -0.25);
    k.pair(sph(0.17, 8, 6), MAT.amber, 1.36, 0.08, 0.35);
    k.add(profile([[-1.4, 0.1], [-0.8, 0.1], [-1.3, 0.55]], 0.05), MAT.rustRed);
    k.add(sph(0.1, 8, 6), MAT.glassRed, 0, 0.18, 0.85);
    jet(k, 0, 0, -1.5, 0.16, 0.9);
    DETAIL.diver(k);
    return { root: k.build() };
  },
  splitter() { // armoured pod carrying three wedge drones
    const k = new Kit();
    k.add(cyl(0.78, 0.9, 0.5, 6), MAT.graphite, 0, 0, 0);
    k.add(dome(0.62, 12, 6), MAT.plate, 0, 0.25, 0);
    k.add(dome(0.62, 12, 6), MAT.dark, 0, -0.25, 0, Math.PI);
    k.add(sph(0.2, 8, 6), MAT.glassRed, 0, 0.72, 0);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
      k.add(slab([[0, 0.55], [0.36, -0.3], [0.15, -0.42]], 0.16, 0.03, true), MAT.ochre, Math.cos(a) * 1.0, -0.08, Math.sin(a) * 1.0, 0, -a + H, 0);
      k.add(sph(0.07, 6, 4), MAT.amber, Math.cos(a) * 1.35, 0.1, Math.sin(a) * 1.35);
    }
    DETAIL.splitter(k);
    const root = k.build();
    const ring = sub(new Kit().add(torus(0.98, 0.07, 28), MAT.brass, 0, 0, 0, H).add(box(0.2, 0.16, 0.2), MAT.brass, 0.98, 0, 0).add(box(0.2, 0.16, 0.2), MAT.brass, -0.98, 0, 0), 'ring', 0, 0.1, 0);
    root.add(ring);
    return { root, anim: [{ name: 'ring', spinY: 2.2 }] };
  },
  shutter() { // glowing core behind four armour petals that open to fire
    const k = new Kit();
    k.add(sph(0.5, 14, 10), MAT.amber, 0, 0, 0);
    k.add(cyl(0.62, 0.62, 0.16, 8), MAT.graphite, 0, -0.42, 0);
    k.add(cyl(0.5, 0.5, 0.12, 8), MAT.graphite, 0, 0.42, 0);
    k.add(torus(0.6, 0.05, 20), MAT.brass, 0, 0, 0, H);
    DETAIL.shutter(k);
    const root = k.build();
    const names = [];
    for (let i = 0; i < 4; i++) {
      const pk = new Kit();
      pk.add(profile([[-0.62, -0.38], [0.62, -0.38], [0.5, 0.38], [-0.5, 0.38]], 0.2, 0.04), MAT.bone);       // plate spans z, thin in x
      pk.add(box(0.06, 0.3, 0.7), MAT.rustRed, 0.12, 0, 0);
      pk.add(box(0.08, 0.1, 0.9), MAT.dark, 0.1, -0.3, 0);
      const p = pk.build(new THREE.Group(), 'petal' + i);
      const a = i * H;
      p.position.set(Math.cos(a) * 0.85, 0, Math.sin(a) * 0.85); p.rotation.y = -a; p.userData.baseAngle = a;
      root.add(p); names.push('petal' + i);
    }
    return { root, refs: { petals: names } };
  },
  interceptor() { // fast needle with swept wings and twin fins
    const k = new Kit();
    k.add(cone(0.24, 3.0, 8), MAT.graphite, 0, 0, 0.3, H);
    k.add(slab([[0, 0.1], [0.95, -0.85], [0.95, -1.15], [0.3, -0.9], [0, -1.0]], 0.07, 0.02, true), MAT.rustRed, 0, -0.02, 0);
    k.pair(profile([[-1.15, 0.03], [-0.55, 0.03], [-1.05, 0.52]], 0.05), MAT.brass, 0.5, 0, 0, 0, 0, -0.3);
    k.add(sph(0.2, 10, 6), MAT.dark, 0, 0.12, 0.5, 0, 0, 0, 0.7, 0.6, 2.2);
    k.add(sph(0.08, 6, 4), MAT.glassRed, 0, 0.12, 1.5);
    k.pair(sph(0.06, 6, 4), MAT.amber, 0.95, 0.03, -1.0);
    jet(k, 0.18, 0, -1.2, 0.12, 1.1); jet(k, -0.18, 0, -1.2, 0.12, 1.1);
    DETAIL.interceptor(k);
    return { root: k.build() };
  },
  warden() { // mid-region elite: a broad armoured sentinel with a ring array and two gun pods
    const k = new Kit();
    k.add(slab([[0, 2.3], [1.1, 1.5], [2.5, 0.6], [2.7, -0.7], [1.5, -1.7], [0.6, -2.0]], 0.7, 0.1, true), MAT.graphite, 0, -0.4, 0);
    k.add(slab([[0, 1.7], [0.8, 1.0], [1.5, 0.3], [1.5, -0.8], [0.6, -1.3]], 0.42, 0.08, true), MAT.plate, 0, 0.28, 0);
    k.add(slab([[0, 1.0], [0.5, 0.5], [0.5, -0.6]], 0.3, 0.05, true), MAT.ochre, 0, 0.7, 0);
    k.add(box(0.9, 0.16, 0.6), MAT.glassRed, 0, 0.82, 0.9);
    k.pair(cyl(0.46, 0.52, 2.3, 12), MAT.plate, 2.1, -0.2, 0.2, H);
    k.pair(cone(0.46, 0.8, 12), MAT.rustRed, 2.1, -0.2, 1.75, H);
    k.pair(cyl(0.09, 0.09, 1.3, 6), MAT.dark, 2.1, -0.2, 2.2, H);
    k.pair(box(0.9, 0.2, 1.1), MAT.graphite, 1.3, -0.1, 0.1);
    for (const z of [-0.9, 0, 0.9]) k.pair(box(0.5, 0.06, 0.2), MAT.amber, 1.2, 0.74, z);
    k.add(cyl(0.7, 0.85, 0.4, 14), MAT.brass, 0, -0.7, 0.6);
    k.add(sph(0.42, 12, 8), MAT.glassRed, 0, -0.95, 0.6);
    k.pair(profile([[-2.0, 0.1], [-1.1, 0.1], [-1.9, 1.2]], 0.09), MAT.ochre, 0.9);
    k.pair(sph(0.1, 6, 4), MAT.amber, 2.6, -0.1, -0.7);
    jet(k, 0.8, -0.1, -1.9, 0.26, 1.3); jet(k, -0.8, -0.1, -1.9, 0.26, 1.3); jet(k, 0, -0.1, -2.0, 0.2, 1.0);
    DETAIL.warden(k);
    const root = k.build();
    root.add(sub(new Kit().add(torus(1.55, 0.09, 36), MAT.brass, 0, 0, 0, H).add(box(3.1, 0.06, 0.12), MAT.dark).add(box(0.12, 0.06, 3.1), MAT.dark), 'ring', 0, 1.15, -0.2));
    return { root, anim: [{ name: 'ring', spinY: 1.8 }] };
  },
  gunship() { // heavy twin-rotor cruiser
    const k = new Kit();
    k.add(slab([[0, 1.25], [0.7, 0.9], [0.85, -0.9], [0.5, -1.3]], 0.7, 0.08, true), MAT.olive, 0, -0.35, 0);
    k.add(slab([[0, 0.9], [0.45, 0.6], [0.45, -0.5]], 0.3, 0.05, true), MAT.plate, 0, 0.35, 0);
    k.add(box(0.7, 0.14, 0.5), MAT.glassRed, 0, 0.42, 0.95);
    k.pair(box(1.0, 0.16, 0.6), MAT.graphite, 1.25, 0.1, 0);
    k.pair(torus(0.78, 0.09, 24), MAT.brass, 1.7, 0.28, 0, H);
    k.pair(cyl(0.14, 0.14, 0.3, 8), MAT.dark, 1.7, 0.2, 0);
    k.add(cyl(0.4, 0.5, 0.35, 10), MAT.graphite, 0, -0.5, 0.7);
    k.pair(cyl(0.07, 0.07, 0.9, 6), MAT.dark, 0.16, -0.55, 1.25, H);
    k.add(profile([[-1.5, 0.1], [-0.9, 0.1], [-1.4, 0.75]], 0.07), MAT.ochre);
    k.pair(sph(0.07, 6, 4), MAT.amber, 0.85, 0.1, -0.9);
    DETAIL.gunship(k);
    const root = k.build();
    for (const s of [-1, 1]) {
      const r = sub(new Kit().add(box(1.5, 0.04, 0.14), MAT.dark).add(box(0.14, 0.04, 1.5), MAT.dark), s < 0 ? 'rotorL' : 'rotorR', s * 1.7, 0.36, 0);
      root.add(r);
    }
    return { root, anim: [{ name: 'rotorL', spinY: 16 }, { name: 'rotorR', spinY: -16 }] };
  },
  minelayer() { // wide carrier with mine racks on both flanks
    const k = new Kit();
    k.add(slab([[0, 0.85], [0.9, 0.6], [1.05, -0.5], [0.6, -0.8]], 0.4, 0.06, true), MAT.graphite, 0, -0.1, 0);
    k.add(slab([[0, 0.5], [0.5, 0.3], [0.5, -0.4]], 0.2, 0.04, true), MAT.plate, 0, 0.3, 0);
    k.pair(cyl(0.38, 0.38, 2.0, 12), MAT.copper, 1.3, -0.05, 0, H);
    for (const z of [-0.6, 0, 0.6]) k.pair(torus(0.39, 0.04, 14), MAT.dark, 1.3, -0.05, z);
    k.pair(sph(0.3, 10, 8), MAT.ochre, 1.3, -0.05, 1.05);
    k.add(sph(0.42, 12, 8), MAT.ochre, 0, -0.38, 0);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; k.add(cone(0.06, 0.22, 5), MAT.dark, Math.cos(a) * 0.45, -0.38, Math.sin(a) * 0.45, 0, 0, -H + 0, 1); }
    k.add(sph(0.1, 8, 6), MAT.glassRed, 0, 0.42, 0.4);
    jet(k, 0.35, 0, -0.75, 0.12, 0.6); jet(k, -0.35, 0, -0.75, 0.12, 0.6);
    DETAIL.minelayer(k);
    return { root: k.build() };
  },
  mirror() { // wedge with a reflecting baffle across its front
    const k = new Kit();
    k.add(slab([[0, 0.35], [1.0, 0.15], [0.55, -1.1], [0, -1.25]], 0.34, 0.06, true), MAT.graphite, 0, -0.17, 0);
    k.add(slab([[0, 0.1], [0.5, 0.0], [0.25, -0.8]], 0.16, 0.03, true), MAT.plate, 0, 0.19, 0);
    k.pair(box(0.12, 0.3, 0.5), MAT.brass, 0.95, 0, 0.45);
    k.add(sph(0.1, 8, 6), MAT.glassRed, 0, 0.36, -0.2);
    jet(k, 0, 0, -1.2, 0.16, 0.8);
    DETAIL.mirror(k);
    const root = k.build();
    const baffle = new THREE.Mesh(profile([[-0.14, -0.3], [0.14, -0.22], [0.14, 0.22], [-0.14, 0.3]], 2.2, 0.03), MAT.chrome);
    baffle.position.set(0, 0, 0.78); baffle.name = 'baffle';
    root.add(baffle);
    return { root, refs: { baffle: 'baffle' } };
  },
  harrier() { // nimble skirmisher with canards and splayed fins
    const k = new Kit();
    k.add(cone(0.3, 2.2, 8), MAT.bone, 0, 0, 0.25, H);
    k.add(cyl(0.3, 0.24, 0.6, 8), MAT.graphite, 0, 0, -1.1, H);
    k.add(slab([[0, -0.1], [1.15, -0.45], [1.15, -0.8], [0, -0.75]], 0.07, 0.02, true), MAT.graphite, 0, -0.02, 0);
    k.add(slab([[0, 0.75], [0.55, 0.55], [0.55, 0.4], [0, 0.5]], 0.05, 0.015, true), MAT.ochre, 0, 0.0, 0);
    k.pair(profile([[-0.95, 0.03], [-0.4, 0.03], [-0.85, 0.5]], 0.05), MAT.ochre, 0.82, 0, 0, 0, 0, -0.5);
    k.add(sph(0.18, 10, 6), MAT.dark, 0, 0.14, 0.45, 0, 0, 0, 0.75, 0.6, 2);
    k.add(sph(0.08, 6, 4), MAT.glassRed, 0, 0.1, 1.25);
    jet(k, 0, 0, -1.35, 0.17, 0.85);
    DETAIL.harrier(k);
    return { root: k.build() };
  },
  escort() { // small beacon drone
    const k = new Kit();
    k.add(octa(0.42), MAT.copper).add(sph(0.2, 8, 6), MAT.amber, 0, 0, 0);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; k.add(box(0.5, 0.05, 0.1), MAT.graphite, Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5, 0, -a, 0); }
    DETAIL.escort(k);
    const root = k.build();
    root.add(sub(new Kit().add(torus(0.74, 0.08, 24), MAT.brass, 0, 0, 0, H).add(sph(0.1, 6, 4), MAT.glassRed, 0.74, 0, 0).add(sph(0.1, 6, 4), MAT.glassRed, -0.74, 0, 0), 'ring'));
    return { root, anim: [{ name: 'ring', spinY: 4.5 }] };
  },
};

const twinBarrels = (k, y, z0, len, gap = 0.24, r = 0.1) => { for (const s of [-1, 1]) { k.add(cyl(r, r * 1.15, len, 8), MAT.dark, s * gap, y, z0 + len / 2, H); k.add(cyl(r * 1.4, r * 1.4, 0.16, 8), MAT.brass, s * gap, y, z0 + len); } };

const GROUND = {
  turret() { // flak emplacement
    const k = new Kit();
    k.add(cyl(1.5, 1.75, 0.5, 8), MAT.concrete, 0, 0.25, 0);
    k.add(cyl(1.15, 1.25, 0.2, 16), MAT.steelDark, 0, 0.6, 0);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.39; k.add(box(0.5, 0.3, 0.3), MAT.canvas, Math.cos(a) * 1.5, 0.6, Math.sin(a) * 1.5, 0, -a, 0); }
    const root = k.build();
    const h = new Kit();
    h.add(dome(0.9, 14, 6), MAT.plate, 0, 0, 0, 0, 0, 0, 1, 0.75, 1);
    h.add(box(1.0, 0.4, 0.6), MAT.graphite, 0, 0.22, 0.6);
    twinBarrels(h, 0.24, 0.8, 1.3);
    h.add(sph(0.1, 6, 4), MAT.glassRed, 0, 0.7, -0.1);
    root.add(sub(h, 'head', 0, 0.7, 0));
    return { root, refs: { turretHead: 'head' } };
  },
  fueldepot() {
    const k = new Kit();
    k.add(box(3.4, 0.3, 2.6), MAT.concrete, 0, 0.15, 0);
    k.add(box(3.4, 0.04, 0.2), MAT.hazard, 0, 0.32, 1.15).add(box(3.4, 0.04, 0.2), MAT.hazard, 0, 0.32, -1.15);
    for (const x of [-1.0, 0, 1.0]) {
      k.add(cyl(0.42, 0.42, 1.7, 14), MAT.fuelRed, x, 0.82, 0, H);
      k.add(sph(0.42, 14, 8), MAT.fuelRed, x, 0.82, 0.85, 0, 0, 0, 1, 1, 0.45).add(sph(0.42, 14, 8), MAT.fuelRed, x, 0.82, -0.85, 0, 0, 0, 1, 1, 0.45);
      for (const z of [-0.5, 0.5]) k.add(torus(0.43, 0.04, 16), MAT.bone, x, 0.82, z);
      k.add(box(0.3, 0.4, 1.3), MAT.steelDark, x, 0.4, 0);
    }
    k.add(cyl(0.06, 0.06, 2.9, 6), MAT.steel, 0, 1.32, 0.4, 0, 0, H);
    k.add(box(0.5, 0.6, 0.5), MAT.steel, 1.45, 0.6, -0.95).add(sph(0.08, 6, 4), MAT.glassRed, 1.45, 0.95, -0.95);
    return { root: k.build() };
  },
  crawler() { // tracked armour
    const k = new Kit();
    for (const s of [-1, 1]) {
      k.add(profile([[-1.2, 0.08], [1.2, 0.08], [1.35, 0.3], [1.15, 0.52], [-1.15, 0.52], [-1.35, 0.3]], 0.42, 0.04), MAT.tread, s * 0.82);
      for (let i = 0; i < 5; i++) k.add(cyl(0.18, 0.18, 0.44, 8), MAT.steelDark, s * 0.82, 0.3, -0.95 + i * 0.47, 0, 0, H);
    }
    k.add(profile([[-1.1, 0.35], [0.75, 0.35], [1.15, 0.6], [0.7, 0.95], [-1.0, 0.95]], 1.3, 0.05), MAT.olive);
    k.add(box(0.5, 0.06, 0.7), MAT.steelDark, 0, 0.99, -0.55);
    k.add(box(0.7, 0.2, 0.3), MAT.canvas, 0.0, 1.0, -0.95);
    const root = k.build();
    const h = new Kit();
    h.add(slab([[0, 0.55], [0.5, 0.3], [0.5, -0.4], [0, -0.5]], 0.36, 0.05, true), MAT.plate);
    h.add(cyl(0.1, 0.12, 1.5, 8), MAT.dark, 0, 0.2, 1.2, H).add(cyl(0.16, 0.16, 0.25, 8), MAT.brass, 0, 0.2, 1.9, H);
    h.add(sph(0.08, 6, 4), MAT.glassRed, 0.25, 0.42, 0.1);
    root.add(sub(h, 'head', 0, 0.98, 0.15));
    return { root, refs: { turretHead: 'head' } };
  },
  sam() { // missile battery
    const k = new Kit();
    k.add(box(2.6, 0.3, 2.6), MAT.concrete, 0, 0.15, 0);
    k.add(cyl(0.9, 1.0, 0.35, 12), MAT.steelDark, 0, 0.47, 0);
    for (const [x, z] of [[1.1, 1.1], [-1.1, 1.1], [1.1, -1.1], [-1.1, -1.1]]) k.add(box(0.3, 0.12, 0.3), MAT.hazard, x, 0.36, z);
    const root = k.build();
    const h = new Kit();
    const [dl, dr] = launchPod(h, 0);
    const head = sub(h, 'head', 0, 0.62, 0);
    head.add(sub(dl, 'hatchL', -0.8, 0.85, 0), sub(dr, 'hatchR', 0.8, 0.85, 0));
    root.add(head);
    return { root, refs: { turretHead: 'head', hatches: ['hatchL', 'hatchR'] } };
  },
  radar() {
    const k = new Kit();
    k.add(cyl(1.3, 1.55, 0.6, 8), MAT.concrete, 0, 0.3, 0);
    k.add(box(1.1, 0.7, 0.9), MAT.steel, 0.7, 0.9, -0.5).add(box(0.5, 0.08, 0.3), MAT.cyan, 0.7, 1.0, -0.04);
    k.add(cyl(0.2, 0.42, 1.6, 8), MAT.steelDark, 0, 1.4, 0);
    const root = k.build();
    const d = new Kit();
    d.add(new THREE.SphereGeometry(1.25, 18, 6, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), MAT.bone, 0, 1.15, 0.25, 0.75);
    d.add(new THREE.SphereGeometry(1.22, 18, 6, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), MAT.steelDark, 0, 1.12, 0.22, 0.75);
    d.add(cyl(0.025, 0.025, 1.0, 5), MAT.steelDark, 0, 0.55, 0.55, 0.75).add(sph(0.12, 8, 6), MAT.amber, 0, 0.9, 0.9);
    d.add(box(0.3, 0.3, 0.3), MAT.steelDark, 0, 0, 0);
    root.add(sub(d, 'dish', 0, 2.2, 0));
    return { root, anim: [{ name: 'dish', spinY: 2.8 }] };
  },
  gunboat() { // bow points +z
    const k = new Kit();
    k.add(slab([[0, 2.5], [0.65, 1.3], [0.78, -1.6], [0.6, -1.95]], 0.55, 0.08, true), MAT.plate, 0, 0.05, 0);
    k.add(slab([[0, 2.3], [0.55, 1.2], [0.68, -1.5], [0.52, -1.8]], 0.08, 0.02, true), MAT.timberDark, 0, 0.66, 0);
    k.add(slab([[0, 2.52], [0.67, 1.3], [0.8, -1.6], [0.62, -1.97]], 0.12, 0.02, true), MAT.rustRed, 0, 0.0, 0);
    k.add(box(0.95, 0.6, 1.1), MAT.bone, 0, 1.05, -0.55).add(box(0.8, 0.2, 0.06), MAT.glass, 0, 1.15, 0.02);
    k.add(box(0.75, 0.12, 0.9), MAT.steelDark, 0, 1.4, -0.55);
    k.add(cyl(0.03, 0.03, 0.9, 5), MAT.steelDark, 0, 1.85, -0.75).add(sph(0.07, 6, 4), MAT.glassRed, 0, 2.3, -0.75);
    k.add(cyl(0.36, 0.42, 0.28, 10), MAT.graphite, 0, 0.85, 1.0);
    twinBarrels(k, 0.95, 1.1, 0.9, 0.12, 0.06);
    k.add(box(0.5, 0.3, 0.5), MAT.olive, 0, 0.85, -1.5);
    return { root: k.build() };
  },
  train() { // armoured wagon, long axis along x
    const k = new Kit();
    k.add(box(3.4, 0.22, 1.5), MAT.steelDark, 0, 0.45, 0);
    for (const x of [-1.1, 1.1]) for (const z of [-0.6, 0.6]) k.add(cyl(0.3, 0.3, 0.16, 12), MAT.dark, x, 0.3, z, H);
    k.add(profile([[-0.78, 0.55], [0.78, 0.55], [0.6, 1.35], [-0.6, 1.35]], 3.1, 0.05), MAT.graphite, 0, 0, 0, 0, 0, 0);
    k.add(box(3.0, 0.1, 1.0), MAT.copper, 0, 1.42, 0);
    for (const x of [-1.0, 0, 1.0]) k.add(box(0.4, 0.2, 0.05), MAT.amber, x, 1.0, 0.72).add(box(0.4, 0.2, 0.05), MAT.amber, x, 1.0, -0.72);
    k.add(cyl(0.22, 0.28, 0.6, 10), MAT.dark, 1.1, 1.75, 0).add(cyl(0.18, 0.18, 0.05, 10), MAT.amber, 1.1, 2.06, 0);
    k.add(cyl(0.45, 0.52, 0.34, 10), MAT.plate, -0.7, 1.62, 0);
    k.add(cyl(0.07, 0.07, 1.0, 6), MAT.dark, -0.7, 1.7, 0.6, H);
    k.add(box(0.2, 0.3, 1.3), MAT.rustRed, 1.72, 0.7, 0).add(box(0.2, 0.3, 1.3), MAT.rustRed, -1.72, 0.7, 0);
    return { root: k.build() };
  },
  shieldgen() { // pylon projecting a protective field over its neighbours
    const k = new Kit();
    k.add(cyl(1.25, 1.55, 0.55, 6), MAT.concrete, 0, 0.28, 0);
    k.add(cyl(0.3, 0.55, 2.2, 8), MAT.copper, 0, 1.6, 0);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; k.add(box(0.1, 1.9, 0.5), MAT.steelDark, Math.cos(a) * 0.55, 1.3, Math.sin(a) * 0.55, 0, -a, 0.22); }
    k.add(torus(0.7, 0.06, 20), MAT.cyan, 0, 2.2, 0, H).add(torus(0.5, 0.05, 20), MAT.cyan, 0, 2.55, 0, H);
    const root = k.build();
    root.add(sub(new Kit().add(octa(0.5), MAT.cyan), 'orb', 0, 3.05, 0));
    const field = new THREE.Mesh(dome(8.4, 28, 10), MAT.field); field.name = 'fieldDome';
    const rim = new THREE.Mesh(torus(8.4, 0.06, 64), MAT.fieldRim); rim.rotation.x = H; rim.position.y = 0.15;
    field.add(rim);
    root.add(field);
    return { root, anim: [{ name: 'orb', spinY: 3.5 }] };
  },
  silo() { // launch hatch set in a concrete ring
    const k = new Kit();
    k.add(cyl(2.2, 2.45, 0.5, 10), MAT.concrete, 0, 0.25, 0);
    k.add(cyl(1.5, 1.5, 0.14, 20), MAT.steelDark, 0, 0.55, 0);
    k.add(box(1.45, 0.1, 2.7), MAT.plate, -0.74, 0.62, 0).add(box(1.45, 0.1, 2.7), MAT.plate, 0.74, 0.62, 0);
    k.add(box(0.12, 0.12, 2.8), MAT.amber, 0, 0.64, 0);
    k.add(torus(1.62, 0.12, 28), MAT.hazard, 0, 0.56, 0, H);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; k.add(box(0.22, 0.2, 0.22), MAT.glassRed, Math.cos(a) * 2.0, 0.58, Math.sin(a) * 2.0); }
    k.add(box(0.8, 0.5, 0.6), MAT.steel, 1.9, 0.45, -1.7);
    return { root: k.build() };
  },
  bunker() { // heavy blockhouse
    const k = new Kit();
    k.add(slab([[0, 1.8], [1.9, 1.8], [2.3, 0.9], [2.3, -1.2], [1.7, -1.7], [0, -1.7]], 1.1, 0.12, true), MAT.concrete, 0, 0, 0);
    k.add(slab([[0, 1.1], [1.3, 1.1], [1.5, 0.4], [1.5, -0.9], [0, -0.9]], 0.7, 0.1, true), MAT.stoneDark, 0, 1.15, 0);
    k.add(box(2.4, 0.16, 0.08), MAT.amber, 0, 0.7, 1.93).add(box(0.08, 0.16, 1.4), MAT.amber, 2.42, 0.7, -0.1).add(box(0.08, 0.16, 1.4), MAT.amber, -2.42, 0.7, -0.1);
    for (const s of [-1, 1]) { k.add(dome(0.45, 10, 5), MAT.plate, s * 1.5, 1.2, 1.2); k.add(cyl(0.07, 0.07, 0.9, 6), MAT.dark, s * 1.5, 1.35, 1.75, H); }
    k.add(cyl(0.03, 0.03, 1.6, 5), MAT.steelDark, -0.9, 2.6, -0.4).add(sph(0.07, 6, 4), MAT.glassRed, -0.9, 3.4, -0.4);
    k.add(box(1.0, 0.75, 0.1), MAT.steelDark, 0, 0.42, -1.82);
    return { root: k.build() };
  },
  cache() { // hidden relic that rises once the sight finds it
    const k = new Kit();
    k.add(cyl(1.15, 1.4, 0.35, 6), MAT.stone, 0, 0.18, 0).add(cyl(0.8, 0.95, 0.3, 6), MAT.stoneDark, 0, 0.5, 0);
    k.add(octa(0.85), MAT.gold, 0, 1.6, 0).add(octa(0.45), MAT.amber, 0, 1.6, 0);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.78; k.add(cone(0.12, 0.8, 4), MAT.gold, Math.cos(a) * 0.95, 0.75, Math.sin(a) * 0.95); }
    const root = k.build();
    root.add(sub(new Kit().add(torus(1.3, 0.06, 28), MAT.amber, 0, 0, 0, H), 'halo', 0, 1.3, 0));
    return { root, anim: [{ name: 'halo', spinY: 2.5 }] };
  },
};

const PICK = { weapon: 0xffe04a, bomb: 0xff7b29, shield: 0x3be8ff, special: 0xc97bff, life: 0x66ff88, relic: 0xffd466, drone: 0xb6ff3a, missile: 0xf2f6ff };
const pickMats = {};
function pickup(kind) {
  const hex = PICK[kind] || PICK.weapon;
  const glowM = pickMats[kind] || (pickMats[kind] = { core: lamp(hex, 2.2), shell: new THREE.MeshStandardMaterial({ color: hex, roughness: 0.2, metalness: 0.7, emissive: hex, emissiveIntensity: 0.6 }) });
  const k = new Kit();
  k.add(octa(0.5), glowM.core).add(torus(1.0, 0.09, 28), MAT.bone, 0, 0, 0, H).add(torus(0.78, 0.05, 24), glowM.shell, 0, 0, 0, 0);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; k.add(octa(0.14), glowM.shell, Math.cos(a) * 1.0, 0, Math.sin(a) * 1.0); }
  if (kind === 'weapon') k.add(box(0.12, 0.12, 1.2), glowM.shell);
  else if (kind === 'bomb') k.add(sph(0.3, 10, 8), glowM.shell, 0, -0.05, 0);
  else if (kind === 'shield') k.add(dome(0.62, 12, 5), glowM.shell, 0, -0.1, 0);
  else if (kind === 'life') k.add(box(0.9, 0.12, 0.25), glowM.shell).add(box(0.25, 0.12, 0.9), glowM.shell);
  else if (kind === 'drone') k.add(slab([[0, 0.6], [0.55, -0.35], [0, -0.15]], 0.1, 0.02, true), glowM.shell, 0, -0.05, 0);
  else if (kind === 'missile') k.add(cone(0.16, 0.5, 8), glowM.shell, 0, 0, -0.45, -H).add(cyl(0.16, 0.16, 0.7, 8), glowM.shell, 0, 0, 0.15, H);
  return { root: k.build() };
}

// wing drone: a small escort that flies beside the craft
function drone(i) {
  const k = new Kit();
  const acc = i === 0 ? MAT.rustRed : MAT.roofBlue;
  k.add(slab([[0, 0.85], [0.2, 0.2], [0.8, -0.45], [0.7, -0.62], [0.2, -0.4]], 0.09, 0.02, true), MAT.bone, 0, -0.04, 0);
  k.add(cone(0.17, 1.2, 8), acc, 0, 0.05, -0.1, -H);
  k.add(sph(0.1, 8, 6), MAT.cyan, 0, 0.14, -0.25);
  k.pair(cyl(0.035, 0.035, 0.6, 6), MAT.dark, 0.3, 0, -0.5, H);
  k.add(cone(0.1, 0.55, 8), MAT.jet, 0, 0.04, 0.72, H);
  return { root: k.build() };
}
// salvage core: a data core on a cracked base with a tall locator beam
const beamMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.4, 1.3), transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide });
const coreLamp = lamp(0x5cff8a, 2.6);
function salvage() {
  const k = new Kit();
  k.add(cyl(0.9, 1.1, 0.22, 8), MAT.steelDark, 0, 0.11, 0);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4; k.add(box(0.14, 0.7, 0.14), MAT.steel, Math.cos(a) * 0.8, 0.4, Math.sin(a) * 0.8, 0, 0, Math.cos(a) * 0.25); }
  k.add(cyl(0.1, 0.34, 7.5, 10, true), beamMat, 0, 4.2, 0);
  const root = k.build();
  root.add(sub(new Kit().add(octa(0.5), coreLamp).add(torus(0.75, 0.05, 20), coreLamp, 0, 0, 0, H), 'core', 0, 0.95, 0));
  return { root, anim: [{ name: 'core', spinY: 3.2 }] };
}
export const buildDroneModel = (i) => instance('drone:' + i, () => drone(i));
export const buildSalvageModel = () => instance('salvage', salvage);

export const buildAirModelV2 = (type) => instance('air:' + type, AIR[type] || AIR.escort);
// surf: what the machine stands on ('land' | 'water' | 'air'). A patrol gunboat is already a boat.
export const buildGroundModelV2 = (type, surf = 'land') => (surf === 'land' || (surf === 'water' && type === 'gunboat')
  ? instance('ground:' + type, GROUND[type] || GROUND.cache)
  : instance('vessel:' + type + ':' + surf, () => vessel(type, surf)));
export const buildPickupModelV2 = (kind) => instance('pick:' + kind, () => pickup(kind));
export const AIR_TYPES_V2 = Object.keys(AIR), GROUND_TYPES_V2 = Object.keys(GROUND), PICK_KINDS = Object.keys(PICK);
