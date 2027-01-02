import * as THREE from 'three';
import type {Channel} from './PoseInterpolation';
import {Tongue} from './Tongue';
import {voronoiChunk} from './ScaleShader';
import {foliageUniforms} from './Foliage';
import {plantLightStrength} from './DesertPlants';
import {gunzip, unpackMesh} from './MeshFile';
import {inMouth, mouthLining, spansMouth} from './Mouth';
import {makeLids} from './Eyelids';
import {beardChunk, beardMove, beardShadow} from './Beard';

export interface LizardLimbData {
  kind: 'front' | 'hind'; side: number;
  bones: {upper: number; lower: number; hand: number; digits: number[]};
  root: number[]; mid: number[]; wrist: number[]; palm: number[]; forward: number[];
  upperLength: number; lowerLength: number; plane: number[];
  digits: {base: number[]; dir: number[]; length: number; tip: number[]}[];
}
export interface LizardData {
  file: string; vertexCount: number; indexCount: number; offsets: Record<string, number>;
  bones: {name: string; origin: number[]; axes: number[][]}[];
  limbs: LizardLimbData[];
  eye: {radius: number; centre: number[]; axis: number[]};
  nostril?: number[];
  hingeX: number; mouth: number[][];
  spine: {name: string; x: number; y: number}[];
  profile: number[][];
}

/**
 * Colour morphs (linear RGB): base, light, dark, mid, belly, orange, cream, claw.
 * Normal is the wild sandy-gold; red and citrus are the selectively bred
 * colours; hypo (hypomelanistic) is pale with clear claws.
 */
export const MORPHS: Record<string, [number, number, number][]> = {
  // (sandy tan to grey-brown with dark brown blotches, cream spines and pale limbs, as
  // in photographs; under the warm basking lamp a saturated base reads plain orange)
  normal: [[0.29, 0.195, 0.1], [0.5, 0.38, 0.22], [0.07, 0.046, 0.027], [0.17, 0.112, 0.062], [0.58, 0.5, 0.37], [0.5, 0.24, 0.07], [0.62, 0.54, 0.4], [0.018, 0.015, 0.013]],
  red: [[0.42, 0.11, 0.03], [0.62, 0.25, 0.07], [0.12, 0.03, 0.012], [0.28, 0.07, 0.025], [0.62, 0.42, 0.26], [0.72, 0.12, 0.02], [0.66, 0.48, 0.3], [0.02, 0.014, 0.012]],
  citrus: [[0.5, 0.33, 0.04], [0.68, 0.52, 0.1], [0.16, 0.1, 0.02], [0.34, 0.2, 0.04], [0.66, 0.56, 0.3], [0.7, 0.38, 0.03], [0.7, 0.6, 0.36], [0.03, 0.022, 0.015]],
  hypo: [[0.5, 0.38, 0.22], [0.7, 0.58, 0.38], [0.28, 0.19, 0.1], [0.42, 0.3, 0.17], [0.72, 0.64, 0.5], [0.66, 0.36, 0.14], [0.76, 0.68, 0.54], [0.5, 0.45, 0.38]],
};

/** 30.5 sculpt units × .016 m gives an approximately 49 cm adult, including tail. */
export const LIZARD_SCALE = 0.016;

function irisTexture(): THREE.DataTexture {
  const W = 256, H = 256;
  const data = new Uint8Array(W * H * 4);
  const rnd = (i: number) => {const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x);};
  const fibre = new Float32Array(W);
  for (let i = 0; i < W; i++) fibre[i] = 0.6 * rnd(i) + 0.4 * rnd(Math.floor(i / 3) + 999);
  for (let y = 0; y < H; y++) {
    const theta = ((H - 1 - y) / (H - 1)) * Math.PI; // 0 = centre of the pupil (+Y pole)
    for (let x = 0; x < W; x++) {
      const f = fibre[x] * 0.7 + fibre[(x + 1) % W] * 0.3;
      // Pogona's eye: a round black pupil ringed with gold, in a dark bronze-brown
      // iris with radial fibres and flecks, and a near-black limbus (a bright
      // yellow iris all over reads as a cartoon's)
      let r: number, g: number, b: number;
      const fleck = rnd(x * 7 + Math.floor(theta * 40) * 131) > 0.93 ? 0.6 : 1;
      if (theta < 0.29) {r = 3; g = 2; b = 2;}
      else if (theta < 0.36) {const t = (theta - 0.29) / 0.07; r = 226 - 60 * t; g = 168 - 62 * t; b = 72 - 38 * t;}
      else if (theta < 1.0) {
        const t = (theta - 0.36) / 0.64;
        r = (132 - 66 * t + 34 * (f - 0.5)) * fleck; g = (78 - 44 * t + 20 * (f - 0.5)) * fleck; b = (30 - 16 * t + 8 * (f - 0.5)) * fleck;
      } else if (theta < 1.14) {const t = (theta - 1.0) / 0.14; r = 66 - 50 * t; g = 34 - 24 * t; b = 14 - 8 * t;}
      else {r = 14; g = 10; b = 8;}
      const i = (y * W + x) * 4;
      data[i] = r; data[i + 1] = g; data[i + 2] = b; data[i + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, W, H);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}


export interface SkinUniforms {
  uProfile: {value: THREE.DataTexture};
  uDisplay: {value: number};
  /** -1 pale (hot) .. 0 .. 1 dark (cold): melanophores spreading to soak up heat. */
  uTone: {value: number};
  /** 0..1 the beard blackens under stress, without being puffed. */
  uBeardDark: {value: number};
  /** 0..1 the lips are apart, and light falls on their inner side. */
  uPart: {value: number};
  uPal: {value: THREE.Color[]};
  uWet: {value: number};
  /** Which parts are wet (see WetSkin): above, below, and drops on them; a single dry texel while none is. */
  /** Where it is wet (see WetSkin); without a picture it is dry. */ uWetMap: {value: THREE.Texture | null}; uWetPlace: {value: THREE.Vector4};
  uDust: {value: number};
  uScaleMeters: {value: number};
  uScaleDir: {value: THREE.Vector3[]};
  uEye: {value: THREE.Vector3};
  uNostril: {value: THREE.Vector3};
}

function skinMaterial(profileTex: THREE.DataTexture, scaleDirs: THREE.Vector3[], eye: THREE.Vector3, nostril: THREE.Vector3): {material: THREE.MeshPhysicalMaterial; uniforms: SkinUniforms} {
  const material = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.6, metalness: 0,
    sheen: 0.15, sheenRoughness: 0.6, sheenColor: new THREE.Color(0.5, 0.4, 0.3),
    specularIntensity: 0.55,
  });
  const uniforms: SkinUniforms = {
    uProfile: {value: profileTex}, uDisplay: {value: 0}, uTone: {value: 0}, uBeardDark: {value: 0}, uPart: {value: 0}, uPal: {value: MORPHS.normal.map((c) => new THREE.Color(...c))}, uWet: {value: 0}, uWetMap: {value: null}, uWetPlace: {value: new THREE.Vector4(0, 0, 1, 1)}, uDust: {value: 0.08},
    uScaleMeters: {value: LIZARD_SCALE},
    uScaleDir: {value: scaleDirs},
    uEye: {value: eye},
    uNostril: {value: nostril},
  };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    // the lamp's direction and colour (shared with the plants) for light glowing through thin skin
    shader.uniforms.uKeyDirView = foliageUniforms.uKeyDirView;
    shader.uniforms.uKeyColor = foliageUniforms.uKeyColor; shader.uniforms.uLamp = plantLightStrength; // (nothing glows once the lamps are off)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
attribute vec4 aux;
uniform vec3 uScaleDir[${scaleDirs.length}];
varying vec3 vRest; varying vec3 vRestN; varying vec4 vAux; varying mat3 vSkinN; varying vec3 vScaleDir; varying float vScaleK; varying vec3 vPuffN;${beardChunk}`)
      .replace('#include <skinnormal_vertex>', `#include <skinnormal_vertex>
#ifdef USE_SKINNING
  vSkinN = normalMatrix * mat3(skinMatrix);
