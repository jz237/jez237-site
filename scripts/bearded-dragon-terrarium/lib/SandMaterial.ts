import * as THREE from 'three';
import {TANK} from './Case';
import {TOE} from './ClimbingStone';
import {dataTexture, mulberry32} from './Textures';

/** Side of the repeating patch of grains (m) and its texels: grains of a third to three quarters of a millimetre. */
const PATCH = .088, SIZE = 512;

/** Relative amounts and colours (sRGB) of what desert sand is made of. */
const MINERALS: {share: number; rgb: [number, number, number]; /** Broken quartz and mica show flat faces. */ facet: number}[] = [
  {share: .34, rgb: [221, 186, 138], facet: .05}, // stained quartz
  {share: .16, rgb: [234, 209, 170], facet: .12}, // clear quartz
  {share: .27, rgb: [210, 166, 112], facet: .02}, // ochre, iron-coated
  {share: .13, rgb: [187, 134, 86], facet: .01}, // rust
  {share: .06, rgb: [208, 158, 124], facet: .06}, // feldspar
  {share: .04, rgb: [112, 88, 68], facet: .10}, // ironstone, dark heavies
];

/**
 * Real grains, packed: each is a small rounded stone laid over the ones before,
 * with its own mineral, size and tilt. Returns their colour, and their slopes
 * with the share of mirror-like faces in blue.
 */
export function sandGrains(size = SIZE, seed = 9113) {
  const random = mulberry32(seed), top = new Float32Array(size * size).fill(-9), colour = new Uint8Array(size * size * 3).map((_, i) => [150, 112, 72][i % 3]), slope = new Float32Array(size * size * 3);
  const lay = (radius: number, level: number, contrast: number) => {
    let pick = random(), m = 0;
    while (m < MINERALS.length - 1 && (pick -= MINERALS[m].share) > 0) m++;
    const {rgb, facet} = MINERALS[m], cx = random() * size, cy = random() * size, turn = random() * Math.PI, stretch = .72 + random() * .28;
    const c = Math.cos(turn), s = Math.sin(turn), light = 1 + (random() - .5) * .22 * contrast, flat = random() < facet;
    const tx = (random() - .5) * 1.1, ty = (random() - .5) * 1.1, reach = Math.ceil(radius);
    for (let j = -reach; j <= reach; j++) for (let i = -reach; i <= reach; i++) {
      const x = Math.floor(cx) + i, y = Math.floor(cy) + j, dx = x + .5 - cx, dy = y + .5 - cy;
      const u = (dx * c + dy * s) / radius, v = (dy * c - dx * s) / radius / stretch, q = u * u + v * v;
      if (q >= 1) continue;
      const z = level + radius * .75 * Math.sqrt(1 - q), k = (y & size - 1) * size + (x & size - 1);
      if (z <= top[k]) continue;
      top[k] = z;
      // Darker toward the crevice around it.
      const shade = light * (1 - .26 * q * q);
      for (let a = 0; a < 3; a++) colour[k * 3 + a] = Math.min(255, rgb[a] * shade);
      const steep = .62 / Math.sqrt(1.15 - q);
      slope[k * 3] = flat ? tx : (u * c - v * s) * steep; slope[k * 3 + 1] = flat ? ty : (u * s + v * c) * steep; slope[k * 3 + 2] = flat && q < .6 ? 1 : 0;
    }
  };
  const fine = size * size / 2.6;
  for (let i = 0; i < fine; i++) lay(.95 + random() * random() * 1.5, random() * 1.6, 1);
  // Sparse grit, half sunk among the fine grains.
  for (let i = 0; i < size * size / 2600; i++) lay(2.4 + random() ** 3 * 5.5, -.4, 1.5);
  // Mean colour in linear light, against which the shader weighs its clusters.
  const mean = [0, 0, 0];
  for (let k = 0; k < colour.length; k++) mean[k % 3] += (colour[k] / 255) ** 2.2 / (size * size);
  return {
    mean,
    colour: dataTexture(size, size, (x, y, o) => {const k = (y * size + x) * 3; o[0] = colour[k]; o[1] = colour[k + 1]; o[2] = colour[k + 2];}),
    slope: dataTexture(size, size, (x, y, o) => {
      const k = (y * size + x) * 3;
      o[0] = 127.5 + Math.max(-1, Math.min(1, slope[k] * .6)) * 127; o[1] = 127.5 + Math.max(-1, Math.min(1, slope[k + 1] * .6)) * 127; o[2] = slope[k + 2] * 255;
    }, false),
  };
}

