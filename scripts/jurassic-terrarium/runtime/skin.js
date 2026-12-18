// Skin and faces, close up.
//
// Measured once per model (the geometry is shared by every animal of a species):
//   - aThin: how thin the body is at each vertex (the distance through to the opposite surface, found by
//     looking for facing-away vertices just behind it). Frills, plates, wing membranes and the edges of the
//     jaws are thin; light shines through them, warm and red, when they are between the sun and the eye.
//   - aNeck: how much of each vertex is carried by the neck bones (for the creases as the neck bends).
//   - the nostrils: the two hollows on the sides of the snout's top, found from the head's own skin.
// Per animal (uniforms on its own copy of the skin material):
//   - a mud line: wading leaves the legs and belly muddy and wet up to the water line; the mud darkens,
//     glistens, then dries paler and slowly flakes away;
//   - neck creases that deepen as the neck bends;
//   - a broken-up sheen (scales catch the light unevenly), glossier where wet;
//   - nostrils that flare a little with each breath and wide on a roar;
//   - wet skin: rivulets trickling down the flanks and beads standing on the back, glossy; in rain, tiny
//     splash rings popping on the upward faces.
//   - close up, the scales themselves: each species' own pattern (pebbly scales and scattered tubercles,
//     big polygonal plates, bony knobs, rosettes; grooves on a frill), in relief and shaded into the
//     crevices. Worked out per pixel from the skin's own bind-pose position, it sharpens in as the camera
//     comes closer and fades out where a scale would be smaller than a few pixels (so far views neither
//     shimmer nor pay for it).
//   - snow settling on the back, the neck, the tops of the tail and plates (a little thickness to it,
//     sparkling), melting off in a thaw or shaken off; frost rimed on frills, plates and horns in a hard
//     cold;
//   - colours through the year: in spring frills, plates and crests flush bright for the breeding
//     season; in winter the hide is duller and dustier; calves are mottled, fading as they grow;
//   - ambient occlusion: the ground shades the body close above it (the belly, the underside, the feet),
//     and the inner faces of the legs are shaded by the body between them;
//   - flesh in motion: the belly, the throat and the mass of the thighs are soft (aSoft, found from the
//     bone each vertex hangs from and which way it faces) and are moved by per-animal springs that lag
//     behind the body as it speeds up, slows, turns and lands each foot; the ribcage swells with each
//     breath; the muscle at the top of each leg bunches as the leg swings.
// Also kept per model, for weather.js: the nostril and snout-tip vertices (breath) and a spread of the
// lowest, downward-facing vertices (chin, throat, belly, tail underside) where water drips from.
// Eyes: a lid of skin closes over the eyeball (blinks, drowsy half-closed, shut in sleep) and the
// eyeballs dart about in small, quick saccades.
import { BufferAttribute, BufferGeometry, Matrix4, Vector3, Vector2, Vector4 } from 'three';

import { worldPoint } from './landmarks.js';
import { cells, scaleRelief } from './scales.js';
import { faces, pigment, bounce } from './faces.js';
import { wingPose, membranePattern } from './membrane.js';
import { billPattern } from './display.js';

const _v = new Vector3(), _n = new Vector3();

// warm lights at night that only the animals feel (the cabin's hearth through its windows, the jetty
// lantern, a lightning strike): view-space position, and colour with its reach in w. Shared by every
// skin; night.js fills them in each frame. Done in the skin's own shader so the rest of the scene pays
// nothing for them.
export const WARM = {
  uWarmPos: { value: [new Vector3(), new Vector3(), new Vector3(), new Vector3()] },
  uWarmCol: { value: [new Vector4(0, 0, 0, 0), new Vector4(0, 0, 0, 0), new Vector4(0, 0, 0, 0), new Vector4(0, 0, 0, 0)] },
};
const DEBUG = new URLSearchParams(location.search).get('skindebug') === '1'; // thin = red, mud = green, neck = blue

// positions and normals of a skinned mesh in the model's own space, in metres, in the bind pose. (The
// stored positions are quantised: the scale back to metres lives in the skeleton's bind matrices, so
// the vertices are put through the skinning to find where they really are.)
function modelSpace(mesh) {
  const pos = mesh.geometry.attributes.position, n = pos.count;
  const P = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    mesh.getVertexPosition(i, _v);
    P.set([_v.x, _v.y, _v.z], i * 3);
  }
  const tmp = new BufferGeometry();
  tmp.setAttribute('position', new BufferAttribute(P, 3));
  if (mesh.geometry.index) tmp.setIndex(mesh.geometry.index);
  tmp.computeVertexNormals();
  const N = tmp.attributes.normal.array;
  // metres per stored unit (for moving vertices in the stored space)
  mesh.geometry.computeBoundingBox();
  const bb = mesh.geometry.boundingBox;
  let zmin = 1e9, zmax = -1e9;
  for (let i = 0; i < n; i++) (zmin = Math.min(zmin, P[i * 3 + 2])), (zmax = Math.max(zmax, P[i * 3 + 2]));
  const perUnit = (zmax - zmin) / Math.max(1e-6, bb.max.z - bb.min.z);
  return { P, N, n, perUnit };
}

// the bone carrying most of each vertex
function boneOf(mesh, i) {
  const si = mesh.geometry.attributes.skinIndex, sw = mesh.geometry.attributes.skinWeight;
  let b = 0, w = -1;
  for (let c = 0; c < 4; c++) if (sw.getComponent(i, c) > w) (w = sw.getComponent(i, c)), (b = si.getComponent(i, c));
  return mesh.skeleton.bones[b];
}

