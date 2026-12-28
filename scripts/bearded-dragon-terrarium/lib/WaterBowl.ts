import * as THREE from 'three';
import {POOL, WATER_LEVEL} from './Ground';

const {clamp} = THREE.MathUtils;
/** How much narrower it is from front to back. */
export const OVAL = .72;
/** Its section, as the feet feel it (r, y). */
export const SECTION: [number, number][] = [[0, .075], [.078, .075], [.086, .082], [.088, .099], [.078, .105], [.071, .096], [.068, .085], [0, .085]];
/** Rings on the water at the same time. */
const RINGS = 10;

/** The bowl as it is seen: the same, with its edges worn round and a little uneven from being cut by hand. */
export function bowlGeometry() {
  const line: THREE.Vector2[] = [], corner = SECTION.map(([r, y]) => new THREE.Vector2(r, y)), a = new THREE.Vector2(), b = new THREE.Vector2();
  corner.forEach((c, i) => {
    if (!i || i === corner.length - 1) {line.push(c.clone()); return;}
    const before = corner[i - 1], after = corner[i + 1], round = Math.min(.0042, c.distanceTo(before) * .46, c.distanceTo(after) * .46);
    a.copy(before).sub(c).setLength(round).add(c); b.copy(after).sub(c).setLength(round).add(c);
    // Set out a little, so that worn edges lie as high as the sharp ones do for the feet.
    const out = c.clone().sub(a.clone().add(b).multiplyScalar(.5)).multiplyScalar(.22);
    for (let k = 0; k <= 7; k++) {const t = k / 7, u = 1 - t; line.push(new THREE.Vector2(u * u * a.x + 2 * u * t * c.x + t * t * b.x, u * u * a.y + 2 * u * t * c.y + t * t * b.y).addScaledVector(out, 4 * u * t * .5));}
  });
  const g = new THREE.LatheGeometry(line, 128), p = g.attributes.position, rows = line.length;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z); if (r < .02) continue;
    const t = Math.atan2(z, x), edge = clamp((r - .066) / .012, 0, 1), wave = Math.sin(t * 3 + 1.1) * .5 + Math.sin(t * 5 + 4.2) * .35 + Math.sin(t * 11 + y * 260) * .22 + Math.sin(t * 23 - y * 410 + 2) * .10;
    const wide = 1 + edge * wave * .0065; p.setXYZ(i, x * wide, y + edge * clamp((y - .092) / .01, 0, 1) * (Math.sin(t * 4 + 2.6) * .5 + Math.sin(t * 9) * .3) * .0004, z * wide);
  }
  g.computeVertexNormals();
  // The first and the last column are the same edge.
  const n = g.attributes.normal, u = new THREE.Vector3(), v = new THREE.Vector3();
  for (let j = 0, last = n.count - rows; j < rows; j++) {u.fromBufferAttribute(n, j).add(v.fromBufferAttribute(n, last + j)).normalize(); n.setXYZ(j, u.x, u.y, u.z); n.setXYZ(last + j, u.x, u.y, u.z);}
  return g;
}

/** The same sandstone with its layers lying level all round, and dark where the water keeps it wet. */
export function bowlStone(rock: THREE.MeshStandardMaterial) {
  const m = rock.clone(), before = rock.onBeforeCompile; m.userData = rock.userData;
  m.onBeforeCompile = (s, r) => {
    before.call(rock, s, r);
    const swap = (from: string, to: string) => {if (!s.fragmentShader.includes(from)) throw new Error('the stone has changed: ' + from); s.fragmentShader = s.fragmentShader.replace(from, to);};
    swap('vStone.yz*4.', 'vStone.zy*4.+.37');
    swap('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
float bowlIn = 1. - smoothstep(.0715, .0765, length(vStone.xz)), bowlWet = bowlIn * (1. - smoothstep(${(WATER_LEVEL + .0012).toFixed(4)}, ${(WATER_LEVEL + .0042).toFixed(4)}, vStone.y + (sn(vStone*260.) - .5)*.0022));
diffuseColor.rgb *= 1. - .42*bowlWet; roughnessFactor = mix(roughnessFactor, .30, bowlWet*.8);`);
  };
  m.customProgramCacheKey = () => 'desert-bowl-v1';
  return m;
}

/** The water in it, on which every touch makes rings that run out and die away. */
export class BowlWater {
  readonly mesh: THREE.Mesh<THREE.CircleGeometry, THREE.MeshPhysicalMaterial>;
  /** Where (x, z), since when, how strong. */
  private rings = Array.from({length: RINGS}, () => new THREE.Vector4(0, 0, -100, 0));
  private next = 0;
  private time = {value: 0};

  constructor() {
    const look = new THREE.MeshPhysicalMaterial({color: 0x4c726a, transparent: true, opacity: .56, roughness: .10, metalness: .1, clearcoat: 1});
    look.onBeforeCompile = s => {
      s.uniforms.uTime = this.time; s.uniforms.uRings = {value: this.rings};
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPool;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPool = (modelMatrix * vec4(position, 1.)).xz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vPool; uniform float uTime; uniform vec4 uRings[${RINGS}];
// How the surface slopes: short waves run out from where it was touched, their front widening as it goes.
vec2 ringSlope(vec2 p) {
  vec2 all = vec2(0.);
  for (int i = 0; i < ${RINGS}; i++) {
    float t = uTime - uRings[i].z; if (t < 0. || t > 2.6) continue;
    vec2 to = p - uRings[i].xy; float d = length(to) + 1e-5, front = t * .085, wide = .006 + t * .010, back = (d - front) / wide;
    all += to / d * uRings[i].w * sin((d - front) * 1050.) * exp(-back * back) * exp(-t * 1.5) / (1. + d * 26.) * smoothstep(0., .004, d);
  }
  return all;
}`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
vec2 lean = ringSlope(vPool) + .010 * vec2(sin(vPool.y * 210. + uTime * .9), sin(vPool.x * 170. - uTime * .7));
normal = normalize((viewMatrix * vec4(-lean.x, 1., -lean.y, 0.)).xyz);
diffuseColor.rgb *= 1. + clamp((lean.x + lean.y) * 1.1, -.5, .9);`).replace('#include <clearcoat_normal_fragment_maps>', 'clearcoatNormal = normal;');
    };
    look.customProgramCacheKey = () => 'desert-bowl-water-v1';
    this.mesh = new THREE.Mesh(new THREE.CircleGeometry(.0725, 96), look);
    this.mesh.rotation.x = -Math.PI / 2; this.mesh.scale.y = OVAL; this.mesh.position.set(POOL.cx, WATER_LEVEL, POOL.cz);
  }

  /** Something touches it here (scene), `late` seconds from now. */
  touch(x: number, z: number, strength = 1, late = 0) {this.rings[this.next].set(x, z, this.time.value + late, strength * .62); this.next = (this.next + 1) % RINGS;}
  /** Whether this lies over it. */
  holds(x: number, z: number, margin = 0) {return Math.hypot(x - POOL.cx, (z - POOL.cz) / OVAL) < .0705 - margin;}
  step(time: number) {this.time.value = time;}
}