#else
  vSkinN = normalMatrix;
#endif`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vRest = position; vRestN = normal; vAux = aux; vPuffN = vec3(0.0);
if (uDisplay > 0.002 && position.x > 7.9 && position.x < 12.0 && abs(position.z) < 2.7) {
  ${beardMove}
  // The skin now faces where its neighbours on both sides have gone.
  vec3 bn = normalize(normal), bt = normalize(abs(bn.x) < 0.8 ? cross(bn, vec3(1.0, 0.0, 0.0)) : cross(bn, vec3(0.0, 1.0, 0.0))), bb = cross(bn, bt);
  float bs = beardSpine(aux);
  vec3 turned = cross(beardPuff(position + bt * 0.03, bs) - beardPuff(position - bt * 0.03, bs), beardPuff(position + bb * 0.03, bs) - beardPuff(position - bb * 0.03, bs));
  vPuffN = (normalize(turned) - bn) * (1.0 - aux.z);
}
#ifdef USE_SKINNING
// the way the scales point (towards the free edges): down the limbs, back along the body
vScaleDir = uScaleDir[int(skinIndex.x)] * skinWeight.x + uScaleDir[int(skinIndex.y)] * skinWeight.y + uScaleDir[int(skinIndex.z)] * skinWeight.z + uScaleDir[int(skinIndex.w)] * skinWeight.w;
// how much one bone has this skin to itself (its scales point one way)
vScaleK = max(max(skinWeight.x, skinWeight.y), max(skinWeight.z, skinWeight.w));
#else
vScaleDir = vec3(-1.0, 0.0, 0.0);
vScaleK = 1.0;
#endif`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
uniform vec3 uKeyDirView; uniform vec3 uKeyColor; uniform float uLamp; uniform vec3 uNostril;
uniform sampler2D uProfile; uniform vec3 uEye; uniform float uDisplay; varying vec3 vPuffN; uniform float uTone; uniform float uBeardDark; uniform float uPart; uniform vec3 uPal[8]; uniform float uWet; uniform sampler2D uWetMap; uniform vec4 uWetPlace; uniform float uDust; uniform float uScaleMeters;
varying vec3 vRest; varying vec3 vRestN; varying vec4 vAux; varying mat3 vSkinN; varying vec3 vScaleDir; varying float vScaleK;
${voronoiChunk}
float lzNoise(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  float n000 = lzHash1(i), n100 = lzHash1(i+vec3(1,0,0)), n010 = lzHash1(i+vec3(0,1,0)), n110 = lzHash1(i+vec3(1,1,0));
  float n001 = lzHash1(i+vec3(0,0,1)), n101 = lzHash1(i+vec3(1,0,1)), n011 = lzHash1(i+vec3(0,1,1)), n111 = lzHash1(i+vec3(1,1,1));
  return mix(mix(mix(n000,n100,f.x), mix(n010,n110,f.x), f.y), mix(mix(n001,n101,f.x), mix(n011,n111,f.x), f.y), f.z);
}
// Distance to the nearest of a cloud of drops, and which one it is; g points away from it.
vec2 lzDrop(vec3 p, out vec3 g){
  vec3 ip = floor(p), fp = fract(p), m = vec3(0.0); float md = 8.0;
  for(int k=-1;k<=1;k++) for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){
    vec3 c = vec3(float(i), float(j), float(k)), r = fp - c - 0.5 - (lzHash3(ip + c) - 0.5) * 0.85;
    float d = dot(r, r); if(d < md){ md = d; g = r; m = ip + c; }
  }
  md = sqrt(md); g /= max(md, 1e-4); return vec2(md, lzHash1(m));
}
float lzFbm(vec3 p){ return 0.55*lzNoise(p) + 0.3*lzNoise(p*2.03+7.1) + 0.15*lzNoise(p*4.1+3.3); }
// A scale of the trunk, limbs and tail: its height, slope (per cm), cell, and how far along it this is.
void lzBodyScale(vec3 P, vec3 sdir, float freq, float elong, float limb, float headK, float keelK, float overlap, out float sH, out vec3 sGrad, out vec3 vc, out float alongS){
vec3 sp = P * freq;
sp += sdir * dot(sp, sdir) * (elong - 1.0);
vec3 vg1, vgb;
// (limb scales lie in fairly regular diagonal rows; the body's are more irregular)
vc = lzVoronoi(sp, mix(mix(0.55, 0.3, limb), 0.9, headK), vg1, vgb);
vec3 rel = vg1 * vc.x; // from the scale's centre to here, in cell units
alongS = dot(rel, sdir);
float ew = mix(0.12, 0.3, headK);
float et = clamp(vc.y / ew, 0.0, 1.0);
float edgeS = et * et * (3.0 - 2.0 * et);
vec3 gEdge = vgb * (6.0 * et * (1.0 - et) / ew);
// imbricate scales rise toward their free edge and drop onto the next one
float rampR = 0.5 + alongS * 1.15;
float ramp = clamp(rampR, 0.0, 1.0);
vec3 gRamp = sdir * (rampR > 0.0 && rampR < 1.0 ? 1.15 : 0.0);
float dk = mix(1.3, 2.2, headK); // granular beads are round
float domeS = 1.0 - clamp(vc.x * vc.x * dk, 0.0, 1.0);
vec3 gDome = vg1 * (vc.x * vc.x * dk < 1.0 ? -2.0 * dk * vc.x : 0.0);
vec3 perp = rel - sdir * alongS;
float keelG = keelK * exp(-dot(perp, perp) / 0.0144) * smoothstep(-0.45, 0.25, alongS);
vec3 gKeel = perp * (-2.0 / 0.0144) * keelG;
float M = mix(domeS, ramp * 0.8 + 0.2 * domeS, overlap);
vec3 gM = mix(gDome, gRamp * 0.8 + gDome * 0.2, overlap);
sH = edgeS * (M + keelG);
sGrad = gEdge * (M + keelG) + edgeS * (gM + gKeel);
// back from scale space to the body (cm)
sGrad = freq * (sGrad + (elong - 1.0) * sdir * dot(sdir, sGrad));
}
// Salt and pepper: here and there a dark scale and a pale one.
float lzSalt(float id){ float a = fract(id * 17.31); return a < 0.07 ? -0.4 : (a > 0.92 ? 0.3 : 0.0); }
// The head's plates: largest on the snout, smaller towards the nape, flat and in rows
// above the lips, and small in rings around the eye. Gives how many there are to a cm.
float lzHeadPlates(vec3 P, vec3 eye, out float h, out vec3 grad, out vec3 c){
  vec3 fromEye = P - vec3(eye.x, eye.y, sign(P.z) * eye.z); float er2 = dot(fromEye, fromEye) / 0.30, ek = max(0.0, exp(-er2) - 0.045) * 2.1;
  vec3 hp = P + fromEye * ek;
  float hx = hp.x - 10.5, ht = clamp(hx / 1.9, 0.0, 1.0), hf = 12.6 - 7.0 * ht, hd = hx > 0.0 && hx < 1.9 ? -7.0 / 1.9 : 0.0, low = hp.y < 2.72 ? 1.5 : 1.0;
  float ax = clamp(hx, 0.0, 1.9), hu = 12.6 * min(hx, 0.0) + 12.6 * ax - 1.8421 * ax * ax + 5.6 * max(hx - 1.9, 0.0), hy = (hp.y - 2.72) * low;
  const mat3 turn = mat3(0.80, 0.36, -0.48, 0.0, 0.80, 0.60, 0.60, -0.48, 0.64);
  vec3 g1, gb; c = lzPlates(turn * vec3(hu, hy * hf, hp.z * hf) + 31.7, 0.46, g1, gb);
  float ht1 = clamp(c.y / 0.115, 0.0, 1.0), wall = ht1 * (2.0 - ht1), top = 1.0 - 0.75 * c.x * c.x;
  vec3 g = (gb * (2.0 * (1.0 - ht1) / 0.115) * top - wall * 1.5 * c.x * g1) * turn;
  // back through the map to the body
  vec3 gp = vec3(hf * g.x + hd * (hy * g.y + hp.z * g.z), hf * low * g.y, hf * g.z);
  gp = gp * (1.0 + ek) - fromEye * dot(fromEye, gp) * (2.0 / 0.30) * (ek + 0.0945) * step(0.0001, ek);
  h = wall * top; grad = gp * 0.55; return hf * low * (1.0 + ek);
}
// What colour a plate is: brown, yellow, orange, and how light.
vec4 lzPlateTone(float id){ float a = fract(id * 31.7); return vec4(step(a, 0.22), step(0.74, a), step(0.6, fract(id * 11.3)), id); }
vec4 lzProfile(float x){ float u = ((clamp(x, -17.2, 13.3) + 17.2) / 0.5 + 0.5) / 62.0; return texture2D(uProfile, vec2(u, 0.5)); }
`)
      .replace('#include <color_fragment>', `#include <color_fragment>
