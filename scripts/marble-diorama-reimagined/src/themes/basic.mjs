// Plain fallback look; also the smallest example of a theme. See CONTRACT.md.
import { THREE, U, A, gridMask, checker, edgeDistance } from '../view/kit.mjs';
import { uv, mix, color, float, smoothstep } from 'three/tsl';
export default {
  id: 'basic',
  setup(kit) { return { env: kit.studio({ lights: [{ dir: [1, 1, 0.4], size: 14, power: 14 }, { dir: [-1, 0.6, 0.8], size: 9, power: 6, color: 0xbcd4ff }] }), background: kit.sky({ top: 0x33425c, horizon: 0x8d95a3, bottom: 0x22262e }), sun: { dir: [0.45, 1, 0.15], color: 0xfff0d8, power: 3.2 }, hemi: { sky: 0xbfd4ff, ground: 0x806a55, power: 0.35 }, envPower: 0.6, exposure: 1 }; },
  materials(kit) {
    const tile = (a, b, rough = 0.5) => kit.mat({ course: true, color: mix(mix(color(a), color(b), checker(uv())), color(0x5b4a3a), gridMask(uv(), float(0.04)).mul(0.5)).mul(smoothstep(0, 0.1, edgeDistance()).mul(0.3).add(0.7)), rough }), flat = (c, o = {}) => kit.mat({ course: true, color: c, ...o });
    return { floor: tile(0xf2e8d5, 0xe4d5b9), floor2: tile(0xd9e6ea, 0xbfd3da), ramp: tile(0xf6d9a8, 0xeec98b), channel: flat(0xd8b48a, { side: THREE.DoubleSide }), wall: flat(0xb65b45), rail: flat(0xc8452f, { coat: 1, rough: 0.35 }), side: flat(0xb08257), accent: flat(0x3f86a8), metal: flat(0xc9a24d, { metal: 1, rough: 0.3 }), glass: flat(0xbfe6ff, { opacity: 0.35, rough: 0.05, side: THREE.DoubleSide }), ice: flat(0xd6f3ff, { rough: 0.05 }), sticky: flat(0x4a7a52, { rough: 1 }), bouncy: flat(0xff7aa8) };
  },
};
