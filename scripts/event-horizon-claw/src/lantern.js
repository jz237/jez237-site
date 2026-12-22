// Lantern 8. See docs/LANTERN.md for the contract with the engine.
import { buildBrass, buildLeads, buildFilament, buildBulb, buildGlobe, DIM } from './lantern/parts.js'; import { readTin } from './lantern/build.js';
import { opaqueVert, opaqueFrag, filVert, filFrag, glassVert, glassFrag, bulbFrag, irrFrag } from './lantern/shaders.js';

// Blackbody radiance in linear Rec.2020, from Planck and the CIE 1931 observer (Wyman et al. fit); Y = 1 at 2100 K.
function blackbody(T) {
  const g = (x, m, a, b) => Math.exp(-0.5 * ((x - m) * (x < m ? a : b)) ** 2); let X = 0, Y = 0, Z = 0;
  for (let l = 380; l <= 780; l += 5) { const B = 1e14 / l ** 5 / (Math.exp(1.438777e7 / (l * T)) - 1); X += B * (1.056 * g(l, 599.8, 0.0264, 0.0323) + 0.362 * g(l, 442, 0.0624, 0.0374) - 0.065 * g(l, 501.1, 0.049, 0.0382)); Y += B * (0.821 * g(l, 568.8, 0.0213, 0.0247) + 0.286 * g(l, 530.9, 0.0613, 0.0322)); Z += B * (1.217 * g(l, 437, 0.0845, 0.0278) + 0.681 * g(l, 459, 0.0385, 0.0725)); }
  return [1.716651 * X - 0.355671 * Y - 0.253366 * Z, -0.666684 * X + 1.616481 * Y + 0.015769 * Z, 0.01764 * X - 0.042771 * Y + 0.942103 * Z, Y];
}
const FILAMENT_K = 2100, KY = blackbody(FILAMENT_K)[3], bbN = (T) => { const b = blackbody(T); return b.slice(0, 3).map((v) => Math.max(v / KY, 1e-9)); };
// smooth repeatable drift: same time, same flame
const hash = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }, noise = (x) => { const i = Math.floor(x), f = x - i, u = f * f * f * (f * (f * 6 - 15) + 10); return (hash(i) * (1 - u) + hash(i + 1) * u) * 2 - 1; };
const flicker = (t) => 11 * noise(t * 0.7) + 8 * noise(t * 2.3 + 40) + 5 * noise(t * 6.1 + 90) + 2.5 * noise(t * 13 + 7) - 26 * Math.max(0, noise(t * 0.31 + 200) - 0.72);