vec3 P = vRest;
vec4 pr = lzProfile(P.x);
float yn = (P.y - pr.w) / (P.y > pr.w ? pr.y : pr.z);
float zn = abs(P.z) / max(pr.x, 0.05);
// (a 4-norm: the loft's cross-sections are superellipses, boxy at the crown)
float onLoft = 1.0 - smoothstep(1.05, 1.3, pow(pow(zn, 4.0) + pow(abs(yn), 4.0), 0.25));
vec3 nR = normalize(vRestN);
float up = mix(smoothstep(-0.35, 0.65, nR.y), smoothstep(-0.25, 0.55, yn), onLoft);
float belly = mix((1.0 - smoothstep(-0.8, -0.2, nR.y)), (1.0 - smoothstep(-0.75, -0.25, yn)) * (1.0 - smoothstep(-0.6, -0.1, nR.y)), onLoft);
float headW = smoothstep(9.2, 9.8, P.x);
float tailW = (1.0 - smoothstep(-1.6, -0.3, P.x));
// --- scales: one field whose size, shape and overlap follow the body ---
// Limbs and tail carry large keeled scales overlapping toward the toes and the
// tail tip; the belly small smooth overlapping ones; the head fine granular
// beads; the lips a row of rectangular plates.
vec3 sdir = normalize(vScaleDir + vec3(1e-4));
float clawK = smoothstep(0.25, 0.6, vAux.y);
float limb = (1.0 - onLoft) * (1.0 - clawK) * (1.0 - smoothstep(9.0, 9.4, P.x));
float headK = headW * (1.0 - limb); // granular beads all over the head, jaw and throat
float freq = mix(12.5, 10.0, belly);
// (a limb's scales are small and overlap like roof tiles: drawn larger, they read as
// a tortoise's cobbles)
freq = mix(freq, 8.6, limb);
freq = mix(freq, 8.4, tailW * (1.0 - limb));
freq = mix(freq, 15.0, headK);
float elong = mix(0.85, 0.66, max(limb, tailW));
elong = mix(elong, 0.7, belly);
elong = mix(elong, 1.0, headK);
// (where bones share the skin the scales' direction turns within a few
// millimetres, and stretching along it would squeeze the cells into streaks)
elong = mix(1.0, elong, smoothstep(0.6, 0.9, vScaleK));
float keelK = mix(0.25, 0.8, max(limb, tailW)) * (1.0 - belly) * (1.0 - headK);
float overlap = mix(0.7, 1.0, max(limb, max(tailW, belly))) * (1.0 - headK);
// Seen aslant a pixel is a long thin strip over many scales: then several places along
// the strip are looked at, those that face the eye counting most, as the front of each
// scale hides the back of the one before. (Else the skin turns smooth towards its outline.)
vec3 stepX = dFdx(P), stepY = dFdy(P), toEye = normalize(normalize(vViewPosition) * vSkinN);
float jxx = dot(stepX, stepX), jyy = dot(stepY, stepY), jxy = dot(stepX, stepY), half2 = 0.5 * (jxx - jyy), l1 = 0.5 * (jxx + jyy) + sqrt(half2 * half2 + jxy * jxy);
vec2 way = jxx > jyy ? vec2(l1 - jyy, jxy) : vec2(jxy, l1 - jxx);
vec3 strip = stepX * way.x + stepY * way.y; l1 = sqrt(l1); strip *= l1 / max(length(strip), 1e-6);
float across = sqrt(max(jxx + jyy - l1 * l1, 0.0));
float sH, alongS; vec3 sGrad, sCell;
lzBodyScale(P, sdir, freq, elong, limb, headK, keelK, overlap, sH, sGrad, sCell, alongS);
float bodyPix = length(fwidth(P)) * freq, salt = lzSalt(sCell.z);
if (headK < 0.999 && onLoft > 0.01 && bodyPix > 0.6 && across * freq < 0.9) {
  float taps = clamp(ceil(l1 * freq * 2.2), 1.0, 5.0);
  if (taps > 1.5) {
    float h1, a1, sum = 0.0, h0 = 0.0, a0 = 0.0, s0 = 0.0; vec3 g1, c1, gg = vec3(0.0), cc = vec3(0.0);
    for (int k = 0; k < 5; k++) {
      if (float(k) >= taps) break;
      lzBodyScale(P + strip * ((float(k) + 0.5) / taps - 0.5), sdir, freq, elong, limb, headK, keelK, overlap, h1, g1, c1, a1);
      vec3 tilt = g1 * 0.011; float w = max(0.04, dot(normalize(nR - (tilt - dot(tilt, nR) * nR)), toEye)) * (0.35 + 0.65 * h1);
      sum += w; h0 += w * h1; a0 += w * a1; gg += w * g1; cc += w * c1; s0 += w * lzSalt(c1.z);
    }
    sH = h0 / sum; alongS = a0 / sum; sGrad = gg / sum; sCell = cc / sum; salt = s0 / sum;
    bodyPix = max(across, l1 / taps) * 1.42 * freq;
  }
}
// The head wears plates of its own.
float headF = 15.0, headPix = 0.0;
vec4 tone = vec4(0.0);
if (headK > 0.001) {
  float hh; vec3 hg, hc;
  headF = lzHeadPlates(P, uEye, hh, hg, hc);
  float taps = clamp(ceil(l1 * headF * 2.6), 1.0, 7.0);
  if (taps < 1.5) tone = lzPlateTone(hc.z);
  else {
    vec3 g1, c1; float h1, sum = 0.0; hh = 0.0; hg = vec3(0.0); float amp1 = 0.0165;
    for (int k = 0; k < 7; k++) {
      if (float(k) >= taps) break;
      lzHeadPlates(P + strip * ((float(k) + 0.5) / taps - 0.5), uEye, h1, g1, c1);
      vec3 tilt = g1 * amp1; float w = max(0.04, dot(normalize(nR - (tilt - dot(tilt, nR) * nR)), toEye)); w *= 0.35 + 0.65 * h1;
      sum += w; hh += w * h1; hg += w * g1; tone += w * lzPlateTone(c1.z);
    }
    hh /= sum; hg /= sum; tone /= sum;
  }
  sH = mix(sH, hh, headK); sGrad = mix(sGrad, hg, headK); if (headK > 0.5) sCell = hc;
  headPix = max(across, l1 / taps) * 1.42;
}
// aux.w: 0 skin, 0.02..0.45 a tubercle (base..tip), 0.55..1 a spine (base..tip)
float isSpike = step(0.5, vAux.w);
float isTuber = step(0.005, vAux.w) * (1.0 - isSpike);
float spikeT = isSpike > 0.5 ? (vAux.w - 0.55) / 0.45 : (vAux.w - 0.02) / 0.43;
float pix = mix(bodyPix, headPix * headF, headK);
float detail = (1.0 - smoothstep(0.5, 1.6, pix)) * (1.0 - max(isSpike, isTuber) * smoothstep(0.02, 0.15, spikeT));
// the mouth line and the labial plates either side of it
float mY = pr.w - 0.04 - 0.24 * (1.0 - smoothstep(10.0, 12.7, P.x)) + 0.1 * exp(-(((P.x - 10.3) / 0.45) * ((P.x - 10.3) / 0.45)));
float dyM = P.y - mY;
float lipW = dyM > 0.0 ? 0.12 : 0.13;
float lipBand = headW * max(smoothstep(0.8, 0.93, zn), smoothstep(12.25, 12.4, P.x)) * smoothstep(0.02, 0.04, abs(dyM)) * (1.0 - smoothstep(lipW - 0.03, lipW, abs(dyM))) * smoothstep(10.2, 10.45, P.x);
// (counted along the lip, round the front of the snout, where one stands in the middle)
float lipS = (12.6 - P.x + abs(P.z)) * 6.4 + 0.5, lc = fract(lipS) - 0.5, lipE = clamp((0.5 - abs(lc)) / 0.16, 0.0, 1.0);
float plate = lipE * (2.0 - lipE), lipV = clamp((abs(dyM) - 0.02) / lipW, 0.0, 1.0) * 2.0 - 1.0, lipT = 1.0 - 0.35 * lipV * lipV;
sH = mix(sH, plate * lipT, lipBand);
sGrad = mix(sGrad, vec3(-1.0, 0.0, sign(P.z)) * (-sign(lc) * 2.0 * (1.0 - lipE) / 0.16 * 6.4 * 0.45 * lipT) + vec3(0.0, -sign(dyM) * 1.4 * lipV / lipW * plate * 0.45, 0.0), lipBand);
if (lipBand > 0.5) sCell = vec3(abs(lc), 0.0, lzHash1(vec3(floor(lipS), sign(P.z), sign(dyM))));
// the ear: a deep, dark opening behind the corner of the mouth
vec3 earC = vec3(9.92, pr.w + 0.04, sign(P.z) * (pr.x + 0.02));
float earD = length((P - earC) / vec3(0.2, 0.27, 0.24));
float ear = (1.0 - smoothstep(0.75, 1.15, earD)) * smoothstep(9.4, 9.7, P.x) * (1.0 - smoothstep(10.3, 10.5, P.x));
// --- colour pattern (linear): Pogona vitticeps, sandy tan with dark reticulated blotches ---
// the palette comes from the colour morph (normal, red, citrus, hypo)
vec3 cBase = uPal[0], cLight = uPal[1], cDark = uPal[2], cMid = uPal[3], cBelly = uPal[4], cOrange = uPal[5], cCream = uPal[6];
float mott = lzFbm(P * 0.9 + vec3(2.0, 0.0, 5.0));
vec3 col = cBase * (0.86 + 0.28 * mott);
float torso = smoothstep(-0.2, 0.8, P.x) * (1.0 - smoothstep(8.4, 9.3, P.x));
float back = up * torso;
// Dorsal pattern of Pogona vitticeps: a pale vertebral stripe flanked by two
// rows of irregular dark blotches, pale dorsolateral stripes, and reticulated
// darker flanks; the whole back a shade browner than the face.
vec3 g0, g1;
float edgeN = (lzFbm(P * 2.6) - 0.5) * 0.55;
col = mix(col, mix(cBase, cMid, 0.45), back * 0.55);
float midline = 1.0 - smoothstep(0.06, 0.16, zn + edgeN * 0.08);
// paravertebral blotches: a row each side, roughly every 0.9 cm along the body
float rowBand = smoothstep(0.1, 0.2, zn + edgeN * 0.1) * (1.0 - smoothstep(0.6, 0.78, zn + edgeN * 0.12));
float along = sin(P.x * 6.2 + sign(P.z) * 0.9 + edgeN * 5.0 + mott * 2.5 + lzNoise(P * vec3(0.8, 1.0, 4.0)) * 2.0);
float breakup = smoothstep(0.32, 0.58, lzFbm(P * vec3(1.7, 2.4, 3.2) + vec3(9.0)));
float blotch = smoothstep(-0.25, 0.45, along) * rowBand * mix(0.35, 1.0, breakup);
col = mix(col, cDark, blotch * back * 0.95);
// blotch rims a little darker still, interiors broken by pale scales
col = mix(col, cLight * 0.9, back * blotch * smoothstep(0.75, 0.95, lzNoise(P * 9.0)) * 0.35);
col = mix(col, cLight, midline * back * 0.55);
// dorsolateral pale stripe with dark spots below it
float dl = exp(-(((zn - 0.7 + edgeN * 0.08) / 0.06) * ((zn - 0.7 + edgeN * 0.08) / 0.06)));
col = mix(col, cLight, dl * back * 0.45);
// flanks: dark reticulum with pale spots, under the fringe
float flank = smoothstep(0.62, 0.85, zn) * onLoft * torso * smoothstep(-0.7, 0.3, yn) * (1.0 - belly);
vec3 fb = lzVoronoi(vec3(P.x * 2.4, P.y * 2.4, P.z * 0.6), 0.85, g0, g1);
float net = 1.0 - smoothstep(0.04, 0.12, fb.y);
col = mix(col, cMid * 0.8, flank * 0.55);
col = mix(col, cDark, flank * net * 0.7);
col = mix(col, cLight, flank * (1.0 - smoothstep(0.12, 0.24, fb.x)) * step(0.5, fb.z) * 0.55);
// the neck and nape: dark lateral bars behind the head
float nape = smoothstep(7.8, 8.4, P.x) * (1.0 - smoothstep(9.2, 9.6, P.x)) * up;
col = mix(col, cDark * 1.3, nape * smoothstep(0.2, 0.6, sin(P.x * 9.0 + 1.0)) * smoothstep(0.3, 0.6, zn) * 0.6);
// fine dark speckling everywhere above
float speck = smoothstep(0.72, 0.88, lzNoise(P * 8.5 + 3.0));
col = mix(col, cDark * 1.4, speck * up * 0.4);
// tail: dark bands that fade toward the tip, speckled
// (bold dark and pale rings in photographs, running nearly to the tip)
float tb = smoothstep(0.1, 0.45, sin(P.x * 2.7 + mott * 1.4));
float tailUp = tailW * mix(0.45, 1.0, up);
col = mix(col, mix(col, cMid, 0.5), tailUp * 0.4);
col = mix(col, cDark * 1.4, tb * tailUp * 0.82 * smoothstep(-17.0, -11.0, P.x));
col = mix(col, cLight, (1.0 - tb) * tailUp * 0.3);
// head: orange flush on the jowls, the beard's base and around the eyes
float jowl = smoothstep(8.9, 9.5, P.x) * (1.0 - smoothstep(10.9, 11.6, P.x)) * smoothstep(0.5, 0.9, zn) * (1.0 - belly * 0.5);
col = mix(col, cOrange, jowl * 0.65);
// the crown: browner, mottled, with darker scales among the pale ones
float crownM = smoothstep(0.42, 0.62, lzFbm(P * 3.6 + vec3(5.0)));
col = mix(col, mix(cMid, cBase, 0.25), headW * up * (0.45 + 0.5 * crownM) * (1.0 - jowl));
vec3 eyeC = vec3(uEye.x, uEye.y, sign(P.z) * uEye.z);
float eyeD = length(P - eyeC);
float eyeRing = exp(-((eyeD / 0.6) * (eyeD / 0.6))) * headW;
col = mix(col, cOrange * 1.1, eyeRing * 0.55);
// the scaly turret around the eye: darker orange-brown
col = mix(col, vec3(0.2, 0.085, 0.025), (1.0 - smoothstep(0.3, 0.42, eyeD)) * headW * 0.6);
// dark stripe from the eye back to the ear
float streak = headW * exp(-(((P.y - (pr.w + 0.2 + (P.x - 10.75) * 0.12)) / 0.12) * ((P.y - (pr.w + 0.2 + (P.x - 10.75) * 0.12)) / 0.12))) * smoothstep(9.75, 10.3, P.x) * (1.0 - smoothstep(10.75, 11.1, P.x)) * smoothstep(0.6, 0.95, zn);
col = mix(col, cDark, streak * 0.6);
// head top: finer, warmer
col = mix(col, col * vec3(1.05, 0.95, 0.85), headW * up * 0.5);
// pale lips and labial scales
col = mix(col, cCream * (0.78 + 0.22 * plate), lipBand * 0.42);
// cream belly, faint grey barring
col = mix(col, cBelly * (0.9 + 0.2 * mott) * (1.0 - 0.12 * smoothstep(0.4, 0.9, sin(P.x * 2.2))), belly);
// beard: orange-tan
float beard = smoothstep(8.7, 9.3, P.x) * (1.0 - smoothstep(10.8, 11.3, P.x)) * (1.0 - smoothstep(-0.6, -0.15, yn));
// Darkened, it reaches from just below the lips to the front of the chest, and
// its scales turn one after the other.
float beardWide = smoothstep(8.2, 9.0, P.x) * (1.0 - smoothstep(11.2, 11.75, P.x)) * (1.0 - limb) * (1.0 - smoothstep(-0.1, 0.16, P.y - mix(2.62, 2.16, smoothstep(9.9, 10.7, P.x)) + 0.25 * (mott - 0.5)));
float beardBlack = clamp(uBeardDark * 1.45 - 0.45 * fract(sCell.z * 7.7), 0.0, 1.0);
vec3 cBeard = mix(cMid * 1.5, cBelly * 0.75, 0.4);
col = mix(col, cBeard, beard * 0.6);
beardBlack *= max(beard, beardWide);
col = mix(col, vec3(0.013, 0.012, 0.012), beardBlack * 0.97);
// limbs: tan with darker blotches and banding
col = mix(col, mix(col, cMid, 0.4), limb * up * 0.6);
col = mix(col, cDark * 1.4, limb * smoothstep(0.25, 0.75, sin((P.y + P.x * 0.4) * 5.0 + mott * 3.0)) * up * 0.6);
// the nostrils: small dark openings near the tip of the snout
vec3 nosV = (P - vec3(uNostril.x, uNostril.y, sign(P.z) * uNostril.z)) / vec3(0.075, 0.052, 0.07); float nosD = length(nosV);
float nostril = 1.0 - smoothstep(0.55, 0.95, nosD);
col = mix(col, vec3(0.02, 0.012, 0.01), nostril * 0.9);
// broad warm/cool drifts in hue, pale cream-tan legs, a duller tail, and scale-to-scale hue jitter
float hueN = lzFbm(P * 0.55 + vec3(11.0, 3.0, 7.0)) - 0.5;
col *= vec3(1.0 + 0.09 * hueN, 1.0 + 0.02 * hueN, 1.0 - 0.1 * hueN);
col = mix(col, mix(col, cLight * (0.85 + 0.3 * mott), 0.35), limb);
col = mix(col, vec3(dot(col, vec3(0.33))) * vec3(1.05, 1.0, 0.92), tailW * 0.18);
col *= mix(vec3(1.0), vec3(1.0 + 0.1 * (sCell.z - 0.5), 1.0, 1.0 - 0.14 * (sCell.z - 0.5)), detail);
// Thermoregulation: a cold dragon darkens its back to soak up heat, a hot one pales.
float toneK = (1.0 - belly) * (0.35 + 0.65 * up) * (1.0 - isSpike * 0.5);
col = mix(col, col * vec3(0.4, 0.37, 0.36), max(uTone, 0.0) * 0.8 * toneK);
col = mix(col, col * 1.28 + vec3(0.03, 0.022, 0.01), max(-uTone, 0.0) * 0.55 * toneK);
// Per-scale tint and crevices.
float tint = 0.93 + 0.14 * sCell.z;
// The plates of the head: here and there brown or yellow ones, each mottled in its middle and paler along its rim.
if (headK > 0.001) {
  float m2 = lzFbm(P * 13.0 + sCell.z * 9.0 * (1.0 - smoothstep(0.25, 0.6, headPix * headF))), rim = 1.0 - smoothstep(0.55, 1.0, sH);
  vec3 plateC = col * mix(vec3(1.0), vec3(1.0) - tone.x * vec3(0.28, 0.40, 0.50) + tone.y * vec3(0.22, 0.10, -0.14), 0.8);
  plateC = mix(plateC, cOrange * 1.15, (0.10 + 0.22 * tone.z) * (1.0 - 0.6 * lipBand));
  plateC *= 0.80 + 0.40 * m2; plateC = mix(plateC, cLight * 1.05, 0.20 * rim * smoothstep(0.35, 0.65, m2));
  col = mix(col, plateC, headK * detail * (1.0 - beardBlack)); tint = mix(tint, 0.93 + 0.14 * tone.w, headK * (1.0 - lipBand));
}
// salt-and-pepper: occasional dark and pale scales
tint *= 1.0 + mix(salt, 0.35 * lzSalt(sCell.z), headK);
col *= mix(1.0, tint, detail);
// keeled limb and tail scales: darker at the base, pale at the free tip, so a leg
// reads as a pinecone of overlapping scales
float tipK = smoothstep(-0.45, 0.45, alongS);
col *= mix(1.0, mix(0.68, 1.22, tipK), max(limb, tailW * (1.0 - belly)) * detail);
col *= mix(1.0, mix(0.84 + 0.16 * smoothstep(0.0, 0.6, sH), 0.83 + 0.26 * smoothstep(0.1, 0.9, sH), headK), detail);
// far away: the average of scale tops and darker crevices, plus fine mottling
col = mix(col, col * (0.8 + 0.12 * lzNoise(P * 9.0)), (1.0 - detail) * 0.9);
// Spines: horn the colour of the skin at the base, paling toward the tip, some
// paler than others (a uniform ivory reads as rows of white dots), and faintly
// amber where the very tip is thin
float spikePale = mix(0.3, 0.75, smoothstep(0.25, 0.75, lzNoise(P * 3.1 + 4.0)));
col = mix(col, mix(col * 1.25, cCream * 0.92, 0.6), isSpike * smoothstep(0.1, 0.75, spikeT) * spikePale * (1.0 - 0.8 * beardBlack));
// tubercles: dark brown over the back, where their rows make much of the pattern;
// elsewhere the skin's own colour, a little paler and worn at the tip
col = mix(col, col * 0.45, isTuber * back * smoothstep(0.1, 0.6, spikeT) * 0.75);
col = mix(col, col * 1.18 + vec3(0.02, 0.015, 0.008), isTuber * (1.0 - back) * smoothstep(0.4, 1.0, spikeT) * 0.6);
col = mix(col, vec3(0.42, 0.26, 0.12), isSpike * smoothstep(0.8, 1.0, spikeT) * 0.45 * (1.0 - 0.7 * beardBlack));
// the ear opening
col = mix(col, vec3(0.025, 0.016, 0.012), ear * 0.92);
// Claws and mouth.
vec3 claw = uPal[7];
col = mix(col, claw, smoothstep(0.25, 0.6, vAux.y));
col = mix(col, mix(vec3(0.13, 0.065, 0.05), vec3(0.62, 0.36, 0.29), uPart), vAux.z); // (gum: the line between the lips)
// The inner side of the lips, bare and pink; with the mouth shut they are lips like the rest.
float bare = uPart * smoothstep(0.02, 0.18, vAux.y) * step(10.6, vRest.x);
col = mix(col, vec3(0.62, 0.36, 0.29), bare);
// Dust on the dry skin.
vec3 wetHere = texture2D(uWetMap, (P.xz - uWetPlace.xy) / uWetPlace.zw).rgb;
// (what the light scales shed runs into the seams between them and stays there longest)
float wet = clamp(max(uWet, mix(wetHere.g, wetHere.r, smoothstep(-0.35, 0.05, nR.y))) * 1.35 - 0.35 * sH * detail * (1.0 - wetHere.r), 0.0, 1.0);
col = mix(col, vec3(0.45, 0.37, 0.27), uDust * up * (0.5 + 0.5 * lzNoise(P * 6.0)) * (1.0 - wet));
// Wet skin is darker and deeper in colour.
col = mix(col, col * col * 0.55 + col * vec3(0.52, 0.47, 0.43), wet * 0.85);
// Drops standing on the scales: here and there a large one among many small.
vec3 beadG = vec3(0.0); float bead = 0.0;
if (wetHere.b > 0.01 && nR.y > -0.5) {
  vec3 bg; vec2 size = vec2(5.2, 11.0);
  for (int k = 0; k < 2; k++) {
    float f = k == 0 ? size.x : size.y; vec2 b = lzDrop(P * f + 3.7 * float(k), bg);
    float r = 0.40 * fract(b.y * 7.31) * smoothstep(0.0, 0.25, wetHere.b * 1.3 - fract(b.y * 3.77)) + 0.0001;
    float in01 = b.x / r;
    if (in01 < 1.0 && r > 0.10) {float s = sqrt(1.0 - in01 * in01); bead = max(bead, smoothstep(0.0, 0.25, 1.0 - in01)); beadG = bg * in01 / max(s, 0.35) ;}
  }
  bead *= 1.0 - smoothstep(0.35, 0.9, length(fwidth(P)) * 9.0);
}
// A drop gathers the light on its far side and looks dark where the light comes in.
col *= 1.0 - 0.22 * bead;
diffuseColor.rgb = col;
`)
      .replace('#include <roughnessmap_fragment>', `
