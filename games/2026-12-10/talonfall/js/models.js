// Talonfall 2026 — Original PBR 3D Models (Craft, 11 Air, 11 Ground, 5 Multi-Part Bosses, 45 Unique Landmarks)
// Art Direction: Sun-Baked Cartographic Reconnaissance (Ceramic-Enamel, Brushed Brass & Weathered Gunmetal)
import * as THREE from '../vendor/three.module.min.js?v=12';

// Shared PBR materials (reused across instances to keep draw calls & shader count lean)
const MATS = {};
function mat(key, opts) {
  if (!MATS[key]) MATS[key] = new THREE.MeshStandardMaterial(opts);
  return MATS[key];
}

export function getSharedMaterials() {
  return {
    ivory:     mat('ivory',     { color: 0xf4efe3, roughness: 0.28, metalness: 0.14 }),
    vermilion: mat('vermilion', { color: 0xd94426, roughness: 0.34, metalness: 0.18 }),
    cerulean:  mat('cerulean',  { color: 0x2284c9, roughness: 0.32, metalness: 0.20 }),
    brass:     mat('brass',     { color: 0xc99c46, roughness: 0.30, metalness: 0.78 }),
    canopy:    mat('canopy',    { color: 0x264b5c, roughness: 0.10, metalness: 0.65 }),
    gunmetal:  mat('gunmetal',  { color: 0x3b4248, roughness: 0.48, metalness: 0.62 }),
    steelDark: mat('steelDark', { color: 0x262a2e, roughness: 0.52, metalness: 0.70 }),
    copper:    mat('copper',    { color: 0xa85b36, roughness: 0.38, metalness: 0.74 }),
    olive:     mat('olive',     { color: 0x525d42, roughness: 0.64, metalness: 0.24 }),
    ochre:     mat('ochre',     { color: 0xd48e2c, roughness: 0.46, metalness: 0.30 }),
    concrete:  mat('concrete',  { color: 0x9c9689, roughness: 0.86, metalness: 0.05 }),
    stone:     mat('stone',     { color: 0x857b6b, roughness: 0.88, metalness: 0.04 }),
    timber:    mat('timber',    { color: 0x6e472b, roughness: 0.82, metalness: 0.04 }),
    rust:      mat('rust',      { color: 0x8a3d24, roughness: 0.72, metalness: 0.35 }),
    chrome:    mat('chrome',    { color: 0xdce6ed, roughness: 0.12, metalness: 0.94 }),
    fuelRed:   mat('fuelRed',   { color: 0xc43827, roughness: 0.38, metalness: 0.28 }),
    ice:       mat('ice',       { color: 0xaad8ea, roughness: 0.18, metalness: 0.12 }),
    solarGold: mat('solarGold', { color: 0xedb847, roughness: 0.24, metalness: 0.85, emissive: 0x5c3605, emissiveIntensity: 0.45 }),
    coreGlow:  mat('coreGlow',  { color: 0xffd26e, roughness: 0.18, metalness: 0.20, emissive: 0xff7a1a, emissiveIntensity: 1.4 }),
    baffleGlow:mat('baffleGlow',{ color: 0xffe49c, roughness: 0.15, metalness: 0.80, emissive: 0xff9a1f, emissiveIntensity: 1.3 }),
    shieldDome:mat('shieldDome',{ color: 0x4de6ff, roughness: 0.10, metalness: 0.10, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false }),
    exhaust:   mat('exhaust',   { color: 0xfff0b8, emissive: 0xff9b38, emissiveIntensity: 1.8, roughness: 0.2, transparent: true, opacity: 0.85 }),
    charred:   mat('charred',   { color: 0x1d1a19, roughness: 0.94, metalness: 0.12 }),
  };
}

function addPart(parent, geo, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = false;
  m.receiveShadow = false;
  parent.add(m);
  return m;
}

// === PLAYER STRIKE CRAFT: KF-9 "KESTREL" ===
export function buildPlayerCraft(playerIndex = 0) {
  const M = getSharedMaterials();
  const accent = playerIndex === 0 ? M.vermilion : M.cerulean;
  const g = new THREE.Group();

  // Sculpted ivory ceramic fuselage
  addPart(g, new THREE.ConeGeometry(0.46, 2.3, 8), M.ivory, 0, 0, -0.55, -Math.PI / 2, 0, 0);
  addPart(g, new THREE.CylinderGeometry(0.46, 0.34, 1.25, 8), M.ivory, 0, 0, 0.45, Math.PI / 2, 0, 0);

  // Tinted glazed canopy + brass frame
  addPart(g, new THREE.SphereGeometry(0.32, 10, 8), M.canopy, 0, 0.24, -0.15).scale.set(0.85, 0.65, 1.65);
  addPart(g, new THREE.TorusGeometry(0.28, 0.04, 6, 12), M.brass, 0, 0.20, -0.15, Math.PI / 2, 0, 0);

  // Swept gull wings + vermilion/cerulean tips
  const wingGeo = new THREE.BoxGeometry(3.4, 0.09, 0.78);
  addPart(g, wingGeo, M.ivory, 0, -0.02, 0.18);
  addPart(g, new THREE.BoxGeometry(0.55, 0.11, 0.72), accent, -1.55, 0.04, 0.24, 0, 0, 0.22);
  addPart(g, new THREE.BoxGeometry(0.55, 0.11, 0.72), accent,  1.55, 0.04, 0.24, 0, 0, -0.22);

  // Twin tail stabilizers
  addPart(g, new THREE.BoxGeometry(0.10, 0.56, 0.62), accent, -0.48, 0.22, 0.85, 0.2, 0, -0.25);
  addPart(g, new THREE.BoxGeometry(0.10, 0.56, 0.62), accent,  0.48, 0.22, 0.85, 0.2, 0,  0.25);

  // Twin ducted brass nacelles + exhaust cones
  for (const sx of [-0.68, 0.68]) {
    addPart(g, new THREE.CylinderGeometry(0.22, 0.24, 0.95, 10), M.brass, sx, -0.06, 0.45, Math.PI / 2, 0, 0);
    const flame = addPart(g, new THREE.ConeGeometry(0.16, 0.68, 8), M.exhaust, sx, -0.06, 1.15, Math.PI / 2, 0, 0);
    flame.name = 'exhaust';
  }

  // Twin forward nose rail-gun barrels
  addPart(g, new THREE.CylinderGeometry(0.05, 0.05, 0.95, 6), M.gunmetal, -0.42, -0.10, -0.92, Math.PI / 2, 0, 0);
  addPart(g, new THREE.CylinderGeometry(0.05, 0.05, 0.95, 6), M.gunmetal,  0.42, -0.10, -0.92, Math.PI / 2, 0, 0);

  // Shield shell (toggled by shield count)
  const shield = addPart(g, new THREE.IcosahedronGeometry(1.72, 1), M.shieldDome, 0, 0, 0.05);
  shield.name = 'shieldMesh';
  shield.visible = false;

  return g;
}