export interface SandUniforms {
  [name: string]: {value: unknown};
  uTracks: {value: THREE.Texture | null}; uSite: {value: THREE.Texture | null};
  /** Where water has fallen; a single dry texel until some has. */
  uDamp: {value: THREE.Texture | null}; uDampSize: {value: THREE.Vector2};
  /** Origin and size of the track map, one texel in it, and of the site map. */
  uTrackMap: {value: THREE.Vector4}; uTrackTexel: {value: THREE.Vector2}; uSiteMap: {value: THREE.Vector4};
  /** 1 for the full blend of grain, 0 for a single copy of it on a slow graphics processor. */
  uFine: {value: number};
  /** How many times finer than the screen the picture being drawn is, as a power of two; 0 on the screen. */
  uFiner: {value: number};
}

const blank = (r: number, g: number, b: number, a: number) => {const t = new THREE.DataTexture(new Uint8Array([r, g, b, a]), 1, 1); t.needsUpdate = true; return t;};

/**
 * Desert sand. Grain, colour and the slopes of ripples, prints and grooves are
 * all worked out per pixel; the mesh carries only dunes and dug hollows. The
 * `cut` version is the edge seen through the glass, which has no marks.
 */
export function sandMaterial(grains: ReturnType<typeof sandGrains>, cut = false) {
  const material = new THREE.MeshStandardMaterial({color: 0xffffff, roughness: .96});
  const uniforms: SandUniforms = {
    uGrain: {value: grains.colour}, uGrainSlope: {value: grains.slope},
    uTracks: {value: blank(0, 0, 0, 0)}, uSite: {value: blank(0, 0, 128, 128)}, uDamp: {value: null}, uDampSize: {value: new THREE.Vector2(TANK.w, TANK.d)},
    uTrackMap: {value: new THREE.Vector4(-TANK.w / 2, -TANK.d / 2, TANK.w, TANK.d)}, uTrackTexel: {value: new THREE.Vector2(1, 1)},
    uSiteMap: {value: new THREE.Vector4(-TANK.w / 2, -TANK.d / 2, TANK.w, TANK.d)}, uFine: {value: 1}, uFiner: {value: 0},
  };
  material.userData.sand = uniforms;
  // A photo has more and finer pixels than the screen; its prints are to be as clear as they are there.
  material.onBeforeRender = r => {uniforms.uFiner.value = Math.max(0, Math.log2((r.getRenderTarget()?.height ?? 0) / Math.max(1, r.domElement.height)));};
  material.onBeforeCompile = s => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vSand; varying vec3 vSandUp;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${cut ? 'vSand = vec2(position.x + position.z, position.y);' : 'vSand = position.xz;'} vSandUp = normal;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vSand; varying vec3 vSandUp;
uniform sampler2D uGrain, uGrainSlope, uTracks, uSite, uDamp; uniform vec2 uDampSize; uniform float uFiner;
uniform vec4 uTrackMap, uSiteMap; uniform vec2 uTrackTexel; uniform float uFine;
vec3 sandSlope; float sandGlint, sandDamp;
const float PATCH = ${(1 / PATCH).toFixed(4)};`)
      .replace('#include <color_fragment>', `#include <color_fragment>
vec4 site = texture2D(uSite, (vSand - uSiteMap.xy) / uSiteMap.zw);
vec2 gp = vSand * PATCH, gx = dFdx(gp), gy = dFdy(gp);
// Two shifted copies of the patch trade places over a few centimetres, so it never shows as a tile.
float turn = (site.b + site.a * .7) * 9., part = floor(turn), mixed = smoothstep(.25, .75, fract(turn));
// (With only one copy the patch simply repeats, which shows less than a seam would.)
vec2 shiftA = step(.5, uFine) * fract(sin(vec2(3.1, 7.7) * part) * 43.7), shiftB = fract(sin(vec2(3.1, 7.7) * (part + 1.)) * 43.7);
vec3 grain = textureGrad(uGrain, gp + shiftA, gx, gy).rgb, bumps = textureGrad(uGrainSlope, gp + shiftA, gx, gy).rgb;
if (uFine > .5) {
  grain = mix(grain, textureGrad(uGrain, gp + shiftB, gx, gy).rgb, mixed);
  bumps = mix(bumps, textureGrad(uGrainSlope, gp + shiftB, gx, gy).rgb, mixed);
}
// The same grains enlarged stand for the clusters seen from across the room.
vec2 far = mat2(.8, .6, -.6, .8) * gp;
vec3 clump = texture2D(uGrain, far * .13).rgb, blot = texture2D(uGrain, far.yx * .031).rgb;
const vec3 MEAN = vec3(${grains.mean.map(v => v.toFixed(4)).join(', ')});
vec3 tone = MEAN;
vec3 tint = vec3(.545, .360, .182) / MEAN * (1. + .20 * (clump / MEAN - 1.) + .10 * (blot / MEAN - 1.));
tint *= mix(vec3(.86, .83, .79), vec3(1.11, 1.10, 1.09), site.b) * mix(vec3(1.09, .98, .84), vec3(.96, 1.01, 1.09), site.a);
grain *= tint; tone *= tint;
sandSlope = vec3((bumps.xy - .5) * 1.65, 0.).xzy; sandGlint = bumps.b; sandDamp = 0.;
${cut ? `grain *= .84 + .07 * sin(vSand.y * 900. + site.b * 20. + sin(vSand.x * 31.) * 2.);` : `
vec2 tp = (vSand - uTrackMap.xy) / uTrackMap.zw;
// A finite difference no finer than a texel or a pixel.
vec2 span = max(uTrackTexel, .5 * fwidth(tp));
vec2 here = texture2D(uTracks, tp).rg;
float hl = texture2D(uTracks, tp - vec2(span.x, 0.)).r, hr = texture2D(uTracks, tp + vec2(span.x, 0.)).r;
float hd = texture2D(uTracks, tp - vec2(0., span.y)).r, hu = texture2D(uTracks, tp + vec2(0., span.y)).r;
float around = texture2D(uTracks, tp, 3.2 + uFiner).r;
// Heights are in millimetres. The lamps hang overhead and flatten shallow relief, so it is lit as if steeper.
vec2 slope = vec2(hr - hl, hu - hd) * .001 / (2. * span * uTrackMap.zw);
float low = around - here.r, worn = clamp(here.g, 0., 1.);
// Pressed grains lie flush: an even, finer face between rough edges.
grain = mix(grain, tone, worn * .5);
sandSlope = sandSlope * (1. - .45 * worn) - vec3(slope.x, 0., slope.y) * 2.7;
// Less sky reaches the floor of a print, even one half filled again; crests are lighter, blown clear of dark dust.
float dim = mix(smoothstep(.12, 1.25, low), 1. - exp(-1.9 * max(low - .03, 0.)), smoothstep(0., .25, worn));
grain *= 1. - .60 * dim + .22 * smoothstep(.12, .7, -low);
grain *= mix(vec3(1.), vec3(.80, .77, .73), worn * .75);
sandDamp = site.r;
float fell = texture2D(uDamp, (vSand + vec2(${(TANK.w / 2).toFixed(3)}, ${(TANK.d / 2).toFixed(3)})) / uDampSize).r;
// Fine drops first show as separate dark specks and run together as more of them fall.
if (fell > .004) {
  float speck = .55 * texture2D(uGrain, far * .42).g + .45 * texture2D(uGrain, far.yx * .19).g, edge = .16 + .25 * fell;
  sandDamp = max(sandDamp, smoothstep(speck - edge, speck + edge, fell * 1.12) * smoothstep(0., .12, fell));
}
grain *= mix(vec3(1.), vec3(.60, .555, .51), sandDamp);
// Hardly any sky reaches the crease where something stands in the sand.
float crease = smoothstep(.62, 1., site.g);
// (There is none where the incline runs out flush.)
vec2 toe = vSand - vec2(${TOE.x.toFixed(4)}, ${TOE.z.toFixed(4)}), sill = vec2(${TOE.ax.toFixed(4)}, ${TOE.az.toFixed(4)});
crease *= smoothstep(.022, .060, length(toe - sill * clamp(dot(toe, sill) / dot(sill, sill), -.96, .96)));
grain *= (1. + .05 * site.g) * (1. - .42 * crease * crease);`}
diffuseColor.rgb *= grain;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor = mix(roughnessFactor, .24, sandGlint * (1. - .6 * sandDamp)); roughnessFactor = mix(roughnessFactor, .74, sandDamp);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
${cut ? '' : `vec3 up = normalize(vSandUp); up = normalize(vec3(up.xz / max(up.y, .2) + sandSlope.xz, 1.).xzy);
normal = normalize((viewMatrix * vec4(up, 0.)).xyz);`}`);
  };
  material.customProgramCacheKey = () => cut ? 'desert-sand-cut-v1' : 'desert-sand-v5';
  return material;
}
