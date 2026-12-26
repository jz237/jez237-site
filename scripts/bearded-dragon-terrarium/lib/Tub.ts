import * as THREE from 'three';
import {TANK} from './Case';
import {BASK} from './Ground';
import {HIDE} from './Layout';

/**
 * A low, wide bathing dish of glazed stoneware for the open sand: 48 by 35 cm.
 * The rim stands 23 mm above the sand and the water 15 mm deep, which reaches a
 * grown bearded dragon's elbows and lets it hold its head clear lying down. Both
 * sides of the rim are gentle enough for a paw to stand on.
 */
export const TUB = {a: .206, b: .141, out: .034, in: .038, crest: .004, rim: .0962, floor: .0772, foot: .0695, level: .0924};
/** How far the rim's foot reaches from the middle, along and across. */
export const TUB_REACH = {x: TUB.a + TUB.crest + TUB.out, z: TUB.b + TUB.crest + TUB.out};

const smooth = (t: number) => {t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t);};
/** Height of the dish, `s` metres outward of the rim's middle line. */
export function tubHeight(s: number) {
  const {crest, out, in: inner, rim, floor, foot} = TUB;
  if (s > 0) return foot + (rim - foot) * (1 - smooth((s - crest) / out));
  return floor + (rim - floor) * (1 - smooth((-s - crest) / inner));
}
/** Where the water meets the inside of the dish, inward of the rim's middle line. */
const SHORE = (() => {let s = -TUB.crest; while (tubHeight(s) > TUB.level) s -= .0002; return s;})();
/** The point `s` metres outward of the rim's middle line, at angle `t` round it. */
export function onRim(t: number, s: number): [number, number] {
  const c = Math.cos(t), q = Math.sin(t), l = Math.hypot(c / TUB.a, q / TUB.b);
  return [TUB.a * c + c / TUB.a / l * s, TUB.b * q + q / TUB.b / l * s];
}
/** Roughly how far (x, z) lies outward of the rim's middle line; both from the dish's middle. */
export function offRim(x: number, z: number) {
  const {a, b} = TUB, k = Math.hypot(x / a, z / b), l = Math.hypot(x / (a * a), z / (b * b));
  return l < 1e-6 ? -b : k * (k - 1) / l;
}