export async function createLantern(THREE, { base = './assets/lantern/', detail = 'high' } = {}) {
  const url = (n) => base + n, bin = async (n) => { const r = await fetch(url(n)); if (!r.ok) throw new Error('lantern asset missing: ' + n); return new Uint8Array(await r.arrayBuffer()); };
  const tex = (n, wrap, aniso) => new THREE.TextureLoader().loadAsync(url(n)).then((t) => { t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = wrap; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = aniso; return t; });
  const [grain, scratch, thumb] = await Promise.all([tex('grain.png', THREE.RepeatWrapping, 4), tex('scratch.png', THREE.RepeatWrapping, 8), tex('thumb.png', THREE.ClampToEdgeWrapping, 1)]);

  const irrRT = new THREE.WebGLRenderTarget(64, 32, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping });
  const blackRT = new THREE.WebGLCubeRenderTarget(1, { type: THREE.HalfFloatType }), black = blackRT.texture, U = {
    tEnv: { value: black }, tIrr: { value: irrRT.texture }, tGrain: { value: grain }, tScratch: { value: scratch }, tThumb: { value: thumb }, uToWorld: { value: new THREE.Matrix3() }, uCam: { value: new THREE.Vector3() },
    uFil: { value: 0 }, uFilCol: { value: new THREE.Vector3() }, uMax: { value: 4000 }, uTrue: { value: 0 }, uSpill: { value: 1 }, uTemp: { value: FILAMENT_K }, uTime: { value: 0 }, uPix: { value: 0.001 }, uLen: { value: 1 }, uBB: { value: Array.from({ length: 17 }, (_, i) => new THREE.Vector3(...bbN(800 + 100 * i))) }, uIrrSize: { value: new THREE.Vector2(64, 32) },
  };
  const raw = (vertexShader, fragmentShader, o = {}) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader, fragmentShader, uniforms: U, toneMapped: false, ...o });
  const over = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
  const under = { ...over, blendSrc: THREE.OneMinusDstAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneMinusDstAlphaFactor, blendDstAlpha: THREE.OneFactor };
  const mats = {
    brass: raw(opaqueVert, opaqueFrag, { side: THREE.FrontSide, defines: { TAPS_A: 4, TAPS_B: 8 } }), fil: raw(filVert, filFrag),
    bulbB: raw(glassVert, bulbFrag, { ...over, side: THREE.BackSide }), bulbF: raw(glassVert, bulbFrag, { ...over, side: THREE.FrontSide }),
    far: raw(glassVert, glassFrag, { ...over, side: THREE.BackSide, defines: { PASS: 0 } }), sky: raw(glassVert, glassFrag, { ...under, side: THREE.FrontSide, defines: { PASS: 1 } }), near: raw(glassVert, glassFrag, { ...over, side: THREE.FrontSide, defines: { PASS: 2 } }),
  };

  const s16 = (a) => { const o = new Int16Array(a.length / 3 * 4); for (let i = 0, j = 0; i < a.length; i += 3, j += 4) for (let k = 0; k < 3; k++) o[j + k] = Math.round(Math.max(-1, Math.min(1, a[i + k])) * 32767); return new THREE.BufferAttribute(o, 4, true); };
  const geometry = (parts, vis) => {
    const g = new THREE.BufferGeometry(), n = parts.reduce((s, b) => s + b.n, 0), cat = (k) => parts.length === 1 ? parts[0][k] : parts.flatMap((b) => b[k]); let off = 0; const I = new Uint32Array(parts.reduce((s, b) => s + b.I.length, 0)); let w = 0; for (const b of parts) { for (const i of b.I) I[w++] = i + off; off += b.n; }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(cat('P')), 3)); g.setAttribute('normal', s16(cat('N'))); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(cat('U')), 2));
    if (vis) { g.setAttribute('tangent', s16(cat('T'))); g.setAttribute('aMat', new THREE.BufferAttribute(new Uint8Array(cat('M')), 4)); const NN = cat('N'), A = new Uint8Array(n * 4).fill(255), C = new Uint8Array(n * 4); const m = vis.length / 8; for (let i = 0; i < n; i++) { if (i < m) { A.set(vis.subarray(8 * i, 8 * i + 4), 4 * i); C.set(vis.subarray(8 * i + 4, 8 * i + 8), 4 * i); } else { for (let k = 0; k < 3; k++) A[4 * i + 1 + k] = Math.round(NN[3 * i + k] * 127.5 + 127.5); C[4 * i + 2] = 255; } } g.setAttribute('aVis', new THREE.BufferAttribute(A, 4, true)); g.setAttribute('aCav', new THREE.BufferAttribute(C, 4, true)); }
    g.setIndex(new THREE.BufferAttribute(I, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.04, 0), 0.2); return g;
  };
  const cache = {}, load = async (d) => {
    if (cache[d]) return cache[d]; const [v, tin] = await Promise.all([bin(`vis-${d}.bin`), bin(`solder-${d}.bin`)]), b = buildBrass(d, readTin(tin.buffer)), f = buildFilament(d); let vis = v;
    if (vis.length !== b.n * 8) { console.warn(`lantern: visibility bake does not match the ${d} mesh; rerun tools/lantern/bake-vis.mjs`); vis = new Uint8Array(0); }
    let len = 0; for (const u of f.U) len = Math.max(len, u); // uv.x runs along the thread
    return (cache[d] = { brass: geometry([b, buildLeads(d)], vis), fil: geometry([f]), bulb: geometry([buildBulb(d)]), globe: geometry([buildGlobe(d)]), len, triangles: 0 });
  };

  const group = new THREE.Group(); group.name = 'lantern-8'; const mesh = (n, m, order) => { const o = new THREE.Mesh(new THREE.BufferGeometry(), mats[m]); o.name = 'lantern8-' + n; o.userData.geo = n; o.renderOrder = order; group.add(o); return o; };
  const meshes = [mesh('brass', 'brass', 0), mesh('fil', 'fil', 1), mesh('globe', 'far', 10), mesh('bulb', 'bulbB', 11), mesh('bulb', 'bulbF', 12), mesh('globe', 'sky', 13), mesh('globe', 'near', 14)];

  // Irradiance pass: run from the first mesh drawn after each update(), or earlier by calling prepare(renderer).
  const quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), raw('in vec3 position;void main(){gl_Position=vec4(position.xy,0.,1.);}', irrFrag, { depthTest: false, depthWrite: false })); quad.frustumCulled = false; const qScene = new THREE.Scene(); qScene.add(quad); const qCam = new THREE.Camera();
  quad.material.uniforms = { ...U, tIrr: { value: null } };
  let dirty = true; const prepare = (renderer) => { if (!dirty) return; dirty = false; const t = renderer.getRenderTarget(), f = renderer.getActiveCubeFace(), m = renderer.getActiveMipmapLevel(), ac = renderer.autoClear; renderer.autoClear = false; renderer.setRenderTarget(irrRT); renderer.render(qScene, qCam); renderer.setRenderTarget(t, f, m); renderer.autoClear = ac; };
  const inv = new THREE.Matrix4(), size = new THREE.Vector2(); let resY = 0;
  const before = function (renderer, scene, camera) { prepare(renderer); inv.copy(this.matrixWorld).invert(); U.uCam.value.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(inv); U.uToWorld.value.setFromMatrix4(this.matrixWorld); const t = renderer.getRenderTarget(), h = resY || (t ? t.height : renderer.getDrawingBufferSize(size).y); U.uPix.value = 2 / (camera.projectionMatrix.elements[5] * h); };
  for (const m of meshes) m.onBeforeRender = before;

  let want = 0; const api = {
    group, prepare, dimensions: DIM, level: detail, triangles: 0, uniforms: U, filamentRadiance: 300, filamentSpill: 3,
    // env: cube texture; envMips: number of mip levels; time: seconds (any value, repeatable); resolution: [w, h] or Vector2 of the target
    update({ env, exposureHint = 1, time = 0, trueLight = false, resolution } = {}) {
      if (env) U.tEnv.value = env; // size and mip count are read from the texture in the shader; envMips is accepted for the caller's convenience
      const T = FILAMENT_K + (trueLight ? 0 : flicker(time)), c = bbN(T); U.uTemp.value = T; U.uTime.value = trueLight ? 0 : time; U.uFilCol.value.set(...c); U.uFil.value = api.filamentRadiance; U.uTrue.value = trueLight ? 1 : 0; U.uSpill.value = trueLight ? 1 : api.filamentSpill; // colour already carries the brightness change
      U.uMax.value = Math.min(Math.max(4000 / Math.max(exposureHint, 1e-6), 2000), 30000); // half-float safety only; 1e3 sky never reaches it
      resY = resolution ? (resolution.y ?? resolution[1] ?? 0) : 0; dirty = true;
    },
    async setDetail(level) { const d = level === 'low' ? 'low' : 'high', k = ++want, g = await load(d); if (k !== want) return; for (const m of meshes) m.geometry = g[m.userData.geo]; U.uLen.value = g.len; const df = mats.brass.defines, a = d === 'high' ? 4 : 2, b = d === 'high' ? 8 : 4; if (df.TAPS_A !== a) { df.TAPS_A = a; df.TAPS_B = b; mats.brass.needsUpdate = true; } api.level = d; api.triangles = [...new Set(meshes.map((m) => m.geometry))].reduce((s, q) => s + q.index.count / 3, 0); },
    dispose() { for (const g of Object.values(cache)) for (const q of Object.values(g)) q.dispose?.(); for (const m of Object.values(mats)) m.dispose(); quad.geometry.dispose(); quad.material.dispose(); irrRT.dispose(); blackRT.dispose(); for (const t of [grain, scratch, thumb]) t.dispose(); group.removeFromParent(); },
  };
  await api.setDetail(detail); return api;
}
