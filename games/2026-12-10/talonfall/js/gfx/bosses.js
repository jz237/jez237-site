// Talonfall 2026 graphics: the five act bosses. Original designs built from primitives:
// big readable hulls with decks, stacks, lights and moving parts, plus proper destructible part models.
// Contract kept from the first build: root.userData.partMeshes (Map id -> Group), root.userData.animParts,
// and a mesh named 'coreShield' inside the core part.
import * as THREE from '../../vendor/three.module.min.js?v=13';

const S = (o) => new THREE.MeshStandardMaterial(o);
const glow = (hex, k = 3) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), fog: false });
const MAT = {
  hull: S({ color: 0x3a4148, roughness: 0.5, metalness: 0.7 }), hull2: S({ color: 0x555d63, roughness: 0.55, metalness: 0.55 }),
  dark: S({ color: 0x1d2024, roughness: 0.6, metalness: 0.7 }), deck: S({ color: 0x6a5a48, roughness: 0.8, metalness: 0.1 }),
  red: S({ color: 0xb8321f, roughness: 0.45, metalness: 0.3 }), brass: S({ color: 0xc99c46, roughness: 0.3, metalness: 0.85 }),
  copper: S({ color: 0xa85b36, roughness: 0.38, metalness: 0.8 }), ivory: S({ color: 0xe9e4d6, roughness: 0.35, metalness: 0.3 }),
  stone: S({ color: 0x8f8266, roughness: 0.85, metalness: 0.05 }), gold: S({ color: 0xedb847, roughness: 0.22, metalness: 0.95, emissive: 0x5c3605, emissiveIntensity: 0.8 }),
  concrete: S({ color: 0x8e8a80, roughness: 0.9, metalness: 0.02 }), yellow: S({ color: 0xd9a520, roughness: 0.5, metalness: 0.3 }),
  lampWarm: glow(0xffb040, 3.2), lampRed: glow(0xff3020, 3.2), lampCyan: glow(0x30d8ff, 3), lampWhite: glow(0xfff4d8, 2.6),
  core: glow(0xffb030, 1.9), coreHot: glow(0xfff2c0, 2.6),
  shield: new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 1.0, 1.4), transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }),
  beam: new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 2.2, 3.0), transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }),
};

function poly(points, depth, bevel = 0.12) {
  const sh = new THREE.Shape();
  points.forEach(([x, z], i) => (i ? sh.lineTo(x, -z) : sh.moveTo(x, -z)));
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, steps: 1 });
  g.rotateX(-Math.PI / 2);          // points are (x, z) on the ground, extrusion goes up
  return g;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (rt, rb, h, seg = 14) => new THREE.CylinderGeometry(rt, rb, h, seg);
function put(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
  parent.add(m); return m;
}
const mirror = (fn) => { fn(-1); fn(1); };

