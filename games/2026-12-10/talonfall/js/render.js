// Talonfall 2026 renderer (v2). Ties together the streamed terrain, sky and weather, GPU particles and the
// HDR post pipeline, and draws the sim's entities. The sim never depends on anything in here.
import * as THREE from '../vendor/three.module.min.js?v=21';
import { PLAYFIELD, SHOT_THEMES } from './config.js?v=21';
import { buildAirModelV2, buildGroundModelV2, buildPickupModelV2, buildDroneModel, buildSalvageModel, GROUND_TYPES_V2 } from './gfx/units.js?v=21';
import { buildLandmarkV2 } from './gfx/landmarks.js?v=21';
import { buildBossModelV2 } from './gfx/bosses.js?v=21';
import { makeNoiseTextures, makeSpriteAtlas, clamp, lerp } from './gfx/util.js?v=21';
import { LOOKS } from './gfx/looks.js?v=21';
import { createTerrain } from './gfx/terrain.js?v=21';
import { createFX } from './gfx/fx.js?v=21';
import { createSky } from './gfx/sky.js?v=21';
import { createMega } from './gfx/mega.js?v=21';
import { createPost } from './gfx/post.js?v=21';
import { buildHeroCraft, createShowcase } from './gfx/craft.js?v=21';

import { createFlight } from './gfx/flight.js?v=21';
import { setGlowCount, glowBegin, glowAdd, glowEnd } from './gfx/glow.js?v=21';

const NUM = ['cloudLow', 'cloudHigh', 'cloudShadow', 'rain', 'snowfall', 'ash', 'embers', 'dust', 'mist', 'lightning', 'aurora', 'eclipse', 'beams',
  'exposure', 'contrast', 'saturation', 'bloom', 'haze', 'vignette', 'fogDensity', 'ambient'];
const AIR_SIZE = { warden: 2.4, gunship: 1.5, minelayer: 1.4, splitter: 1.2, shutter: 1.2, mirror: 1.1, missile: 0.5, escort: 0.8 };

