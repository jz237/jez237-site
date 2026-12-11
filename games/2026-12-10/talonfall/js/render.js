// Talonfall 2026 renderer (v2). Ties together the streamed terrain, sky and weather, GPU particles and the
// HDR post pipeline, and draws the sim's entities. The sim never depends on anything in here.
import * as THREE from '../vendor/three.module.min.js?v=2';
import { PLAYFIELD, SHOT_THEMES } from './config.js?v=2';
import { buildAirModelV2, buildGroundModelV2, buildPickupModelV2 } from './gfx/units.js?v=2';
import { buildLandmarkV2 } from './gfx/landmarks.js?v=2';
import { buildBossModelV2 } from './gfx/bosses.js?v=2';
import { makeNoiseTextures, makeSpriteAtlas, clamp, lerp } from './gfx/util.js?v=2';
import { LOOKS } from './gfx/looks.js?v=2';
import { createTerrain } from './gfx/terrain.js?v=2';
import { createFX } from './gfx/fx.js?v=2';
import { createSky } from './gfx/sky.js?v=2';
import { createPost } from './gfx/post.js?v=2';
import { buildHeroCraft, poseCraft } from './gfx/craft.js?v=2';

const NUM = ['cloudLow', 'cloudHigh', 'cloudShadow', 'rain', 'snowfall', 'ash', 'embers', 'dust', 'mist', 'lightning', 'aurora', 'eclipse', 'beams',
  'exposure', 'contrast', 'saturation', 'bloom', 'haze', 'vignette', 'fogDensity', 'ambient'];
const AIR_SIZE = { gunship: 1.5, minelayer: 1.4, splitter: 1.2, shutter: 1.2, mirror: 1.1, missile: 0.5, escort: 0.8 };

