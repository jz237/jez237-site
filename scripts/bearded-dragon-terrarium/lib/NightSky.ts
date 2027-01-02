import * as THREE from 'three';
import {skyUniforms} from './Weather';
import {mulberry32} from './Textures';
import {ridgeAt, RIDGE_BASE} from './Skyline';
import {HEIGHT, LOW, REACH, backdropAt, framing, pictureAt} from './Backdrop';

const {smoothstep, lerp} = THREE.MathUtils;

/**
 * The moon in the picture (m along the sheet from the middle of the back, and
 * above the table): in the gap between the right-hand ridges, where the visitor's
 * usual view sees it on a wide screen under the front rail and on a phone through
 * the roof. Across from the sunset, as a nearly full moon is when it rises.
 */
export const MOON = {s: .998, y: .534, r: .0192, under: .470};

/**
 * How high the ridge stands at a place along the sheet (m above the table). Where
 * two stretches of the picture melt into each other round a corner, it runs from
 * the one's to the other's: half a mountain in front of the stars would be a ghost.
 */
export function ridgeOn(s: number) {
  const {share, low} = framing(), {first, second, blend} = pictureAt(s);
  return LOW + (lerp(ridgeAt(first), ridgeAt(second), blend) - low) / share * HEIGHT;
}
/** How far this place of the sheet is sky (0..1). */
export const skyShare = (s: number, y: number) => smoothstep(y - ridgeOn(s), .0015, .008);

/** The Milky Way runs up across the picture from behind the left-hand ridges: where it is densest at a height, and how wide. */
const BAND = {s: -.42, y: .46, lean: .62, wide: .10};
const bandAt = (s: number, y: number) => {const across = (s - BAND.s) * Math.sin(BAND.lean) - (y - BAND.y) * Math.cos(BAND.lean); return Math.exp(-((across / BAND.wide) ** 2));};

/**
 * The stars as points on the sheet, a hair in front of it. Each is a soft spot
 * that is never smaller than the screen can show: one that would be gets fainter
 * instead, so none flickers or crawls when the camera moves. There are few bright
 * ones and many faint ones, as in the sky: about three times as many for every
 * step of one magnitude.
 */
