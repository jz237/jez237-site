// Talonfall 2026 graphics: the 45 landmark set pieces, rebuilt as large machine-world structures.
// Fifteen original archetypes, each used three times with a different size variant and a different regional
// alloy and light colour, so every landmark id is its own model. Nothing rises above 5.7 (flying height is 6.5).
import * as THREE from '../../vendor/three.module.min.js?v=16';
import { REGIONS } from '../config.js?v=16';
import { Kit, MAT, box, cyl, cone, sph, dome, torus, octa, slab, profile, instance, lamp } from './kit.js?v=16';

const H = Math.PI / 2;
const THEME = [null,
  ['steel', 'ivory', 'steelDark', 0x4dffb0], ['copper', 'rust', 'steelDark', 0xffb040], ['ivory', 'concrete', 'steel', 0x40e0ff],
  ['steelDark', 'plate', 'graphite', 0x40ff90], ['rust', 'steelDark', 'copper', 0xff7a20], ['steel', 'ice', 'steelDark', 0x80d8ff],
  ['ivory', 'roofBlue', 'steel', 0x30ffe0], ['obsidian', 'steelDark', 'copper', 0xff4a10], ['concrete', 'stoneDark', 'steel', 0xffe0a0],
  ['chrome', 'ivory', 'steel', 0xfff0a0], ['brass', 'olive', 'steelDark', 0xffc860], ['ivory', 'steel', 'brass', 0xff9a70],
  ['rust', 'graphite', 'yellow', 0xff3a30], ['ice', 'steel', 'steelDark', 0x30ffd0], ['gold', 'stone', 'brass', 0xffc040],
];
const lampCache = new Map();
const theme = (r) => {
  const [a, b, c, hex] = THEME[r];
  if (!lampCache.has(hex)) lampCache.set(hex, lamp(hex, 3));
  return { a: MAT[a], b: MAT[b], c: MAT[c], L: lampCache.get(hex) };
};
const grp = (kit, name, x = 0, y = 0, z = 0) => { const g = kit.build(new THREE.Group(), name); g.position.set(x, y, z); return g; };