export function prepareSkinGeometry(mesh, id) {
  const g = mesh.geometry;
  if (g.userData.jtSkin) return g.userData.jtSkin;
  const { P, N, n, perUnit } = modelSpace(mesh);
  // thickness: for each vertex, the nearest vertex behind it whose surface faces the other way
  const C = 0.11, grid = new Map(), key = (x, y, z) => x * 73856093 ^ y * 19349663 ^ z * 83492791;
  for (let i = 0; i < n; i++) {
    const k = key(Math.floor(P[i * 3] / C), Math.floor(P[i * 3 + 1] / C), Math.floor(P[i * 3 + 2] / C));
    let l = grid.get(k);
    if (!l) grid.set(k, (l = []));
    l.push(i);
  }
  const thin = new Float32Array(n), neck = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const px = P[i * 3], py = P[i * 3 + 1], pz = P[i * 3 + 2], nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2];
    const gx = Math.floor(px / C), gy = Math.floor(py / C), gz = Math.floor(pz / C);
    let th = 1, near = 0, flat = 0;
    for (let a = -1; a <= 1; a++)
      for (let b = -1; b <= 1; b++)
        for (let c = -1; c <= 1; c++) {
          const l = grid.get(key(gx + a, gy + b, gz + c));
          if (!l) continue;
          for (const j of l) {
            const dot = nx * N[j * 3] + ny * N[j * 3 + 1] + nz * N[j * 3 + 2];
            // flatness: neighbours on this side facing the same way (a plate or a frill, not a cone's tip)
            if (dot > 0 && Math.abs(P[j * 3] - px) + Math.abs(P[j * 3 + 1] - py) + Math.abs(P[j * 3 + 2] - pz) < 0.12) {
              near++;
              if (dot > 0.85) flat++;
            }
            if (dot > -0.5) continue;
            const dx = P[j * 3] - px, dy = P[j * 3 + 1] - py, dz = P[j * 3 + 2] - pz;
            const depth = -(dx * nx + dy * ny + dz * nz); // how far behind the surface
            if (depth <= 0.002) continue;
            const lat = Math.hypot(dx + nx * depth, dy + ny * depth, dz + nz * depth); // off the inward line
            if (lat > Math.max(0.03, depth * 0.6)) continue;
            if (depth < th) th = depth;
          }
        }
    const flatK = near > 3 ? Math.min(1, Math.max(0, (flat / near - 0.45) / 0.3)) : 0;
    thin[i] = (1 - Math.min(1, Math.max(0, (th - 0.03) / 0.09))) * flatK;
  }
  // Bind the breath emitters to the sculpted openings on the skull.
  const si = g.attributes.skinIndex, sw = g.attributes.skinWeight, bones = mesh.skeleton.bones;
  const head = [];
  for (let i = 0; i < n; i++) {
    let w = 0;
    for (let c = 0; c < 4; c++) if (/^neck/.test(bones[si.getComponent(i, c)]?.name || '')) w += sw.getComponent(i, c);
    neck[i] = w;
    const b = boneOf(mesh, i);
    if (b?.name === 'head') head.push(i);
  }
  const [x, y, z, radius] = faces[id].nare;
  const nostrils = [new Vector3(-x,y,z), new Vector3(x,y,z)];
  const nr = radius * 1.66, nos = new Float32Array(n);
  for (const c of nostrils)
    for (const i of head) {
      const d = Math.hypot(P[i * 3] - c.x, P[i * 3 + 1] - c.y, P[i * 3 + 2] - c.z);
      if (d < nr) nos[i] = Math.max(nos[i], (1 - d / nr) ** 2);
    }
  // the vertex nearest each nostril, the snout's tip, and drip points (downward-facing, low on the body)
  const nearest = (c) => head.reduce((b, i) => {
    const d = (P[i * 3] - c.x) ** 2 + (P[i * 3 + 1] - c.y) ** 2 + (P[i * 3 + 2] - c.z) ** 2;
    return d < b.d ? { i, d } : b;
  }, { i: -1, d: 1e9 }).i;
  const nosIdx = nostrils.map(nearest).filter((i) => i >= 0);
  const snoutIdx = head.length ? head.reduce((b, i) => (P[i * 3 + 2] > P[b * 3 + 2] ? i : b), head[0]) : -1;
  const down = [];
  for (let i = 0; i < n; i++) if (N[i * 3 + 1] < -0.55) down.push(i);
  const dripIdx = [];
  for (let k = 0; k < 160 && down.length; k++) dripIdx.push(down[Math.floor((k * 7919) % down.length)]);
  // soft flesh: x belly (under the trunk), y throat (under the neck and head), z thigh mass (the outer
  // thigh), w the ribcage (the front of the trunk). Weighted by how much of the vertex the bone carries.
  const soft = new Float32Array(n * 4);
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  let tz0 = 1e9, tz1 = -1e9;
  for (let i = 0; i < n; i++) if (/^(spine|pelvis)/.test(boneOf(mesh, i)?.name || '')) (tz0 = Math.min(tz0, P[i * 3 + 2])), (tz1 = Math.max(tz1, P[i * 3 + 2]));
  for (let i = 0; i < n; i++) {
    const name = boneOf(mesh, i)?.name || '', ny = N[i * 3 + 1], nx = N[i * 3];
    let w = 0;
    for (let c = 0; c < 4; c++) if (bones[si.getComponent(i, c)]?.name === name) w += sw.getComponent(i, c);
    if (/^(spine|pelvis)/.test(name)) {
      soft[i * 4] = sm(-0.15, -0.75, ny) * w;
      const front = sm(0.45, 0.85, (P[i * 3 + 2] - tz0) / Math.max(1e-6, tz1 - tz0));
      soft[i * 4 + 3] = front * (1 - Math.abs(ny) * 0.5) * w;
    } else if (/^(neck|head)/.test(name)) soft[i * 4 + 1] = sm(-0.2, -0.8, ny) * w;
    else if (/^thigh/.test(name)) soft[i * 4 + 2] = sm(0.2, 0.8, Math.abs(nx)) * w;
  }
  // smoothed over the surface (vertices at the same spot share one value, so seams don't open), so the
  // soft regions fade out instead of ending at a bone boundary
  {
    const weld = new Map(), id = new Int32Array(n);
    for (let i = 0; i < n; i++) {
      const k = `${Math.round(P[i * 3] * 2e3)},${Math.round(P[i * 3 + 1] * 2e3)},${Math.round(P[i * 3 + 2] * 2e3)}`;
      let v = weld.get(k);
      if (v === undefined) weld.set(k, (v = weld.size));
      id[i] = v;
    }
    const m = weld.size, idx = g.index ? g.index.array : null;
    let cur = new Float32Array(m * 4);
    for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) cur[id[i] * 4 + c] = Math.max(cur[id[i] * 4 + c], soft[i * 4 + c]);
    const edges = [];
    if (idx) for (let t = 0; t < idx.length; t += 3) for (const [a, b] of [[idx[t], idx[t + 1]], [idx[t + 1], idx[t + 2]], [idx[t + 2], idx[t]]]) edges.push(id[a], id[b]);
    for (let it = 0; it < 4 && edges.length; it++) {
      const sum = new Float32Array(cur), k = new Float32Array(m).fill(1);
      for (let e = 0; e < edges.length; e += 2) {
        const a = edges[e], b = edges[e + 1];
        for (let c = 0; c < 4; c++) (sum[a * 4 + c] += cur[b * 4 + c]), (sum[b * 4 + c] += cur[a * 4 + c]);
        k[a]++, k[b]++;
      }
      for (let v = 0; v < m; v++) for (let c = 0; c < 4; c++) sum[v * 4 + c] /= k[v];
      cur = sum;
    }
    for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) soft[i * 4 + c] = cur[id[i] * 4 + c];
  }
  g.setAttribute('aSoft', new BufferAttribute(soft, 4));
  g.setAttribute('aBind', new BufferAttribute(P, 3)); // the bind pose in metres: mud, creases and veins stay put on the skin
  g.setAttribute('aThin', new BufferAttribute(thin, 1));
  g.setAttribute('aNeck', new BufferAttribute(neck, 1));
  g.setAttribute('aNos', new BufferAttribute(nos, 1));
  return (g.userData.jtSkin = { nostrils, nostrilDepth: nr * 0.16 / perUnit, nosIdx, snoutIdx, dripIdx, perUnit });
}

