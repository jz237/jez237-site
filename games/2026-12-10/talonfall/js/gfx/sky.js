// Talonfall 2026 graphics: sky dome, two cloud decks (one under the craft, one over it), rain, snow, ash,
// embers, dust, lightning and aurora. Weather motes are animated on the GPU from a fixed set of seeds.
import * as THREE from '../../vendor/three.module.min.js?v=20';
import { rng, clamp } from './util.js?v=20';

const SKY_FRAG = /* glsl */`
uniform float uSide; uniform sampler2D uNoise; uniform float uWorldZ;
uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uSunDir; uniform vec3 uSunCol; uniform float uEclipse; uniform vec3 uFogC;
varying vec3 vDir;
void main() {
  vec3 d = normalize(vDir);
  float h = clamp(d.y, -1.0, 1.0);
  vec3 c = mix(uHor, uTop, pow(smoothstep(-0.05, 0.9, h), 0.6));
  c = mix(c, uFogC, smoothstep(0.04, -0.1, h));
  if (uSide > 0.001) {
    // Streaks above the distant cloud bank move more slowly than the turbines.
    vec2 uv = vec2(d.z * 0.65 - uWorldZ * 0.0009, d.y * 1.7);
    float n = texture2D(uNoise, uv).r * 0.6 + texture2D(uNoise, uv * 2.7).r * 0.27 + texture2D(uNoise, uv * 6.1).r * 0.13;
    float cloud = smoothstep(0.43, 0.72, n - 0.42 * h) * smoothstep(-0.32, -0.12, h);
    c = mix(c, vec3(0.96, 0.82, 0.72), cloud * uSide * 0.68);
  }
  float s = max(dot(d, normalize(uSunDir)), 0.0);
  float disk = smoothstep(0.9993, 0.9997, s);
  float corona = pow(s, 90.0) * 1.6 + pow(s, 12.0) * 0.35;
  c += uSunCol * (disk * 14.0 * (1.0 - uEclipse) + corona * (1.0 + uEclipse * 2.5));
  c = mix(c, c * 0.2, uEclipse * smoothstep(0.9990, 0.9996, s));
  gl_FragColor = vec4(c, 1.0);
}`;

const CLOUD_VERT = /* glsl */`
attribute vec4 iP; attribute vec4 iQ;
uniform float uWorldZ; uniform float uFogD;
varying vec2 vUv; varying vec4 vQ; varying float vFog; varying vec2 vW;
void main() {
  vec3 sp = vec3(iP.x, iP.y, uWorldZ - iP.z);
  vec2 c = position.xy * vec2(iP.w * iQ.w, iP.w);
  vec4 mv = viewMatrix * vec4(sp + vec3(c.x, 0.0, c.y), 1.0);
  gl_Position = projectionMatrix * mv;
  vUv = uv; vQ = iQ; vW = vec2(sp.x + c.x, iP.z - c.y);
  float depth = -mv.z; vFog = exp(-uFogD * uFogD * depth * depth);
}`;
const CLOUD_FRAG = /* glsl */`
uniform sampler2D uNoise; uniform sampler2D uGrad;
uniform vec3 uColor; uniform vec3 uShade; uniform vec3 uFogC; uniform vec2 uSunXZ; uniform float uTime; uniform float uCover;
varying vec2 vUv; varying vec4 vQ; varying float vFog; varying vec2 vW;
void main() {
  vec2 p = vUv - 0.5;
  float r = length(p) * 2.0;
  vec2 q = vW * 0.035 + vQ.x * 7.3 + vec2(uTime * 0.004, 0.0);
  float n = texture2D(uNoise, q).r * 0.6 + texture2D(uNoise, q * 2.7 + 0.31).g * 0.3 + texture2D(uNoise, q * 6.1).r * 0.1;
  float body = n + (1.0 - r * r) * 0.75 - 0.72;
  float a = smoothstep(0.0, 0.3, body) * (1.0 - smoothstep(0.82, 1.0, r));
  if (a < 0.004) discard;
  vec2 g = texture2D(uGrad, q).rg - 0.5;
  float lit = clamp(0.62 + dot(g, uSunXZ) * 2.6 + body * 0.5, 0.0, 1.2);
  vec3 c = mix(uShade, uColor, lit);
  c = mix(uFogC, c, vFog);
  gl_FragColor = vec4(c, a * vQ.z * uCover);
}`;