export function createRenderer(canvas, opts = {}) {
  const isPhone = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent || '') || Math.min(window.innerWidth, window.innerHeight) < 620;
  const qualityTier = opts.qualityTier || (isPhone ? 'mobile' : 'high');
  const HI = qualityTier === 'high';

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

  const terrain = createTerrain({ scene, tier: qualityTier, tex });
  const groundY = (x, sz) => { const g = terrain.groundAt(x, sz); return Math.max(g.h, g.w); };
  const fx = createFX({ scene, tier: qualityTier, atlas, groundAt: terrain.groundAt });
  const sky = createSky({ scene, tier: qualityTier, tex, fxShared: fx.shared });

  const pmrem = new THREE.PMREMGenerator(renderer);
  let envRT = null, envRegion = -1;

  // ---- players, sights ----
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
    scene.add(playerMeshes[i]);

    const sg = new THREE.Group();
    const ringMat = (color, order) => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, depthTest: false, depthWrite: false, fog: false });
    const halo = new THREE.Mesh(new THREE.RingGeometry(1.38, 2.2, 40), ringMat(0x05060a)); halo.material.opacity = 0.92;
    halo.rotation.x = -Math.PI / 2; halo.renderOrder = 94; sg.add(halo);
    const outer = new THREE.Mesh(new THREE.RingGeometry(1.6, 1.98, 40), ringMat(0xffffff));
    outer.rotation.x = -Math.PI / 2; outer.position.y = 0.04; outer.renderOrder = 95; outer.name = 'outerRing'; sg.add(outer);
    for (let k = 0; k < 4; k++) { // corner ticks
      const tick = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.75), ringMat(0xffffff));
      tick.rotation.x = -Math.PI / 2; tick.rotation.z = k * Math.PI / 2;
      tick.position.set(Math.sin(k * Math.PI / 2) * 2.55, 0.05, Math.cos(k * Math.PI / 2) * 2.55);
      tick.renderOrder = 95; tick.name = 'tick'; sg.add(tick);
    }
    const dot = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.5, 4), ringMat(0xff2820));
    dot.rotation.x = -Math.PI / 2; dot.position.y = 0.06; dot.renderOrder = 96; dot.name = 'innerDot'; sg.add(dot);
    sg.visible = false; scene.add(sg); bombSights.push(sg);

    const lGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const line = new THREE.Line(lGeo, new THREE.LineBasicMaterial({ color: 0xfff0b5, transparent: true, opacity: 0.38, depthTest: false, fog: false }));
    line.renderOrder = 93; line.visible = false; line.frustumCulled = false; scene.add(line); dropLines.push(line);
  }

  // ---- entity maps ----
  const airMap = new Map(), groundMap = new Map(), pickupMap = new Map(), landmarkMap = new Map();
  let bossMesh = null, bossMeshId = null;

  // ---- instanced projectiles ----
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler();
  const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  const inst = (geo, mat, cap, order) => { const m = new THREE.InstancedMesh(geo, mat, cap); m.frustumCulled = false; m.renderOrder = order; m.count = 0; scene.add(m); return m; };

  const pBulletGeo = new THREE.CapsuleGeometry(0.12, 1.7, 3, 8); pBulletGeo.rotateX(Math.PI / 2);
  const pBulletMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 3.0, 1.7), fog: false });
  const pBullets = inst(pBulletGeo, pBulletMat, 160, 23);

  let shotTheme = SHOT_THEMES.standard;
  const shotGeo = new THREE.SphereGeometry(1, 14, 10);
  const shotMat = (order) => new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false });
  const sHaloMat = shotMat(), sMidMat = shotMat(), sCoreMat = shotMat();
  const sHalo = inst(shotGeo, sHaloMat, 320, 100), sMid = inst(shotGeo, sMidMat, 320, 101), sCore = inst(shotGeo, sCoreMat, 320, 102);
  function applyShotTheme() {
    sHaloMat.color.setHex(shotTheme.halo);
    // only mildly over-bright: a hotter colour bleaches toward white and loses the reserved hue
    sMidMat.color.setHex(shotTheme.mid).multiplyScalar(1.25);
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

  function setOptions(o = {}) {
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
    const dpr = Math.min(window.devicePixelRatio || 1, HI ? 2.0 : 1.6);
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
  }

  // ---- atmosphere ----
  const L = {}; const env = {
    skyTop: new THREE.Color(), skyHor: new THREE.Color(), sunDir: new THREE.Vector3(0, 1, 0), sunCol: new THREE.Color(), fogC: new THREE.Color(), cloudColor: new THREE.Color(),
  };
  const _ca = new THREE.Color(), _cb = new THREE.Color(), _tint = new THREE.Vector3(), _g = new THREE.Vector3();
  const mixHex = (a, b, t, out) => out.set(a).lerp(_cb.set(b), t);
  let bolt = 0, lastScroll = 11;
  function atmosphere(state, dt) {
    const mx = terrain.centreMix();
    const A = mx.regA, B = mx.regB, t = mx.t, LA = LOOKS[A.id], LB = LOOKS[B.id];
    for (const k of NUM) L[k] = lerp(LA[k], LB[k], t);
    _tint.set(lerp(LA.tint[0], LB.tint[0], t), lerp(LA.tint[1], LB.tint[1], t), lerp(LA.tint[2], LB.tint[2], t));

    mixHex(A.skyZenith, B.skyZenith, t, env.skyTop);
    mixHex(A.skyHorizon, B.skyHorizon, t, env.skyHor);
    mixHex(A.fog, B.fog, t, env.fogC);
    mixHex(A.sunColor, B.sunColor, t, env.sunCol);
    mixHex(LA.cloudColor, LB.cloudColor, t, env.cloudColor);
    env.sunDir.set(lerp(A.sunPos[0], B.sunPos[0], t), lerp(A.sunPos[1], B.sunPos[1], t), lerp(A.sunPos[2], B.sunPos[2], t)).normalize();
    if (env.sunDir.y < 0.28) { env.sunDir.y = 0.28; env.sunDir.normalize(); }

    const sunI = lerp(A.sunIntensity, B.sunIntensity, t) * 1.5 * (1 - L.eclipse * 0.35);
    sun.color.copy(env.sunCol); sun.intensity = sunI;
    sun.target.position.set(0, 0, -6);
    sun.position.copy(env.sunDir).multiplyScalar(150).add(sun.target.position);
    mixHex(A.hemiSky, B.hemiSky, t, hemi.color);
    mixHex(A.hemiGround, B.hemiGround, t, hemi.groundColor);
    hemi.intensity = lerp(A.hemiIntensity, B.hemiIntensity, t) * 0.8 * L.ambient * (1 + bolt * 2.2);

    scene.fog.color.copy(env.fogC);
    scene.fog.density = L.fogDensity * (1 + L.mist * 0.15);
    fx.shared.uFogC.value.set(env.fogC.r, env.fogC.g, env.fogC.b);
    fx.shared.uFogD.value = scene.fog.density;
    fx.shared.uGain.value = clamp(0.95 / L.exposure, 0.55, 1.25);   // keep fire orange, not white, in dark regions
    _ca.copy(hemi.color).multiplyScalar(hemi.intensity * 0.3).add(_cb.copy(sun.color).multiplyScalar(sunI * 0.22));
    fx.shared.uLit.value.set(_ca.r, _ca.g, _ca.b);

    const scroll = dt > 1e-4 ? clamp((state.worldZ - lastWorldZ) / dt, 0, 30) : lastScroll;
    lastScroll = scroll; lastWorldZ = state.worldZ;
    bolt = sky.update(dt, state.worldZ, L, env, clamp(scroll / 11, 0.3, 1.5));
    if (visual.reducedFlash) bolt *= 0.25;

    // real environment reflections, regenerated when the region under the camera changes
    if (envRegion !== A.id && (HI || envRegion < 0)) {
      envRegion = A.id;
      const next = pmrem.fromScene(sky.envScene, 0, 0.1, 200);
      if (envRT) envRT.dispose();
      envRT = next; scene.environment = envRT.texture;
    }
    scene.environmentIntensity = 0.95 * L.ambient;

    const U = terrain.U;
    U.uCloud.value.set(L.cloudShadow * clamp(0.35 + L.cloudLow + L.cloudHigh, 0, 1), visual.time * 2.2, visual.time * 0.8);
    U.uSunC.value.copy(env.sunCol).multiplyScalar(sunI);
    U.uSkyC.value.copy(env.skyTop);
    _g.set(env.sunDir.x * 0.4, 0.88, -0.47).normalize().transformDirection(camera.matrixWorldInverse);
    U.uSunV.value.copy(_g);

    const P = post.U;
    const cine = visual.cinematic ? 1 : 0;
    P.uBloom.value = L.bloom * (0.55 + 0.45 * cine);
    P.uExposure.value = L.exposure * (1 + bolt * 0.9);
    P.uContrast.value = L.contrast; P.uSat.value = L.saturation; P.uTint.value.copy(_tint);
    P.uVig.value = L.vignette * (0.5 + 0.5 * cine);
    P.uGrain.value = 0.018 * cine; P.uCA.value = 0.005 * cine; P.uTilt.value = 0.5 * cine;
    P.uHaze.value = L.haze * (0.4 + 0.6 * cine);
    P.uTime.value = visual.time;
  }
  let lastWorldZ = 0;

  // ---- events -> effects ----
  const CY = PLAYFIELD.CRAFT_Y;
  function handleEvents(state, events) {
    for (const ev of events) {
      switch (ev.type) {
        case 'air_kill': {
          fx.airBurst(ev.x, CY, ev.z, AIR_SIZE[ev.kind] || 1);
          visual.shakeMag = Math.max(visual.shakeMag, 0.28); break;
        }
        case 'ground_kill': fx.groundBurst(ev.x, groundY(ev.x, ev.z), ev.z, 1.25, true); visual.shakeMag = Math.max(visual.shakeMag, 0.5); visual.flashMag = Math.max(visual.flashMag, 0.2); break;
        case 'bomb_impact': {
          const g = terrain.groundAt(ev.x, ev.z);
          if (g.h < g.w - 0.05) fx.waterBurst(ev.x, g.w, ev.z, 1.1);
          else fx.groundBurst(ev.x, g.h, ev.z, ev.hit ? 0.6 : 0.8, false);
          visual.shakeMag = Math.max(visual.shakeMag, ev.hit ? 0.3 : 0.2); break;
        }
        case 'chain_reaction': fx.megaBurst(ev.x, groundY(ev.x, ev.z), ev.z, 1.7); visual.shakeMag = Math.max(visual.shakeMag, 0.9); visual.flashMag = Math.max(visual.flashMag, 0.5); break;
        case 'boss_part_destroyed':
        case 'boss_explosion_burst': fx.megaBurst(ev.x, 3, ev.z, ev.isCore ? 2.6 : 1.5); visual.shakeMag = Math.max(visual.shakeMag, ev.isCore ? 1.2 : 0.7); visual.flashMag = Math.max(visual.flashMag, ev.isCore ? 0.7 : 0.35); break;
        case 'boss_part_hit': fx.hitSpark(ev.x, 3.6, ev.z); break;
        case 'boss_defeated': visual.flashMag = 0.9; visual.shakeMag = 1.4; break;
        case 'player_hit': fx.airBurst(ev.x, CY, ev.z, 1.6); visual.shakeMag = Math.max(visual.shakeMag, 1.0); visual.flashMag = Math.max(visual.flashMag, 0.6); visual.hurt = 1; break;
        case 'shield_hit': fx.ringPulse(ev.x, CY, ev.z, [1.0, 2.8, 3.6, 0.9], 9, 0.4); fx.hitSpark(ev.x, CY, ev.z, true); visual.shakeMag = Math.max(visual.shakeMag, 0.45); visual.hurt = Math.max(visual.hurt, 0.5); break;
        case 'shield_deflect':
        case 'reflect': fx.hitSpark(ev.x, ev.type === 'reflect' ? CY : groundY(ev.x, ev.z) + 1.5, ev.z, true); break;
        case 'special': fx.ringPulse(ev.x, CY, ev.z, [3.4, 3.0, 1.6, 1], 70, 0.7); fx.flare(ev.x, CY, ev.z, 26, 0.3, [3.6, 3.2, 2.2, 1], [2, 1, 0.2, 0], true); fx.shock(ev.x, CY, ev.z, 1.6, 0.9, 0.8); visual.shakeMag = Math.max(visual.shakeMag, 0.8); visual.flashMag = Math.max(visual.flashMag, 0.5); break;
        case 'mine_burst': fx.airBurst(ev.x, CY, ev.z, 0.6); break;
        case 'missile_launch': { const y = groundY(ev.x, ev.z); fx.smokeBurst(ev.x, y + 0.5, ev.z, 8, 0.8, 0.75, 1.5, 3, 1.4); fx.flare(ev.x, y + 1, ev.z, 4, 0.15, [3.4, 2.6, 1.4, 1], [2, 0.8, 0.1, 0]); break; }
        case 'pickup': fx.ringPulse(ev.x, CY, ev.z, [1.2, 3.2, 2.0, 1], 8, 0.45); for (let i = 0; i < 10; i++) fx.glint(ev.x, CY, ev.z, [1.6, 3.4, 2.2, 1]); break;
        case 'cache_revealed': { const y = groundY(ev.x, ev.z); fx.smokeBurst(ev.x, y + 0.3, ev.z, 8, 0.9, 0.7, 1, 3, 1.2); for (let i = 0; i < 14; i++) fx.glint(ev.x, y + 1, ev.z, [3.6, 3.0, 1.2, 1]); fx.ringPulse(ev.x, y + 0.3, ev.z, [3.0, 2.6, 1.2, 1], 9, 0.6, true); break; }
        case 'player_gun': { const p = state.players[ev.playerId] || state.players[0]; if (p) { const y = (p.morph || 0) > 0.5 ? groundY(p.x, p.z) + 0.95 : CY; fx.muzzle(p.x - 0.39, y, p.z - 1.5); fx.muzzle(p.x + 0.39, y, p.z - 1.5); } break; }
        case 'morph': {
          const gy = groundY(ev.x, ev.z);
          fx.ringPulse(ev.x, ev.form ? gy + 0.4 : CY, ev.z, [3.2, 2.6, 1.2, 0.9], 9, 0.45, !!ev.form);
          fx.sparks(ev.x, ev.form ? gy + 0.8 : CY, ev.z, 16, 12, [3.6, 3.0, 1.6, 1], [2.4, 0.8, 0.1, 0], 12);
          if (ev.form) fx.smokeBurst(ev.x, gy + 0.4, ev.z, 8, 0.8, 0.6, 0.8, 4, 0.9);
          fx.shock(ev.x, CY, ev.z, 0.3, 0.5, 0.35);
          break;
        }
        case 'ground_hit': fx.hitSpark(ev.x, groundY(ev.x, ev.z) + 1.0, ev.z); break;
        case 'checkpoint':
        case 'extra_life': { const p = state.players[0]; if (p) for (let i = 0; i < 16; i++) fx.glint(p.x, CY, p.z, [1.8, 3.2, 3.6, 1]); break; }
        default: break;
      }
    }
  }

  function addModel(map, id, build, receive) {
    let m = map.get(id);
    if (!m) { m = build(); shadowify(m, receive); scene.add(m); map.set(id, m); }
    return m;
  }
  function prune(map, live) { for (const [id, m] of map) if (!live.has(id)) { scene.remove(m); map.delete(id); } }
  const spin = (m, dt) => { for (const ap of m.userData.animParts || []) { if (ap.spinX) ap.mesh.rotation.x += ap.spinX * dt; if (ap.spinY) ap.mesh.rotation.y += ap.spinY * dt; if (ap.spinZ) ap.mesh.rotation.z += ap.spinZ * dt; } };

  let frameN = 0;
  function syncEntities(state, dt) {
    frameN++;
    for (let i = 0; i < 2; i++) {
      const p = state.players[i], mesh = playerMeshes[i], sg = bombSights[i], ln = dropLines[i];
      if (!p || !p.alive) { mesh.visible = sg.visible = ln.visible = false; continue; }
      const mo = p.morph || 0, mk = mo * mo * (3 - 2 * mo);
      const deckY = groundY(p.x, p.z) + 0.85;
      const py = CY + (deckY - CY) * mk;
      mesh.visible = true; sg.visible = ln.visible = mo < 0.5;
      mesh.position.set(p.x, py, p.z);
      mesh.rotation.set((p.pitch || 0) * (1 - mk), 0, (p.bank || 0) * (1 - mk));
      poseCraft(mesh, mo);
      mesh.visible = !(p.invuln > 0 && Math.floor(visual.time * 16) % 2 === 0);
      const shieldMesh = mesh.getObjectByName('shieldMesh');
      if (shieldMesh) shieldMesh.visible = p.shield > 0;
      mesh.traverse((ch) => { if (ch.name === 'exhaust') ch.scale.z = 0.75 + Math.sin(visual.time * 41 + i + ch.position.x * 9) * 0.3; });
      if (dt > 0.002 && mo > 0.5) {
        // crawler: dust kicked up behind the tracks while it moves
        if ((frameN & 1) === 0 && Math.hypot(p.vx || 0, p.vz || 0) > 2) { fx.trailSmoke(p.x - 1.1, deckY - 0.6, p.z + 1.6, 0.4, 0.55); fx.trailSmoke(p.x + 1.1, deckY - 0.6, p.z + 1.6, 0.4, 0.55); }
      } else if (dt > 0.002) {
        const c0 = i === 0 ? [3.2, 2.0, 0.8, 0.9] : [0.9, 2.4, 3.4, 0.9], c1 = i === 0 ? [1.6, 0.3, 0.05, 0] : [0.1, 0.5, 1.8, 0];
        fx.exhaust(p.x - 0.52, py + 0.05, p.z + 1.7, c0, c1); fx.exhaust(p.x + 0.52, py + 0.05, p.z + 1.7, c0, c1);
        if (Math.abs(p.bank || 0) > 0.16) { fx.vapour(p.x - 1.75, CY, p.z + 0.85); fx.vapour(p.x + 1.75, CY, p.z + 0.85); }
      }
      const sy = groundY(p.sightX, p.sightZ) + 0.25;
      sg.position.set(p.sightX, sy, p.sightZ);
      sg.scale.setScalar(p.sightLocked ? 0.86 + Math.sin(visual.time * 18) * 0.14 : 1.0);
      sg.rotation.y = p.sightLocked ? visual.time * 3.6 : visual.time * 0.5;
      const base = p.sightOverHidden ? 0x3ef7ff : p.sightLocked ? 0xff4229 : (i === 0 ? 0xffef9e : 0x8be9ff);
      for (const ch of sg.children) {
        if (ch.name === 'outerRing' || ch.name === 'tick') ch.material.color.setHex(base);
        else if (ch.name === 'innerDot') ch.material.color.setHex(p.sightOverHidden ? 0xffffff : p.sightLocked ? 0xffe84a : 0xff3a2f);
      }
      const lp = ln.geometry.attributes.position;
      lp.setXYZ(0, p.x, CY - 0.3, p.z - 1.2); lp.setXYZ(1, p.sightX, sy, p.sightZ); lp.needsUpdate = true;
      ln.material.opacity = p.sightLocked ? 0.55 : 0.22;
    }

    const liveAir = new Set();
    for (const e of state.airEnemies) {
      liveAir.add(e.id);
      const m = addModel(airMap, e.id, () => buildAirModelV2(e.type), false);
      m.position.set(e.x, CY, e.z);
      m.rotation.z = -(e.vx || 0) * 0.035;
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
      m.scale.setScalar(e.hitFlash > 0 ? 1.5 : 1.32);
      if (e.hitFlash > 0 && (frameN & 1)) fx.hitSpark(e.x, CY, e.z);
      if (dt > 0.002 && (frameN + e.id) % 3 === 0) fx.exhaust(e.x, CY, e.z - 1.2, [3.0, 1.5, 0.4, 0.7], [1.0, 0.2, 0.0, 0], 0.6);
    }
    prune(airMap, liveAir);

    const liveGround = new Set();
    const p0 = state.players[0];
    for (const g of state.groundEnemies) {
      liveGround.add(g.id);
      const m = addModel(groundMap, g.id, () => buildGroundModelV2(g.type), true);
      m.visible = !g.hidden || g.detected;
      const t = terrain.groundAt(g.x, g.z);
      m.position.set(g.x, g.type === 'gunboat' ? Math.max(t.w, t.h) : Math.max(t.h, t.w - 0.1), g.z);
      spin(m, dt);
      if (m.userData.turretHead && p0) m.userData.turretHead.rotation.y = Math.atan2(p0.x - g.x, p0.z - g.z);
      m.scale.setScalar(g.hitFlash > 0 ? 1.34 : 1.2);
      if (g.type === 'gunboat' && dt > 0.002 && (frameN + g.id) % 4 === 0) fx.vapour(g.x, t.w + 0.1, g.z + 1.6);
    }
    prune(groundMap, liveGround);

    const liveLm = new Set();
    for (const lm of state.landmarks) {
      liveLm.add(lm.id);
      const m = addModel(landmarkMap, lm.id, () => buildLandmarkV2(lm.id), true);
      m.position.set(lm.x, groundY(lm.x, lm.z), lm.z);
      spin(m, dt);
    }
    prune(landmarkMap, liveLm);

    if (state.boss) {
      if (!bossMesh || bossMeshId !== state.boss.id) {
        if (bossMesh) scene.remove(bossMesh);
        bossMesh = buildBossModelV2(state.boss); bossMeshId = state.boss.id;
        shadowify(bossMesh, true); scene.add(bossMesh);
      }
      bossMesh.visible = true;
      const b = state.boss;
      bossMesh.position.set(b.x, b.act === 4 ? 1.5 : groundY(b.x, b.z), b.z);
      spin(bossMesh, dt);
      for (const part of b.parts) {
        const pm = bossMesh.userData.partMeshes.get(part.id);
        if (!pm) continue;
        pm.visible = part.alive;
        if (part.alive) {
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

    let n = Math.min(pBullets.instanceMatrix.count, state.playerBullets.length);
    for (let i = 0; i < n; i++) { const b = state.playerBullets[i]; _m.makeTranslation(b.x, b.ground ? groundY(b.x, b.z) + 0.95 : CY, b.z); pBullets.setMatrixAt(i, _m); }
    pBullets.count = n; pBullets.instanceMatrix.needsUpdate = true;

    while (bombPool.length < state.playerBombs.length) { const m = new THREE.Mesh(bombGeo, bombMat); m.castShadow = true; scene.add(m); bombPool.push(m); }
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
      const pulse = s.kind === 'missile' ? 1.38 : 1.0 + Math.sin(visual.time * 18 + s.id) * 0.12;
      _p.set(s.x, CY + 0.4, s.z);
      sHalo.setMatrixAt(i, _m.compose(_p, _q.identity(), _s.setScalar(0.98 * pulse)));
      sMid.setMatrixAt(i, _m.compose(_p, _q, _s.setScalar(0.7 * pulse)));
      sCore.setMatrixAt(i, _m.compose(_p, _q, _s.setScalar(0.38 * pulse)));
      if (s.kind === 'missile' && dt > 0.002) fx.trailSmoke(s.x, CY + 0.4, s.z, 0.45, 0.7);
    }
    sHalo.count = sMid.count = sCore.count = n;
    sHalo.instanceMatrix.needsUpdate = sMid.instanceMatrix.needsUpdate = sCore.instanceMatrix.needsUpdate = true;

    while (minePool.length < state.enemyMines.length) {
      const g = new THREE.Group();
      const core = new THREE.Mesh(mineGeo, mineMat); const hl = new THREE.Mesh(mineGeo, mineHaloMat); hl.scale.setScalar(1.35);
      g.add(hl); g.add(core); scene.add(g); minePool.push(g);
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
    fx.begin(dt, visual.time, state.worldZ);

    // camera: cutscene > photo mode > gameplay
    if (visual.cutsceneCam) {
      const c = visual.cutsceneCam;
      camera.position.set(c.x, c.y, c.z); camera.lookAt(c.lx, c.ly, c.lz);
    } else if (visual.photoMode) {
      const p0 = state.players[0] || { x: 0, z: 6 }, r = visual.photoDist;
      camera.position.set(p0.x + Math.sin(visual.photoYaw) * Math.cos(visual.photoPitch) * r, 6 + Math.sin(visual.photoPitch) * r, p0.z + Math.cos(visual.photoYaw) * Math.cos(visual.photoPitch) * r);
      camera.lookAt(p0.x, 4, p0.z - 2);
    } else {
      const p0 = state.players[0] || { x: 0 };
      const shake = visual.screenShake ? visual.shakeMag : 0;
      const sx = Math.sin(visual.time * 67) * shake * 0.7, sz = Math.cos(visual.time * 59) * shake * 0.7, sy = Math.sin(visual.time * 83) * shake * 0.4;
      const camX = (p0.x || 0) * 0.12;
      camera.position.set(camBase.pos.x + camX + sx, camBase.pos.y + sy, camBase.pos.z + sz);
      camera.lookAt(camX * 0.5 + sx * 0.5, 0, camBase.tz);
    }
    camera.updateMatrixWorld(true);

    atmosphere(state, dt);
    handleEvents(state, events);
    syncEntities(state, dt);
    fx.end();

    // screen-space shock rings
    const P = post.U;
    for (let i = 0; i < 4; i++) {
      const s = fx.shocks[i], u = P.uShock.value[i];
      if (!s) { u.set(0, 0, 0, 0); continue; }
      _sv.set(s.x, s.y, state.worldZ - s.wz).project(camera);
      const k = s.age / s.ttl;
      u.set(_sv.x * 0.5 + 0.5, _sv.y * 0.5 + 0.5, s.age * s.speed, s.strength * (1 - k) * (visual.reducedFlash ? 0.4 : 1));
    }
    P.uFlash.value.w = visual.flashMag * (visual.reducedFlash ? 0.12 : 0.4);
    P.uHurt.value = visual.hurt;
    P.uShotDensity.value = Math.min(1, state.enemyShots.length / 24);

    renderer.setRenderTarget(post.target);
    renderer.clear();
    renderer.render(scene, camera);
    post.render();
  }

  function warmup(dummyState) {
    resize(window.innerWidth || 1280, window.innerHeight || 720);
    if (dummyState) {
      render(dummyState, 0.016, []);
      renderer.compile(scene, camera);
      post.compile();
      render(dummyState, 0.016, []);
    }
  }

  function projectToScreen(wx, wy, wz) {
    const v = new THREE.Vector3(wx, wy, wz).project(camera);
    const rect = canvas.getBoundingClientRect();
    return { x: (v.x * 0.5 + 0.5) * rect.width, y: (-v.y * 0.5 + 0.5) * rect.height, inView: v.x >= -1 && v.x <= 1 && v.y >= -1 && v.y <= 1 && v.z >= -1 && v.z <= 1 };
  }

  function clearEntities() {
    for (const map of [airMap, groundMap, pickupMap, landmarkMap]) { for (const m of map.values()) scene.remove(m); map.clear(); }
    if (bossMesh) { scene.remove(bossMesh); bossMesh = null; bossMeshId = null; }
    fx.clear(); sky.reset();
  }

  return { renderer, scene, camera, visual, qualityTier, resize, render, warmup, setOptions, projectToScreen, clearEntities, getShotTheme: () => shotTheme, terrain, fx, post };
}