/** `plain`: the flat floor as strips from side to side, of which whatever lies on it touches only a few. */
export function dishGeometry(N = 160, M = 16, plain = false) {
  const rows: [number, number][] = [], at: number[] = [], index: number[] = [];
  for (let i = 0; i <= M; i++) rows.push([TUB.crest + TUB.out * (1 - i / M), 0]);
  for (let i = 0; i <= M; i++) rows.push([-TUB.crest - TUB.in * i / M, 0]);
  if (!plain) for (const s of [.066, .10]) rows.push([-s, 0]);
  for (const [s] of rows) for (let k = 0; k < N; k++) {
    const t = k / N * Math.PI * 2, [x, z] = onRim(t, s);
    // Thrown by hand and pressed oval: nowhere quite even.
    at.push(x, tubHeight(s) + (s > -.006 ? .0004 : 0) * Math.sin(t * 3 + 1 + s * 40), z);
  }
  const last = (rows.length - 1) * N;
  for (let r = 0; r < rows.length - 1; r++) for (let k = 0; k < N; k++) {const a = r * N + k, b = r * N + (k + 1) % N; index.push(a, a + N, b, b, a + N, b + N);}
  const middle = at.length / 3; at.push(0, TUB.floor, 0, 0, TUB.foot, 0);
  if (plain) for (const [o, up] of [[last, true], [0, false]] as const) for (let i = 0; i < N / 2; i++) {
    const a = o + i, b = o + (N - i) % N, c = o + i + 1, d = o + N - i - 1;
    for (const [p, q, r] of [[a, b, c], [c, b, d]]) if (p !== q && q !== r && p !== r) up ? index.push(p, q, r) : index.push(p, r, q);
  }
  else for (let k = 0; k < N; k++) index.push(last + k, middle, last + (k + 1) % N, k, (k + 1) % N, middle + 1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setIndex(index); g.computeVertexNormals();
  return g;
}

/**
 * The water in the dish: a sheet of small waves, worked out on a grid. Whatever
 * moves in it pushes the water out of its way, and the waves run to the rim and
 * back. Its slopes and the light they gather are handed on as a picture.
 */
export class Ripples {
  readonly nx = 120; readonly nz = 82;
  readonly cell = TUB.a * 2 / 118;
  readonly texture: THREE.DataTexture;
  private h: Float32Array; private was: Float32Array; private wet: Uint8Array;
  private data: Uint8Array;
  private calm = 0;
  /** Greatest slope just now. */
  busy = 0;

  constructor() {
    const n = this.nx * this.nz;
    this.h = new Float32Array(n); this.was = new Float32Array(n); this.wet = new Uint8Array(n); this.data = new Uint8Array(n * 4);
    for (let j = 0; j < this.nz; j++) for (let i = 0; i < this.nx; i++) if (i && j && i < this.nx - 1 && j < this.nz - 1 && offRim(this.x(i), this.z(j)) < SHORE) this.wet[j * this.nx + i] = 1;
    this.texture = new THREE.DataTexture(this.data, this.nx, this.nz); this.texture.magFilter = this.texture.minFilter = THREE.LinearFilter;
    this.picture();
  }
  private x(i: number) {return (i - (this.nx - 1) / 2) * this.cell;}
  private z(j: number) {return (j - (this.nz - 1) / 2) * this.cell;}
  /** Width and depth the picture covers (m). */
  get size() {return new THREE.Vector2(this.nx * this.cell, this.nz * this.cell);}

  /** Lifts the water by `by` (m) in a round place; below zero presses it down. Positions from the dish's middle. */
  push(x: number, z: number, r: number, by: number) {
    if (Math.abs(by) < 1e-8) return;
    const {nx, nz, cell, h, wet} = this, ci = x / cell + (nx - 1) / 2, cj = z / cell + (nz - 1) / 2, n = Math.ceil(r / cell);
    for (let j = Math.max(1, Math.floor(cj) - n); j <= Math.min(nz - 2, Math.ceil(cj) + n); j++) for (let i = Math.max(1, Math.floor(ci) - n); i <= Math.min(nx - 2, Math.ceil(ci) + n); i++) {
      const q = ((i - ci) ** 2 + (j - cj) ** 2) * cell * cell / (r * r), k = j * nx + i;
      if (q < 1 && wet[k]) h[k] += by * (1 - q) * (1 - q);
    }
    this.calm = 0;
  }

  step(dt: number) {
    if ((this.calm += dt) > 6) return;
    const {nx, nz, wet, cell} = this, SUB = 3, t = dt / SUB;
    // Waves this short run at about a third of a metre a second in such shallow water.
    const c = Math.min(.45, (.33 * t / cell) ** 2), keep = Math.exp(-2.1 * t);
    for (let s = 0; s < SUB; s++) {
      const {h, was} = this;
      for (let j = 1; j < nz - 1; j++) for (let k = j * nx + 1, end = k + nx - 2; k < end; k++) {
        if (!wet[k]) continue;
        const v = h[k], l = wet[k - 1] ? h[k - 1] : v, r = wet[k + 1] ? h[k + 1] : v, u = wet[k - nx] ? h[k - nx] : v, d = wet[k + nx] ? h[k + nx] : v;
        was[k] = (v + (v - was[k]) * keep + c * (l + r + u + d - 4 * v)) * .9994;
      }
      // The state before the last now holds the next one.
      this.h = was; this.was = h;
    }
  }

  /** Writes slopes and gathered light into the picture. */
  picture() {
    const {nx, nz, h, wet, cell, data} = this; let most = 0;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const k = j * nx + i, o = k * 4;
      if (!wet[k]) {data[o] = data[o + 1] = data[o + 2] = 128; data[o + 3] = 0; continue;}
      const v = h[k], l = wet[k - 1] ? h[k - 1] : v, r = wet[k + 1] ? h[k + 1] : v, u = wet[k - nx] ? h[k - nx] : v, d = wet[k + nx] ? h[k + nx] : v;
      const sx = (r - l) / (2 * cell), sz = (d - u) / (2 * cell), bend = (4 * v - l - r - u - d) / (cell * cell);
      most = Math.max(most, Math.abs(sx), Math.abs(sz));
      data[o] = 128 + Math.max(-127, Math.min(127, sx * 300)); data[o + 1] = 128 + Math.max(-127, Math.min(127, sz * 300));
      data[o + 2] = 128 + Math.max(-127, Math.min(127, bend * 1.3)); data[o + 3] = 255;
    }
    this.busy = most; this.texture.needsUpdate = true;
  }
  get still() {return this.calm > 6;}
}