const MOTE_VERT = /* glsl */`
attribute vec4 iS;
uniform float uTime; uniform float uWorldZ; uniform vec3 uVel; uniform float uSwirl; uniform float uSize; uniform float uStretch; uniform float uAmount;
varying vec2 vUv; varying float vA;
void main() {
  vec3 p;
  float t = uTime;
  p.x = fract(iS.x + (uVel.x * t + sin(t * 0.7 + iS.y * 20.0 + iS.w * 6.0) * uSwirl) / 96.0) * 96.0 - 48.0;
  p.y = fract(iS.y + uVel.y * t / 30.0) * 30.0;
  p.z = fract(iS.z + (uVel.z * t + uWorldZ) / 104.0) * 104.0 - 64.0;
  vec4 mv = viewMatrix * vec4(p, 1.0);
  vec2 c = position.xy;
  float sz = uSize * (0.6 + iS.w * 0.8);
  if (uStretch > 0.01) {
    vec3 dv = (viewMatrix * vec4(uVel, 0.0)).xyz;
    vec2 dir = normalize(dv.xy + vec2(1e-4, 0.0));
    mv.xy += dir * c.x * sz * uStretch + vec2(-dir.y, dir.x) * c.y * sz;
  } else mv.xy += c * sz;
  gl_Position = projectionMatrix * mv;
  vUv = uv;
  vA = step(iS.w * 0.999, uAmount) * smoothstep(0.0, 2.5, p.y) * (1.0 - smoothstep(26.0, 30.0, p.y));
}`;
const MOTE_FRAG = /* glsl */`
uniform vec4 uColor; uniform float uStretch;
varying vec2 vUv; varying float vA;
void main() {
  vec2 p = vUv - 0.5;
  float a = uStretch > 0.01 ? (1.0 - smoothstep(0.1, 0.5, abs(p.y))) * (1.0 - smoothstep(0.2, 0.5, abs(p.x))) : 1.0 - smoothstep(0.12, 0.5, length(p));
  a *= vA * uColor.a;
  if (a < 0.004) discard;
  gl_FragColor = vec4(uColor.rgb, a);
}`;

const AURORA_FRAG = /* glsl */`
uniform sampler2D uNoise; uniform float uTime; uniform float uAmt;
varying vec2 vUv;
void main() {
  vec2 p = vUv;
  float n = texture2D(uNoise, vec2(p.x * 0.6 + uTime * 0.01, p.y * 0.25 - uTime * 0.006)).r;
  float n2 = texture2D(uNoise, vec2(p.x * 1.7 - uTime * 0.013, p.y * 0.6)).g;
  float band = smoothstep(0.35, 0.7, sin(p.x * 9.0 + n * 9.0 + uTime * 0.2) * 0.5 + 0.5) * smoothstep(0.3, 0.75, n2 + n * 0.4);
  float side = smoothstep(0.12, 0.42, abs(p.x - 0.5));        // keep the middle of the playfield clear
  vec3 c = mix(vec3(0.1, 1.0, 0.6), vec3(0.5, 0.3, 1.0), n2);
  gl_FragColor = vec4(c * band * side * uAmt * 0.55, 1.0);
}`;

