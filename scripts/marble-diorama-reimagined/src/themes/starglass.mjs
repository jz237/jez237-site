// Starglass: the last diorama. Obsidian and starlight glass, adrift inside an antique orrery.
import { makeSky } from './starglass/sky.mjs';
import { makeMaterials } from './starglass/glass.mjs';
import { makeScenery } from './starglass/scenery.mjs';
import { S, U } from './starglass/shared.mjs';
import { fog, positionWorld, smoothstep, color } from 'three/tsl';
import * as pieces from './starglass/pieces.mjs';
export default {
  id: 'starglass',
  setup(kit) {
    const sky = makeSky(kit);
    return { ...sky, sun: { dir: [-0.35, 1, 0.28], color: 0xe6efff, power: 2.6, soft: 4 }, hemi: { sky: 0x6f8cff, ground: 0x2a1140, power: 0.25 }, envPower: 0.95, exposure: 1.12, fogNode: fog(color(0x05040f), smoothstep(7, 44, U.marble.y.sub(positionWorld.y)).mul(S.haze).mul(0.86)),
      grade: { saturation: 1.12, contrast: 1.12, lift: [0.002, 0.002, 0.006], gain: [1, 1, 1.03], vignette: 0.32, grain: 0.02, bloom: 0.42, bloomRadius: 0.42, bloomThreshold: 1.1, dof: 0.8, gi: 5, ao: 0.8 } };
  },
  materials: makeMaterials, decor: makeScenery, pieces,
};