// === 11 DISTINCT AIR ENEMY 3D MODELS ===
export function buildAirModel(type) {
  const M = getSharedMaterials();
  const g = new THREE.Group();
  g.userData.animParts = [];

  if (type === 'dart') {
    addPart(g, new THREE.ConeGeometry(0.55, 1.9, 4), M.gunmetal, 0, 0, 0.1, Math.PI / 2, Math.PI / 4, 0);
    addPart(g, new THREE.BoxGeometry(2.1, 0.08, 0.62), M.ochre, 0, 0, -0.15);
    addPart(g, new THREE.BoxGeometry(0.14, 0.48, 0.55), M.copper, 0, 0.22, -0.5);
  } else if (type === 'weaver') {
    addPart(g, new THREE.SphereGeometry(0.45, 10, 8), M.copper, 0, 0, 0);
    addPart(g, new THREE.BoxGeometry(2.4, 0.1, 0.42), M.gunmetal, 0, 0, 0);
    addPart(g, new THREE.CylinderGeometry(0.16, 0.16, 1.8, 8), M.olive, -1.05, 0, 0.05, Math.PI / 2, 0, 0);
    addPart(g, new THREE.CylinderGeometry(0.16, 0.16, 1.8, 8), M.olive,  1.05, 0, 0.05, Math.PI / 2, 0, 0);
  } else if (type === 'diver') {
    addPart(g, new THREE.ConeGeometry(0.42, 2.2, 6), M.copper, 0, 0, 0.2, Math.PI / 2, 0, 0);
    addPart(g, new THREE.BoxGeometry(2.6, 0.08, 0.46), M.gunmetal, 0, 0.06, -0.1);
    const tipL = addPart(g, new THREE.SphereGeometry(0.22, 8, 6), M.coreGlow, -1.3, 0.08, -0.1);
    const tipR = addPart(g, new THREE.SphereGeometry(0.22, 8, 6), M.coreGlow,  1.3, 0.08, -0.1);
    tipL.name = 'telegraph'; tipR.name = 'telegraph';
  } else if (type === 'splitter') {
    addPart(g, new THREE.OctahedronGeometry(0.92, 0), M.gunmetal, 0, 0, 0);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      addPart(g, new THREE.ConeGeometry(0.42, 0.95, 5), M.ochre, Math.cos(a) * 0.85, 0, Math.sin(a) * 0.85, Math.PI / 2, a, 0);
    }
    const ring = addPart(g, new THREE.TorusGeometry(0.85, 0.09, 6, 12), M.brass, 0, 0, 0, Math.PI / 2, 0, 0);
    g.userData.animParts.push({ mesh: ring, spinY: 2.2 });
  } else if (type === 'shutter') {
    addPart(g, new THREE.SphereGeometry(0.52, 10, 8), M.coreGlow, 0, 0, 0);
    const petals = [];
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI * 0.5;
      const p = addPart(g, new THREE.BoxGeometry(0.85, 0.55, 0.24), M.ivory, Math.cos(a) * 0.85, 0, Math.sin(a) * 0.85, 0, -a, 0);
      p.userData.baseAngle = a;
      petals.push(p);
    }
    g.userData.petals = petals;
  } else if (type === 'interceptor') {
    addPart(g, new THREE.ConeGeometry(0.32, 2.5, 6), M.steelDark, 0, 0, 0.2, Math.PI / 2, 0, 0);
    addPart(g, new THREE.BoxGeometry(1.9, 0.07, 0.9), M.vermilion, 0, 0, -0.35);
    addPart(g, new THREE.BoxGeometry(0.1, 0.52, 0.8), M.brass, -0.5, 0.2, -0.6);
    addPart(g, new THREE.BoxGeometry(0.1, 0.52, 0.8), M.brass,  0.5, 0.2, -0.6);
  } else if (type === 'gunship') {
    addPart(g, new THREE.BoxGeometry(2.6, 0.75, 2.2), M.olive, 0, 0, 0);
    addPart(g, new THREE.CylinderGeometry(0.55, 0.65, 1.9, 8), M.gunmetal, 0, -0.1, 0.4, Math.PI / 2, 0, 0);
    for (const sx of [-1.55, 1.55]) {
      addPart(g, new THREE.TorusGeometry(0.72, 0.09, 6, 14), M.brass, sx, 0.35, 0, Math.PI / 2, 0, 0);
      const rotor = addPart(g, new THREE.BoxGeometry(1.3, 0.04, 0.16), M.steelDark, sx, 0.38, 0);
      g.userData.animParts.push({ mesh: rotor, spinY: sx < 0 ? 14 : -14 });
    }
    addPart(g, new THREE.SphereGeometry(0.38, 8, 6), M.copper, 0, 0.42, 0.4);
  } else if (type === 'minelayer') {
    addPart(g, new THREE.BoxGeometry(2.4, 0.55, 1.4), M.gunmetal, 0, 0.1, 0);
    addPart(g, new THREE.CylinderGeometry(0.38, 0.38, 2.2, 8), M.copper, -1.15, 0, 0, Math.PI / 2, 0, 0);
    addPart(g, new THREE.CylinderGeometry(0.38, 0.38, 2.2, 8), M.copper,  1.15, 0, 0, Math.PI / 2, 0, 0);
    addPart(g, new THREE.SphereGeometry(0.45, 8, 8), M.ochre, 0, -0.25, 0);
  } else if (type === 'mirror') {
    addPart(g, new THREE.ConeGeometry(0.95, 1.6, 4), M.gunmetal, 0, 0, -0.1, -Math.PI / 2, Math.PI / 4, 0);
    const baffle = addPart(g, new THREE.BoxGeometry(2.1, 0.52, 0.24), M.chrome, 0, 0, 0.72);
    baffle.name = 'baffle';
    g.userData.baffle = baffle;
  } else if (type === 'harrier') {
    addPart(g, new THREE.ConeGeometry(0.42, 2.0, 6), M.ivory, 0, 0, 0.15, Math.PI / 2, 0, 0);
    addPart(g, new THREE.BoxGeometry(2.2, 0.08, 0.55), M.steelDark, 0, 0, -0.2);
    addPart(g, new THREE.BoxGeometry(0.12, 0.48, 0.72), M.ochre, -0.82, 0.18, -0.45);
    addPart(g, new THREE.BoxGeometry(0.12, 0.48, 0.72), M.ochre,  0.82, 0.18, -0.45);
  } else {
    // escort beacon drone
    const ring = addPart(g, new THREE.TorusGeometry(0.68, 0.12, 6, 12), M.brass, 0, 0, 0, Math.PI / 2, 0, 0);
    addPart(g, new THREE.OctahedronGeometry(0.44, 0), M.copper, 0, 0, 0);
    g.userData.animParts.push({ mesh: ring, spinY: 4.5 });
  }
  return g;
}

