import * as THREE from 'three';
import type {SkinUniforms} from './LizardModel';

/**
 * The lids of one eye: a ring of scaly skin on a sphere a little larger than
 * the eyeball, whose inner edge is the opening. Its corners stay where they
 * are; the lower lid does three quarters of the closing, so the lids meet in a
 * slightly arched line high on the eye, as in agamas. The skin belongs to the
 * edge: rows of scales come up out of the socket with it, and none is
 * stretched. Wide open the lids look as they always have; the finer skin comes
 * with the first fifth of the way down.
 *
 * Everything is worked out on the graphics card from two numbers per corner
 * of the net: how far round the opening it is, and which row it is in.
 */
const ROUND = 264, ROWS = [-2, -1, 0, .012, .03, .055, .085, .12, .16, .21, .27, .34, .42, .51, .61, .72, .84, 1];
/** Around the eye, in so many directions, the angle at which the skin of the face covers the lids. */
const RIM = 16;

let net: [THREE.BufferAttribute, THREE.BufferAttribute] | undefined;
/** The net is the same for every eye (x: the angle round the opening, y: the row). (The geometry round it is each eye's own: every one that three.js makes draws from Math.random for its name, and a seeded run must stay as it was.) */
function lidNet() {
  const g = new THREE.BufferGeometry(), [corners, faces] = net ??= weave(); g.setAttribute('position', corners); g.setIndex(faces); return g;
}
function weave(): [THREE.BufferAttribute, THREE.BufferAttribute] {
  const n = ROWS.length, at = new Float32Array(ROUND * n * 3), index = new Uint16Array(ROUND * (n - 1) * 6); let t = 0;
  for (let i = 0; i < ROUND; i++) for (let j = 0; j < n; j++) {
    const k = i * n + j, next = (i + 1) % ROUND * n + j;
    at[k * 3] = i / ROUND * Math.PI * 2; at[k * 3 + 1] = ROWS[j];
    if (j < n - 1) {index.set([k, next, k + 1, next, next + 1, k + 1], t); t += 6;}
  }
  return [new THREE.BufferAttribute(at, 3), new THREE.BufferAttribute(index, 1)];
}

/** How far the eye is seen between the scales of the face, in each direction round it. */
function socket(skin: THREE.BufferGeometry, rest: THREE.Matrix4, r: number) {
  const p = skin.attributes.position.array, m = rest.elements, rim = new Array<number>(RIM).fill(1.2);
  for (let i = 0; i < p.length; i += 3) {
    const x = p[i] - m[12], y = p[i + 1] - m[13], z = p[i + 2] - m[14], d = x * x + y * y + z * z;
    if (d > r * r * 2 || d < r * r * 1.21) continue;
    const up = x * m[4] + y * m[5] + z * m[6]; if (up < r * .25) continue;
    const h = Math.atan((x * m[0] + y * m[1] + z * m[2]) / up), v = Math.atan((x * m[8] + y * m[9] + z * m[10]) / up);
    const k = Math.round((Math.atan2(v, h) / Math.PI / 2 + 1) * RIM) % RIM; rim[k] = Math.min(rim[k], Math.hypot(h, v));
  }
  return rim;
}

const shared = /* glsl */ `
uniform float uOpen; varying vec3 vLid; varying vec3 vPlace; varying vec4 vSkin;
// Where the lids meet when they are shut (h: forward, v: up; radians on the lid).
float lidLine(float h){ return 0.09 + 0.20 * exp(-h * h * 3.2); }
// How much of the finer skin shows: none wide open.
float lidFine(){ float k = clamp((1.0 - uOpen) * 5.0, 0.0, 1.0); return k * k * (3.0 - 2.0 * k); }
`;

