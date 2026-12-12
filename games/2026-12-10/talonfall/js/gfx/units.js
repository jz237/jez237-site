// Talonfall 2026 graphics: the eleven air machines, eleven ground targets and the pick-ups.
// Original designs. Air machines face +z (down the screen, toward the player). Sizes match the first build
// so hit areas still line up. Contract with render.js: userData.animParts, petals, baffle, turretHead.
import * as THREE from '../../vendor/three.module.min.js?v=9';
import { Kit, MAT, box, cyl, cone, sph, dome, torus, octa, slab, profile, instance, lamp } from './kit.js?v=9';

const H = Math.PI / 2;
const sub = (kit, name, x = 0, y = 0, z = 0) => { const g = kit.build(new THREE.Group(), name); g.position.set(x, y, z); return g; };
const jet = (k, x, y, z, r = 0.14, len = 0.7) => k.add(cone(r, len, 8), MAT.jet, x, y, z - len / 2, -H);

const AIR = {
  dart() { // small delta scout
    const k = new Kit();
    k.add(slab([[0, 1.35], [0.3, 0.35], [1.15, -0.7], [1.0, -0.95], [0.3, -0.62]], 0.12, 0.03, true), MAT.ochre, 0, -0.06, 0);
    k.add(cone(0.26, 1.9, 8), MAT.graphite, 0, 0.08, 0.3, H);
    k.add(profile([[-0.95, 0.08], [-0.25, 0.08], [-0.8, 0.62]], 0.06), MAT.rustRed);
    k.add(sph(0.11, 8, 6), MAT.glassRed, 0, 0.2, 0.7);
    k.pair(box(0.5, 0.04, 0.16), MAT.dark, 0.72, 0.03, -0.55, 0, 0.6);
    jet(k, 0, 0.08, -0.65, 0.15, 0.8);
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
    return { root: k.build() };
  },
  mirror() { // wedge with a reflecting baffle across its front
    const k = new Kit();
    k.add(slab([[0, 0.35], [1.0, 0.15], [0.55, -1.1], [0, -1.25]], 0.34, 0.06, true), MAT.graphite, 0, -0.17, 0);
    k.add(slab([[0, 0.1], [0.5, 0.0], [0.25, -0.8]], 0.16, 0.03, true), MAT.plate, 0, 0.19, 0);
    k.pair(box(0.12, 0.3, 0.5), MAT.brass, 0.95, 0, 0.45);
    k.add(sph(0.1, 8, 6), MAT.glassRed, 0, 0.36, -0.2);
    jet(k, 0, 0, -1.2, 0.16, 0.8);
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
    return { root: k.build() };
  },
  escort() { // small beacon drone
    const k = new Kit();
    k.add(octa(0.42), MAT.copper).add(sph(0.2, 8, 6), MAT.amber, 0, 0, 0);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; k.add(box(0.5, 0.05, 0.1), MAT.graphite, Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5, 0, -a, 0); }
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
    h.add(box(1.5, 0.3, 0.5), MAT.olive, 0, 0.15, -0.1);
    for (const x of [-0.54, -0.18, 0.18, 0.54]) {
      h.add(cyl(0.13, 0.13, 1.4, 8), MAT.bone, x, 0.62, 0.3, 1.05);
      h.add(cone(0.13, 0.32, 8), MAT.rustRed, x, 1.05, 1.05, 1.05);
      h.add(box(0.05, 0.3, 0.3), MAT.steelDark, x, 0.25, -0.35, 1.05);
    }
    h.add(box(1.4, 0.12, 0.9), MAT.steelDark, 0, 0.38, 0.05, -0.52);
    root.add(sub(h, 'head', 0, 0.62, 0));
    return { root, refs: { turretHead: 'head' } };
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
export const buildGroundModelV2 = (type) => instance('ground:' + type, GROUND[type] || GROUND.cache);
export const buildPickupModelV2 = (kind) => instance('pick:' + kind, () => pickup(kind));
export const AIR_TYPES_V2 = Object.keys(AIR), GROUND_TYPES_V2 = Object.keys(GROUND), PICK_KINDS = Object.keys(PICK);
