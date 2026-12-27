// The sky: marbled ink and gold leaf, baked per system into a cube (one face per frame, so never a hitch), with
// live engraving on top: contour hatching, stars, constellation figures and a great slow astrolabe under the arena.
import * as THREE from '../vendor/three-bellwether.min.js';
import { noise4, fbm, ridged, gridLine, seeded } from './noise.js';
const { TSL } = THREE;
const { Fn, vec2, vec3, vec4, float, uniform, cubeTexture, texture, attribute, uv, mix, smoothstep, clamp, max, min, pow, dot, length, normalize, sin, cos, atan, abs,
  positionLocal, positionWorld, positionGeometry, cameraPosition, cameraProjectionMatrix, cameraViewMatrix, modelWorldMatrix, color, varying, fract } = TSL;

export const SKY_QUALITY = { ultra: { face: 2048, stars: 9000, atlas: 1024 }, high: { face: 1024, stars: 6000, atlas: 768 }, medium: { face: 768, stars: 3500, atlas: 512 }, low: { face: 512, stars: 1800, atlas: 384 } };

// deep, mid, wash (a coloured stain), leaf (the veins)
export const PALETTES = {
  indigo: ['#070b1d', '#14224d', '#243a78', '#d9a441'],
  prussian: ['#060d1c', '#123050', '#1f5a6e', '#e2b45c'],
  verdigris: ['#06121a', '#11303f', '#3b7a6c', '#d9b25a'],
  ember: ['#0b0a16', '#1d1a38', '#54230a', '#e89a3c'],
  bone: ['#0a0d1c', '#25304f', '#6e6f7c', '#f1ddb0'],
};
/** How the dust at rest looks under each sky: [dark grain, bright grain]. */
export const DUST = { indigo: ['#1b3376', '#6f8fd6'], prussian: ['#143f6e', '#6fa6cc'], verdigris: ['#17484f', '#74b3a4'], ember: ['#34306e', '#a08bc4'], bone: ['#37405f', '#c3c2c8'] };
export const PALETTE_NAMES = Object.keys(PALETTES);

