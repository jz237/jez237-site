// The dress of the Covered House: its passages under the furniture, and its rooms out of covered-rooms.js, covered-sites.js (a, b, c) and covered-bed.js (warden).
import rooms from './covered-rooms.js'; import sites from './covered-sites.js'; import bed from './covered-bed.js';
const { start, hall, table, piano, w1, cache, cache2, exit } = rooms, { a, b, c } = sites, { warden } = bed;
// one flies low, under beds and sideboards: boards below, webbing and springs above, the hems of the sheets on either side
const under = { rockA: [.046, .026, .015], rockB: [.60, .56, .47], rockC: [.44, .32, .20], cut: [.46, .30, .22], cover: [.5, .47, .4, 0], own: 1, vein: 0, glint: 0, wet: 0, seep: 0, bands: 0, band: 9, mats: ['snow', 'snow', 'snow'] };
export default { tunnel: { form: 'flat', wide: 1.35, high: .74, rough: .05, look: under, air: { fog: [.032, .031, .033], fogDensity: .0022, haze: .35, amb: [.052, .050, .050], exposure: 1.35 } }, rooms: { start, hall, table, piano, a, b, c, w1, cache, cache2, warden, exit } };