export function starField(count = 2100) {
  const rnd = mulberry32(417), position: number[] = [], star: number[] = [], tint: number[] = [], c = new THREE.Color();
  for (let n = 0, tries = 0; n < count && tries < 40000; tries++) {
    const s = (rnd() * 2 - 1) * REACH, y = .44 + rnd() * (LOW + HEIGHT - .442), sky = skyShare(s, y);
    const band = bandAt(s, y), faint = n > count * .42;
    // The faintest gather in the Milky Way.
    if (sky < .5 || faint && rnd() > .10 + .90 * band) continue;
    const {x, z, nx, nz} = backdropAt(s); position.push(x + nx * .0015, y, z + nz * .0015);
    // Magnitudes from 0 on, and how bright that is (the faintest are still to be seen).
    const m = faint ? 5 + rnd() * .9 : Math.max(-.2, 5.1 + Math.log10(rnd() + 1e-4) / .5), low = smoothstep(y, .44, .58);
    star.push(Math.pow(10, -.4 * m * .74) * sky * (.45 + .55 * low), rnd() * 6.283, .4 + 1.3 * (1 - low));
    // From blue-white to orange; the eye sees colour only in bright ones.
    const warm = rnd(); c.setRGB(.74, .85, 1).lerp(new THREE.Color(1, .74, .48), warm < .6 ? warm * .5 : warm * warm).lerp(new THREE.Color(.9, .95, 1), smoothstep(m, 1.5, 4.5) * .75);
    tint.push(c.r, c.g, c.b); n++;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3)); g.setAttribute('aStar', new THREE.Float32BufferAttribute(star, 3)); g.setAttribute('aTint', new THREE.Float32BufferAttribute(tint, 3));
  const view = new THREE.Vector4(), tall = {value: 800}, {uStars, uSkyTime, uTwinkle, uCloud, uMoon} = skyUniforms;
  const points = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: {uStars, uSkyTime, uTwinkle, uCloud, uMoon, uTall: tall},
    vertexShader: /* glsl */ `
attribute vec3 aStar, aTint; uniform float uStars, uSkyTime, uTwinkle, uCloud, uTall; uniform vec4 uMoon; varying vec3 vLight; varying float vSoft;
void main() {
  vec4 at = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * at;
  float scale = projectionMatrix[1][1] * uTall * .5 / max(.05, -at.z), own = mix(.00055, .00085, smoothstep(.02, .6, aStar.x)) * scale, shown = max(own, .70);
  // Fainter stars come out later, and the air makes them tremble a little, most near the ground.
  float out1 = smoothstep(0., 1., uStars * 1.7 - .7 * (1. - smoothstep(.0, .35, aStar.x)));
  float tremble = 1. + uTwinkle * .20 * aStar.z * (sin(uSkyTime * (1.1 + aStar.y * .5) + aStar.y * 9.) * .6 + sin(uSkyTime * (2.3 + aStar.y * .31) + aStar.y * 23.) * .4);
  // Near the moon only the bright ones are seen.
  float moon = length(vec2(position.x - uMoon.x, position.y - uMoon.y)), wash = smoothstep(uMoon.z * 1.25, uMoon.z * 9., moon);
  vLight = aTint * aStar.x * 2.6 * out1 * tremble * pow(own / shown, .9) * mix(1., wash, uMoon.w) * pow(1. - uCloud, 3.);
  vSoft = .5 / (shown * shown); gl_PointSize = ceil(shown * 5.5) + 1.;
  vLight *= step(.0008, vLight.g); vSoft *= gl_PointSize * gl_PointSize;
}`,
    fragmentShader: /* glsl */ `
varying vec3 vLight; varying float vSoft;
void main() {vec2 p = gl_PointCoord - .5; gl_FragColor = vec4(vLight * exp(-dot(p, p) * vSoft), 1.);}`,
  }));
  points.name = 'stars'; points.frustumCulled = false; points.renderOrder = -1;
  points.onBeforeRender = r => {tall.value = r.getCurrentViewport(view).w;};
  return points;
}

/**
 * The moon's face: its seas where they really are (seen from the north, with
 * north leaning to the left, as it rises), a few craters with their rays, and a
 * sliver still in the dark.
 */
export function moonFace(N = 128) {
  const data = new Uint8Array(N * N * 4), rnd = mulberry32(5), SEAS: [number, number, number, number, number][] = [[-.30, .50, .33, .30, 1], [.27, .45, .18, .17, .95], [.46, .14, .24, .19, 1], [.80, .29, .085, .11, 1], [.72, -.08, .12, .19, .85], [.53, -.27, .09, .09, .8],
    [-.05, .82, .50, .085, .7], [-.66, .26, .24, .42, .8], [-.60, -.40, .11, .11, .9], [-.25, -.33, .21, .16, .75], [-.42, -.12, .22, .14, .65], [.06, .22, .09, .07, .6], [-.02, .02, .10, .07, .45]];
  const BRIGHT: [number, number, number, number][] = [[-.14, -.68, .035, 1], [-.33, .17, .04, .6], [-.60, .14, .022, .5], [-.68, .40, .018, .7], [.55, -.62, .03, .35]];
  const grid = Array.from({length: 65 * 65}, () => rnd()), value = (x: number, y: number) => {
    x = (x % 64 + 64) % 64; y = (y % 64 + 64) % 64; const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), g = (p: number, q: number) => grid[(q % 64) * 65 + p % 64];
    return lerp(lerp(g(i, j), g(i + 1, j), a), lerp(g(i, j + 1), g(i + 1, j + 1), a), b);};
  const cos = Math.cos(.72), sin = Math.sin(.72), light = new THREE.Vector3(.50, .06, .86).normalize();
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const X = ((i + .5) / N * 2 - 1) * 1.06, Y = ((j + .5) / N * 2 - 1) * 1.06, x = X * cos + Y * sin, y = -X * sin + Y * cos, r2 = x * x + y * y, z = Math.sqrt(Math.max(0, 1 - r2)); if (r2 > 1.18) {data[(j * N + i) * 4 + 3] = 255; continue;}
    const wx = x + .26 * (value(x * 4 + 20, y * 4 + 9) - .5) + .12 * (value(x * 11, y * 11) - .5), wy = y + .26 * (value(x * 4 + 40, y * 4 + 33) - .5) + .12 * (value(x * 11 + 7, y * 11 + 50) - .5);
    let bare = 1; for (const [cx, cy, a, b, deep] of SEAS) bare *= 1 - deep * (1 - smoothstep(Math.hypot((wx - cx) / a, (wy - cy) / b), .45, 1.35)); const sea = smoothstep(1 - bare, .18, .80);
    let tone = .90 + .16 * (value(x * 22 + 3, y * 22) - .5) + .10 * (value(x * 47, y * 47) - .5); tone = lerp(tone, .53 + .10 * (value(x * 11, y * 11) - .5), sea);
    for (const [cx, cy, a, k] of BRIGHT) {const d = Math.hypot(x - cx, y - cy), t = Math.atan2(y - cy, x - cx); tone += k * (.16 * Math.exp(-((d / a) ** 2)) + .15 * Math.exp(-d / (a * 6)) * (.72 + .28 * smoothstep(d, a, a * 4) * Math.sin(t * 7 + Math.sin(t * 3) * 2)));}
    // Full sunlight falls off little toward the limb; across the edge of night it does so at once.
    const lit = smoothstep(x * light.x + y * light.y + z * light.z, -.03, .34), k = (j * N + i) * 4;
    data[k] = data[k + 1] = data[k + 2] = 255 * Math.min(1, tone * (.035 + .965 * lit) * .92); data[k + 3] = 255;
  }
  const t = new THREE.DataTexture(data, N, N); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

