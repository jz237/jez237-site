// The looks of the hollows below the Heart. biome: the number their rock shader answers to.
import orrery from './orrery.js'; import garden from './garden.js'; import shatter from './shatter.js';
export const LOOK = { orrery: { ...orrery, biome: 5 }, garden: { ...garden, biome: 6 }, shatter: { ...shatter, biome: 7 } };
export const DEEP_GLSL = Object.values(LOOK).map(l => l.surface ? `#if BIOME==${l.biome}\n${l.surface}\n#endif\n` : '').join('');
