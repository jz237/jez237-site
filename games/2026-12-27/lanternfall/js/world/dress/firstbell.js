// How the rooms of The First Bell look; half of them in each file.
import near from './firstbell-near.js'; import far from './firstbell-far.js';
export default {
  // padded corridors: the night's own stuff, buttoned and corded, pricked with stars (all of it in ../deep/firstbell.js)
  tunnel: { form: 'round', rough: .85, look: { rockA: [.006, .009, .034], rockB: [.036, .052, .175], rockC: [.020, .018, .080], cover: [.05, .055, .16, .3], cut: [1, .92, .74], glow: [1, .84, .52], glow2: [.52, .50, 1], mats: ['snow', 'snow', 'pale'], own: 1, vein: 0, glint: 1, wet: 0 }, air: { fog: [.016, .020, .058], fogDensity: .0026, amb: [.010, .012, .028], tint: [1, 1, 1.05] } },
  rooms: { ...near, ...far }
};
