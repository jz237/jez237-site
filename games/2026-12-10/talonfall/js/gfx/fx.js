// Talonfall 2026 graphics: particles, explosions, debris, flash lights and screen shock rings.
// Particles are simulated entirely on the GPU: each one is written once into a ring buffer with its start
// position, velocity and lifetime, and the vertex shader works out where it is now.
import * as THREE from '../../vendor/three.module.min.js?v=16';
import { SPR, rng } from './util.js?v=16';

const STRIDE = 24;

const P_VERT = /* glsl */`
attribute vec4 iA; attribute vec4 iB; attribute vec4 iC; attribute vec4 iD; attribute vec4 iE; attribute vec4 iF;
uniform float uTime; uniform float uWorldZ; uniform float uFogD;
varying vec2 vUv; varying vec4 vCol; varying float vFog;
void main() {
  float age = uTime - iA.w;
  float u = age / max(iB.w, 1e-4);
  if (u < 0.0 || u >= 1.0 || iB.w <= 0.0) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); return; }
  float k = iF.z;
  float e = k > 0.001 ? (1.0 - exp(-k * age)) / k : age;
  vec3 p = iA.xyz + iB.xyz * e;
  p.y -= 0.5 * iF.y * age * age;
  vec3 sp = vec3(p.x, p.y, uWorldZ - p.z);
  float grow = 1.0 - (1.0 - u) * (1.0 - u);
  float size = mix(iC.x, iC.y, grow);
  float mode = iF.w;
  vec2 c = position.xy;
  vec4 mv;
  if (mode > 1.5) {
    vec3 vel = vec3(iB.x, iB.y, -iB.z) * exp(-k * age); vel.y -= iF.y * age;
    mv = modelViewMatrix * vec4(sp, 1.0);
    vec3 dv = (modelViewMatrix * vec4(vel, 0.0)).xyz;
    vec2 dir = normalize(dv.xy + vec2(1e-4, 0.0));
    float len = size * (1.0 + length(vel) * iC.z);
    mv.xy += dir * c.x * len + vec2(-dir.y, dir.x) * c.y * size;
  } else {
    float rot = iC.z + iC.w * age;
    float cs = cos(rot), sn = sin(rot);
    vec2 r = vec2(c.x * cs - c.y * sn, c.x * sn + c.y * cs) * size;
    if (mode > 0.5) mv = modelViewMatrix * vec4(sp + vec3(r.x, 0.0, r.y), 1.0);
    else { mv = modelViewMatrix * vec4(sp, 1.0); mv.xy += r; }
  }
  gl_Position = projectionMatrix * mv;
  float cell = floor(iF.x + 0.5);
  vUv = (vec2(mod(cell, 4.0), 3.0 - floor(cell / 4.0)) + uv) * 0.25;
  vec4 col = mix(iD, iE, u);
  col.a *= smoothstep(0.0, 0.06, u) * (1.0 - smoothstep(0.55, 1.0, u));
  vCol = col;
  float depth = -mv.z;
  vFog = exp(-uFogD * uFogD * depth * depth);
}`;
const P_FRAG = /* glsl */`
uniform sampler2D uAtlas; uniform vec3 uLit; uniform vec3 uFogC; uniform float uAdd; uniform float uGain;
varying vec2 vUv; varying vec4 vCol; varying float vFog;
void main() {
  float a = texture2D(uAtlas, vUv).a * vCol.a;
  if (a < 0.003) discard;
  if (uAdd > 0.5) gl_FragColor = vec4(vCol.rgb * a * vFog * uGain, 1.0);
  else gl_FragColor = vec4(mix(uFogC, vCol.rgb * uLit, vFog), a);
}`;

