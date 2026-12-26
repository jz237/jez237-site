import * as THREE from 'three';
import type {Nav} from './Nav';
import type {Surface} from './Surface';
import type {Visitor} from './Prey';
import {Rolling, type Part} from './Rolling';
import {Sculpt, asShell, blend, bump, contactShade, mix, smooth, type CricketUniforms, type V3} from './CricketShape';

interface Look {geometry: THREE.BufferGeometry; material: THREE.Material; shade: {geometry: THREE.BufferGeometry; material: THREE.Material}}

/** What a blueberry and a ball have in common: they lie about, roll, and are drawn turning over the shadow beneath them. */
abstract class Round implements Visitor {
  abstract readonly kind: 'blueberry' | 'ball';
  readonly group = new THREE.Group();
  readonly pos = new THREE.Vector3();
  readonly body: Rolling;
  protected mesh?: THREE.Mesh;
  private shade?: THREE.Mesh;
  heading = 0; airborne = true; caught = false; eaten = false; struggle = 0; consumed = 0; jaws: number | null = null;
  yielding = false;
  age = 0;

  constructor(at: THREE.Vector3, body: Rolling, look?: Look) {
    this.body = body; body.at.copy(at); body.at.y += body.r; this.group.position.copy(body.at); this.pos.copy(at);
    // It falls turning a little, as it left the hand.
    body.turned.setFromEuler(new THREE.Euler(at.x * 97 % 3, at.z * 61 % 3, at.x * 31 % 3)); body.spin.set(3, 1, -4);
    if (!look) return;
    this.mesh = new THREE.Mesh(look.geometry, look.material); this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.shade = new THREE.Mesh(look.shade.geometry, look.shade.material); this.shade.renderOrder = 1;
    this.group.add(this.mesh, this.shade); this.mesh.quaternion.copy(body.turned);
  }
  startle() {}
  update(dt: number, _surface: Surface, _nav: Nav, _dragon: THREE.Vector3 | null) {this.age += dt;}
  /** Rolls on, once the dragon has moved. */
  roll(dt: number, surface: Surface, parts: readonly Part[], _dragon?: THREE.Vector3) {
    const {body, group, mesh, shade} = this;
    if (this.caught) {if (shade) shade.visible = false; return;}
    body.step(dt, surface, parts, this.yielding);
    const floor = body.onSand || body.at.y - body.r < surface.heightAt(body.at.x, body.at.z) - .004 ? surface.groundAt(body.at.x, body.at.z) : surface.heightAt(body.at.x, body.at.z);
    this.airborne = !body.grounded && body.at.y - body.r > floor + .012;
    group.position.copy(body.at);
    if (mesh) mesh.quaternion.copy(body.turned);
    if (shade) {const over = body.at.y - body.r - floor; shade.visible = over < body.r * .5; shade.position.y = floor - body.at.y + .0012; shade.scale.setScalar(1 - over / body.r * .5);}
  }
  *moves() {yield this.group; if (this.mesh) yield this.mesh;}
  dispose() {}
}

/** A blueberry: it hops once or twice, runs into a hollow, and is squashed in the end. */
export class Blueberry extends Round {
  readonly kind = 'blueberry';
  private wait = 0;
  private squashed = 0;
  constructor(at: THREE.Vector3, look?: Look & {tint: THREE.Color}) {
    super(at, new Rolling(.0074, .075, .42), look); if (!look) return;
    // Squashed, the bloom is gone and the dark flesh shows.
    const whole = new THREE.Color(1, 1, 1), pulp = new THREE.Color(.42, .10, .20), light = .85 + Math.random() * .3;
    this.mesh!.onBeforeRender = () => {look.tint.copy(whole).lerp(pulp, this.squashed).multiplyScalar(light); (look.material as THREE.ShaderMaterial).uniformsNeedUpdate = true;};
  }
  override update(dt: number, ...rest: [Surface, Nav, THREE.Vector3 | null]) {
    super.update(dt, ...rest);
    // The strike is over sooner than this, whatever became of it.
    this.wait = this.yielding ? this.wait + dt : 0; if (this.wait > .8) this.yielding = false;
    if (!this.caught || !this.mesh) return;
    // Whole until the first bite; then it bursts, lies flat between the jaws and goes in.
    const k = smooth(0, .13, this.consumed), {mesh} = this;
    mesh.quaternion.slerp(new THREE.Quaternion(), 1 - Math.exp(-dt * 12));
    mesh.scale.set(1 + .12 * k - .5 * this.consumed, 1 - .52 * k - .2 * this.consumed, 1 + .12 * k - .5 * this.consumed);
    // It is held up between the lips, not under them.
    mesh.position.y = .0034 * (1 - k); this.squashed = k;
  }
  override roll(dt: number, surface: Surface, parts: readonly Part[]) {
    super.roll(dt, surface, parts);
    if (!this.caught) {this.pos.copy(this.body.at); this.pos.y -= this.body.r;}
  }
}