// === 11 DISTINCT GROUND TARGET 3D MODELS ===
export function buildGroundModel(type) {
  const M = getSharedMaterials();
  const g = new THREE.Group();
  g.userData.animParts = [];

  if (type === 'turret') {
    addPart(g, new THREE.CylinderGeometry(1.35, 1.6, 0.7, 8), M.concrete, 0, 0.35, 0);
    const head = new THREE.Group();
    head.position.y = 0.85;
    addPart(head, new THREE.CylinderGeometry(0.85, 0.95, 0.55, 8), M.gunmetal, 0, 0, 0);
    addPart(head, new THREE.CylinderGeometry(0.12, 0.12, 1.3, 6), M.steelDark, -0.24, 0.1, 0.75, Math.PI / 2, 0, 0);
    addPart(head, new THREE.CylinderGeometry(0.12, 0.12, 1.3, 6), M.steelDark,  0.24, 0.1, 0.75, Math.PI / 2, 0, 0);
    g.add(head);
    g.userData.turretHead = head;
  } else if (type === 'fueldepot') {
    addPart(g, new THREE.BoxGeometry(3.2, 0.35, 2.4), M.concrete, 0, 0.18, 0);
    for (const sx of [-0.95, 0, 0.95]) {
      addPart(g, new THREE.CylinderGeometry(0.44, 0.44, 1.85, 10), M.fuelRed, sx, 0.72, 0, Math.PI / 2, 0, 0);
      addPart(g, new THREE.TorusGeometry(0.45, 0.05, 6, 10), M.ochre, sx, 0.72, 0, 0, 0, 0);
    }
  } else if (type === 'crawler') {
    addPart(g, new THREE.BoxGeometry(2.1, 0.65, 1.5), M.olive, 0, 0.55, 0);
    addPart(g, new THREE.BoxGeometry(2.3, 0.42, 0.36), M.steelDark, 0, 0.25, -0.78);
    addPart(g, new THREE.BoxGeometry(2.3, 0.42, 0.36), M.steelDark, 0, 0.25,  0.78);
    const tur = addPart(g, new THREE.CylinderGeometry(0.58, 0.66, 0.45, 8), M.gunmetal, 0, 1.05, 0);
    addPart(tur, new THREE.CylinderGeometry(0.11, 0.11, 1.35, 6), M.brass, 0, 0.05, 0.75, Math.PI / 2, 0, 0);
    g.userData.turretHead = tur;
  } else if (type === 'sam') {
    addPart(g, new THREE.BoxGeometry(2.4, 0.5, 2.4), M.concrete, 0, 0.25, 0);
    const rack = new THREE.Group();
    rack.position.y = 0.85;
    addPart(rack, new THREE.BoxGeometry(1.2, 0.7, 1.2), M.olive, 0, 0, 0, -0.45, 0, 0);
    for (const sx of [-0.32, 0.32]) {
      addPart(rack, new THREE.CylinderGeometry(0.16, 0.16, 1.3, 8), M.ivory, sx, 0.22, 0.25, 1.05, 0, 0);
    }
    g.add(rack);
    g.userData.turretHead = rack;
  } else if (type === 'radar') {
    addPart(g, new THREE.CylinderGeometry(1.25, 1.5, 0.8, 8), M.concrete, 0, 0.4, 0);
    addPart(g, new THREE.CylinderGeometry(0.28, 0.48, 1.5, 6), M.steelDark, 0, 1.4, 0);
    const dish = new THREE.Group();
    dish.position.y = 2.2;
    addPart(dish, new THREE.CylinderGeometry(1.15, 0.25, 0.45, 12), M.brass, 0, 0, 0, 0.9, 0, 0);
    addPart(dish, new THREE.SphereGeometry(0.22, 8, 6), M.coreGlow, 0, 0.25, 0.35);
    g.add(dish);
    g.userData.animParts.push({ mesh: dish, spinY: 2.8 });
  } else if (type === 'gunboat') {
    addPart(g, new THREE.BoxGeometry(1.5, 0.65, 3.8), M.gunmetal, 0, 0.32, 0);
    addPart(g, new THREE.ConeGeometry(0.78, 1.2, 4), M.gunmetal, 0, 0.32, 2.4, Math.PI / 2, Math.PI / 4, 0);
    addPart(g, new THREE.BoxGeometry(0.95, 0.72, 1.2), M.ivory, 0, 0.88, -0.4);
    addPart(g, new THREE.CylinderGeometry(0.1, 0.1, 1.2, 6), M.brass, 0, 0.78, 1.15, Math.PI / 2, 0, 0);
  } else if (type === 'train') {
    addPart(g, new THREE.BoxGeometry(3.2, 0.95, 1.55), M.steelDark, 0, 0.55, 0);
    addPart(g, new THREE.BoxGeometry(2.8, 0.45, 1.25), M.copper, 0, 1.15, 0);
    addPart(g, new THREE.CylinderGeometry(0.26, 0.26, 0.65, 8), M.brass, 0.85, 1.48, 0);
    addPart(g, new THREE.CylinderGeometry(0.45, 0.5, 0.4, 8), M.gunmetal, -0.6, 1.45, 0);
  } else if (type === 'shieldgen') {
    addPart(g, new THREE.CylinderGeometry(1.2, 1.5, 0.65, 6), M.concrete, 0, 0.32, 0);
    addPart(g, new THREE.CylinderGeometry(0.32, 0.52, 2.3, 8), M.copper, 0, 1.5, 0);
    const orb = addPart(g, new THREE.OctahedronGeometry(0.55, 0), M.coreGlow, 0, 2.8, 0);
    g.userData.animParts.push({ mesh: orb, spinY: 3.5 });
    const dome = addPart(g, new THREE.SphereGeometry(8.4, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), M.shieldDome, 0, 0, 0);
    dome.name = 'fieldDome';
  } else if (type === 'silo') {
    addPart(g, new THREE.CylinderGeometry(2.1, 2.3, 0.55, 8), M.concrete, 0, 0.28, 0);
    addPart(g, new THREE.CylinderGeometry(1.35, 1.35, 0.62, 12), M.steelDark, 0, 0.34, 0);
    addPart(g, new THREE.TorusGeometry(1.55, 0.14, 6, 14), M.ochre, 0, 0.62, 0, Math.PI / 2, 0, 0);
    addPart(g, new THREE.SphereGeometry(0.65, 8, 6), M.coreGlow, 0, 0.5, 0);
  } else if (type === 'bunker') {
    addPart(g, new THREE.BoxGeometry(4.2, 1.15, 3.2), M.concrete, 0, 0.58, 0);
    addPart(g, new THREE.BoxGeometry(3.0, 0.72, 2.1), M.gunmetal, 0, 1.35, 0);
    addPart(g, new THREE.CylinderGeometry(0.42, 0.48, 0.5, 8), M.brass, -1.35, 1.3, 0.9);
    addPart(g, new THREE.CylinderGeometry(0.42, 0.48, 0.5, 8), M.brass,  1.35, 1.3, 0.9);
  } else {
    // Hidden Cache — rises as a gleaming Brass/Ivory Relic Spire once detected
    const spire = new THREE.Group();
    addPart(spire, new THREE.CylinderGeometry(1.1, 1.35, 0.4, 6), M.stone, 0, 0.2, 0);
    addPart(spire, new THREE.OctahedronGeometry(0.95, 0), M.solarGold, 0, 1.35, 0);
    const halo = addPart(spire, new THREE.TorusGeometry(1.35, 0.08, 6, 16), M.brass, 0, 1.2, 0, Math.PI / 2, 0, 0);
    g.userData.animParts.push({ mesh: halo, spinY: 2.5 });
    g.add(spire);
  }
  return g;
}