float roughnessFactor = mix(0.66, 0.5, smoothstep(0.3, 0.9, sH) * detail);
roughnessFactor = mix(roughnessFactor, 0.78, (1.0 - smoothstep(0.0, 0.25, sH)) * detail);
roughnessFactor = mix(roughnessFactor, 0.4, smoothstep(0.25, 0.6, vAux.y));
roughnessFactor = mix(roughnessFactor, mix(0.7, 0.3, uPart), vAux.z); roughnessFactor = mix(roughnessFactor, 0.3, bare);
roughnessFactor = mix(roughnessFactor, 0.48, isSpike);
roughnessFactor = mix(roughnessFactor, 0.55, isTuber);
roughnessFactor = mix(roughnessFactor, 0.24, wet * 0.85);
roughnessFactor = mix(roughnessFactor, 0.07, bead);
`)
      // (no shine comes out of a hole)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nfloat hole = max(nostril, ear * 0.8);\n#ifdef USE_SHEEN\nmaterial.sheenColor *= 1.0 - hole;\n#endif\nmaterial.specularColor *= 1.0 - hole;')
      .replace('#include <normal_fragment_maps>', `
{
  // bump from the scale height field's gradient (rest space, cm)
  vec3 nRest = normalize(vRestN + vPuffN);
  float amp = mix(0.011, 0.022, max(limb, tailW)) * mix(1.0, 0.7, belly * (1.0 - headK)) * mix(1.0, 1.5, headK) * mix(1.0, 0.8, lipBand);
  vec3 g = sGrad * amp * detail * (1.0 - clawK) * (1.0 - vAux.z) * (1.0 - bare) * (1.0 - ear);
  // Water lies level across the smallest scales and rounds up into drops.
  // A nostril is a hole in one smooth scale, with a raised rim that falls into it.
  g = mix(g, nosV / max(nosD, 0.01) * (0.38 - 0.65 * smoothstep(0.95, 1.35, nosD)), 1.0 - smoothstep(1.4, 1.75, nosD));
  g *= 1.0 - 0.35 * wet; g = mix(g, beadG * 0.9, bead);
  vec3 nP = normalize(nRest - (g - dot(g, nRest) * nRest));
  normal = normalize(vSkinN * nP);
}
`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{
  // the lamp glowing through thin parts: spines, the beard's fringe and claws
  float thin = isSpike * (0.35 + 0.65 * spikeT) + clawK * 0.5 + beard * 0.25 + lipBand * 0.1;
  vec3 nV = normalize(normal);
  float backL = max(0.0, dot(-nV, uKeyDirView));
  float through = pow(max(0.0, dot(-normalize(vViewPosition), uKeyDirView)), 3.0);
  if (bead > 0.0) {vec3 bn = normalize(vSkinN * normalize(beadG + 1e-4)); totalEmissiveRadiance += (diffuseColor.rgb * 1.2 + 0.02) * uKeyColor * bead * max(0.0, dot(bn, -uKeyDirView)) * smoothstep(0.25, 0.8, length(beadG)) * 0.5 * uLamp;}
  totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.62, 0.36) * uKeyColor * thin * (backL * 0.55 + through * 1.1) * 0.8 * uLamp;
}`)
      .replace('#include <aomap_fragment>', `
{
  float ao = vAux.x;
  float micro = mix(1.0, mix(0.55, 0.8, headK) + mix(0.45, 0.2, headK) * smoothstep(0.0, 0.45, sH), detail) * (1.0 - ear * 0.8) * (1.0 - 0.8 * nostril);
  reflectedLight.indirectDiffuse *= ao * micro;
  reflectedLight.indirectSpecular *= ao * micro;
  reflectedLight.directDiffuse *= mix(1.0, ao, 0.45) * mix(1.0, micro, 0.5) * (1.0 - 0.92 * nostril);
}
`);
  };
  material.customProgramCacheKey = () => 'lizard-skin-v15';
  return {material, uniforms};
}

