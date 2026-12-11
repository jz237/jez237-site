// Talonfall 2026 graphics: the player's strike craft, an original cranked-delta design with twin engines,
// canted fins and a glazed canopy. Faces -z (up the screen). Wingspan about 3.8 units.
import * as THREE from '../../vendor/three.module.min.js?v=2';

function planform(points, depth, bevel) {
  const sh = new THREE.Shape();
  points.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
  for (let i = points.length - 1; i >= 0; i--) sh.lineTo(-points[i][0], points[i][1]);
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, steps: 1 });
  g.translate(0, 0, -depth / 2);
  g.rotateX(-Math.PI / 2);            // shape +y becomes forward (-z), extrusion becomes height
  return g;
}

export function buildHeroCraft(playerIndex = 0) {
  const accentHex = playerIndex === 0 ? 0xe8482a : 0x2a8fe8;
  const glowHex = playerIndex === 0 ? 0xff9a3a : 0x4ad0ff;
  const hull = new THREE.MeshStandardMaterial({ color: 0xf1f0ea, roughness: 0.28, metalness: 0.35 });
  const accent = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.32, metalness: 0.3 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x23272c, roughness: 0.45, metalness: 0.8 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x0c2a3a, roughness: 0.05, metalness: 0.9, emissive: 0x0a3a55, emissiveIntensity: 0.6 });
  const nozzle = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: glowHex, emissiveIntensity: 3.5, roughness: 0.4 });
  const flameMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(glowHex).multiplyScalar(3.2), transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const lamp = new THREE.MeshBasicMaterial({ color: new THREE.Color(accentHex).multiplyScalar(3), fog: false });

  const g = new THREE.Group();
  const add = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz);
    g.add(m); return m;
  };

  // main wing: cranked delta with a notched trailing edge
  const wing = add(planform([[0.28, 1.05], [0.62, 0.35], [1.2, -0.2], [1.92, -0.7], [1.92, -1.02], [1.15, -0.92], [0.7, -1.2], [0.28, -1.05]], 0.1, 0.035), hull, 0, 0, 0);
  // accent chevrons on the outer panels
  const chevA = add(planform([[1.22, -0.26], [1.9, -0.74], [1.9, -0.9], [1.1, -0.44]], 0.02, 0.01), accent, 0, 0.075, 0);
  const chevB = add(planform([[0.3, -0.72], [0.7, -0.84], [0.7, -1.16], [0.3, -1.03]], 0.02, 0.01), accent, 0, 0.075, 0);
  const tips = [];
  // fuselage spine and nose
  const body = new THREE.CapsuleGeometry(0.33, 1.9, 6, 14); body.rotateX(Math.PI / 2);
  add(body, hull, 0, 0.1, 0.05, 0, 0, 0, 1, 0.78, 1);
  const nose = new THREE.ConeGeometry(0.3, 1.35, 14); nose.rotateX(-Math.PI / 2);
  add(nose, hull, 0, 0.08, -1.75, 0, 0, 0, 1, 0.7, 1);
  add(new THREE.SphereGeometry(0.06, 8, 6), lamp, 0, 0.08, -2.42);
  // canopy
  add(new THREE.SphereGeometry(0.3, 16, 10), glass, 0, 0.3, -0.75, 0, 0, 0, 0.72, 0.58, 2.0);
  add(new THREE.TorusGeometry(0.2, 0.025, 6, 16), dark, 0, 0.27, -0.2, 0.25, 0, 0);
  // intakes
  for (const s of [-1, 1]) {
    add(new THREE.BoxGeometry(0.26, 0.22, 0.7), dark, s * 0.42, 0.05, -0.55, 0, s * -0.08, 0);
    // engines
    const eng = new THREE.CylinderGeometry(0.2, 0.24, 1.25, 14); eng.rotateX(Math.PI / 2);
    add(eng, hull, s * 0.56, 0.06, 0.75);
    const ring = new THREE.CylinderGeometry(0.22, 0.19, 0.2, 14); ring.rotateX(Math.PI / 2);
    add(ring, dark, s * 0.56, 0.06, 1.42);
    const core = new THREE.CircleGeometry(0.16, 14);
    add(core, nozzle, s * 0.56, 0.06, 1.53);
    const flame = new THREE.ConeGeometry(0.15, 1.0, 10); flame.rotateX(Math.PI / 2); flame.translate(0, 0, 0.5);
    const f = add(flame, flameMat, s * 0.56, 0.06, 1.5);
    f.name = 'exhaust'; f.userData.axis = 'z';
    // canted fins
    const fin = planform([[0.0, 0.42], [0.02, -0.35]], 0.05, 0.015);
    const finShape = new THREE.Shape(); finShape.moveTo(-0.45, 0); finShape.lineTo(0.4, 0); finShape.lineTo(0.45, 0.62); finShape.lineTo(0.12, 0.62); finShape.closePath();
    const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1 });
    finGeo.rotateY(Math.PI / 2); finGeo.translate(-0.025, 0, 0);
    add(finGeo, accent, s * 0.78, 0.1, 0.85, 0, 0, s * -0.42);
    fin.dispose();
    // guns and wingtip rails
    const gun = new THREE.CylinderGeometry(0.045, 0.045, 1.0, 8); gun.rotateX(Math.PI / 2);
    add(gun, dark, s * 0.42, -0.02, -1.05);
    const rail = new THREE.CapsuleGeometry(0.06, 0.7, 4, 8); rail.rotateX(Math.PI / 2);
    tips.push(add(rail, dark, s * 1.92, 0.02, -0.82));
    tips.push(add(new THREE.SphereGeometry(0.055, 8, 6), lamp, s * 1.92, 0.02, -1.25));
  }
  // belly ordnance
  const bomb = new THREE.CapsuleGeometry(0.1, 0.55, 4, 8); bomb.rotateX(Math.PI / 2);
  add(bomb, dark, 0, -0.2, 0.1);

  // shield shell
  const shield = add(new THREE.IcosahedronGeometry(2.25, 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 1.1, 1.5), transparent: true, opacity: 0.13, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }), 0, 0, -0.1);
  shield.name = 'shieldMesh'; shield.visible = false;
  const rim = add(new THREE.TorusGeometry(2.25, 0.035, 6, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 2.2, 2.8), transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), 0, 0, -0.1, Math.PI / 2);
  shield.add(rim); rim.position.set(0, 0, 0);

  // crawler kit: track pods that swing out under the hull when the craft drops to the deck
  const gk = new THREE.Group();
  const tread = new THREE.MeshStandardMaterial({ color: 0x151517, roughness: 0.85, metalness: 0.3 });
  const headlamp = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff2c8).multiplyScalar(3), fog: false });
  const gadd = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); gk.add(m); return m; };
  const podShape = new THREE.Shape();
  [[-1.25, -0.28], [1.05, -0.28], [1.3, -0.05], [1.1, 0.2], [-1.1, 0.2], [-1.3, -0.05]].forEach(([z, y], i) => (i ? podShape.lineTo(z, y) : podShape.moveTo(z, y)));
  podShape.closePath();
  const podGeo = new THREE.ExtrudeGeometry(podShape, { depth: 0.42, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 1 });
  podGeo.translate(0, 0, -0.21); podGeo.rotateY(-Math.PI / 2);
  const wheelGeo = new THREE.CylinderGeometry(0.17, 0.17, 0.46, 10); wheelGeo.rotateZ(Math.PI / 2);
  for (const s of [-1, 1]) {
    gadd(podGeo, tread, s * 0.98, -0.42, 0.1);
    gadd(new THREE.BoxGeometry(0.5, 0.12, 2.1), hull, s * 0.98, -0.16, 0.1);
    gadd(new THREE.BoxGeometry(0.52, 0.05, 0.5), accent, s * 0.98, -0.09, -0.6);
    for (let i = 0; i < 5; i++) gadd(wheelGeo, dark, s * 0.98, -0.5, -0.85 + i * 0.47);
    gadd(new THREE.BoxGeometry(0.5, 0.1, 0.3), dark, s * 0.5, -0.3, 0.1);
    gadd(new THREE.SphereGeometry(0.09, 8, 6), headlamp, s * 0.98, -0.3, -1.28);
  }
  gadd(new THREE.BoxGeometry(1.5, 0.14, 0.5), dark, 0, -0.3, 0.6);
  gk.visible = false;
  g.add(gk);
  g.userData.form = { wings: [wing, chevA, chevB], tips: tips.map((m) => ({ m, x: m.position.x })), kit: gk };

  g.scale.setScalar(1.18);
  return g;
}

// morph: 0 = flight, 1 = crawler. Folds the wings in and swings the track pods out.
export function poseCraft(g, morph) {
  const f = g.userData.form;
  if (!f) return;
  const k = morph * morph * (3 - 2 * morph);
  const sx = 1 - 0.6 * k;
  for (const w of f.wings) w.scale.x = sx;
  for (const t of f.tips) t.m.position.x = t.x * sx;
  f.kit.visible = k > 0.03;
  f.kit.scale.set(0.4 + 0.6 * k, Math.max(k, 0.01), 1);
  g.traverse((ch) => { if (ch.name === 'exhaust') ch.visible = k < 0.5; });
}