// the eyeballs: centre and radius of the ball each vertex belongs to (two balls, split by side)
export function prepareEyeGeometry(mesh) {
  const g = mesh.geometry;
  if (g.userData.jtEye) return;
  const pos = g.attributes.position, n = pos.count, sums = [new Vector4(0, 0, 0, 0), new Vector4(0, 0, 0, 0)];
  for (let i = 0; i < n; i++) {
    _v.fromBufferAttribute(pos, i);
    const s = sums[_v.x < 0 ? 0 : 1];
    s.x += _v.x;
    s.y += _v.y;
    s.z += _v.z;
    s.w++;
  }
  const cen = sums.map((s) => new Vector3(s.x / Math.max(1, s.w), s.y / Math.max(1, s.w), s.z / Math.max(1, s.w)));
  const rad = [0, 0];
  for (let i = 0; i < n; i++) {
    _v.fromBufferAttribute(pos, i);
    const k = _v.x < 0 ? 0 : 1;
    rad[k] = Math.max(rad[k], _v.distanceTo(cen[k]));
  }
  const a = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    _v.fromBufferAttribute(pos, i);
    const k = _v.x < 0 ? 0 : 1;
    a.set([cen[k].x, cen[k].y, cen[k].z, rad[k] * (k ? 1 : -1)], i * 4); // the sign of w says which side
  }
  g.setAttribute('aEyeC', new BufferAttribute(a, 4));
  // which way each eye looks: the pole of its sphere (the iris was painted round it) that faces out of
  // the head; the sphere's UVs run pole to pole
  const uv = g.attributes.uv, poles = [[new Vector3(), new Vector3(), 0, 0], [new Vector3(), new Vector3(), 0, 0]];
  if (uv) {
    for (let i = 0; i < n; i++) {
      const v = uv.getY(i), k = pos.getX(i) < 0 ? 0 : 1;
      if (v < 0.01) poles[k][0].add(_v.fromBufferAttribute(pos, i)), poles[k][2]++;
      else if (v > 0.99) poles[k][1].add(_v.fromBufferAttribute(pos, i)), poles[k][3]++;
    }
  }
  const look = [0, 1].map((k) => {
    const out = new Vector3(k ? 1 : -1, 0, 0);
    if (!poles[k][2] || !poles[k][3]) return out;
    const a0 = poles[k][0].multiplyScalar(1 / poles[k][2]).sub(cen[k]).normalize();
    const a1 = poles[k][1].multiplyScalar(1 / poles[k][3]).sub(cen[k]).normalize();
    return a0.dot(out) > a1.dot(out) ? a0 : a1;
  });
  const L = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const k = pos.getX(i) < 0 ? 0 : 1;
    L.set([look[k].x, look[k].y, look[k].z], i * 3);
  }
  g.setAttribute('aEyeL', new BufferAttribute(L, 3));
  // All ten meshes bind the eyes rigidly to the head. Save both
  // corneas and their optical axes in head space for close-up shots.
  const head = mesh.skeleton.bones.findIndex((b) => b.name === 'head');
  if (head < 0) return;
  const local = new Matrix4().multiplyMatrices(mesh.skeleton.boneInverses[head], mesh.bindMatrix);
  g.userData.jtEye = cen.map((p, i) => ({
    point: p.clone().addScaledVector(look[i], rad[i]).applyMatrix4(local),
    axis: look[i].clone().transformDirection(local),
  }));
}

// the scales, per species (in the bind pose's metres): f = scales per metre, kf = knobs per metre,
// k = how many cells carry a knob, frill = grooves on thin skin, h = relief height in metres
const NO_SCALES = new URLSearchParams(location.search).get('scales') === '0'; // for comparison
export const SCALES = {
  trex: { f: 42, kf: 13.3, k: 0.18, frill: 0, h: 0.00165 },
  triceratops: { f: 30, kf: 8.2, k: 0.28, frill: 1, h: 0.00255 },
  stegosaurus: { f: 44, kf: 9.6, k: 0.32, frill: 1, h: 0.0019 },
  brachiosaurus: { f: 40, kf: 10.4, k: 0.13, frill: 0, h: 0.00153 },
  pteranodon: { f: 49, kf: 0, k: 0, frill: 0, h: 0.0015 },
};