/** Height of the line between the closed lips, which the sculpt gives from the snout backward. */
function lipLine(line: number[][], x: number) {
  let i = 1; while (i < line.length - 1 && x < line[i][0]) i++;
  const [a, b] = [line[i - 1], line[i]];
  return a[1] + (b[1] - a[1]) * THREE.MathUtils.clamp((x - a[0]) / (b[0] - a[0]), 0, 1);
}

export interface EyeRig {
  group: THREE.Group; eyeball: THREE.Mesh; lid: THREE.Mesh; open: {value: number};
  rest: THREE.Matrix4; side: number; look: THREE.Euler;
}

export class LizardModel {
  readonly root = new THREE.Group();
  readonly mesh: THREE.SkinnedMesh;
  readonly bones: THREE.Bone[] = [];
  readonly bind: THREE.Matrix4[] = [];
  readonly boneIndex = new Map<string, number>();
  readonly skin: SkinUniforms;
  readonly eyes: EyeRig[] = [];
  readonly tongue: THREE.Mesh;
  tongueOut = 0;
  /** 0..1 a full prey-catching flick: the tongue shoots out well past the snout. */
  tongueReach = 0;
  /** Put out to one side (-1..1), and curled up over the upper lip (0..1). */
  tongueSide = 0;
  tongueCurl = 0;
  /** Prey location for bounded muscular prehension, in scene metres. */
  tongueTarget: THREE.Vector3 | null = null;
  /** World position of the tongue's tip, updated with the attachments. */
  readonly tongueTip = new THREE.Vector3();
  /** Where the prey is that the tongue goes for or carries, from where the tip would be (m). */
  readonly tongueAim = new THREE.Vector3();
  /** Height of the ground before the mouth, which the tongue lies on and does not enter. */
  tongueFloor = -Infinity;
  /** Height of the water it is lapping at. */
  tongueWater = -Infinity;
  /** World position of the tip as it is seen. */
  get tongueShown() {return this.fleshy.end;}
  private fleshy: Tongue;
  private tongueRest = new THREE.Matrix4();
  private tmp = new THREE.Matrix4();
  private tmp2 = new THREE.Matrix4();

