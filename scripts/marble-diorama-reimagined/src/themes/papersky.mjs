// Paper Sky: folded islands over a pop-up book of a sunset.
import { THREE } from '../view/kit.mjs';
import { mix, color, vec2, vec3, dot, cross, atan, acos, sin, clamp, floor, fract, smoothstep, step, length, hash, max, float, positionWorld, normalWorldGeometry, cameraPosition, normalize, fog, texture } from 'three/tsl';
import { courseMaterials, SUN } from './papersky/paper.mjs';
import { crane, plane, pinwheel, fan, stamp, weight, dome, house, card, frog, crystal, lotus } from './papersky/models.mjs';
import { build } from './papersky/world.mjs';
const own = {}, sunAt = new THREE.Vector3(-65.2, 14, -13.8); let cards = 0;
// The sky of an ordinary evening, and the two that a dream may ask for instead. sky: from the sun outward; haze: colour, how much of it
// lies over the page far below, how much over everything far away (in a storm even the paper sun is only a pale patch behind the rain).
const EVENING = { sky: [0xffc98c, 0xf0876f, 0xa85f96, 0x46549f], cut: 0xffe2b8, ray: 0xffe6bc, rays: 0.13 };
const SKIES = {
  storm: { sky: [0xaeb9c6, 0x73839a, 0x48566f, 0x2a3448], cut: 0xdfe7ee, ray: 0xd4dde6, rays: 0.05, haze: [0x4c5a70, 0.84, 0.86], env: { top: 0x8c9bb4, horizon: 0xb9c3cf, ground: 0x4e5a70, key: 0xe2ebf5, glow: 11 }, sun: 0xe6eef8, power: 4.1, hemi: [0xb6c6e0, 0x6a748c, 0.85] },
  night: { sky: [0x8f93cf, 0x4d549f, 0x2b3272, 0x131a42], cut: 0xb9c0f0, ray: 0xd9d6f0, rays: 0.07, stars: true, haze: [0x1d2556, 0.86, 0.22], env: { top: 0x4c5aa6, horizon: 0x8a86c4, ground: 0x2c2f66, key: 0xdfe6ff, glow: 12 }, sun: 0xd3deff, power: 4.6, hemi: [0x8fa2f0, 0x4a4488, 0.95] },
}; SKIES.ink = SKIES.night;
export default {
  id: 'papersky',
  setup(kit, course) {
    const look = (course?.dream && SKIES[course.dream.hour || course.mood?.hour]) || EVENING, tone = look.sky.map((c) => color(c)), { min: lo, max: hi } = course.bounds; sunAt.set(-65.2, 14, -13.8); if (course.dream) sunAt.set(lo[0] - 60, lo[1] + 20, lo[2] - 60); // where the paper sun of a dream hangs
    own.lotus = null; cards = 0; kit.tex = (t) => texture(t).a;
    // The sky is stacked sheets too: rings cut round the sun, each dropping a soft shadow on the next.
    // (three draws the background sphere at the origin, so its normal is the view direction, not positionWorld.)
    const d = normalize(normalWorldGeometry), toSun = normalize(vec3(sunAt.x, sunAt.y, sunAt.z).sub(cameraPosition)), side = normalize(vec3(toSun.z, 0, toSun.x.negate())), ang = atan(dot(d, cross(side, toSun)), dot(d, side)), away = acos(clamp(dot(d, toSun), -1, 1));
    const ring = away.mul(13).add(sin(ang.mul(9)).mul(0.1)).add(sin(ang.mul(23).add(1.7)).mul(0.045)), k = floor(ring), f = fract(ring), t = k.div(9), sheet = mix(mix(tone[0], tone[1], smoothstep(0.1, 0.42, t)), mix(tone[2], tone[3], smoothstep(0.6, 1.1, t)), smoothstep(0.36, 0.72, t));
    const ray = smoothstep(-0.1, 0.1, sin(ang.mul(20))).mul(smoothstep(0.75, 0.1, away)).mul(look.rays); let background = mix(sheet.mul(smoothstep(0, 0.3, f).mul(0.2).add(0.8)).add(color(look.cut).mul(smoothstep(0.955, 0.985, f).mul(0.1))), color(look.ray), ray);
    if (look.stars) { const g = d.mul(34), c = floor(g), n = hash(dot(c, vec3(1, 57, 113)).add(9000)); background = background.add(color(0xffefc8).mul(smoothstep(0.17, 0.09, length(g.sub(c).sub(0.5))).mul(step(0.93, n)).mul(smoothstep(0.35, 0.6, away)))); } // pinholes in the paper
    if (look.haze) { const [c, below, far] = look.haze, e = look.env, off = length(positionWorld.xz.sub(vec2((lo[0] + hi[0]) / 2, (lo[2] + hi[2]) / 2))), R = Math.hypot(hi[0] - lo[0], hi[2] - lo[2]) / 2; return {
      env: kit.studio({ top: e.top, horizon: e.horizon, ground: e.ground, power: 0.95, lights: [{ dir: SUN.toArray(), size: 15, power: e.glow, color: e.key, round: true }, { dir: [0.9, 0.7, 0.9], size: 24, power: 1.6, color: 0xc4ccff }] }), background,
      sun: { dir: SUN.toArray(), color: look.sun, power: look.power, soft: 3.5 }, hemi: { sky: look.hemi[0], ground: look.hemi[1], power: look.hemi[2] }, envPower: 0.8, exposure: 1.12,
      fogNode: fog(color(c), max(smoothstep(lo[1] - 1, lo[1] - 15, positionWorld.y).mul(below), smoothstep(R + 12, R + 78, off).mul(far))),
      grade: { saturation: 1.14, contrast: 1.2, lift: [0.002, 0.003, 0.012], gain: [0.99, 1, 1.02], vignette: 0.3, grain: 0.022, bloom: 0.24, bloomRadius: 0.55, bloomThreshold: 1.35, dof: 0.62, gi: 4.5, ao: 1.1 },
    }; }
    return {
      env: kit.studio({ top: 0xa9b8e6, horizon: 0xffc99a, ground: 0x7a6aa6, power: 0.95, lights: [{ dir: SUN.toArray(), size: 15, power: 16, color: 0xffd9a6, round: true }, { dir: [0.9, 0.7, 0.9], size: 24, power: 1.6, color: 0xc4ccff }] }), background,
      sun: { dir: SUN.toArray(), color: 0xffd7a3, power: 4.4, soft: 3.5 }, hemi: { sky: 0xb4c4ff, ground: 0xc88aa0, power: 0.75 }, envPower: 0.66, exposure: 1.05,
      fogNode: fog(color(0x8f7fb6), smoothstep(12, -26, positionWorld.y).mul(0.34)),
      grade: { saturation: 1.24, contrast: 1.27, lift: [0.006, 0, 0.012], gain: [1.02, 1, 0.985], vignette: 0.26, grain: 0.022, bloom: 0.24, bloomRadius: 0.55, bloomThreshold: 1.35, dof: 0.62, gi: 4.5, ao: 1.1 },
    };
  },
  materials: (kit, course) => courseMaterials(kit, course),
  pieces: {
    mover: (d, kit) => (d.look === 'unseen' ? new THREE.Object3D() : ({ plane, pinwheel, fan, stamp, weight, dome, house })[d.look]?.(d, kit) || null),
    prop: (d, kit) => (d.look === 'card' ? card(d, kit, cards++) : null),
    actor: (d, kit) => ({ glider: crane, mini: frog })[d.kind]?.(d, kit) || null,
    crystal: (d, kit) => crystal(d, kit), goal: (d, kit) => (own.lotus = lotus(d, kit)),
  },
  decor: (course, kit) => build(course, kit, own),
};
