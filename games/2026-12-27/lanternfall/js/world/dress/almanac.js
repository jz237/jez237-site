// How the rooms of the Almanac look; half of them in each file. STUB: the passages are dry stone walls by daylight, colours only.
import near from './almanac-near.js'; import far from './almanac-far.js';
export default {
  tunnel: { form: 'leaf', look: { rockA: [0.3, 0.28, 0.23], rockB: [0.7, 0.66, 0.56], rockC: [0.5, 0.46, 0.34], cover: [0.3, 0.44, 0.16, 0.5], glow: [1, 0.78, 0.34], glow2: [0.4, 0.86, 0.4], mats: ['strata', 'pale', 'moss'], own: 0.9, vein: 0 }, air: { fog: [.14, .17, .19], fogDensity: .0026, haze: .3, amb: [.052, .058, .062] } },
  rooms: { ...near, ...far }
};