function turret(pg, twin = true, long = 2.3) {
  put(pg, cyl(1.5, 1.75, 0.5, 16), MAT.dark, 0, -0.2, 0);
  put(pg, cyl(1.25, 1.4, 0.55, 16), MAT.hull2, 0, 0.3, 0);
  const head = new THREE.Group(); head.position.y = 0.75; pg.add(head);
  put(head, poly([[-0.9, -0.9], [0.9, -0.9], [1.05, 0.2], [0.55, 1.0], [-0.55, 1.0], [-1.05, 0.2]], 0.7, 0.08), MAT.hull, 0, -0.1, 0);
  for (const sx of twin ? [-0.36, 0.36] : [0]) {
    put(head, cyl(0.16, 0.2, long, 10), MAT.dark, sx, 0.3, long / 2 + 0.6, Math.PI / 2);
    put(head, cyl(0.2, 0.2, 0.3, 10), MAT.brass, sx, 0.3, long + 0.5, Math.PI / 2);
    put(head, cyl(0.1, 0.1, 0.06, 8), MAT.lampWarm, sx, 0.3, long + 0.67, Math.PI / 2);
  }
  put(head, box(0.5, 0.25, 0.5), MAT.lampRed, 0, 0.72, -0.4);
  pg.userData.head = head;
}
function launcher(pg) {
  put(pg, box(2.6, 0.5, 2.6), MAT.dark, 0, -0.1, 0);
  const rack = new THREE.Group(); rack.position.set(0, 0.6, 0); rack.rotation.x = -0.5; pg.add(rack);
  put(rack, box(2.2, 0.9, 2.0), MAT.hull2, 0, 0.2, 0);
  for (let i = 0; i < 6; i++) put(rack, cyl(0.24, 0.24, 0.1, 10), MAT.lampRed, -0.7 + (i % 3) * 0.7, 0.0 + Math.floor(i / 3) * 0.45, 1.02, Math.PI / 2);
}
function hangar(pg) {
  put(pg, box(3.0, 0.9, 2.6), MAT.hull2, 0, 0.2, 0);
  put(pg, box(2.4, 0.5, 0.1), MAT.lampCyan, 0, 0.15, 1.32);
  put(pg, box(3.2, 0.14, 2.8), MAT.yellow, 0, 0.7, 0);
  for (const sx of [-1.2, 1.2]) put(pg, box(0.12, 0.3, 2.4), MAT.lampWarm, sx, 0.85, 0);
}
function emitter(pg, ox, oz, root) {
  put(pg, cyl(1.3, 1.6, 0.6, 6), MAT.dark, 0, -0.1, 0);
  put(pg, cyl(0.5, 1.1, 1.6, 6), MAT.copper, 0, 0.9, 0);
  const gem = put(pg, new THREE.OctahedronGeometry(0.75, 0), MAT.lampCyan, 0, 2.3, 0);
  root.userData.animParts.push({ mesh: gem, spinY: 2.6 });
  put(pg, new THREE.TorusGeometry(1.0, 0.07, 6, 24), MAT.lampCyan, 0, 2.3, 0, Math.PI / 2);
  // energy feed toward the core
  const len = Math.hypot(ox, oz);
  const beam = put(pg, cyl(0.09, 0.09, len, 6), MAT.beam, -ox / 2, 2.3, -oz / 2, Math.PI / 2, 0, 0);
  beam.rotation.order = 'YXZ'; beam.rotation.set(Math.PI / 2, Math.atan2(-ox, -oz), 0);
}
function core(pg, root, r) {
  put(pg, cyl(r * 0.95, r * 1.1, 0.7, 20), MAT.dark, 0, -0.3, 0);
  put(pg, cyl(r * 0.75, r * 0.9, 0.5, 20), MAT.brass, 0, 0.25, 0);
  put(pg, new THREE.SphereGeometry(r * 0.62, 24, 16), MAT.core, 0, 1.3, 0);
  put(pg, new THREE.SphereGeometry(r * 0.4, 16, 12), MAT.coreHot, 0, 1.3, 0);
  for (let i = 0; i < 3; i++) {
    const ring = put(pg, new THREE.TorusGeometry(r * (0.82 + i * 0.09), 0.1, 8, 40), MAT.gold, 0, 1.3, 0, Math.PI / 2 + (i - 1) * 0.7, 0, i * 1.1);
    root.userData.animParts.push({ mesh: ring, spinY: 1.4 + i * 0.8, spinX: i === 1 ? 0.9 : 0 });
  }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; put(pg, box(0.22, 1.5, 0.22), MAT.dark, Math.cos(a) * r * 0.88, 0.9, Math.sin(a) * r * 0.88); }
  const sh = put(pg, new THREE.SphereGeometry(r * 1.12, 20, 14), MAT.shield, 0, 1.3, 0);
  sh.name = 'coreShield';
}