// v3.5 sky stages: three wide sheets of cloud far below the craft. They are fixed to the world, so the nearer ones
// slide past faster and the ground shows through the gaps.
const SEA_VERT = /* glsl */`
uniform float uWorldZ;
varying vec2 vW; varying float vDepth;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vW = vec2(wp.x, uWorldZ - wp.z);
  vec4 mv = viewMatrix * wp;
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;
const SEA_FRAG = /* glsl */`
uniform sampler2D uNoise; uniform sampler2D uGrad;
uniform vec3 uColor; uniform vec3 uShade; uniform vec3 uFogC; uniform vec2 uSunXZ;
uniform float uTime; uniform float uCover; uniform float uScale; uniform float uSeed; uniform float uThresh; uniform float uFogD;
varying vec2 vW; varying float vDepth;
void main() {
  vec2 p = vW * uScale + uSeed + vec2(uTime * 0.005, uTime * 0.002);
  float n = texture2D(uNoise, p).r * 0.55 + texture2D(uNoise, p * 2.3 + 0.37).g * 0.3 + texture2D(uNoise, p * 5.9 + 0.11).r * 0.15;
  float a = smoothstep(uThresh, uThresh + 0.17, n) * uCover;
  if (a < 0.004) discard;
  vec2 g = texture2D(uGrad, p).rg - 0.5;
  float lit = clamp(0.58 + dot(g, uSunXZ) * 2.4 + (n - uThresh) * 1.3, 0.0, 1.1);
  vec3 c = mix(uShade, uColor, lit);
  c = mix(uFogC, c, exp(-uFogD * uFogD * vDepth * vDepth));
  gl_FragColor = vec4(c, a);
}`;

export function createSky({ scene, tier, tex, fxShared }) {
  const HI = tier === 'high';
  const rand = rng(5521);

  // ---- dome ----
  const skyU = { uSide: { value: 0 }, uNoise: { value: tex.noise }, uWorldZ: fxShared.uWorldZ, uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() }, uEclipse: { value: 0 }, uFogC: fxShared.uFogC };
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: SKY_FRAG,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(420, 24, 16), skyMat);
  dome.frustumCulled = false; dome.renderOrder = -20;
  scene.add(dome);
  const envScene = new THREE.Scene();
  const envDome = new THREE.Mesh(new THREE.SphereGeometry(50, 16, 12), skyMat);
  envScene.add(envDome);

  // ---- cloud decks ----
  const cloudShared = { uNoise: { value: tex.noise }, uGrad: { value: tex.grad }, uWorldZ: fxShared.uWorldZ, uFogD: fxShared.uFogD, uFogC: fxShared.uFogC, uTime: fxShared.uTime, uSunXZ: { value: new THREE.Vector2(0.6, 0.4) } };
  function makeDeck(count, yMin, yMax, sizeMin, sizeMax, order, alphaMax) {
    const geo = new THREE.InstancedBufferGeometry();
    const quad = new THREE.PlaneGeometry(1, 1);
    geo.setAttribute('position', quad.attributes.position); geo.setAttribute('uv', quad.attributes.uv); geo.setIndex(quad.index);
    const P = new Float32Array(count * 4), Qd = new Float32Array(count * 4);
    const aP = new THREE.InstancedBufferAttribute(P, 4), aQ = new THREE.InstancedBufferAttribute(Qd, 4);
    aP.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('iP', aP); geo.setAttribute('iQ', aQ);
    geo.instanceCount = count;
    const U = { ...cloudShared, uColor: { value: new THREE.Color(1, 1, 1) }, uShade: { value: new THREE.Color(0.6, 0.65, 0.75) }, uCover: { value: 0 } };
    const mat = new THREE.ShaderMaterial({ vertexShader: CLOUD_VERT, fragmentShader: CLOUD_FRAG, uniforms: U, transparent: true, depthWrite: false });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false; mesh.renderOrder = order;
    scene.add(mesh);
    const items = [];
    const place = (i, wzBase, spread) => {
      const it = items[i];
      it.x = (rand() - 0.5) * 150; it.y = yMin + rand() * (yMax - yMin); it.wz = wzBase + rand() * spread;
      it.size = sizeMin + rand() * (sizeMax - sizeMin); it.drift = (rand() - 0.5) * 1.2;
      Qd[i * 4] = rand(); Qd[i * 4 + 1] = rand(); Qd[i * 4 + 2] = alphaMax * (0.6 + rand() * 0.4); Qd[i * 4 + 3] = 1.2 + rand() * 0.9;
      aQ.needsUpdate = true;
    };
    for (let i = 0; i < count; i++) items.push({});
    let inited = false;
    function update(dt, wz, speedK) {
      if (!inited) { inited = true; for (let i = 0; i < count; i++) place(i, wz - 60, 190); }
      for (let i = 0; i < count; i++) {
        const it = items[i];
        it.x += it.drift * dt; it.wz -= speedK * dt;      // upper deck slides faster for parallax
        const sz = wz - it.wz;
        if (sz > 70 + it.size * 0.5 || sz < -160) place(i, wz + 95 + it.size * 0.5, 40);
        P[i * 4] = it.x; P[i * 4 + 1] = it.y; P[i * 4 + 2] = it.wz; P[i * 4 + 3] = it.size;
      }
      aP.needsUpdate = true;
    }
    return { mesh, U, update, reset() { inited = false; } };
  }
  const lowDeck = makeDeck(HI ? 46 : 22, 2.6, 4.8, 12, 26, 20, 0.9);
  const highDeck = makeDeck(HI ? 20 : 10, 12, 19, 20, 38, 60, 0.42);

  const seaGeo = new THREE.PlaneGeometry(460, 460); seaGeo.rotateX(-Math.PI / 2);
  const seas = [[-31, 0.011, 0.40, 0.95, 1.7], [-18, 0.016, 0.50, 0.85, 5.3], [-6.5, 0.023, 0.57, 0.6, 9.1]].map(([y, scale, thresh, cover, seed], i) => {
    const U = { ...cloudShared, uColor: { value: new THREE.Color(1, 1, 1) }, uShade: { value: new THREE.Color(0.6, 0.65, 0.75) }, uCover: { value: 0 }, uScale: { value: scale }, uSeed: { value: seed }, uThresh: { value: thresh } };
    const mesh = new THREE.Mesh(seaGeo, new THREE.ShaderMaterial({ vertexShader: SEA_VERT, fragmentShader: SEA_FRAG, uniforms: U, transparent: true, depthWrite: false }));
    mesh.position.set(0, y, -14); mesh.frustumCulled = false; mesh.renderOrder = 16 + i; mesh.visible = false;
    scene.add(mesh);
    return { mesh, U, cover };
  });

  // ---- weather motes ----
  function makeMotes(count, additive, order) {
    const geo = new THREE.InstancedBufferGeometry();
    const quad = new THREE.PlaneGeometry(1, 1);
    geo.setAttribute('position', quad.attributes.position); geo.setAttribute('uv', quad.attributes.uv); geo.setIndex(quad.index);
    const S = new Float32Array(count * 4);
    for (let i = 0; i < S.length; i++) S[i] = rand();
    geo.setAttribute('iS', new THREE.InstancedBufferAttribute(S, 4));
    geo.instanceCount = count;
    const U = { uTime: fxShared.uTime, uWorldZ: fxShared.uWorldZ, uVel: { value: new THREE.Vector3(0, -10, 0) }, uSwirl: { value: 0 }, uSize: { value: 0.2 }, uStretch: { value: 0 }, uAmount: { value: 0 }, uColor: { value: new THREE.Vector4(1, 1, 1, 1) } };
    const mat = new THREE.ShaderMaterial({ vertexShader: MOTE_VERT, fragmentShader: MOTE_FRAG, uniforms: U, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false; mesh.renderOrder = order;
    scene.add(mesh);
    return { mesh, U };
  }
  const rain = makeMotes(HI ? 2200 : 900, false, 62);
  const motes = makeMotes(HI ? 1500 : 600, false, 61);
  const embers = makeMotes(HI ? 700 : 300, true, 63);
  rain.U.uStretch.value = 9; rain.U.uSize.value = 0.11;
  embers.U.uSize.value = 0.2;

  // ---- aurora veil ----
  const aurU = { uNoise: { value: tex.noise }, uTime: fxShared.uTime, uAmt: { value: 0 } };
  const aurora = new THREE.Mesh(new THREE.PlaneGeometry(150, 130), new THREE.ShaderMaterial({
    uniforms: aurU, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: AURORA_FRAG,
  }));
  aurora.rotation.x = -Math.PI / 2; aurora.position.set(0, 21, -12); aurora.renderOrder = 64; aurora.frustumCulled = false;
  scene.add(aurora);

  // ---- lightning ----
  let boltWait = 3, boltT = 0, boltPeak = 0;
  // v5.4: the bolt itself, a jagged ribbon from the cloud base to the ground with one fork, redrawn for each strike
  const BOLT_N = 14, boltPos = new Float32Array((BOLT_N * 2 + 12) * 2 * 3);
  const boltGeo = new THREE.BufferGeometry();
  boltGeo.setAttribute('position', new THREE.BufferAttribute(boltPos, 3));
  const boltIdx = [];
  for (const [o, n] of [[0, BOLT_N * 2], [BOLT_N * 2, 12]]) for (let i = 0; i < n - 1; i++) { const a = (o + i) * 2; boltIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  boltGeo.setIndex(boltIdx);
  const boltMesh = new THREE.Mesh(boltGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 5.5, 7), transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  boltMesh.frustumCulled = false; boltMesh.renderOrder = 70; boltMesh.visible = false;
  scene.add(boltMesh);
  const lastStrike = { x: 0, z: 0, fresh: false };
  function strike() {
    const x1 = (rand() - 0.5) * 70, z1 = -30 + rand() * 38, x0 = x1 + (rand() - 0.5) * 30, z0 = z1 - 8 - rand() * 14;
    let k = 0;
    const put = (x, y, z, w) => { boltPos[k++] = x - w; boltPos[k++] = y; boltPos[k++] = z; boltPos[k++] = x + w; boltPos[k++] = y; boltPos[k++] = z; };
    let fx0 = 0, fy0 = 0, fz0 = 0;
    for (let i = 0; i < BOLT_N * 2; i++) {
      const t = i / (BOLT_N * 2 - 1), j = Math.sin(t * Math.PI) * 5;
      const x = x0 + (x1 - x0) * t + (rand() - 0.5) * j, y = 62 * (1 - t), z = z0 + (z1 - z0) * t + (rand() - 0.5) * j * 0.6;
      put(x, y, z, 0.28 * (1 - t * 0.5));
      if (i === 10) { fx0 = x; fy0 = y; fz0 = z; }
    }
    const fxd = (rand() - 0.5) * 30, fzd = (rand() - 0.5) * 10;
    for (let i = 0; i < 12; i++) { const t = i / 11; put(fx0 + fxd * t + (rand() - 0.5) * 2.5, fy0 * (1 - t * 0.8), fz0 + fzd * t + (rand() - 0.5) * 2, 0.14 * (1 - t)); }
    boltGeo.attributes.position.needsUpdate = true;
    lastStrike.x = x1; lastStrike.z = z1; lastStrike.fresh = true;
  }

  const _a = new THREE.Color(), _b = new THREE.Color();
  // L: blended look numbers, env: { skyTop, skyHor, sunDir, sunCol, fogC }
  function update(dt, wz, L, env, scrollK, skyK = 0, side = 0) {
    skyU.uSide.value = side;
    skyU.uTop.value.copy(env.skyTop); skyU.uHor.value.copy(env.skyHor);
    skyU.uSunDir.value.copy(env.sunDir); skyU.uSunCol.value.copy(env.sunCol); skyU.uEclipse.value = L.eclipse;
    cloudShared.uSunXZ.value.set(env.sunDir.x, -env.sunDir.z).normalize();

    _a.copy(env.cloudColor).multiply(_b.copy(env.sunCol).multiplyScalar(0.55).addScalar(0.5));
    lowDeck.U.uColor.value.copy(_a); highDeck.U.uColor.value.copy(_a);
    _b.copy(env.cloudColor).multiply(env.skyTop).multiplyScalar(1.1).lerp(env.fogC, 0.25);
    lowDeck.U.uShade.value.copy(_b); highDeck.U.uShade.value.copy(_b);
    lowDeck.U.uCover.value = clamp(L.cloudLow * 1.15 + L.mist * 0.35, 0, 1);
    highDeck.U.uCover.value = clamp(L.cloudHigh * 0.8, 0, 1);
    lowDeck.mesh.visible = lowDeck.U.uCover.value > 0.02;
    highDeck.mesh.visible = highDeck.U.uCover.value > 0.02;
    for (const sea of seas) {
      sea.mesh.visible = skyK > 0.01;
      sea.U.uCover.value = sea.cover * skyK;
      sea.U.uColor.value.copy(_a).multiplyScalar(0.74); sea.U.uShade.value.copy(_b);
    }
    lowDeck.update(dt, wz, 0.6);
    highDeck.update(dt, wz, 5.5 * scrollK);

    rain.U.uAmount.value = L.rain; rain.mesh.visible = L.rain > 0.02;
    rain.U.uVel.value.set(-9, -46, 10);
    rain.U.uColor.value.set(0.78, 0.86, 0.92, 0.5);

    const snowK = L.snowfall, ashK = L.ash, dustK = L.dust;
    const tot = snowK + ashK + dustK;
    motes.mesh.visible = tot > 0.02;
    if (tot > 0.02) {
      const ws = snowK / tot, wa = ashK / tot, wd = dustK / tot;
      motes.U.uAmount.value = clamp(Math.max(snowK, ashK, dustK), 0, 1);
      motes.U.uVel.value.set(-2.5 * ws + 1.5 * wa + 6 * wd, -5.5 * ws - 1.6 * wa - 0.4 * wd, 2 * ws + 1.0 * wa);
      motes.U.uSwirl.value = 5 * ws + 3 * wa + 2 * wd;
      motes.U.uSize.value = 0.26 * ws + 0.2 * wa + 0.16 * wd;
      motes.U.uColor.value.set(1.0 * ws + 0.3 * wa + 0.85 * wd, 1.0 * ws + 0.27 * wa + 0.72 * wd, 1.0 * ws + 0.26 * wa + 0.5 * wd, 0.85 * ws + 0.75 * wa + 0.4 * wd);
    }
    embers.mesh.visible = L.embers > 0.02;
    embers.U.uAmount.value = L.embers;
    embers.U.uVel.value.set(1.2, 2.6, 1.5); embers.U.uSwirl.value = 4;
    embers.U.uColor.value.set(3.2, 1.3, 0.3, 0.9);

    aurU.uAmt.value = L.aurora; aurora.visible = L.aurora > 0.02;

    let bolt = 0;
    if (L.lightning > 0.05) {
      boltWait -= dt * L.lightning;
      if (boltWait <= 0) { boltWait = 2.5 + rand() * 6; boltT = 0.5; boltPeak = 0.6 + rand() * 0.4; strike(); }
    }
    if (boltT > 0) {
      boltT -= dt;
      const u = 1 - boltT / 0.5;
      bolt = boltPeak * Math.max(0, Math.sin(u * 20) * 0.5 + 0.5) * (1 - u);
      boltMesh.visible = u < 0.42 && Math.sin(u * 60) > -0.4;
    }
    return bolt;
  }

  function reset() { lowDeck.reset(); highDeck.reset(); }
  return { update, reset, envScene, dome, lastStrike, boltMesh };
}
