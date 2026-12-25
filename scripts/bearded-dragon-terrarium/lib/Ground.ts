import {tileFbm} from './Textures';
import {TANK} from './Case';
import {HIDE, LEDGE, WATER} from './Layout';

export const POOL = {cx: WATER.x, cz: WATER.z, rx: 0.079, rz: 0.054};
export const WATER_LEVEL = 0.095;
/** Analytic upper bound: base sand + tallest dune + maximum noise displacement. */
export const MAX_GROUND_HEIGHT = Math.max(WATER_LEVEL-.01,.073+.014+.0025*.5);
export const CAVE = {
  x: HIDE.x, z: HIDE.z - 0.055, floor: 0.073, rx: 0.14, rz: 0.11, h: 0.075,
  mouth: {x: HIDE.x - 0.015, z: HIDE.z + 0.09, rx: 0.088, rz: 0.06, h: 0.075},
  den: {x: HIDE.x - 0.015, z: HIDE.z - 0.06}, approach: {x: HIDE.x - 0.015, z: HIDE.z + 0.13},
  view: {x: HIDE.x - 0.015, y: 0.18, z: TANK.d / 2 + 0.1},
};
export const BASK = {x: LEDGE.x, z: LEDGE.z + 0.04, y: 0.277};
export function poolDistance(x: number, z: number) {return Math.hypot((x - POOL.cx) / POOL.rx, (z - POOL.cz) / POOL.rz) - 1;}
export function groundHeight(x: number, z: number) {
  if (Math.abs(x - POOL.cx) < POOL.rx && poolDistance(x, z) < 0) return WATER_LEVEL - 0.01;
  // Compacted sandy soil, with low wind-built mounds against the back wall.
  const dunes = 0.014 * Math.exp(-(((z + TANK.d / 2 - 0.065) / 0.07) ** 2)) * (0.6 + 0.4 * Math.sin(x * 11 + 2));
  return 0.073 + dunes + 0.0025 * (tileFbm((x + 2) * 12, (z + 2) * 12, 48, 3, 14) - 0.5);
}