const HULL = {
  1(root) { // Iron Leviathan: a broad armoured hull that crawls out of the sea on track pods
    put(root, poly([[-9.2, 0], [-7.2, -4.6], [7.2, -4.6], [9.2, 0], [7.2, 4.6], [-7.2, 4.6]], 1.6, 0.25), MAT.hull, 0, 0.3, 0);
    put(root, poly([[-9.0, 0], [-7.1, -4.4], [7.1, -4.4], [9.0, 0], [7.1, 4.4], [-7.1, 4.4]], 0.35, 0.05), MAT.red, 0, 0.1, 0);
    put(root, poly([[-7.8, 0], [-6.2, -3.6], [6.2, -3.6], [7.8, 0], [6.2, 3.6], [-6.2, 3.6]], 0.5, 0.1), MAT.deck, 0, 2.05, 0);
    mirror((s) => {
      put(root, box(13.5, 1.5, 1.5), MAT.dark, 0, 0.75, s * 5.1);
      for (let i = 0; i < 9; i++) put(root, cyl(0.62, 0.62, 1.6, 10), MAT.hull2, -6 + i * 1.5, 0.62, s * 5.1, Math.PI / 2);
      put(root, box(11, 0.12, 0.25), MAT.yellow, 0, 2.62, s * 3.3);
      for (let i = 0; i < 6; i++) put(root, box(0.3, 0.3, 0.3), MAT.lampWarm, -5 + i * 2, 2.72, s * 3.6);
    });
    put(root, poly([[-2.6, -4.0], [2.6, -4.0], [3.2, -1.6], [-3.2, -1.6]], 1.7, 0.12), MAT.hull2, 0, 2.5, 0);   // bridge block
    put(root, box(4.4, 0.35, 0.15), MAT.lampCyan, 0, 3.75, -1.52);
    mirror((s) => { const st = put(root, cyl(0.55, 0.7, 2.6, 12), MAT.dark, s * 1.6, 4.4, -3.1); put(root, cyl(0.42, 0.42, 0.1, 12), MAT.lampWarm, s * 1.6, 5.72, -3.1); return st; });
    const dish = put(root, new THREE.SphereGeometry(1.0, 14, 6, 0, Math.PI * 2, 0, Math.PI * 0.4), MAT.ivory, 0, 5.0, -2.2, Math.PI * 0.75);
    root.userData.animParts.push({ mesh: dish, spinY: 1.5 });
  },
  2(root) { // Colossus Express: an armoured train on a stone viaduct
    put(root, box(24, 0.7, 5.6), MAT.concrete, 0, 0.6, 0);
    for (let i = 0; i < 7; i++) put(root, box(1.0, 2.4, 5.0), MAT.stone, -10.5 + i * 3.5, -0.9, 0);
    mirror((s) => put(root, box(24, 0.16, 0.2), MAT.dark, 0, 1.05, s * 1.5));
    const cars = [[-7.6, MAT.hull, 4.6], [-2.9, MAT.copper, 3.9], [0, MAT.hull2, 1.6], [2.9, MAT.copper, 3.9], [7.6, MAT.hull, 4.6]];
    for (const [cx, m, w] of cars) {
      put(root, poly([[-w / 2, -2.2], [w / 2, -2.2], [w / 2 + 0.25, 0], [w / 2, 2.2], [-w / 2, 2.2], [-w / 2 - 0.25, 0]], 1.5, 0.12), m, cx, 1.3, 0);
      mirror((s) => { for (const dx of [-w * 0.3, w * 0.3]) put(root, cyl(0.5, 0.5, 0.3, 12), MAT.dark, cx + dx, 1.25, s * 2.2, Math.PI / 2); });
      put(root, box(w * 0.8, 0.1, 0.2), MAT.yellow, cx, 2.95, 1.6);
    }
    const boiler = put(root, cyl(1.5, 1.5, 4.4, 18), MAT.dark, -8.4, 3.0, 0, 0, 0, Math.PI / 2);
    for (let i = 0; i < 4; i++) put(root, new THREE.TorusGeometry(1.52, 0.09, 6, 24), MAT.brass, -10 + i * 1.1, 3.0, 0, 0, Math.PI / 2);
    put(root, cyl(0.5, 0.75, 1.6, 12), MAT.dark, -9.6, 4.9, 0); put(root, cyl(0.4, 0.4, 0.1, 12), MAT.lampWarm, -9.6, 5.72, 0);
    put(root, poly([[-11.6, 0], [-10.6, -2.0], [-10.6, 2.0]], 1.4, 0.1), MAT.red, 0, 1.3, 0);                // cow-catcher prow
    put(root, new THREE.SphereGeometry(0.4, 10, 8), MAT.lampWhite, -10.75, 3.0, 0);
    return boiler;
  },
  3(root) { // Typhoon Bastion: a six-legged sea rig with a turning ring deck
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      put(root, cyl(0.9, 1.25, 5.5, 12), MAT.concrete, Math.cos(a) * 7.6, -0.8, Math.sin(a) * 7.6);
      put(root, cyl(1.3, 1.3, 0.3, 12), MAT.yellow, Math.cos(a) * 7.6, 1.9, Math.sin(a) * 7.6);
      put(root, box(0.5, 0.5, 5.4), MAT.dark, Math.cos(a) * 5.0, 1.0, Math.sin(a) * 5.0, 0, -a + Math.PI / 2, 0.0);
    }
    put(root, cyl(8.2, 8.6, 1.2, 6), MAT.hull, 0, 1.6, 0);
    put(root, cyl(7.4, 7.4, 0.3, 6), MAT.deck, 0, 2.35, 0);
    const ring = put(root, new THREE.TorusGeometry(5.4, 0.35, 8, 48), MAT.brass, 0, 2.7, 0, Math.PI / 2);
    root.userData.animParts.push({ mesh: ring, spinZ: 0.6 });
    put(root, new THREE.TorusGeometry(5.4, 0.1, 6, 48), MAT.lampCyan, 0, 2.95, 0, Math.PI / 2);
    for (let i = 0; i < 3; i++) { // crane booms
      const a = (i / 3) * Math.PI * 2;
      const boom = put(root, box(0.35, 0.35, 5.2), MAT.yellow, Math.cos(a) * 6.4, 4.0, Math.sin(a) * 6.4, 0.35, -a + Math.PI / 2, 0);
      put(root, cyl(0.3, 0.4, 2.4, 8), MAT.dark, Math.cos(a) * 7.4, 3.2, Math.sin(a) * 7.4);
      put(root, box(0.3, 0.3, 0.3), MAT.lampRed, Math.cos(a) * 4.4, 5.0, Math.sin(a) * 4.4);
      boom.castShadow = true;
    }
    put(root, cyl(2.6, 2.6, 0.12, 24), MAT.dark, 5.2, 2.55, -4.6); put(root, new THREE.TorusGeometry(1.9, 0.08, 6, 32), MAT.lampWhite, 5.2, 2.63, -4.6, Math.PI / 2);
  },
  4(root) { // Aegis Monolith: a three-winged carrier that flies above the cloud sea
    const y = 3.6;
    put(root, poly([[0, -8.4], [2.6, -5.0], [3.2, 4.4], [1.6, 6.6], [-1.6, 6.6], [-3.2, 4.4], [-2.6, -5.0]], 1.5, 0.3), MAT.ivory, 0, y, 0);
    put(root, poly([[-3.0, -1.4], [-10.6, 0.6], [-10.6, 2.6], [-3.0, 3.4]], 0.6, 0.15), MAT.hull2, 0, y + 0.4, 0);
    put(root, poly([[3.0, -1.4], [10.6, 0.6], [10.6, 2.6], [3.0, 3.4]], 0.6, 0.15), MAT.hull2, 0, y + 0.4, 0);
    put(root, poly([[-1.2, 3.6], [1.2, 3.6], [2.2, 8.6], [-2.2, 8.6]], 0.5, 0.12), MAT.hull, 0, y + 0.6, 0);
    put(root, box(0.3, 0.08, 11), MAT.yellow, 0, y + 1.85, -1.4);
    mirror((s) => {
      put(root, box(0.18, 0.08, 9), MAT.lampWhite, s * 1.5, y + 1.86, -1.6);
      for (let i = 0; i < 3; i++) { put(root, cyl(0.75, 0.9, 1.2, 14), MAT.dark, s * (4.4 + i * 2.3), y - 0.3, 2.0 + i * 0.25); put(root, cyl(0.6, 0.6, 0.08, 14), MAT.lampCyan, s * (4.4 + i * 2.3), y - 0.93, 2.0 + i * 0.25); }
      put(root, box(0.3, 0.3, 0.3), MAT.lampRed, s * 10.5, y + 1.1, 1.6);
    });
    put(root, poly([[-1.3, 2.4], [1.3, 2.4], [1.0, 4.6], [-1.0, 4.6]], 1.4, 0.1), MAT.hull, 0, y + 1.8, 0);    // island
    put(root, box(2.2, 0.3, 0.12), MAT.lampCyan, 0, y + 2.9, 2.36);
  },
  5(root) { // Solaris Sovereign: a tiered bronze citadel around a captured sun
    put(root, cyl(10.6, 11.6, 1.4, 8), MAT.stone, 0, 0.7, 0);
    put(root, cyl(8.6, 9.6, 1.2, 8), MAT.brass, 0, 1.9, 0);
    put(root, cyl(6.2, 7.4, 1.0, 16), MAT.stone, 0, 2.9, 0);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      put(root, cyl(0.5, 0.8, 4.6, 4), MAT.gold, Math.cos(a) * 9.6, 3.0, Math.sin(a) * 9.6, 0, a, 0);
      put(root, new THREE.ConeGeometry(0.55, 0.9, 4), MAT.lampWarm, Math.cos(a) * 9.6, 5.75, Math.sin(a) * 9.6, 0, a, 0);
      put(root, box(0.5, 0.12, 4.4), MAT.lampWarm, Math.cos(a) * 6.9, 2.55, Math.sin(a) * 6.9, 0, -a + Math.PI / 2, 0);
    }
    for (let i = 0; i < 3; i++) {
      const ring = put(root, new THREE.TorusGeometry(6.6 + i * 1.1, 0.28, 8, 64), MAT.gold, 0, 4.2, 0, Math.PI / 2 + (i - 1) * 0.28, 0, 0);
      root.userData.animParts.push({ mesh: ring, spinZ: (i % 2 ? -1 : 1) * (0.5 + i * 0.25) });
    }
  },
};

export function buildBossModelV2(bossDef) {
  const root = new THREE.Group();
  root.userData.partMeshes = new Map();
  root.userData.animParts = [];
  (HULL[bossDef.act] || HULL[1])(root);
  const partY = bossDef.act === 4 ? 5.6 : 3.1;
  for (const p of bossDef.parts) {
    const pg = new THREE.Group();
    pg.position.set(p.ox, partY, p.oz);
    if (p.isCore) core(pg, root, p.r || 2.6);
    else if (p.shieldsCore) emitter(pg, p.ox, p.oz, root);
    else if (p.fire === 'missile') launcher(pg);
    else if (p.fire === 'spawn') hangar(pg);
    else turret(pg, p.fire !== 'aimed', p.fire === 'aimed' ? 2.8 : 2.2);
    root.add(pg);
    root.userData.partMeshes.set(p.id, pg);
  }
  return root;
}