/** A cork ball. The dragon makes for the point of it that is nearest to its snout. */
export class Ball extends Round {
  readonly kind = 'ball';
  moving = false;
  tempting = false;
  /** How readily it goes up to it (0..1). */
  bold = .5;
  private left = 0;
  private soon = 0;
  private bored = 12;
  private rolled = 0;
  constructor(at: THREE.Vector3, look?: Look) {super(at, new Rolling(.0235, .042, .55), look);}
  override roll(dt: number, surface: Surface, parts: readonly Part[], dragon?: THREE.Vector3) {
    super.roll(dt, surface, parts);
    const {body, pos} = this, was = this.moving;
    this.moving = body.speed > (was ? .012 : .04) && body.still === 0;
    if (this.moving) this.rolled += body.speed * dt;
    // It is tempted by a ball that has just come to rest near it, and now and then by one that only lies there.
    if (this.tempting && (this.left -= dt) < 0) this.tempting = false;
    if (this.soon > 0 && (this.soon -= dt) <= 0 && !this.moving) {this.tempting = true; this.left = 9;}
    if (dragon && !this.tempting && (was && !this.moving && this.rolled > .06 || !this.moving && (this.bored -= dt) < 0)) {
      // (Not at once: it watches first.)
      const near = Math.hypot(body.at.x - dragon.x, body.at.z - dragon.z), chance = (this.bored < 0 ? .3 : .5) + .4 * this.bold;
      this.bored = 25 + 30 * Math.random(); this.rolled = 0;
      if (near < 1.1 && Math.random() < chance) this.soon = 1.2 + Math.random() * 3;
    }
    if (dragon) pos.subVectors(dragon, body.at).setY(0);
    if (pos.lengthSq() < 1e-8) pos.set(1, 0, 0);
    pos.setLength(body.r * .96).add(body.at); pos.y -= body.r * .28;
  }
  /** Rolled on by the visitor, at `speed` along (x, z). */
  flick(x: number, z: number, speed: number) {
    const l = Math.hypot(x, z) || 1; this.body.still = 0; this.body.vel.set(x / l * speed, Math.min(.35, speed * .18), z / l * speed);
  }
  /** How fast it must leave to come to rest so far away on open sand. */
  static speedFor(way: number) {return Math.sqrt(2 * .042 * 9.81 * way);}
}

/** 15 mm across: a taut skin under a pale bloom that is rubbed off here and there, and the five-pointed crown the flower left. */
export function berryLook(): Look & {tint: THREE.Color} {
  const s = new Sculpt(), R = 7.4, INDIGO: V3 = [.020, .020, .046], BLOOM: V3 = [.165, .195, .285], HOLLOW: V3 = [.012, .011, .026];
  s.sheet(64, 60, true, (u, v) => {
    const q = u * Math.PI, a = v * Math.PI * 2, rim = bump(q, .40, .085), pit = smooth(.40, .16, q), scar = smooth(Math.PI - .17, Math.PI - .04, q);
    // A little flat, and never quite round.
    const r = R * (1 + .012 * Math.sin(a * 2 + 1) + .008 * Math.sin(a * 3)) * (1 + .055 * rim) - 1.5 * pit - .4 * scar;
    return [Math.sin(q) * Math.sin(a) * r, Math.cos(q) * r * .93, Math.sin(q) * Math.cos(a) * r];
  }, (p, u, v) => {
    const q = u * Math.PI, a = v * Math.PI * 2, worn = .5 + .28 * Math.sin(a * 2.0 + q * 3) * Math.sin(q * 2.3 + 1) + .2 * Math.sin(a * 5 - q * 4);
    let c = blend(BLOOM, INDIGO, .15 + .55 * smooth(.45, .95, worn)); c = blend(c, INDIGO, .35 * smooth(.62, .46, q)); c = blend(c, HOLLOW, smooth(.36, .24, q)); c = blend(c, [.10, .055, .03], smooth(Math.PI - .16, Math.PI - .08, q));
    return {c, rough: mix(.62, .4, smooth(.6, 1, worn))};
  }, 0);
  for (let k = 0; k < 5; k++) s.sheet(7, 10, false, (u, v) => {
    // The lobes stand up from the rim and lean out, each its own way.
    const a = (k + (v - .5) * .92 * (1 - .82 * u ** 1.4)) / 5 * Math.PI * 2, r = 2.75 + 1.05 * u + .12 * Math.sin(k * 7), y = 6.45 + (1.15 + .2 * Math.sin(k * 3)) * u - .55 * u * u;
    return [Math.sin(a) * r, y, Math.cos(a) * r];
  }, (_, u) => ({c: blend(blend(INDIGO, BLOOM, .45), [.10, .06, .055], .7 * smooth(.45, 1, u)), rough: .7}), 0);
  const uniforms: CricketUniforms = {uTint: {value: new THREE.Color(1, 1, 1)}, uJaws: {value: -1}, uPixel: {value: 0}};
  const material = new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: 1, side: THREE.DoubleSide, sheen: .5, sheenRoughness: .55, sheenColor: new THREE.Color(.36, .41, .52)});
  asShell(material, uniforms, 'blueberry-v1');
  return {geometry: s.geometry(), material, tint: uniforms.uTint.value, shade: contactShade([[64, 32, 56, 28, .62], [64, 32, 26, 13, .5]], 19, 19)};
}

