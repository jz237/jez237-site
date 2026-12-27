// Clockwork Orchard: the look. Low October sun over brass, walnut, blued steel and copper leaves.
import { fog, color, positionView, smoothstep, length } from 'three/tsl';
import { materials, SUN } from './clockwork/surfaces.mjs';
import { pieces } from './clockwork/pieces.mjs';
import { buildScene } from './clockwork/scene.mjs';
export default {
  id: 'clockwork',
  setup(kit) {
    return {
      env: kit.studio({ top: 0x5f7fae, horizon: 0xe8b07a, ground: 0x24160e, power: 0.62, lights: [
        { dir: [-0.55, 0.62, -0.5], size: 26, sizeY: 13, color: 0xffe6c0, power: 3 }, // behind the model: what every floor mirrors
        { dir: [-0.95, 0.35, 0.3], size: 16, sizeY: 8, color: 0xffb468, power: 8 }, { dir: [0.35, 0.5, 1], size: 5, sizeY: 22, color: 0xfff0d8, power: 6 }, { dir: [1, 0.35, 0.1], size: 5, sizeY: 20, color: 0xa8c4ff, power: 11 }, { dir: [0.1, 1, 0.1], size: 9, sizeY: 9, color: 0xfff4e0, power: 5 }] }),
      background: kit.sky({ top: 0x2a2f3c, horizon: 0xc07a3c, bottom: 0x14100c, power: 0.8 }), fogNode: fog(color(0x1d1a16), smoothstep(430, 1150, length(positionView))),
      sun: { dir: SUN, color: 0xffcb92, power: 5.4, soft: 3 }, hemi: { sky: 0xb9cdf2, ground: 0x7d5f48, power: 1.12 }, envPower: 0.62, exposure: 1,
      grade: { saturation: 1.34, contrast: 1.28, lift: [0.004, 0, 0.004], gain: [1.02, 1, 0.98], vignette: 0.34, grain: 0.02, bloom: 0.14, bloomRadius: 0.35, bloomThreshold: 2.4, dof: 1, gi: 3.6, ao: 1.1 },
    };
  },
  materials,
  decor: (course, kit, mats) => buildScene(course, kit, mats),
  pieces,
  ball: { rim: 0.25, lift: 1.8, stain: 1, second: 0xffffff, floor: 0.5 }, // on amber oak and copper: a white ribbon beside the red one
};
