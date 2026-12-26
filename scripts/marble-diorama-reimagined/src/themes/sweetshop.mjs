// The Upside-Down Sweetshop: a course of cakes and boiled sugar standing on the ceiling of a sweetshop.
import { materials } from './sweetshop/materials.mjs';
import { pieces } from './sweetshop/pieces.mjs';
import { decor } from './sweetshop/scenery.mjs';
export default {
  id: 'sweetshop',
  setup(kit) {
    return {
      env: kit.studio({ top: 0xfff2fb, horizon: 0xffd9c9, ground: 0xff9fb8, power: 0.9, lights: [{ dir: [-0.5, 1, 0.75], size: 20, power: 11, color: 0xfff3dd }, { dir: [1, 0.55, -0.35], size: 12, power: 9, color: 0xff7fc0 }, { dir: [-1, 0.3, -0.6], size: 9, power: 6, color: 0xc4f0ff }, { dir: [0.7, 0.9, 1], size: 5, power: 14 }] }),
      background: kit.sky({ top: 0xffe3ee, horizon: 0xffcfd8, bottom: 0xbfeedd }),
      sun: { dir: [-0.42, 1, 0.5], color: 0xffedd0, power: 3.3, soft: 4 }, hemi: { sky: 0xfff3ff, ground: 0xff8fb0, power: 0.2 }, envPower: 0.4, exposure: 1,
      grade: { saturation: 1.42, contrast: 1.36, vignette: 0.24, bloom: 0.22, bloomThreshold: 1.5, gi: 3, ao: 1.3 },
    };
  },
  materials, pieces, decor,
};
