// How the rooms of The Mirror Stair look; half of them in each file.
import near from './stair-near.js'; import far from './stair-far.js';
export default {
  // black glass cut flat, the same above as below; where the halves meet runs a thread of light (landmarks/stair-near-kit.js lays it, for no rock can hold a line that thin)
  tunnel: { form: 'hex', size: .98, rough: .16, look: { rockA: [.014, .015, .024], rockB: [.075, .080, .105], rockC: [.040, .030, .070], cover: [.16, .17, .20, .12], glow: [.66, .74, 1], glow2: [.62, .22, 1], mats: ['obsidian', 'obsidian', 'crystalcut'], own: 1, vein: 0, wet: .4 }, air: { fog: [.020, .018, .040], fogDensity: .0044, haze: .8, amb: [.0060, .0055, .0120] } },
  rooms: { ...near, ...far }
};