export function createSky(renderer, shared, stageCamera) {
  const group = new THREE.Group(); group.name = 'sky';
  const { time } = shared;
  let Q = SKY_QUALITY.high;

  // ---- bake -------------------------------------------------------------------------------------------------------
  const B = { seed: uniform(new THREE.Vector3()), deep: uniform(new THREE.Color()), mid: uniform(new THREE.Color()), wash: uniform(new THREE.Color()), leaf: uniform(new THREE.Color()), veins: uniform(1), flow: uniform(new THREE.Vector3(0, 1, 0)) };
  const bakeMaterial = new THREE.NodeMaterial(); bakeMaterial.name = 'sky bake'; bakeMaterial.side = THREE.BackSide; bakeMaterial.depthWrite = false; bakeMaterial.depthTest = false;
  bakeMaterial.fragmentNode = Fn(() => {
    const d = normalize(positionLocal).toVar();
    const p = d.mul(1.35).add(B.seed).toVar();
    // Ink poured in water: noise bent by noise, twice.
    const w1 = vec3(fbm(p, 4), fbm(p.add(3.1), 4), fbm(p.add(6.3), 4)).toVar();
    const q = p.add(w1.mul(.85)).toVar();
    const w2 = vec3(fbm(q.mul(1.6).add(1.7), 5), fbm(q.mul(1.6).add(4.9), 5), fbm(q.mul(1.6).add(7.7), 5)).toVar();
    const s = q.add(w2.mul(.55)).toVar();
    const body = fbm(s.mul(1.15), 7, .52).toVar(), fine = fbm(s.mul(5).add(2), 5, .6).toVar();
    // A river of light across the sky, so each view has a direction.
    const band = dot(d, normalize(B.flow)).add(w1.x.mul(.32)).toVar(), river = smoothstep(.62, 0, band.abs()).toVar();
    const dens = smoothstep(-.42, .62, body.add(river.mul(.34)).sub(.14)).toVar();
    const col = mix(B.deep, B.mid, dens.pow(1.4)).toVar();
    const stain = smoothstep(.02, .6, w2.y.add(w1.z.mul(.7))).mul(dens).toVar();
    col.assign(mix(col, B.wash, stain.mul(.72)));
    col.mulAssign(fine.mul(.55).add(1).mul(float(.55).add(dens.mul(.95))));
    // Dark rifts where the ink pooled.
    const rift = ridged(q.mul(1.25).add(8), 5).toVar(); col.mulAssign(smoothstep(.78, .42, rift).mul(.8).add(.2));
    // Veins of leaf along the folds, broken and uneven like a real gilding.
    const fold = body.sub(.12).abs(), fold2 = w2.x.sub(w2.z).abs();
    const broken = smoothstep(-.12, .5, fine.add(river.mul(.45)));
    const vein = pow(smoothstep(.06, 0, fold), 2.2).mul(.95).add(pow(smoothstep(.045, 0, fold2), 2).mul(.55)).mul(broken).mul(river.mul(.9).add(.18)).mul(B.veins).toVar();
    const glowv = smoothstep(.34, 0, fold).pow(2).mul(river).mul(.1).mul(B.veins);
    const flake = smoothstep(.55, .95, noise4(d.mul(95)).r.add(fine.mul(.5))).mul(river).mul(smoothstep(.2, 0, fold)).mul(.8).mul(B.veins);
    col.addAssign(B.leaf.mul(vein.mul(.34).add(glowv.mul(.6)).add(flake.mul(.6)))); col.mulAssign(.8);
    // a: the smooth field that the live engraving follows.
    return vec4(max(col, 0), body.mul(.6).add(w1.y.mul(.55)).add(river.mul(.25)));
  })();
  const bakeScene = new THREE.Scene(); bakeScene.add(new THREE.Mesh(new THREE.SphereGeometry(5, 48, 24), bakeMaterial));
  let cubes = [], cams = [], front = 0, queue = null;
  function makeCubes() {
    cubes.forEach(c => c.dispose());
    cubes = [0, 1].map(() => { const c = new THREE.CubeRenderTarget(Q.face, { type: THREE.HalfFloatType, generateMipmaps: false, depthBuffer: false }); c.texture.minFilter = c.texture.magFilter = THREE.LinearFilter; return c; });
    cams = cubes.map(c => { const cc = new THREE.CubeCamera(.1, 20, c); cc.coordinateSystem = renderer.coordinateSystem; cc.updateCoordinateSystem(); cc.updateMatrixWorld(true); return cc; });
    texA.value = cubes[0].texture; texB.value = cubes[1].texture;
  }
  const blank = new THREE.CubeRenderTarget(4, { type: THREE.HalfFloatType });
  const texA = cubeTexture(blank.texture), texB = cubeTexture(new THREE.CubeRenderTarget(4, { type: THREE.HalfFloatType }).texture);
  texA.mergeable = false; texB.mergeable = false;
  const blend = uniform(0), dim = uniform(1), hatch = uniform(1), gloom = uniform(0);
  const sampleRaw = dir => mix(texA.sample(dir), texB.sample(dir), blend);
  /** Linear sky colour in a direction: for reflections. */
  const skySample = dir => sampleRaw(dir).rgb.mul(dim);
  function bakeFace(i, f) {
    const prev = renderer.getRenderTarget(), pf = renderer.getActiveCubeFace?.() ?? 0;
    renderer.setRenderTarget(cubes[i], f); renderer.render(bakeScene, cams[i].children[f]); renderer.setRenderTarget(prev, pf);
  }

  // ---- dome -------------------------------------------------------------------------------------------------------
  const dome = new THREE.Mesh(new THREE.SphereGeometry(4000, 64, 32), new THREE.NodeMaterial());
  dome.name = 'sky dome'; dome.renderOrder = -100; dome.frustumCulled = false;
  dome.material.name = 'sky'; dome.material.side = THREE.BackSide; dome.material.depthWrite = false; dome.material.depthTest = false;
  dome.material.fragmentNode = Fn(() => {
    const d = normalize(positionLocal).toVar(), s = sampleRaw(d).toVar(), c = s.rgb.toVar();
    const lum = dot(c, vec3(.3, .55, .15)).toVar();
    // Copperplate hatching: lines follow the folds of the ink and thicken with the light.
    const wob = noise4(d.mul(22)).r.mul(.004);
    const l1 = gridLine(s.a.add(wob).mul(34), 1.05).mul(smoothstep(.006, .05, lum));
    const l2 = gridLine(s.a.add(wob).mul(34).add(.5), 1.05).mul(smoothstep(.05, .14, lum));
    c.addAssign(c.mul(1.5).add(vec3(.012, .013, .016)).mul(l1.add(l2.mul(.7))).mul(hatch));
    const leafy = smoothstep(.02, .3, c.r.sub(c.b)); c.mulAssign(float(1).add(noise4(d.mul(210)).r.mul(.9).mul(leafy)));      // beaten, broken leaf
    const grey = vec3(dot(c, vec3(.3, .5, .2))).mul(vec3(1.0, .97, .9));
    return vec4(mix(c, grey.mul(.55), gloom).mul(dim), 1);
  })();
  group.add(dome);

  // ---- stars ------------------------------------------------------------------------------------------------------
  const starMat = new THREE.NodeMaterial(); starMat.name = 'stars'; starMat.transparent = true; starMat.depthWrite = false; starMat.blending = THREE.AdditiveBlending;
  const starPx = uniform(1), view = uniform(new THREE.Vector2(1600, 900));
  const vS = varying(vec3(0), 'vStarC'), vSQ = varying(vec3(0), 'vStarQ');
  starMat.vertexNode = Fn(() => {
    const a = attribute('star', 'vec4'), t = attribute('tint', 'vec4');
    const wp = modelWorldMatrix.mul(vec4(a.xyz.mul(3600), 0)).xyz.add(cameraPosition);
    const clip = cameraProjectionMatrix.mul(cameraViewMatrix.mul(vec4(wp, 1))).toVar();
    const big = smoothstep(.75, 1, a.w), px = a.w.mul(a.w).mul(1.5).add(.8).add(big.mul(8.5)).mul(starPx);
    const tw = sin(time.mul(t.w.mul(2.2).add(.6)).add(t.w.mul(91))).mul(.22).add(.86);
    vS.assign(t.rgb.mul(tw).mul(a.w.mul(a.w).mul(1.25).add(.16)).mul(dim).mul(gloom.mul(.8).oneMinus())); vSQ.assign(vec3(positionGeometry.xy, big));
    clip.xy.addAssign(positionGeometry.xy.mul(px).mul(2).div(view).mul(clip.w));
    return clip;
  })();
  starMat.fragmentNode = Fn(() => {
    // Small stars are points; the great ones are the pricked eight-ray stars of an engraved chart.
    const q = vSQ.xy, d = length(q), dot0 = smoothstep(1, 0, d).pow(1.6);
    const ray = (x, y) => smoothstep(.09, 0, abs(x).mul(abs(y).mul(1.4).add(.42))).mul(smoothstep(1, .1, abs(y)));
    const r2 = vec2(q.x.add(q.y), q.x.sub(q.y)).mul(1.15);
    const cross = ray(q.x, q.y).add(ray(q.y, q.x)).add(ray(r2.x, r2.y).add(ray(r2.y, r2.x)).mul(.45)).mul(.75).add(smoothstep(.2, .05, d).mul(2));
    return vec4(vS.mul(mix(dot0, cross, vSQ.z)), 1);
  })();
  let stars = null;
  function buildStars(seed, flow) {
    const rnd = seeded(seed + 101);
    const n = Q.stars, a = new Float32Array(n * 4), t = new Float32Array(n * 4), c = new THREE.Color();
    const f = new THREE.Vector3(flow.x, flow.y, flow.z).normalize(), v = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 8; k++) {
        const z = rnd() * 2 - 1, p = rnd() * 6.283185, s = Math.sqrt(1 - z * z); v.set(Math.cos(p) * s, z, Math.sin(p) * s);
        if (rnd() < .22 + Math.exp(-((v.dot(f)) ** 2) * 14)) break;                     // stars crowd the river
      }
      const m = i < 90 ? .8 + rnd() * .2 : Math.pow(rnd(), 2.4) * .74;
      a.set([v.x, v.y, v.z, m], i * 4);
      const h = rnd(); c.set(h < .5 ? '#f1e7d0' : h < .74 ? '#ffd98a' : h < .93 ? '#b9c8ee' : '#e88a5c'); t.set([c.r, c.g, c.b, rnd()], i * 4);
    }
    if (!stars) {
      const g = new THREE.InstancedBufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
      stars = new THREE.Mesh(g, starMat); stars.name = 'stars'; stars.frustumCulled = false; stars.renderOrder = -90; group.add(stars);
    }
    const g = stars.geometry, old = g.getAttribute('star');
    if (old && old.array.length === a.length) { old.array.set(a); old.needsUpdate = true; const o = g.getAttribute('tint'); o.array.set(t); o.needsUpdate = true; }
    else { g.setAttribute('star', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('tint', new THREE.InstancedBufferAttribute(t, 4)); }
    g.instanceCount = n;
  }

  // ---- constellations ---------------------------------------------------------------------------------------------
  const FIG = 12;
  const atlasCanvas = document.createElement('canvas');
  const atlasTex = new THREE.CanvasTexture(atlasCanvas); atlasTex.colorSpace = THREE.NoColorSpace; atlasTex.anisotropy = 8; atlasTex.generateMipmaps = true; atlasTex.minFilter = THREE.LinearMipmapLinearFilter;
  function drawAtlas() {
    const s = Q.atlas; atlasCanvas.width = s * 4; atlasCanvas.height = s * 3;
    const x = atlasCanvas.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, s * 4, s * 3);
    FIGURES.forEach((fig, i) => { x.save(); x.beginPath(); x.rect((i % 4) * s, Math.floor(i / 4) * s, s, s); x.clip(); x.translate((i % 4 + .5) * s, (Math.floor(i / 4) + .5) * s); x.scale(s / 220, s / 220); engrave(x, fig, seeded(i * 77 + 5)); x.restore(); });
    atlasTex.dispose(); atlasTex.needsUpdate = true;
  }
  const figMat = new THREE.NodeMaterial(); figMat.name = 'constellations'; figMat.transparent = true; figMat.depthWrite = false; figMat.blending = THREE.AdditiveBlending; figMat.side = THREE.DoubleSide;
  const figGain = uniform(1), wake = uniform(0), vFig = varying(vec3(0), 'vFig'), vFigAt = varying(vec2(0), 'vFigAt');
  figMat.vertexNode = Fn(() => {
    const cell = attribute('cell', 'vec3'); vFig.assign(vec3(uv().x.add(cell.x).div(4), uv().y.sub(cell.y).add(2).div(3), cell.z)); vFigAt.assign(uv());
    return cameraProjectionMatrix.mul(cameraViewMatrix.mul(vec4(modelWorldMatrix.mul(vec4(positionGeometry, 0)).xyz.add(cameraPosition), 1)));
  })();
  figMat.fragmentNode = Fn(() => {
    const t = texture(atlasTex, vFig.xy), shimmer = sin(time.mul(.3).add(vFig.z.mul(9))).mul(.15).add(.85);
    // As the star of this place is rung awake the joins of each figure take fire one after another, and its stars with them.
    const at = vFigAt.x.mul(.55).add(vFigAt.y.mul(.25)).add(vFig.z.mul(.2)), lit = smoothstep(at, at.add(.12), wake.mul(1.15)).toVar(), front = lit.mul(lit.oneMinus()).mul(4);
    const drawn = color('#e8c27a').mul(t.r).mul(lit.mul(.55).add(1)).add(mix(color('#9fb2e0').mul(.8), color('#ffd98a').mul(front.mul(2.5).add(2.3)), lit).mul(t.b));
    return vec4(drawn.mul(.34).mul(figGain).mul(shimmer).mul(dim).mul(gloom.oneMinus()), 1);
  })();
  let figures = null;
  function buildFigures(seed) {
    const rnd = seeded(seed + 202);
    const pos = [], uvs = [], cell = [], index = [], v = new THREE.Vector3(), r = new THREE.Vector3(), u = new THREE.Vector3();
    const order = [...Array(FIG).keys()].sort(() => rnd() - .5), spin = rnd() * 6.28;
    // Two belts below the horizon (what the battle camera looks at) and one above it (title, chart, cinema).
    // The first four sit in the corners of the default view, clear of the arena.
    const spots = [[-.52, -.575], [.52, -.575], [-.8, -.95], [.8, -.95]].map(([a, e]) => [a - Math.PI / 2 + (rnd() - .5) * .06, e + (rnd() - .5) * .05]);
    for (let i = 0; i < 4; i++) spots.push([.5 + i * .72 + rnd() * .2, -.45 - rnd() * .5]); for (let i = 0; i < 4; i++) spots.push([spin + .3 + i / 4 * 6.283, .28 + rnd() * .3]);
    spots.forEach(([a, e], i) => {
      const D = 3300, half = D * (i < 4 ? .125 : .18 + rnd() * .05), roll = (rnd() - .5) * .5;
      v.set(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)); r.set(-Math.sin(a), 0, Math.cos(a)); u.crossVectors(r, v).normalize();
      const f = order[i % FIG], c = Math.cos(roll), s = Math.sin(roll);
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, y]) => { const X = (x * c - y * s) * half, Y = (x * s + y * c) * half; pos.push(v.x * D + r.x * X + u.x * Y, v.y * D + r.y * X + u.y * Y, v.z * D + r.z * X + u.z * Y); uvs.push((x + 1) / 2, (y + 1) / 2); cell.push(f % 4, Math.floor(f / 4), rnd()); });
      index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setAttribute('cell', new THREE.Float32BufferAttribute(cell, 3)); g.setIndex(index);
    if (!figures) { figures = new THREE.Mesh(g, figMat); figures.name = 'constellations'; figures.frustumCulled = false; figures.renderOrder = -80; group.add(figures); }
    else { figures.geometry.dispose(); figures.geometry = g; }
  }

  // ---- astrolabe --------------------------------------------------------------------------------------------------
  const rings = new THREE.Group(); rings.name = 'astrolabe'; group.add(rings);
  const ringGain = uniform(1);
  const ringMat = kind => {
    const m = new THREE.NodeMaterial(); m.name = 'astrolabe ' + kind; m.transparent = true; m.depthWrite = false; m.blending = THREE.AdditiveBlending; m.side = THREE.DoubleSide;
    m.fragmentNode = Fn(() => {
      const t = uv().y, a = uv().x, w = t.fwidth().max(1e-5), line = (at, k) => smoothstep(w.mul(1.1).add(k), float(k), t.sub(at).abs());
      const ticks = (n, lo, hi, k) => { const x = a.mul(n), f = fract(x.sub(.5)).sub(.5).abs(), fw = x.fwidth().max(1e-5); return smoothstep(fw.mul(1.1).add(k), float(k), f).mul(smoothstep(.55, .25, fw)).mul(smoothstep(lo - .004, lo, t)).mul(smoothstep(hi + .004, hi, t)); };
      const g = float(0).toVar();
      g.addAssign(line(.02, .006)); g.addAssign(line(.98, .006)); g.addAssign(line(.3, .002).mul(.7)); g.addAssign(line(.7, .002).mul(.7));
      if (kind === 'scale') { g.addAssign(ticks(360, .7, .86, .06).mul(.7)); g.addAssign(ticks(72, .7, .98, .02)); g.addAssign(ticks(24, .02, .3, .006)); g.addAssign(line(sin(a.mul(6.283185 * 24)).mul(.13).add(.5), .012).mul(.9)); }
      if (kind === 'petal') { const s = abs(sin(a.mul(6.283185 * 18))); g.addAssign(line(s.mul(.36).add(.32), .008)); g.addAssign(line(s.mul(-.36).add(.68), .008)); g.addAssign(ticks(180, .02, .3, .05).mul(.6)); g.addAssign(ticks(36, .7, .98, .015)); }
      if (kind === 'zodiac') { g.addAssign(ticks(12, .02, .98, .003)); g.addAssign(ticks(120, .3, .42, .02).mul(.8)); g.addAssign(ticks(120, .58, .7, .02).mul(.8)); const x = fract(a.mul(12)).sub(.5).mul(3.4), y = t.sub(.5).mul(2.2); g.addAssign(smoothstep(w.mul(2.6).add(.02), .02, abs(length(vec2(x, y)).sub(.24)))); g.addAssign(smoothstep(w.mul(2.6).add(.02), .02, abs(length(vec2(x.sub(.12), y)).sub(.17))).mul(.7)); }
      const wear = noise4(positionLocal.mul(.02)).r.mul(.3).add(.8);
      const fill = smoothstep(0, .02, t).mul(smoothstep(1, .98, t)).mul(.035);
      return vec4(color('#d9a441').mul(g.min(1.2).mul(.34).add(fill)).mul(wear).mul(ringGain).mul(dim).mul(gloom.mul(.7).oneMinus()), 1);
    })();
    return m;
  };
  const annulus = (r0, r1, n = 256) => {
    const p = [], u = [], ix = [];
    for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); p.push(c * r0, 0, s * r0, c * r1, 0, s * r1); u.push(i / n, 0, i / n, 1); if (i < n) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); return g;
  };
  const ringSpecs = [
    { r: [172, 196], y: -95, tilt: [.05, 0], kind: 'scale', spin: .006, off: [0, 0] },
    { r: [236, 262], y: -190, tilt: [-.1, .07], kind: 'petal', spin: -.0045, off: [36, -22] },
    { r: [350, 402], y: -330, tilt: [.16, -.1], kind: 'zodiac', spin: .003, off: [-60, 40] },
    { r: [560, 600], y: -520, tilt: [-.3, .2], kind: 'scale', spin: -.002, off: [80, 60] },
  ];
  for (const s of ringSpecs) {
    const m = new THREE.Mesh(annulus(...s.r), ringMat(s.kind)); m.renderOrder = -70; m.frustumCulled = false;
    const holder = new THREE.Group(); holder.position.set(s.off[0], s.y, s.off[1]); holder.rotation.set(s.tilt[0], 0, s.tilt[1]); holder.add(m); rings.add(holder); m.userData.spin = s.spin;
  }

  // ---- light for bronze and paper ---------------------------------------------------------------------------------
  function environment() {
    const s = new THREE.Scene(), box = (c, i, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    s.background = new THREE.Color('#0d1533').multiplyScalar(.8);
    box('#ffdca0', 9, -7, 8, 5, 7, 4); box('#ffc56e', 5, 8, 3, 6, 2, 8); box('#5f7fd0', 2.6, 6, 5, -9, 12, 5); box('#4f9c8a', 2, -9, -2, -5, 4, 6); box('#fff1d4', 14, 0, 11, 0, 2.2, 2.2); box('#d6652b', 1.8, 0, -9, 4, 12, 6);
    for (let i = 0; i < 9; i++) box('#ffe2ad', 6, Math.cos(i * .7) * 10, 1.5 + (i % 3), Math.sin(i * .7) * 10, .35, 3);
    const gen = new THREE.PMREMGenerator(renderer), rt = gen.fromScene(s, .02, .1, 40); s.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
    return rt.texture;
  }

  let ready = Promise.resolve(), fading = 0, first = true;
  return {
    group, skySample, dome, rings, uniforms: { dim, hatch, gloom, figGain, ringGain, starPx, wake }, environment,
    setQuality(name) { Q = SKY_QUALITY[name]; makeCubes(); drawAtlas(); },
    /** spec: {seed, palette?}. Resolves when the new sky is fully baked; the old one shows until then. */
    set(spec, instant = false) {
      const rnd = seeded(spec.seed ?? 1), name = PALETTES[spec.palette] ? spec.palette : PALETTE_NAMES[Math.floor(rnd() * PALETTE_NAMES.length)], P = PALETTES[name];
      B.seed.value.set(rnd() * 8, rnd() * 8, rnd() * 8); [B.deep, B.mid, B.wash, B.leaf].forEach((u, i) => u.value.set(P[i]));
      const a = rnd() * 6.28; B.flow.value.set(Math.cos(a) * .75, .45 + rnd() * .5, Math.sin(a) * .75); B.veins.value = .8 + rnd() * .5;
      const sd = Math.floor(rnd() * 1e9); buildStars(sd, B.flow.value); buildFigures(sd);
      const back = first ? front : 1 - front;
      if (queue) queue.done();
      ready = new Promise(done => { queue = { i: back, f: 0, done }; });
      if (instant) { for (let f = 0; f < 6; f++) bakeFace(back, f); blend.value = back; front = back; queue.done(); queue = null; fading = 0; }
      first = false; ready.palette = name; return ready;
    },
    update(dt, w, h, dpr) {
      view.value.set(w, h); starPx.value = Math.max(1, h / 1000);
      if (queue) { bakeFace(queue.i, queue.f++); if (queue.f === 6) { front = queue.i; fading = 1; queue.done(); queue = null; } }
      if (fading) { const go = front - blend.value, st = Math.sign(go) * dt / .7; if (Math.abs(go) <= Math.abs(st) || go === 0) { blend.value = front; fading = 0; } else blend.value += st; }
      for (const g of rings.children) { const m = g.children[0]; m.rotation.y += m.userData.spin * dt; }
      dome.position.copy(stageCamera.position);
    },
    dispose() { cubes.forEach(c => c.dispose()); atlasTex.dispose(); group.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); },
  };
}

