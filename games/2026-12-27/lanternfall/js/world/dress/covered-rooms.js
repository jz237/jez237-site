// The rooms of the Covered House, all but the Parlour, the Bath, the Nursery and the State Bedroom. Fields: "Rooms with a character" in scripts/lanternfall/CONTRACT.md. (Plain rock with their names, true colours and one lamp until they are built.)
// Built light and patterned: brightness .30 to .65 on six tenths of the walls, trim and floor under .08, or the ink has nothing to draw
export const plain = { name: 'plain', mine: true, grain: .1 };
export const papered = (name, shape, wall, second, more = {}) => ({ name, shape, form: plain, look: { rockA: [.05, .045, .04], rockB: wall, rockC: second, own: 0, vein: 0, mats: ['pale', 'pale', 'pale'], bands: .8, band: 5 }, light: [{ kind: 'lamp', at: [0, .55, 0], color: [1, .86, .62], power: 1.3, r: 46 }], ...more });
export default {
  start: papered('The Unopened Post', 'tall', [.66, .48, .20], [.10, .26, .14]), hall: papered('The Bagged Chandelier', 'dome', [.72, .64, .48], [.52, .12, .10]), table: papered('The Forty Chairs', 'box', [.16, .40, .24], [.66, .52, .22]), piano: papered('The Grand Piano', 'dome', [.70, .38, .42], [.06, .055, .05]),
  w1: papered('The Banked Fire', 'dome', [.66, .36, .16], [.16, .30, .56]), cache: papered('The Telephone', undefined, [.40, .66, .54], [.08, .08, .08]), cache2: papered('The Moth Holes', 'flat', [.24, .24, .52], [.40, .40, .62]), exit: papered('The Open Window', undefined, [.62, .60, .56], [.40, .46, .54])
};
