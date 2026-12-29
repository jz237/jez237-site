// The dress of the Covered House: its passages under the furniture, and its rooms out of covered-rooms.js, covered-sites.js (a, b, c) and covered-bed.js (warden).
import rooms from './covered-rooms.js'; import sites from './covered-sites.js'; import bed from './covered-bed.js';
const { start, hall, table, piano, w1, cache, cache2, exit } = rooms, { a, b, c } = sites, { warden } = bed;
export default { tunnel: { form: 'flat', wide: 1.35, high: .74 }, rooms: { start, hall, table, piano, a, b, c, w1, cache, cache2, warden, exit } };