/**
 * For the sheet's shader: `nightSky` turns the printed day into dusk and night.
 * It leaves in `land` what the lamps still light, and puts into `nightLight`
 * what glows by itself, as if the film were lit from behind: a sky has no
 * shadows of cacti on it.
 */
export const nightGlsl = () => /* glsl */ `
uniform sampler2D uRidge, uMoonFace; uniform vec3 uZenith, uLow, uGlow, uRose; uniform vec4 uMoon, uFall;
uniform float uDark, uVeil, uDeep, uStars, uFallLight; varying float vAlong; vec3 nightLight = vec3(0.);
float nh(vec2 p) {vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z);}
float nn(vec2 p) {vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(nh(i), nh(i + vec2(1., 0.)), f.x), mix(nh(i + vec2(0., 1.)), nh(i + vec2(1., 1.)), f.x), f.y);}
vec3 nightSky(vec3 land, vec2 uv, vec3 other) {
  if (uDark <= 0.) return land;
  // Above the ridge. Round the corners one stretch of the picture melts into another: there it runs from the one's to the other's.
  vec2 over = uv.yy - ${RIDGE_BASE} - vec2(texture2D(uRidge, vec2(uv.x, .5)).r, texture2D(uRidge, vec2(other.x, .5)).r);
  float rise = mix(over.x, over.y, other.y), edge = max(fwidth(uv.y), fwidth(rise) * .6) * .75 + 1e-5, sky = smoothstep(-edge, edge, rise);
  // (Some sky of the one is then below the ridge: that is dark hillside.)
  float stray = mix(smoothstep(-.012, -.002, over.x), smoothstep(-.012, -.002, over.y), other.y) * smoothstep(0., .004, min(other.y, 1. - other.y)) * (1. - sky);
  vec3 photo = land; land = mix(land, vec3(.060, .050, .052), stray);
  float y = ${LOW.toFixed(4)} + other.z * ${HEIGHT.toFixed(4)}, up = clamp((y - .44) / .26, 0., 1.);
  // --- The land: first in the last light, then in the moon's. What the sun lit in the photograph, the moon does now.
  float lum = dot(land, vec3(.2126, .7152, .0722)), toSun = exp(-pow((vAlong + .80) / .95, 2.)), glow = dot(uGlow, vec3(.6));
  vec3 last = land * mix(vec3(.20, .17, .25), vec3(.50, .30, .22), toSun) * (.35 + .65 * glow);
  vec3 cold = mix(vec3(lum), land, .34) * vec3(.66, .82, 1.06), moonlit = cold * (.050 + .15 * smoothstep(.02, .62, lum) * uMoon.w);
  // Far hills lie in a breath of the sky's own light.
  float haze = exp(-abs(rise) * 16.) * smoothstep(-.20, -.02, rise);
  vec3 ground = mix(last, moonlit, uDeep) + uLow * haze * .28;
  // --- The sky: the photograph's own clouds as long as there is light on them, without the sun.
  photo = min(photo, vec3(.60, .44, .30)) * mix(vec3(.30, .30, .46), vec3(1.15, .62, .42), toSun * .8 + .1) * (.25 + .75 * glow);
  float band = exp(-up * 5.2), east = .22 + .78 * exp(-pow((vAlong + .80) / 1.15, 2.));
  vec3 air = mix(uLow, uZenith, smoothstep(0., 1., pow(up, .62)));
  air += uGlow * band * east * .34 + uRose * exp(-pow((up - .34) / .30, 2.)) * (.30 + .70 * east);
  // The Milky Way: a soft band with a dark lane in it, washed out a little by the moon.
  float side = (vAlong - (${BAND.s})) * ${Math.sin(BAND.lean).toFixed(4)} - (y - ${BAND.y}) * ${Math.cos(BAND.lean).toFixed(4)};
  if (uStars > 0. && abs(side) < .26) {
    vec2 p = vec2(side, (vAlong - (${BAND.s})) * ${Math.cos(BAND.lean).toFixed(4)} + (y - ${BAND.y}) * ${Math.sin(BAND.lean).toFixed(4)});
    float cloudy = nn(p * 11. + 3.) * .50 + nn(p * 29.) * .32 + nn(p * 83.) * .18, lane = smoothstep(.055, .0, abs(side + .018 + .05 * (nn(p.yy * 9.) - .5))) * smoothstep(.30, .62, nn(p * 22. + 9.));
    air += vec3(.105, .112, .140) * uStars * exp(-pow(side / ${BAND.wide}, 2.)) * mix(.35, 1., smoothstep(.18, .78, cloudy)) * (1. - .66 * lane) * (.35 + .65 * up);
  }
  vec3 light = mix(photo, air, uDeep);
  // The moon, its ring of light in the air, and a star that falls.
  vec2 m = vec2(vAlong, y) - uMoon.xy; float far = length(m) / uMoon.z, disc = 1. - smoothstep(1. - 1.5 * fwidth(far), 1. + .25 * fwidth(far), far);
  vec3 face = texture2D(uMoonFace, m / uMoon.z / 2.12 + .5).rgb; float low = smoothstep(.56, .48, uMoon.y);
  vec3 pale = mix(vec3(1., .965, .89), vec3(1., .70, .42), low);
  light += pale * uMoon.w * (.155 * exp(-max(far - 1., 0.) * 1.15) + .060 * exp(-max(far - 1., 0.) * .30)) ;
  // (Its dark side is as bright as the air in front of it.)
  light += pale * pow(face, vec3(1.35)) * 1.08 * disc * uMoon.w;
  if (uFallLight > 0.) {
    vec2 a = uFall.zw, ab = uFall.xy - a, q = vec2(vAlong, y) - a; float k = clamp(dot(q, ab) / max(dot(ab, ab), 1e-8), 0., 1.), w = max(.0009, fwidth(y) * .62), d = length(q - ab * k) / w;
    light += vec3(.9, .96, 1.) * uFallLight * k * k * .9 * exp(-d * d) * (.0009 / w * .5 + .5);
  }
  // Cloud covers all of the sky and most of the light on the land.
  nightLight = mix(ground * (1. - .7 * uVeil), mix(light, vec3(.010, .012, .018), uVeil), sky) * uDark;
  // (The moon also finds a little colour in the picture's ink; the sky has none to give.)
  return land * (1. - uDark * mix(.90, 1., sky));
}`;