  constructor(readonly data: LizardData, buffer: ArrayBuffer) {
    const {offsets, vertexCount: V, indexCount: I} = data;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(buffer, offsets.position, V * 3), 3));
    // three expects a 3-component normal; use an interleaved view over the padded Int8 data.
    const nrm = new THREE.InterleavedBuffer(new Int8Array(buffer, offsets.normal, V * 4), 4);
    g.setAttribute('normal', new THREE.InterleavedBufferAttribute(nrm, 3, 0, true));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(buffer, offsets.skinIndex, V * 4), 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(buffer, offsets.skinWeight, V * 4), 4, true));
    g.setAttribute('aux', new THREE.BufferAttribute(new Uint8Array(buffer, offsets.aux, V * 4), 4, true));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(buffer, offsets.index, I), 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e3);

    // half floats: filterable on every WebGL 2 GPU (32-bit float textures are not, on most phones)
    const prof = new Uint16Array(data.profile.length * 4);
    data.profile.forEach((p, i) => prof.set([p[1], p[2], p[3], p[4]].map((v) => THREE.DataUtils.toHalfFloat(v)), i * 4));
    const profileTex = new THREE.DataTexture(prof, data.profile.length, 1, THREE.RGBAFormat, THREE.HalfFloatType);
    profileTex.magFilter = THREE.LinearFilter;
    profileTex.minFilter = THREE.LinearFilter;
    profileTex.needsUpdate = true;
    // scales point down the limbs (along each limb bone) and back along the body
    const scaleDirs = data.bones.map((b) => /upper|lower|hand|_d\d/.test(b.name) ? new THREE.Vector3(...b.axes[0]).normalize() : new THREE.Vector3(-1, 0, 0));
    const nos = data.nostril ?? [12.42, 2.5, 0.45];
    const {material, uniforms} = skinMaterial(profileTex, scaleDirs, new THREE.Vector3(data.eye.centre[0], data.eye.centre[1], Math.abs(data.eye.centre[2])), new THREE.Vector3(nos[0], nos[1], Math.abs(nos[2])));
    this.skin = uniforms;

    data.bones.forEach((b, i) => {
      const bone = new THREE.Bone();
      bone.name = b.name;
      bone.matrixAutoUpdate = false;
      const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(...b.axes[0]), new THREE.Vector3(...b.axes[1]), new THREE.Vector3(...b.axes[2]));
      m.setPosition(b.origin[0], b.origin[1], b.origin[2]);
      this.bind.push(m);
      this.bones.push(bone);
      this.boneIndex.set(b.name, i);
      this.root.add(bone);
    });
    const skeleton = new THREE.Skeleton(this.bones, this.bind.map((m) => m.clone().invert()));
    this.mesh = new THREE.SkinnedMesh(g, material);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.root.add(this.mesh);
    this.mesh.bind(skeleton, new THREE.Matrix4());
    this.mesh.bindMode = THREE.DetachedBindMode;

    // Eyes and lids follow the head bone.
    const iris = irisTexture();
    const eyeMat = new THREE.MeshPhysicalMaterial({map: iris, roughness: 0.5, clearcoat: 1, clearcoatRoughness: 0.03, specularIntensity: 0.6, ior: 1.38, envMapIntensity: 0.3});
    const r = data.eye.radius;
    for (const side of [1, -1]) {
      const c = new THREE.Vector3(data.eye.centre[0], data.eye.centre[1], data.eye.centre[2] * side);
      const axis = new THREE.Vector3(data.eye.axis[0], data.eye.axis[1], data.eye.axis[2] * side).normalize();
      const fwd = new THREE.Vector3(1, 0, 0).addScaledVector(axis, -axis.x).normalize();
      const upv = new THREE.Vector3().crossVectors(fwd, axis); // right eye: down; left eye: up
      if (upv.y < 0) upv.negate();
      const rest = new THREE.Matrix4().makeBasis(fwd, axis, upv).setPosition(c);
      const group = new THREE.Group();
      group.matrixAutoUpdate = false;
      const eyeball = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 32), eyeMat);
      eyeball.castShadow = false;
      const {lid, open} = makeLids(g, uniforms, rest, r);
      group.add(eyeball, lid);
      this.root.add(group);
      this.eyes.push({group, eyeball, lid, open, rest, side, look: new THREE.Euler()});
    }
    // A thick, fleshy agamid tongue resting on the floor of the mouth.
    this.fleshy = new Tongue((x) => lipLine(data.mouth, x));
    this.tongue = this.fleshy.mesh;
    const mouthY = data.mouth.find((m) => m[0] <= 11.8)![1];
    this.tongueRest.makeTranslation(10.95, mouthY - 0.1, 0);
    this.root.add(this.tongue);
    this.setBindPose(new THREE.Matrix4());
  }

  static async load(base: string): Promise<LizardModel> {
    // (The address says that the mesh is packed: a browser may still hold the description of the unpacked one.)
    const data = (await (await fetch(`${base}lizard.json?packed`)).json()) as LizardData;
    const packed = new Uint8Array(await (await fetch(`${base}${data.file}`)).arrayBuffer());
    return new LizardModel(data, unpackMesh(data, await gunzip(packed)));
  }

  bone(name: string) {return this.boneIndex.get(name)!;}

  /** Switches the colour morph. */
  setMorph(name: string) {
    const m = MORPHS[name] ?? MORPHS.normal;
    m.forEach((c, i) => this.skin.uPal.value[i].setRGB(c[0], c[1], c[2]));
    this.morph = MORPHS[name] ? name : 'normal';
  }
  morph = 'normal';

  /** Places every bone at its bind frame, transformed by `world` (metres) and the sculpt scale. */
  setBindPose(world: THREE.Matrix4) {
    const s = new THREE.Matrix4().makeScale(LIZARD_SCALE, LIZARD_SCALE, LIZARD_SCALE);
    this.bones.forEach((b, i) => b.matrix.copy(world).multiply(s).multiply(this.bind[i]));
    this.syncAttachments();
  }

  /** What moves besides the bones: tongue, gaze and lids. */
  channels(): Channel[] {
    return [
      {get: () => this.tongueOut, set: (v) => {this.tongueOut = v;}}, {get: () => this.tongueReach, set: (v) => {this.tongueReach = v;}},
      {get: () => this.tongueSide, set: (v) => {this.tongueSide = v;}}, {get: () => this.tongueCurl, set: (v) => {this.tongueCurl = v;}},
      ...(['x', 'y', 'z'] as const).map((k): Channel => ({get: () => this.tongueAim[k], set: (v) => {this.tongueAim[k] = v;}})), {get: () => this.gape, set: (v) => {this.gape = v;}},
      ...this.eyes.flatMap(({look, open}): Channel[] => [
        {get: () => look.x, set: (v) => {look.x = v;}}, {get: () => look.y, set: (v) => {look.y = v;}}, {get: () => look.z, set: (v) => {look.z = v;}},
        {get: () => open.value, set: (v) => {open.value = v;}},
      ]),
    ];
  }

  /** Index entries of the whole skin, and of all but the bridges between the lips. */
  private skins: [whole: number, parted: number] | null = null;
  /** The sculpt's lips are one skin, which would stretch across an open mouth in
   * strings. Its few bridges, and the flat fold behind them which `mouthLining` replaces,
   * go to the end of the list, to be left out while the mouth is open, and what borders the gap belongs to one jaw or the other. */
  partLips() {
    const g = this.mesh.geometry, x = g.attributes.position as THREE.BufferAttribute, ids = g.attributes.skinIndex as THREE.BufferAttribute, w = g.attributes.skinWeight as THREE.BufferAttribute;
    const head = this.bone('head'), jaw = this.bone('jaw'), index = g.index!.array as Uint32Array;
    const side = new Uint8Array(x.count), aux = g.attributes.aux as THREE.BufferAttribute;
    const onJaw = (i: number) => [0, 1, 2, 3].some(k => ids.getComponent(i, k) === jaw && w.getComponent(i, k) > .5);
    for (let i = 0; i < x.count; i++) {
      // (The jaw's hindmost spine on each side stands up over the lips: in a yawn it would be a thorn in the corner of the mouth. It lies flat.)
      const over = x.getY(i) - lipLine(this.data.mouth, x.getX(i)); if (over > 0 && over < .2 && x.getX(i) > 10.44 && x.getX(i) < 10.72 && Math.abs(x.getZ(i)) > 1.33 && onJaw(i)) x.setY(i, x.getY(i) - .85 * over);
      if (x.getX(i) < 10.55) continue;
      let h = -1, j = -1;
      for (let k = 0; k < 4; k++) if (w.getComponent(i, k) > 0) {const b = ids.getComponent(i, k); if (b === head) h = k; else if (b === jaw) j = k;}
      const wh = h < 0 ? 0 : w.getComponent(i, h), wj = j < 0 ? 0 : w.getComponent(i, j);
      if (wh + wj < .5) continue;
      side[i] = wj > wh ? 2 : 1;
      if (h < 0 || j < 0) continue;
      const own = THREE.MathUtils.clamp((x.getX(i) - 10.55) / .4, 0, 1), to = THREE.MathUtils.lerp(wj, wj > wh ? wh + wj : 0, own);
      w.setComponent(i, j, to); w.setComponent(i, h, wh + wj - to);
    }
    const line = [...this.data.mouth].reverse(), sunk = Array.from({length: x.count}, (_, i) => aux.getZ(i) > .12), inside = (i: number) => sunk[i] || inMouth(line, x.getX(i), x.getY(i), x.getZ(i));
    // The inner side of the lips is bare and pink like the gums.
    const n = g.attributes.normal as THREE.BufferAttribute;
    for (let i = 0; i < x.count; i++) if (side[i] && x.getX(i) > 10.7 && Math.abs(x.getY(i) - lipLine(this.data.mouth, x.getX(i))) < .09) aux.setY(i, Math.max(aux.getY(i), .2 * THREE.MathUtils.smoothstep(side[i] === 2 ? n.getY(i) : -n.getY(i), .55, .85)));
    const kept: number[] = [], bridges: number[] = [];
    for (let t = 0; t < index.length; t += 3) {
      const a = index[t], b = index[t + 1], c = index[t + 2], sides = side[a] | side[b] | side[c];
      // (Behind the corners only what lies well inside: there the lips are one skin.)
      const deep = Math.min(x.getX(a), x.getX(b), x.getX(c)) > 9.7 && Math.max(x.getX(a), x.getX(b), x.getX(c)) < 11 && ([a, b, c].every(i => inMouth(line, x.getX(i), x.getY(i), x.getZ(i), -.03, .11)) || [a, b, c].every(i => inMouth(line, x.getX(i), x.getY(i), x.getZ(i), .05, .11)) && [a, b, c].some(i => inMouth(line, x.getX(i), x.getY(i), x.getZ(i), -.13, .11)));
      (deep || Math.min(x.getX(a), x.getX(b), x.getX(c)) > 10.7 && (sides === 3 || inside(a) && inside(b) && inside(c) || spansMouth(line, [a, b, c].map(i => [x.getX(i), x.getY(i), x.getZ(i)]))) ? bridges : kept).push(a, b, c);
    }
    index.set(kept); index.set(bridges, kept.length);
    g.index!.needsUpdate = x.needsUpdate = w.needsUpdate = aux.needsUpdate = true; this.skins = [index.length, kept.length];
    this.mesh.add(this.mouth = mouthLining(this, head, jaw)); // (With the skin, wherever that is shown: see HandVisit.draw.)
  }
  private mouth?: THREE.Mesh;
  private shadow?: THREE.Material;
  /** What the skin shows of a gape and of a puffed beard. */
  private showFace() {
    // (Hardly parted, the lips show a dark line and nothing of what is behind it.)
    const open = this.gape > .03, k = THREE.MathUtils.smoothstep(this.gape, .035, .16); this.skin.uPart.value = k;
    if (this.skins) {this.mesh.geometry.setDrawRange(0, this.skins[open ? 1 : 0]); this.mouth!.visible = open; const m = this.mouth!.material as THREE.MeshPhysicalMaterial; m.color.setRGB(.20 + .80 * k, .14 + .86 * k, .10 + .90 * k); m.roughness = .85 - .55 * k; m.clearcoat = .24 * k; m.envMapIntensity = .08 + .18 * k; this.mouth!.morphTargetInfluences![0] = 1 - k;}
    if (this.skin.uDisplay.value > .01) this.mesh.customDepthMaterial = this.beard;
    else if (this.shadow) this.mesh.customDepthMaterial = undefined;
  }
  private get beard() {return this.shadow ??= beardShadow(this.skin.uDisplay);}
  /** Does something with the mesh as it is while its beard is out: its shadow is then another one. */
  withBeard<T>(what: () => T): T {const {mesh} = this, own = mesh.customDepthMaterial; mesh.customDepthMaterial = this.beard; try {return what();} finally {mesh.customDepthMaterial = own;}}
  /** How far the jaws are apart, 0..1. */
  gape = 0;

  /** Whether the tongue gets there (scene) out of the open mouth. */
  tongueReaches(p: THREE.Vector3) {
    const jaw = this.bone('jaw'), M = new THREE.Matrix4().copy(this.bones[jaw].matrix).multiply(new THREE.Matrix4().copy(this.bind[jaw]).invert());
    return this.fleshy.reaches(p.clone().applyMatrix4(M.invert()), this.gape * .55);
  }

  /** Where water gathers under the front of the lower jaw (scene), as shown. */
  chinShown(out: THREE.Vector3) {return out.set(2.2, -.385, 0).applyMatrix4(this.bones[this.bone('jaw')].matrix);}

  /** In the shown pose the jaws make room for the tongue between them, as far as the ground under the chin lets them. */
  partForTongue() {
    const jaw = this.bones[this.bone('jaw')].matrix, more = .24 * THREE.MathUtils.smoothstep(this.tongueOut, .08, .5) - this.gape;
    if (more <= 0) return;
    const chin = new THREE.Vector3(2.3, -.45, 0).applyMatrix4(jaw), room = (chin.y - this.tongueFloor - .001) / (2.3 * LIZARD_SCALE * .55);
    const part = Math.min(more, Math.max(0, room));
    jaw.multiply(new THREE.Matrix4().makeRotationZ(-part * .55)); this.gape += part;
  }

  /** Call after bone matrices change: follows the eyes, lids and tongue. */
  syncAttachments() {
    this.showFace();
    const head = this.bone('head'), jaw = this.bone('jaw');
    // headWorld * inverse(headBind) maps sculpt-space positions on the head into the scene.
    const headM = this.tmp.copy(this.bones[head].matrix).multiply(this.tmp2.copy(this.bind[head]).invert());
    for (const e of this.eyes) {
      e.group.matrix.copy(headM).multiply(e.rest);
      const look = new THREE.Matrix4().makeRotationFromEuler(e.look);
      e.eyeball.matrixAutoUpdate = false;
      e.eyeball.matrix.copy(look);
    }
    const jawM = new THREE.Matrix4().copy(this.bones[jaw].matrix).multiply(new THREE.Matrix4().copy(this.bind[jaw]).invert());
    const ext = this.tongueOut;
    const reach = this.tongueReach;
    const base=new THREE.Vector3().setFromMatrixPosition(this.tongueRest).applyMatrix4(jawM);
    const direction=new THREE.Vector3(1,0,0).transformDirection(jawM),up=new THREE.Vector3(0,1,0).transformDirection(jawM);
    if(this.tongueTarget&&reach>0){
      const target=this.tongueTarget.clone().sub(base).normalize();
      const angle=direction.angleTo(target),rotation=new THREE.Quaternion().setFromUnitVectors(direction,target);
      // The fleshy tongue can lift off the jaw, but cannot swivel behind the
      // head or reach around an obstruction. Its excursion stays finite.
      direction.applyQuaternion(new THREE.Quaternion().slerp(rotation,Math.min(1,.7/Math.max(angle,.001))));
    }
    const right=new THREE.Vector3().crossVectors(direction,up).normalize();
    up.crossVectors(right,direction).normalize();
    const position=base.addScaledVector(direction,(ext*.95+reach*2.5)*LIZARD_SCALE);
    const grip=new THREE.Matrix4().makeBasis(direction,up,right).setPosition(position)
      .multiply(new THREE.Matrix4().makeScale(LIZARD_SCALE*(1+ext*.3+reach),LIZARD_SCALE*(1-reach*.15),LIZARD_SCALE*(1-ext*.15)));
    this.tongueTip.set(0.46, 0, 0).applyMatrix4(grip);
    const tip=this.tongueTip.clone().add(this.tongueAim).applyMatrix4(this.tmp2.copy(jawM).invert());
    this.fleshy.update(jawM,{out:ext,reach,side:this.tongueSide,curl:this.tongueCurl,tip,gape:this.gape*.55,floor:this.tongueFloor,water:this.tongueWater});
  }
}