// ---- figures ------------------------------------------------------------------------------------------------------
// Invented constellations, drawn as engravers did: a contour, hatching on the shaded side, and pricked stars.
// Units: -100..100, y down. p = strokes (cubic through points), s = stars [x,y,magnitude], l = star joins, h = hatch zones.
const FIGURES = [
  { // the Bell
    p: [[[-8, -62], [-10, -72], [0, -80], [10, -72], [8, -62]], [[-10, -62], [-26, -54], [-34, -20], [-40, 14], [-62, 40]], [[10, -62], [26, -54], [34, -20], [40, 14], [62, 40]], [[-62, 40], [-30, 50], [0, 53], [30, 50], [62, 40]], [[-62, 40], [-30, 32], [0, 30], [30, 32], [62, 40]], [[-37, -8], [0, 0], [37, -8]], [[-39, 0], [0, 8], [39, 0]], [[0, 34], [3, 50], [0, 62]], [[-6, 66], [0, 60], [6, 66], [0, 73], [-6, 66]]],
    h: [[14, -50, 34, 34, 60, 14]], s: [[0, -80, 1], [-26, -52, .6], [26, -52, .7], [-62, 40, .9], [62, 40, .8], [0, 70, 1]], l: [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 5]] },
  { // the Heron
    p: [[[-70, -58], [-44, -62], [-28, -66], [-18, -58], [-24, -44], [-34, -24], [-22, -6], [-6, -8]], [[-44, -58], [-30, -56], [-32, -42], [-44, -22], [-34, 6], [-10, 22], [16, 20], [40, 12], [72, 26]], [[-6, -8], [20, -14], [46, -2], [72, 26]], [[-8, 0], [18, 2], [44, 14]], [[-4, 22], [-8, 46], [-4, 76], [-18, 80]], [[-4, 76], [10, 80]], [[10, 21], [22, 40], [6, 56], [22, 60]], [[-26, -64], [-8, -70], [10, -64]]],
    h: [[-20, 2, 40, 14, 62, 16]], s: [[-70, -58, .8], [-24, -60, 1], [-34, -20, .5], [-6, -6, .7], [72, 26, .9], [-6, 40, .5], [-4, 78, .8]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [5, 6]] },
  { // the Lantern
    p: [[[0, -84], [-12, -78], [-10, -64], [0, -60], [10, -64], [12, -78], [0, -84]], [[-26, -50], [0, -62], [26, -50]], [[-34, -48], [0, -44], [34, -48]], [[-30, -46], [-42, -6], [-30, 36]], [[30, -46], [42, -6], [30, 36]], [[-34, 38], [0, 46], [34, 38]], [[-26, 44], [-20, 60], [0, 64], [20, 60], [26, 44]], [[0, 22], [-15, 6], [-6, -10], [2, -28], [10, -10], [14, 6], [0, 22]], [[-14, -46], [-18, -6], [-14, 40]], [[14, -46], [18, -6], [14, 40]]],
    h: [[20, -40, 36, 32, 58, 10]], s: [[0, -84, 1], [-34, -48, .7], [34, -48, .7], [0, 0, 1], [-34, 38, .8], [34, 38, .6], [0, 64, .8]], l: [[0, 1], [0, 2], [1, 4], [2, 5], [4, 6], [5, 6], [1, 3], [3, 5]] },
  { // the Moth
    p: [[[0, -30], [-6, -6], [-5, 24], [0, 42], [5, 24], [6, -6], [0, -30]], [[-4, -22], [-34, -56], [-78, -58], [-74, -20], [-46, 2], [-6, 0]], [[4, -22], [34, -56], [78, -58], [74, -20], [46, 2], [6, 0]], [[-6, 4], [-40, 8], [-58, 34], [-34, 54], [-12, 38], [-4, 20]], [[6, 4], [40, 8], [58, 34], [34, 54], [12, 38], [4, 20]], [[-3, -32], [-12, -52], [-26, -66]], [[3, -32], [12, -52], [26, -66]], [[-50, -40], [-40, -44], [-36, -34], [-46, -28], [-50, -40]], [[50, -40], [40, -44], [36, -34], [46, -28], [50, -40]]],
    h: [[12, -40, 66, -14, 62, 9], [-66, -40, -14, -14, 62, 9]], s: [[-78, -58, .9], [78, -58, .9], [0, -30, 1], [-58, 34, .7], [58, 34, .7], [0, 42, .8], [-43, -36, .5], [43, -36, .5]], l: [[0, 6], [6, 2], [2, 7], [7, 1], [2, 5], [3, 5], [5, 4]] },
  { // the Hare
    p: [[[-60, -20], [-52, -38], [-36, -42], [-24, -30], [-26, -14], [-44, -8], [-60, -20]], [[-34, -42], [-30, -72], [-14, -88], [-18, -58], [-26, -40]], [[-26, -36], [-10, -62], [10, -72], [0, -48], [-20, -28]], [[-26, -14], [-4, -20], [32, -18], [58, 6], [62, 34], [46, 48]], [[-40, -8], [-34, 14], [-20, 26], [6, 28], [24, 30]], [[-30, 18], [-46, 40], [-66, 52]], [[-20, 26], [-30, 48], [-46, 64]], [[24, 30], [18, 46], [34, 58], [66, 60], [50, 48], [40, 34], [30, 14]], [[60, 10], [74, 4], [78, 16], [64, 24]]],
    h: [[-10, -8, 52, 26, 60, 14]], s: [[-46, -26, 1], [-14, -88, .8], [10, -72, .6], [32, -18, .8], [62, 34, .7], [-66, 52, .7], [66, 60, .9]], l: [[0, 1], [0, 2], [0, 3], [3, 4], [4, 6], [0, 5]] },
  { // the Loom
    p: [[[-66, -66], [-66, 0], [-66, 70]], [[66, -66], [66, 0], [66, 70]], [[-78, -58], [0, -62], [78, -58]], [[-74, 54], [0, 58], [74, 54]], [[-60, -8], [-20, -12], [20, -4], [60, -8]], [[-16, 2], [0, -6], [18, 2], [0, 10], [-16, 2]], ...[-48, -32, -16, 0, 16, 32, 48].map(x => [[x, -60], [x + 2, 0], [x, 56]])],
    h: [[-56, 14, 56, 52, 0, 16]], s: [[-66, -66, .9], [66, -66, .8], [-66, 70, .8], [66, 70, .9], [0, 2, 1], [0, -62, .5]], l: [[0, 5], [5, 1], [0, 2], [1, 3], [2, 4], [4, 3]] },
  { // the Ferryman's Boat
    p: [[[-84, 6], [-60, 34], [-20, 46], [24, 46], [62, 32], [86, -2]], [[-84, 6], [-40, 18], [0, 22], [44, 16], [86, -2]], [[-6, 20], [-4, -30], [-6, -82]], [[-4, -78], [34, -50], [44, -10], [2, -4]], [[-8, -70], [-34, -40], [-42, -6], [-6, 2]], [[-6, -82], [8, -88], [22, -82]], [[-90, 58], [-60, 50], [-30, 60], [0, 52], [30, 60], [60, 50], [90, 58]], [[-70, 72], [-40, 64], [-10, 74], [20, 66], [50, 74]]],
    h: [[-60, 22, 60, 40, 8, 16], [6, -56, 36, -12, 50, 9]], s: [[-84, 6, .9], [86, -2, 1], [-6, -82, 1], [44, -10, .6], [-42, -6, .6], [0, 44, .7]], l: [[0, 5], [5, 1], [2, 3], [2, 4], [2, 5]] },
  { // the Key
    p: [[[0, -84], [-24, -76], [-28, -52], [0, -40], [28, -52], [24, -76], [0, -84]], [[0, -74], [-12, -66], [-12, -56], [0, -52], [12, -56], [12, -66], [0, -74]], [[-5, -40], [-5, 20], [-5, 78]], [[5, -40], [5, 20], [5, 78]], [[-5, 78], [0, 84], [5, 78]], [[-12, -34], [0, -30], [12, -34]], [[5, 44], [34, 42], [34, 54], [22, 56], [22, 64], [36, 64], [36, 76], [5, 74]]],
    h: [[-26, -78, -8, -46, 30, 7]], s: [[0, -84, 1], [-28, -56, .6], [28, -56, .6], [0, -34, .8], [0, 82, .9], [36, 42, .7], [36, 76, .6]], l: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [4, 6], [6, 5]] },
  { // the Whale
    p: [[[-82, 4], [-66, -28], [-26, -40], [22, -32], [52, -8], [68, -22]], [[-82, 4], [-70, 24], [-34, 34], [8, 26], [46, 6], [68, -22]], [[68, -22], [62, -46], [44, -54]], [[68, -22], [88, -38], [92, -56]], [[-82, 6], [-58, 10], [-40, 4]], [[-24, 24], [-20, 48], [2, 58], [0, 38], [-8, 28]], [[-58, -8], [-52, -12], [-46, -8], [-52, -4], [-58, -8]], [[-30, -42], [-34, -62], [-50, -70]], [[-30, -42], [-24, -64], [-10, -72]]],
    h: [[-60, 12, 34, 28, 12, 18]], s: [[-82, 4, .9], [-52, -8, 1], [-28, -40, .7], [30, -28, .6], [68, -22, .8], [92, -56, .9], [44, -54, .7], [0, 56, .6]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [3, 7]] },
  { // the Ladder in the Tree
    p: [[[-2, 84], [-8, 50], [-4, 14], [-20, -14], [-46, -28]], [[14, 84], [10, 50], [12, 14], [30, -10], [52, -22]], [[-2, 10], [4, -20], [0, -52]], [[-46, -28], [-72, -34], [-70, -62], [-40, -66], [-26, -84], [4, -82], [24, -86], [44, -68], [70, -60], [74, -32], [52, -22]], [[22, 80], [34, 20], [44, -40]], [[36, 82], [48, 22], [58, -36]], ...[0, 1, 2, 3, 4, 5].map(i => [[25 + i * 3.6, 66 - i * 19], [39 + i * 3.6, 68 - i * 19]])],
    h: [[-60, -60, -10, -34, 24, 11]], s: [[4, 84, .8], [4, 12, 1], [-46, -28, .6], [52, -22, .7], [-26, -84, .8], [44, -68, .9], [0, -52, .6]], l: [[0, 1], [1, 2], [1, 3], [2, 4], [3, 5], [1, 6]] },
  { // the Sleeping Fox
    p: [[[-20, -44], [18, -52], [56, -34], [70, 4], [48, 40], [4, 50], [-40, 40], [-62, 14]], [[-62, 14], [-50, -6], [-28, -6], [-10, 6], [-24, 20], [-46, 22], [-62, 14]], [[-46, -6], [-50, -24], [-34, -14]], [[-28, -8], [-22, -26], [-12, -4]], [[70, 6], [58, 30], [22, 36], [-18, 28], [-34, 26]], [[-20, -44], [-30, -30], [-34, -14]], [[18, -20], [34, -6], [30, 14], [10, 22]], [[-46, 8], [-40, 11], [-34, 8]]],
    h: [[10, -36, 56, 20, 58, 15]], s: [[-62, 14, 1], [-50, -24, .6], [-22, -26, .6], [18, -52, .8], [70, 4, .9], [4, 50, .7], [-40, 10, .8]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6]] },
  { // the Hand and Tuning Fork
    p: [[[-16, 84], [-20, 50], [-34, 30], [-30, 10], [-10, 6], [6, 10], [22, 8], [28, 28], [20, 50], [20, 84]], [[-34, 30], [-46, 14], [-40, 2], [-28, 14]], [[-4, 60], [-3, 20], [-4, -14]], [[4, 60], [3, 20], [4, -14]], [[-4, -14], [-16, -20], [-18, -50], [-16, -86]], [[4, -14], [16, -20], [18, -50], [16, -86]], [[-10, -86], [-10, -52], [-8, -28], [0, -24], [8, -28], [10, -52], [10, -86]], [[-28, 18], [0, 22], [27, 18]], [[-28, 28], [0, 32], [28, 28]], [[-34, -84], [-42, -62], [-34, -40]], [[34, -84], [42, -62], [34, -40]], [[-48, -92], [-60, -62], [-48, -34]], [[48, -92], [60, -62], [48, -34]]],
    h: [[-14, 40, 20, 80, 74, 11]], s: [[-14, -86, 1], [14, -86, 1], [0, -22, .8], [-46, 12, .6], [28, 26, .6], [0, 60, .7]], l: [[0, 2], [1, 2], [2, 5], [3, 5], [4, 5]] },
];

