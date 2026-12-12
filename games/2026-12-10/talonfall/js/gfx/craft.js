// Talonfall 2026 graphics: the player's strike craft, an original cranked-delta design with twin engines,
// canted fins and a glazed canopy. Faces -z (up the screen). Wingspan about 3.8 units.
// v3: the craft morphs. Its wings fold up, hover pods swing out and a cannon turret rises, turning the
// flyer into a ground prowler. `userData.setMorph(m, turretAngle, time)` drives the whole change (m: 0 flyer, 1 prowler).
import * as THREE from '../../vendor/three.module.min.js?v=16';

import { detailed } from './kit.js?v=16';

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
  const accentHex = playerIndex === 0 ? 0xd62b13 : 0x2a8fe8;
  const glowHex = playerIndex === 0 ? 0xff9a3a : 0x4ad0ff;
  const hull = new THREE.MeshStandardMaterial({ color: 0xe4e6dc, roughness: 0.28, metalness: 0.35 });
  const accent = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.32, metalness: 0.3 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x23272c, roughness: 0.45, metalness: 0.8 });
  detailed(hull, 2.85, 0.92);
  detailed(accent, 3.1, 0.68);
  detailed(dark, 3.4, 0.62);
  const glass = new THREE.MeshStandardMaterial({ color: 0x0c2a3a, roughness: 0.05, metalness: 0.9, emissive: 0x0a3a55, emissiveIntensity: 0.6 });
  const nozzle = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: glowHex, emissiveIntensity: 3.5, roughness: 0.4 });
  // Taper each exhaust to transparent at its tip, with a white-hot throat.
  const flameMat = new THREE.ShaderMaterial({
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    uniforms: { tint: { value: new THREE.Color(glowHex) } },
    vertexShader: `varying float t;
      void main() {
        t = position.z;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
      }`,
    fragmentShader: `varying float t;
      uniform vec3 tint;
      void main() {
        gl_FragColor = vec4(mix(vec3(2.0), tint, smoothstep(0.0,0.38,t)), pow(max(0.0,1.0-t),1.6));
      }`,
  });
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
    put(rail, dark, s * 1.92, 0.02, 0.82);
    put(new THREE.SphereGeometry(0.043, 8, 6), lamp, s * 1.92, 0.02, 0.40);
    // Control surfaces and diagonal squadron bars ride on the folding wing.
    put(planform([[0.88, -0.09], [1.12, -0.28], [1.02, -0.97], [0.88, -1.06]], 0.009, 0.002, s), dark, 0, 0.091);
    put(planform([[1.19, -0.74], [1.78, -0.90], [1.78, -0.96], [1.16, -0.88]], 0.009, 0.002, s), dark, 0, 0.091);
    put(planform([[0.79, 0.1], [0.85, 0.03], [0.85, -1.08], [0.79, -1.11]], 0.01, 0.002, s), accent, 0, 0.091);
    wings.push({ hinge, s });
  }
  // fuselage spine and nose
  const body = new THREE.CapsuleGeometry(0.33, 1.9, 6, 14); body.rotateX(Math.PI / 2);
  add(body, hull, 0, 0.1, 0.05, 0, 0, 0, 1, 0.78, 1);
  const nose = new THREE.ConeGeometry(0.3, 1.35, 14); nose.rotateX(-Math.PI / 2);
  add(nose, hull, 0, 0.08, -1.75, 0, 0, 0, 1, 0.7, 1);
  add(new THREE.SphereGeometry(0.034, 8, 6), lamp, 0, 0.08, -2.42);
  // canopy
  add(new THREE.SphereGeometry(0.3, 16, 10), glass, 0, 0.3, -0.75, 0, 0, 0, 0.81, 0.72, 2.05);
  add(new THREE.TorusGeometry(0.18, 0.018, 6, 24), dark, 0, 0.26, -0.33, 0.25, 0, 0);
  // Framed canopy, a dark anti-glare panel and a raised dorsal fairing.
  add(new THREE.SphereGeometry(0.31, 20, 12), dark, 0, 0.25, -0.77, 0, 0, 0, 0.86, 0.66, 2.14);
  add(new THREE.TorusGeometry(0.218, 0.014, 6, 32), dark, 0, 0.3, -0.55, -0.28, 0, 0, 1.08, 0.97, 1);
  add(new THREE.SphereGeometry(0.19, 16, 8), accent, 0, 0.30, 0.47, 0, 0, 0, 0.74, 0.55, 3.3);
  add(new THREE.CylinderGeometry(0.132, 0.165, 0.14, 20), accent, 0, 0.08, -1.77, -Math.PI / 2, 0, 0, 1, 1, 0.7);
  // intakes
  for (const s of [-1, 1]) {
    add(new THREE.BoxGeometry(0.26, 0.22, 0.7), dark, s * 0.42, 0.05, -0.55, 0, s * -0.08, 0);
    add(new THREE.BoxGeometry(0.31, 0.22, 0.72), hull, s * 0.44, 0.09, -0.46, 0.1, -s * 0.08);
    add(new THREE.BoxGeometry(0.28, 0.04, 0.24), accent, s * 0.43, 0.182, -0.71, 0.1, -s * 0.08);
    // engines
    const eng = new THREE.CylinderGeometry(0.2, 0.24, 1.25, 14); eng.rotateX(Math.PI / 2);
    add(eng, hull, s * 0.56, 0.06, 0.75);
    add(new THREE.CylinderGeometry(0.211, 0.222, 0.29, 20), accent, s * 0.56, 0.06, 0.43, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.237, 0.245, 0.21, 20), dark, s * 0.56, 0.06, 1.18, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.244, 0.248, 0.049, 20), hull, s * 0.56, 0.06, 1.19, Math.PI / 2);
    const ring = new THREE.CylinderGeometry(0.22, 0.19, 0.2, 14); ring.rotateX(Math.PI / 2);
    add(ring, dark, s * 0.56, 0.06, 1.42);
    const core = new THREE.CircleGeometry(0.16, 14);
    add(core, nozzle, s * 0.56, 0.06, 1.53);
    const flame = new THREE.ConeGeometry(0.15, 1.0, 10); flame.rotateX(Math.PI / 2); flame.translate(0, 0, 0.5);
    const f = add(flame, flameMat, s * 0.56, 0.06, 1.5);
    f.name = 'exhaust'; f.userData.axis = 'z';
    // canted fins

    const finShape = new THREE.Shape(); finShape.moveTo(-0.45, 0); finShape.lineTo(0.4, 0); finShape.lineTo(0.45, 0.62); finShape.lineTo(0.12, 0.62); finShape.closePath();
    const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1 });
    finGeo.rotateY(Math.PI / 2); finGeo.translate(-0.025, 0, 0);
    add(finGeo, accent, s * 0.78, 0.1, 0.85, 0, 0, s * -0.42);
    const stripe = new THREE.BoxGeometry(0.076, 0.065, 0.35);
    add(stripe, hull, s * 0.996, 0.58, 0.59, 0, 0, s * -0.42);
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
    pm(new THREE.BoxGeometry(0.45, 0.085, 1.6), accent, 0, 0.2, 0);
    for (const z of [-0.53, 0.53]) pm(new THREE.BoxGeometry(0.48, 0.10, 0.2), dark, 0, 0.2, z);
    for (const z of [-0.16, 0, 0.16]) pm(new THREE.BoxGeometry(0.28, 0.035, 0.07), dark, 0, 0.244, z, -0.3);
    pm(new THREE.BoxGeometry(0.1, 0.14, 1.48), dark, s * 0.26, 0.0, 0);
    pm(new THREE.BoxGeometry(0.03, 0.04, 1.21), hover, s * 0.32, 0.01, 0);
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
  const skirt = new THREE.Mesh(new THREE.RingGeometry(1.59, 1.67, 64), hover.clone());
  skirt.rotation.x = -Math.PI / 2; skirt.position.y = -0.5; skirt.material.opacity = 0.08; prowl.add(skirt);
  // belly ordnance
  const bomb = new THREE.CapsuleGeometry(0.1, 0.55, 4, 8); bomb.rotateX(Math.PI / 2);
  add(bomb, dark, 0, -0.2, 0.1);

  // shield shell
  const shield = add(new THREE.IcosahedronGeometry(2.25, 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.1, 0.8, 1.4), transparent: true, opacity: 0.024, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }), 0, 0, -0.1);
  shield.name = 'shieldMesh'; shield.visible = false;
  const rim = add(new THREE.TorusGeometry(2.25, 0.035, 6, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.45, 1.9, 2.6), transparent: true, opacity: 0.52, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), 0, 0, -0.1, Math.PI / 2);
  shield.add(rim); rim.position.set(0, 0, 0);

  g.userData.setShield = (charge, protectedNow, time, reducedFlash) => {
    shield.visible = charge > 0 || protectedNow;
    const pulse = protectedNow ? (reducedFlash ? 0.6 : 0.65 + 0.35 * Math.sin(time * 9)) : 0;
    shield.material.opacity = 0.018 + pulse * 0.06;
    rim.material.opacity = 0.36 + Math.min(3, charge) * 0.06 + pulse * 0.42;
    rim.scale.setScalar(1 + pulse * 0.11);
    rim.material.color.setHex(protectedNow ? 0xffca48 : 0x5adfff).multiplyScalar(2.5);
  };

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

  // Flight variants share the Kestrel spine. Build their outer panels only in the hangar and arcade.
  let variants;
  g.userData.setWing = index => {
    if (!variants) {
      const swift = new THREE.Group(), manta = new THREE.Group();
      variants = [null,swift,manta];
      g.add(swift,manta);
      for (const s of [-1,1]) {
        const panel = (points, mat, depth, height) =>
          add(planform(points, depth, depth*.15, s), mat, 0, height, 0);
        swift.add(panel([[.19,1.54],[1.01,.76],[.93,.59],[.2,.94]], hull,.06,.1));
        swift.add(panel([[.74,.98],[1.01,.76],[.93,.59],[.69,.72]], accent,.016,.149));
        swift.add(add(new THREE.CapsuleGeometry(.052,1.46,4,10),accent,s*.28,.2,.86,Math.PI/2));
        swift.add(add(new THREE.SphereGeometry(.058,10,8),nozzle,s*.28,.2,1.61));
        manta.add(panel([[.43,1.13],[1.35,.48],[2.11,-.28],[2.13,-1.2],[1.32,-1.4],[.48,-.97]],hull,.095,-.048));
        manta.add(panel([[.66,.99],[1.34,.48],[2.1,-.29],[2.1,-.54],[1.28,.23]], accent,.026,.031));
        manta.add(panel([[.82,-1.06],[1.51,-1.16],[2.1,-1.09],[2.09,-1.22],[1.38,-1.36]],dark,.021,.026));
        manta.add(add(new THREE.CapsuleGeometry(.13,1.14,4,12),accent,s*2.11,.035,.63,Math.PI/2));
        manta.add(add(new THREE.CylinderGeometry(.165,.14,.33,14),dark,s*2.11,.035,1.22,Math.PI/2));
        manta.add(add(new THREE.CircleGeometry(.125,14),nozzle,s*2.11,.035,1.39));
        manta.add(add(new THREE.BoxGeometry(.047,.035,.58),lamp,s*2.11,.163,.63));
      }
    }
    variants[1].visible = index === 1;
    variants[2].visible = index === 2;
    for (const {hinge,s} of wings) hinge.rotation.y = index === 1 ? -s*.42 : 0;
  };
  let badge, sub, wheels;
  g.userData.landingGear = amount => {
    if(!wheels&&amount>0){
      wheels=new THREE.Group();g.add(wheels);
      for(const s of [-1,0,1]){
        const z=s?.61:-1.19;
        wheels.add(add(new THREE.CylinderGeometry(.032,.048,.39,8),hull,s*.62,-.23,z));
        wheels.add(add(new THREE.CylinderGeometry(.13,.13,.113,12),dark,s*.62,-.42,z,0,0,Math.PI/2));
        wheels.add(add(new THREE.CylinderGeometry(.059,.059,.12,10),hull,s*.62,-.42,z,0,0,Math.PI/2));
      }
    }
    if(wheels){wheels.visible=amount>.01;wheels.scale.y=Math.max(.01,amount);}
  };
  g.userData.dress = (finish=0, insignia=0) => {
    hull.metalness=[.35,.83,.61][finish]; hull.roughness=finish?.19:.28;
    hull.color.setHex([0xe4e6dc,0x97abbc,0x333c56][finish]);
    if (!badge) {
      badge=[];
      for(const s of [-1,1]){
        const panel=new THREE.Group();
        for(let i=0;i<3;i++)panel.add(add(new THREE.BoxGeometry(.068,.022,.23),lamp,s*(1.23+i*.135),.109,.603+i*.073,0,s*.42));
        const star=add(new THREE.OctahedronGeometry(.144),lamp,s*1.35,.109,.63,0,0,0,1,.12,1.42);
        badge.push({panel,star});g.add(panel);
      }
    }
    for(const o of badge){o.panel.visible=insignia===1;o.star.visible=insignia===2;}
  };
  g.userData.dive = amount => {
    if(!sub && amount>0){
      sub=new THREE.Group();g.add(sub);
      for(const s of [-1,1]){
        sub.add(add(new THREE.CapsuleGeometry(.31,2.1,4,10),dark,1.15*s,.06,0,Math.PI/2));
        sub.add(add(new THREE.TorusGeometry(.32,.055,8,20),accent,1.15*s,.06,.54));
        sub.add(add(new THREE.TorusGeometry(.37,.08,8,24),hull,1.15*s,.06,1.35));
        sub.add(add(new THREE.TorusGeometry(.28,.054,8,24),nozzle,1.15*s,.06,1.37));
        sub.add(add(new THREE.SphereGeometry(.13,8,6),lamp,s*1.15,.05,-1.29));
      }
      sub.add(add(new THREE.SphereGeometry(.68,16,12),glass,0,.22,-.38,0,0,0,.9,.85,1.62));
      sub.add(add(new THREE.TorusGeometry(.6,.04,8,24),hull,0,.22,-.38));
    }
    if(sub){sub.visible=amount>.01;sub.scale.setScalar(Math.max(.001,amount));}
    for(const w of wings)w.hinge.rotation.z=-w.s*amount*.96;
  };
  g.userData.paint = (color, engine) => {
    accent.color.setHex(color); lamp.color.setHex(color).multiplyScalar(3);
    nozzle.emissive.setHex(engine); flameMat.uniforms.tint.value.setHex(engine);
  };
  g.scale.setScalar(1.18);
  return g;
}

