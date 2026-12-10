// Talonfall 2026 — WebGL2 PBR 3D Renderer & Uniform-Gated Post-Processing Pipeline
// Built 100% from scratch for Sun-Baked Cartographic Reconnaissance art direction.
import * as THREE from '../vendor/three.module.min.js?v=1';
import { PLAYFIELD, REGIONS, SHOT_THEMES } from './config.js?v=1';
import { sampleBlendedTerrain, getRegionById } from './rng.js?v=1';
import {
  buildPlayerCraft, buildAirModel, buildGroundModel, buildBossModel,
  buildLandmarkModel, buildPickupModel,
} from './models.js?v=1';

function lerpColor(hexA, hexB, t, out = new THREE.Color()) {
  const ca = new THREE.Color(hexA);
  const cb = new THREE.Color(hexB);
  return out.copy(ca).lerp(cb, t);
}

// Generate crisp topographic / rocky cartographic PBR surface texture (zero obvious tiling)
function createDetailTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e6e4de';
  ctx.fillRect(0, 0, 512, 512);
  let s = 1337;
  const rand = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  // Subtle organic earth grain & field patches
  for (let i = 0; i < 420; i++) {
    const x = rand() * 512, y = rand() * 512;
    const w = 10 + rand() * 38, h = 8 + rand() * 28;
    const shade = 208 + Math.floor(rand() * 44);
    ctx.fillStyle = `rgba(${shade},${shade},${shade - 6},0.22)`;
    ctx.fillRect(x, y, w, h);
  }
  // Fine topographic contour hairline texture
  ctx.strokeStyle = 'rgba(40,46,38,0.10)';
  ctx.lineWidth = 1;
  for (let y = 12; y < 512; y += 26) {
    ctx.beginPath();
    for (let x = 0; x <= 512; x += 16) {
      const oy = y + Math.sin(x * 0.03 + y * 0.1) * 5;
      if (x === 0) ctx.moveTo(x, oy); else ctx.lineTo(x, oy);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 9);
  return tex;
}