/** What a mirror of water in the case would show: two bright lamps, the dark wire roof between them, pale walls. */
export const CASE_LIGHT = `
uniform vec3 uWarm, uCool; uniform float uDay;
vec3 caseLight(vec3 p, vec3 r) {
  vec3 wall = mix(vec3(.055, .043, .032), vec3(.20, .19, .17), smoothstep(-.1, .5, r.y)) * (.10 + .90 * uDay);
  if (r.y < .02) return wall;
  vec2 q = p.xz + r.xz * ((${TANK.h.toFixed(3)} - p.y) / r.y);
  vec3 up = vec3(.05, .052, .055) * (.25 + .75 * uDay);
  float a = length(q - vec2(${BASK.x.toFixed(3)}, ${(BASK.z + .01).toFixed(3)})), b = length(q - vec2(${(HIDE.x + .045).toFixed(3)}, ${(HIDE.z + .125).toFixed(3)}));
  up += uWarm * (26. * (1. - smoothstep(.028, .07, a)) + .16 * exp(-a * 5.)) + uCool * (22. * (1. - smoothstep(.028, .07, b)) + .16 * exp(-b * 5.));
  // The tube along the back of the roof.
  up += uCool * 1.6 * (1. - smoothstep(.006, .02, abs(q.y + ${(TANK.d / 2 - .037).toFixed(3)}))) * step(abs(q.x + .44), .5);
  float roof = max(smoothstep(${(TANK.w / 2).toFixed(3)}, ${(TANK.w / 2 + .25).toFixed(3)}, abs(q.x)), smoothstep(${(TANK.d / 2).toFixed(3)}, ${(TANK.d / 2 + .25).toFixed(3)}, abs(q.y)));
  return mix(up, wall, roof);
}`;
export const caseLight = {uWarm: {value: new THREE.Color()}, uCool: {value: new THREE.Color()}, uDay: {value: 1}};

/** The dish with its water. Nothing of it is made before it is first wanted. */
export class Tub {
  readonly mesh: THREE.Mesh;
  readonly water: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  readonly ripples = new Ripples();
  /** The same shape with a tenth of the triangles, within .3 mm: what the feet feel. */
  readonly solid = new THREE.Mesh(dishGeometry(48, 7, true));

  constructor() {
    this.solid.name = 'bathing-dish'; this.mesh = new THREE.Mesh(dishGeometry(), this.glaze()); this.mesh.name = 'bathing-dish';
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.water = new THREE.Mesh(this.sheet(), this.surface()); this.water.position.y = TUB.level; this.water.frustumCulled = false;
  }