// The hangar uses the same hinged model and environment reflections as a sortie.
// Its camera and lights never affect the playfield, replay or photo mode.
export function createShowcase(renderer, post, flightScene) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const ship = buildHeroCraft();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const slot = document.getElementById('model-frame');
  const artwork = new THREE.TextureLoader().load(new URL('../../assets/aurelia.webp', import.meta.url).href, () => {
    artwork.colorSpace = THREE.SRGBColorSpace;
    scene.background = artwork;
  });
  scene.background = new THREE.Color(0x19384d);
  const key = new THREE.DirectionalLight(0xffd8a1, 2.2);
  key.position.set(2, 3, 1.4);
  const fill = new THREE.DirectionalLight(0xbbe6ff, 1.25);
  fill.position.set(-4, 1, -2);
  scene.add(ship, key, fill, new THREE.HemisphereLight(0xb5d6ff, 0x3b578d, 0.92));
  let time = 0, morph = 0;
  return (dt, target) => {
    if (!reduced.matches) time += dt;
    morph += (target - morph) * Math.min(1, reduced.matches ? 1 : dt * 6);
    const rect = slot.getBoundingClientRect();
    const width = renderer.domElement.clientWidth, height = renderer.domElement.clientHeight;
    if (!width || !height) return;
    const aspect = width / height;
    if (artwork.image) {
      const scale = aspect * artwork.image.height / artwork.image.width;
      artwork.repeat.set(Math.min(1, scale), Math.min(1, 1 / scale));
      artwork.offset.set((1 - artwork.repeat.x) * 0.73, (1 - artwork.repeat.y) * 0.76);
    }
    scene.environment = flightScene.environment;
    scene.environmentIntensity = 0.45;
    const orbit = 0.90 + 0.23 * Math.sin(time * 0.47);
    const pitch = 0.36 + 0.08 * Math.sin(time * 0.67) + morph * 0.13;
    const size = Math.max(1, Math.min(rect.width, rect.height * 1.36));
    const distance = (5.95 + 0.38 * morph) * height / (2 * Math.tan(Math.PI * 32 / 360) * size);
    camera.position.set(-Math.sin(orbit) * Math.cos(pitch), Math.sin(pitch), -Math.cos(orbit) * Math.cos(pitch)).multiplyScalar(distance);
    camera.lookAt(0, 0, 0);
    camera.setViewOffset(width, height, (width - rect.width) / 2 - rect.left, (height - rect.height) / 2 - rect.top, width, height);
    ship.rotation.z = (0.24 + 0.12 * Math.sin(time * 0.76)) * (1 - morph);
    ship.position.y = Math.sin(time * 1.4) * 0.07 - 0.17 * morph;
    ship.userData.setMorph(morph, Math.sin(time * 0.8) * 0.42, time);
    renderer.setRenderTarget(post.target);
    renderer.render(scene, camera);
    post.resolveTitle();
  };
}