// === 5 HUGE MULTI-PART ACT BOSSES ===
export function buildBossModel(bossDef) {
  const M = getSharedMaterials();
  const root = new THREE.Group();
  root.userData.partMeshes = new Map();
  root.userData.animParts = [];

  // Main fortress chassis per Act
  if (bossDef.act === 1) {
    // Iron Leviathan: Amphibious Sea-Wall Dreadnought
    addPart(root, new THREE.BoxGeometry(15.2, 2.4, 8.6), M.gunmetal, 0, 1.2, 0);
    addPart(root, new THREE.BoxGeometry(12.2, 1.2, 6.2), M.olive, 0, 2.6, -0.5);
    addPart(root, new THREE.BoxGeometry(16.2, 1.1, 1.4), M.steelDark, 0, 0.55, 4.1);
    addPart(root, new THREE.BoxGeometry(16.2, 1.1, 1.4), M.steelDark, 0, 0.55, -4.1);
    addPart(root, new THREE.BoxGeometry(4.4, 2.2, 2.8), M.brass, 0, 3.6, -2.4);
  } else if (bossDef.act === 2) {
    // Colossus Express: Multi-car armored viaduct rail fortress
    addPart(root, new THREE.BoxGeometry(18.5, 2.1, 4.8), M.steelDark, 0, 1.1, 0);
    for (const cx of [-6.5, -2.2, 2.2, 6.5]) {
      addPart(root, new THREE.BoxGeometry(3.8, 1.6, 4.2), M.copper, cx, 2.3, 0);
    }
    addPart(root, new THREE.CylinderGeometry(0.95, 1.1, 2.2, 10), M.brass, -7.8, 2.9, 0);
  } else if (bossDef.act === 3) {
    // Typhoon Bastion: Hexagonal offshore drilling sea-rig
    addPart(root, new THREE.CylinderGeometry(7.2, 8.2, 2.2, 6), M.gunmetal, 0, 1.1, 0);
    addPart(root, new THREE.TorusGeometry(5.6, 0.55, 8, 18), M.ochre, 0, 2.4, 0, Math.PI / 2, 0, 0);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addPart(root, new THREE.CylinderGeometry(0.75, 0.95, 3.6, 8), M.concrete, Math.cos(a) * 6.8, 0.2, Math.sin(a) * 6.8);
    }
  } else if (bossDef.act === 4) {
    // Aegis Monolith: Tri-wing airborne cloud-sea sky carrier
    addPart(root, new THREE.BoxGeometry(19.0, 1.2, 4.4), M.ivory, 0, 4.5, 0.8);
    addPart(root, new THREE.BoxGeometry(6.8, 2.0, 9.6), M.gunmetal, 0, 4.6, -0.4);
    addPart(root, new THREE.BoxGeometry(11.5, 0.8, 2.6), M.brass, 0, 5.2, -3.4);
  } else {
    // Solaris Sovereign: Monumental Eclipse Citadel Engine
    addPart(root, new THREE.CylinderGeometry(9.2, 10.6, 2.6, 8), M.stone, 0, 1.3, 0);
    const ring = addPart(root, new THREE.TorusGeometry(6.4, 0.55, 8, 24), M.solarGold, 0, 3.0, 0, Math.PI / 2, 0, 0);
    root.userData.animParts.push({ mesh: ring, spinY: 0.7 });
    addPart(root, new THREE.CylinderGeometry(4.4, 5.4, 2.4, 8), M.brass, 0, 3.2, 0);
  }

  // Individual destructible part meshes
  const partY = bossDef.act === 4 ? 5.6 : 3.1;
  for (const p of bossDef.parts) {
    const pg = new THREE.Group();
    pg.position.set(p.ox, partY, p.oz);
    if (p.isCore) {
      addPart(pg, new THREE.OctahedronGeometry(2.05, 1), M.coreGlow, 0, 0.6, 0);
      const cage = addPart(pg, new THREE.TorusGeometry(2.45, 0.22, 8, 16), M.solarGold, 0, 0.6, 0, Math.PI / 2, 0, 0);
      root.userData.animParts.push({ mesh: cage, spinY: 1.8 });
      const shield = addPart(pg, new THREE.SphereGeometry(2.9, 14, 10), M.shieldDome, 0, 0.6, 0);
      shield.name = 'coreShield';
    } else if (p.shieldsCore) {
      addPart(pg, new THREE.CylinderGeometry(1.1, 1.35, 1.8, 6), M.copper, 0, 0.4, 0);
      addPart(pg, new THREE.OctahedronGeometry(0.85, 0), M.shieldDome, 0, 1.6, 0);
    } else {
      addPart(pg, new THREE.CylinderGeometry(1.2, 1.45, 1.1, 8), M.brass, 0, 0.2, 0);
      addPart(pg, new THREE.CylinderGeometry(0.22, 0.22, 2.2, 6), M.steelDark, -0.35, 0.5, 1.1, Math.PI / 2, 0, 0);
      addPart(pg, new THREE.CylinderGeometry(0.22, 0.22, 2.2, 6), M.steelDark,  0.35, 0.5, 1.1, Math.PI / 2, 0, 0);
    }
    root.add(pg);
    root.userData.partMeshes.set(p.id, pg);
  }
  return root;
}

