import * as THREE from 'three';
import {SHEET, sheetMaterial} from './Backdrop';
import {skyUniforms} from './Weather';
import {mulberry32} from './Textures';
import {ridgeTexture} from './Skyline';

/** Cells of the noise along one side; it repeats after so many. */
const N = 64;

/** How high on the sheet the far mountains stand on the plain (m, in the case's measure). */
export const FOOT = .44;

/** What the clouds are made from: chance numbers, each with the one that lies a layer above it, so that one look gives two layers. */
function noise() {
  const rnd = mulberry32(8317), a = Uint8Array.from({length: N * N}, () => rnd() * 256), data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {const i = y * N + x; data[i * 4] = a[i]; data[i * 4 + 1] = a[(y + 17) % N * N + (x + 37) % N]; data[i * 4 + 3] = 255;}
  const t = new THREE.DataTexture(data, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}
/** Made when the first storm is asked for, and kept. */
export function prepareSky() {
  if (skyUniforms.uStormNoise.value) return;
  skyUniforms.uStormNoise.value = noise(); skyUniforms.uRidge.value ??= ridgeTexture();
}

/**
 * The storm in the picture behind the case. Only the sky changes its nature:
 * above the skyline of the photograph a deck of cloud is drawn, seen from below
 * and so drawn together toward the horizon. Its edge comes over from the left,
 * the evening side, and its end follows the same way, so that the sun is out
 * again while it still rains on the right. `p` is measured in metres on the
 * sheet: along it from the middle of the back, and up from the foot of the far
 * mountains.
 */
export const STORM_SKY = /* glsl */ `
uniform float stCloud, stRain, stFlash, stSkyTime, stNight, stGlow; uniform vec3 stStrike; uniform vec2 stBolt, stFront; uniform sampler2D uStormNoise, uSkyline;
// What the storm itself gives off, and how much it hides of whatever shines in the sky behind it.
vec3 stormGlow = vec3(0.); float stormHides = 0.;
float sNoise(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 r = textureLod(uStormNoise, (i.xy - vec2(27., 47.) * i.z + f.xy + .5) / ${N}., 0.).rg; return mix(r.x, r.y, f.z); }
float sFbm(vec3 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++){ s += a * sNoise(p); p = p * 2.03 + vec3(7.3, 3.1, .7); a *= .5; } return s; }
float sFbm3(vec3 p){ return .57 * sNoise(p) + .29 * sNoise(p * 2.03 + vec3(7.3, 3.1, .7)) + .14 * sNoise(p * 4.1 + vec3(22., 9.4, 2.1)); }
// Straight pieces from bend to bend, as a spark runs: how far aside it is at this height, and how steeply it goes there (for \`n\` bends in all).
vec2 sJag(float y, float n, float row){ y = y * n; vec2 c = (vec2(floor(y), row) + .5) / ${N}.; float a = textureLod(uStormNoise, c, 0.).r, b = textureLod(uStormNoise, c + vec2(1. / ${N}., 0.), 0.).r; return vec2(mix(a, b, fract(y)) - .5, (b - a) * n); }
// The branching channel of a strike: x the white-hot line itself, y the light round it.
vec2 sBolt(vec2 p, float floorAt, float px){
  float seed = stBolt.x, top = stStrike.y, tall = top - floorAt, t = (top - p.y) / tall, core = 0., halo = 0.;
  if (t < -.25 || t > 1.2 || abs(p.x - stStrike.x) > .45) return vec2(0.);
  for (int i = 0; i < 7; i++){
    float n = float(i), from = i == 0 ? -.2 : fract(seed * .731 + n * .377) * .62, len = i == 0 ? 1.4 : .16 + .34 * fract(seed * .417 + n * .619), s = clamp(t, from, min(from + len, 1.)), q = (s - from) / len, past = (t - s) * tall;
    // Where this one leaves the stem, and how far it leans away from it.
    float lean = i == 0 ? 0. : (fract(seed * .293 + n * .531) > .5 ? 1. : -1.) * (.45 + .8 * fract(seed * .9 + n * .271));
    vec2 stem = .085 * sJag(s + seed / 3.1, 3.1, 3.) + .040 * sJag(s + seed / 4.5, 9., 11.) + .014 * sJag(s + seed / 27., 27., 23.);
    vec2 off = i == 0 ? vec2(0.) : lean * tall * vec2(max(0., s - from), 1.) + (.050 * sJag(s + (seed * 3. + n * 9.) / 11., 11., 31. + n) + .018 * sJag(s + n / 6.2, 31., 43. + n)) * min(1., q * 3.);
    // (Where it runs nearly level, it is far nearer than straight across: without this it would break up into dots there.)
    float aside = abs(p.x - stStrike.x - stem.x - off.x), d = aside * inversesqrt(1. + pow((stem.y + off.y) / tall, 2.)), on = past == 0. ? 1. : 0., fade = i == 0 ? 1. : .55 * (1. - .75 * q);
    float wide = max(px, (i == 0 ? .0016 : .0009) * (1. - .4 * q));
    core += on * fade * (1. - smoothstep(wide * .45, wide * 1.25, d));
    // (The light round it knows no bends, and goes on past each end: measured like the line it would change from row to row, and lie across the land in stripes.)
    halo += fade * exp(-length(vec2(aside, past)) / .0085);
  }
  return vec2(min(core, 1.3), halo);
}
// How far along the sheet a point of it is, round its bends as well.
float sAlong(vec3 q){ float out1 = abs(q.x) - ${SHEET.flat.toFixed(4)}, fore = q.z - ${(SHEET.back + SHEET.bend).toFixed(4)}; return sign(q.x) * (${SHEET.flat.toFixed(4)} + (out1 <= 0. ? out1 : fore >= 0. ? ${(SHEET.bend * Math.PI / 2).toFixed(4)} + fore : ${SHEET.bend.toFixed(4)} * atan(out1, max(1e-5, -fore)))); }
// (\`print\`: how bright the picture is there by day. What lightning lights is that, however dark the night has made it.)
vec3 stormSky(vec3 land, vec3 at, vec3 q, float print){
  float along = sAlong(q);
  float cover = smoothstep(0., .22, stCloud) * smoothstep(-.9, .55, stFront.x - along) * smoothstep(-.9, .55, along - stFront.y);
  vec2 p = vec2(along, q.y - ${FOOT.toFixed(3)}), lines = (vec2(textureLod(uSkyline, vec2(at.x, .5), 0.).r, textureLod(uSkyline, vec2(at.y, .5), 0.).r)) * .802;
  float edge = mix(lines.x, lines.y, at.z), px = fwidth(p.y), sky = mix(smoothstep(-.6, .9, (p.y - lines.x) / max(px, .0006)), smoothstep(-.6, .9, (p.y - lines.y) / max(px, .0006)), at.z);
  float t = stSkyTime, day = mix(1., .27, stNight), grey = dot(land, vec3(.2126, .7152, .0722));
  // A line of rain that hangs from the cloud and leans with the wind: several shafts, each in fine threads.
  float lean = along + p.y * .30, shaft = smoothstep(.44, .72, sFbm3(vec3(lean * 1.9 - t * .018, 4.5, t * .012)));
  float thread = sNoise(vec3(lean * 75., p.y * 3. + t * .5, 2.)) * .6 + sNoise(vec3(lean * 190., p.y * 5. + t * .9, 9.)) * .4;
  float rain = stRain * cover * shaft * (.62 + .38 * thread);
  vec3 wet = mix(vec3(.155, .182, .215), vec3(.33, .35, .36), .35 + .30 * sNoise(vec3(lean * 3.1, 1., t * .02))) * day;
  // Lightning lights the rain and the land from within and behind.
  vec3 spark = vec3(.66, .76, 1.);
  float near = length((p - stStrike.xy) * vec2(1., 1.5));
  if ((sky > 0. || p.y > .05) && cover > .003) {
    float e = p.y + .050; vec2 q = vec2(along * 3.3 - t * .050, -1.15 * log(e + .06));
    float warp = sNoise(vec3(q * .9, t * .035)), body = sFbm(vec3(q * vec2(1.15, 1.25) + warp * .75, t * .045)), below = sFbm3(vec3(q * vec2(1.15, 1.25) + warp * .75 + vec2(.06, .30), t * .045));
    float lit = clamp((body * 1.03 - below) * 3.1 + .40, 0., 1.), thick = smoothstep(.30, .62, body);
    // Its lower side is a ragged line over a strip of clear far sky.
    float hem = .030 + .034 * sFbm3(vec3(along * 2.3 - t * .02, 8., t * .02)) - .030 * shaft * stRain, open = 1. - smoothstep(hem - .010, hem + .020, p.y + (body - .47) * .070);
    vec3 cloud = mix(vec3(.046, .058, .078), vec3(.235, .262, .298), lit * (.35 + .65 * thick)) * mix(1.25, .80, smoothstep(.02, .22, p.y));
    cloud += vec3(.20, .17, .12) * exp(-max(0., p.y - hem) / .022) * (.35 + .65 * lit);
    vec3 far = mix(mix(vec3(grey), land, .55) * .62, vec3(.47, .475, .44), .50);
    vec3 deck = mix(cloud, far, open) * day;
    // Evening light comes in under the cloud when it has gone by.
    deck += stGlow * vec3(.44, .22, .075) * (.25 + .75 * lit) * (1. - open) * exp(-max(0., p.y) / .16) * day;
    deck = mix(deck, wet, rain * .86);
    float inside = stFlash * (1.55 * exp(-near / .085) + .50 * exp(-near / .27) + .085) * (.30 + 1.25 * smoothstep(.34, .62, body) * (.4 + lit)) * (1. - .5 * open);
    deck += spark * inside;
    // (A cloud's thin edge lets the old sky through.)
    float solid = smoothstep(0., 1., cover * 1.9 + (body - .5) * 1.3 * (1. - cover));
    // It hangs about the summits too, in rags.
    float rags = cover * .85 * smoothstep(.085, .205, p.y + (body - .47) * .17);
    stormHides = mix(rags, solid, sky); stormGlow = deck * stormHides; land *= 1. - stormHides;
  }
  // The land lies in the shadow of the cloud; farthest away it is behind the rain.
  float ground = 1. - sky, depth = max(0., edge - p.y), veil = ground * rain * smoothstep(-.012, .10, p.y) * .88;
  vec3 dull = mix(vec3(grey), land, .42) * vec3(.66, .78, .94);
  land = mix(land, mix(dull, land, sky), cover);
  land *= 1. + stGlow * (1. - cover * .6) * vec3(.34, .13, -.10) * ground;
  stormGlow += (wet + spark * stFlash * .22 * exp(-near / .5)) * veil; land *= 1. - veil;
  stormGlow += spark * print * (stFlash * (.10 + .55 * exp(-near / .30)) + .045 * stNight * cover) * ground * (1. - veil);
  // A strike comes down on the plain this side of the mountains.
  if (stBolt.y > .004) {vec2 b = sBolt(p, .004, px * .5); stormGlow += stBolt.y * (vec3(4.8, 5.1, 5.8) * b.x + vec3(.30, .40, .74) * b.y) * (1. - .35 * rain);}
  return land;
}`;
/** The sheet's material with the storm in it. (Names of its own for the uniforms, so that whatever else draws on the sheet may declare its own.) */
export function stormMaterial(picture: THREE.Texture) {
  const u = skyUniforms;
  return sheetMaterial(picture, {glsl: STORM_SKY, uniforms: {stCloud: u.uCloud, stRain: u.uRain, stFlash: u.uFlash, stSkyTime: u.uSkyTime, stNight: u.uNight, stGlow: u.uAfterGlow, stStrike: u.uStrike, stBolt: u.uBolt, stFront: u.uFront, uStormNoise: u.uStormNoise, uSkyline: u.uRidge}});
}
/** How far the sheet reaches to either side (m), for the cloud's edges. */
export const REACH = SHEET.reach;
