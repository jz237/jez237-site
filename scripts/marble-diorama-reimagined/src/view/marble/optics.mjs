// Optics for balls you can look into. An opaque material whose lighting model also refracts the view ray at the
// surface, hands it to an `interior` function that marches coloured glass, stars or opal in the ball's own space,
// and lets what is left out through the far side, where it picks up the real floor (from the frame drawn so far)
// or the studio lights. Opaque on purpose: it writes depth and velocity, so TRAA, SSGI and depth of field all work.
import { THREE, quality } from '../kit.mjs';
import {
  Fn, uniform, float, vec2, vec3, vec4, positionLocal, positionWorld, positionViewDirection, normalView, normalWorld, normalLocal, cameraPosition, cameraViewMatrix, cameraProjectionMatrix, cameraWorldMatrix, modelWorldMatrix, modelWorldMatrixInverse,
  mix, smoothstep, clamp, max, min, abs, dot, length, normalize, fract, floor, exp, cos, sin, luminance, pmremTexture, viewportTexture, screenUV, materialEnvIntensity, roughness, clearcoatRoughness, screenCoordinate, interleavedGradientNoise, Loop, int, ivec3, transformNormalToView,
} from 'three/tsl';

export const R = 0.5, IOR = 1.5;
/** Pick by quality level at build time. */
export const byLevel = (...v) => v[Math.min(v.length - 1, quality.level)];
// ---------- small noise helpers, all in the ball's own space ----------
export const hash3 = Fn(([p]) => { const q = fract(p.mul(vec3(0.1031, 0.103, 0.0973))).toVar(); q.addAssign(dot(q, q.yxz.add(33.33))); return fract(q.xxy.add(q.yxx).mul(q.zyx)); });
/** Nearest of the jittered points in a lattice: xyz = random id of the winning cell, w = how far inside it we are (0 at the border). */
export const facets = Fn(([p]) => {
  const c = floor(p), f = fract(p), best = float(9).toVar(), next = float(9).toVar(), id = vec3(0).toVar();
  Loop(27, ({ i }) => { const g = vec3(float(i.mod(int(3))), float(i.div(int(3)).mod(int(3))), float(i.div(int(9)))).sub(1), h = hash3(c.add(g).add(71)), d = g.add(h.mul(0.84).add(0.08)).sub(f), l = dot(d, d); id.assign(l.lessThan(best).select(h, id)); next.assign(l.lessThan(best).select(best, min(next, l))); best.assign(min(best, l)); });
  return vec4(id, next.sqrt().sub(best.sqrt()));
});
/** Smooth rainbow; h in turns, 0 = red. */
export const spectrum = (h) => cos(vec3(0, 0.33, 0.67).negate().add(h).mul(Math.PI * 2)).mul(0.5).add(0.5);
export const dither = () => interleavedGradientNoise(screenCoordinate.xy);

// ---------- what a ray leaving the ball sees ----------
const frame = viewportTexture(); // everything opaque drawn before the balls (they have a late renderOrder)
/** The same for whatever else asks (crystals). It must be a picture of its own: it is taken when the first of them is drawn, after the floor (renderOrder 10) but before the marbles. */
const early = viewportTexture();
/** Radiance arriving along world direction d at world point p. floorY = height of the ground under the ball. pic: the picture to look the floor up in. */
export function surround(builder, floorY, p, d, rough, pic = early) {
  const env = builder.environmentNode?.value; let c = env ? pmremTexture(env, d, rough).mul(materialEnvIntensity) : mix(vec3(0.16, 0.14, 0.13), vec3(0.7, 0.76, 0.85), smoothstep(-0.2, 0.6, d.y));
  if (quality.level >= 1) {
    const t = floorY.sub(p.y).div(min(d.y, -0.02)).clamp(0, 30), h = p.add(d.mul(t)), clip = cameraProjectionMatrix.mul(cameraViewMatrix.mul(vec4(h, 1))), n = clip.xy.div(max(clip.w, 0.01)), q = vec2(n.x.mul(0.5).add(0.5), n.y.mul(-0.5).add(0.5)), e = abs(n);
    const seen = smoothstep(2.6, 0.95, max(e.x, e.y)).mul(smoothstep(-0.02, -0.14, d.y)).mul(smoothstep(28, 9, t)).mul(smoothstep(0.1, 1, clip.w)); c = mix(c, pic.sample(q.clamp(0.01, 0.99)).level(0).rgb.min(6), seen);
  }
  return c;
}