// Fit a distance along the throat in the skin's bind pose. Both the
// lightweight and full mesh carry these attributes. Do this only on the
// first meal so that an opening scene incurs no extra mesh scans.
export function swallowFrame(d, amount, phase) {
  const u = d.skinU.uSwallow.value;
  u.w = amount;
  if (!amount) return;
  const g = d.skinMesh.geometry;
  let band = g.userData.throat;
  if (!band) {
    const { aBind, aNeck } = g.attributes;
    const rise = d.sp.id === 'brachiosaurus' ? 1.34 : d.sp.id === 'stegosaurus' ? -0.4 : 0.29;
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < aNeck.count; i++) {
      if (aNeck.getX(i) < .38) continue;
      const s = aBind.getZ(i) + rise * aBind.getY(i);
      lo = Math.min(lo, s);
      hi = Math.max(hi, s);
    }
    const inv = 1 / Math.max(.12, hi - lo);
    band = g.userData.throat = { y: rise * inv, z: inv, base: hi > lo ? -lo * inv : 0 };
  }
  u.set(band.y, band.z, band.base - 1.06 + 1.12 * phase, amount);
}

// per-animal uniforms for the skin shader
export function skinUniforms(info, id) {
  const sc = SCALES[id], face = faces[id];
  return {
    uSocket: { value: new Vector4().fromArray(face.eye) },
    uNare: { value: new Vector4().fromArray(face.nare) },
    uKind: { value: face.type },
    uMark: { value: new Vector4(0, 1, 0, 0) },
    uScales: { value: new Vector4(sc.f, sc.kf, sc.k, sc.frill) },
    uScaleH: { value: NO_SCALES ? 0 : sc.h }, // relief height in metres, before the model's scale (set per animal)
    uMudLine: { value: 0 }, // metres above the feet (model space)
    uMudAmt: { value: 0 }, // 0..1 how much mud there is
    uMudWet: { value: 0 }, // 1 fresh and glistening, 0 dried
    uBend: { value: new Vector2() }, // lateral and vertical compression
    uFlare: { value: 0 }, // nostril flare, 0..1
    uNosDepth: { value: info?.nostrilDepth || 0 }, // how deep a full flare dips, in stored units
    uJig: { value: [new Vector3(), new Vector3(), new Vector3()] }, // belly, throat, thigh offsets (metres, model frame)
    uBreath: { value: 0 }, // ribcage swell, metres
    uSwallow: { value: new Vector4(0, 0, 0, 0) },
    uCall: { value: 0 }, // throat swell during a call, metres
    uBelly: { value: 0 }, // a full belly after a meal, metres
    uLegFlex: { value: new Vector4(0, 0, 0, 0) }, // bunching at the top of each leg (thigh L, R, upper arm L, R), metres
    uLegIdx: { value: new Vector4(-1, -1, -1, -1) }, // their bone indices in the skeleton
    uInvUnit: { value: 1 / (info?.perUnit || 1) }, // stored units per metre
    uFlapW: { value: new Vector2() }, // wing membranes: each side's stroke speed (rad/s, + = rising)
    uFlight: { value: 1 }, // wind load falls as the wings fold
    uColour: { value: new Vector4(0, 0, 0, 0) }, // x breeding flush, y winter dullness, z mottling, w immature horns
    uAOr: { value: 0.12 }, // how far the ground's shade reaches up the body (the case's units)
    uHipY: { value: 1.5 }, // hip height in the bind pose's metres (for the shade between the legs)
    uSnow: { value: 0 }, // 0..1 snow lying on it
    uSnowH: { value: 0 }, // how thick, metres
    uFrost: { value: 0 }, // 0..1 rime in a hard frost
    uWet: { value: 0 }, // 0..1 how wet the skin is (rain, a wade)
    uRain: { value: 0 }, // 0..1 rain falling on it now
  };
}

export function skinShader(mat, U, shared, { membrane = false } = {}) {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    prev?.call(mat, sh, r);
    Object.assign(sh.uniforms, U);
    sh.uniforms.uLightDir = shared.uLightDir;
    sh.uniforms.uLightColor = shared.uLightColor;
    sh.uniforms.uNight = shared.uNight;
    sh.uniforms.uTime = shared.uTime;
    sh.uniforms.uSkyColor = shared.uSkyColor;
    sh.uniforms.uStorm = shared.uStorm;
    sh.uniforms.uFlash = shared.uFlash;
    sh.uniforms.uWarmPos = WARM.uWarmPos;
    sh.uniforms.uWarmCol = WARM.uWarmCol;
    sh.uniforms.uTerrainTex = shared.uTerrainTex;
    sh.uniforms.uFieldMin = shared.uFieldMin;
    sh.uniforms.uFieldSize = shared.uFieldSize;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
attribute float aThin;
attribute float aNeck;
attribute float aNos;
attribute vec3 aBind;
attribute vec4 aSoft;
uniform vec3 uJig[3];
uniform float uBreath;
uniform float uBelly;
uniform float uCall;
uniform vec4 uSwallow;
uniform vec4 uLegFlex;
uniform vec4 uLegIdx;
uniform float uInvUnit;
uniform vec2 uFlapW;
uniform float uFlight;
${membrane ? 'uniform vec4 uMark;' : ''}
uniform float uTime;
uniform float uSnow;
uniform float uSnowH;
uniform float uHipY;
varying vec3 vJtW;
varying float vJtInner;
uniform float uFlare;
uniform float uNosDepth;
varying float vThin;
${membrane ? 'varying vec2 vWing;' : ''}
varying float vNeck;
varying vec3 vRest;
varying vec3 vLocal;`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
  vJtW = (modelMatrix * vec4(transformed, 1.0)).xyz;`)
      .replace('#include <skinning_vertex>', `#include <skinning_vertex>
  vThin = aThin;
  vNeck = aNeck;
  vRest = normal;
  vLocal = aBind; // the bind pose, in metres: patterns stick to the skin as it moves`)
      // nostrils: the skin round each one dips in a little (flaring), in the bind pose before skinning
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  transformed -= normalize(objectNormal) * aNos * uFlare * uNosDepth;
  {
    // soft flesh lagging the body, the ribcage breathing, the muscle at the top of each leg bunching
    vec3 jn = normalize(objectNormal);
    vec3 jd = uJig[0] * aSoft.x + uJig[1] * aSoft.y + uJig[2] * aSoft.z + jn * (uBreath * aSoft.w + uBelly * aSoft.x);
    float throat = uCall;
    if (uSwallow.w > 0.0) {
      float offset = dot(aBind.yz, uSwallow.xy) + uSwallow.z;
      throat += uSwallow.w * (1.0 - smoothstep(0.0, 0.265, abs(offset)));
    }
    jd += jn * (throat * aNeck * (0.16 + 0.84 * aSoft.y));
    vec4 lw = vec4(0.0);
    for (int c = 0; c < 4; c++) {
      float bi = skinIndex[c], bw = skinWeight[c];
      lw += bw * vec4(step(abs(bi - uLegIdx.x), 0.5), step(abs(bi - uLegIdx.y), 0.5), step(abs(bi - uLegIdx.z), 0.5), step(abs(bi - uLegIdx.w), 0.5));
    }
    // strongest where the leg's bone shares the vertex with the body: the muscle at the joint
    jd += jn * dot(lw * (1.0 - lw) * 4.0, uLegFlex);
    // snow lying on the upward faces has a little thickness, thinning at its ragged edge
    float jtUpB = smoothstep(0.25, 0.8, jn.y + (fract(sin(dot(aBind, vec3(12.9, 78.2, 37.7))) * 4375.85) - 0.5) * 0.15);
    jd += jn * uSnow * jtUpB * uSnowH;
    // the inner faces of the legs (facing in towards the body's midline, below the hips)
    vJtInner = smoothstep(0.05, 0.6, -sign(aBind.x) * jn.x) * smoothstep(uHipY, uHipY * 0.1, aBind.y) * smoothstep(0.02, 0.12, abs(aBind.x));
    ${membrane ? wingPose : ''}
    transformed += jd * uInvUnit;
  }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform vec4 uSocket;