/** Pressed cork with two painted bands across each other, so that it can be seen to turn. */
export function ballLook(): Look {
  const r = .0235, geometry = new THREE.SphereGeometry(r, 64, 40);
  const material = new THREE.MeshPhysicalMaterial({color: 0xffffff, roughness: 1, clearcoat: 0});
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvAt = position / ${r.toFixed(4)};`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vAt;
float h31(vec3 p) {p = fract(p * 0.3183 + vec3(0.71, 0.113, 0.419)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z));}
float grain(vec3 p) {vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z);}
// Cork is granules pressed together: the cell a point belongs to, and how near it is to the next.
vec3 crumb(vec3 p) {vec3 c = floor(p); float a = 9.0, b = 9.0, id = 0.0;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
    vec3 o = vec3(x, y, z), q = c + o, w = q + vec3(h31(q), h31(q + 7.3), h31(q + 13.7)); float d = distance(w, p);
    if (d < a) {b = a; a = d; id = h31(q + 3.1);} else b = min(b, d);
  } return vec3(id, b - a, a);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
vec3 at = normalize(vAt); float wide = length(fwidth(vAt)), near = 1.0 - smoothstep(0.05, 0.25, wide);
vec3 cell = crumb(at * 15.0 + 0.5 * vec3(grain(at * 9.0), grain(at * 9.0 + 5.0), grain(at * 9.0 + 9.0))); float speck = grain(at * 34.0), wave = (grain(at * 5.0) - 0.5) * 0.035;
float seam = (1.0 - smoothstep(0.0, 0.10, cell.y)) * near;
diffuseColor.rgb = mix(vec3(0.37, 0.205, 0.090), vec3(0.52, 0.315, 0.150), cell.x) * (0.78 + 0.44 * speck);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.13, 0.055, 0.022), max(seam * 0.42, step(0.9, cell.x) * 0.55 * near));
float e = 0.012 + wide * 0.7;
float red = 1.0 - smoothstep(0.30 - e, 0.30 + e, abs(at.y) + wave), pale = (1.0 - smoothstep(0.17 - e, 0.17 + e, abs(at.x + 0.05) - wave)) * (1.0 - red);
float worn = 1.0 - 0.75 * near * smoothstep(0.66, 0.80, grain(at * 19.0) * 0.75 + seam * 0.22);
vec3 paint = mix(vec3(0.66, 0.57, 0.42), vec3(0.36, 0.075, 0.030), red); float coat = max(red, pale) * worn;
diffuseColor.rgb = mix(diffuseColor.rgb, paint * (0.9 + 0.2 * speck) * (1.0 - 0.12 * seam), coat * 0.94);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(0.88, 0.60, coat);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ float hh = (-seam * 0.00006 + speck * 0.00006 * near) * (1.0 - 0.45 * coat);
  vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx);
  float det = dot(sx, r1); vec3 grad = sign(det) * (dFdx(hh) * r1 + dFdy(hh) * r2);
  if (abs(det) > 1e-14) normal = normalize(abs(det) * normal - grad); }`);
  };
  material.customProgramCacheKey = () => 'cork-ball-v1';
  return {geometry, material, shade: contactShade([[64, 32, 58, 29, .5], [64, 32, 24, 12, .55]], 50, 50)};
}
