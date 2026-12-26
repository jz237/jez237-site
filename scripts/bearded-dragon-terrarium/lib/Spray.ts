import * as THREE from 'three';
import type {DesertTerrarium} from '../main';
import {TANK} from './Case';

const MOST = 5200, FLOATS = 12;

/**
 * Water in the air: fine mist, soft clouds of the finest of it, and thrown
 * drops. Each one's whole flight is worked out on the graphics card from how it
 * started, so that a thousand of them cost the simulation nothing. They show
 * what the lamps send on through them: bright against the dark and towards a
 * lamp, hardly there in front of the bright sand.
 */
export class Spray {
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  private data = new THREE.InstancedInterleavedBuffer(new Float32Array(MOST * FLOATS), FLOATS);
  private next = 0;
  private from = Infinity; private to = -1;
  /** When the last of it is gone. */
  until = 0;

  constructor(private app: DesertTerrarium) {
    const g = new THREE.InstancedBufferGeometry(); g.instanceCount = MOST;
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.data.setUsage(THREE.DynamicDrawUsage); (this.data.array as Float32Array).fill(-1e3);
    ['aFrom', 'aGo', 'aKind'].forEach((n, i) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(this.data, 4, i * 4)));
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      uniforms: {uTime: {value: 0}, uSize: {value: new THREE.Vector2()}, uFar: {value: null}, uAt: {value: [new THREE.Vector4(), new THREE.Vector4()]}, uTo: {value: [new THREE.Vector4(), new THREE.Vector4()]},
        uLight: {value: [new THREE.Color(), new THREE.Color()]}, uDay: {value: 1}},
      vertexShader: `attribute vec4 aFrom, aGo, aKind; uniform float uTime, uDay; uniform vec2 uSize; uniform vec4 uAt[2], uTo[2]; uniform vec3 uLight[2];
varying vec2 vUv; varying vec4 vCol; varying float vPuff, vDist, vSeed, vDeep;
// Thrown out, slowed by the air within aGo.w seconds, then sinking at aKind.x (m/s); eddies carry the finest about.
vec3 where(float t, float wild, float seed) {
  float d = aGo.w * (1. - exp(-t / aGo.w));
  vec3 p = aFrom.xyz + aGo.xyz * d; p.y -= aKind.x * (t - d);
  float w = wild * smoothstep(0., 1.6, t);
  return p + w * vec3(sin(p.y * 17. + t * .9 + seed * 5.) + sin(p.z * 31. - t * 1.3), .5 * sin(p.x * 23. + t * 1.1 + seed), cos(p.x * 19. - t * .8 + seed * 3.) + cos(p.y * 29. + t));
}
void main() {
  float t = uTime - aFrom.w, life = aKind.z, seed = fract(float(gl_InstanceID) * .6180339); vUv = position.xy; vSeed = seed;
  if (t < 0. || t > life) {gl_Position = vec4(2., 2., 2., 1.); return;}
  vPuff = step(.01, aKind.y);
  float fine = step(aKind.x, .5), wild = fine * .008;
  vec3 p = where(t, wild, seed), was = where(max(0., t - .011), wild, seed);
  vec3 ray = p - cameraPosition; vDist = length(ray); ray /= vDist;
  // Forward through a drop goes far more light than to the side or back.
  vec3 light = mix(vec3(.10, .12, .155), vec3(.142, .145, .15), uDay);
  for (int i = 0; i < 2; i++) {
    vec3 l = p - uAt[i].xyz; float d = length(l); l /= d;
    float in_ = smoothstep(uAt[i].w, uTo[i].w, dot(l, uTo[i].xyz)), c = dot(l, -ray);
    light += uLight[i] * in_ * (.16 + .9 * pow(max(0., (1. + c) * .5), 6.) ) / (.35 + d * d * 1.6);
  }
  // The tube along the back shines through all of it towards the visitor.
  vec3 l = p - vec3(clamp(p.x, -.94, .06), ${(TANK.h - .02).toFixed(3)}, ${(.037 - TANK.d / 2).toFixed(3)}); float d = length(l);
  light += uLight[1] * (.10 + .95 * pow(max(0., .5 - .5 * dot(l / d, ray)), 5.)) * .34 / (.25 + d);
  vec4 a = projectionMatrix * viewMatrix * vec4(p, 1.);
  float size = aKind.y, u = t / life, alpha = aKind.w;
  vDeep = size;
  if (vPuff > .5) {
    size *= .45 + 1.5 * sqrt(u); alpha *= smoothstep(0., .12, u) * pow(1. - u, 1.5); vDeep = size;
    gl_Position = a + vec4(position.xy * size * vec2(projectionMatrix[0][0], projectionMatrix[1][1]), 0., 0.);
  } else {
    // It evaporates; and what is smaller than a point of the screen gets fainter instead of smaller.
    alpha *= smoothstep(0., .06, t) * (1. - smoothstep(.6, 1., u));
    vec4 b = projectionMatrix * viewMatrix * vec4(was, 1.);
    vec2 s = a.xy / a.w * uSize * .5, e = b.xy / b.w * uSize * .5, along = s - e; float run = min(length(along), 60.);
    along = run > .01 ? along / max(length(along), 1e-4) : vec2(0., 1.);
    float px = size * projectionMatrix[1][1] * uSize.y * .5 / a.w, wide = max(px, .75); vDeep = px * step(2., aKind.x);
    alpha *= pow(min(1., px / .75), .8) * wide / (wide + run * .22) * smoothstep(.05, .30, vDist);
    vec2 q = s - along * run * .5 + along * position.y * (run * .5 + wide) + vec2(along.y, -along.x) * position.x * wide;
    gl_Position = vec4(q / uSize * 2. * a.w, a.z, a.w);
  }
  vCol = vec4(light, alpha);
}`,
      fragmentShader: `precision highp float; varying vec2 vUv; varying vec4 vCol; varying float vPuff, vDist, vSeed, vDeep; uniform sampler2D uFar; uniform vec2 uSize;
float th(vec2 p) {return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);}
float tn(vec2 p) {vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(th(i), th(i + vec2(1, 0)), f.x), mix(th(i + vec2(0, 1)), th(i + 1.), f.x), f.y);}
void main() {
  float r = length(vUv), a = vCol.a;
  if (vPuff > .5) {
    vec2 q = vUv * 1.6 + vSeed * 37.;
    a *= pow(max(0., 1. - r * r), 1.6) * (.35 + .9 * tn(q) * tn(q * 2.3 + 5.) * 2.);
    // Soft where it meets the ground or a flank.
    a *= clamp((texture2D(uFar, gl_FragCoord.xy / uSize).r - vDist) / (vDeep * .6), 0., 1.);
  } else a *= smoothstep(1., .35, r);
  if (a < .001) discard;
  // A drop thrown up or falling is a clear bead: most of what is behind it shows, its edge is dark and a lamp stands in it.
  if (vPuff < .5 && vDeep > 0.) {
    float whole = smoothstep(1., .8, r) * min(1., vCol.a), edge = smoothstep(.3, .95, r), near = smoothstep(1., 2.4, vDeep), spot = smoothstep(.42, .12, length(vUv - vec2(.28, .3)));
    gl_FragColor = mix(vec4(vCol.rgb * a * 2.6, a * .4), vec4(vCol.rgb * whole * (.35 + 5. * spot), whole * (.14 + .42 * edge)), near); return;
  }
  gl_FragColor = vec4(vCol.rgb * a * (vPuff > .5 ? 1.5 : 7.), min(1., a * (vPuff > .5 ? .6 : .4)));
}`,
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 2;
  }

  /** One more: where from, how fast, how soon the air stops it (s), how fast it sinks, how large, for how long, how dense. */
  add(p: THREE.Vector3, v: THREE.Vector3, tau: number, sink: number, size: number, life: number, alpha: number, late = 0) {
    const k = this.next, t = this.app.time + late; this.next = (k + 1) % MOST;
    (this.data.array as Float32Array).set([p.x, p.y, p.z, t, v.x, v.y, v.z, tau, sink, size, life, alpha], k * FLOATS);
    this.from = Math.min(this.from, k); this.to = Math.max(this.to, k); this.until = Math.max(this.until, t + life);
  }

  /** Puts the lamps as they are now before it is drawn. */
  show(far: THREE.Texture, width: number, height: number) {
    const u = this.mesh.material.uniforms, {habitat, brain, time} = this.app;
    if (this.to >= 0) {this.data.clearUpdateRanges(); this.data.addUpdateRange(this.from * FLOATS, (this.to - this.from + 1) * FLOATS); this.data.needsUpdate = true; this.from = Infinity; this.to = -1;}
    u.uTime.value = time; u.uSize.value.set(width, height); u.uFar.value = far; u.uDay.value = brain.heat;
    [habitat.warm, habitat.daylight].forEach((l, i) => {
      const at = u.uAt.value[i] as THREE.Vector4, to = u.uTo.value[i] as THREE.Vector4, d = l.target.position.clone().sub(l.position).normalize();
      at.set(l.position.x, l.position.y, l.position.z, Math.cos(l.angle)); to.set(d.x, d.y, d.z, Math.cos(l.angle * (1 - l.penumbra)));
      (u.uLight.value[i] as THREE.Color).copy(l.color).multiplyScalar(l.intensity);
    });
  }
}