  /** Cream glaze, thin and rust-brown where it ran off the edges, speckled with iron; bare clay at the foot. */
  private glaze() {
    const m = new THREE.MeshPhysicalMaterial({color: 0xffffff, roughness: .2, clearcoat: .35, clearcoatRoughness: .08});
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, caseLight, {uRipples: {value: this.ripples.texture}, uSpan: {value: this.ripples.size}});
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTub;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTub = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vTub; uniform sampler2D uRipples; uniform vec2 uSpan; uniform float uDay;
float th(vec2 p) {return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);}
float tn(vec2 p) {vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(th(i), th(i + vec2(1, 0)), f.x), mix(th(i + vec2(0, 1)), th(i + 1.), f.x), f.y);}
float specks(vec2 p, float few) {vec2 i = floor(p), c = i + .2 + .6 * vec2(th(i + 3.), th(i + 9.)); float r = .05 + .22 * th(i + 5.) * th(i + 2.); return step(few, th(i)) * (.4 + .6 * th(i + 8.)) * (1. - smoothstep(r * .7, r, length(p - c)));}
float tubBare;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
{
  vec2 e = vTub.xz / vec2(${TUB.a.toFixed(3)}, ${TUB.b.toFixed(3)}), q = vTub.xz;
  float k = length(e), off = k * (k - 1.) / max(length(e / vec2(${TUB.a.toFixed(3)}, ${TUB.b.toFixed(3)})), 1e-4), round = atan(e.y, e.x);
  float cloud = tn(q * 38.) * .55 + tn(q * 97.) * .3 + tn(q * 260.) * .15;
  // Faint rings left by the potter's fingers.
  float ring = .5 + .5 * sin(k * 95. + cloud * 3.);
  vec3 cream = mix(vec3(.52, .42, .275), vec3(.66, .555, .39), cloud) * (.975 + .04 * ring);
  // Where the glaze ran off the rim it is thin and the iron in the clay shows through.
  float w = off - .001 + .006 * (tn(vec2(round * 7., 2.)) - .5) + .004 * (tn(q * 90.) - .5);
  float thin = exp(-pow(w / (w > 0. ? .0062 : .0042), 2.)) * (.55 + .45 * tn(vec2(round * 23., 5.)));
  vec3 c = mix(cream, vec3(.33, .185, .085) * (.8 + .4 * cloud), thin);
  float s = max(specks(q * 260., .90) * .75, max(.7 * specks(q.yx * 610. + 7., .86), .5 * specks(q * 1150. + 3., .82)));
  c = mix(c, vec3(.17, .10, .05), s);
  // Outside it was dipped only so far: the rest is bare clay with the marks of the turning.
  float edge = off - .0205 - .0035 * (tn(vec2(round * 1.7, 1.)) - .5) - .0012 * (tn(vec2(round * 11., 6.)) - .5);
  tubBare = smoothstep(-.00025, .00025, edge);
  // It lies thickest, and darkest, just before it ends.
  c = mix(c, vec3(.36, .27, .15), .45 * smoothstep(-.0045, -.0005, edge) * step(0., off));
  float turned = .5 + .5 * sin(off * 2600. + 3. * tn(vec2(round * 5., off * 90.)));
  vec3 clay = mix(vec3(.36, .205, .105), vec3(.50, .32, .19), tn(q * 60.) * .5 + tn(q * 1100.) * .35 + turned * .15);
  c = mix(c, clay * (1. - .35 * smoothstep(.0012, 0., edge)), tubBare);
  // Light gathered and spread by the waves above.
  float deep = smoothstep(${TUB.level.toFixed(4)}, ${(TUB.level - .003).toFixed(4)}, vTub.y) * step(off, 0.);
  float gather = texture2D(uRipples, vTub.xz / uSpan + .5).b * 2. - 1.;
  c *= 1. + deep * clamp(gather * 1.6, -.35, 1.3);
  diffuseColor.rgb *= c;
}`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .92, tubBare);')
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat *= 1. - tubBare;');
    };
    m.customProgramCacheKey = () => 'bathing-dish-v1';
    return m;
  }

  private sheet() {
    const N = 96, at = [0, 0, 0], index: number[] = [];
    // A little too wide: the dish itself trims it to the shore.
    for (let k = 0; k < N; k++) {const [x, z] = onRim(k / N * Math.PI * 2, SHORE + .0025); at.push(x, 0, z);}
    for (let k = 0; k < N; k++) index.push(0, 1 + (k + 1) % N, 1 + k);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setIndex(index);
    return g;
  }

  /**
   * Clear water, drawn over the finished picture of what lies behind it: each
   * point shows what the bent ray under the surface meets, and mirrors the lamps.
   */
  private surface() {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, defines: {STEPS: 20, WAY: 18, ROUND: 14},
      uniforms: {...caseLight, uRipples: {value: this.ripples.texture}, uSpan: {value: this.ripples.size}, uBehind: {value: null}, uFar: {value: null},
        uPixel: {value: new THREE.Vector2()}, uTilt: {value: new THREE.Vector2()}, uCam: {value: new THREE.Matrix4()}, uBack: {value: new THREE.Matrix4()}},
      vertexShader: `varying vec3 vAt, vHere; void main() {vHere = position; vec4 w = modelMatrix * vec4(position, 1.); vAt = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;}`,
      fragmentShader: `precision highp float;
