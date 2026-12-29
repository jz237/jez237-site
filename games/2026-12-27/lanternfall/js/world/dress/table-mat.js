// Two rooms of the Hollow on the Table: the Marble Tray (a) and the Cutting Mat (warden). (Plain rock until they are built.)
const plain = { name: 'plain', mine: true, grain: .1 }, room = (name, rockB, more) => ({ name, form: plain, look: { rockA: rockB.map(v => v * .4), rockB, rockC: [.21, .118, .06], own: 0, vein: 0, mats: ['pale', 'strata', 'pale'] }, light: [{ kind: 'lamp', at: [0, .6, 0], color: [1, .90, .74], power: 1.6, r: 60 }], ...more });
export default { a: room('The Marble Tray', [.60, .24, .12]), warden: room('The Cutting Mat', [.045, .25, .16], { shape: 'box' }) };
