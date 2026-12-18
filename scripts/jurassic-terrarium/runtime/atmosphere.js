// The physical display has lamps under the lid. In the valley the sky
// pass integrates light through the air (tools/skylight.mjs), the waterfall
// has its own spray (plunge.js), and native fireflies ride the wind.
import {
  Group,
  Mesh,
  Points,
  CylinderGeometry,
  BufferGeometry,
  BufferAttribute,
  ShaderMaterial,
  AdditiveBlending,
  Vector3,
  Color,
  DoubleSide,
} from 'three';
import { guardMaterial } from './safety.js';

const BEAM_VS = `
varying vec3 vW;
varying vec3 vN;
varying float vY;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  vY = uv.y;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const BEAM_FS = `
uniform vec3 uColor;
uniform float uAmount;
uniform float uTime;
varying vec3 vW;
varying vec3 vN;
varying float vY;
float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
void main() {
  vec3 V = normalize(cameraPosition - vW);
  // a soft-edged shaft: brightest where we look through the most air (the middle), fading at the rim
  float edge = pow(abs(dot(normalize(vN), V)), 1.6);
  // strongest near the lamp, fading as it spreads towards the ground
  float along = smoothstep(0.0, 0.12, vY) * pow(max(0.,1.0-vY), 1.35);
  // slowly drifting humidity: the shaft is never a flat cone
  float n = noise(vW * 4.0 + vec3(0.0, -uTime * 0.05, uTime * 0.03)) * 0.6 + noise(vW * 11.0 + uTime * 0.04) * 0.4;
  float a = edge * along * (0.55 + 0.7 * n) * uAmount;
  gl_FragColor = vec4(uColor * a, 1.0);
}`;

export class Atmosphere {
  constructor(ctx, mod) {
    this.ctx = ctx;
    this.mod = mod;
    this.group = new Group();
    this.group.name = 'atmosphere';
    this.t = 0;
    this.tier = ctx.quality?.tier ?? 1;
    this.mc = new Color();
    this.buildBeams();
    this.buildMotes();
    ctx.scene.add(this.group);
  }

  beamMaterial(color) {
    const m = new ShaderMaterial({
      uniforms: { uColor: { value: new Color(color) }, uAmount: { value: 0 }, uTime: { value: 0 } },
      vertexShader: BEAM_VS,
      fragmentShader: BEAM_FS,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      side: DoubleSide,
    });
    m.forceSinglePass = true;
    guardMaterial(m);
    return m;
  }

  // a cone of light from `from` towards `to`, radius r0 at the lamp, r1 at the far end
  cone(from, to, r0, r1, mat) {
    const dir = to.clone().sub(from),
      L = dir.length();
    const g = new CylinderGeometry(r0, r1, L, 32, 1, true);
    g.translate(0, -L / 2, 0); // the top at the origin
    // uv.y: 0 at the lamp, 1 at the far end
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
    const m = new Mesh(g, mat);
    m.position.copy(from);
    m.quaternion.setFromUnitVectors(new Vector3(0, -1, 0), dir.normalize());
    m.renderOrder = 40;
    m.frustumCulled = false;
    return m;
  }

  buildBeams() {
    const L = this.mod.lamps;
    this.beamMat = this.beamMaterial(0xffc98a);
    this.beams = [];
    if (!L) return;
    const box = this.ctx.box,
      y = box.topY - 0.5,
      z = box.halfD * 0.55;
    for (const x of L.xs) {
      const to = new Vector3(x * 0.92, this.ctx.terrain.height(x * 0.92, -0.2) + 0.1, -0.2);
      const m = this.cone(new Vector3(x, y, z), to, 0.07, 0.95, this.beamMat);
      m.name = 'atmosphere-beam';
      this.group.add(m);
      this.beams.push(m);
    }
  }

  // dust specks turning slowly inside the shafts, catching the light
  buildMotes() {
    const L = this.mod.lamps;
    const n = this.tier === 0 ? 150 : 420;
    const pos = new Float32Array(n * 3),
      seed = new Float32Array(n);
    const box = this.ctx.box,
      y0 = box.topY - 0.5,
      z0 = box.halfD * 0.55;
    const xs = L?.xs || [0];
    for (let i = 0; i < n; i++) {
      const x = xs[i % xs.length],
        u = Math.random();
      const to = new Vector3(x * 0.92, 0.6, -0.2),
        from = new Vector3(x, y0, z0);
      const p = from.clone().lerp(to, u);
      const r = (0.07 + 0.85 * u) * Math.sqrt(Math.random()) * 0.8,
        a = Math.random() * 6.28;
      pos.set([p.x + Math.cos(a) * r, p.y, p.z + Math.sin(a) * r], i * 3);
      seed[i] = Math.random();
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new BufferAttribute(seed, 1));
    const m = new ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uAmount: { value: 0 }, uScale: { value: 1 } },
      vertexShader: `
uniform float uTime; uniform float uScale; attribute float aSeed; varying float vA;
void main() {
  vec3 p = position + vec3(sin(uTime * 0.21 + aSeed * 40.0), sin(uTime * 0.13 + aSeed * 23.0) * 0.6, cos(uTime * 0.17 + aSeed * 31.0)) * 0.05;
  vec4 mv = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(uScale * (1.2 + aSeed * 1.6) / -mv.z, 1.0, 4.0);
  vA = 0.5 + 0.5 * sin(uTime * (0.6 + aSeed) + aSeed * 50.0); // specks turn and glint
}`,
      fragmentShader: `
uniform float uAmount; varying float vA;
void main() {
  vec2 d = gl_PointCoord - 0.5;
  float a = (1.-smoothstep(.1,.5,length(d))) * vA * uAmount;
  gl_FragColor = vec4(vec3(1.0, 0.86, 0.62) * a, 1.0);
}`,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    guardMaterial(m);
    this.motes = new Points(g, m);
    this.motes.name = 'atmosphere-motes';
    this.motes.frustumCulled = false;
    this.group.add(this.motes);
  }

  update(dt) {
    this.t += dt;
    const life = this.ctx.modules.life?.env,
      w = this.ctx.world;
    const night = life?.night ?? 0,
      dusk = Math.max(life?.dusk || 0, life?.golden || 0);
    const humid = Math.min(1, (w.humidity ?? 0.5) * 0.8 + (w.groundWetness || 0) * 0.6 + (life?.rain || 0) * 0.5);
    const storm = Math.min(1, (w.storminess || 0) + (w.cloudCover || 0) * 0.4);
    // Tint for the printed mountain backdrop on the display walls.
    this.mc
      .setRGB(0.88, 0.93, 0.97)
      .lerp(sunset, (life?.golden || 0) * 0.68)
      .lerp(damp, storm * 0.78)
      .lerp(blue, night);
    const display = !this.mod.guide || this.mod.guide.camera.mode === 'case';
    this.group.visible = display && !!this.mod.lamps;
    if (!this.group.visible) return;
    const U = this.beamMat.uniforms,
      dust = this.motes.material.uniforms;
    U.uAmount.value = (0.012 + 0.034 * dusk + 0.069 * night) * (0.53 + 0.61 * humid);
    U.uTime.value = this.t;
    dust.uTime.value = this.t;
    dust.uAmount.value = (0.21 + 0.59 * night + 0.29 * dusk) * (1 - storm * 0.61);
    dust.uScale.value = this.ctx.renderer.domElement.height * 0.014;
  }
}
const sunset = new Color(1, 0.812, 0.65);
const damp = new Color(0.34, 0.42, 0.5);
const blue = new Color(0.087, 0.135, 0.228);