varying vec3 vAt, vHere; uniform sampler2D uRipples, uBehind, uFar; uniform vec2 uSpan, uPixel, uTilt; uniform mat4 uCam, uBack;
${CASE_LIGHT}
float farAt(vec2 at) {vec3 d = texture2D(uFar, at).rgb; return d.g + d.b;}
vec2 seen(vec3 p) {vec4 c = uCam * vec4(p, 1.); return clamp(c.xy / c.w * .5 + .5, .001, .999);}
// The point in the case that the picture shows there.
vec3 placeAt(vec2 at) {vec4 w = uBack * vec4(at * 2. - 1., 1., 1.); return cameraPosition + normalize(w.xyz / w.w - cameraPosition) * farAt(at);}
float off(vec2 q) {vec2 e = q / vec2(${TUB.a.toFixed(3)}, ${TUB.b.toFixed(3)}); float k = length(e); return k * (k - 1.) / max(length(e / vec2(${TUB.a.toFixed(3)}, ${TUB.b.toFixed(3)})), 1e-4);}
float bed(vec2 q) {return mix(${TUB.rim.toFixed(4)}, ${TUB.floor.toFixed(4)}, smoothstep(0., 1., (-off(q) - ${TUB.crest.toFixed(4)}) / ${TUB.in.toFixed(4)}));}
// How the surface leans: the waves, and the water that clings to the glaze and curves up to meet it within a narrow brim (no narrower than a pixel).
vec3 lean(vec3 here, float brim) {
  vec2 slope = (texture2D(uRipples, here.xz / uSpan + .5).rg * 255. - 128.) / 300. + uTilt;
  float shore = ${SHORE.toFixed(4)} - off(here.xz);
  vec2 e = here.xz / vec2(${TUB.a.toFixed(3)} * ${TUB.a.toFixed(3)}, ${TUB.b.toFixed(3)} * ${TUB.b.toFixed(3)}); e /= max(length(e), 1e-4);
  return normalize(vec3(-slope.x, 1., -slope.y) - vec3(e.x, 0., e.y) * .6 * (.0014 / brim) * exp(-max(shore, 0.) / brim));
}
/**
 * What is seen through the surface at a point. The bent ray goes down as far as
 * the glaze, whose shape is known, or less far where skin lies higher, on an
 * average of what is round about: so the picture is only ever bent, never torn.
 * What stands high, a leg, the rim, a spine of the beard, hides what lies behind
 * it: towards such an edge the water bends less and less.
 */
