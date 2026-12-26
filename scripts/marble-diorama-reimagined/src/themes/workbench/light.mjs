// Dawn through tall sash windows. One analytic pattern of panes is used twice: to colour the sunlight that lands on
// everything (soft-edged patches, leaves stirring outside) and to draw the shafts it makes in the dusty air.
import { THREE, U } from '../../view/kit.mjs';
import { Fn, Loop, uniform, float, vec2, vec3, vec4, color, dot, mix, smoothstep, abs, fract, floor, max, min, sin, normalize, length, screenUV, screenCoordinate, interleavedGradientNoise, positionWorld, mx_noise_float, exp } from 'three/tsl';

export const SUN = new THREE.Vector3(-0.66, 0.56, 0.44).normalize(); // toward the sun
const right = new THREE.Vector3(0, 1, 0).cross(SUN).normalize().negate(), up = right.clone().cross(SUN).negate().normalize(); if (up.y < 0) up.negate();
const R = vec3(right.x, right.y, right.z), P = vec3(up.x, up.y, up.z);
const bar = (x, half, soft) => smoothstep(float(half).add(soft), float(half).sub(soft), abs(x));

/** 1 where the sun comes through the glass, 0 behind bars and wall. p: world position, soft: blur in units. */
export const panes = Fn(([p, soft]) => {
  const q = vec2(dot(p, R), dot(p, P)), period = 66, u = fract(q.x.add(45).div(period)).sub(0.5).mul(period), W = 23;
  const inside = smoothstep(float(W).add(soft), float(W).sub(soft), abs(u)), col = fract(u.add(W).div(W * 2 / 3)).sub(0.5).mul(W * 2 / 3), edge = float(W / 3).sub(abs(col));
  const across = smoothstep(float(1.25).sub(soft.mul(0.8)), float(1.25).add(soft.mul(0.8)), edge), v = fract(q.y.add(6).div(20)).mul(20), down = smoothstep(float(1.25).sub(soft.mul(0.8)), float(1.25).add(soft.mul(0.8)), min(v, float(20).sub(v)));
  return inside.mul(across).mul(down);
});
/** Leaf shadows from a branch outside the window, swaying. */
const leaves = Fn(([p]) => { const q = vec2(dot(p, R), dot(p, P)), s = vec2(sin(U.time.mul(0.7)).mul(0.5).add(sin(U.time.mul(1.9)).mul(0.16)), sin(U.time.mul(0.9).add(1)).mul(0.35)), n = mx_noise_float(q.add(s).mul(vec2(0.3, 0.42))).add(mx_noise_float(q.add(s.mul(1.7)).mul(0.9)).mul(0.45)), where = smoothstep(0.05, 0.5, mx_noise_float(q.mul(0.028).add(4.7))); return float(1).sub(smoothstep(0.02, 0.3, n).mul(where).mul(0.62)); });

export const SUN_COLOR = 0xffdba8;
export function sunlight(power) { const lit = panes(positionWorld, float(0.85)).mul(leaves(positionWorld)); return mix(vec3(0.075, 0.098, 0.155), color(SUN_COLOR), lit).mul(power); }

/** Volumetric window shafts for the finished picture. cam: {pos, inv, world} uniforms updated once per frame. */
export function shafts(hdr, viewZ, cam, strength = 0.07) {
  const fog = Fn(() => {
    const ndc = vec2(screenUV.x.mul(2).sub(1), float(1).sub(screenUV.y.mul(2))), v = cam.inv.mul(vec4(ndc, 0.5, 1)).xyz, ray = v.div(v.z.negate()), far = min(viewZ.negate(), cam.far), near = cam.near, dir = cam.world.mul(vec4(ray, 0)).xyz, steps = 14, jitter = interleavedGradientNoise(screenCoordinate.xy), sum = float(0).toVar();
    const ds = max(far.sub(near), 0).div(steps);
    Loop(steps, ({ i }) => { const s = near.add(ds.mul(float(i).add(jitter))), p = cam.pos.add(dir.mul(s)); sum.addAssign(panes(p, float(1.8)).mul(smoothstep(75, 8, p.y))); });
    return sum.mul(ds);
  })();
  const g = float(1).sub(exp(fog.mul(cam.thick).negate())); return vec4(hdr.rgb.mul(g.mul(0.1).oneMinus()).add(color(0xffc98a).mul(g).mul(strength * 6)), 1);
}
export const shaftCamera = () => ({ pos: uniform(new THREE.Vector3()), inv: uniform(new THREE.Matrix4()), world: uniform(new THREE.Matrix4()), near: uniform(1), far: uniform(200), thick: uniform(0.01), update(rig) { const c = rig.cam; this.pos.value.copy(c.position); this.inv.value.copy(c.projectionMatrixInverse); this.world.value.copy(c.matrixWorld); this.near.value = Math.max(1, rig.dist * 0.45); this.far.value = rig.dist * 1.7 + 30; this.thick.value = 0.24 / (this.far.value - this.near.value); } });