// === 45 UNIQUE NEVER-REUSED LANDMARK MODELS (3 per Region × 15 Regions) ===
export function buildLandmarkModel(id) {
  const M = getSharedMaterials();
  const g = new THREE.Group();
  g.userData.animParts = [];

  // Deterministic unique architectural assembly keyed strictly by landmark ID
  switch (id) {
    // Region 1: Veridian Basin
    case 'r1_stone_aqueduct':
      for (let i = -2; i <= 2; i++) addPart(g, new THREE.BoxGeometry(1.2, 4.4, 1.5), M.stone, i * 3.0, 2.2, 0);
      addPart(g, new THREE.BoxGeometry(14.5, 1.0, 1.8), M.stone, 0, 4.5, 0);
      addPart(g, new THREE.BoxGeometry(14.5, 0.35, 1.1), M.ice, 0, 5.1, 0);
      break;
    case 'r1_timber_watermill': {
      addPart(g, new THREE.BoxGeometry(3.8, 2.8, 3.2), M.timber, 0, 1.4, 0);
      addPart(g, new THREE.ConeGeometry(3.2, 1.8, 4), M.vermilion, 0, 3.6, 0, 0, Math.PI / 4, 0);
      const wheel = addPart(g, new THREE.TorusGeometry(1.4, 0.22, 6, 12), M.brass, 2.2, 1.4, 0, 0, Math.PI / 2, 0);
      g.userData.animParts.push({ mesh: wheel, spinX: 1.6 });
      break;
    }
    case 'r1_terrace_shrine':
      addPart(g, new THREE.CylinderGeometry(3.2, 4.0, 0.9, 8), M.stone, 0, 0.45, 0);
      addPart(g, new THREE.BoxGeometry(2.6, 2.4, 2.6), M.ivory, 0, 2.0, 0);
      addPart(g, new THREE.ConeGeometry(2.8, 1.4, 4), M.brass, 0, 3.8, 0, 0, Math.PI / 4, 0);
      break;

    // Region 2: Ochre Gorge
    case 'r2_cable_bridge':
      for (const sx of [-5.5, 5.5]) addPart(g, new THREE.BoxGeometry(0.9, 6.2, 0.9), M.rust, sx, 3.1, 0);
      addPart(g, new THREE.BoxGeometry(12.5, 0.55, 2.2), M.concrete, 0, 2.6, 0);
      addPart(g, new THREE.CylinderGeometry(0.1, 0.1, 11.4, 6), M.steelDark, 0, 5.4, 0, 0, 0, Math.PI / 2);
      break;
    case 'r2_solar_mirrors':
      addPart(g, new THREE.CylinderGeometry(0.7, 1.1, 5.4, 8), M.concrete, 0, 2.7, 0);
      addPart(g, new THREE.SphereGeometry(0.95, 10, 8), M.solarGold, 0, 5.8, 0);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        addPart(g, new THREE.BoxGeometry(1.8, 0.12, 1.2), M.chrome, Math.cos(a) * 3.8, 0.8, Math.sin(a) * 3.8, 0.35, -a, 0);
      }
      break;
    case 'r2_ore_hopper':
      addPart(g, new THREE.BoxGeometry(4.4, 3.4, 3.4), M.rust, 0, 2.4, 0);
      addPart(g, new THREE.CylinderGeometry(0.4, 0.4, 2.6, 6), M.steelDark, -1.8, 1.3, -1.3);
      addPart(g, new THREE.CylinderGeometry(0.4, 0.4, 2.6, 6), M.steelDark,  1.8, 1.3,  1.3);
      break;

    // Region 3: Brine Reach
    case 'r3_harbor_crane':
      addPart(g, new THREE.BoxGeometry(1.6, 6.4, 1.6), M.ochre, 0, 3.2, 0);
      addPart(g, new THREE.BoxGeometry(8.5, 0.85, 1.1), M.ochre, 2.6, 6.2, 0);
      addPart(g, new THREE.BoxGeometry(2.2, 1.4, 1.6), M.gunmetal, -2.5, 5.8, 0);
      break;
    case 'r3_drydock_basin':
      addPart(g, new THREE.BoxGeometry(8.2, 1.4, 1.4), M.concrete, 0, 0.7, -3.2);
      addPart(g, new THREE.BoxGeometry(8.2, 1.4, 1.4), M.concrete, 0, 0.7,  3.2);
      addPart(g, new THREE.BoxGeometry(6.2, 1.2, 2.2), M.rust, 0, 0.9, 0);
      break;
    case 'r3_breakwater_lighthouse':
      addPart(g, new THREE.CylinderGeometry(1.1, 1.8, 6.6, 12), M.ivory, 0, 3.3, 0);
      addPart(g, new THREE.CylinderGeometry(1.42, 1.56, 1.6, 12), M.vermilion, 0, 3.4, 0);
      addPart(g, new THREE.SphereGeometry(0.85, 10, 8), M.solarGold, 0, 7.0, 0);
      break;

    // Region 4: Monsoon Fen
    case 'r4_canal_lock':
      addPart(g, new THREE.BoxGeometry(1.8, 2.6, 8.2), M.concrete, -3.5, 1.3, 0);
      addPart(g, new THREE.BoxGeometry(1.8, 2.6, 8.2), M.concrete,  3.5, 1.3, 0);
      addPart(g, new THREE.BoxGeometry(5.6, 1.8, 0.6), M.steelDark, 0, 1.0, 1.5, 0, 0.25, 0);
      break;
    case 'r4_pump_house':
      addPart(g, new THREE.BoxGeometry(4.4, 2.4, 3.6), M.olive, 0, 2.4, 0);
      for (const sx of [-1.8, 1.8]) for (const sz of [-1.4, 1.4]) addPart(g, new THREE.CylinderGeometry(0.22, 0.22, 2.4, 6), M.timber, sx, 1.2, sz);
      addPart(g, new THREE.CylinderGeometry(0.55, 0.55, 3.4, 8), M.copper, 1.4, 3.4, 0);
      break;
    case 'r4_barge_wharf':
      addPart(g, new THREE.BoxGeometry(7.2, 0.65, 2.6), M.timber, 0, 0.85, 0);
      addPart(g, new THREE.BoxGeometry(4.8, 0.9, 1.8), M.rust, 0, 0.65, 2.8);
      break;

    // Region 5: Cinder Yards
    case 'r5_blast_furnace':
      for (const sx of [-2.0, 2.0]) {
        addPart(g, new THREE.CylinderGeometry(1.2, 1.8, 6.8, 10), M.steelDark, sx, 3.4, 0);
        addPart(g, new THREE.SphereGeometry(0.85, 8, 8), M.coreGlow, sx, 7.0, 0);
      }
      addPart(g, new THREE.BoxGeometry(5.4, 1.2, 1.6), M.rust, 0, 4.4, 0);
      break;
    case 'r5_rail_turntable': {
      addPart(g, new THREE.CylinderGeometry(4.2, 4.4, 0.5, 16), M.concrete, 0, 0.25, 0);
      const bridge = addPart(g, new THREE.BoxGeometry(7.8, 0.55, 1.3), M.ochre, 0, 0.72, 0);
      g.userData.animParts.push({ mesh: bridge, spinY: 0.45 });
      break;
    }
    case 'r5_tank_farm':
      for (let ix = -1; ix <= 1; ix++) for (let iz = -1; iz <= 0; iz++) {
        addPart(g, new THREE.CylinderGeometry(1.15, 1.15, 2.6, 12), M.ivory, ix * 2.8, 1.3, iz * 2.8);
      }
      break;

    // Region 6: Frostpass
    case 'r6_alpine_viaduct':
      for (let i = -2; i <= 2; i++) addPart(g, new THREE.BoxGeometry(1.3, 5.8, 2.0), M.concrete, i * 3.4, 2.9, 0);
      addPart(g, new THREE.BoxGeometry(16.0, 1.1, 2.4), M.stone, 0, 5.9, 0);
      break;
    case 'r6_cablecar_pylon':
      addPart(g, new THREE.CylinderGeometry(0.45, 1.6, 7.2, 4), M.steelDark, 0, 3.6, 0);
      addPart(g, new THREE.BoxGeometry(5.4, 0.5, 0.6), M.vermilion, 0, 6.8, 0);
      break;
    case 'r6_frozen_spillway':
      addPart(g, new THREE.BoxGeometry(9.0, 3.2, 2.2), M.concrete, 0, 1.6, 0);
      addPart(g, new THREE.BoxGeometry(6.5, 0.5, 4.8), M.ice, 0, 0.9, 2.8, 0.35, 0, 0);
      break;

    // Region 7: Azure Shoals
    case 'r7_seaplane_hangar':
      addPart(g, new THREE.CylinderGeometry(2.6, 2.6, 6.2, 10, 1, false, 0, Math.PI), M.ivory, 0, 0.4, 0, 0, 0, Math.PI / 2);
      addPart(g, new THREE.BoxGeometry(6.6, 0.4, 3.5), M.timber, 0, 0.3, 4.2);
      break;
    case 'r7_coral_atoll':
      addPart(g, new THREE.TorusGeometry(4.4, 1.25, 8, 18), M.ochre, 0, 0.3, 0, Math.PI / 2, 0, 0);
      addPart(g, new THREE.CylinderGeometry(0.45, 0.45, 2.8, 8), M.olive, 3.8, 1.4, 1.2);
      break;
    case 'r7_fuel_jetty':
      addPart(g, new THREE.BoxGeometry(9.2, 0.65, 2.0), M.concrete, 0, 0.65, 0);
      addPart(g, new THREE.CylinderGeometry(1.2, 1.2, 2.2, 10), M.fuelRed, -2.6, 1.8, 0);
      addPart(g, new THREE.CylinderGeometry(1.2, 1.2, 2.2, 10), M.fuelRed,  2.6, 1.8, 0);
      break;

    // Region 8: Brimstone Shelf
    case 'r8_geothermal_dome':
      addPart(g, new THREE.SphereGeometry(3.4, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), M.copper, 0, 0.2, 0);
      addPart(g, new THREE.CylinderGeometry(0.7, 0.9, 4.8, 8), M.steelDark, 2.8, 2.4, 0);
      break;
    case 'r8_obsidian_drill': {
      addPart(g, new THREE.CylinderGeometry(0.9, 2.6, 6.4, 4), M.steelDark, 0, 3.2, 0);
      const bit = addPart(g, new THREE.ConeGeometry(1.0, 2.6, 8), M.coreGlow, 0, 1.4, 0, Math.PI, 0, 0);
      g.userData.animParts.push({ mesh: bit, spinY: 6.0 });
      break;
    }
    case 'r8_magma_arch':
      addPart(g, new THREE.TorusGeometry(4.2, 1.15, 8, 14, Math.PI), M.charred, 0, 0.2, 0);
      addPart(g, new THREE.SphereGeometry(1.1, 8, 8), M.coreGlow, 0, 0.6, 0);
      break;

    // Region 9: Tidal Spire
    case 'r9_sunken_clocktower':
      addPart(g, new THREE.BoxGeometry(2.8, 7.6, 2.8), M.concrete, 0, 3.8, 0, 0.14, 0, -0.09);
      addPart(g, new THREE.CylinderGeometry(0.9, 0.9, 0.25, 12), M.solarGold, 0, 5.8, 1.45, Math.PI / 2, 0, 0);
      break;
    case 'r9_broken_freeway':
      addPart(g, new THREE.BoxGeometry(10.5, 0.85, 3.2), M.concrete, -1.2, 3.2, 0, 0, 0, -0.22);
      addPart(g, new THREE.CylinderGeometry(0.65, 0.75, 3.8, 8), M.concrete, -4.5, 1.9, 0);
      addPart(g, new THREE.CylinderGeometry(0.65, 0.75, 2.4, 8), M.concrete,  2.5, 1.2, 0);
      break;
    case 'r9_flooded_rotunda':
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addPart(g, new THREE.CylinderGeometry(0.32, 0.38, 4.2, 8), M.ivory, Math.cos(a) * 3.4, 2.1, Math.sin(a) * 3.4);
      }
      addPart(g, new THREE.TorusGeometry(3.4, 0.45, 6, 16), M.stone, 0, 4.3, 0, Math.PI / 2, 0, 0);
      break;

    // Region 10: Mirage Basin
    case 'r10_radio_array':
      for (const sx of [-3.4, 0, 3.4]) {
        addPart(g, new THREE.CylinderGeometry(0.35, 0.55, 2.8, 8), M.concrete, sx, 1.4, 0);
        addPart(g, new THREE.CylinderGeometry(1.7, 0.35, 0.7, 14), M.ivory, sx, 3.1, 0, 0.55, 0, 0);
      }
      break;
    case 'r10_hatch_ring':
      addPart(g, new THREE.TorusGeometry(4.0, 0.72, 8, 16), M.concrete, 0, 0.55, 0, Math.PI / 2, 0, 0);
      addPart(g, new THREE.CylinderGeometry(3.4, 3.4, 0.4, 14), M.steelDark, 0, 0.35, 0);
      break;
    case 'r10_crawler_yard':
      addPart(g, new THREE.BoxGeometry(8.0, 0.5, 5.2), M.concrete, 0, 0.25, 0);
      addPart(g, new THREE.BoxGeometry(3.4, 2.2, 2.4), M.ochre, -1.8, 1.4, 0);
      addPart(g, new THREE.BoxGeometry(2.4, 1.6, 2.0), M.gunmetal, 2.1, 1.1, 0);
      break;

    // Region 11: Canopy Gorge
    case 'r11_hydro_dam':
      addPart(g, new THREE.BoxGeometry(13.5, 5.4, 2.8), M.concrete, 0, 2.7, 0);
      addPart(g, new THREE.BoxGeometry(4.2, 4.6, 1.4), M.ice, 0, 2.3, 1.7, 0.25, 0, 0);
      break;
    case 'r11_timber_flume':
      for (let i = -2; i <= 2; i++) addPart(g, new THREE.BoxGeometry(0.6, 5.2, 1.8), M.timber, i * 2.8, 2.6, 0);
      addPart(g, new THREE.BoxGeometry(13.0, 0.85, 1.6), M.timber, 0, 5.2, 0);
      break;
    case 'r11_cliff_bunker':
      addPart(g, new THREE.BoxGeometry(6.8, 4.2, 4.4), M.stone, 0, 2.1, 0);
      addPart(g, new THREE.BoxGeometry(3.6, 2.4, 0.6), M.steelDark, 0, 1.4, 2.2);
      break;

    // Region 12: Stratus Span
    case 'r12_wind_turbines': {
      addPart(g, new THREE.CylinderGeometry(0.35, 0.72, 7.6, 10), M.ivory, 0, 3.8, 0);
      const hub = new THREE.Group();
      hub.position.set(0, 7.5, 0.55);
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        const b = addPart(hub, new THREE.BoxGeometry(0.38, 3.4, 0.12), M.ivory, Math.sin(a) * 1.6, Math.cos(a) * 1.6, 0, 0, 0, -a);
      }
      g.add(hub);
      g.userData.animParts.push({ mesh: hub, spinZ: 2.0 });
      break;
    }
    case 'r12_skybridge_span':
      addPart(g, new THREE.BoxGeometry(15.0, 0.9, 3.2), M.brass, 0, 4.2, 0);
      addPart(g, new THREE.TorusGeometry(6.4, 0.35, 6, 16, Math.PI), M.vermilion, 0, 4.4, 0);
      break;
    case 'r12_mooring_tower':
      addPart(g, new THREE.CylinderGeometry(0.65, 2.2, 8.2, 8), M.steelDark, 0, 4.1, 0);
      addPart(g, new THREE.TorusGeometry(2.2, 0.25, 6, 14), M.brass, 0, 7.2, 0, Math.PI / 2, 0, 0);
      break;

    // Region 13: Iron Scar
    case 'r13_bucket_excavator': {
      addPart(g, new THREE.BoxGeometry(4.6, 2.6, 3.4), M.rust, 0, 1.3, 0);
      addPart(g, new THREE.BoxGeometry(7.2, 0.9, 1.1), M.ochre, 2.8, 3.2, 0, 0, 0, 0.28);
      const bw = addPart(g, new THREE.TorusGeometry(2.1, 0.35, 6, 12), M.steelDark, 6.2, 4.4, 0);
      g.userData.animParts.push({ mesh: bw, spinZ: 1.5 });
      break;
    }
    case 'r13_floodlight_tower':
      addPart(g, new THREE.CylinderGeometry(0.4, 1.2, 7.2, 4), M.steelDark, 0, 3.6, 0);
      addPart(g, new THREE.BoxGeometry(2.6, 0.85, 0.85), M.coreGlow, 0, 7.2, 0);
      break;
    case 'r13_trench_bastion':
      addPart(g, new THREE.BoxGeometry(9.2, 1.8, 4.0), M.concrete, 0, 0.9, 0);
      addPart(g, new THREE.BoxGeometry(6.4, 1.2, 2.2), M.gunmetal, 0, 2.2, 0);
      break;

    // Region 14: Whiteout Bastion
    case 'r14_icebreaker_dock':
      addPart(g, new THREE.BoxGeometry(3.2, 2.2, 8.8), M.vermilion, 0, 1.1, 0);
      addPart(g, new THREE.BoxGeometry(2.4, 2.2, 3.4), M.ivory, 0, 2.8, -1.2);
      break;
    case 'r14_heated_radome':
      addPart(g, new THREE.CylinderGeometry(3.2, 3.8, 1.2, 10), M.concrete, 0, 0.6, 0);
      addPart(g, new THREE.SphereGeometry(2.8, 14, 10), M.ivory, 0, 2.6, 0);
      addPart(g, new THREE.TorusGeometry(2.9, 0.18, 6, 16), M.coreGlow, 0, 1.4, 0, Math.PI / 2, 0, 0);
      break;
    case 'r14_glacier_causeway':
      addPart(g, new THREE.BoxGeometry(11.5, 1.6, 3.2), M.ice, 0, 1.2, 0);
      for (const sx of [-4, 0, 4]) addPart(g, new THREE.BoxGeometry(0.6, 2.6, 3.6), M.steelDark, sx, 1.6, 0);
      break;

    // Region 15: Aurelia Core
    case 'r15_solar_collector': {
      addPart(g, new THREE.CylinderGeometry(1.4, 2.4, 5.0, 8), M.stone, 0, 2.5, 0);
      const sr = addPart(g, new THREE.TorusGeometry(4.2, 0.42, 8, 20), M.solarGold, 0, 5.4, 0, 0.4, 0, 0);
      g.userData.animParts.push({ mesh: sr, spinY: 0.9 });
      break;
    }
    case 'r15_grand_causeway':
      addPart(g, new THREE.BoxGeometry(12.0, 1.4, 6.2), M.stone, 0, 0.7, 0);
      for (const sx of [-4.6, 4.6]) for (const sz of [-2.0, 2.0]) {
        addPart(g, new THREE.CylinderGeometry(0.45, 0.55, 5.4, 8), M.brass, sx, 3.4, sz);
      }
      break;
    case 'r15_sovereign_spire':
    default:
      addPart(g, new THREE.CylinderGeometry(2.2, 4.2, 8.8, 8), M.stone, 0, 4.4, 0);
      addPart(g, new THREE.ConeGeometry(2.4, 4.2, 8), M.solarGold, 0, 10.6, 0);
      addPart(g, new THREE.TorusGeometry(3.4, 0.28, 8, 18), M.brass, 0, 7.2, 0, Math.PI / 2, 0, 0);
      break;
  }
  return g;
}

export function buildPickupModel(kind) {
  const M = getSharedMaterials();
  const g = new THREE.Group();
  const colorMap = {
    weapon:  0xffe04a,
    bomb:    0xff7b29,
    shield:  0x3be8ff,
    special: 0xc97bff,
    life:    0x66ff88,
    relic:   0xffd466,
  };
  const coreMat = new THREE.MeshStandardMaterial({
    color: colorMap[kind] || 0xffe04a,
    emissive: colorMap[kind] || 0xffe04a,
    emissiveIntensity: 0.75,
    roughness: 0.2,
    metalness: 0.6,
  });
  addPart(g, new THREE.OctahedronGeometry(0.75, 0), coreMat, 0, 0, 0);
  addPart(g, new THREE.TorusGeometry(1.02, 0.11, 6, 14), M.ivory, 0, 0, 0, Math.PI / 2, 0, 0);
  return g;
}
