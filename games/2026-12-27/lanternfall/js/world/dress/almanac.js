// How the rooms of the Almanac look; half of them in each file. The passages are sunken lanes between dry stone walls, with the light coming down through leaves; band: 3 is what tells the rock shader so (world/deep/almanac.js).
// The open sky with the valley under it is a landmark any room of this hollow may ask for: landmark: [{ use: 'sky', low: -.3 }, ...] (landmarks/almanac-near-kit.js, which also has the sunlit matter and the year as four weights).
// What each season does to rock and air is YEAR in world/deep/almanac.js: a room begins with the row of the season it wakes in.
import near from './almanac-near.js'; import far from './almanac-far.js';
export default {
  tunnel: { form: 'leaf', look: { rockA: [.13, .12, .085], rockB: [.62, .58, .48], rockC: [.40, .33, .21], cover: [.20, .32, .085, .9], glow: [1, .78, .34], glow2: [.62, .95, .45], mats: ['strata', 'pale', 'moss'], own: 1, vein: 0, band: 3, wet: .3, glint: .15 }, air: { fog: [.075, .120, .125], fogDensity: .0024, haze: .4, amb: [.13, .155, .155], tint: [1.01, 1.01, .98], exposure: 2.1 } },
  rooms: { ...near, ...far }
};
