// Talonfall 2026 graphics: the player's strike craft, an original cranked-delta design with twin engines,
// canted fins and a glazed canopy. Faces -z (up the screen). Wingspan about 3.8 units.
// v3: the craft morphs. Its wings fold up, hover pods swing out and a cannon turret rises, turning the
// flyer into a ground prowler. `userData.setMorph(m, turretAngle, time)` drives the whole change (m: 0 flyer, 1 prowler).
import * as THREE from '../../vendor/three.module.min.js?v=10';

function planform(points, depth, bevel, half = 0) {
  const sh = new THREE.Shape();
  if (half) {
    // one wing only (half = +1 right, -1 left), closed along the root chord
    points.forEach(([x, y], i) => (i ? sh.lineTo(x * half, y) : sh.moveTo(x * half, y)));
  } else {
    points.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
    for (let i = points.length - 1; i >= 0; i--) sh.lineTo(-points[i][0], points[i][1]);
  }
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

  // centre section of the wing stays fixed; the outer panels are hinged and fold up for the prowler
  add(planform([[0.28, 1.05], [0.62, 0.35], [0.62, -1.14], [0.28, -1.05]], 0.1, 0.035), hull, 0, 0, 0);
  add(planform([[0.3, -0.72], [0.6, -0.82], [0.6, -1.12], [0.3, -1.03]], 0.02, 0.01), accent, 0, 0.075, 0);
  const wings = [];
  for (const s of [-1, 1]) {
    const hinge = new THREE.Group(); hinge.position.set(s * 0.62, 0, 0); g.add(hinge);
    const put = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x - s * 0.62, y, z); hinge.add(m); return m; };
    put(planform([[0.62, 0.35], [1.2, -0.2], [1.92, -0.7], [1.92, -1.02], [1.15, -0.92], [0.7, -1.2], [0.62, -1.14]], 0.1, 0.035, s), hull);
    put(planform([[1.22, -0.26], [1.9, -0.74], [1.9, -0.9], [1.1, -0.44]], 0.02, 0.01, s), accent, 0, 0.075, 0);
    const rail = new THREE.CapsuleGeometry(0.06, 0.7, 4, 8); rail.rotateX(Math.PI / 2);
    put(rail, dark, s * 1.92, 0.02, -0.82);
    put(new THREE.SphereGeometry(0.055, 8, 6), lamp, s * 1.92, 0.02, -1.25);
    wings.push({ hinge, s });
  }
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
  }

  // ---- prowler parts: hover pods on swing arms, a skirt of light and a twin-barrel turret ----
  const prowl = new THREE.Group(); g.add(prowl);
  const hover = new THREE.MeshBasicMaterial({ color: new THREE.Color(glowHex).multiplyScalar(2.6), transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide });
  const pods = [];
  for (const s of [-1, 1]) {
    const pod = new THREE.Group(); prowl.add(pod);
    const pm = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); pod.add(m); return m; };
    const shell = new THREE.CapsuleGeometry(0.3, 1.9, 5, 12); shell.rotateX(Math.PI / 2);
    pm(shell, hull, 0, 0, 0).scale.set(1, 0.72, 1);
    pm(new THREE.BoxGeometry(0.5, 0.12, 1.5), accent, 0, 0.2, 0);
    pm(new THREE.BoxGeometry(0.62, 0.1, 0.5), dark, -s * 0.42, 0.05, 0.3);          // swing arm
    pm(new THREE.BoxGeometry(0.62, 0.1, 0.4), dark, -s * 0.42, 0.05, -0.6);
    for (const z of [-0.7, 0, 0.7]) pm(new THREE.CylinderGeometry(0.2, 0.26, 0.12, 12), dark, 0, -0.24, z);
    for (const z of [-0.7, 0, 0.7]) { const d = pm(new THREE.CircleGeometry(0.2, 12), hover, 0, -0.31, z, Math.PI / 2); d.name = 'hoverGlow'; }
    pm(new THREE.SphereGeometry(0.07, 8, 6), lamp, 0, 0.1, -1.22);
    pods.push({ pod, s });
  }
  const turret = new THREE.Group(); turret.position.set(0, 0.42, 0.25); prowl.add(turret);
  {
    const tm = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); turret.add(m); return m; };
    tm(new THREE.CylinderGeometry(0.5, 0.6, 0.26, 14), dark, 0, 0, 0);
    tm(new THREE.SphereGeometry(0.44, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), accent, 0, 0.1, 0);
    for (const s of [-1, 1]) {
      const barrel = new THREE.CylinderGeometry(0.07, 0.085, 1.7, 8); barrel.rotateX(Math.PI / 2);
      tm(barrel, dark, s * 0.2, 0.2, -1.0);
      tm(new THREE.SphereGeometry(0.075, 8, 6), lamp, s * 0.2, 0.2, -1.86);
    }
    tm(new THREE.BoxGeometry(0.64, 0.2, 0.5), hull, 0, 0.2, -0.28);
  }
  const skirt = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.9, 36), hover.clone());
  skirt.rotation.x = -Math.PI / 2; skirt.position.y = -0.5; skirt.material.opacity = 0.35; prowl.add(skirt);
  // belly ordnance
  const bomb = new THREE.CapsuleGeometry(0.1, 0.55, 4, 8); bomb.rotateX(Math.PI / 2);
  add(bomb, dark, 0, -0.2, 0.1);

  // shield shell
  const shield = add(new THREE.IcosahedronGeometry(2.25, 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 1.1, 1.5), transparent: true, opacity: 0.13, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }), 0, 0, -0.1);
  shield.name = 'shieldMesh'; shield.visible = false;
  const rim = add(new THREE.TorusGeometry(2.25, 0.035, 6, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 2.2, 2.8), transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), 0, 0, -0.1, Math.PI / 2);
  shield.add(rim); rim.position.set(0, 0, 0);

  const flames = g.children.filter((c) => c.name === 'exhaust');
  g.userData.setMorph = (m, turretAngle = 0, time = 0) => {
    const fold = m * 1.32;
    for (const w of wings) w.hinge.rotation.z = w.s * fold;
    prowl.visible = m > 0.02;
    const k = Math.max(0.001, m);
    for (const p of pods) {
      p.pod.position.set(p.s * (0.5 + 0.72 * m), -0.12 - 0.22 * m, 0.1);
      p.pod.scale.setScalar(0.25 + 0.75 * k);
    }
    turret.scale.setScalar(k);
    turret.rotation.y = -turretAngle;
    skirt.scale.setScalar(k * (1 + Math.sin(time * 9) * 0.05));
    for (const f of flames) f.visible = m < 0.9;
  };
  g.userData.setMorph(0);

  g.scale.setScalar(1.18);
  return g;
}