// Each archetype: (kit, theme, variant 0..2, root) -> optional list of animated parts
const ARCH = [
  function bridge(k, t, v) { // span across the corridor on braced piers
    const span = 12 + v * 2, n = 3 + v;
    k.add(box(span, 0.5, 2.4), t.a, 0, 3.6, 0).add(box(span, 0.12, 2.0), t.c, 0, 3.88, 0);
    for (const z of [-1.2, 1.2]) k.add(box(span, 0.5, 0.12), t.b, 0, 4.1, z);
    for (let i = 0; i < n; i++) {
      const x = -span / 2 + (i + 0.5) * (span / n);
      k.add(profile([[-1.0, 0], [1.0, 0], [0.55, 3.4], [-0.55, 3.4]], 0.9, 0.06), t.c, x, 0, 0);
      k.add(box(1.2, 0.2, 2.6), t.b, x, 3.3, 0);
      k.add(box(0.2, 0.2, 0.2), t.L, x, 4.45, 1.2).add(box(0.2, 0.2, 0.2), t.L, x, 4.45, -1.2);
    }
    if (v > 0) for (const z of [-1.25, 1.25]) k.add(torus(span * 0.42, 0.09, 28, Math.PI), t.b, 0, 4.1, z, 0, 0, 0, 1, 0.28 + v * 0.06, 1);
  },
  function reactorDome(k, t, v, root) { // containment dome ringed with lights and cooling towers
    const r = 2.6 + v * 0.5;
    k.add(cyl(r + 0.9, r + 1.2, 0.5, 20), t.c, 0, 0.25, 0).add(dome(r, 28, 10), t.a, 0, 0.5, 0, 0, 0, 0, 1, 0.85, 1);
    for (let i = 1; i <= 3; i++) k.add(torus(r * Math.cos(i * 0.36) + 0.03, 0.06, 40), i === 2 ? t.L : t.c, 0, 0.5 + r * 0.85 * Math.sin(i * 0.36), 0, H);
    for (let i = 0; i < 3 + v; i++) {
      const a = (i / (3 + v)) * Math.PI * 2 + 0.5;
      k.add(cyl(0.5, 0.8, 2.6, 12), t.b, Math.cos(a) * (r + 1.4), 1.3, Math.sin(a) * (r + 1.4)).add(cyl(0.42, 0.42, 0.08, 12), t.L, Math.cos(a) * (r + 1.4), 2.62, Math.sin(a) * (r + 1.4));
    }
    root.add(grp(new Kit().add(torus(r + 0.5, 0.12, 40), t.b, 0, 0, 0, H).add(box(0.5, 0.3, 0.5), t.L, r + 0.5, 0, 0).add(box(0.5, 0.3, 0.5), t.L, -r - 0.5, 0, 0), 'ring', 0, 0.9, 0));
    return [{ name: 'ring', spinY: 0.5 }];
  },
  function gantry(k, t, v, root) { // travelling crane over a loading bay
    const w = 9 + v * 2;
    for (const x of [-w / 2, w / 2]) for (const z of [-1.4, 1.4]) k.add(box(0.4, 4.6, 0.4), t.a, x, 2.3, z);
    for (const x of [-w / 2, w / 2]) k.add(box(0.6, 0.5, 3.6), t.c, x, 0.25, 0).add(box(0.25, 0.25, 3.0), t.a, x, 3.0, 0);
    for (const z of [-1.4, 1.4]) k.add(box(w + 2.4, 0.5, 0.5), t.a, 0.6, 4.85, z);
    for (let i = 0; i < 6 + v * 2; i++) k.add(box(0.12, 0.12, 2.8), t.c, -w / 2 + i * (w / (5 + v * 2)), 4.85, 0);
    k.add(box(w - 1.5, 0.12, 2.4), t.c, 0, 0.06, 0);
    for (let i = 0; i < 3 + v; i++) k.add(box(1.6, 0.9, 1.0), i % 2 ? t.b : t.a, -w / 2 + 1.8 + i * 1.9, 0.57, (i % 2 ? 0.5 : -0.5));
    const tr = new Kit().add(box(1.6, 0.6, 3.2), t.b, 0, 0, 0).add(box(0.08, 2.0, 0.08), t.c, 0, -1.2, 0).add(box(1.0, 0.3, 0.7), t.a, 0, -2.3, 0).add(box(0.3, 0.2, 0.3), t.L, 0.6, 0.4, 1.4).add(box(0.3, 0.2, 0.3), t.L, -0.6, 0.4, -1.4);
    root.add(grp(tr, 'trolley', v - 1, 5.2, 0));
  },
  function towers(k, t, v) { // cluster of lit towers around a tall mast
    const n = 4 + v * 2;
    k.add(box(7 + v, 0.3, 6), t.c, 0, 0.15, 0);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, d = 2.1 + (i % 2) * 0.9, h = 2.2 + ((i * 7) % 5) * 0.55, w = 1.0 + (i % 3) * 0.25;
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      k.add(box(w, h, w), i % 2 ? t.a : t.b, x, 0.3 + h / 2, z).add(box(w + 0.1, 0.1, w + 0.1), t.c, x, 0.3 + h, z);
      for (let y = 0.9; y < h; y += 0.6) k.add(box(w * 0.7, 0.16, 0.03), t.L, x, y, z + w / 2 + 0.02).add(box(0.03, 0.16, w * 0.7), t.L, x + w / 2 + 0.02, y, z);
    }
    k.add(cyl(0.28, 0.5, 4.8, 8), t.a, 0, 2.7, 0).add(sph(0.22, 10, 8), t.L, 0, 5.3, 0).add(torus(0.8, 0.05, 20), t.L, 0, 4.2, 0, H);
  },
  function ringGate(k, t, v, root) { // a standing ring with a counter-rotating inner ring
    const r = 2.2 + v * 0.2;
    k.add(slab([[0, 1.2], [3.2 + v * 0.5, 1.2], [3.6 + v * 0.5, 0], [3.2 + v * 0.5, -1.2], [0, -1.2]], 0.5, 0.08, true), t.c);
    for (const s of [-1, 1]) k.add(profile([[-0.9, 0.5], [0.9, 0.5], [0.35, 2.2], [-0.35, 2.2]], 0.7, 0.05), t.b, s * (r + 0.2), 0, 0);
    k.add(torus(r, 0.28, 40), t.a, 0, r + 0.75, 0);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; k.add(box(0.36, 0.36, 0.7), t.c, Math.cos(a) * r, r + 0.75 + Math.sin(a) * r, 0, 0, 0, a); }
    root.add(grp(new Kit().add(torus(r - 0.5, 0.08, 36), t.L).add(octa(0.45), t.L), 'inner', 0, r + 0.75, 0));
    return [{ name: 'inner', spinZ: 1.2 + v * 0.4 }];
  },
  function dishArray(k, t, v, root) { // tracking dishes on a raised platform
    const n = 2 + v;
    k.add(box(n * 3.4 + 1, 0.45, 4.2), t.c, 0, 0.22, 0).add(box(n * 3.4 + 0.6, 0.06, 0.2), t.L, 0, 0.47, 1.9);
    const anim = [];
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 3.4;
      k.add(cyl(0.3, 0.6, 1.8, 10), t.b, x, 1.3, 0).add(box(1.0, 0.5, 0.8), t.c, x + 0.9, 0.7, -1.2);
      const d = new Kit();
      d.add(new THREE.SphereGeometry(1.5, 22, 7, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), t.a, 0, 1.45, 0.3, 0.7);
      d.add(new THREE.SphereGeometry(1.46, 22, 7, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), t.c, 0, 1.42, 0.27, 0.7);
      d.add(cyl(0.03, 0.03, 1.3, 5), t.c, 0, 0.75, 0.75, 0.7).add(sph(0.14, 8, 6), t.L, 0, 1.2, 1.25).add(box(0.4, 0.4, 0.4), t.c);
      root.add(grp(d, 'dish' + i, x, 2.3, 0));
      anim.push({ name: 'dish' + i, spinY: (i % 2 ? -1 : 1) * (0.5 + i * 0.2) });
    }
    return anim;
  },
  function tankFarm(k, t, v) { // pressure spheres and tanks tied together with pipework
    const nx = 2 + v, r = 1.15;
    k.add(box(nx * 3 + 1, 0.3, 6.4), t.c, 0, 0.15, 0);
    for (let i = 0; i < nx; i++) {
      const x = (i - (nx - 1) / 2) * 3.0;
      k.add(sph(r, 18, 12), t.a, x, 1.75, -1.5);
      for (let j = 0; j < 4; j++) { const a = j * H + 0.78; k.add(cyl(0.07, 0.07, 1.6, 6), t.c, x + Math.cos(a) * 0.9, 0.9, -1.5 + Math.sin(a) * 0.9); }
      k.add(torus(r + 0.02, 0.05, 28), t.L, x, 1.75, -1.5, H);
      k.add(cyl(1.0, 1.0, 2.2, 18), t.b, x, 1.4, 1.6).add(dome(1.0, 18, 5), t.b, x, 2.5, 1.6, 0, 0, 0, 1, 0.4, 1).add(torus(1.02, 0.05, 24), t.c, x, 1.9, 1.6, H);
      k.add(cyl(0.12, 0.12, 3.1, 8), t.c, x, 0.6, 0.05, H);
    }
    k.add(cyl(0.16, 0.16, nx * 3, 8), t.c, 0, 0.6, 0.05, 0, 0, H).add(box(0.9, 1.0, 0.9), t.c, nx * 1.5 + 0.2, 0.8, 0).add(box(0.5, 0.12, 0.05), t.L, nx * 1.5 + 0.2, 1.0, 0.47);
  },
  function ziggurat(k, t, v) { // stepped block with a lit apex
    const n = 3 + v;
    for (let i = 0; i < n; i++) {
      const s = 4.6 - i * (3.6 / n), y = i * (4.2 / n);
      k.add(slab([[-s, -s], [s, -s], [s, s], [-s, s]], 4.2 / n - 0.05, 0.1), i % 2 ? t.b : t.a, 0, y, 0);
      k.add(box(s * 2 + 0.05, 0.1, 0.05), t.L, 0, y + 4.2 / n - 0.25, s + 0.1).add(box(0.05, 0.1, s * 2 + 0.05), t.L, s + 0.1, y + 4.2 / n - 0.25, 0);
    }
    k.add(profile([[1.0, 0], [5.6, 0], [5.6, 0.25], [1.0, 4.2]], 1.6, 0.04), t.c, 0, 0, 0);
    k.add(octa(0.6), t.L, 0, 4.95, 0).add(cone(0.9, 0.5, 4), t.c, 0, 4.4, 0, 0, Math.PI / 4);
  },
  function landingPad(k, t, v, root) { // octagonal pad with approach lights and a beacon mast
    const r = 3.6 + v * 0.5;
    k.add(cyl(r, r + 0.4, 0.6, 8), t.c, 0, 0.3, 0, 0, Math.PI / 8).add(cyl(r - 0.4, r - 0.4, 0.08, 8), t.b, 0, 0.64, 0, 0, Math.PI / 8);
    k.add(torus(r - 1.2, 0.07, 40), t.L, 0, 0.7, 0, H).add(box(0.3, 0.05, 3.0), t.L, 0, 0.7, 0).add(box(2.0, 0.05, 0.3), t.L, 0, 0.7, 0);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; k.add(box(0.3, 0.3, 0.3), t.L, Math.cos(a) * (r - 0.1), 0.75, Math.sin(a) * (r - 0.1)); }
    k.add(box(2.4, 1.3, 1.8), t.a, r + 1.3, 0.65, 0).add(box(2.0, 0.4, 0.05), MAT.glass, r + 1.3, 0.9, 0.93).add(cyl(0.08, 0.14, 3.6, 6), t.a, r + 1.3, 3.1, -0.5);
    root.add(grp(new Kit().add(box(1.6, 0.08, 0.3), t.b).add(box(0.3, 0.3, 0.3), t.L, 0.7, 0, 0), 'scanner', r + 1.3, 5.0, -0.5));
    return [{ name: 'scanner', spinY: 2.2 }];
  },
  function turbineHall(k, t, v, root) { // long hall with roof fans
    const len = 9 + v * 2, n = 3 + v;
    k.add(profile([[-2.2, 0], [2.2, 0], [2.2, 2.2], [1.4, 3.0], [-1.4, 3.0], [-2.2, 2.2]], len, 0.08), t.a, 0, 0, 0);
    k.add(box(len + 0.3, 0.3, 4.7), t.c, 0, 0.15, 0);
    for (let i = 0; i < len / 1.2 - 1; i++) k.add(box(0.5, 0.5, 0.05), t.L, -len / 2 + 1 + i * 1.2, 1.3, 2.26).add(box(0.12, 2.2, 0.12), t.c, -len / 2 + 0.5 + i * 1.2, 1.1, 2.3);
    const anim = [];
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * (len / n);
      k.add(cyl(1.0, 1.1, 0.5, 18), t.c, x, 3.2, 0);
      root.add(grp(new Kit().add(box(1.8, 0.06, 0.28), t.b).add(box(0.28, 0.06, 1.8), t.b).add(cyl(0.2, 0.2, 0.14, 10), t.c), 'fan' + i, x, 3.5, 0));
      anim.push({ name: 'fan' + i, spinY: 7 + i });
    }
    k.add(cyl(0.4, 0.5, 2.0, 10), t.b, len / 2 - 0.8, 4.0, -1.2).add(cyl(0.34, 0.34, 0.08, 10), t.L, len / 2 - 0.8, 5.02, -1.2);
    return anim;
  },
  function drillRig(k, t, v, root) { // derrick over a glowing bore
    k.add(cyl(3.0 + v * 0.4, 3.3 + v * 0.4, 0.5, 12), t.c, 0, 0.25, 0).add(cyl(1.3, 1.3, 0.1, 18), t.L, 0, 0.52, 0);
    for (let i = 0; i < 4; i++) { const a = i * H + 0.78; k.add(cyl(0.12, 0.18, 5.2, 6), t.a, Math.cos(a) * 1.25, 2.9, Math.sin(a) * 1.25, Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3); }
    for (const y of [1.6, 2.9, 4.2]) k.add(torus(2.05 - y * 0.32, 0.07, 4), t.c, 0, y, 0, H, 0, 0.78);
    k.add(box(1.3, 0.5, 1.3), t.b, 0, 5.3, 0).add(box(0.3, 0.2, 0.3), t.L, 0, 5.65, 0);
    k.add(box(2.0, 1.2, 1.6), t.b, 2.6 + v * 0.3, 1.1, -1.4).add(cyl(0.2, 0.2, 2.2, 8), t.c, 1.6, 1.2, -0.8, 0, 0, 1.0);
    root.add(grp(new Kit().add(cone(0.55, 1.6, 8), t.c, 0, -0.6, 0, Math.PI).add(cyl(0.16, 0.16, 3.4, 8), t.a, 0, 1.5, 0).add(torus(0.4, 0.07, 12), t.L, 0, 0.3, 0, H), 'bit', 0, 1.8, 0));
    return [{ name: 'bit', spinY: 6 }];
  },
  function court(k, t, v, root) { // pylons around a plinth carrying a turning gem
    const n = 4 + v * 2, r = 3.2 + v * 0.3;
    k.add(cyl(r + 1.2, r + 1.5, 0.4, n * 2), t.c, 0, 0.2, 0).add(cyl(1.5, 1.9, 1.2, 8), t.b, 0, 1.0, 0).add(torus(r, 0.06, 48), t.L, 0, 0.44, 0, H);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r;
      k.add(cyl(0.22, 0.42, 4.0, 4), t.a, x, 2.4, z, 0, -a + 0.78).add(cone(0.3, 0.5, 4), t.L, x, 4.65, z, 0, -a + 0.78).add(box(0.9, 0.3, 0.9), t.c, x, 0.55, z, 0, -a);
    }
    root.add(grp(new Kit().add(octa(0.9), t.L).add(torus(1.3, 0.06, 28), t.a, 0, 0, 0, H).add(torus(1.3, 0.06, 28), t.a, 0, 0, 0, 0, 0, 0.6), 'gem', 0, 2.9, 0));
    return [{ name: 'gem', spinY: 1.3 }];
  },
  function shipDock(k, t, v) { // dry dock with a hull under construction
    const len = 9 + v * 1.5;
    for (const z of [-2.6, 2.6]) k.add(box(len + 1, 1.3, 0.9), t.c, 0, 0.65, z).add(box(len + 1, 0.08, 0.25), t.L, 0, 1.34, z);
    k.add(box(len + 1, 0.2, 4.4), t.c, 0, 0.1, 0);
    k.add(slab([[len / 2, 0], [len / 2 - 2.0, 1.5], [-len / 2 + 0.8, 1.5], [-len / 2, 0.9], [-len / 2, -0.9], [-len / 2 + 0.8, -1.5], [len / 2 - 2.0, -1.5]], 1.5, 0.12), t.a, 0, 0.5, 0);
    k.add(slab([[len / 2 - 2.6, 1.0], [-len / 2 + 1.4, 1.0], [-len / 2 + 1.4, -1.0], [len / 2 - 2.6, -1.0]], 0.7, 0.08), t.b, 0, 2.1, 0);
    k.add(box(1.6, 1.0, 1.3), t.b, -len / 2 + 2.6, 3.3, 0).add(box(1.3, 0.3, 0.05), MAT.glass, -len / 2 + 2.6, 3.5, 0.68).add(cyl(0.35, 0.45, 1.2, 10), t.c, -len / 2 + 4.6, 3.4, 0).add(cyl(0.3, 0.3, 0.06, 10), t.L, -len / 2 + 4.6, 4.02, 0);
    for (let i = 0; i < 4 + v; i++) { const x = -len / 2 + 1 + i * ((len - 2) / (3 + v)); for (const z of [-2.6, 2.6]) k.add(box(0.2, 2.6, 0.2), t.b, x, 2.6, z).add(box(0.2, 0.2, 1.3), t.b, x, 3.8, z * 0.78); }
  },
  function furnace(k, t, v) { // twin furnaces with glowing mouths, linked by a conveyor
    const n = 2 + (v > 1 ? 1 : 0);
    k.add(box(n * 4.4 + 1, 0.35, 5.2), t.c, 0, 0.17, 0);
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 4.4;
      k.add(cyl(1.2, 1.7, 4.2, 14), t.a, x, 2.4, -0.6).add(cyl(1.25, 1.25, 0.3, 14), t.c, x, 3.2, -0.6).add(cyl(0.9, 1.2, 0.6, 14), t.b, x, 4.8, -0.6).add(cyl(0.8, 0.8, 0.06, 14), t.L, x, 5.12, -0.6);
      k.add(box(1.2, 0.9, 0.3), t.L, x, 1.0, 1.02).add(box(1.5, 1.2, 0.3), t.c, x, 1.0, 0.95);
      k.add(profile([[1.0, 0.4], [2.4, 0.4], [2.4, 0.7], [1.0, 1.5]], 1.0, 0.04), t.b, x, 0, 0);
    }
    k.add(box(n * 4.4, 0.25, 0.9), t.b, 0, 0.6, 2.0);
    for (let i = 0; i < n * 3; i++) k.add(box(0.6, 0.3, 0.6), i % 2 ? t.L : t.c, -n * 2.0 + i * 1.4, 0.88, 2.0);
    k.add(cyl(0.2, 0.2, n * 4.4, 8), t.c, 0, 3.6, -0.6, 0, 0, H);
  },
  function glasshouse(k, t, v) { // glazed domes over planting beds
    const n = 2 + v;
    k.add(box(n * 4.2 + 1, 0.4, 5.4), t.c, 0, 0.2, 0);
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 4.2;
      k.add(cyl(1.9, 2.0, 0.5, 18), t.a, x, 0.65, 0).add(cyl(1.75, 1.75, 0.1, 18), MAT.green, x, 0.92, 0);
      for (let j = 0; j < 5; j++) { const a = j * 1.26 + i; k.add(sph(0.42, 8, 6), MAT.green, x + Math.cos(a) * 0.9, 1.25, Math.sin(a) * 0.9, 0, 0, 0, 1, 1.2, 1); }
      k.add(dome(1.85, 20, 8), MAT.glass, x, 0.9, 0, 0, 0, 0, 1, 0.9, 1);
      for (let j = 0; j < 6; j++) k.add(torus(1.86, 0.04, 16, Math.PI), t.a, x, 0.9, 0, 0, j * (Math.PI / 6), 0, 1, 0.9, 1);
      k.add(torus(1.95, 0.05, 28), t.L, x, 0.95, 0, H);
    }
    k.add(box(n * 4.2 - 1, 0.5, 0.5), t.b, 0, 0.65, 2.3).add(box(1.4, 1.6, 1.2), t.b, n * 2.1 + 0.2, 1.2, -1.6).add(box(1.0, 0.3, 0.05), t.L, n * 2.1 + 0.2, 1.5, -0.98);
  },
];

const INDEX = new Map();
REGIONS.forEach((reg) => reg.landmarks.forEach((id, slot) => INDEX.set(id, { r: reg.id, slot })));

export function buildLandmarkV2(id) {
  const info = INDEX.get(id) || { r: 1, slot: 0 };
  return instance('lm:' + id, () => {
    const k = new Kit(), root = new THREE.Group();
    const arch = ARCH[(info.r - 1 + info.slot * 5) % ARCH.length];
    const anim = arch(k, theme(info.r), info.slot, root) || [];
    k.build(root);
    return { root, anim };
  });
}
export const LANDMARK_ARCHETYPES = ARCH.length;