uniform vec4 uNare;
uniform int uKind;
uniform vec4 uMark;
uniform float uFlare;
uniform float uStorm;
uniform vec3 uSkyColor;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform float uNight;
uniform float uMudLine;
uniform float uMudAmt;
uniform float uMudWet;
uniform vec2 uBend;
uniform float uWet;
uniform float uRain;
uniform float uTime;
uniform float uFlash;
uniform vec4 uColour;
uniform float uSnow;
uniform float uFrost;
uniform sampler2D uTerrainTex;
uniform vec2 uFieldMin;
uniform vec2 uFieldSize;
uniform float uAOr;
varying vec3 vJtW;
varying float vJtInner;
uniform vec3 uWarmPos[4];
uniform vec4 uWarmCol[4];
uniform vec4 uScales;
uniform float uScaleH;
varying float vThin;
${membrane ? 'varying vec2 vWing;' : ''}
varying float vNeck;
varying vec3 vRest;
varying vec3 vLocal;
float jtHash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
${cells}
float jtNoise(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(jtHash(i), jtHash(i + vec3(1,0,0)), f.x), mix(jtHash(i + vec3(0,1,0)), jtHash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(jtHash(i + vec3(0,0,1)), jtHash(i + vec3(1,0,1)), f.x), mix(jtHash(i + vec3(0,1,1)), jtHash(i + vec3(1,1,1)), f.x), f.y), f.z);
}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
  ${pigment}
  ${membrane ? billPattern + membranePattern : ''}
  // mud up the legs and belly to the water line, ragged at its edge, darker and redder while wet
  float jtN = jtNoise(vLocal * 9.0) * 0.6 + jtNoise(vLocal * 31.0) * 0.4;
  float jtMud = uMudAmt * smoothstep(uMudLine + 0.08, uMudLine - 0.12, vLocal.y + (jtN - 0.5) * 0.35);
  // splashes flung above the line: flecks thinning out upwards
  float jtFleck = uMudAmt * step(0.78, jtNoise(vLocal * 55.0)) * smoothstep(uMudLine + 0.6, uMudLine, vLocal.y);
  jtMud = max(jtMud, jtFleck * 0.85);
  // fresh: near-black and wet; dried: pale grey-brown crust
  vec3 jtMudCol = mix(vec3(0.33, 0.28, 0.21), vec3(0.03, 0.022, 0.015), uMudWet);
  diffuseColor.rgb = mix(diffuseColor.rgb, jtMudCol * (0.7 + 0.6 * jtN), jtMud * 0.9);
  // creases across the neck, deepening as it bends
  // The throat runs up the sauropod neck and down the stegosaur's.
  // Follow that axis, using bind normals to select the shortening side.
  vec2 jtAlong = uKind==4 ? vec2(.8,.6) : uKind==3 ? vec2(-.37,.93) : vec2(.28,.96);
  vec2 jtRadial = vec2(vRest.x, dot(vRest.yz, vec2(jtAlong.y,-jtAlong.x)));
  float jtPress = smoothstep(.035,.78,dot(jtRadial,uBend));
  float jtFold = dot(vLocal.yz,jtAlong)*(uKind==4 ? 21. : uKind==3 ? 64. : 33.)
               + 2.6*jtN + 1.8*sin(vLocal.x*5.+vLocal.y*3.);
  float jtCr = vNeck*(1.-jtDisplay)*jtPress*(1.-smoothstep(.72,2.3,fwidth(jtFold)));
  float jtValley = smoothstep(.09,.99,sin(jtFold));
  diffuseColor.rgb *= 1.+jtCr*(.063-.235*jtValley);
  {
    float jtUpF0 = dot(normalize(vNormal), normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
    // the season: a breeding flush on the thin display skin (frills, plates, crests), richer at their
    // edges; winter's dull, dusty coat; a calf's camouflage blotches and dapples
    float disp = jtPass;
    float vein = jtNoise(vLocal * 6.0);
    vec3 flush = diffuseColor.rgb * vec3(1.9, 0.72, 0.42) + vec3(0.16, 0.03, 0.0) * (0.6 + 0.8 * vein);
    diffuseColor.rgb = mix(diffuseColor.rgb, flush, uColour.x * disp);
    float lum = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15));
    vec3 dusty = mix(vec3(lum), diffuseColor.rgb, 0.4) * vec3(1.06, 1.0, 0.9) * 0.85 + vec3(0.05, 0.04, 0.028) * jtNoise(vLocal * 11.0);
    diffuseColor.rgb = mix(diffuseColor.rgb, dusty, uColour.y);
    if (uColour.z > 0.01) {
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.17,1.12,1.02) + vec3(.035,.022,.014), uColour.z);
      float bl = jtNoise(vLocal * 2.0 + 7.3 + uMark.z) * 0.65 + jtNoise(vLocal * 5.5 - uMark.z) * 0.35;
      float dark = smoothstep(0.48, 0.58, bl);
      // pale dapples and broken bands across the back, as on a young animal hiding in dappled shade
      float band = smoothstep(0.55, 0.85, sin(vLocal.z * 5.0 + uMark.z + jtNoise(vLocal * 3.0) * 3.0)) * smoothstep(-0.1, 0.5, jtUpF0);
      float pale = max((1. - smoothstep(0.28, 0.4, bl)) * smoothstep(0.5, 0.68, jtNoise(vLocal * 8.0 + 2.1)), band * 0.8);
      diffuseColor.rgb *= mix(vec3(1.0), (1.0 - 0.6 * dark) * (1.0 + vec3(0.7, 0.6, 0.45) * pale), uColour.z);
    }
  }
  float jtUpF = dot(normalize(vNormal), normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
  // snow on whatever faces up, broken at its edge; frost on thin skin and ridges in a hard cold
  float jtSnowM = uSnow * smoothstep(0.3, 0.7, jtUpF + (jtNoise(vLocal * 5.0) * 0.6 + jtNoise(vLocal * 19.0) * 0.4 - 0.5) * 0.55);
  float jtFrostM = uFrost * clamp(vThin * 0.9 + smoothstep(0.2, 0.9, jtUpF) * 0.35, 0.0, 1.0) * smoothstep(0.35, 0.75, jtNoise(vLocal * 37.0));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.9, 0.97), max(jtSnowM, jtFrostM * 0.75));