vec4 below(vec3 at, vec3 here, float fine, float brim) {
  vec3 ray = normalize(at - cameraPosition), t = refract(ray, lean(here, brim), .75); float full = 0.;
  for (int i = 0; i < 4; i++) full = max(0., ${TUB.level.toFixed(4)} - bed(here.xz + t.xz * full)) / max(.25, -t.y);
  vec4 from = uCam * vec4(at, 1.), way = uCam * vec4(t, 0.);
  #define ON(s) ((from.xy + way.xy * (s)) / (from.w + way.w * (s)) * .5 + .5)
  vec2 uv = ON(0.), wide = uPixel * clamp(.003 / fine, 1.5, 24.); float went = 0.;
  for (int i = 0; i < ROUND; i++) {
    float k = float(i) + .5, turn = k * 2.39996; vec3 p = placeAt(uv + wide * sqrt(k / float(ROUND)) * vec2(cos(turn), sin(turn)));
    went += clamp((at.y - p.y) / max(.25, -t.y), 0., full);
  }
  went /= float(ROUND);
  // How far it is, that way in the picture, to something that stands well off the glaze or out of the water.
  float free = went;
  for (int i = 0; i < WAY; i++) {
    float s = 2. * went * float(i) / float(WAY); vec3 p = placeAt(ON(s)) - at;
    float high = max(smoothstep(.004, .012, p.y + ${TUB.level.toFixed(4)} - bed(p.xz + here.xz)), step(.0004, p.y));
    free = min(free, mix(went, s * .5, high));
  }
  went = free;
  vec2 shift = ON(went) - uv;
  // (Beyond the edge of the picture there is nothing to be fetched: towards it the water bends less and less.)
  vec2 room = mix(uv, 1. - uv, step(0., shift)) / max(abs(shift) * 3., vec2(1e-5));
  shift *= min(1., min(room.x, room.y));
  // Glaze shines far less under water than in the air.
  vec3 c = texture2D(uBehind, uv + shift).rgb; float peak = max(c.r, max(c.g, c.b)), dull = .25 + .25 * uDay;
  return vec4(c * (peak > dull ? (dull + (peak - dull) * .15) / peak : 1.), went);
}
void main() {
  vec2 uv = gl_FragCoord.xy * uPixel;
  vec3 ray = normalize(vAt - cameraPosition), across = dFdx(vAt), down = dFdy(vAt);
  float fine = length(across), shore = ${SHORE.toFixed(4)} - off(vHere.xz), brim = max(.0014, 1.6 * fwidth(shore));
  // How deep it is here: down to the glaze, or to a skin that stands off it.
  vec3 skin = placeAt(uv) - vAt; float glaze = ${TUB.level.toFixed(4)} - bed(vHere.xz), depth = max(0., -skin.y), stands = smoothstep(.002, .004, ${TUB.level.toFixed(4)} - bed(vHere.xz + skin.xz) - depth - 2. * fwidth(glaze));
  depth = mix(glaze, depth, stands);
  vec3 n = lean(vHere, brim);
  // Twice for each pixel: what lies under water has no softened edges of its own.
  vec3 aside = (across + down * .5) * .25;
  vec4 one = below(vAt + aside, vHere + aside, fine, brim), two = below(vAt - aside, vHere - aside, fine, brim);
  vec3 under = .5 * (one.rgb * exp(-one.a * vec3(3.6, 1.4, 1.8)) + two.rgb * exp(-two.a * vec3(3.6, 1.4, 1.8)));
  float f = .02 + .98 * pow(1. - clamp(dot(-ray, n), 0., 1.), 5.);
  vec3 r = reflect(ray, n); r.y = abs(r.y); vec3 mirror = caseLight(vAt, r);
  // Near things are mirrored as far as the picture shows them.
  if (f > .04) {
    float last = 0.;
    for (int i = 1; i <= STEPS; i++) {
      float s = .13 * pow(float(i) / float(STEPS), 1.7); vec3 q = vAt + r * s; vec2 at = seen(q);
      if (distance(q, cameraPosition) > farAt(at)) {
        float a = last, b = s;
        for (int m = 0; m < 5; m++) {float h = (a + b) * .5; vec3 w = vAt + r * h; if (farAt(seen(w)) < distance(w, cameraPosition)) b = h; else a = h;}
        vec3 w = vAt + r * b; at = seen(w); vec3 p = placeAt(at);
        float far = distance(w, p); if (far < .008 && p.y > vAt.y) {mirror = mix(mirror, texture2D(uBehind, at).rgb, (1. - smoothstep(.09, .13, b)) * (1. - smoothstep(.003, .008, far)) * smoothstep(3., 10., shore / brim)); break;}
      }
      last = s;
    }
  }
  // (A lamp in the curved brim would be a string of single bright points.)
  mirror = min(mirror, vec3(.5 + 40. * smoothstep(1., 4., shore / brim)));
  vec3 c = mix(under, mirror, min(f, .85));
  // Along skin the lifted edge is a dark hairline with a bright one beside it; from farther off, both are fainter and wider.
  float hair = max(.0006, fine * 1.3), faint = stands * .0006 / hair;
  c *= 1. - .34 * faint * exp(-pow((depth - hair * .5) / hair, 2.));
  c += caseLight(vAt, normalize(vec3(-ray.x * .5, 1., -ray.z * .5))) * .22 * faint * exp(-pow((depth - hair * 2.7) / hair, 2.));
  gl_FragColor = vec4(c, clamp(shore / max(fwidth(shore), 1e-5) + .5, 0., 1.));
}`,
    });
  }
  /** Hands the water the picture behind it. */
  show(behind: THREE.Texture, far: THREE.Texture, camera: THREE.Camera, width: number, height: number) {
    const u = this.water.material.uniforms;
    u.uBehind.value = behind; u.uFar.value = far; u.uPixel.value.set(1 / width, 1 / height);
    u.uCam.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); u.uBack.value.copy(u.uCam.value).invert();
  }
}