function makeBuffer(scene, atlas, cap, additive, shared, order) {
  const data = new Float32Array(cap * STRIDE);
  const ib = new THREE.InstancedInterleavedBuffer(data, STRIDE);
  ib.setUsage(THREE.DynamicDrawUsage);
  const geo = new THREE.InstancedBufferGeometry();
  const quad = new THREE.PlaneGeometry(1, 1);
  geo.setAttribute('position', quad.attributes.position);
  geo.setAttribute('uv', quad.attributes.uv);
  geo.setIndex(quad.index);
  ['iA', 'iB', 'iC', 'iD', 'iE', 'iF'].forEach((n, i) => geo.setAttribute(n, new THREE.InterleavedBufferAttribute(ib, 4, i * 4)));
  geo.instanceCount = cap;
  const mat = new THREE.ShaderMaterial({
    vertexShader: P_VERT, fragmentShader: P_FRAG, transparent: true, depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { uAtlas: { value: atlas }, uAdd: { value: additive ? 1 : 0 }, ...shared },
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false; mesh.renderOrder = order;
  scene.add(mesh);
  let head = 0, lo = cap, hi = -1, wrapped = false;
  return {
    mesh,
    put(v) {
      data.set(v, head * STRIDE);
      if (head < lo) lo = head; if (head > hi) hi = head;
      head++; if (head >= cap) { head = 0; wrapped = true; }
    },
    flush() {
      if (hi < 0) return;
      ib.clearUpdateRanges();
      if (wrapped) ib.addUpdateRange(0, cap * STRIDE);
      else ib.addUpdateRange(lo * STRIDE, (hi - lo + 1) * STRIDE);
      ib.needsUpdate = true;
      lo = cap; hi = -1; wrapped = false;
    },
  };
}

export function createFX({ scene, tier, atlas, groundAt }) {
  const HI = tier === 'high';
  const Q = HI ? 1 : 0.55;                 // particle count scale
  const shared = {
    uTime: { value: 0 }, uWorldZ: { value: 0 }, uFogD: { value: 0.004 },
    uLit: { value: new THREE.Vector3(1, 1, 1) }, uFogC: { value: new THREE.Vector3(0.7, 0.8, 0.9) }, uGain: { value: 1 },
  };
  const alpha = makeBuffer(scene, atlas, HI ? 6144 : 2560, false, shared, 40);
  const add = makeBuffer(scene, atlas, HI ? 6144 : 2560, true, shared, 42);
  const rand = rng(7001);
  const R = (a, b) => a + rand() * (b - a);
  const tmp = new Float32Array(STRIDE);
  let time = 0, worldZ = 0, scroll = 0;

  // x, y, sz are screen coordinates; velocities are in screen axes too. fixed = stay put on screen (not on the ground)
  function p(buf, x, y, sz, vx, vy, vz, ttl, s0, s1, rot, rotv, c0, c1, sprite, grav = 0, drag = 0, mode = 0, fixed = false, delay = 0) {
    tmp[0] = x; tmp[1] = y; tmp[2] = worldZ - sz; tmp[3] = time + delay;
    tmp[4] = vx; tmp[5] = vy; tmp[6] = -vz + (fixed ? scroll : 0); tmp[7] = ttl;
    tmp[8] = s0; tmp[9] = s1; tmp[10] = rot; tmp[11] = rotv;
    tmp[12] = c0[0]; tmp[13] = c0[1]; tmp[14] = c0[2]; tmp[15] = c0[3];
    tmp[16] = c1[0]; tmp[17] = c1[1]; tmp[18] = c1[2]; tmp[19] = c1[3];
    tmp[20] = sprite; tmp[21] = grav; tmp[22] = drag; tmp[23] = mode;
    buf.put(tmp);
  }
  const dir3 = (out, spd, up = 0.3) => {
    const a = rand() * Math.PI * 2, e = Math.asin(R(-1 + up * 2, 1));
    out[0] = Math.cos(a) * Math.cos(e) * spd; out[1] = Math.sin(e) * spd; out[2] = Math.sin(a) * Math.cos(e) * spd;
    return out;
  };
  const v3 = [0, 0, 0];

  // ---- flash lights (fixed pool: the number of lights never changes, so shaders never recompile) ----
  const lights = [];
  for (let i = 0; i < 3; i++) {
    const l = new THREE.PointLight(0xffaa55, 0, 70, 1.6);
    l.position.set(0, 8, 0);
    scene.add(l);
    lights.push({ l, t: 0, ttl: 1, peak: 0 });
  }
  let lightIdx = 0;
  function flashLight(x, y, sz, color, peak, ttl = 0.45) {
    const s = lights[lightIdx]; lightIdx = (lightIdx + 1) % lights.length;
    s.l.color.set(color); s.l.position.set(x, y + 2.5, sz); s.t = 0; s.ttl = ttl; s.peak = peak; s.wz = worldZ - sz;
  }

  // ---- screen shock rings read by the post pass ----
  const shocks = [];
  function shock(x, y, sz, strength, speed = 0.55, ttl = 0.6) {
    shocks.push({ x, y, wz: worldZ - sz, age: 0, ttl, strength, speed });
    if (shocks.length > 4) shocks.shift();
  }

  // ---- tumbling debris (real meshes) ----
  const DEB = HI ? 180 : 70;
  const debGeo = new THREE.TetrahedronGeometry(0.42, 0);
  debGeo.scale(1, 0.55, 1.5);
  const debMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, metalness: 0.6 });
  const debMesh = new THREE.InstancedMesh(debGeo, debMat, DEB);
  debMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(DEB * 3).fill(0.2), 3);
  debMesh.castShadow = HI; debMesh.frustumCulled = false; debMesh.count = DEB;
  scene.add(debMesh);
  const debris = Array.from({ length: DEB }, () => ({ on: false }));
  let debIdx = 0;
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
  const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < DEB; i++) debMesh.setMatrixAt(i, ZERO);
  function chunk(x, y, sz, spd, up, size, color, hot) {
    const d = debris[debIdx];
    dir3(v3, spd, 0.5);
    d.on = true; d.x = x; d.y = y; d.wz = worldZ - sz; d.vx = v3[0]; d.vy = Math.abs(v3[1]) * 0.6 + up; d.vz = v3[2];
    d.rx = R(0, 6); d.ry = R(0, 6); d.wx = R(-9, 9); d.wy = R(-9, 9); d.s = size * R(0.6, 1.3); d.life = R(2.2, 3.6); d.hot = hot; d.bounced = 0; d.trail = 0;
    debMesh.setColorAt(debIdx, _c.set(color));
    debMesh.instanceColor.needsUpdate = true;
    debIdx = (debIdx + 1) % DEB;
  }
  const _c = new THREE.Color();

  // ---- lingering emitters (burning wrecks) and delayed bursts ----
  const emitters = [];
  const later = [];

  // ================================ effects ================================
  const FIRE0 = [2.4, 1.15, 0.3, 1], FIRE1 = [1.1, 0.16, 0.02, 0];
  const SPARK0 = [4.2, 3.0, 1.4, 1], SPARK1 = [3.0, 0.5, 0.05, 0];

  function smokeBurst(x, y, sz, n, scale, dark, rise, spread, life) {
    for (let i = 0; i < n * Q; i++) {
      dir3(v3, R(0.5, spread), 0.5);
      const g = dark * R(0.7, 1.2);
      p(alpha, x + v3[0] * 0.08, y + R(0, 0.6), sz + v3[2] * 0.08, v3[0], Math.abs(v3[1]) + rise * R(0.5, 1.2), v3[2], R(life * 0.6, life * 1.25),
        R(1.0, 1.8) * scale, R(3.4, 5.6) * scale, R(0, 6.3), R(-0.6, 0.6), [g, g * 0.95, g * 0.9, 0.82], [g * 1.7 + 0.1, g * 1.7 + 0.1, g * 1.7 + 0.1, 0],
        SPR.SMOKE + (i & 3), -0.6, 1.3, 0, false, R(0, 0.12));
    }
  }
  function fireBurst(x, y, sz, n, scale, speed) {
    for (let i = 0; i < n * Q; i++) {
      dir3(v3, R(speed * 0.3, speed), 0.4);
      p(add, x, y, sz, v3[0], v3[1] + 1.5, v3[2], R(0.28, 0.62), R(0.8, 1.4) * scale, R(2.2, 3.6) * scale, R(0, 6.3), R(-2, 2), FIRE0, FIRE1, SPR.FIRE + (i & 1), -1.5, 3.2, 0, false, R(0, 0.05));
    }
  }
  function sparks(x, y, sz, n, speed, col0 = SPARK0, col1 = SPARK1, grav = 15) {
    for (let i = 0; i < n * Q; i++) {
      dir3(v3, R(speed * 0.35, speed), 0.35);
      p(add, x, y, sz, v3[0], v3[1] + speed * 0.25, v3[2], R(0.35, 0.95), R(0.1, 0.2), 0.05, 0.045, 0, col0, col1, SPR.SPARK, grav, 0.9, 2);
    }
  }
  function flare(x, y, sz, size, ttl, c0, c1, fixed = false) {
    p(add, x, y, sz, 0, 0, 0, ttl, size * 0.35, size, R(0, 6.3), 0, c0, c1, SPR.FLARE, 0, 0, 0, fixed);
    p(add, x, y, sz, 0, 0, 0, ttl * 1.8, size * 0.4, size * 1.05, 0, 0, [c0[0] * 0.4, c0[1] * 0.4, c0[2] * 0.4, 0.8], c1, SPR.GLOW, 0, 0, 0, fixed);
  }
  function scorch(x, sz, r) {
    const g = groundAt(x, sz);
    const y = Math.max(g.h, g.w) + 0.14;
    p(alpha, x, y, sz, 0, 0, 0, 16, r * 2.4, r * 2.7, R(0, 6.3), 0, [0.02, 0.018, 0.016, 0.85], [0.03, 0.03, 0.03, 0.7], SPR.SCORCH, 0, 0, 1);
    p(add, x, y + 0.05, sz, 0, 0, 0, 2.6, r * 1.3, r * 1.7, R(0, 6.3), 0, [2.2, 0.7, 0.12, 0.9], [0.6, 0.08, 0.0, 0], SPR.SCORCH, 0, 0, 1);
  }

  function airBurst(x, y, sz, scale = 1) {
    flare(x, y, sz, 5.2 * scale, 0.14, [2.6, 2.2, 1.6, 1], [1.8, 0.8, 0.15, 0]);
    fireBurst(x, y, sz, 10, scale, 8);
    smokeBurst(x, y, sz, 9, scale, 0.22, 0.6, 3.5, 1.7);
    sparks(x, y, sz, 26, 22 * Math.sqrt(scale));
    p(add, x, y, sz, 0, 0, 0, 0.3, 1.2 * scale, 9 * scale, 0, 0, [0.9, 0.8, 0.6, 0.55], [0.6, 0.3, 0.1, 0], SPR.RING, 0, 0, 0);
    for (let i = 0; i < 5 * Q + 1; i++) chunk(x, y, sz, R(6, 13), R(1, 5), 0.8 * scale, 0x30343a, true);
    flashLight(x, y, sz, 0xffa040, 38 * scale, 0.35);
    shock(x, y, sz, 0.55 * scale, 0.5, 0.45);
  }

  function groundBurst(x, y, sz, scale = 1, burning = false) {
    flare(x, y + 0.8, sz, 5.6 * scale, 0.16, [2.8, 2.2, 1.5, 1], [1.8, 0.7, 0.12, 0]);
    fireBurst(x, y + 0.6, sz, 12, scale * 1.1, 7);
    for (let i = 0; i < 12 * Q; i++) { // rising column
      p(alpha, x + R(-0.6, 0.6) * scale, y + R(0.2, 1.2), sz + R(-0.6, 0.6) * scale, R(-1, 1), R(3.5, 8.5) * Math.sqrt(scale), R(-1, 1), R(1.8, 3.4),
        R(1.2, 2.0) * scale, R(4.5, 7.5) * scale, R(0, 6.3), R(-0.5, 0.5), [0.14, 0.12, 0.11, 0.9], [0.42, 0.4, 0.38, 0], SPR.SMOKE + (i & 3), -0.4, 1.1, 0, false, R(0, 0.2));
    }
    for (let i = 0; i < 16 * Q; i++) { // thrown earth
      dir3(v3, R(3, 9) * Math.sqrt(scale), 0.75);
      p(alpha, x, y + 0.2, sz, v3[0], Math.abs(v3[1]) + R(4, 11), v3[2], R(0.7, 1.2), R(0.4, 0.8) * scale, R(1.0, 1.8) * scale, R(0, 6.3), R(-3, 3), [0.36, 0.28, 0.2, 0.95], [0.5, 0.42, 0.33, 0], SPR.SMOKE + (i & 3), 17, 0.4, 0);
    }
    p(alpha, x, y + 0.25, sz, 0, 0, 0, 1.0, 1.5 * scale, 13 * scale, R(0, 6.3), 0, [0.78, 0.68, 0.54, 0.7], [0.8, 0.72, 0.6, 0], SPR.DUSTRING, 0, 0, 1);
    p(add, x, y + 0.3, sz, 0, 0, 0, 0.36, 1.0 * scale, 14 * scale, 0, 0, [1.0, 0.8, 0.55, 0.6], [0.7, 0.3, 0.08, 0], SPR.RING, 0, 0, 1);
    sparks(x, y + 0.5, sz, 22, 17 * Math.sqrt(scale));
    for (let i = 0; i < 8 * Q; i++) { // slow embers
      p(add, x + R(-1.5, 1.5) * scale, y + 0.5, sz + R(-1.5, 1.5) * scale, R(-0.8, 0.8), R(1.2, 3.2), R(-0.8, 0.8), R(1.4, 2.8), 0.16, 0.05, 0, 0, [3.5, 1.6, 0.4, 1], [2.0, 0.3, 0.0, 0], SPR.SPARK, -0.5, 0.6, 0, false, R(0, 0.5));
    }
    for (let i = 0; i < 6 * Q + 1; i++) chunk(x, y + 0.5, sz, R(4, 11) * Math.sqrt(scale), R(5, 12), 0.9 * scale, 0x2a2623, i < 3);
    scorch(x, sz, 1.5 * scale);
    flashLight(x, y, sz, 0xff8a30, 48 * scale, 0.5);
    shock(x, y, sz, 0.7 * scale, 0.5, 0.55);
    if (burning) emitters.push({ x, y, wz: worldZ - sz, ttl: R(7, 11), age: 0, acc: 0, scale: Math.min(1.6, scale) });
  }

  function waterBurst(x, y, sz, scale = 1) {
    for (let i = 0; i < 14 * Q; i++) {
      p(alpha, x + R(-0.4, 0.4) * scale, y + 0.2, sz + R(-0.4, 0.4) * scale, R(-1.6, 1.6), R(7, 15) * Math.sqrt(scale), R(-1.6, 1.6), R(0.8, 1.3), R(0.7, 1.2) * scale, R(1.8, 3.0) * scale, R(-0.2, 0.2), 0, [0.92, 0.97, 1.0, 0.9], [0.85, 0.95, 1.0, 0], SPR.SPLASH, 20, 0.6, 0);
    }
    for (let i = 0; i < 3; i++) p(alpha, x, y + 0.12, sz, 0, 0, 0, 1.3 + i * 0.35, 0.8 * scale, (7 + i * 3.5) * scale, 0, 0, [1, 1, 1, 0.7], [0.9, 0.98, 1, 0], SPR.RIPPLE, 0, 0, 1, false, i * 0.12);
    smokeBurst(x, y + 0.6, sz, 6, scale * 0.8, 0.85, 1.2, 2.5, 1.4);
    sparks(x, y + 0.4, sz, 10, 12, [1.6, 1.9, 2.2, 1], [0.6, 0.9, 1.2, 0], 22);
    shock(x, y, sz, 0.35 * scale, 0.45, 0.5);
  }

  function megaBurst(x, y, sz, scale = 2.4) {
    groundBurst(x, y, sz, scale, true);
    flare(x, y + 2, sz, 9 * scale, 0.22, [3.0, 2.5, 1.8, 1], [2.0, 0.8, 0.15, 0]);
    fireBurst(x, y + 1.5, sz, 14, scale * 1.3, 11);
    for (let i = 0; i < 5; i++) later.push({ t: R(0.08, 0.6), x: x + R(-4, 4) * scale * 0.6, y: y + R(0, 2.5), wz: worldZ - (sz + R(-4, 4) * scale * 0.6), scale: R(0.7, 1.3), kind: 0 });
    shock(x, y, sz, 1.4, 0.6, 0.9);
    flashLight(x, y + 3, sz, 0xffc070, 95, 0.8);
  }

  function hitSpark(x, y, sz, cool = false) {
    sparks(x, y, sz, 9, 13, cool ? [1.6, 3.4, 4.2, 1] : SPARK0, cool ? [0.2, 0.9, 2.4, 0] : SPARK1, 9);
    p(add, x, y, sz, 0, 0, 0, 0.12, 0.6, 2.2, R(0, 6.3), 0, cool ? [1.4, 3.0, 4.0, 1] : [3.6, 2.8, 1.6, 1], [1, 0.4, 0.1, 0], SPR.FLARE, 0, 0, 0);
  }
  function ringPulse(x, y, sz, c0, size, ttl = 0.5, flat = false) {
    p(add, x, y, sz, 0, 0, 0, ttl, size * 0.12, size, 0, 0, c0, [c0[0] * 0.4, c0[1] * 0.4, c0[2] * 0.4, 0], SPR.RING, 0, 0, flat ? 1 : 0, !flat);
  }
  function muzzle(x, y, sz) {
    p(add, x, y, sz - 0.9, 0, 0, -6, 0.07, 0.9, 1.6, R(0, 6.3), 0, [3.6, 3.2, 2.0, 1], [2.5, 1.2, 0.2, 0], SPR.FLARE, 0, 0, 0, true);
  }
  function exhaust(x, y, sz, c0, c1, size = 0.7) {
    p(add, x + R(-0.05, 0.05), y, sz, R(-0.3, 0.3), R(-0.2, 0.2), 5 + R(0, 3), 0.2, size, size * 0.15, 0, 0, c0, c1, SPR.GLOW, 0, 0, 0, true);
  }
  function vapour(x, y, sz) {
    p(alpha, x, y, sz, 0, 0, 0, 0.55, 0.14, 0.5, 0, 0, [1, 1, 1, 0.35], [1, 1, 1, 0], SPR.GLOW, 0, 0, 0);
  }
  function trailSmoke(x, y, sz, size = 0.5, dark = 0.5) {
    p(alpha, x + R(-0.1, 0.1), y, sz + R(-0.1, 0.1), R(-0.3, 0.3), R(0.1, 0.6), R(-0.3, 0.3), R(0.5, 0.9), size, size * 2.6, R(0, 6.3), R(-1, 1), [dark, dark, dark, 0.55], [dark * 1.4, dark * 1.4, dark * 1.4, 0], SPR.SMOKE + ((rand() * 4) | 0), -0.3, 0.8, 0);
  }
  function glint(x, y, sz, c0) {
    p(add, x + R(-0.6, 0.6), y + R(-0.3, 0.6), sz + R(-0.6, 0.6), 0, R(0.5, 1.6), 0, R(0.35, 0.7), 0.5, 0.05, R(0, 6.3), R(-3, 3), c0, [c0[0], c0[1], c0[2], 0], SPR.FLARE, 0, 0, 0, true);
  }

  // begin() is called before effects are spawned in a frame, end() after
  let frameDt = 0.016;
  function begin(dt, t, wz) {
    scroll = dt > 1e-4 ? (wz - worldZ) / dt : scroll;
    if (Math.abs(scroll) > 80) scroll = 0;
    time = t; worldZ = wz; frameDt = dt;
    shared.uTime.value = t; shared.uWorldZ.value = wz;
  }
  function end() {
    const dt = frameDt, wz = worldZ;

    for (let i = later.length - 1; i >= 0; i--) {
      const b = later[i]; b.t -= dt;
      if (b.t <= 0) { later.splice(i, 1); airBurst(b.x, b.y, wz - b.wz, b.scale); }
    }
    for (let i = emitters.length - 1; i >= 0; i--) {
      const em = emitters[i]; em.age += dt;
      const sz = wz - em.wz;
      if (em.age > em.ttl || sz > 44) { emitters.splice(i, 1); continue; }
      const k = 1 - em.age / em.ttl;
      em.acc += dt * 13 * Q * (0.35 + 0.65 * k);
      while (em.acc >= 1) {
        em.acc -= 1;
        const s = em.scale;
        p(alpha, em.x + R(-0.4, 0.4) * s, em.y + 0.5, sz + R(-0.4, 0.4) * s, R(-0.5, 0.9), R(2.2, 4.4), R(-0.4, 0.4), R(1.8, 3.2), R(0.7, 1.1) * s, R(3.2, 5.2) * s, R(0, 6.3), R(-0.5, 0.5), [0.1, 0.09, 0.085, 0.72 * k + 0.15], [0.36, 0.35, 0.34, 0], SPR.SMOKE + ((rand() * 4) | 0), -0.25, 0.5, 0);
        if (rand() < 0.75 * k) p(add, em.x + R(-0.5, 0.5) * s, em.y + 0.35, sz + R(-0.5, 0.5) * s, R(-0.3, 0.3), R(1.2, 3.0), R(-0.3, 0.3), R(0.25, 0.5), R(0.7, 1.2) * s, R(0.3, 0.6) * s, R(0, 6.3), R(-2, 2), [3.2, 1.6, 0.4, 0.9], [1.5, 0.2, 0.0, 0], SPR.FIRE + ((rand() * 2) | 0), -1, 1, 0);
        if (rand() < 0.12) sparks(em.x, em.y + 0.5, sz, 2, 7);
      }
    }
    // debris physics
    let dirty = false;
    for (let i = 0; i < DEB; i++) {
      const d = debris[i];
      if (!d.on) continue;
      dirty = true;
      d.life -= dt;
      const sz = wz - d.wz;
      if (d.life <= 0 || sz > 46) { d.on = false; debMesh.setMatrixAt(i, ZERO); continue; }
      d.vy -= 22 * dt;
      d.x += d.vx * dt; d.y += d.vy * dt; d.wz -= d.vz * dt;
      const g = groundAt(d.x, wz - d.wz);
      const floor = Math.max(g.h, g.w) + 0.12;
      if (d.y < floor) {
        d.y = floor;
        if (d.bounced < 2 && d.vy < -4) {
          d.vy = -d.vy * 0.32; d.vx *= 0.55; d.vz *= 0.55; d.wx *= 0.5; d.wy *= 0.5; d.bounced++;
          if (g.h < g.w) p(alpha, d.x, floor, wz - d.wz, 0, 0, 0, 0.8, 0.4, 2.6, 0, 0, [1, 1, 1, 0.6], [1, 1, 1, 0], SPR.RIPPLE, 0, 0, 1);
          else trailSmoke(d.x, floor + 0.2, wz - d.wz, 0.7, 0.6);
        } else { d.vy = 0; d.vx = 0; d.vz = 0; d.wx = 0; d.wy = 0; d.hot = false; }
      } else { d.rx += d.wx * dt; d.ry += d.wy * dt; }
      if (d.hot) { d.trail += dt; if (d.trail > 0.035) { d.trail = 0; trailSmoke(d.x, d.y, wz - d.wz, 0.35, 0.22); if (rand() < 0.5) p(add, d.x, d.y, wz - d.wz, 0, 0, 0, 0.25, 0.5, 0.1, 0, 0, [3, 1.4, 0.3, 1], [1.5, 0.2, 0, 0], SPR.GLOW); } }
      const fade = Math.min(1, d.life / 0.5);
      _e.set(d.rx, d.ry, 0); _q.setFromEuler(_e); _p.set(d.x, d.y, wz - d.wz); _s.setScalar(d.s * fade);
      debMesh.setMatrixAt(i, _m.compose(_p, _q, _s));
    }
    if (dirty) debMesh.instanceMatrix.needsUpdate = true;

    for (const s of lights) {
      if (s.peak <= 0) continue;
      s.t += dt;
      const u = s.t / s.ttl;
      if (u >= 1) { s.peak = 0; s.l.intensity = 0; continue; }
      s.l.intensity = s.peak * (1 - u) * (1 - u);
      s.l.position.z = wz - s.wz;
    }
    for (let i = shocks.length - 1; i >= 0; i--) { shocks[i].age += dt; if (shocks[i].age >= shocks[i].ttl) shocks.splice(i, 1); }
    alpha.flush(); add.flush();
  }

  function clear() { emitters.length = 0; later.length = 0; shocks.length = 0; }

  return {
    shared, begin, end, clear, shocks,
    airBurst, groundBurst, waterBurst, megaBurst, hitSpark, ringPulse, muzzle, exhaust, vapour, trailSmoke, glint, sparks, flare, smokeBurst, fireBurst, flashLight, shock, scorch,
    alphaMesh: alpha.mesh, addMesh: add.mesh, debMesh,
  };
}