`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
  // the sheen breaks up over the scales; wet mud glistens
  roughnessFactor = clamp(roughnessFactor + (jtNoise(vLocal * 17.0) - 0.5) * 0.22 - jtMud * uMudWet * 0.7 + jtMud * (1.0 - uMudWet) * 0.3 + jtCr * jtValley * 0.11, 0.05, 1.0);
  if(uKind!=5) roughnessFactor=mix(roughnessFactor,.48+.16*jtSpeck,jtKeratin*.82);
  // snow is matt; frost a little glassy
  ${membrane ? 'roughnessFactor=mix(roughnessFactor,.39+.15*jtSpeck,.83*jtKeratin); roughnessFactor=mix(roughnessFactor,.57+.113*jtSpeck,jtFabric);' : ''}
  roughnessFactor = mix(roughnessFactor, 0.8, jtSnowM);
  roughnessFactor = mix(roughnessFactor, 0.45, jtFrostM * 0.7);
  // wet: rivulets running down the steep flanks, beads standing on the top surfaces, both glassy
  float jtRiv = 0.0;
  if (uWet > 0.02) {
    float rv = jtNoise(vec3(vLocal.x * 7.0, vLocal.y * 0.9 + uTime * 0.35, vLocal.z * 7.0));
    jtRiv = smoothstep(0.6, 0.82, rv) * smoothstep(0.92, 0.35, abs(jtUpF));
    float bead = smoothstep(0.78, 0.86, jtNoise(vLocal * 24.0 + 3.7)) * smoothstep(0.15, 0.7, jtUpF);
    jtRiv = max(jtRiv, bead) * uWet;
    roughnessFactor = mix(roughnessFactor, 0.03, jtRiv);
    diffuseColor.rgb *= 1.0 - 0.25 * jtRiv;
  }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  ${membrane ? 'normal=normalize(mix(normal,nonPerturbedNormal,.91*jtShell));' : ''}
  ${membrane ? '' : `// Keep the softer skin around the lids and the continuous growth surfaces of horns and plates.
  float jtSmooth = max(jtKeratin*.73,max(jtLidBand*.54,jtDisplay*.69));
  normal=normalize(mix(normal,nonPerturbedNormal,mix(uKind==3?.52:.32,1.,jtSmooth)));`}
  ${scaleRelief(membrane)}`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
  {
    // light through thin skin: frills, plates${membrane ? ', wing membranes (with their veins)' : ''}; warm and red when
    // the sun is behind them, a fainter glow on the shaded side
    vec3 Lv = normalize((viewMatrix * vec4(uLightDir, 0.0)).xyz);
    vec3 Vv = normalize(vViewPosition);
    float back = pow(clamp(dot(Vv, -Lv), 0.0, 1.0), 2.5);
    float wrap = clamp(dot(-normal, Lv), 0.0, 1.0);
    float th = jtPass${membrane ? ' * (1.-.68*jtVessel)*(1.-.28*jtFibre)' : ''};
    // Broad skylight reaches the shaded cheeks and scales. The grazing
    // angle and the actual light direction decide where moonlight picks
    // out a silhouette. Keep the ground occlusion below this term.
    float openSky=smoothstep(-.88,.72,jtUpF);
    float rim=1.-clamp(dot(normal,Vv),0.,1.);
    float edgeLight=(.31+.69*clamp(dot(normal,Lv)*.8+.39,0.,1.))*rim*rim;
    float headSpan=max(.059,distance(uSocket.xyz,uNare.xyz));
    float cheek=1.-smoothstep(.94,2.09,length(vec3(abs(vLocal.x),vLocal.yz)-uSocket.xyz)/headSpan);
    vec3 skyFill=mix(vec3(.116,.142,.154),vec3(.105,.172,.251),uNight);
    skyFill+=vec3(.12,.142,.16)*cheek*(.72+.88*uNight);
    vec3 edge=mix(vec3(1.,.82,.64),vec3(.42,.7,1.),uNight);
    reflectedLight.indirectDiffuse+=diffuseColor.rgb*skyFill*(.49+.63*openSky);
    reflectedLight.indirectSpecular+=edge*edgeLight*(.013+.022*uNight)*(.35+.65*openSky);
    // A dim front-facing reflection in wet scales makes a shaded snout
    // readable without raising the black point for the entire scene.
    reflectedLight.indirectSpecular+=cheek*vec3(.006,.008,.011)*(.43+.57*openSky)*(1.-rim)*(.61+uNight);
    // At enclosure scale the fine scale highlights are sub-pixel.
    // Let the lit ridges of the back and the plane of the face carry
    // those broad reflections. Fade this out smoothly on the way in.
    float wide=smoothstep(7.2,17.0,length(vViewPosition));
    float mantle=smoothstep(-.44,.84,jtUpF);
    float wrapLight=clamp(dot(normal,Lv)*.53+.59,0.,1.);
    vec3 fill=mix(vec3(.64,.551,.438),vec3(.133,.204,.325),uNight);
    float softKey=(.29+.71*mantle)*(.81+.54*wrapLight);
    reflectedLight.indirectDiffuse+=wide*diffuseColor.rgb*fill*(softKey+.32*cheek);
    reflectedLight.indirectSpecular+=wide*edge*(.076-.041*uNight)*(.18+.82*mantle)*(.13*wrapLight+edgeLight);
    vec3 blood = mix(diffuseColor.rgb, vec3(0.52, 0.156, 0.044), 0.45);
    reflectedLight.directDiffuse += blood * uLightColor * th * (back * 0.54 + wrap * 0.19) * (1.0 - jtMud * 0.8) * (1.0 - uNight * 0.7);
  }
  ${bounce}
  {
    // ambient occlusion: shade from the ground close below (most on faces turned down to it), and
    // between the legs
    float gh = texture2D(uTerrainTex, clamp((vJtW.xz - uFieldMin) / uFieldSize, 0.0, 1.0)).x;
    float above = max(0.0, vJtW.y - gh);
    float down = clamp(0.5 - 0.5 * jtUpF, 0.0, 1.0);
    // (and the sky is hidden from the faces turned down: the underside is darker however high it is)
    float ao = (1.0 - 0.72 * exp(-above / max(uAOr, 1e-3)) * (0.35 + 0.65 * down)) * (1.0 - 0.55 * vJtInner) * (1.0 - 0.35 * down * down);
    reflectedLight.indirectDiffuse *= ao;
    reflectedLight.indirectSpecular *= ao;
    reflectedLight.directDiffuse *= mix(1.0, ao, 0.6);
    reflectedLight.directSpecular *= mix(1.0, ao, 0.6);
  }
  // warm light from the hearth and the lantern on a passing body (wrapped a little round the form)
  for (int i = 0; i < 4; i++) {
    vec4 wc = uWarmCol[i];
    if (wc.w <= 0.0) continue;
    vec3 wl = uWarmPos[i] + vViewPosition;
    float d2 = dot(wl, wl), att = max(0.0, 1.0 - d2 / (wc.w * wc.w));
    float ndl = clamp(dot(normal, wl * inversesqrt(max(d2, 1e-6))) * 0.75 + 0.25, 0.0, 1.0);
    reflectedLight.directDiffuse += diffuseColor.rgb * wc.rgb * ndl * att * att;
    reflectedLight.directSpecular += wc.rgb * pow(ndl, 12.0) * att * att * 0.08 * (1.0 - roughnessFactor);
  }
  // glints off snow crystals and rime
  if (jtSnowM + jtFrostM > 0.02) {
    float gl = step(0.985, jtHash(floor(vLocal * 260.0))) * max(jtSnowM, jtFrostM);
    reflectedLight.directSpecular += uLightColor * gl * 0.6 * (1.0 - uNight * 0.8);
  }
  // lightning: a hard cold rim round the silhouette
  if (uFlash > 0.01) {
    float rim = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.2);
    reflectedLight.directDiffuse += vec3(0.75, 0.82, 1.0) * smoothstep(0.35, 0.9, rim) * min(uFlash, 1.0) * 0.9;
    reflectedLight.directDiffuse *= 1.0 - 0.45 * min(uFlash, 1.0) * (1.0 - rim); // the near side falls dark: a silhouette
  }
  if (uRain > 0.02) {
    // raindrops landing: little rings that spread and fade on the back, head and tail tops
    vec2 q = vLocal.xz * 9.0 + vec2(vLocal.y * 4.0, 0.0);
    vec2 c = floor(q);
    float h = jtHash(vec3(c, 3.1));
    float ph = fract(uTime * (1.6 + 1.2 * h) + h * 7.0);
    vec2 o = vec2(jtHash(vec3(c, 1.0)), jtHash(vec3(c, 2.0))) * 0.5 + 0.25;
    float r = length(fract(q) - o);
    float ring = (1.-smoothstep(.0,.035,abs(r-ph*.22))) * (1.0 - ph) * (1.0 - ph) * step(h, uRain * 0.6 + 0.05) * smoothstep(0.25, 0.75, jtUpF);
    reflectedLight.directSpecular += (uLightColor * 0.12 + vec3(0.08)) * ring * (1.0 - uNight * 0.6);
  }${DEBUG ? '\n  reflectedLight.directDiffuse = vec3(vThin, jtMud, vNeck * 0.5); reflectedLight.indirectDiffuse = vec3(0.0); reflectedLight.directSpecular = vec3(0.0); reflectedLight.indirectSpecular = vec3(0.0);' : ''}`);
  };
  const key = mat.customProgramCacheKey?.bind(mat);
  mat.customProgramCacheKey = () => (key ? key() : '') + (membrane ? '-jtskin-m' : '-jtskin');
  mat.needsUpdate = true;
}

// Saliva: strands strung between upper and lower teeth as the jaw opens on a roar. Each stretches and sags
// (thinnest in the middle), sways a little, and snaps at its own length; they hang only while it roars.
// Anchors are tooth tips found once per model: the lowest points of the upper teeth and the highest of the
// lower, at a few places along each side of the mouth.
export function prepareTeeth(mesh) {
  const g = mesh.geometry;
  if (g.userData.jtStrands) return g.userData.jtStrands;
  const n = g.attributes.position.count, up = [], lo = [];
  for (let i = 0; i < n; i++) {
    const b = boneOf(mesh, i)?.name;
    mesh.getVertexPosition(i, _v);
    if (b === 'head') up.push([i, _v.x, _v.y, _v.z]);
    else if (b === 'jaw') lo.push([i, _v.x, _v.y, _v.z]);
  }
  const pairs = [];
  if (up.length && lo.length) {
    const z0 = Math.min(...up.map((p) => p[3])), z1 = Math.max(...up.map((p) => p[3]));
    for (const side of [-1, 1])
      for (const f of [0.22, 0.4, 0.58, 0.74]) {
        const zc = z0 + (z1 - z0) * f, w = (z1 - z0) * 0.08;
        const u = up.filter((p) => p[1] * side > 0 && Math.abs(p[3] - zc) < w).sort((a, b) => a[2] - b[2])[0];
        const l = lo.filter((p) => p[1] * side > 0 && Math.abs(p[3] - zc) < w * 1.5).sort((a, b) => b[2] - a[2])[0];
        if (u && l) pairs.push([u[0], l[0]]);
      }
  }
  return (g.userData.jtStrands = pairs);
}

export class Saliva {
  constructor(teethMesh, pairs, { Mesh, BufferGeometry, BufferAttribute, MeshStandardMaterial, DoubleSide }, guard, scene) {
    this.mesh = teethMesh;
    this.pairs = pairs;
    this.SEG = 10;
    const nv = pairs.length * (this.SEG + 1) * 2, idx = [];
    for (let s = 0; s < pairs.length; s++)
      for (let k = 0; k < this.SEG; k++) {
        const a = (s * (this.SEG + 1) + k) * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    this.geo = new BufferGeometry();
    this.geo.setAttribute('position', new BufferAttribute(new Float32Array(nv * 3), 3));
    this.geo.setIndex(idx);
    const mat = new MeshStandardMaterial({ color: 0xd9d4c8, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.38, emissive: 0x0f0d0b, side: DoubleSide, depthWrite: false });
    guard?.(mat);
    this.obj = new Mesh(this.geo, mat);
    this.obj.frustumCulled = false;
    this.obj.renderOrder = 4;
    this.obj.visible = false;
    this.obj.name = 'saliva';
    scene.add(this.obj);
    this.state = pairs.map(() => ({ alive: false, chosen: false, snap: 0, ph: Math.random() * 6 }));
    this.t = 0;
    this._a = new Vector3();
    this._b = new Vector3();
    this._p = new Vector3();
    this._s = new Vector3();
    this._c = new Vector3();
    this._d = new Vector3();
  }

  update(dt, roaring, camPos, scale, heading, gap) {
    this.t += dt;
    if (!roaring && !this.was) return;
    if (roaring && !this.was) {
      // A few neighbouring tips briefly carry a film. Each thread breaks
      // once on the opening stroke and stays broken through the return.
      const side = this.pairs.length / 2;
      const first = Math.floor(Math.random() * side), other = Math.floor(Math.random() * side);
      this.state.forEach((st, i) => {
        const pick = i < side ? first : other;
        st.chosen = i % side === pick || i % side === (pick + 2) % side && Math.random() < 0.45;
        st.snap = 0.415 + Math.random() * 0.16;
      });
    }
    const pos = this.geo.attributes.position.array, S = this.SEG;
    const fx = Math.sin(heading), fz = Math.cos(heading);
    let any = false;
    this.pairs.forEach(([ui, li], s) => {
      const st = this.state[s];
      if (!roaring || gap >= st.snap) st.chosen = false;
      const start = 0.34 - (s % 4) * 0.032;
      st.alive = st.chosen && gap > start;
      const base = (s * (S + 1)) * 2 * 3;
      if (!st.alive) {
        pos.fill(0, base, base + (S + 1) * 6);
        return;
      }
      any = true;
      const a = worldPoint(this.mesh, ui, this._a), b = worldPoint(this.mesh, li, this._b);
      const L = a.distanceTo(b);
      const stretch = (gap - start) / (st.snap - start);
      const sag = L * (0.123 + 0.04 * Math.sin(this.t * 3 + st.ph));
      const w = 0.005 * scale * Math.min(1, stretch * 6) * Math.sqrt(1 - stretch);
      const tan = this._s.subVectors(b, a).normalize();
      for (let k = 0; k <= S; k++) {
        const t = k / S, p = this._p.lerpVectors(a, b, t);
        // slack: the strand bows down, forward and out to its side of the mouth, and sways
        const bow = 4 * t * (1 - t), lat = s < this.pairs.length / 2 ? -1 : 1;
        p.y -= sag * 0.35 * bow;
        p.x += (fx * 0.55 + fz * lat * 0.35) * sag * bow;
        p.z += (fz * 0.55 - fx * lat * 0.35) * sag * bow;
        p.x += Math.sin(this.t * 2.3 + st.ph + t * 3) * L * 0.024 * bow;
        // a flat ribbon turned to face the camera, thinnest in the middle
        const side = this._d.copy(tan).cross(this._c.copy(camPos).sub(p).normalize()).normalize();
        const ww = w * (0.25 + 0.75 * Math.abs(2 * t - 1) ** 1.5);
        const o = base + k * 6;
        pos[o] = p.x - side.x * ww;
        pos[o + 1] = p.y - side.y * ww;
        pos[o + 2] = p.z - side.z * ww;
        pos[o + 3] = p.x + side.x * ww;
        pos[o + 4] = p.y + side.y * ww;
        pos[o + 5] = p.z + side.z * ww;
      }
    });
    this.was = roaring;
    this.obj.visible = any;
    if (any) this.geo.attributes.position.needsUpdate = true;
  }
}