function engrave(x, fig, rnd) {
  const spline = pts => {
    x.beginPath(); x.moveTo(...pts[0]);
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)]; x.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); }
  };
  x.lineCap = x.lineJoin = 'round'; x.globalCompositeOperation = 'lighter';
  // Hatching: [x0,y0,x1,y1,angle,count], swelling strokes across a leaning lens.
  for (const [x0, y0, x1, y1, ang, n] of fig.h || []) {
    const a = ang * Math.PI / 180;
    for (let i = 0; i < n; i++) {
      const t = (i + .5) / n, cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t, len = Math.sin(t * Math.PI) * 9 + 3 + rnd() * 2;
      x.strokeStyle = 'rgba(190,0,0,1)'; x.lineWidth = .14 + Math.sin(t * Math.PI) * .2; x.beginPath(); x.moveTo(cx - Math.cos(a) * len, cy - Math.sin(a) * len); x.quadraticCurveTo(cx + 1.6, cy + 1, cx + Math.cos(a) * len, cy + Math.sin(a) * len); x.stroke();
    }
  }
  for (const p of fig.p) { x.strokeStyle = 'rgba(255,0,0,1)'; x.lineWidth = .5; spline(p); x.stroke(); x.save(); x.translate(1.1, .9); x.strokeStyle = 'rgba(120,0,0,1)'; x.lineWidth = .22; spline(p); x.stroke(); x.restore(); }
  x.setLineDash([1.2, 2.2]); x.strokeStyle = 'rgba(0,0,190,1)'; x.lineWidth = .4;
  for (const [a, b] of fig.l) { x.beginPath(); x.moveTo(fig.s[a][0], fig.s[a][1]); x.lineTo(fig.s[b][0], fig.s[b][1]); x.stroke(); }
  x.setLineDash([]);
  for (const [sx, sy, m] of fig.s) {
    x.fillStyle = 'rgba(255,0,150,1)'; x.beginPath(); const R = 1.4 + m * 2.4, k = m > .75 ? 8 : 6;
    for (let i = 0; i < k * 2; i++) { const a = i / (k * 2) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? R * .3 : R; x.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); } x.closePath(); x.fill();
  }
}
