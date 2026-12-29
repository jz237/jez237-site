// The rooms of the Hollow on the Table, all but the Marble Tray and the Cutting Mat. Fields: "Rooms with a character" in scripts/lanternfall/CONTRACT.md. (Plain rock with their names, colours and one lamp until they are built.)
export const plain = { name: 'plain', mine: true, grain: .1 };
// one plain room: its colour, darker in the folds, a brown rim of card
export const card = (name, rockB, more = {}) => ({ name, form: plain, look: { rockA: rockB.map(v => v * .4), rockB, rockC: [.21, .118, .06], own: 0, vein: 0, mats: ['pale', 'strata', 'pale'] }, light: [{ kind: 'lamp', at: [0, .55, 0], color: [1, .88, .70], power: 1.2, r: 44 }], ...more });
export default {
  start: card('The Propped Lid', [.46, .33, .20]), plan: card('The Blueprint', [.045, .15, .42]),
  table: card('The Table', [.050, .105, .110], { shape: 'box', look: { rockA: [.018, .042, .046], rockB: [.050, .105, .110], rockC: [.028, .060, .064], own: 1, vein: 0, mats: ['pale', 'pale', 'pale'] }, air: { fog: [.022, .032, .036], amb: [.034, .044, .050], exposure: 1.5, haze: .2 }, carves: [{ k: 'cap', a: [0, 30, 0], b: [0, 38, 0], ra: 44, rb: 44, blend: 3 }] /* under the paper sky */, light: [{ kind: 'lamp', at: [0, .54, 0], color: [1, .88, .70], power: 5.8, r: 62 }] }),
  b: card('The Pop-up Book', [.62, .36, .36]), c: card('The Last Piece', [.12, .36, .34]), w1: card('The Paint Water', [.34, .20, .46]), cache: card('The Wrong End of the Telescope', [.36, .40, .45]), cache2: card('The Unfinished Corner', [.62, .60, .54]), exit: card('The Parcel', [.62, .34, .18])
};