/** A drop that hangs or runs: a small round lens, in which everything behind it stands on its head. */
export interface Drop {p: THREE.Vector3; r: number; tall: number}
export class Drops {
  readonly mesh: THREE.InstancedMesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private m = new THREE.Matrix4();
  constructor(private most: number, light: Record<string, {value: unknown}>, caseLight: string) {
    this.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: {...light, uBehind: {value: null}, uSize: {value: new THREE.Vector2()}},
      vertexShader: `varying vec2 vUv; varying vec3 vAt, vRight, vUp; varying vec2 vSpan;
void main() {
  vec4 c = instanceMatrix * vec4(0., 0., 0., 1.); float r = instanceMatrix[0][0], tall = instanceMatrix[1][1]; vUv = position.xy;
  vRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]); vUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vAt = c.xyz + (vRight * position.x * r + vUp * position.y * tall) * 1.15; vec4 v = viewMatrix * vec4(vAt, 1.);
  vSpan = vec2(projectionMatrix[0][0], projectionMatrix[1][1]) / -v.z; gl_Position = projectionMatrix * v;
}`,
      fragmentShader: `precision highp float; varying vec2 vUv; varying vec3 vAt, vRight, vUp; varying vec2 vSpan; uniform sampler2D uBehind; uniform vec2 uSize;
${caseLight}
void main() {
  // Heavier below than above.
  vec2 q = vUv * 1.15; q.x *= 1. + .30 * max(0., q.y) + .08 * sin(q.y * 4.);
  float r = length(q), edge = fwidth(r); if (r > 1. + edge) discard;
  float h = sqrt(max(0., 1. - r * r)); vec3 ray = normalize(vAt - cameraPosition), n = normalize(vRight * q.x + vUp * q.y + -ray * h);
  vec2 at = gl_FragCoord.xy / uSize - q * vSpan * .055 * (1. + .8 * r * r);
  vec3 c = textureLod(uBehind, clamp(at, .002, .998), 1.).rgb;
  // Its edge turns the light away; the lamps glint in it, above and, having gone through, below.
  c *= mix(1., .28, smoothstep(.72, 1., r)); c += caseLight(vAt, reflect(ray, n)) * (.025 + .5 * pow(1. - h, 4.));
  c += (uWarm + uCool) * .5 * uDay * (smoothstep(.20, .06, length(q - vec2(-.28, .52))) * .9 + .16 * smoothstep(.75, .2, length(q - vec2(.12, -.62))));
  gl_FragColor = vec4(c, clamp((1. - r) / max(edge, 1e-4) + .5, 0., 1.) * .96);
}`,
    }), most);
    this.mesh.count = 0; this.mesh.frustumCulled = false; this.mesh.renderOrder = 1; this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  }
  set(drops: Iterable<Drop>) {
    let n = 0;
    for (const d of drops) {if (n >= this.most) break; this.mesh.setMatrixAt(n++, this.m.makeScale(d.r, d.r * d.tall, d.r).setPosition(d.p));}
    this.mesh.count = n; this.mesh.instanceMatrix.needsUpdate = true;
  }
  show(behind: THREE.Texture, width: number, height: number) {const u = this.mesh.material.uniforms; u.uBehind.value = behind; u.uSize.value.set(width, height);}
}