export function createRenderer(canvas, opts = {}) {
  const isPhone = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent || '') || Math.min(window.innerWidth, window.innerHeight) < 620;
  const qualityTier = opts.qualityTier || (isPhone ? 'mobile' : 'high');
  const HI = qualityTier === 'high';

  setGlowCount(HI ? 14 : 6);            // v5.4: how many glowing things can light the scene at once
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.info.autoReset = true;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 16 / 9, 1, 1200);
  const fitCam = new THREE.PerspectiveCamera(40, 16 / 9, 1, 1200);
  scene.fog = new THREE.FogExp2(0xb9dbe8, 0.004);

  const tex = makeNoiseTextures(256);
  const atlas = makeSpriteAtlas(HI ? 256 : 128);
  const post = createPost(renderer, qualityTier, tex.noise);

  // ---- lights ----
  const sun = new THREE.DirectionalLight(0xffffff, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(HI ? 4096 : 1024, HI ? 4096 : 1024);
  const sc = sun.shadow.camera;
  sc.left = -64; sc.right = 64; sc.top = 64; sc.bottom = -64; sc.near = 10; sc.far = 320;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.5;
  scene.add(sun); scene.add(sun.target);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
  scene.add(hemi);
  // the craft's headlamp: only lit inside the enclosed stages (it is always in the scene, so the light count never changes)
  const lamp = new THREE.SpotLight(0xfff2dc, 0, 80, 0.62, 0.75, 1.6);
  scene.add(lamp); scene.add(lamp.target);
  let stage = { type: null, k: 0, tunnel: 0, cave: 0, hall: 0, sky: 0, enc: 0 };   // refreshed every frame from terrain.stageMix()

  const terrain = createTerrain({ scene, tier: qualityTier, tex });
  const groundY = (x, sz) => { const g = terrain.groundAt(x, sz); return Math.max(g.h, g.w); };
  const action = new THREE.Group();
  scene.add(action);
  const flight = createFlight(scene, action, camera);
  const fx = createFX({ scene: action, tier: qualityTier, atlas, groundAt: terrain.groundAt });
  const sky = createSky({ scene, tier: qualityTier, tex, fxShared: fx.shared });
  const mega = createMega(scene, fx.shared, qualityTier);   // v5.5: distant megastructures

  const pmrem = new THREE.PMREMGenerator(renderer);
  let envRT = null, envRegion = -1;

  // ---- players, sights ----
  const showKestrel = createShowcase(renderer, post, scene);
  const playerMeshes = [buildHeroCraft(0), buildHeroCraft(1)];
  const bombSights = [], dropLines = [];
  const shadowify = (root, receive = false) => root.traverse((o) => {
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    const solid = mats.every((m) => !m.transparent);
    o.castShadow = solid; o.receiveShadow = receive && solid;
  });
  for (let i = 0; i < 2; i++) {
    playerMeshes[i].visible = false;
    shadowify(playerMeshes[i]);
    action.add(playerMeshes[i]);

    const sg = new THREE.Group();
    const ringMat = (color, order) => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, depthTest: false, depthWrite: false, fog: false });
    const halo = new THREE.Mesh(new THREE.RingGeometry(1.46, 2.09, 48), ringMat(0x05060a)); halo.material.opacity = 0.92;
    halo.rotation.x = -Math.PI / 2; halo.renderOrder = 94; sg.add(halo);
    const outer = new THREE.Mesh(new THREE.RingGeometry(1.67, 1.88, 48), ringMat(0xffffff));
    outer.rotation.x = -Math.PI / 2; outer.position.y = 0.04; outer.renderOrder = 95; outer.name = 'outerRing'; sg.add(outer);
    for (let k = 0; k < 4; k++) { // corner ticks
      const tick = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.75), ringMat(0xffffff));
      tick.rotation.x = -Math.PI / 2; tick.rotation.z = k * Math.PI / 2;
      tick.position.set(Math.sin(k * Math.PI / 2) * 2.55, 0.05, Math.cos(k * Math.PI / 2) * 2.55);
      tick.renderOrder = 95; tick.name = 'tick'; sg.add(tick);
    }
    const dot = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.36, 4), ringMat(0xff2820));
    dot.rotation.x = -Math.PI / 2; dot.position.y = 0.06; dot.renderOrder = 96; dot.name = 'innerDot'; sg.add(dot);
    sg.visible = false; action.add(sg); bombSights.push(sg);

    const lGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const line = new THREE.Line(lGeo, new THREE.LineBasicMaterial({ color: 0xfff0b5, transparent: true, opacity: 0.38, depthTest: false, fog: false }));
    line.renderOrder = 93; line.visible = false; line.frustumCulled = false; action.add(line); dropLines.push(line);
  }

  // Prowler locator: a thin ring drawn over everything, so the craft is never lost behind deck structures
  const prowlRings = [];
  for (let i = 0; i < 2; i++) {
    const g = new THREE.Group();
    const mk = (r0, r1, color, op, order) => {
      const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 6), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: op, depthTest: false, depthWrite: false, fog: false }));
      m.rotation.x = -Math.PI / 2; m.renderOrder = order; g.add(m); return m;
    };
    mk(2.15, 2.75, 0x05060a, 0.7, 90);
    mk(2.3, 2.6, i === 0 ? 0x5ce8ff : 0xffb23c, 0.95, 91);
    g.visible = false; action.add(g); prowlRings.push(g);
  }

  // ---- form gates and the boss-core side marker ----
  const gateMap = new Map();
  function buildGate(kind) {
    const g = new THREE.Group();
    const glow = (geo, color, op, order = 60) => {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
      m.userData.pulse = op; m.renderOrder = order; g.add(m); return m;
    };
    if (kind === 'beam') {
      // a barrier at flying height: pass underneath as the prowler
      const bar = glow(new THREE.BoxGeometry(64, 0.22, 0.3), new THREE.Color(3.2, 0.9, 0.3), 0.95); bar.position.y = PLAYFIELD.CRAFT_Y;
      const halo = glow(new THREE.BoxGeometry(64, 1.5, 0.08), new THREE.Color(1.6, 0.4, 0.1), 0.35); halo.position.y = PLAYFIELD.CRAFT_Y;
      for (const sx of [-1, 1]) {
        const py = new THREE.Mesh(new THREE.BoxGeometry(0.9, PLAYFIELD.CRAFT_Y + 1.2, 0.9), new THREE.MeshStandardMaterial({ color: 0x30343a, roughness: 0.5, metalness: 0.7 }));
        py.position.set(sx * 17.6, (PLAYFIELD.CRAFT_Y + 1.2) / 2, 0); g.add(py);
        const cap = glow(new THREE.SphereGeometry(0.7, 10, 8), new THREE.Color(3.4, 1.2, 0.4), 0.9); cap.position.set(sx * 17.6, PLAYFIELD.CRAFT_Y, 0);
      }
    } else {
      // live deck plating: cross it in the air
      const strip = glow(new THREE.PlaneGeometry(64, 4), new THREE.Color(0.5, 1.6, 3.2), 0.5, 20); strip.rotation.x = -Math.PI / 2; strip.position.y = 1.2; strip.material.depthTest = false;
      for (const dz of [-2, 2]) { const edge = glow(new THREE.PlaneGeometry(64, 0.25), new THREE.Color(1.2, 3.0, 3.6), 0.95, 21); edge.rotation.x = -Math.PI / 2; edge.position.set(0, 1.25, dz); edge.material.depthTest = false; }
      for (let k = -4; k <= 4; k++) { const arc = glow(new THREE.PlaneGeometry(0.12, 3.6), new THREE.Color(2.4, 3.2, 3.6), 0.8, 21); arc.rotation.x = -Math.PI / 2; arc.rotation.z = (k % 2 ? 0.5 : -0.5); arc.position.set(k * 4, 1.26, 0); arc.material.depthTest = false; }
    }
    return g;
  }
  const coreRing = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.18, 8), new THREE.MeshBasicMaterial({ color: 0x5ce8ff, transparent: true, opacity: 0.8, depthTest: false, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  coreRing.rotation.x = -Math.PI / 2; coreRing.renderOrder = 92; coreRing.visible = false; action.add(coreRing);

  // rockfall marker and boulder
  const rockPool = [];
  const rockGeo = new THREE.IcosahedronGeometry(1.7, 1), rockMat = new THREE.MeshStandardMaterial({ color: 0x3a3430, roughness: 0.95, metalness: 0, flatShading: true });
  function makeRock() {
    const g = new THREE.Group();
    const flat = (geo, color, op, order) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthTest: false, depthWrite: false, fog: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.renderOrder = order; g.add(m); return m; };
    g.userData.fill = flat(new THREE.CircleGeometry(1, 28), new THREE.Color(1.6, 0.5, 0.1), 0.3, 86);
    g.userData.ring = flat(new THREE.RingGeometry(0.9, 1.0, 36), new THREE.Color(2.6, 1.2, 0.2), 0.9, 87);
    flat(new THREE.RingGeometry(1.0, 1.1, 36), 0x05060a, 0.7, 86).scale.setScalar(2.3);
    const rock = new THREE.Mesh(rockGeo, rockMat); rock.castShadow = true; g.userData.rock = rock; g.add(rock);
    g.visible = false; action.add(g);
    return g;
  }
  const floatMat = new THREE.MeshStandardMaterial({ color: 0x2b3238, roughness: 0.55, metalness: 0.6 });
  const floatGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.2, 2.8), fog: false });
  // a pontoon: the fallback for a land machine that has moved off its footing
  function makeFloat(r) {
    const g = new THREE.Group();
    const slab = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.82, 0.5, 8), floatMat); slab.castShadow = true; g.add(slab);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.6, r * 0.5, 0.16, 8), floatGlow); ring.position.y = -0.3; g.add(ring);
    g.position.y = -0.2;
    return g;
  }

  // ---- entity maps ----
  const airMap = new Map(), groundMap = new Map(), pickupMap = new Map(), landmarkMap = new Map(), salvageMap = new Map();
  const droneMeshes = [[buildDroneModel(0), buildDroneModel(0)], [buildDroneModel(1), buildDroneModel(1)]];
  for (const pair of droneMeshes) for (const d of pair) { d.visible = false; d.scale.setScalar(1.25); action.add(d); }
  const deckY = [0, 0];            // smoothed deck height under each player (the prowler rides it)
  let bossMesh = null, bossMeshId = null, bossSink = 0;

  // ---- instanced projectiles ----
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler();
  const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  const inst = (geo, mat, cap, order) => { const m = new THREE.InstancedMesh(geo, mat, cap); m.frustumCulled = false; m.renderOrder = order; m.count = 0; action.add(m); return m; };

  const pBulletGeo = new THREE.CapsuleGeometry(0.12, 1.7, 3, 8); pBulletGeo.rotateX(Math.PI / 2);
  const pBulletMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 3.0, 1.7), fog: false });
  const pBullets = inst(pBulletGeo, pBulletMat, 220, 23);
  // prowler cannon rounds: short cyan-white bolts along the deck
  const gShotGeo = new THREE.CapsuleGeometry(0.16, 1.5, 3, 8); gShotGeo.rotateX(Math.PI / 2);
  const gShotMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 3.2, 3.6), fog: false });
  const gShots = inst(gShotGeo, gShotMat, 96, 23);
  // seeker missiles
  const mslGeo = new THREE.ConeGeometry(0.2, 1.3, 8); mslGeo.rotateX(-Math.PI / 2);
  const mslMat = new THREE.MeshStandardMaterial({ color: 0xf2f4f8, roughness: 0.3, metalness: 0.6, emissive: 0xff8a2a, emissiveIntensity: 1.4 });
  const msls = inst(mslGeo, mslMat, 32, 22);
  const OD_COL = new THREE.Color(1.4, 3.4, 3.8), GUN_COL = new THREE.Color(3.4, 3.0, 1.7);

  let shotTheme = SHOT_THEMES.standard;
  const shotGeo = new THREE.SphereGeometry(1, 14, 10);
  const shotMat = (order) => new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false });
  const sHaloMat = shotMat(), sMidMat = shotMat(), sCoreMat = shotMat();
  const sHalo = inst(shotGeo, sHaloMat, 320, 100), sMid = inst(shotGeo, sMidMat, 320, 101), sCore = inst(shotGeo, sCoreMat, 320, 102);
  const shotGlow = new THREE.Color();
  function applyShotTheme() {
    sHaloMat.color.setHex(shotTheme.halo);
    // only mildly over-bright: a hotter colour bleaches toward white and loses the reserved hue
    sMidMat.color.setHex(shotTheme.mid).multiplyScalar(1.25);
    shotGlow.setHex(shotTheme.mid);
    sCoreMat.color.setHex(shotTheme.core).multiplyScalar(1.9);
  }
  applyShotTheme();

  const bombGeo = new THREE.CapsuleGeometry(0.22, 0.6, 4, 8);
  const bombMat = new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xff7722, emissiveIntensity: 2.2, roughness: 0.3 });
  const bombPool = [];
  const mineGeo = new THREE.OctahedronGeometry(0.7, 0);
  const mineMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.25, 0.8), fog: false });
  const mineHaloMat = new THREE.MeshBasicMaterial({ color: 0x0b0310, fog: false, side: THREE.BackSide });
  const minePool = [];

  const visual = {
    cinematic: true, reducedFlash: false, screenShake: true, colorblind: false,
    photoMode: false, photoYaw: 0.45, photoPitch: 0.62, photoDist: 38,
    shakeMag: 0, flashMag: 0, hurt: 0, time: 0, cutsceneCam: null,
  };

  // Options > Graphics: 'auto' starts at full resolution and main.js lowers it if frames run long.
  const QUALITY_SCALE = { auto: 1, high: 1, medium: 0.8, low: 0.62 };
  let quality = 'auto', resScale = 1, lastW = window.innerWidth, lastH = window.innerHeight;
  function setResolutionScale(k) {
    k = Math.max(0.5, Math.min(1, k));
    if (Math.abs(k - resScale) < 0.01) return;
    resScale = k;
    resize(lastW, lastH);
  }
  function setOptions(o = {}) {
    if (o.quality !== undefined && QUALITY_SCALE[o.quality] && o.quality !== quality) {
      quality = o.quality;
      setResolutionScale(QUALITY_SCALE[quality]);
    }
    if (o.cinematic !== undefined) visual.cinematic = !!o.cinematic;
    if (o.reducedFlash !== undefined) visual.reducedFlash = !!o.reducedFlash;
    if (o.screenShake !== undefined) visual.screenShake = !!o.screenShake;
    if (o.colorblind !== undefined) {
      visual.colorblind = !!o.colorblind;
      shotTheme = visual.colorblind ? SHOT_THEMES.colorblind : SHOT_THEMES.standard;
      applyShotTheme();
    }
  }

  // ---- camera fit: the whole playfield (at flying height) must be on screen at any aspect ratio ----
  const camBase = { pos: new THREE.Vector3(0, 60, 30), tz: -3 };
  const _v = new THREE.Vector3();
  function fits(d, tz, pitch, aspect, fov) {
    fitCam.fov = fov; fitCam.aspect = aspect; fitCam.updateProjectionMatrix();
    fitCam.position.set(0, d * Math.sin(pitch), tz + d * Math.cos(pitch));
    fitCam.lookAt(0, 0, tz); fitCam.updateMatrixWorld(true);
    const X = PLAYFIELD.HALF_W + 1.3;
    for (const [x, z] of [[X, PLAYFIELD.Z_TOP], [-X, PLAYFIELD.Z_TOP], [X, PLAYFIELD.PLAYER_Z_MAX + 2.2], [-X, PLAYFIELD.PLAYER_Z_MAX + 2.2]]) {
      _v.set(x, PLAYFIELD.CRAFT_Y, z).project(fitCam);
      if (Math.abs(_v.x) > 0.985 || _v.y > 0.93 || _v.y < -0.97) return false;
    }
    return true;
  }
  function resize(w, h) {
    const width = Math.max(2, Math.floor(w)), height = Math.max(2, Math.floor(h));
    lastW = width; lastH = height;
    const dpr = Math.min(window.devicePixelRatio || 1, HI ? 2.0 : 1.6) * resScale;
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    post.setSize(Math.floor(width * dpr), Math.floor(height * dpr));
    const aspect = width / height;
    const fov = aspect < 0.8 ? 46 : 40;
    const pitch = THREE.MathUtils.degToRad(aspect < 0.8 ? 70 : 62);
    let best = null;
    for (let tz = -9; tz <= 3; tz += 0.5) {
      let lo = 20, hi = 600;
      for (let it = 0; it < 24; it++) { const d = (lo + hi) / 2; if (fits(d, tz, pitch, aspect, fov)) hi = d; else lo = d; }
      if (!best || hi < best.d) best = { d: hi, tz };
    }
    camera.fov = fov; camera.aspect = aspect; camera.updateProjectionMatrix();
    camBase.pos.set(0, best.d * Math.sin(pitch), best.tz + best.d * Math.cos(pitch));
    camBase.tz = best.tz;
    // v3.4 camera rigs: the same fit solved for a range of pitches, so the angle can change during play
    // and the whole playfield still fits at zoom 1.
    rig.fov = fov; rig.aspect = aspect; rig.basePitch = aspect < 0.8 ? 70 : 62; rig.fits = [];
    for (let deg = 44; deg <= 80; deg += 4) {
      const pr = THREE.MathUtils.degToRad(deg);
      let b2 = null;
      for (let tz = -9; tz <= 3; tz += 1) {
        let lo = 20, hi = 600;
        for (let it = 0; it < 18; it++) { const d = (lo + hi) / 2; if (fits(d, tz, pr, aspect, fov)) hi = d; else lo = d; }
        if (!b2 || hi < b2.d) b2 = { d: hi, tz };
      }
      rig.fits.push({ deg, d: b2.d, tz: b2.tz });
    }
  }
  const rig = { fits: [], fov: 40, aspect: 16 / 9, basePitch: 62, pitch: 62, zoom: 1, follow: 0, roll: 0, fovAdd: 0, region: 0, introT: 0, punch: 0, stage: null, stageT: 0 };
  function rigFit(deg) {
    const f = rig.fits;
    if (!f.length) return null;
    const c = Math.max(f[0].deg, Math.min(f[f.length - 1].deg, deg));
    const i = Math.min(f.length - 2, Math.floor((c - f[0].deg) / 4)), t = (c - f[i].deg) / 4;
    return { d: f[i].d + (f[i + 1].d - f[i].d) * t, tz: f[i].tz + (f[i + 1].tz - f[i].tz) * t, deg: c };
  }
  // What the camera wants right now: the region's landform sets the angle, the craft's form and the fight set the zoom.
  const FORM_CAM = { deck: 0, canyon: -8, sea: -3, atoll: 2, city: 7, flood: 5, void: -5 };
  function updateRig(state, dt) {
    const p = state.players[0];
    if (state.region !== rig.region) { rig.region = state.region; rig.introT = 4.5; }
    rig.introT = Math.max(0, rig.introT - dt);
    rig.punch = Math.max(0, rig.punch - dt * 1.8);
    const boss = state.boss && !state.boss.defeated && (state.status === 'boss' || state.status === 'boss_intro');
    const ground = p && p.alive ? (p.morphT || 0) : 0, od = state.overdriveTimer > 0 ? 1 : 0;
    const k = visual.cinematic ? 1 : 0.35;                       // "cinematic camera" off keeps it close to the fixed view
    let pitch = rig.basePitch + (FORM_CAM[terrain.formOf(state.region)] || 0) * k * (1 - stage.enc - stage.sky);
    let zoom = 1, follow = 0;
    // v3.5 stages: low and close down a tunnel or a cave, nearly straight down from high above the clouds
    pitch += (stage.tunnel * -10 + stage.cave * -7 + stage.hall * -4 + stage.sky * 12) * k;
    zoom += (stage.sky * 0.05 - stage.tunnel * 0.03) * k;
    if (stage.type !== rig.stage) { rig.stage = stage.type; rig.stageT = 3.2; rig.punch = Math.max(rig.punch, 0.7); }
    rig.stageT = Math.max(0, rig.stageT - dt);
    const se = rig.stageT / 3.2; pitch += (stage.sky > 0.5 ? 5 : stage.enc > 0.5 ? -8 : 0) * se * se * k;   // a swoop as a stage opens
    if (boss) { pitch = rig.basePitch + 7 * k; zoom = 1.04; }            // tactical: higher and a little further out
    else {
      pitch -= 6 * ground * k;                                           // the prowler is seen from lower down...
      zoom -= 0.13 * ground * k; follow = 0.45 * ground * k;             // ...and closer, with the camera leaning toward it
      const e = Math.min(1, rig.introT / 4.5); pitch -= 13 * e * e * k;  // each region opens on a low establishing angle
    }
    zoom -= 0.035 * od * k + rig.punch * 0.06;
    const r = Math.min(1, dt * 1.5);
    rig.pitch += (pitch - rig.pitch) * r; rig.zoom += (zoom - rig.zoom) * r; rig.follow += (follow - rig.follow) * r;
    rig.fovAdd += (((od ? 3.5 : 0) + stage.sky * 3) * k - rig.fovAdd) * Math.min(1, dt * 3);
    rig.roll += ((p ? -(p.vx || 0) * 0.0016 * k : 0) + Math.sin(visual.time * 0.31) * 0.022 * stage.sky * k - rig.roll) * Math.min(1, dt * 3);
  }

  // ---- atmosphere ----
  const L = {}; const env = {
    skyTop: new THREE.Color(), skyHor: new THREE.Color(), sunDir: new THREE.Vector3(0, 1, 0), sunCol: new THREE.Color(), fogC: new THREE.Color(), cloudColor: new THREE.Color(),
  };
  const _ca = new THREE.Color(), _cb = new THREE.Color(), _tint = new THREE.Vector3(), _g = new THREE.Vector3(), _lampC = new THREE.Color();
  const mixHex = (a, b, t, out) => out.set(a).lerp(_cb.set(b), t);
  let bolt = 0, lastScroll = 11;
  function atmosphere(state, dt) {
    const mx = terrain.centreMix();
    const A = mx.regA, B = mx.regB, t = mx.t, LA = LOOKS[A.id], LB = LOOKS[B.id];
    for (const k of NUM) L[k] = lerp(LA[k], LB[k], t);
    // v3.5 stages: no weather or sky indoors; brighter, clearer air above the clouds
    const enc = stage.enc, skyK = stage.sky, out = 1 - enc;
    L.rain *= out; L.snowfall *= out; L.ash *= 1 - enc * 0.85; L.mist *= out; L.lightning *= out; L.aurora *= out; L.eclipse *= out; L.beams *= out;
    L.cloudLow = L.cloudLow * out + (0.8 - L.cloudLow) * skyK; L.cloudHigh = L.cloudHigh * out + (0.3 - L.cloudHigh) * skyK * 0.5; L.cloudShadow *= out;
    L.cloudLow *= 1 - Math.max(flight.side, flight.eye + flight.chase);
    L.cloudHigh *= 1 - flight.side;
    L.dust = L.dust * out + 0.4 * stage.cave; L.embers = Math.max(L.embers * (1 - stage.tunnel - stage.hall), 0);
    L.haze *= 1 - enc * 0.8 - skyK * 0.7; L.fogDensity = lerp(L.fogDensity, 0.0058, skyK);
    L.exposure = lerp(L.exposure, 1.0 - 0.18 * stage.hall, enc) * (1 - 0.16 * skyK); L.bloom = lerp(L.bloom, 1.05, enc); L.vignette = lerp(L.vignette, 0.5, enc);
    L.contrast = lerp(L.contrast, 1.2, enc);
    _tint.set(lerp(LA.tint[0], LB.tint[0], t), lerp(LA.tint[1], LB.tint[1], t), lerp(LA.tint[2], LB.tint[2], t));

    mixHex(A.skyZenith, B.skyZenith, t, env.skyTop);
    mixHex(A.skyHorizon, B.skyHorizon, t, env.skyHor);
    mixHex(A.fog, B.fog, t, env.fogC);
    mixHex(A.sunColor, B.sunColor, t, env.sunCol);
    mixHex(LA.cloudColor, LB.cloudColor, t, env.cloudColor);
    env.sunDir.set(lerp(A.sunPos[0], B.sunPos[0], t), lerp(A.sunPos[1], B.sunPos[1], t), lerp(A.sunPos[2], B.sunPos[2], t)).normalize();
    if (env.sunDir.y < 0.28) { env.sunDir.y = 0.28; env.sunDir.normalize(); }
    // indoors the "sun" stands in for the lamps overhead: straight down, in the region's own light colour
    mixHex(LA.crackColor, LB.crackColor, t, _lampC).lerp(_cb.set(0xfff0dc), 0.62);
    if (enc > 0.001) {
      env.sunDir.lerp(_g.set(0.1, 1, 0.06).normalize(), enc).normalize();
      env.sunCol.lerp(_lampC, enc);
      env.skyTop.lerp(_ca.copy(_lampC).multiplyScalar(0.012), enc); env.skyHor.lerp(_ca.copy(_lampC).multiplyScalar(0.03), enc);
      env.fogC.lerp(_ca.copy(_lampC).multiplyScalar(0.025), enc);
    }
    if (skyK > 0.001) env.fogC.lerp(_ca.copy(env.skyHor).lerp(_cb.set(0xffffff), 0.35), skyK * 0.5);

    const sunI = lerp(A.sunIntensity, B.sunIntensity, t) * 1.5 * (1 - L.eclipse * 0.35) * out * (1 + 0.12 * skyK) + 2.6 * stage.tunnel + 2.3 * stage.cave + 2.7 * stage.hall;
    sun.color.copy(env.sunCol); sun.intensity = sunI;
    sun.target.position.set(0, 0, -6);
    sun.position.copy(env.sunDir).multiplyScalar(150).add(sun.target.position);
    mixHex(A.hemiSky, B.hemiSky, t, hemi.color);
    mixHex(A.hemiGround, B.hemiGround, t, hemi.groundColor);
    hemi.intensity = lerp(A.hemiIntensity, B.hemiIntensity, t) * 0.8 * L.ambient * (1 + bolt * 2.2);
    if (enc > 0.001) {
      hemi.color.lerp(_ca.copy(_lampC).multiplyScalar(0.9), enc); hemi.groundColor.lerp(_ca.copy(_lampC).multiplyScalar(0.25), enc);
      hemi.intensity = lerp(hemi.intensity, 0.3 + 0.1 * stage.tunnel / enc + 0.45 * stage.hall / enc, enc);
    }

    env.skyHor.lerp(_ca.set(0x4491cb), flight.side * 0.85);
    env.fogC.lerp(_ca.set(0x5486ae), flight.side * 0.85);
    scene.fog.color.copy(env.fogC);
    scene.fog.density = L.fogDensity * (1 + L.mist * 0.15);
    scene.fog.density = lerp(scene.fog.density, 0.017, flight.eye + flight.chase);
    const sideFog = Math.min(0.005, 0.22 / camera.position.length());
    scene.fog.density = lerp(scene.fog.density, sideFog, flight.side);
    fx.shared.uFogC.value.set(env.fogC.r, env.fogC.g, env.fogC.b);
    fx.shared.uFogD.value = scene.fog.density;
    mega.update(state, enc, clamp(0.5 + L.fogDensity * 45 + L.mist * 0.2 - flight.side * 0.12, 0.35, 0.92), camera);
    fx.shared.uGain.value = clamp(0.95 / L.exposure, 0.55, 1.25);   // keep fire orange, not white, in dark regions
    _ca.copy(hemi.color).multiplyScalar(hemi.intensity * 0.3).add(_cb.copy(sun.color).multiplyScalar(sunI * 0.22));
    fx.shared.uLit.value.set(_ca.r, _ca.g, _ca.b);

    const scroll = dt > 1e-4 ? clamp((state.worldZ - lastWorldZ) / dt, 0, 30) : lastScroll;
    lastScroll = scroll; lastWorldZ = state.worldZ;
    bolt = sky.update(dt, state.worldZ, L, env, clamp(scroll / 11, 0.3, 1.5), skyK, flight.side);
    if (visual.reducedFlash) bolt *= 0.25;

    // real environment reflections, regenerated when the region under the camera changes
    if (envRegion !== A.id && (HI || envRegion < 0)) {
      envRegion = A.id;
      const next = pmrem.fromScene(sky.envScene, 0, 0.1, 200);
      if (envRT) envRT.dispose();
      envRT = next; scene.environment = envRT.texture;
    }
    scene.environmentIntensity = 0.95 * L.ambient * (1 - 0.72 * enc);

    const U = terrain.U;
    U.uCloud.value.set(L.cloudShadow * clamp(0.35 + L.cloudLow + L.cloudHigh, 0, 1), visual.time * 2.2, visual.time * 0.8);
    U.uSunC.value.copy(env.sunCol).multiplyScalar(sunI);
    U.uSkyC.value.copy(env.skyTop);
    _g.set(env.sunDir.x * 0.4, 0.88, -0.47).normalize().transformDirection(camera.matrixWorldInverse);
    U.uSunV.value.copy(_g);

    const P = post.U;
    const cine = visual.cinematic ? 1 : 0;
    P.uBloom.value = L.bloom * (0.32 + 0.31 * cine);
    P.uExposure.value = L.exposure * (0.84 + 0.12 * enc + bolt * 0.7);
    P.uContrast.value = L.contrast; P.uSat.value = L.saturation; P.uTint.value.copy(_tint);
    P.uVig.value = L.vignette * (0.5 + 0.5 * cine);
    P.uGrain.value = 0.018 * cine; P.uCA.value = 0.0015 * cine; P.uTilt.value = 0.5 * cine;
    P.uHaze.value = L.haze * (0.4 + 0.6 * cine);
    P.uTime.value = visual.time;
    // v5.4 lens: occlusion in creases, heat shimmer on whatever glows hot, streaks off lamps, rain on the glass,
    // depth of field when the camera is not the playing camera, and the sun's flare when it is in the frame
    // regions graded down because their surfaces are pale and bright (exposure well under 1) take little added light
    glowGain = clamp(lerp(LA.exposure, LB.exposure, t) * 0.72, 0.28, 1);
    const still = visual.photoMode || !!visual.cutsceneCam;
    P.uAO.value = post.hasDepth ? (HI ? 0.85 : 0.6) : 0;
    P.uHeat.value = (0.45 + 0.55 * lerp(LA.lava || 0, LB.lava || 0, t)) * (0.5 + 0.5 * cine);
    P.uStreak.value = cine * (0.55 + 0.45 * enc);
    P.uRainLens.value = L.rain * cine * (visual.reducedFlash ? 0.4 : 0.8) * (still ? 0 : 1);
    if (still) {
      const c = visual.cutsceneCam;
      const focus = c ? Math.hypot(c.x - c.lx, c.y - c.ly, c.z - c.lz) : camera.position.distanceTo(playerMeshes[0].position);
      P.uDof.value.set(focus, Math.max(14, focus * 0.9), 0.9);
    } else P.uDof.value.z = 0;
    _g.copy(env.sunDir).multiplyScalar(600).add(camera.position).project(camera);
    const sunOn = post.hasDepth && _g.z < 1 && Math.abs(_g.x) < 1.15 && Math.abs(_g.y) < 1.15 ? (1 - enc) * (1 - L.eclipse) * clamp(1.6 - Math.max(Math.abs(_g.x), Math.abs(_g.y)) * 1.4, 0, 1) : 0;
    P.uSun.value.set(_g.x * 0.5 + 0.5, _g.y * 0.5 + 0.5, 0, sunOn * (0.5 + 0.5 * cine));
    P.uSunCol.value.set(env.sunCol.r, env.sunCol.g, env.sunCol.b);
  }

  // ---- v5.4 destruction: a machine that is shot down does not vanish. Its own hull is burnt black and becomes a
  // wreck: on the deck it slumps and smoulders until it scrolls away, on fluid it rolls over and sinks, in the air it
  // tumbles down trailing smoke and hits the ground (or falls away through the cloud). ----
  const killed = new Map();                // id -> what it stood on, from this frame's kill events
  const wrecks = [];
  const charMat = new THREE.MeshStandardMaterial({ color: 0x15110e, roughness: 0.95, metalness: 0.25 });
  const emberMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.7, 0.1), fog: false });
  for (const wm of [charMat, emberMat]) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.01), wm); d.position.set(0, -400, 0); d.frustumCulled = false; scene.add(d); }
  function charHull(root, embers = 0.3) {
    root.traverse((o) => {
      if (o.name === 'fieldDome' || o.name === 'coreShield' || o === root.userData.float || o === root.userData.crest) { o.visible = false; return; }
      if (!o.isMesh) return;
      if (o.material && o.material.transparent) { o.visible = false; return; }        // jets, fields, glass glow
      o.material = o.material && o.material.isMeshBasicMaterial && Math.random() < embers ? emberMat : charMat;
      o.castShadow = true;
    });
  }
  function pruneToWrecks(map, live, state, layer) {
    for (const [id, m] of map) {
      if (live.has(id)) continue;
      map.delete(id);
      const how = killed.get(id);
      if (!how || wrecks.length >= (HI ? 16 : 7) || !m.visible) { action.remove(m); continue; }
      charHull(m);
      wrecks.push({ m, wz: state.worldZ - m.position.z, how: layer === 'air' ? 'fall' : how === 'water' ? 'sink' : how === 'air' ? 'fall' : 'rest',
        t: 0, vy: layer === 'air' ? 1.5 : 0, spin: (Math.random() - 0.5) * 3, tilt: (Math.random() - 0.5) * 0.5, landed: false });
      if (layer !== 'air' && how === 'land') { m.scale.y *= 0.7; m.rotation.x = (Math.random() - 0.5) * 0.24; m.rotation.z = (Math.random() - 0.5) * 0.24; }
    }
    killed.clear();
  }
  function updateWrecks(state, dt) {
    for (let i = wrecks.length - 1; i >= 0; i--) {
      const w = wrecks[i], m = w.m;
      w.t += dt;
      const sz = state.worldZ - w.wz;
      m.position.z = sz;
      const g = terrain.groundAt(m.position.x, sz), floor = g.zt === 4 ? g.h : Math.max(g.h, g.w);
      let gone = sz > PLAYFIELD.Z_BOTTOM + 10 || sz < PLAYFIELD.Z_TOP - 40 || w.t > 40;
      if (w.how === 'fall' && !w.landed) {
        w.vy -= 26 * dt; m.position.y += w.vy * dt;
        m.rotation.x += w.spin * dt; m.rotation.z += w.spin * 0.7 * dt;
        if (dt > 0.002 && frameN % 2 === 0) { fx.trailSmoke(m.position.x, m.position.y + 0.4, sz, 0.8, 0.16); if (frameN % 4 === 0) fx.exhaust(m.position.x, m.position.y, sz, [3.2, 1.4, 0.3, 0.9], [1.4, 0.2, 0, 0], 0.9); }
        if (m.position.y <= floor + 0.3) {
          if (g.zt === 4 && g.h < g.w - 6 && m.position.y > g.h + 1) { /* above the clouds: keep falling to the ground far below */ }
          else {
            w.landed = true; m.position.y = floor + 0.25; m.rotation.x = w.tilt; m.rotation.z = -w.tilt; m.scale.y *= 0.6;
            if (g.h < g.w - 0.3 && g.zt !== 4) { w.how = 'sink'; w.t = 0; fx.waterBurst(m.position.x, g.w, sz, 1.0); ripple(m.position.x, sz, 1); }
            else { w.how = 'rest'; fx.groundBurst(m.position.x, floor, sz, 0.7, true); fx.scorch(m.position.x, sz, 1.5); flash(m.position.x, floor + 1.5, sz, [1.3, 0.7, 0.25], 10, 0.45); visual.shakeMag = Math.max(visual.shakeMag, 0.3); }
          }
        }
        if (m.position.y < -70) gone = true;
      } else if (w.how === 'sink') {
        // rolls over and goes down by the stern, leaving foam
        const u = Math.min(1, w.t / 5);
        m.position.y = g.w - 0.3 - u * u * 3.2; m.rotation.z = w.tilt * 0.4 + u * 0.9 * Math.sign(w.tilt || 1); m.rotation.x = -u * 0.5;
        if (dt > 0.002 && frameN % 5 === 0 && u < 0.9) fx.vapour(m.position.x + (Math.random() - 0.5) * 2.4, g.w + 0.1, sz + (Math.random() - 0.5) * 2.4);
        if (frameN % 40 === 0 && u < 0.8) ripple(m.position.x, sz, 0.5);
        if (u >= 1) gone = true;
      } else {
        m.position.y = floor + (w.landed ? 0.25 : 0);
        if (dt > 0.002 && w.t < 14 && (frameN + i) % 4 === 0) fx.trailSmoke(m.position.x + (Math.random() - 0.5), m.position.y + 1.2, sz + (Math.random() - 0.5), 0.9, 0.14);
        if (dt > 0.002 && w.t < 7 && (frameN + i) % 5 === 0) fx.exhaust(m.position.x + (Math.random() - 0.5) * 1.2, m.position.y + 0.9, sz, [3.0, 1.3, 0.25, 0.9], [1.2, 0.2, 0, 0], 0.9);
      }
      if (gone) { action.remove(m); wrecks.splice(i, 1); }
    }
  }
  // rings on the fluid where something went in
  const rips = [];
  function ripple(x, sz, strength) { if (rips.length >= 4) rips.shift(); rips.push({ x, wz: curWorldZ - sz, t: 0, s: strength }); }
  function updateRipples(dt) {
    const U4 = terrain.U.uRip.value;
    for (let i = rips.length - 1; i >= 0; i--) { rips[i].t += dt; if (rips[i].t > 2.4) rips.splice(i, 1); }
    for (let i = 0; i < 4; i++) { const r = rips[i]; if (r) U4[i].set(r.x, r.wz, r.t, r.s * (1 - r.t / 2.4)); else U4[i].set(0, 0, 0, 0); }
  }

  // ---- v5.4 life: service carts running along the seams between deck blocks, and steam from the deck ----
  const CARTS = HI ? 18 : 8, LANES = [-21.5, -12, -2.5, 7, 16.5];
  const cartBody = new THREE.InstancedMesh(new THREE.BoxGeometry(0.6, 0.34, 1.15), new THREE.MeshStandardMaterial({ color: 0x3a4148, roughness: 0.5, metalness: 0.6 }), CARTS);
  const cartLamp = new THREE.InstancedMesh(new THREE.BoxGeometry(0.46, 0.1, 0.08), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.0, 2.6, 1.6), fog: false }), CARTS * 2);
  for (const im of [cartBody, cartLamp]) { im.frustumCulled = false; im.castShadow = false; action.add(im); }
  const carts = [];
  for (let i = 0; i < CARTS; i++) carts.push({ lane: LANES[i % LANES.length] + (i % 2 ? 0.5 : -0.5), base: i * 37.3, v: (i % 2 ? 1 : -1) * (3.5 + (i * 7 % 5)) });
  const HIDE = new THREE.Matrix4().makeScale(0, 0, 0);
  function updateTraffic(state) {
    for (let i = 0; i < CARTS; i++) {
      const c = carts[i];
      let sz = state.worldZ - (c.base + c.v * visual.time);
      sz = ((sz + 70) % 140 + 140) % 140 - 70;
      const g = terrain.groundAt(c.lane, sz);
      const ok = (g.zt === 0 || g.zt === 3 || g.zk < 0.02) && g.h > g.w + 0.25 && g.h < g.w + 2.2 && g.h - g.floor < 0.2;
      if (!ok) { cartBody.setMatrixAt(i, HIDE); cartLamp.setMatrixAt(i * 2, HIDE); cartLamp.setMatrixAt(i * 2 + 1, HIDE); continue; }
      const dir = c.v > 0 ? -1 : 1;            // which way it faces down the screen
      _p.set(c.lane, g.h + 0.19, sz); cartBody.setMatrixAt(i, _m.compose(_p, _q.identity(), _s.setScalar(1)));
      _p.set(c.lane, g.h + 0.24, sz + dir * 0.6); cartLamp.setMatrixAt(i * 2, _m.compose(_p, _q, _s.setScalar(1)));
      _p.set(c.lane, g.h + 0.24, sz - dir * 0.6); cartLamp.setMatrixAt(i * 2 + 1, _m.compose(_p, _q, _s.set(0.8, 0.8, 0.5)));
    }
    cartBody.instanceMatrix.needsUpdate = true; cartLamp.instanceMatrix.needsUpdate = true;
  }
  let steamT = 0;
  function updateSteam(state, dt) {
    steamT -= dt;
    if (steamT > 0 || dt < 0.002) return;
    steamT = HI ? 0.45 : 0.9;
    const x = (Math.random() * 2 - 1) * 26, sz = -28 + Math.random() * 50, g = terrain.groundAt(x, sz);
    if (g.zt === 4 || g.h < g.w + 0.2) return;                  // not over the sky or over fluid
    const y = Math.max(g.h, g.w);
    for (let k = 0; k < 2; k++) fx.trailSmoke(x + (Math.random() - 0.5) * 0.3, y + 0.3 + k * 0.4, sz, 0.3 + k * 0.15, 0.85);
  }

  // ---- v5.4 light you can see in the air: shafts falling through a hall roof and through a cavern, and the beam of
  // the craft's headlamp wherever there is no sky ----
  const shaftMat = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(1, 0.9, 0.7) }, uTime: fx.shared.uTime, uK: { value: 0 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform vec3 uColor; uniform float uTime; uniform float uK; varying vec2 vUv; varying vec3 vW;
      void main(){
        float side = 1.0 - abs(vUv.x - 0.5) * 2.0;
        float dust = 0.75 + 0.25 * sin(vW.y * 1.7 + uTime * 0.8 + vW.x * 0.6) * sin(vW.y * 0.6 - uTime * 0.5);
        float a = side * side * smoothstep(0.0, 0.25, vUv.y) * (0.35 + 0.65 * vUv.y) * dust * uK;
        gl_FragColor = vec4(uColor * a, 1.0);
      }`,
  });
  const shaftGeo = new THREE.PlaneGeometry(5.5, 30); shaftGeo.translate(0, 15, 0);
  const shafts = [];
  let warming = false;                     // true while the first frames are drawn, so every v5.4 material compiles before play
  for (let i = 0; i < 12; i++) {
    const g = new THREE.Group();
    const a = new THREE.Mesh(shaftGeo, shaftMat), b = new THREE.Mesh(shaftGeo, shaftMat); b.rotation.y = Math.PI / 2;
    a.renderOrder = b.renderOrder = 58; a.frustumCulled = b.frustumCulled = false;
    g.add(a); g.add(b); g.rotation.z = 0.1; g.visible = false; action.add(g); shafts.push(g);
  }
  const beamMat = new THREE.ShaderMaterial({
    uniforms: { uK: { value: 0 }, uTime: fx.shared.uTime },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: `uniform float uK; uniform float uTime; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){ float rim = abs(dot(normalize(vN), vV)); float a = pow(vUv.y, 1.5) * smoothstep(0.0, 0.2, vUv.y) * (0.2 + 0.8 * rim * rim) * uK; gl_FragColor = vec4(vec3(1.0, 0.94, 0.8) * a, 1.0); }`,
  });
  const beamGeo = new THREE.ConeGeometry(4.6, 17, 20, 1, true); beamGeo.translate(0, -8.5, 0); beamGeo.rotateX(Math.PI / 2 - 0.36);   // apex at the lamp, opening forward and down
  const beam = new THREE.Mesh(beamGeo, beamMat); beam.renderOrder = 59; beam.frustumCulled = false; beam.visible = false; action.add(beam);
  function updateShafts(state) {
    const enc = stage.hall + stage.cave;
    let n = 0;
    if (enc > 0.02) {
      // (kept off the middle of the playfield and dimmer where the lamps are near white, so shots stay readable)
      shaftMat.uniforms.uColor.value.copy(_lampC).multiplyScalar(1 / Math.max(1, _lampC.r, _lampC.g, _lampC.b));
      shaftMat.uniforms.uK.value = 0.17 * stage.hall + 0.28 * stage.cave;
      const step = stage.hall >= stage.cave ? 16 : 23, i0 = Math.ceil((state.worldZ - 26) / step), i1 = Math.floor((state.worldZ + 34) / step);
      for (let i = i0; i <= i1 && n < shafts.length; i++) {
        const sz = state.worldZ - i * step;
        const xs = step === 16 ? [-14.5, 14.5] : [(((i * 37) % 23) + 23) % 23 - 11];
        for (const x of xs) {
          if (n >= shafts.length) break;
          const g = terrain.groundAt(x, sz);
          if (g.zk < 0.9 || (g.zt !== 3 && g.zt !== 2)) continue;
          const s = shafts[n++]; s.visible = true; s.position.set(x - 1.5, Math.max(g.h, g.w), sz);
        }
      }
    }
    for (let i = n; i < shafts.length; i++) shafts[i].visible = warming && i === 0;
    const p = state.players[0], k = p && p.alive ? stage.enc : 0;
    beam.visible = (k > 0.02 && flight.eye < 0.5) || warming;
    if (beam.visible) { beamMat.uniforms.uK.value = 0.16 * k; beam.position.copy(playerMeshes[0].position); beam.position.z -= 0.8; }
  }

  // ---- v5.4: things that glow light the scene (gfx/glow.js) ----
  const flashes = [];                      // short-lived lights from kills and impacts: { x, y, wz, c, r, t, ttl }
  function flash(x, y, sz, c, reach, ttl = 0.5) {
    if (flashes.length > 10) flashes.shift();
    flashes.push({ x, y, wz: curWorldZ - sz, c, r: reach, t: ttl, ttl });
  }
  let curWorldZ = 0, glowGain = 1;
  const _gm = new THREE.Matrix4();
  function collectGlow(state, dt) {
    _gm.multiplyMatrices(camera.matrixWorldInverse, action.matrixWorld);
    glowBegin(_gm, glowGain);
    const k = visual.reducedFlash ? 0.55 : 1;
    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i];
      f.t -= dt;
      if (f.t <= 0) { flashes.splice(i, 1); continue; }
      const a = (f.t / f.ttl) * k;
      glowAdd(f.x, f.y, state.worldZ - f.wz, f.c[0] * a, f.c[1] * a, f.c[2] * a, f.r);
    }
    const p = state.players[0];
    if (p && p.alive) {
      const pm = playerMeshes[0].position, od = state.overdriveTimer > 0;
      const near = 1 - flight.eye;                                          // in the cockpit these would sit on the lens
      glowAdd(pm.x, pm.y - 0.8, pm.z + 1.3, (od ? 0.5 : 1.5) * near, (od ? 1.5 : 0.85) * near, (od ? 2.0 : 0.3) * near, od ? 12 : 9);         // engine wash on the deck
      const nb = state.playerBullets.length;
      if (nb) { const b = state.playerBullets[nb - 1]; glowAdd(b.x, CY, b.z, 1.3, 1.1, 0.5, 8.5); }                // the newest burst leaving the guns
      if (nb > 6) { const b = state.playerBullets[nb >> 1]; glowAdd(b.x, CY, b.z, 1.1, 0.95, 0.45, 8.5); }
    }
    // enemy shots: spread the list over them when there are more shots than lights
    const shots = state.enemyShots, room = HI ? 7 : 3, step = Math.max(1, Math.ceil(shots.length / room));
    for (let i = (frameN % step); i < shots.length; i += step) {
      const s = shots[i];
      if (s.z < -30 || s.z > 26) continue;
      if (s.kind === 'missile') glowAdd(s.x, shotHeight(s, p), s.z, 2.0 * k, 1.0 * k, 0.3 * k, 10);
      else glowAdd(s.x, shotHeight(s, p), s.z, shotGlow.r * 1.9 * k, shotGlow.g * 1.9 * k + 0.05, shotGlow.b * 1.9 * k, 10.5);
    }
    for (const m of state.playerMissiles || []) glowAdd(m.x, m.plane === 'ground' ? deckY[m.owner || 0] + 1.3 : CY, m.z, 1.8, 1.0, 0.3, 9);
    for (const pk of state.pickups) glowAdd(pk.x, CY, pk.z, 0.5, 1.3, 0.8, 8.5);
    for (const sv of state.salvage || []) glowAdd(sv.x, groundY(sv.x, sv.z) + 1.2, sv.z, 0.25, 1.4, 0.6, 6);
    for (const e of state.airEnemies) glowAdd(e.x, CY - 0.3, e.z - 1.2, 1.2, 0.6, 0.15, 8);                         // their engines, while there is room
    glowEnd();
  }
  let lastWorldZ = 0;

  // ---- events -> effects ----
  const CY = PLAYFIELD.CRAFT_Y;
  function handleEvents(state, events) {
    for (const ev of events) {
      switch (ev.type) {
        case 'air_kill': {
          if (ev.id !== undefined) killed.set(ev.id, 'air');
          fx.airBurst(ev.x, CY, ev.z, AIR_SIZE[ev.kind] || 1);
          flash(ev.x, CY, ev.z, [1.3, 0.8, 0.3], 11, 0.4);
          visual.shakeMag = Math.max(visual.shakeMag, 0.28); break;
        }
        case 'ground_kill': if (ev.id !== undefined) killed.set(ev.id, ev.surf || 'land'); if (ev.surf === 'water') ripple(ev.x, ev.z, 1); flash(ev.x, groundY(ev.x, ev.z) + 2, ev.z, [1.6, 0.8, 0.25], 12, 0.6); fx.groundBurst(ev.x, groundY(ev.x, ev.z), ev.z, 1.25, true); visual.shakeMag = Math.max(visual.shakeMag, 0.5); visual.flashMag = Math.max(visual.flashMag, 0.2); break;
        case 'bomb_impact': {
          const g = terrain.groundAt(ev.x, ev.z);
          if (g.zt === 4 && g.h < g.w - 3) fx.airBurst(ev.x, g.w + 0.5, ev.z, ev.hit ? 0.9 : 0.5);       // nothing but air down there
          else if (g.h < g.w - 0.05) { fx.waterBurst(ev.x, g.w, ev.z, 1.1); ripple(ev.x, ev.z, 0.8); }
          else fx.groundBurst(ev.x, g.h, ev.z, ev.hit ? 0.6 : 0.8, false);
          visual.shakeMag = Math.max(visual.shakeMag, ev.hit ? 0.3 : 0.2); break;
        }
        case 'chain_reaction': fx.megaBurst(ev.x, groundY(ev.x, ev.z), ev.z, 1.7); visual.shakeMag = Math.max(visual.shakeMag, 0.9); visual.flashMag = Math.max(visual.flashMag, 0.5); break;
        case 'boss_part_destroyed':
        case 'boss_explosion_burst': fx.megaBurst(ev.x, 3, ev.z, ev.isCore ? 2.6 : 1.5); visual.shakeMag = Math.max(visual.shakeMag, ev.isCore ? 1.2 : 0.7); visual.flashMag = Math.max(visual.flashMag, ev.isCore ? 0.7 : 0.35); break;
        case 'boss_part_hit': fx.hitSpark(ev.x, 3.6, ev.z); break;
        case 'boss_defeated': visual.flashMag = 0.9; visual.shakeMag = 1.4; flash(state.boss ? state.boss.x : 0, 6, state.boss ? state.boss.z : -8, [1.8, 1.1, 0.5], 30, 1.2); break;
        case 'player_hit': fx.airBurst(ev.x, CY, ev.z, 1.6); visual.shakeMag = Math.max(visual.shakeMag, 1.0); visual.flashMag = Math.max(visual.flashMag, 0.6); visual.hurt = 1; break;
        case 'shield_hit': fx.ringPulse(ev.x, CY, ev.z, [1.0, 2.8, 3.6, 0.9], 9, 0.4); fx.hitSpark(ev.x, CY, ev.z, true); visual.shakeMag = Math.max(visual.shakeMag, 0.45); visual.hurt = Math.max(visual.hurt, 0.5); break;
        case 'shield_deflect':
        case 'reflect': fx.hitSpark(ev.x, ev.type === 'reflect' ? CY : groundY(ev.x, ev.z) + 1.5, ev.z, true); break;
        case 'special': fx.ringPulse(ev.x, CY, ev.z, [3.4, 3.0, 1.6, 1], 70, 0.7); fx.flare(ev.x, CY, ev.z, 26, 0.3, [3.6, 3.2, 2.2, 1], [2, 1, 0.2, 0], true); fx.shock(ev.x, CY, ev.z, 1.6, 0.9, 0.8); visual.shakeMag = Math.max(visual.shakeMag, 0.8); visual.flashMag = Math.max(visual.flashMag, 0.5); break;
        case 'mine_burst': fx.airBurst(ev.x, CY, ev.z, 0.6); break;
        case 'missile_launch': { const y = groundY(ev.x, ev.z); fx.smokeBurst(ev.x, y + 0.5, ev.z, 8, 0.8, 0.75, 1.5, 3, 1.4); fx.flare(ev.x, y + 1, ev.z, 4, 0.15, [3.4, 2.6, 1.4, 1], [2, 0.8, 0.1, 0]); break; }
        case 'pickup': fx.ringPulse(ev.x, CY, ev.z, [1.2, 3.2, 2.0, 1], 8, 0.45); for (let i = 0; i < 10; i++) fx.glint(ev.x, CY, ev.z, [1.6, 3.4, 2.2, 1]); break;
        case 'cache_revealed': { const y = groundY(ev.x, ev.z); fx.smokeBurst(ev.x, y + 0.3, ev.z, 8, 0.9, 0.7, 1, 3, 1.2); for (let i = 0; i < 14; i++) fx.glint(ev.x, y + 1, ev.z, [3.6, 3.0, 1.2, 1]); fx.ringPulse(ev.x, y + 0.3, ev.z, [3.0, 2.6, 1.2, 1], 9, 0.6, true); break; }
        case 'morph': {
          rig.punch = Math.max(rig.punch, 0.5);
          const y = ev.form === 'ground' ? groundY(ev.x, ev.z) + 0.4 : CY;
          fx.ringPulse(ev.x, y, ev.z, [1.2, 3.0, 3.6, 1], 12, 0.45, ev.form === 'ground');
          fx.flare(ev.x, CY * 0.6, ev.z, 9, 0.22, [1.4, 3.0, 3.6, 1], [0.2, 0.8, 1.6, 0]);
          for (let i = 0; i < 12; i++) fx.glint(ev.x, y, ev.z, [1.4, 3.2, 3.6, 1]);
          if (ev.form === 'ground') { fx.smokeBurst(ev.x, y, ev.z, 10, 0.8, 0.35, 0.6, 5, 0.9); visual.shakeMag = Math.max(visual.shakeMag, 0.35); }
          break;
        }
        case 'player_cannon': {
          const p = state.players[ev.playerId] || state.players[0];
          if (p && flight.eye < 0.82) fx.muzzle(p.x + Math.sin(ev.a) * 2.0, deckY[ev.playerId || 0] + 1.6, p.z - Math.cos(ev.a) * 2.0);
          break;
        }
        case 'cannon_hit': fx.hitSpark(ev.x, groundY(ev.x, ev.z) + 1.2, ev.z, true); break;
        case 'missile_hit': {
          const y = ev.plane === 'ground' ? groundY(ev.x, ev.z) + 1 : CY;
          fx.fireBurst(ev.x, y, ev.z, 6, 0.7, 4); fx.sparks(ev.x, y, ev.z, 8, 10); fx.flashLight(ev.x, y, ev.z, [3.2, 2.2, 1.0], 5, 0.25);
          break;
        }
        case 'salvage': {
          const y = groundY(ev.x, ev.z) + 1;
          fx.ringPulse(ev.x, y, ev.z, [0.8, 3.4, 1.8, 1], 10, 0.5, true);
          for (let i = 0; i < 18; i++) fx.glint(ev.x, y, ev.z, [0.8, 3.4, 1.8, 1]);
          break;
        }
        case 'ram': fx.sparks(ev.x, groundY(ev.x, ev.z) + 1, ev.z, 16, 12); visual.shakeMag = Math.max(visual.shakeMag, 0.7); break;
        case 'overdrive_start': {
          const p = state.players[0];
          if (p) { fx.ringPulse(p.x, CY, p.z, [1.4, 3.4, 3.8, 1], 60, 0.8); fx.shock(p.x, CY, p.z, 1.2, 0.9, 0.7); }
          visual.flashMag = Math.max(visual.flashMag, 0.45);
          break;
        }
        case 'warden_spawn': visual.shakeMag = Math.max(visual.shakeMag, 0.5); rig.punch = 0.6; break;
        case 'rock_impact': {
          const y = groundY(ev.x, ev.z);
          fx.groundBurst(ev.x, y, ev.z, 1.5, false); fx.smokeBurst(ev.x, y + 0.5, ev.z, 16, 1.6, 0.5, 1.2, 6, 1.6); fx.sparks(ev.x, y + 1, ev.z, 14, 12);
          visual.shakeMag = Math.max(visual.shakeMag, 0.9);
          break;
        }
        case 'gate_hit': fx.sparks(ev.x, ev.kind === 'beam' ? CY : groundY(ev.x, ev.z) + 1, ev.z, 22, 14); visual.shakeMag = Math.max(visual.shakeMag, 0.8); visual.flashMag = Math.max(visual.flashMag, 0.3); break;
        case 'boss_core_plane': visual.flashMag = Math.max(visual.flashMag, 0.18); break;
        case 'warden_kill': {
          fx.megaBurst(ev.x, CY, ev.z, 2.2); fx.shock(ev.x, CY, ev.z, 1.5, 0.8, 0.8);
          for (let i = 0; i < 5; i++) fx.airBurst(ev.x + (Math.random() - 0.5) * 6, CY, ev.z + (Math.random() - 0.5) * 5, 1.2);
          visual.shakeMag = 1.3; visual.flashMag = Math.max(visual.flashMag, 0.7);
          break;
        }
        case 'warden_fire': fx.flare(ev.x, CY, ev.z + 1.5, 6, 0.16, [3.4, 1.2, 0.4, 1], [2, 0.3, 0.1, 0]); break;
        case 'player_missile': { const p = state.players[ev.playerId] || state.players[0]; if (p) fx.smokeBurst(p.x, CY * (1 - p.morphT) + 1, p.z, 3, 0.4, 0.7, 0.5, 2, 0.5); break; }
        case 'player_gun': { const p = state.players[ev.playerId] || state.players[0]; if (p && flight.eye < 0.82) { fx.muzzle(p.x - 0.39, CY, p.z - 1.5); fx.muzzle(p.x + 0.39, CY, p.z - 1.5); } break; }
        case 'checkpoint':
        case 'extra_life': { const p = state.players[0]; if (p) for (let i = 0; i < 16; i++) fx.glint(p.x, CY, p.z, [1.8, 3.2, 3.6, 1]); break; }
        default: break;
      }
    }
  }

  function addModel(map, id, build, receive) {
    let m = map.get(id);
    if (!m) { m = build(); shadowify(m, receive); action.add(m); map.set(id, m); }
    return m;
  }
  function prune(map, live) { for (const [id, m] of map) if (!live.has(id)) { action.remove(m); map.delete(id); } }
  const spin = (m, dt) => { for (const ap of m.userData.animParts || []) { if (ap.spinX) ap.mesh.rotation.x += ap.spinX * dt; if (ap.spinY) ap.mesh.rotation.y += ap.spinY * dt; if (ap.spinZ) ap.mesh.rotation.z += ap.spinZ * dt; } };

  let frameN = 0;
  // Project gameplay markers and QA samples from exactly the same plane, even mid-morph.
  function shotHeight(s, p) {
    const high = CY + 0.4;
    return s.src === 'air' ? high : high + (deckY[0] + 1.3 - high) * (p?.morphT || 0);
  }

  function syncEntities(state, dt) {
    frameN++;
    for (let i = 0; i < 2; i++) {
      const p = state.players[i], mesh = playerMeshes[i], sg = bombSights[i], ln = dropLines[i];
      if (!p || !p.alive) { mesh.visible = sg.visible = ln.visible = prowlRings[i].visible = false; continue; }
      mesh.visible = sg.visible = ln.visible = true;
      const mt = p.morphT || 0, me = mt * mt * (3 - 2 * mt);
      // ride the highest point under the hull, not just the centre, so pods do not sink into a step in the deck
      const gy = Math.max(groundY(p.x, p.z), groundY(p.x - 1.3, p.z), groundY(p.x + 1.3, p.z), groundY(p.x, p.z - 1.5), groundY(p.x, p.z + 1.3));
      if (mt < 0.05) deckY[i] = gy;   // airborne: no smoothing needed, and the drop always starts from the true deck
      else deckY[i] += (gy - deckY[i]) * Math.min(1, (dt > 0.002 ? dt : 0.016) * 9);
      const py = CY + (deckY[i] + 1.35 + Math.sin(visual.time * 5 + i) * 0.06 - CY) * me;
      mesh.position.set(p.x, py, p.z);
      const pr = prowlRings[i];
      pr.visible = me > 0.05 && flight.eye < 0.8;
      if (pr.visible) { pr.position.set(p.x, py + 0.2, p.z); pr.rotation.y = visual.time * 0.9; pr.scale.setScalar(1.6 - 0.6 * me); }
      mesh.rotation.set((p.pitch || 0) - (p.vx || 0) * 0.014 * flight.side, 0, (p.rollAngle || 0) + flight.bank * 0.84 + (p.bank || 0) * (1 - flight.side * 0.67), 'ZXY');
      mesh.userData.setMorph(me, p.turretAngle || 0, visual.time);
      mesh.userData.setShield(p.shield, p.invuln > 0 || p.morphShield > 0 || p.rolling > 0.1, visual.time, visual.reducedFlash);
      // wing drones hold flying height, also over a grounded prowler
      for (let k = 0; k < 2; k++) {
        const d = droneMeshes[i][k];
        d.visible = k < (p.drones || 0);
        if (!d.visible) continue;
        const sx = k === 0 ? -2.7 : 2.7;
        d.position.set(p.x + sx, CY + Math.sin(visual.time * 3.2 + k * 2) * 0.18, p.z + 0.9);
        d.rotation.set(0, 0, flight.bank + (p.bank || 0) * 0.8 - sx * 0.03);
        if (dt > 0.002 && (frameN + k) % 2 === 0) fx.exhaust(p.x + sx, CY, p.z + 1.9, [0.8, 2.6, 3.4, 0.8], [0.1, 0.5, 1.6, 0], 0.4);
      }
      if (state.overdriveTimer > 0 && dt > 0.002 && frameN % 2 === 0) fx.glint(p.x + (Math.random() - 0.5) * 3, py, p.z + (Math.random() - 0.5) * 3, [1.4, 3.4, 3.8, 1]);
      mesh.traverse((ch) => { if (ch.name === 'exhaust') ch.scale.z = 0.75 + 2.8 * (p.thrust || 0) + Math.sin(visual.time * 41 + i + ch.position.x * 9) * 0.3; });
      if (dt > 0.002 && mt < 0.5) {
        const c0 = i === 0 ? [3.2, 2.0, 0.8, 0.9] : [0.9, 2.4, 3.4, 0.9], c1 = i === 0 ? [1.6, 0.3, 0.05, 0] : [0.1, 0.5, 1.8, 0];
        fx.exhaust(p.x - 0.52, py + 0.05, p.z + 1.7, c0, c1); fx.exhaust(p.x + 0.52, py + 0.05, p.z + 1.7, c0, c1);
        if (Math.abs(p.bank || 0) > 0.16) { fx.vapour(p.x - 1.75, py, p.z + 0.85); fx.vapour(p.x + 1.75, py, p.z + 0.85); }
      } else if (dt > 0.002 && (frameN + i) % 3 === 0 && (Math.abs(p.vx) + Math.abs(p.vz) > 3)) {
        fx.trailSmoke(p.x + (Math.random() - 0.5) * 2.4, deckY[i] + 0.3, p.z + 1.4, 0.6, 0.25);   // dust kicked up by the hover pods
      }
      const sy = groundY(p.sightX, p.sightZ) + 0.25;
      sg.position.set(p.sightX, sy, p.sightZ);
      sg.scale.setScalar(p.sightLocked ? 0.83 + Math.sin(visual.time * 9) * 0.04 : 1.0);
      sg.rotation.y = p.sightLocked ? Math.PI / 4 : 0;
      const base = p.sightOverHidden ? 0x3ef7ff : p.sightLocked ? 0xff4122 : (i === 0 ? 0xffef9e : 0x8be9ff);
      for (const ch of sg.children) {
        if (ch.name === 'outerRing' || ch.name === 'tick') ch.material.color.setHex(base);
        else if (ch.name === 'innerDot') ch.material.color.setHex(p.sightOverHidden ? 0xffffff : p.sightLocked ? 0xffe84a : 0xff3a2f);
      }
      const lp = ln.geometry.attributes.position;
      lp.setXYZ(0, p.x, py - 0.3, p.z - 1.2); lp.setXYZ(1, p.sightX, sy, p.sightZ); lp.needsUpdate = true;
      ln.material.opacity = (p.sightLocked ? 0.55 : 0.22) * (1 - flight.eye - flight.chase);
      sg.scale.multiplyScalar((1 - flight.eye * 0.5) * (1 - THREE.MathUtils.smoothstep(flight.chase, 0.24, 0.76)));
      if (flight.chase >= 0.76) sg.visible = false;
      if (flight.eye + flight.chase > 0.95) ln.visible = false;
    }

    const liveAir = new Set();
    for (const e of state.airEnemies) {
      liveAir.add(e.id);
      const m = addModel(airMap, e.id, () => buildAirModelV2(e.type), false);
      if (e.type === 'warden' && !m.userData.crest) {
        // each act's Warden wears its own colours
        const col = [0xffc94a, 0xff6a2a, 0x3ad8ff, 0xb48cff, 0xff3a6a][(e.variant || 1) - 1];
        const crest = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.09, 6, 5 + (e.variant || 1)), new THREE.MeshBasicMaterial({ color: col }));
        crest.rotation.x = Math.PI / 2; crest.position.y = 0.5; m.add(crest);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), new THREE.MeshBasicMaterial({ color: col })); eye.position.set(0, 0.75, 0.9); m.add(eye);
        m.userData.crest = crest;
      }
      if (m.userData.crest) m.userData.crest.rotation.z = visual.time * 1.4;
      m.position.set(e.x, CY, e.z);
      // v5.4: a machine rolls into its turns and noses down in a dive, eased so it never snaps
      const rollTo = clamp(-(e.vx || 0) * 0.075, -0.8, 0.8), ease = Math.min(1, (dt > 0.002 ? dt : 0.016) * 7);
      m.userData.roll = (m.userData.roll || 0) + (rollTo - (m.userData.roll || 0)) * ease;
      m.rotation.z = m.userData.roll;
      m.rotation.x = e.type === 'warden' ? 0 : clamp(((e.vz || 0) - 7) * 0.014, -0.12, 0.32);
      // ...and shows the damage it has taken: smoke, then fire
      if (e.maxHp >= 2 && dt > 0.002) {
        const hurt = 1 - e.hp / e.maxHp;
        if (hurt > 0.4 && (frameN + e.id) % 3 === 0) fx.trailSmoke(e.x + (Math.random() - 0.5) * 0.8, CY + 0.3, e.z - 0.6, 0.5 + hurt * 0.5, 0.3 - hurt * 0.14);
        if (hurt > 0.66 && (frameN + e.id) % 2 === 0) { fx.exhaust(e.x + (Math.random() - 0.5) * 0.9, CY + 0.2, e.z - 0.3, [3.2, 1.5, 0.3, 0.9], [1.4, 0.2, 0, 0], 0.8); if (frameN % 12 === 0) fx.sparks(e.x, CY, e.z, 4, 8); }
      }
      spin(m, dt);
      if (m.userData.petals) {
        const dist = e.shutterOpen ? 1.18 : 0.62;
        for (const pt of m.userData.petals) { const a = pt.userData.baseAngle; pt.position.set(Math.cos(a) * dist, 0, Math.sin(a) * dist); }
      }
      if (m.userData.baffle) {
        m.userData.baffle.material = e.baffleOn
          ? (m.userData.baffleGlowMat || (m.userData.baffleGlowMat = new THREE.MeshStandardMaterial({ color: 0xffe49c, emissive: 0xff8c1a, emissiveIntensity: 3.0, metalness: 0.8, roughness: 0.15 })))
          : (m.userData.baffleIdleMat || (m.userData.baffleIdleMat = new THREE.MeshStandardMaterial({ color: 0xbcc7cf, metalness: 0.85, roughness: 0.2 })));
      }
      m.scale.setScalar(e.type === 'warden' ? (e.hitFlash > 0 ? 1.46 : 1.4) : e.hitFlash > 0 ? 1.5 : 1.32);
      if (e.type === 'warden') m.rotation.z = -(e.vx || 0) * 0.02;
      m.rotation.z += flight.bank * 0.78;
      if (e.hitFlash > 0 && (frameN & 1)) fx.hitSpark(e.x, CY, e.z);
      if (dt > 0.002 && (frameN + e.id) % 3 === 0) fx.exhaust(e.x, CY, e.z - 1.2, [3.0, 1.5, 0.4, 0.7], [1.0, 0.2, 0.0, 0], 0.6);
    }
    pruneToWrecks(airMap, liveAir, state, 'air');

    const liveGround = new Set();
    let wakeN = 0;
    const p0 = state.players[0];
    for (const g of state.groundEnemies) {
      liveGround.add(g.id);
      // v3.6: the sim says what each machine stands on, and it is built to match: on deck as it is, on fluid as a boat,
      // over nothing as an airship
      const surf = g.surf || 'land';
      const m = addModel(groundMap, g.id, () => buildGroundModelV2(g.type, surf), true);
      m.visible = !g.hidden || g.detected;
      const t = terrain.groundAt(g.x, g.z);
      let gy;
      if (surf === 'air') { gy = t.w + 1.5 + Math.sin(visual.time * 1.3 + g.id) * 0.2; m.rotation.z = Math.sin(visual.time * 0.9 + g.id * 1.7) * 0.035 - (g.vx || 0) * 0.03; }
      else if (surf === 'water') { gy = Math.max(t.w, t.h) - (g.type === 'gunboat' ? 0 : 0.3) + Math.sin(visual.time * 1.7 + g.id) * 0.05; m.rotation.z = Math.sin(visual.time * 1.1 + g.id) * 0.025; }
      else gy = t.zt === 4 ? t.h : Math.max(t.h, t.w - 0.1);
      if (surf === 'air') m.rotation.z += flight.bank * 0.82;
      m.position.set(g.x, gy, g.z);
      // a machine that has driven off its footing (a train crossing a canal) still gets a pontoon
      const afloat = surf === 'land' && t.zt !== 4 && t.h < t.w - 0.35;
      if (afloat && !m.userData.float) { const f = makeFloat(g.r * 1.25 + 0.5); m.add(f); m.userData.float = f; }
      if (m.userData.float) m.userData.float.visible = afloat;
      if (surf === 'water' && g.type !== 'gunboat' && dt > 0.002 && (frameN + g.id) % 9 === 0) fx.vapour(g.x + (Math.random() - 0.5) * 2, t.w + 0.1, g.z + 2.2);
      spin(m, dt);
      if (m.userData.turretHead && p0) {
        // v5.4: the gun kicks back when it fires
        const head = m.userData.turretHead, a = Math.atan2(p0.x - g.x, p0.z - g.z);
        if (head.userData.bx === undefined) { head.userData.bx = head.position.x; head.userData.bz = head.position.z; head.userData.kick = 0; head.userData.cd = g.fireCd; }
        if (g.fireCd > head.userData.cd + 0.4 && !g.hidden) { head.userData.kick = 1; if (dt > 0.002) fx.muzzle(g.x + Math.sin(a) * 2.2, gy + 1.5, g.z + Math.cos(a) * 2.2); }
        head.userData.cd = g.fireCd;
        head.userData.kick = Math.max(0, head.userData.kick - (dt > 0.002 ? dt : 0.016) * 5);
        head.rotation.y = a;
        head.position.x = head.userData.bx - Math.sin(a) * 0.3 * head.userData.kick; head.position.z = head.userData.bz - Math.cos(a) * 0.3 * head.userData.kick;
      }
      // v5.5: launcher doors open just before a missile leaves and close behind it
      if (m.userData.hatches?.length) {
        const u = m.userData, cd = g.fireCd, step = dt > 0.002 ? dt : 0.016;
        if (u.hatchCd !== undefined && cd > u.hatchCd + 0.4) u.hatchT = 0.7;   // it just fired
        u.hatchCd = cd; u.hatchT = Math.max(0, (u.hatchT || 0) - step);
        const open = g.hidden ? 0 : Math.max(1 - THREE.MathUtils.smoothstep(cd, 0.25, 0.95), Math.min(1, u.hatchT / 0.35));
        m.userData.hatches[0].rotation.z = open * 1.95; if (m.userData.hatches[1]) m.userData.hatches[1].rotation.z = -open * 1.95;
      }
      // v5.4: armoured machines smoke, then burn, as they are worn down
      if (g.maxHp >= 2 && dt > 0.002) {
        const hurt = 1 - g.hp / g.maxHp;
        if (hurt > 0.3 && (frameN + g.id) % 3 === 0) fx.trailSmoke(g.x + (Math.random() - 0.5) * g.r, gy + 1.5, g.z + (Math.random() - 0.5) * g.r, 0.8, 0.2);
        if (hurt > 0.6 && (frameN + g.id) % 3 === 1) fx.exhaust(g.x + (Math.random() - 0.5) * g.r * 0.8, gy + 1.2, g.z, [3.2, 1.5, 0.3, 0.9], [1.4, 0.2, 0, 0], 1.0);
      }
      if (surf === 'water' && wakeN < 6) { const wu = terrain.U.uWake.value[wakeN++]; wu.set(g.x, state.worldZ - g.z, 1, g.type === 'gunboat' ? 1 : 0); }
      m.scale.setScalar(g.hitFlash > 0 ? 1.34 : 1.2);
      if (g.type === 'gunboat' && dt > 0.002 && (frameN + g.id) % 4 === 0) fx.vapour(g.x, t.w + 0.1, g.z + 1.6);
    }
    pruneToWrecks(groundMap, liveGround, state, 'ground');
    for (let i = wakeN; i < 6; i++) terrain.U.uWake.value[i].z = 0;

    const liveLm = new Set();
    for (const lm of state.landmarks) {
      liveLm.add(lm.id);
      const m = addModel(landmarkMap, lm.id, () => buildLandmarkV2(lm.id), true);
      const lt = terrain.groundAt(lm.x, lm.z);
      m.position.set(lm.x, lt.zt === 4 ? lt.h : Math.max(lt.h, lt.w), lm.z);     // above the clouds a landmark stays on the ground, far below
      spin(m, dt);
    }
    prune(landmarkMap, liveLm);

    if (state.boss) {
      if (!bossMesh || bossMeshId !== state.boss.id) {
        if (bossMesh) action.remove(bossMesh);
        bossMesh = buildBossModelV2(state.boss); bossMeshId = state.boss.id;
        shadowify(bossMesh, true); action.add(bossMesh);
      }
      bossMesh.visible = true;
      const b = state.boss;
      // v5.4: a beaten boss lists and settles while it blows apart
      bossSink = b.defeated ? Math.min(3.2, bossSink + (dt > 0.002 ? dt : 0) * 0.9) : 0;
      bossMesh.position.set(b.x, (b.act === 4 ? 1.5 : groundY(b.x, b.z)) - bossSink * 0.7, b.z);
      bossMesh.rotation.z = bossSink * 0.045; bossMesh.rotation.x = -bossSink * 0.02;
      spin(bossMesh, dt);
      for (const part of b.parts) {
        const pm = bossMesh.userData.partMeshes.get(part.id);
        if (!pm) continue;
        // v5.4: a destroyed part stays where it was, burnt out and slumped, instead of vanishing
        if (!part.alive && !pm.userData.wrecked) {
          pm.userData.wrecked = true; charHull(pm, 0.4);
          pm.scale.set(1, 0.62, 1); pm.rotation.x = (Math.random() - 0.5) * 0.3; pm.rotation.z = (Math.random() - 0.5) * 0.3; pm.position.y -= 0.2;
          const sh0 = pm.getObjectByName('coreShield'); if (sh0) sh0.visible = false;
        }
        pm.visible = true;
        if (part.alive) {
          const worn = 1 - part.hp / Math.max(1, part.maxHp || part.hp);
          if (worn > 0.45 && dt > 0.002 && (frameN + (part.x * 5 | 0)) % 4 === 0) fx.trailSmoke(part.x + (Math.random() - 0.5) * 1.5, 3.4, part.z, 0.9, 0.22);
          if (worn > 0.75 && dt > 0.002 && frameN % 3 === 0) fx.exhaust(part.x + (Math.random() - 0.5) * 1.2, 3.2, part.z, [3.2, 1.4, 0.3, 0.9], [1.4, 0.2, 0, 0], 1.1);
          pm.position.x = part.x - b.x; pm.position.z = part.z - b.z;
          pm.scale.setScalar(part.hitFlash > 0 ? 1.12 : 1.0);
          if (pm.userData.head && p0) pm.userData.head.rotation.y = Math.atan2(p0.x - part.x, p0.z - part.z);
          const sh = pm.getObjectByName('coreShield');
          if (sh) sh.visible = !!b.coreShielded;
        } else if (dt > 0.002 && (frameN + part.x * 7 | 0) % 5 === 0) {
          fx.trailSmoke(part.x, 3.2, part.z, 1.4, 0.16);
          if (frameN % 10 === 0) fx.exhaust(part.x, 3, part.z, [3.2, 1.4, 0.3, 0.9], [1.4, 0.2, 0, 0], 1.6);
        }
      }
    } else if (bossMesh) bossMesh.visible = false;

    const livePk = new Set();
    for (const pk of state.pickups) {
      livePk.add(pk.id);
      const m = addModel(pickupMap, pk.id, () => buildPickupModelV2(pk.kind), false);
      m.position.set(pk.x, CY, pk.z);
      m.rotation.y += 2.6 * dt;
      m.scale.setScalar(1 + Math.sin(visual.time * 8 + pk.id) * 0.12);
      if (dt > 0.002 && (frameN + pk.id) % 7 === 0) fx.glint(pk.x, CY, pk.z, [1.4, 3.2, 2.0, 1]);
    }
    prune(pickupMap, livePk);

    const liveSv = new Set();
    for (const sv of state.salvage || []) {
      liveSv.add(sv.id);
      const m = addModel(salvageMap, sv.id, buildSalvageModel, false);
      m.position.set(sv.x, state.skyLock ? CY - 1.6 : groundY(sv.x, sv.z), sv.z);
      spin(m, dt);
      m.scale.setScalar(Math.min(1, sv.age * 3) * (1 + Math.sin(visual.time * 6 + sv.id) * 0.06));
    }
    prune(salvageMap, liveSv);

    // form gates
    const liveGates = new Set();
    for (const g of state.gates || []) {
      liveGates.add(g.id);
      let m = gateMap.get(g.id);
      if (!m) { m = buildGate(g.kind); gateMap.set(g.id, m); action.add(m); }
      m.position.set(0, 0, g.z);
      const pulse = 0.7 + 0.3 * Math.sin(visual.time * 14 + g.id);
      for (const c of m.children) if (c.userData.pulse) c.material.opacity = c.userData.pulse * pulse;
    }
    prune(gateMap, liveGates);

    // cavern rockfalls: a ring that fills as the time runs out, then the rock itself
    const rocks = state.rocks || [];
    while (rockPool.length < rocks.length) rockPool.push(makeRock());
    for (let i = 0; i < rockPool.length; i++) {
      const rm = rockPool[i], rk = rocks[i];
      rm.visible = !!rk;
      if (!rk) continue;
      const ry = groundY(rk.x, rk.z) + 0.3, u = 1 - Math.max(0, rk.t) / rk.dur;
      rm.position.set(rk.x, ry, rk.z);
      rm.userData.ring.scale.setScalar(rk.r); rm.userData.fill.scale.setScalar(Math.max(0.05, rk.r * u));
      rm.userData.ring.material.opacity = 0.55 + 0.4 * Math.sin(visual.time * (10 + 22 * u));
      const fall = rk.t < 0.62;
      rm.userData.rock.visible = fall;
      if (fall) { rm.userData.rock.position.y = (rk.t / 0.62) * 40 + 1.2; rm.userData.rock.rotation.set(visual.time * 3, visual.time * 2.2, 0); }
      if (dt > 0.002 && (frameN + i) % 3 === 0) fx.trailSmoke(rk.x + (Math.random() - 0.5) * rk.r * 1.6, ry + 1 + Math.random() * 8, rk.z + (Math.random() - 0.5) * rk.r * 1.6, 0.5, 0.35);   // dust sifting down
    }

    // which side of a boss core is open
    const bs = state.boss, core = bs && !bs.defeated && state.status === 'boss' ? bs.parts.find((pt) => pt.isCore && pt.alive) : null;
    coreRing.visible = !!core;
    if (core) {
      const keel = bs.corePlane === 'ground';
      coreRing.position.set(core.x, keel ? groundY(core.x, core.z) + 0.6 : CY + 0.2, core.z);
      coreRing.material.color.setHex(keel ? 0xffa030 : 0x5ce8ff);
      coreRing.material.opacity = bs.coreShielded ? 0.25 : 0.6 + 0.3 * Math.sin(visual.time * 8);
      coreRing.rotation.z = visual.time * (keel ? -1.2 : 1.2);
      coreRing.scale.setScalar(core.r * (keel ? 1.5 : 1.25));
    }
    if (terrain.U.uCraft) { const pp = state.players[0]; terrain.U.uCraft.value.set(pp ? pp.x : 0, pp ? pp.z : 0, pp && pp.alive && (pp.morphT || 0) > 0.5 ? 1 : 0); }

    let n = Math.min(pBullets.instanceMatrix.count, state.playerBullets.length);
    for (let i = 0; i < n; i++) {
      const b = state.playerBullets[i];
      _p.set(b.x, CY, b.z); _q.setFromEuler(_e.set(0, Math.atan2(-b.vx, -b.vz), 0));
      pBullets.setMatrixAt(i, _m.compose(_p, _q, _s.setScalar((b.drone ? 0.7 : 1) * (1 - flight.eye * 0.6 - flight.chase * 0.23))));
    }
    pBullets.count = n; pBullets.instanceMatrix.needsUpdate = true;
    pBulletMat.color.copy(state.overdriveTimer > 0 ? OD_COL : GUN_COL).multiplyScalar(1 - 0.55 * flight.eye - 0.32 * flight.chase);

    const gs = state.groundShots || [];
    n = Math.min(gShots.instanceMatrix.count, gs.length);
    for (let i = 0; i < n; i++) {
      const b = gs[i];
      _p.set(b.x, deckY[b.owner || 0] + 1.25, b.z); _q.setFromEuler(_e.set(0, Math.atan2(-b.vx, -b.vz), 0));
      gShots.setMatrixAt(i, _m.compose(_p, _q, _s.setScalar(1 - flight.eye * 0.55)));
    }
    gShots.count = n; gShots.instanceMatrix.needsUpdate = true;

    const pm = state.playerMissiles || [];
    n = Math.min(msls.instanceMatrix.count, pm.length);
    for (let i = 0; i < n; i++) {
      const b = pm[i];
      const y = b.plane === 'ground' ? deckY[b.owner || 0] + 1.3 : CY;
      _p.set(b.x, y, b.z); _q.setFromEuler(_e.set(0, Math.atan2(-b.vx, -b.vz), 0));
      msls.setMatrixAt(i, _m.compose(_p, _q, _s.setScalar(1)));
      if (dt > 0.002) { fx.trailSmoke(b.x, y, b.z, 0.35, 0.75); fx.exhaust(b.x, y, b.z, [3.4, 2.2, 0.8, 0.9], [1.6, 0.3, 0.05, 0], 0.5); }
    }
    msls.count = n; msls.instanceMatrix.needsUpdate = true;

    while (bombPool.length < state.playerBombs.length) { const m = new THREE.Mesh(bombGeo, bombMat); m.castShadow = true; action.add(m); bombPool.push(m); }
    for (let i = 0; i < bombPool.length; i++) {
      const m = bombPool[i];
      if (i < state.playerBombs.length) {
        const b = state.playerBombs[i];
        m.visible = true; m.position.set(b.x, b.y, b.z); m.rotation.x = 0.8 + (b.t / b.dur) * 1.4;
        if (dt > 0.002) fx.trailSmoke(b.x, b.y, b.z, 0.3, 0.8);
      } else m.visible = false;
    }

    n = Math.min(sHalo.instanceMatrix.count, state.enemyShots.length);
    for (let i = 0; i < n; i++) {
      const s = state.enemyShots[i];
      // shots that can reach a grounded prowler are drawn down at its level; the rest pass overhead, drawn smaller
      const low = p0 ? (p0.morphT || 0) : 0, over = s.src === 'air';
      // Keep a close pass from covering the windshield with a single projectile.
      const size = 1 - flight.eye * (1 - clamp(((p0?.z ?? 0) - s.z) * 0.045, 0.16, 1));
      const pulse = size * (s.kind === 'missile' ? 1.38 : 1.0 + Math.sin(visual.time * 18 + s.id) * 0.12) * (over ? 1 - 0.4 * low : 1);
      const sy = shotHeight(s, p0);
      _p.set(s.x, sy, s.z);
      sHalo.setMatrixAt(i, _m.compose(_p, _q.identity(), _s.setScalar(0.98 * pulse)));
      sMid.setMatrixAt(i, _m.compose(_p, _q, _s.setScalar(0.7 * pulse)));
      sCore.setMatrixAt(i, _m.compose(_p, _q, _s.setScalar(0.38 * pulse)));
      if (s.kind === 'missile' && dt > 0.002) fx.trailSmoke(s.x, sy, s.z, 0.45, 0.7);
    }
    sHalo.count = sMid.count = sCore.count = n;
    sHalo.instanceMatrix.needsUpdate = sMid.instanceMatrix.needsUpdate = sCore.instanceMatrix.needsUpdate = true;

    while (minePool.length < state.enemyMines.length) {
      const g = new THREE.Group();
      const core = new THREE.Mesh(mineGeo, mineMat); const hl = new THREE.Mesh(mineGeo, mineHaloMat); hl.scale.setScalar(1.35);
      g.add(hl); g.add(core); action.add(g); minePool.push(g);
    }
    for (let i = 0; i < minePool.length; i++) {
      const m = minePool[i];
      if (i < state.enemyMines.length) {
        const mn = state.enemyMines[i];
        m.visible = true; m.position.set(mn.x, CY, mn.z); m.rotation.y += 4 * dt; m.scale.setScalar(0.9 + Math.sin(mn.age * 20) * 0.25);
      } else m.visible = false;
    }
  }

  const _sv = new THREE.Vector3();
  function render(state, dt, events = []) {
    visual.time += dt;
    visual.shakeMag = Math.max(0, visual.shakeMag - dt * 2.4);
    visual.flashMag = Math.max(0, visual.flashMag - dt * 2.8);
    visual.hurt = Math.max(0, visual.hurt - dt * 1.6);

    terrain.update(state, visual.time);
    stage = terrain.stageMix();
    fx.begin(dt, visual.time, state.worldZ);
    {
      const hp = state.players[0];
      lamp.intensity = hp && hp.alive ? 230 * stage.enc : 0;
      if (hp) { const my = (hp.morphT || 0); lamp.position.set(hp.x, CY * (1 - my) + (deckY[0] + 2.4) * my, hp.z + 0.5); lamp.target.position.set(hp.x, deckY[0], hp.z - 15); }
    }

    // camera: cutscene > photo mode > gameplay
    if ((visual.cutsceneCam || visual.photoMode) && camera.fov !== rig.fov) {
      camera.fov = rig.fov; camera.updateProjectionMatrix();
    }
    if (visual.cutsceneCam) {
      const c = visual.cutsceneCam;
      camera.up.set(0, 1, 0); camera.position.set(c.x, c.y, c.z); camera.lookAt(c.lx, c.ly, c.lz);
    } else if (visual.photoMode) {
      const p0 = state.players[0] || { x: 0, z: 6 }, r = visual.photoDist;
      camera.up.set(0, 1, 0);
      camera.position.set(p0.x + Math.sin(visual.photoYaw) * Math.cos(visual.photoPitch) * r, 6 + Math.sin(visual.photoPitch) * r, p0.z + Math.cos(visual.photoYaw) * Math.cos(visual.photoPitch) * r);
      camera.lookAt(p0.x, 4, p0.z - 2);
    } else {
      const p0 = state.players[0] || { x: 0 };
      const shake = visual.screenShake ? visual.shakeMag : 0;
      const sx = Math.sin(visual.time * 67) * shake * 0.7, sz = Math.cos(visual.time * 59) * shake * 0.7, sy = Math.sin(visual.time * 83) * shake * 0.4;
      const camX = (p0.x || 0) * 0.12;
      updateRig(state, dt > 0.002 ? Math.min(dt, 0.05) : 0);
      const f = rigFit(rig.pitch);
      if (f) {
        const pr = THREE.MathUtils.degToRad(f.deg), d = f.d * rig.zoom;
        const fx0 = (p0.x || 0) * rig.follow, fz0 = ((p0.z ?? 8) - 8) * rig.follow * 0.55;
        camera.position.set(camX + fx0 + sx, d * Math.sin(pr) + sy, f.tz + fz0 + d * Math.cos(pr) + sz);
        camera.up.set(Math.sin(rig.roll), Math.cos(rig.roll), 0);
        camera.lookAt(camX * 0.5 + fx0 + sx * 0.5, 0, f.tz + fz0);
        const fv = rig.fov + rig.fovAdd;
        if (Math.abs(camera.fov - fv) > 0.02) { camera.fov = fv; camera.updateProjectionMatrix(); }
      } else {
        camera.position.set(camBase.pos.x + camX + sx, camBase.pos.y + sy, camBase.pos.z + sz);
        camera.lookAt(camX * 0.5 + sx * 0.5, 0, camBase.tz);
      }
    }
    flight.update(state, dt, visual);
    curWorldZ = state.worldZ;
    handleEvents(state, events);
    syncEntities(state, dt);
    updateWrecks(state, dt > 0.002 ? Math.min(dt, 0.05) : 0);
    updateRipples(dt);
    updateTraffic(state);
    updateSteam(state, dt);
    updateShafts(state);
    terrain.U.uRain.value = L.rain || 0;
    if (sky.lastStrike.fresh) { sky.lastStrike.fresh = false; flash(sky.lastStrike.x, 5, sky.lastStrike.z, [1.3, 1.5, 2.1], 40, 0.35); fx.groundBurst(sky.lastStrike.x, groundY(sky.lastStrike.x, sky.lastStrike.z), sky.lastStrike.z, 0.5, false); }
    flight.dive(state, playerMeshes[0], dt);
    const hull = playerMeshes[0].position;
    terrain.U.uChase.value.set(hull.x, hull.y, hull.z, flight.chase);
    // overhead view: keep a 3-unit window open through anything that crosses above the craft
    const p0 = state.players[0];
    terrain.U.uOver.value.set(hull.x, hull.y, hull.z, p0 && p0.alive && !visual.photoMode && !visual.cutsceneCam ? 3.0 * Math.max(0, 1 - (flight.chase + flight.eye + flight.side) * 4) : 0);
    // boss fights: ease the ground down to 62% so the machine reads against busy terrain
    const bossOn = state.boss && !state.boss.defeated && (state.status === 'boss' || state.status === 'boss_intro');
    const dimTo = bossOn && !visual.photoMode ? 0.62 : 1;
    terrain.U.uDim.value += (dimTo - terrain.U.uDim.value) * Math.min(1, dt * 1.6);
    const boost = state.players[0]?.thrust || 0;
    if (boost && !visual.photoMode && !visual.cutsceneCam) {
      camera.fov += 6 * boost;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld(true);
    atmosphere(state, dt);
    curWorldZ = state.worldZ;
    collectGlow(state, dt);
    post.setCamera(camera);
    flight.draw(state);
    fx.end();

    // screen-space shock rings
    const P = post.U;
    for (let i = 0; i < 4; i++) {
      const s = fx.shocks[i], u = P.uShock.value[i];
      if (!s) { u.set(0, 0, 0, 0); continue; }
      _sv.set(s.x, s.y, state.worldZ - s.wz).applyMatrix4(action.matrixWorld).project(camera);
      const k = s.age / s.ttl;
      u.set(_sv.x * 0.5 + 0.5, _sv.y * 0.5 + 0.5, s.age * s.speed, s.strength * (1 - k) * (visual.reducedFlash ? 0.4 : 1));
    }
    P.uFlash.value.w = visual.flashMag * (visual.reducedFlash ? 0.12 : 0.4);
    P.uHurt.value = visual.hurt;
    P.uShotDensity.value = Math.min(1, state.enemyShots.length / 24);

    mirrorPass(state);
    renderer.setRenderTarget(post.target);
    renderer.clear();
    renderer.render(scene, camera);
    motionPass(dt);
    post.render();
  }

  // Solid machines and the craft carry camera layer 5, which the mirror and the motion pass draw. Shots are left
  // out (a mirrored or smeared shot could be taken for a real one), and so are sights, rings and light shafts.
  const OBJ_ONBR = THREE.Object3D.prototype.onBeforeRender, _v2 = new THREE.Vector2();
  function markLayers() {
    for (const c of action.children) {
      if (c.isInstancedMesh || c.isLine || c.renderOrder >= 50 || c === beam || shafts.includes(c) || bombSights.includes(c) || prowlRings.includes(c) || dropLines.includes(c) || c === coreRing) continue;
      if (c.userData.mirrorN !== c.children.length) {
        c.traverse((o) => { o.layers.enable(5); if (o.isMesh && o.onBeforeRender === OBJ_ONBR) o.onBeforeRender = velHook; });
        c.userData.mirrorN = c.children.length;
      }
    }
  }
  // ---- v5.5 motion blur: screen-space motion of the layer-5 meshes since the last frame, at half size. Each mesh
  // keeps last frame's world matrix; the override material compares the two projections.
  const vel = HI && post.floatOK ? {
    rt: new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: true }),
    cam: new THREE.Matrix4(), prevVP: new THREE.Matrix4(), on: false, have: false, list: [],
    mat: new THREE.ShaderMaterial({
      uniforms: { uPrev: { value: new THREE.Matrix4() } },
      vertexShader: `uniform mat4 uPrev; varying vec4 vC; varying vec4 vP;
        void main(){ vC = projectionMatrix * modelViewMatrix * vec4(position, 1.0); vP = uPrev * vec4(position, 1.0); gl_Position = vC; }`,
      fragmentShader: `varying vec4 vC; varying vec4 vP;
        void main(){ gl_FragColor = vec4((vC.xy / vC.w - vP.xy / vP.w) * 0.5, 0.0, 1.0); }`,
    }),
  } : null;
  function velHook() {
    if (!vel || !vel.on) return;
    vel.mat.uniforms.uPrev.value.multiplyMatrices(vel.prevVP, this.userData.prevMW || this.matrixWorld);
    vel.mat.uniformsNeedUpdate = true;
    vel.list.push(this);
  }
  function motionPass(dt) {
    if (!vel) return;
    const P = post.U;
    const moving = dt > 0.002 && !visual.photoMode && !visual.cutsceneCam && flight.side < 0.05;
    markLayers();
    const size = renderer.getDrawingBufferSize(_v2);
    const rw = Math.max(64, Math.round(size.x / 2)), rh = Math.max(64, Math.round(size.y / 2));
    if (vel.rt.width !== rw || vel.rt.height !== rh) vel.rt.setSize(rw, rh);
    const src = renderer.getRenderTarget(), mask = camera.layers.mask, over = scene.overrideMaterial;
    const shadowWas = renderer.shadowMap.autoUpdate, clearC = renderer.getClearColor(new THREE.Color()), clearA = renderer.getClearAlpha();
    vel.on = true; vel.list.length = 0;
    camera.layers.set(5); scene.overrideMaterial = vel.mat; renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(vel.rt); renderer.setClearColor(0x000000, 0); renderer.clear();
    if (vel.have && moving) renderer.render(scene, camera);
    vel.on = false;
    camera.layers.mask = mask; scene.overrideMaterial = over; renderer.shadowMap.autoUpdate = shadowWas;
    renderer.setClearColor(clearC, clearA); renderer.setRenderTarget(src);
    // this frame becomes the previous one
    for (const c of action.children) if (c.userData.mirrorN !== undefined) c.traverse((o) => { if (o.isMesh) (o.userData.prevMW ||= new THREE.Matrix4()).copy(o.matrixWorld); });
    vel.prevVP.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); vel.have = true;
    P.tVel.value = vel.rt.texture; P.uMB.value = moving ? 0.9 : 0;
  }

  // ---- v5.5 reflections: the machines and the craft mirrored in open water (desktop tier). Only the action group is
  // drawn, from a camera mirrored about the water height near the middle of the screen and clipped at the surface
  // (an oblique near plane, as three.js's Reflector does), into a quarter-size target the water shader samples.
  const mirror = HI ? {
    rt: new THREE.WebGLRenderTarget(4, 4, { type: post.floatOK ? THREE.HalfFloatType : THREE.UnsignedByteType }),
    cam: new THREE.PerspectiveCamera(), plane: new THREE.Plane(), clip: new THREE.Vector4(), q: new THREE.Vector4(),
    tm: new THREE.Matrix4(), a: new THREE.Vector3(), b: new THREE.Vector3(), n: new THREE.Vector3(0, 1, 0), rot: new THREE.Matrix4(), saved: [],
  } : null;
  function mirrorPass(state) {
    const U = terrain.U;
    U.uReflK.value = 0;
    if (!mirror || flight.side > 0.05 || stage.enc > 0.6) return;
    // the water height where there is water near the middle of the view
    let w = -Infinity;
    for (const [x, z] of [[0, -6], [-9, 0], [9, 0], [0, 6], [-5, -12], [5, -12], [0, 0]]) {
      const g = terrain.groundAt(x, z); if (g.w > g.h + 0.05 && g.w > w) w = g.w;
    }
    if (w === -Infinity) return;
    const M = mirror, cam = M.cam, src = renderer.getRenderTarget();
    const size = renderer.getDrawingBufferSize(_v2);
    const rw = Math.max(64, Math.round(size.x / 4)), rh = Math.max(64, Math.round(size.y / 4));
    if (M.rt.width !== rw || M.rt.height !== rh) M.rt.setSize(rw, rh);
    const pos = M.a.set(0, w, 0);
    const view = M.b.subVectors(pos, camera.position).reflect(M.n).negate().add(pos);
    M.rot.extractRotation(camera.matrixWorld);
    const look = new THREE.Vector3(0, 0, -1).applyMatrix4(M.rot).add(camera.position);
    const target = pos.clone().sub(look).reflect(M.n).negate().add(pos);
    cam.position.copy(view);
    cam.up.set(0, 1, 0).applyMatrix4(M.rot).reflect(M.n);
    cam.lookAt(target);
    cam.fov = camera.fov; cam.aspect = camera.aspect; cam.near = camera.near; cam.far = camera.far;
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    M.tm.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    // oblique clip at the surface so nothing under the water shows in the reflection
    M.plane.setFromNormalAndCoplanarPoint(M.n, M.a.set(0, w, 0)).applyMatrix4(cam.matrixWorldInverse);
    M.clip.set(M.plane.normal.x, M.plane.normal.y, M.plane.normal.z, M.plane.constant);
    const e = cam.projectionMatrix.elements;
    M.q.set((Math.sign(M.clip.x) + e[8]) / e[0], (Math.sign(M.clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    M.clip.multiplyScalar(2 / M.clip.dot(M.q));
    e[2] = M.clip.x; e[6] = M.clip.y; e[10] = M.clip.z + 1 - 0.003; e[14] = M.clip.w;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    // draw only the machines and the craft (camera layer 5), on a clear background. Shots are left out: a mirrored
    // shot could be taken for a real one. So are sights, rings and light shafts.
    markLayers();
    if (!M.lit) { M.lit = true; for (const c of scene.children) if (c.isLight) c.layers.enable(5); }
    cam.layers.set(5);
    const shadowWas = renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate = false;
    const clearC = renderer.getClearColor(new THREE.Color()), clearA = renderer.getClearAlpha();
    renderer.setRenderTarget(M.rt); renderer.setClearColor(0x000000, 0); renderer.clear();
    renderer.render(scene, cam);
    renderer.setClearColor(clearC, clearA);
    renderer.shadowMap.autoUpdate = shadowWas;
    renderer.setRenderTarget(src);
    U.uRefl.value = M.rt.texture; U.uReflM.value.copy(M.tm); U.uReflK.value = 0.6 * THREE.MathUtils.clamp((U.uDim.value - 0.62) / 0.38, 0.25, 1);   // quieter in boss fights, like the ground
  }

  function warmup(dummyState) {
    resize(window.innerWidth || 1280, window.innerHeight || 720);
    if (dummyState) {
      // v5.4: show the shafts, the headlamp beam and the lightning bolt once so their shaders compile now, and build
      // the boat and airship hulls now instead of when the first one sails into view
      warming = true; sky.boltMesh.visible = true;
      for (const type of GROUND_TYPES_V2) for (const surf of ['water', 'air']) buildGroundModelV2(type, surf);
      render(dummyState, 0.016, []);
      renderer.compile(scene, camera);
      post.compile();
      render(dummyState, 0.016, []);
      warming = false; sky.boltMesh.visible = false;
    }
  }

  function projectToScreen(wx, wy, wz) {
    const v = new THREE.Vector3(wx, wy, wz).applyMatrix4(action.matrixWorld).project(camera);
    const rect = canvas.getBoundingClientRect();
    return { x: (v.x * 0.5 + 0.5) * rect.width, y: (-v.y * 0.5 + 0.5) * rect.height, inView: v.x >= -1 && v.x <= 1 && v.y >= -1 && v.y <= 1 && v.z >= -1 && v.z <= 1 };
  }

  function clearEntities() {
    for (const w of wrecks) action.remove(w.m); wrecks.length = 0; killed.clear(); rips.length = 0;
    flashes.length = 0; glowBegin(_gm); glowEnd();
    for (const map of [airMap, groundMap, pickupMap, landmarkMap, salvageMap, gateMap]) { for (const m of map.values()) action.remove(m); map.clear(); }
    if (bossMesh) { action.remove(bossMesh); bossMesh = null; bossMeshId = null; }
    flight.reset(); fx.clear(); sky.reset();
  }

  return { mirrorTarget: () => mirror?.rt, motionTarget: () => vel?.rt, flight, showKestrel, renderer, scene, camera, visual, qualityTier, setResolutionScale, getResolutionScale: () => resScale, resize, render, warmup, setOptions, projectToScreen, shotHeight, groundY, clearEntities, getShotTheme: () => shotTheme, terrain, fx, post, getStage: () => stage };
}