/** The lids of one eye. `rest` is the eye's place in the shape the body was modelled in, pupil along y; `r` the eyeball's radius. */
export function makeLids(skin: THREE.BufferGeometry, look: SkinUniforms, rest: THREE.Matrix4, r: number) {
  const open = {value: 1}, material = new THREE.MeshPhysicalMaterial({color: new THREE.Color(.5, .34, .2), roughness: .62, sheen: .3, sheenColor: new THREE.Color(.5, .42, .32)});
  material.onBeforeCompile = shader => {
    const {uPal, uTone, uDust, uWet, uWetMap, uWetPlace} = look;
    Object.assign(shader.uniforms, {uOpen: open, uRest: {value: rest}, uR: {value: r}, uRim: {value: socket(skin, rest, r)}, uPal, uTone, uDust, uWet, uWetMap, uWetPlace});
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
uniform mat4 uRest; uniform float uR; uniform float uRim[${RIM}];${shared}`)
      .replace('#include <beginnormal_vertex>', `
float ca = cos(position.x), sa = sin(position.x), k = lidFine(), o = max(uOpen, 0.0), b = 0.56 * o;
vec2 edge = vec2(0.66 * ca, b * sa), away = normalize(vec2(max(b, 0.30) * ca, 0.66 * sa));
edge.y += lidLine(edge.x) * (1.0 - o);
float w = max(position.y, 0.0), row = w * w * 0.5 + w * 0.5; w = row * (1.38 - dot(edge, away));
// The scales are counted along the edge from the front corner, as many above as below: the points of one lid fit between those of the other.
float turn = position.x < PI ? position.x : 2.0 * PI - position.x, count = 25.0 * mix(turn / PI, 0.5 - 0.5 * cos(turn), 0.55);
float tooth = (0.5 - 0.5 * cos(6.2832 * count)) * (0.013 + 0.007 * sin(floor(count) * 2.4)) * smoothstep(0.0, 0.3, abs(sa)) * k;
vec2 at = edge + away * w; at.y += (tooth - 0.007 * k) * (1.0 - smoothstep(0.0, 0.16, w));
at = clamp(at, -1.45, 1.45);
float round16 = fract(atan(at.y, at.x) / (2.0 * PI) + 1.0) * ${RIM}.0; int one = int(round16) % ${RIM};
float rim = mix(uRim[one], uRim[(one + 1) % ${RIM}], fract(round16)) - length(at);
vec3 q = normalize(vec3(tan(at.x), 1.0, tan(at.y)));
// The edge is a rounded lip that lies on the eyeball; behind it the lid follows the eye, fuller over the cornea, and sinks towards the socket.
float lip = position.y < -1.5 ? 1.0 : position.y < -0.5 ? 0.62 : 0.12 * (1.0 - smoothstep(0.0, 0.03, w));
float radius = 1.15 + k * (0.018 * exp(-w * 14.0) + 0.022 * exp(-dot(at + vec2(0.0, 0.08), at + vec2(0.0, 0.08)) * 5.0) - 0.035 * (1.0 - smoothstep(0.0, 0.22, rim)) - 0.142 * lip);
vec3 side = normalize(vec3(away.x, 0.0, away.y) - q * dot(q, vec3(away.x, 0.0, away.y)));
vec3 objectNormal = normalize(q - side * k * (lip * 1.1 - 0.35 * exp(-w * 14.0) * (1.0 - lip)));
vLid = q; vSkin = vec4(sa > 0.0 ? count + 0.5 : count, position.y < 0.0 ? 0.0 : w, rim, sa > 0.0 ? 1.0 : 0.0);`)
      .replace('#include <begin_vertex>', 'vec3 transformed = q * uR * radius; vPlace = (uRest * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
uniform vec3 uPal[8]; uniform float uTone; uniform float uDust; uniform float uWet; uniform sampler2D uWetMap; uniform vec4 uWetPlace;${shared}
vec3 lidHash(vec2 p){ return fract(sin(vec3(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)), dot(p, vec2(419.2, 371.9)))) * 43758.5453); }
float lidNoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(lidHash(i).x, lidHash(i + vec2(1, 0)).x, f.x), mix(lidHash(i + vec2(0, 1)).x, lidHash(i + vec2(1, 1)).x, f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float fine = lidFine();
// Wide open: rings of small scales around the opening, dark at the margin, fading to the face's tan.
vec3 q = normalize(vLid);
float h = atan(q.x, q.y), v = atan(q.z, q.y) - lidLine(h) * (1.0 - uOpen), high = max(0.56 * uOpen, 1e-3);
float e = (h / 0.66) * (h / 0.66) + (v / high) * (v / high), ringR = sqrt(e), ri = (ringR - 1.0) * 9.0;
float ang = atan(v, h) / 6.2832 * (26.0 + floor(max(ri, 0.0)) * 3.0);
float bead = 1.0 - smoothstep(0.25, 0.62, length(vec2(fract(ri), fract(ang + floor(ri) * 0.5)) - 0.5));
vec3 plain = mix(mix(vec3(0.16, 0.07, 0.025), vec3(0.42, 0.19, 0.055), smoothstep(1.0, 1.35, ringR)), vec3(0.36, 0.2, 0.07), smoothstep(1.6, 2.6, ringR));
plain *= (0.62 + 0.45 * bead) * (0.9 + 0.2 * fract(sin(dot(floor(vec2(ri, ang)), vec2(12.9, 78.2))) * 43758.5));
plain = mix(plain, vec3(0.03, 0.022, 0.016), (1.0 - smoothstep(1.0, 1.5, e)) * 0.9);
// Closing: granular scales in rows that run with the edge, smallest there, each a little out of line. (x: along, y: the row)
float w = vSkin.y; vec2 c = vec2(vSkin.x, log(1.0 + 2.1 * w) / 0.115 + 0.12) + vSkin.w * vec2(0.0, 60.0);
vec2 dcx = dFdx(c), dcy = dFdy(c), r1 = vec2(9.0), r2 = r1; vec3 id = vec3(0.0); float d1 = 9.0, d2 = 9.0, loose = smoothstep(0.03, 0.12, w);
for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
  float line = floor(c.y) + float(j); vec2 cell = vec2(floor(c.x - 0.5 * mod(line, 2.0)) + float(i), line); vec3 s = lidHash(cell);
  vec2 to = c - cell - vec2(0.5 + 0.5 * mod(line, 2.0), 0.5) - (s.xy - 0.5) * vec2(0.62, 0.6) * (0.35 + 0.65 * loose); float d = dot(to, to);
  if (d < d1) {d2 = d1; r2 = r1; d1 = d; r1 = to; id = s;} else if (d < d2) {d2 = d; r2 = to;}
}
d1 = sqrt(d1); d2 = sqrt(d2);
float gap = clamp((d2 - d1) / 0.55, 0.0, 1.0), seam = gap * gap * (3.0 - 2.0 * gap), dome = 1.0 - 1.3 * min(d1 * d1, 0.65), tall = seam * dome;
vec2 slope = 6.0 * gap * (1.0 - gap) / 0.55 * dome * (r2 / max(d2, 1e-3) - r1 / max(d1, 1e-3)) - (d1 < 0.806 ? 2.6 : 0.0) * seam * r1;
// The skin lies in shallow folds along the rows, more of them the farther it is gathered.
float fold = c.y * 0.42 + 0.9 * lidNoise(vec2(c.x * 0.35, c.y * 0.3)), crease = pow(0.5 + 0.5 * cos(fold * 6.2832), 6.0) * smoothstep(0.10, 0.2, w);
slope.y -= 2.0 * crease * sin(fold * 6.2832) * -0.42;
float sharp = 1.0 - smoothstep(0.45, 1.3, max(length(dcx), length(dcy)));
// The colours of the skin round the eye, in every colour form: orange-brown, mottled, darker in the socket.
float mott = lidNoise(vPlace.xy * 7.0 + 3.0), up = smoothstep(-0.9, 0.5, vLid.z);
vec3 col = mix(uPal[0], mix(uPal[3], uPal[0], 0.25), 0.25 + 0.5 * mott);
col = mix(mix(col, uPal[5] * 1.1, 0.58), vec3(0.2, 0.085, 0.025), 0.30 * (1.0 - smoothstep(0.05, 0.45, vSkin.z)));
col = mix(col, uPal[1], 0.22 * (1.0 - smoothstep(0.05, 0.3, w)));
col = mix(col, col * vec3(0.4, 0.37, 0.36), max(uTone, 0.0) * 0.52);
col = mix(col, col * 1.28 + vec3(0.03, 0.022, 0.01), max(-uTone, 0.0) * 0.36);
float odd = fract(id.z * 17.31), tint = (0.86 + 0.28 * id.z) * (odd < 0.10 ? 0.62 : odd > 0.9 ? 1.25 : 1.0);
col *= mix(0.86, tint * (0.74 + 0.40 * tall), sharp) * (1.0 - 0.35 * crease * sharp);
vec3 wetHere = texture2D(uWetMap, (vPlace.xz - uWetPlace.xy) / uWetPlace.zw).rgb;
float wet = clamp(max(uWet, wetHere.r) * 1.35 - 0.35 * tall * sharp * (1.0 - wetHere.r), 0.0, 1.0);
col = mix(col, vec3(0.45, 0.37, 0.27), uDust * up * (0.5 + 0.5 * mott) * (1.0 - wet));
col = mix(col, col * col * 0.55 + col * vec3(0.52, 0.47, 0.43), wet * 0.85);
// Between the lids, and where they go in under the skin of the face, little light comes.
float dim = mix(0.10, 1.0, smoothstep(0.0, 0.028, w)) * mix(0.42, 1.0, smoothstep(-0.08, 0.2, vSkin.z));
col *= mix(1.0, dim, 0.8);
// The bare inner edge: dark, and moist.
float inner = 1.0 - smoothstep(0.0, 0.007, w); col = mix(col, vec3(0.035, 0.022, 0.017), inner);
diffuseColor.rgb = mix(plain, col * vec3(1.07, 0.95, 0.82), fine);
`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(0.62, mix(mix(0.74, 0.55, tall * sharp), 0.24, max(wet * 0.85, inner * 0.6)), fine);')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\ninner *= min(fine * 5.0, 1.0);\n#ifdef USE_SHEEN\nmaterial.sheenColor *= mix(1.0, 0.35, fine) * (1.0 - inner);\n#endif\nmaterial.specularColor *= 1.0 - 0.6 * inner;')
      .replace('#include <normal_fragment_maps>', `{
  vec2 g = slope * sharp * fine * (1.0 - inner) * (1.0 - 0.35 * wet) * 0.00006;
  vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), ax = cross(py, normal), ay = cross(normal, px); float det = dot(px, ax);
  normal = normalize(abs(det) * normal - sign(det) * (dot(g, dcx) * ax + dot(g, dcy) * ay));
}`)
      .replace('#include <aomap_fragment>', `
{ float ao = mix(1.0, dim * mix(1.0, 0.8 + 0.2 * tall, sharp), fine);
  reflectedLight.indirectDiffuse *= ao; reflectedLight.indirectSpecular *= ao; reflectedLight.directDiffuse *= mix(1.0, ao, 0.5); reflectedLight.directSpecular *= ao; }`);
  };
  material.customProgramCacheKey = () => 'lizard-lids-v1';
  const lid = new THREE.Mesh(lidNet(), material); lid.frustumCulled = false; lid.receiveShadow = true;
  return {lid, open};
}