class BallModel extends THREE.PhysicalLightingModel {
  constructor(spec, coat) { super(coat); this.spec = spec; }
  start(builder) { this.sumColor = vec3(0).toVar('ballLight'); this.sumDir = vec3(0).toVar('ballLightDir'); super.start(builder); }
  direct(data, builder) { super.direct(data, builder); const c = vec3(data.lightColor); this.sumColor.addAssign(c); this.sumDir.addAssign(vec3(data.lightDirection).mul(luminance(c).add(1e-5))); }
  indirect(builder) {
    const { radiance } = builder.context, { floorY } = this.spec, world = (v) => v.transformDirection(cameraWorldMatrix), r = world(positionViewDirection.negate().reflect(normalView));
    if (this.spec.mirror) { const down = smoothstep(0.02, -0.15, r.y); radiance.assign(mix(radiance, surround(builder, floorY, positionWorld, r, roughness, frame), down)); if (this.clearcoat) this.clearcoatRadiance.assign(mix(this.clearcoatRadiance, surround(builder, floorY, positionWorld, r, clearcoatRoughness, frame), down)); }
    super.indirect(builder);
  }
  finish(builder) {
    super.finish(builder); const { outgoingLight, irradiance, ambientOcclusion } = builder.context, { ball } = this.spec;
    if (ball) { const edge = float(1).sub(dot(normalView, positionViewDirection).max(0)), side = dot(normalView, normalize(this.sumDir.add(vec3(0, 1e-4, 0)))); outgoingLight.addAssign(this.sumColor.div(Math.PI).mul(ball.rim).mul(edge.pow(4)).mul(smoothstep(-0.1, 0.7, side))); } // the key light caught in the rim, on its own side only: an edge of glass, never an outline
    if (!this.spec.interior) return; const lift = ball ? ball.lift : float(1);
    // Exact ray/sphere entry in the ball's own space (unit radius), so even a huge close-up shows no triangles.
    const cam = modelWorldMatrixInverse.mul(vec4(cameraPosition, 1)).xyz, rd = normalize(positionLocal.sub(cam)), near = cam.sub(rd.mul(dot(cam, rd))).div(R), h = float(1).sub(dot(near, near)).max(0.0004).sqrt(), p0 = normalize(near.sub(rd.mul(h))).toVar('ballEntry');
    const bend = (n, d, eta) => { const k = dot(n, d), q = float(1).sub(float(eta * eta).mul(float(1).sub(k.mul(k)))).max(0); return normalize(d.mul(eta).sub(n.mul(k.mul(eta).add(q.sqrt())))); };
    const d1 = bend(p0, rd, 1 / IOR).toVar('ballRay'), chord = dot(p0, d1).mul(-2).max(0.001).toVar('ballChord');
    const toLocal = (v) => normalize(modelWorldMatrixInverse.mul(vec4(v, 0)).xyz), toWorld = (v) => normalize(modelWorldMatrix.mul(vec4(v, 0)).xyz);
    const key = toLocal(normalize(this.sumDir.add(vec3(0, 1e-4, 0))).transformDirection(cameraWorldMatrix)).toVar('ballKey');
    // Light leaving through the far side, once per colour if the machine can afford real dispersion
    const leave = (ior, rough = 0.02) => { const a = bend(p0, rd, 1 / ior), c = dot(p0, a).mul(-2), q = normalize(p0.add(a.mul(c))), o = bend(q.negate(), a, ior); return surround(builder, this.spec.floorY, modelWorldMatrix.mul(vec4(q.mul(R), 1)).xyz, toWorld(o), float(rough), frame); };
    const back = () => byLevel(0, 0, 1, 1) ? vec3(leave(1.485).r, leave(1.5).g, leave(1.525).b) : leave(1.5);
    const face = clamp(dot(p0, rd).negate(), 0, 1), F = float(1).sub(face).pow(5).mul(0.96).add(0.04);
    const s = { ...this.spec, p0, rd, d: d1, chord, face, key, sun: this.sumColor.div(Math.PI).mul(lift), amb: irradiance.div(Math.PI).mul(ambientOcclusion.mul(0.6).add(0.4)).add(0.015).mul(lift), back, leave, view: rd.negate(), up: toLocal(vec3(0, 1, 0)) };
    outgoingLight.addAssign(vec3(this.spec.interior(s)).max(0).min(12).mul(F.oneMinus()));
    const { veil } = this.spec; if (veil && quality.level >= 1) outgoingLight.assign(mix(frame.sample(screenUV).level(0).rgb, outgoingLight, veil)); // a ghost: whatever it does not cover shows what lies behind it, unbent
  }
}
/** Physical material plus optional interior(s) -> radiance. See BallModel.finish for what s holds. */
export class BallMaterial extends THREE.MeshPhysicalNodeMaterial {
  constructor(spec = {}) {
    super(); this.spec = { mirror: true, floorY: uniform(0), centre: uniform(new THREE.Vector3()), sunDir: uniform(new THREE.Vector3(0, 1, 0)), ...spec };
    // Shadows from the world fall on the ball, its own do not: look the shadow up just outside the side facing the sun.
    const { centre, sunDir } = this.spec, o = positionWorld.sub(centre); this.receivedShadowPositionNode = centre.add(o.sub(sunDir.mul(dot(o, sunDir)))).add(sunDir.mul(R * 1.12));
  }
  setupLightingModel() { return new BallModel(this.spec, this.useClearcoat); }
  customProgramCacheKey() { return super.customProgramCacheKey() + (this.spec.key || this.uuid); }
}