// Soft radial sprite texture ONLY for volumetric clouds, smoke puffs & grounded shadow (all units are 3D models)
function createSoftDiscTexture(inner, outer) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, inner);
  g.addColorStop(0.55, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// Unified Uniform-Gated Post-Processing Shader (jittered golden-angle bloom = zero ghost copies!)
const POST_VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const POST_FRAG = `
precision highp float;
uniform sampler2D tDiffuse;
uniform vec2 uTexel;
uniform float uTime;
uniform float uCinematic;
uniform float uHeatHaze;
uniform float uFlash;
uniform float uReducedFlash;
uniform float uShotDensity;
varying vec2 vUv;

float ign(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}

void main() {
  vec2 uv = vUv;
  // Subtle heat haze in desert/volcanic/eclipse regions (reduced when many shots on screen)
  float hazeAmp = uHeatHaze * uCinematic * (1.0 - clamp(uShotDensity * 0.7, 0.0, 0.85)) * 0.0022;
  if (hazeAmp > 0.0001) {
    uv.x += sin(uv.y * 42.0 + uTime * 5.2) * hazeAmp;
    uv.y += cos(uv.x * 35.0 + uTime * 4.4) * hazeAmp * 0.6;
  }

  vec3 base = texture2D(tDiffuse, uv).rgb;

  // Jittered 8-tap golden-angle soft bloom (eliminates ghost copies around bright dots!)
  vec3 bloom = vec3(0.0);
  float bloomGate = (0.28 + 0.34 * uCinematic) * (1.0 - clamp(uShotDensity * 0.45, 0.0, 0.65));
  if (bloomGate > 0.02) {
    float ang = ign(gl_FragCoord.xy) * 6.2831853;
    float radius = 2.4;
    for (int i = 0; i < 8; i++) {
      float fi = float(i);
      float a = ang + fi * 2.3999632;
      float r = radius * sqrt((fi + 0.5) / 8.0);
      vec2 off = vec2(cos(a), sin(a)) * r * uTexel * 2.2;
      vec3 s = texture2D(tDiffuse, clamp(uv + off, 0.002, 0.998)).rgb;
      float lum = dot(s, vec3(0.2126, 0.7152, 0.0722));
      bloom += max(s - vec3(0.76), vec3(0.0)) * smoothstep(0.68, 1.05, lum);
    }
    bloom *= (bloomGate / 8.0) * 1.45;
  }

  vec3 col = base + bloom;

  // Subtle cartographic warmth + edge vignette (keeps center crisp)
  float vig = 1.0 - smoothstep(0.48, 1.05, length(vUv - 0.5) * 1.32) * (0.14 + 0.16 * uCinematic);
  col *= vig;

  // Modest hit/explosion flash gated by reducedFlash & shot density
  float flashAmt = uFlash * (uReducedFlash > 0.5 ? 0.14 : 0.34) * (1.0 - clamp(uShotDensity * 0.5, 0.0, 0.7));
  col = mix(col, vec3(1.0, 0.95, 0.85), clamp(flashAmt, 0.0, 0.36));

  // ACES-inspired filmic curve
  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

export function createRenderer(canvas, opts = {}) {
  const isPhone = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent || '') || Math.min(window.innerWidth, window.innerHeight) < 620;
  const qualityTier = opts.qualityTier || (isPhone ? 'mobile' : 'high');

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: qualityTier === 'high',
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true, // allows clean screenshot/readability probes
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping; // handled inside unified post shader

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, 16 / 9, 0.5, 280);
  camera.position.set(0, 44, 24);
  camera.lookAt(0, 0, -2.5);

  // Sky backdrop plane / gradient dome
  const skyGeo = new THREE.PlaneGeometry(260, 180);
  const skyMat = new THREE.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uZenith: { value: new THREE.Color('#3b7fc4') },
      uHorizon: { value: new THREE.Color('#cbe6f2') },
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 uZenith; uniform vec3 uHorizon; varying vec2 vUv; void main(){ gl_FragColor = vec4(mix(uHorizon, uZenith, smoothstep(0.0, 1.0, vUv.y)), 1.0); }`,
  });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  skyMesh.position.set(0, -18, -95);
  skyMesh.renderOrder = -10;
  scene.add(skyMesh);

  // Lighting: Sun directional + Hemisphere sky/ground bounce + subtle rim fill
  const sunLight = new THREE.DirectionalLight(0xfff3d6, 2.35);
  sunLight.position.set(28, 46, 22);
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0xb7dcf7, 0x4a6b38, 0.95);
  scene.add(hemiLight);

  const fillLight = new THREE.DirectionalLight(0xd9ebff, 0.45);
  fillLight.position.set(-24, 20, -28);
  scene.add(fillLight);

  const fog = new THREE.FogExp2(0xb9dbe8, 0.0052);
  scene.fog = fog;

  // === CONTINUOUS PROCEDURAL TERRAIN BELT ===
  const segX = qualityTier === 'high' ? 84 : 58;
  const segZ = qualityTier === 'high' ? 96 : 66;
  const terrW = 104;
  const terrD = 96;
  const terrainGeo = new THREE.PlaneGeometry(terrW, terrD, segX, segZ);
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  const colorArr = new Float32Array(posAttr.count * 3);
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colorArr, 3));

  const detailTex = createDetailTexture();
  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.84,
    metalness: 0.05,
    map: detailTex,
    flatShading: true,
  });
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.position.set(0, 0, -6);
  terrainMesh.renderOrder = 0;
  scene.add(terrainMesh);

  // Instanced 3D Biome Foliage / Rock / Spire Props scattered procedurally across terrain relief
  const propCount = qualityTier === 'high' ? 84 : 44;
  const propGeo = new THREE.ConeGeometry(0.95, 2.8, 6);
  propGeo.translate(0, 1.35, 0);
  const propMat = new THREE.MeshStandardMaterial({ color: 0x3b6633, roughness: 0.82, metalness: 0.08, flatShading: true });
  const propInst = new THREE.InstancedMesh(propGeo, propMat, propCount);
  propInst.renderOrder = 3;
  scene.add(propInst);
  const propSlots = Array.from({ length: propCount }, (_, i) => ({
    laneX: (((i * 73) % 86) - 43) * 0.92,
    offsetZ: ((i * 53) % 92) - 48,
    scale: 0.65 + (i % 5) * 0.24,
    rot: (i * 1.3) % 6.28,
  }));
  const propDummy = new THREE.Object3D();

  // Reflective Water / Magma Plane
  const waterGeo = new THREE.PlaneGeometry(terrW, terrD, 24, 24);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x258796,
    roughness: 0.14,
    metalness: 0.65,
    transparent: true,
    opacity: 0.86,
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.set(0, -0.35, -6);
  waterMesh.renderOrder = 1;
  scene.add(waterMesh);

  // === DUAL 3D CUMULUS CLOUD STRATA (sculpted low-poly PBR puffs under & over craft) ===
  const cloudTex = createSoftDiscTexture('rgba(255,255,255,0.68)', 'rgba(255,255,255,0.0)');
  const shadowTex = createSoftDiscTexture('rgba(12,18,24,0.62)', 'rgba(12,18,24,0.0)');
  const cloudLowerMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0.0, transparent: true, opacity: 0.42, flatShading: true, depthWrite: false });
  const cloudUpperMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0.0, transparent: true, opacity: 0.22, flatShading: true, depthWrite: false });
  const puffGeo = new THREE.IcosahedronGeometry(1.0, 1);
  function makeCumulusCluster(mat) {
    const cg = new THREE.Group();
    const specs = [
      [0, 0, 0, 2.6, 0.72, 1.8],
      [-1.9, -0.1, 0.5, 1.8, 0.58, 1.4],
      [2.0, -0.05, -0.4, 1.9, 0.62, 1.5],
      [0.4, 0.22, 0.8, 1.5, 0.55, 1.2],
    ];
    for (const [x, y, z, sx, sy, sz] of specs) {
      const m = new THREE.Mesh(puffGeo, mat);
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sz);
      cg.add(m);
    }
    return cg;
  }
  const lowerClouds = [];
  const upperClouds = [];
  for (let i = 0; i < 8; i++) {
    const m = makeCumulusCluster(cloudLowerMat);
    const side = i % 2 === 0 ? -1 : 1;
    m.position.set(side * (12 + (i % 4) * 7.5), 3.1 + (i % 2) * 0.4, ((i * 27) % 84) - 44);
    m.scale.setScalar(0.85 + (i % 3) * 0.28);
    m.renderOrder = 4;
    scene.add(m);
    lowerClouds.push(m);
  }
  for (let i = 0; i < 5; i++) {
    const m = makeCumulusCluster(cloudUpperMat);
    const side = i % 2 === 0 ? 1 : -1;
    m.position.set(side * (16 + (i % 3) * 7), 12.6 + (i % 2) * 0.9, ((i * 33) % 82) - 44);
    m.scale.setScalar(1.05 + (i % 2) * 0.35);
    m.renderOrder = 14;
    scene.add(m);
    upperClouds.push(m);
  }

  // === WEATHER PARTICLES (rain / snow / ash / dust) ===
  const weatherCount = qualityTier === 'high' ? 240 : 120;
  const weatherPos = new Float32Array(weatherCount * 3);
  for (let i = 0; i < weatherCount; i++) {
    weatherPos[i * 3] = (Math.random() - 0.5) * 58;
    weatherPos[i * 3 + 1] = 2 + Math.random() * 18;
    weatherPos[i * 3 + 2] = (Math.random() - 0.5) * 64;
  }
  const weatherGeo = new THREE.BufferGeometry();
  weatherGeo.setAttribute('position', new THREE.BufferAttribute(weatherPos, 3));
  const weatherMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.34, transparent: true, opacity: 0.0, depthWrite: false });
  const weatherPoints = new THREE.Points(weatherGeo, weatherMat);
  weatherPoints.renderOrder = 13;
  scene.add(weatherPoints);

  // === PLAYERS, SHADOWS & GROUND BOMB SIGHTS ===
  const playerMeshes = [buildPlayerCraft(0), buildPlayerCraft(1)];
  const playerShadows = [];
  const bombSights = [];
  const dropLines = [];

  for (let i = 0; i < 2; i++) {
    playerMeshes[i].visible = false;
    playerMeshes[i].renderOrder = 22;
    scene.add(playerMeshes[i]);

    const sh = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.2), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.58, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2;
    sh.renderOrder = 2;
    sh.visible = false;
    scene.add(sh);
    playerShadows.push(sh);

    // High-contrast Ground Bomb Sight (fog-free, transparent pass ABOVE smoke/clouds!)
    const sg = new THREE.Group();
    const haloRing = new THREE.Mesh(
      new THREE.RingGeometry(1.42, 2.18, 28),
      new THREE.MeshBasicMaterial({ color: 0x050608, side: THREE.DoubleSide, transparent: true, opacity: 0.96, depthTest: false, depthWrite: false, fog: false })
    );
    haloRing.rotation.x = -Math.PI / 2;
    haloRing.renderOrder = 94;
    sg.add(haloRing);

    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(1.62, 1.98, 28),
      new THREE.MeshBasicMaterial({ color: i === 0 ? 0xfff5b0 : 0x8be9ff, side: THREE.DoubleSide, transparent: true, opacity: 1.0, depthTest: false, depthWrite: false, fog: false })
    );
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = 0.04;
    outerRing.renderOrder = 95;
    outerRing.name = 'outerRing';
    sg.add(outerRing);

    const innerDot = new THREE.Mesh(
      new THREE.RingGeometry(0.12, 0.50, 4),
      new THREE.MeshBasicMaterial({ color: 0xff2820, side: THREE.DoubleSide, transparent: true, opacity: 1.0, depthTest: false, depthWrite: false, fog: false })
    );
    innerDot.rotation.x = -Math.PI / 2;
    innerDot.position.y = 0.06;
    innerDot.renderOrder = 96;
    innerDot.name = 'innerDot';
    sg.add(innerDot);

    sg.visible = false;
    scene.add(sg);
    bombSights.push(sg);

    // Subtle ballistic drop-line from craft to ground sight
    const lGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const lMat = new THREE.LineBasicMaterial({ color: 0xfff0b5, transparent: true, opacity: 0.38, depthTest: false, fog: false });
    const line = new THREE.Line(lGeo, lMat);
    line.renderOrder = 93;
    line.visible = false;
    scene.add(line);
    dropLines.push(line);
  }

  // === DYNAMIC ENTITY POOLS / MAPS ===
  const airMap = new Map();
  const groundMap = new Map();
  const pickupMap = new Map();
  const landmarkMap = new Map();
  const craterMap = new Map();
  let bossMesh = null;
  let bossMeshId = null;

  // Player Bullets & Bombs
  const pBulletGeo = new THREE.CylinderGeometry(0.14, 0.14, 1.75, 6);
  pBulletGeo.rotateX(Math.PI / 2);
  const pBulletMat = new THREE.MeshBasicMaterial({ color: 0xfff6bf });
  const pBulletHaloMat = new THREE.MeshBasicMaterial({ color: 0x1a1408 });
  const pBulletPool = [];

  const bombGeo = new THREE.CapsuleGeometry(0.24, 0.55, 4, 8);
  const bombMat = new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xff7722, emissiveIntensity: 0.9, roughness: 0.3 });
  const bombPool = [];

  // === RESERVED HIGH-CONTRAST ENEMY SHOTS (transparent pass renderOrder 100-102, fog:false, ALWAYS above smoke/debris!) ===
  let shotTheme = SHOT_THEMES.standard;
  const eShotHaloGeo = new THREE.SphereGeometry(0.96, 12, 10);
  const eShotMidGeo  = new THREE.SphereGeometry(0.68, 12, 10);
  const eShotCoreGeo = new THREE.SphereGeometry(0.36, 10, 8);
  const eShotHaloMat = new THREE.MeshBasicMaterial({ color: shotTheme.halo, transparent: true, opacity: 1.0, depthTest: false, depthWrite: false, fog: false });
  const eShotMidMat  = new THREE.MeshBasicMaterial({ color: shotTheme.mid,  transparent: true, opacity: 1.0, depthTest: false, depthWrite: false, fog: false });
  const eShotCoreMat = new THREE.MeshBasicMaterial({ color: shotTheme.core, transparent: true, opacity: 1.0, depthTest: false, depthWrite: false, fog: false });
  const eShotPool = [];

  function makeEnemyShotGroup() {
    const g = new THREE.Group();
    const h = new THREE.Mesh(eShotHaloGeo, eShotHaloMat); h.renderOrder = 100; g.add(h);
    const m = new THREE.Mesh(eShotMidGeo, eShotMidMat);   m.renderOrder = 101; g.add(m);
    const c = new THREE.Mesh(eShotCoreGeo, eShotCoreMat); c.renderOrder = 102; g.add(c);
    scene.add(g);
    return g;
  }

  // Mines & Special Shockwaves
  const mineGeo = new THREE.OctahedronGeometry(0.68, 0);
  const mineMat = new THREE.MeshBasicMaterial({ color: 0xff2266 });
  const minePool = [];
  const waveRingGeo = new THREE.RingGeometry(0.85, 1.0, 36);
  waveRingGeo.rotateX(-Math.PI / 2);
  const waveRingMat = new THREE.MeshBasicMaterial({ color: 0xffe999, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false });
  const waveMesh = new THREE.Mesh(waveRingGeo, waveRingMat);
  waveMesh.visible = false;
  waveMesh.renderOrder = 25;
  scene.add(waveMesh);

  // === PHYSICAL DESTRUCTION FX (craters, debris, shockwaves, lingering smoke — BEHIND shots!) ===
  const fxList = [];
  const smokeGeo = new THREE.PlaneGeometry(1, 1);
  const debrisGeo = new THREE.BoxGeometry(0.45, 0.25, 0.65);
  const ringGeo = new THREE.RingGeometry(0.72, 1.0, 24);
  ringGeo.rotateX(-Math.PI / 2);
  const craterGeo = new THREE.CircleGeometry(1, 16);
  craterGeo.rotateX(-Math.PI / 2);
  const craterMat = new THREE.MeshBasicMaterial({ color: 0x1a1513, transparent: true, opacity: 0.78, depthWrite: false });

  function spawnExplosion(x, y, z, scale = 1.0, isGround = false, isWater = false) {
    // 1. Shockwave dust/water ring
    const rMat = new THREE.MeshBasicMaterial({
      color: isWater ? 0xd9f7ff : 0xffe4a8,
      transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false,
    });
    const rMesh = new THREE.Mesh(ringGeo, rMat);
    rMesh.position.set(x, y + 0.15, z);
    rMesh.scale.setScalar(0.5 * scale);
    rMesh.renderOrder = 10;
    scene.add(rMesh);
    fxList.push({ kind: 'ring', mesh: rMesh, mat: rMat, age: 0, ttl: 0.55 * Math.sqrt(scale), scale });

    // 2. Incandescent core flash puff
    const fMat = new THREE.MeshBasicMaterial({
      map: cloudTex, color: isWater ? 0xe0fbff : 0xffd26b,
      transparent: true, opacity: 0.92, depthWrite: false,
    });
    const fMesh = new THREE.Mesh(smokeGeo, fMat);
    fMesh.position.set(x, y + 0.6, z);
    fMesh.scale.setScalar(2.6 * scale);
    fMesh.renderOrder = 12;
    scene.add(fMesh);
    fxList.push({ kind: 'flash', mesh: fMesh, mat: fMat, age: 0, ttl: 0.26, scale });

    // 3. Lingering dark soot / sunlit dust smoke plumes (drawn behind enemy shots!)
    const smokeCount = qualityTier === 'high' ? 4 : 2;
    for (let i = 0; i < smokeCount; i++) {
      const sMat = new THREE.MeshBasicMaterial({
        map: cloudTex,
        color: isWater ? 0xbbe8f2 : (i % 2 === 0 ? 0x2e2927 : 0x736252),
        transparent: true, opacity: 0.62, depthWrite: false,
      });
      const sm = new THREE.Mesh(smokeGeo, sMat);
      sm.position.set(x + (Math.random() - 0.5) * 1.6 * scale, y + 0.5 + Math.random() * 0.8, z + (Math.random() - 0.5) * 1.6 * scale);
      sm.scale.setScalar((1.6 + Math.random() * 1.4) * scale);
      sm.renderOrder = 11;
      scene.add(sm);
      fxList.push({
        kind: 'smoke', mesh: sm, mat: sMat, age: 0, ttl: 1.05 + Math.random() * 0.55, scale,
        vx: (Math.random() - 0.5) * 2.2, vy: 1.8 + Math.random() * 1.4, vz: isGround ? 8.5 : 2.5,
      });
    }

    // 4. Tumbling 3D shrapnel / masonry debris chunks
    const debCount = qualityTier === 'high' ? 5 : 3;
    for (let i = 0; i < debCount; i++) {
      const dMat = new THREE.MeshStandardMaterial({
        color: i === 0 ? 0xff9d3b : (isGround ? 0x6b6054 : 0x3b4248),
        emissive: i === 0 ? 0xff621a : 0x000000,
        roughness: 0.6, metalness: 0.5,
      });
      const dm = new THREE.Mesh(debrisGeo, dMat);
      dm.position.set(x, y + 0.5, z);
      dm.scale.setScalar((0.7 + Math.random() * 0.7) * Math.min(1.6, scale));
      dm.renderOrder = 12;
      scene.add(dm);
      const a = Math.random() * Math.PI * 2;
      const spd = (4 + Math.random() * 7) * Math.sqrt(scale);
      fxList.push({
        kind: 'debris', mesh: dm, mat: dMat, age: 0, ttl: 0.85 + Math.random() * 0.4,
        vx: Math.cos(a) * spd, vy: 5.5 + Math.random() * 6.5, vz: Math.sin(a) * spd + (isGround ? 6 : 1),
        rx: (Math.random() - 0.5) * 10, ry: (Math.random() - 0.5) * 10,
      });
    }
  }

  // === POST-PROCESSING PIPELINE (Single Uniform-Gated Pass, Warmed Up at Load) ===
  let rt = new THREE.WebGLRenderTarget(1280, 720, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const postScene = new THREE.Scene();
  const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const postMat = new THREE.ShaderMaterial({
    vertexShader: POST_VERT,
    fragmentShader: POST_FRAG,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      tDiffuse: { value: rt.texture },
      uTexel: { value: new THREE.Vector2(1 / 1280, 1 / 720) },
      uTime: { value: 0 },
      uCinematic: { value: 1.0 },
      uHeatHaze: { value: 0.0 },
      uFlash: { value: 0.0 },
      uReducedFlash: { value: 0.0 },
      uShotDensity: { value: 0.0 },
    },
  });
  postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat));

  // Runtime visual state
  const visual = {
    cinematic: true,
    reducedFlash: false,
    screenShake: true,
    colorblind: false,
    photoMode: false,
    photoYaw: 0.45,
    photoPitch: 0.62,
    photoDist: 38,
    shakeMag: 0,
    flashMag: 0,
    time: 0,
    cutsceneCam: null,
  };

  function setOptions(o = {}) {
    if (o.cinematic !== undefined) visual.cinematic = !!o.cinematic;
    if (o.reducedFlash !== undefined) visual.reducedFlash = !!o.reducedFlash;
    if (o.screenShake !== undefined) visual.screenShake = !!o.screenShake;
    if (o.colorblind !== undefined) {
      visual.colorblind = !!o.colorblind;
      shotTheme = visual.colorblind ? SHOT_THEMES.colorblind : SHOT_THEMES.standard;
      eShotHaloMat.color.setHex(shotTheme.halo);
      eShotMidMat.color.setHex(shotTheme.mid);
      eShotCoreMat.color.setHex(shotTheme.core);
    }
  }

  function resize(w, h) {
    const width = Math.max(2, Math.floor(w));
    const height = Math.max(2, Math.floor(h));
    const dprCap = qualityTier === 'high' ? 2.0 : 1.75;
    const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);

    const rw = Math.max(2, Math.floor(width * dpr));
    const rh = Math.max(2, Math.floor(height * dpr));
    rt.setSize(rw, rh);
    postMat.uniforms.uTexel.value.set(1 / rw, 1 / rh);

    // Guarantee identical logical playfield width ([-18, +18]) on portrait phones, landscape phones & desktops!
    const aspect = width / height;
    camera.aspect = aspect;
    const neededHalfW = PLAYFIELD.HALF_W + 1.8; // 19.8u half-width fits comfortably
    const neededHalfH = 26.5;
    const vFovRad = THREE.MathUtils.degToRad(44);
    const distForH = neededHalfH / Math.tan(vFovRad * 0.5);
    const hFovHalfTan = Math.tan(vFovRad * 0.5) * aspect;
    const distForW = neededHalfW / Math.max(0.28, hFovHalfTan);
    const dist = Math.max(distForH, distForW);

    camera.userData.baseY = dist * 0.91;
    camera.userData.baseZ = dist * 0.41;
    camera.updateProjectionMatrix();
  }

  function updateTerrainAndAtmosphere(state, dt) {
    const regA = getRegionById(state.region);
    const regB = getRegionById(state.nextRegionId);
    const blend = state.transitionBlend || 0;

    // Sky, Fog, Sun & Hemisphere smoothly blended across region boundaries
    lerpColor(regA.skyZenith, regB.skyZenith, blend, skyMat.uniforms.uZenith.value);
    lerpColor(regA.skyHorizon, regB.skyHorizon, blend, skyMat.uniforms.uHorizon.value);
    lerpColor(regA.fog, regB.fog, blend, fog.color);
    lerpColor(regA.sunColor, regB.sunColor, blend, sunLight.color);
    sunLight.intensity = regA.sunIntensity + (regB.sunIntensity - regA.sunIntensity) * blend;
    sunLight.position.set(
      regA.sunPos[0] + (regB.sunPos[0] - regA.sunPos[0]) * blend,
      regA.sunPos[1] + (regB.sunPos[1] - regA.sunPos[1]) * blend,
      regA.sunPos[2] + (regB.sunPos[2] - regA.sunPos[2]) * blend
    );
    lerpColor(regA.hemiSky, regB.hemiSky, blend, hemiLight.color);
    lerpColor(regA.hemiGround, regB.hemiGround, blend, hemiLight.groundColor);
    hemiLight.intensity = regA.hemiIntensity + (regB.hemiIntensity - regA.hemiIntensity) * blend;

    // Water plane color, shimmer & emissive magma
    lerpColor(regA.waterColor, regB.waterColor, blend, waterMat.color);
    waterMat.roughness = 0.24 - 0.14 * (regA.waterReflect * (1 - blend) + regB.waterReflect * blend);
    if (regA.emissiveWater || (blend > 0.4 && regB.emissiveWater)) {
      waterMat.emissive.setHex(0xd93d08);
      waterMat.emissiveIntensity = 0.72 + Math.sin(visual.time * 3.1) * 0.14;
    } else {
      waterMat.emissive.setHex(0x000000);
      waterMat.emissiveIntensity = 0;
    }
    const wl = regA.waterLevel + (regB.waterLevel - regA.waterLevel) * blend;
    waterMesh.position.y = wl + Math.sin(visual.time * 2.1) * 0.05;

    // Cloud tint & opacity
    lerpColor(regA.cloudTint, regB.cloudTint, blend, cloudLowerMat.color);
    lerpColor(regA.cloudTint, regB.cloudTint, blend, cloudUpperMat.color);
    const cop = regA.cloudOpacity + (regB.cloudOpacity - regA.cloudOpacity) * blend;
    cloudLowerMat.opacity = cop * 0.72;
    cloudUpperMat.opacity = cop * 0.34;

    // Heat haze & Weather particles
    const isHeat = regA.weather === 'heat' || regA.weather === 'eclipse' || regA.weather === 'ash';
    postMat.uniforms.uHeatHaze.value = isHeat ? 1.0 : 0.0;
    const wType = regA.weather;
    weatherMat.opacity = wType === 'rain' ? 0.55 : wType === 'snow' ? 0.75 : wType === 'ash' ? 0.65 : wType === 'mist' ? 0.25 : 0.0;
    weatherMat.color.setHex(wType === 'ash' ? 0xff9d52 : wType === 'rain' ? 0xcbe3eb : 0xffffff);
    weatherMat.size = wType === 'snow' ? 0.42 : wType === 'ash' ? 0.36 : 0.26;
    if (weatherMat.opacity > 0.01) {
      const arr = weatherGeo.attributes.position.array;
      const fallZ = wType === 'rain' ? 32 : wType === 'snow' ? 12 : 9;
      for (let i = 0; i < weatherCount; i++) {
        arr[i * 3] += (wType === 'snow' ? Math.sin(visual.time + i) * 3.2 : wType === 'rain' ? -5.0 : 1.5) * dt;
        arr[i * 3 + 2] += fallZ * dt;
        if (arr[i * 3 + 2] > 32) {
          arr[i * 3 + 2] = -32;
          arr[i * 3] = (Math.random() - 0.5) * 58;
        }
      }
      weatherGeo.attributes.position.needsUpdate = true;
    }

    // Scroll lower & upper cloud decks with parallax
    const scrollSpd = (state.status === 'boss' ? 4 : 11);
    for (const c of lowerClouds) {
      c.position.z += scrollSpd * 0.85 * dt;
      if (c.position.z > 42) c.position.z = -46;
    }
    for (const c of upperClouds) {
      c.position.z += scrollSpd * 1.45 * dt;
      if (c.position.z > 44) c.position.z = -46;
    }

    // Update continuous real-height terrain vertices & blended PBR vertex colors
    const cLow = lerpColor(regA.terrainLow, regB.terrainLow, blend);
    const cMid = lerpColor(regA.terrainMid, regB.terrainMid, blend);
    const cHigh = lerpColor(regA.terrainHigh, regB.terrainHigh, blend);
    const cBed = lerpColor(regA.waterColor, regB.waterColor, blend).multiplyScalar(0.55);
    const tmpC = new THREE.Color();

    const pos = terrainGeo.attributes.position;
    const col = terrainGeo.attributes.color;
    const wzBase = state.worldZ;
    const reliefSpan = Math.max(1.5, regA.relief * (1 - blend) + regB.relief * blend);
    for (let i = 0; i < pos.count; i++) {
      const wx = pos.getX(i);
      const sz = pos.getZ(i) - 6; // terrainMesh offset
      const wz = wzBase - sz;
      const sample = sampleBlendedTerrain(regA, regB, blend, wx, wz);
      pos.setY(i, sample.height);

      if (sample.isWater) {
        tmpC.copy(cBed);
      } else {
        const hn = Math.max(0, Math.min(1, (sample.height - sample.waterLevel) / (reliefSpan * 1.25)));
        if (hn < 0.5) tmpC.copy(cLow).lerp(cMid, hn * 2.0);
        else tmpC.copy(cMid).lerp(cHigh, (hn - 0.5) * 2.0);
      }
      col.setXYZ(i, tmpC.r, tmpC.g, tmpC.b);
    }
    pos.needsUpdate = true;
    col.needsUpdate = true;
    terrainGeo.computeVertexNormals();

    // Update 3D instanced biome props (trees/rocks/spires) scrolling seamlessly on dry land
    lerpColor(regA.terrainLow, regB.terrainLow, blend, propMat.color).multiplyScalar(0.72);
    for (let i = 0; i < propCount; i++) {
      const sl = propSlots[i];
      const worldRow = Math.floor((wzBase - sl.offsetZ) / 92);
      const sz = sl.offsetZ + (wzBase - worldRow * 92) - 46;
      const wrappedZ = (((sl.offsetZ + wzBase) % 92) + 92) % 92 - 48;
      const wx = sl.laneX;
      const wz = wzBase - wrappedZ;
      const samp = sampleBlendedTerrain(regA, regB, blend, wx, wz);
      if (samp.isWater || Math.abs(wx - samp.riverCenter) < 3.6) {
        propDummy.scale.setScalar(0.0001);
      } else {
        propDummy.position.set(wx, samp.height - 0.15, wrappedZ);
        propDummy.rotation.set(0, sl.rot, 0);
        propDummy.scale.set(sl.scale, sl.scale * (regA.relief > 3.5 ? 1.35 : 0.95), sl.scale);
      }
      propDummy.updateMatrix();
      propInst.setMatrixAt(i, propDummy.matrix);
    }
    propInst.instanceMatrix.needsUpdate = true;
  }

  function syncEntities(state, dt, events = []) {
    // Handle sim events for FX & camera punch
    for (const ev of events) {
      if (ev.type === 'air_kill') {
        spawnExplosion(ev.x, PLAYFIELD.CRAFT_Y, ev.z, 0.95, false, false);
        visual.shakeMag = Math.max(visual.shakeMag, 0.25);
      } else if (ev.type === 'bomb_impact') {
        spawnExplosion(ev.x, ev.y || 0, ev.z, ev.hit ? 1.45 : 0.85, true, !!ev.isWater);
        visual.shakeMag = Math.max(visual.shakeMag, ev.hit ? 0.45 : 0.18);
        if (ev.hit) visual.flashMag = Math.max(visual.flashMag, 0.24);
      } else if (ev.type === 'chain_reaction') {
        spawnExplosion(ev.x, 0.5, ev.z, 2.35, true, false);
        visual.shakeMag = Math.max(visual.shakeMag, 0.85);
        visual.flashMag = Math.max(visual.flashMag, 0.55);
      } else if (ev.type === 'boss_part_destroyed' || ev.type === 'boss_explosion_burst') {
        spawnExplosion(ev.x, 3.2, ev.z, ev.isCore ? 2.8 : 1.75, true, false);
        visual.shakeMag = Math.max(visual.shakeMag, ev.isCore ? 1.15 : 0.65);
        visual.flashMag = Math.max(visual.flashMag, ev.isCore ? 0.72 : 0.35);
      } else if (ev.type === 'player_hit') {
        spawnExplosion(ev.x, PLAYFIELD.CRAFT_Y, ev.z, 1.5, false, false);
        visual.shakeMag = Math.max(visual.shakeMag, 0.95);
        visual.flashMag = Math.max(visual.flashMag, 0.65);
      } else if (ev.type === 'special') {
        visual.shakeMag = Math.max(visual.shakeMag, 0.75);
        visual.flashMag = Math.max(visual.flashMag, 0.50);
      }
    }

    // Players, Shadows & Ground Sights
    for (let i = 0; i < 2; i++) {
      const p = state.players[i];
      const mesh = playerMeshes[i];
      const sh = playerShadows[i];
      const sg = bombSights[i];
      const ln = dropLines[i];
      if (!p || !p.alive) {
        mesh.visible = sh.visible = sg.visible = ln.visible = false;
        continue;
      }
      mesh.visible = sh.visible = sg.visible = ln.visible = true;
      mesh.position.set(p.x, PLAYFIELD.CRAFT_Y, p.z);
      mesh.rotation.set(p.pitch, 0, p.bank);
      // Subtle invuln blink
      mesh.scale.setScalar(p.invuln > 0 && Math.floor(visual.time * 16) % 2 === 0 ? 0.92 : 1.0);
      const shieldMesh = mesh.getObjectByName('shieldMesh');
      if (shieldMesh) shieldMesh.visible = p.shield > 0;
      mesh.traverse((ch) => {
        if (ch.name === 'exhaust') ch.scale.y = 0.8 + Math.sin(visual.time * 36 + i) * 0.25;
      });

      const terrP = sampleBlendedTerrain(getRegionById(state.region), getRegionById(state.nextRegionId), state.transitionBlend, p.x, state.worldZ - p.z);
      sh.position.set(p.x + 1.1, Math.max(terrP.height, terrP.waterLevel) + 0.12, p.z + 1.2);

      const terrS = sampleBlendedTerrain(getRegionById(state.region), getRegionById(state.nextRegionId), state.transitionBlend, p.sightX, state.worldZ - p.sightZ);
      const sy = Math.max(terrS.height, terrS.waterLevel) + 0.25;
      sg.position.set(p.sightX, sy, p.sightZ);
      const pulse = p.sightLocked ? (0.86 + Math.sin(visual.time * 18) * 0.14) : 1.0;
      sg.scale.setScalar(pulse);
      sg.rotation.y = p.sightLocked ? visual.time * 3.6 : 0;
      const outer = sg.getObjectByName('outerRing');
      const inner = sg.getObjectByName('innerDot');
      if (outer) outer.material.color.setHex(p.sightOverHidden ? 0x3ef7ff : p.sightLocked ? 0xff4229 : (i === 0 ? 0xffef9e : 0x8be9ff));
      if (inner) inner.material.color.setHex(p.sightOverHidden ? 0xffffff : p.sightLocked ? 0xffe84a : 0xff3a2f);

      const lp = ln.geometry.attributes.position;
      lp.setXYZ(0, p.x, PLAYFIELD.CRAFT_Y - 0.3, p.z - 1.2);
      lp.setXYZ(1, p.sightX, sy, p.sightZ);
      lp.needsUpdate = true;
      ln.material.opacity = p.sightLocked ? 0.55 : 0.22;
    }

    // Air Enemies
    const liveAir = new Set();
    for (const e of state.airEnemies) {
      liveAir.add(e.id);
      let m = airMap.get(e.id);
      if (!m) {
        m = buildAirModel(e.type);
        m.renderOrder = 20;
        scene.add(m);
        airMap.set(e.id, m);
      }
      m.position.set(e.x, PLAYFIELD.CRAFT_Y, e.z);
      m.rotation.z = -(e.vx || 0) * 0.035;
      for (const ap of m.userData.animParts || []) {
        if (ap.spinY) ap.mesh.rotation.y += ap.spinY * dt;
      }
      if (m.userData.petals) {
        const dist = e.shutterOpen ? 1.18 : 0.62;
        for (const pt of m.userData.petals) {
          const a = pt.userData.baseAngle;
          pt.position.set(Math.cos(a) * dist, 0, Math.sin(a) * dist);
        }
      }
      if (m.userData.baffle) {
        m.userData.baffle.material = e.baffleOn
          ? (m.userData.baffleGlowMat || (m.userData.baffleGlowMat = new THREE.MeshStandardMaterial({ color: 0xffe49c, emissive: 0xff8c1a, emissiveIntensity: 1.4, metalness: 0.8, roughness: 0.15 })))
          : (m.userData.baffleIdleMat || (m.userData.baffleIdleMat = new THREE.MeshStandardMaterial({ color: 0xbcc7cf, metalness: 0.85, roughness: 0.2 })));
      }
      m.scale.setScalar(e.hitFlash > 0 ? 1.14 : 1.0);
    }
    for (const [id, m] of airMap) {
      if (!liveAir.has(id)) { scene.remove(m); airMap.delete(id); }
    }

    // Ground Enemies
    const liveGround = new Set();
    const regA = getRegionById(state.region);
    const regB = getRegionById(state.nextRegionId);
    for (const g of state.groundEnemies) {
      liveGround.add(g.id);
      let m = groundMap.get(g.id);
      if (!m) {
        m = buildGroundModel(g.type);
        m.renderOrder = 8;
        scene.add(m);
        groundMap.set(g.id, m);
      }
      m.visible = !g.hidden || g.detected;
      const terr = sampleBlendedTerrain(regA, regB, state.transitionBlend, g.x, state.worldZ - g.z);
      const y = g.type === 'gunboat' ? Math.max(terr.waterLevel, terr.height) : Math.max(terr.height, terr.waterLevel - 0.1);
      m.position.set(g.x, y, g.z);
      for (const ap of m.userData.animParts || []) {
        if (ap.spinY) ap.mesh.rotation.y += ap.spinY * dt;
      }
      if (m.userData.turretHead && state.players[0]) {
        m.userData.turretHead.rotation.y = Math.atan2(state.players[0].x - g.x, state.players[0].z - g.z);
      }
      m.scale.setScalar(g.hitFlash > 0 ? 1.12 : 1.0);
    }
    for (const [id, m] of groundMap) {
      if (!liveGround.has(id)) { scene.remove(m); groundMap.delete(id); }
    }

    // Unique Region Landmarks
    const liveLm = new Set();
    for (const lm of state.landmarks) {
      liveLm.add(lm.id);
      let m = landmarkMap.get(lm.id);
      if (!m) {
        m = buildLandmarkModel(lm.id);
        m.renderOrder = 6;
        scene.add(m);
        landmarkMap.set(lm.id, m);
      }
      const terr = sampleBlendedTerrain(regA, regB, state.transitionBlend, lm.x, state.worldZ - lm.z);
      m.position.set(lm.x, Math.max(terr.height, terr.waterLevel), lm.z);
      for (const ap of m.userData.animParts || []) {
        if (ap.spinX) ap.mesh.rotation.x += ap.spinX * dt;
        if (ap.spinY) ap.mesh.rotation.y += ap.spinY * dt;
        if (ap.spinZ) ap.mesh.rotation.z += ap.spinZ * dt;
      }
    }
    for (const [id, m] of landmarkMap) {
      if (!liveLm.has(id)) { scene.remove(m); landmarkMap.delete(id); }
    }

    // Persistent Scorched Craters
    const liveCr = new Set();
    state.craters.forEach((c, idx) => {
      const key = `${Math.round(c.x * 10)}_${idx}`;
      liveCr.add(c);
      let m = craterMap.get(c);
      if (!m) {
        m = new THREE.Mesh(craterGeo, craterMat);
        m.renderOrder = 2;
        scene.add(m);
        craterMap.set(c, m);
      }
      const terr = sampleBlendedTerrain(regA, regB, state.transitionBlend, c.x, state.worldZ - c.z);
      m.position.set(c.x, Math.max(terr.height, terr.waterLevel) + 0.08, c.z);
      m.scale.setScalar(c.r);
    });
    for (const [c, m] of craterMap) {
      if (!liveCr.has(c)) { scene.remove(m); craterMap.delete(c); }
    }

    // Boss
    if (state.boss) {
      if (!bossMesh || bossMeshId !== state.boss.id) {
        if (bossMesh) scene.remove(bossMesh);
        bossMesh = buildBossModel(state.boss);
        bossMeshId = state.boss.id;
        bossMesh.renderOrder = 16;
        scene.add(bossMesh);
      }
      bossMesh.visible = true;
      const bTerr = sampleBlendedTerrain(regA, regB, state.transitionBlend, state.boss.x, state.worldZ - state.boss.z);
      const by = state.boss.act === 4 ? 1.5 : Math.max(bTerr.height, bTerr.waterLevel);
      bossMesh.position.set(state.boss.x, by, state.boss.z);
      for (const ap of bossMesh.userData.animParts || []) {
        if (ap.spinY) ap.mesh.rotation.y += ap.spinY * dt;
      }
      for (const part of state.boss.parts) {
        const pm = bossMesh.userData.partMeshes.get(part.id);
        if (!pm) continue;
        pm.visible = part.alive;
        if (part.alive) {
          pm.position.x = part.x - state.boss.x;
          pm.position.z = part.z - state.boss.z;
          pm.scale.setScalar(part.hitFlash > 0 ? 1.15 : 1.0);
          const sh = pm.getObjectByName('coreShield');
          if (sh) sh.visible = !!state.boss.coreShielded;
        }
      }
    } else if (bossMesh) {
      bossMesh.visible = false;
    }

    // Pickups
    const livePk = new Set();
    for (const pk of state.pickups) {
      livePk.add(pk.id);
      let m = pickupMap.get(pk.id);
      if (!m) {
        m = buildPickupModel(pk.kind);
        m.renderOrder = 24;
        scene.add(m);
        pickupMap.set(pk.id, m);
      }
      m.position.set(pk.x, PLAYFIELD.CRAFT_Y, pk.z);
      m.rotation.y += 2.6 * dt;
      m.scale.setScalar(1 + Math.sin(visual.time * 8 + pk.id) * 0.12);
    }
    for (const [id, m] of pickupMap) {
      if (!livePk.has(id)) { scene.remove(m); pickupMap.delete(id); }
    }

    // Player Bullets
    while (pBulletPool.length < state.playerBullets.length) {
      const m = new THREE.Mesh(pBulletGeo, pBulletMat);
      m.renderOrder = 23;
      scene.add(m);
      pBulletPool.push(m);
    }
    for (let i = 0; i < pBulletPool.length; i++) {
      const m = pBulletPool[i];
      if (i < state.playerBullets.length) {
        const b = state.playerBullets[i];
        m.visible = true;
        m.position.set(b.x, PLAYFIELD.CRAFT_Y, b.z);
      } else m.visible = false;
    }

    // Player Bombs
    while (bombPool.length < state.playerBombs.length) {
      const m = new THREE.Mesh(bombGeo, bombMat);
      m.renderOrder = 21;
      scene.add(m);
      bombPool.push(m);
    }
    for (let i = 0; i < bombPool.length; i++) {
      const m = bombPool[i];
      if (i < state.playerBombs.length) {
        const b = state.playerBombs[i];
        m.visible = true;
        m.position.set(b.x, b.y, b.z);
        m.rotation.x = 0.8 + (b.t / b.dur) * 1.4;
      } else m.visible = false;
    }

    // Enemy Shots (HIGHEST renderOrder 30-32, NEVER hidden by smoke/flashes!)
    while (eShotPool.length < state.enemyShots.length) eShotPool.push(makeEnemyShotGroup());
    for (let i = 0; i < eShotPool.length; i++) {
      const g = eShotPool[i];
      if (i < state.enemyShots.length) {
        const s = state.enemyShots[i];
        g.visible = true;
        g.position.set(s.x, PLAYFIELD.CRAFT_Y + 0.4, s.z);
        const pulse = s.kind === 'missile' ? 1.38 : (1.0 + Math.sin(visual.time * 18 + s.id) * 0.12);
        g.scale.setScalar(pulse);
      } else g.visible = false;
    }

    // Enemy Mines
    while (minePool.length < state.enemyMines.length) {
      const m = new THREE.Mesh(mineGeo, mineMat);
      m.renderOrder = 29;
      scene.add(m);
      minePool.push(m);
    }
    for (let i = 0; i < minePool.length; i++) {
      const m = minePool[i];
      if (i < state.enemyMines.length) {
        const mn = state.enemyMines[i];
        m.visible = true;
        m.position.set(mn.x, PLAYFIELD.CRAFT_Y, mn.z);
        m.rotation.y += 4 * dt;
        m.scale.setScalar(0.9 + Math.sin(mn.age * 20) * 0.25);
      } else m.visible = false;
    }

    // Special Shockwave Ring
    if (state.specialWaves.length > 0) {
      const sw = state.specialWaves[0];
      waveMesh.visible = true;
      waveMesh.position.set(sw.x, PLAYFIELD.CRAFT_Y, sw.z);
      waveMesh.scale.setScalar(Math.max(0.5, sw.r));
      waveRingMat.opacity = (1 - sw.age / sw.ttl) * 0.78;
    } else waveMesh.visible = false;

    // Update FX particles (smoke, shockwaves, tumbling debris)
    for (let i = fxList.length - 1; i >= 0; i--) {
      const fx = fxList[i];
      fx.age += dt;
      const u = fx.age / fx.ttl;
      if (u >= 1) {
        scene.remove(fx.mesh);
        fx.mat.dispose();
        fxList.splice(i, 1);
        continue;
      }
      if (fx.kind === 'ring') {
        fx.mesh.scale.setScalar((0.5 + u * 4.8) * fx.scale);
        fx.mat.opacity = (1 - u) * 0.78;
      } else if (fx.kind === 'flash') {
        fx.mesh.lookAt(camera.position);
        fx.mesh.scale.setScalar((2.4 + u * 2.2) * fx.scale);
        fx.mat.opacity = (1 - u) * 0.9;
      } else if (fx.kind === 'smoke') {
        fx.mesh.lookAt(camera.position);
        fx.mesh.position.x += fx.vx * dt;
        fx.mesh.position.y += fx.vy * dt;
        fx.mesh.position.z += fx.vz * dt;
        fx.mesh.scale.setScalar((1.6 + u * 3.0) * fx.scale);
        fx.mat.opacity = (1 - u) * 0.56;
      } else if (fx.kind === 'debris') {
        fx.vy -= 18 * dt;
        fx.mesh.position.x += fx.vx * dt;
        fx.mesh.position.y = Math.max(0.2, fx.mesh.position.y + fx.vy * dt);
        fx.mesh.position.z += fx.vz * dt;
        fx.mesh.rotation.x += fx.rx * dt;
        fx.mesh.rotation.y += fx.ry * dt;
      }
    }
  }

  function render(state, dt, events = []) {
    visual.time += dt;
    visual.shakeMag = Math.max(0, visual.shakeMag - dt * 2.4);
    visual.flashMag = Math.max(0, visual.flashMag - dt * 2.8);

    updateTerrainAndAtmosphere(state, dt);
    syncEntities(state, dt, events);

    // Camera positioning: Cutscene override > Photo Mode > Gameplay Oblique Reconnaissance Cam
    if (visual.cutsceneCam) {
      camera.position.set(visual.cutsceneCam.x, visual.cutsceneCam.y, visual.cutsceneCam.z);
      camera.lookAt(visual.cutsceneCam.lx, visual.cutsceneCam.ly, visual.cutsceneCam.lz);
    } else if (visual.photoMode) {
      const p0 = state.players[0] || { x: 0, z: 6 };
      const r = visual.photoDist;
      camera.position.set(
        p0.x + Math.sin(visual.photoYaw) * Math.cos(visual.photoPitch) * r,
        6 + Math.sin(visual.photoPitch) * r,
        p0.z + Math.cos(visual.photoYaw) * Math.cos(visual.photoPitch) * r
      );
      camera.lookAt(p0.x, 4, p0.z - 2);
    } else {
      const p0 = state.players[0] || { x: 0, bank: 0 };
      const shake = visual.screenShake ? visual.shakeMag : 0;
      const sx = shake > 0.01 ? (Math.sin(visual.time * 67) * shake * 0.7) : 0;
      const sz = shake > 0.01 ? (Math.cos(visual.time * 59) * shake * 0.7) : 0;
      const camX = p0.x * 0.14 + sx;
      camera.position.set(camX, camera.userData.baseY || 44, (camera.userData.baseZ || 24) + sz);
      camera.lookAt(camX * 0.45, 0, -2.2);
    }

    // Update unified post uniforms (no shader recompilation ever!)
    postMat.uniforms.uTime.value = visual.time;
    postMat.uniforms.uCinematic.value = visual.cinematic ? 1.0 : 0.0;
    postMat.uniforms.uFlash.value = visual.flashMag;
    postMat.uniforms.uReducedFlash.value = visual.reducedFlash ? 1.0 : 0.0;
    postMat.uniforms.uShotDensity.value = Math.min(1, state.enemyShots.length / 18);

    // Render scene into RT, then unified post pass to screen
    renderer.setRenderTarget(rt);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCam);
  }

  // Warm up shaders & materials at load so zero mid-game shader compiles occur!
  function warmup(dummyState) {
    resize(window.innerWidth || 1280, window.innerHeight || 720);
    renderer.compile(scene, camera);
    renderer.compile(postScene, postCam);
    if (dummyState) render(dummyState, 0.016, []);
  }

  // Project 3D world position to screen pixel coordinates (for readable_check.mjs & HUD)
  function projectToScreen(wx, wy, wz) {
    const v = new THREE.Vector3(wx, wy, wz).project(camera);
    const rect = canvas.getBoundingClientRect();
    return {
      x: (v.x * 0.5 + 0.5) * rect.width,
      y: (-v.y * 0.5 + 0.5) * rect.height,
      inView: v.x >= -1 && v.x <= 1 && v.y >= -1 && v.y <= 1 && v.z >= -1 && v.z <= 1,
    };
  }

  function clearEntities() {
    for (const m of airMap.values()) scene.remove(m); airMap.clear();
    for (const m of groundMap.values()) scene.remove(m); groundMap.clear();
    for (const m of pickupMap.values()) scene.remove(m); pickupMap.clear();
    for (const m of landmarkMap.values()) scene.remove(m); landmarkMap.clear();
    for (const m of craterMap.values()) scene.remove(m); craterMap.clear();
    if (bossMesh) { scene.remove(bossMesh); bossMesh = null; bossMeshId = null; }
  }

  return {
    renderer,
    scene,
    camera,
    visual,
    qualityTier,
    resize,
    render,
    warmup,
    setOptions,
    projectToScreen,
    clearEntities,
    getShotTheme: () => shotTheme,
  };
}
