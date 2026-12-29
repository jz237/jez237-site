// The Almanac, first half of the rooms: the door, the house, the tree, the flowers, the linen and the leaves. Fields: "Rooms with a character" in scripts/lanternfall/CONTRACT.md.
// season: the one it wakes in (game/season.js). Its rock and air are the rows of YEAR in ../deep/almanac.js, with a few words changed; the great thing in each room reads K.season() and shows all four.
import { YEAR } from '../deep/almanac.js';
const room = (season, r) => ({ season, eco: { mix: 0, list: [] }, ...r, look: { ...YEAR[season].look, own: 1, vein: 0, wet: .15, glint: .5, ...r.look }, air: { ...YEAR[season].air, ...r.air } });
export default {
  start: room('winter', { name: 'The Calendar Door', form: { name: 'plain', grain: .3 }, light: [{ kind: 'fill', at: [0, .3, 0], color: [.62, .82, 1], power: 2 }], landmark: [{ use: 'doors', far: 120 }] }),
  house: room('winter', { name: 'The Snowed-in House', form: { name: 'plain', grain: .3 }, look: { rockA: [.25, .31, .41], rockB: [.68, .74, .82], rockC: [.50, .57, .68], mats: ['snow', 'pale', 'snow'] }, /* the drifts lean against the walls too */ light: [{ kind: 'fill', at: [0, .4, 0], color: [.52, .76, 1], power: 2.4 }], landmark: [{ use: 'sky', bare: 'roof', low: .10, far: 130 }, { use: 'farm', far: 140 }] }),
  tree: room('spring', { name: 'The Tree of Quarters', form: { name: 'plain', grain: .3 }, light: [{ kind: 'fill', at: [0, .5, 0], color: [.80, .92, 1], power: 3 }], landmark: [{ use: 'sky', bare: 'roof', low: -.42, far: 150 }, { use: 'tree', far: 170 }] }),
  suns: room('summer', { name: 'The Sunflowers', form: { name: 'plain', grain: .3 }, light: [{ kind: 'fill', at: [0, .5, 0], color: [.80, .90, 1], power: 2.4 }], landmark: [{ use: 'sky', bare: 'roof', low: -.25, far: 130 }, { use: 'heads', far: 150 }] }),
  a: room('summer', { name: 'The Washing Day', form: { name: 'plain', grain: .3 }, light: [{ kind: 'fill', at: [0, .4, 0], color: [1, .92, .76], power: 2.4 }], landmark: [{ use: 'sky', bare: 'roof', low: -.45, far: 130 }, { use: 'linen', far: 150 }] }),
  b: room('autumn', { name: 'The Waiting Leaves', form: { name: 'plain', grain: .3 }, light: [{ kind: 'fill', at: [0, .4, 0], color: [1, .86, .66], power: 2.4 }], landmark: [{ use: 'sky', bare: 'roof', low: .12, wood: 1, far: 130 }, { use: 'leaves', far: 130 }] })
};
