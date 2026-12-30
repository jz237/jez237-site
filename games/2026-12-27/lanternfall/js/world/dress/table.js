// The dress of the Hollow on the Table: its passages, and its rooms out of table-rooms.js (all but two) and table-mat.js (a, warden).
// The colours of the rooms are the colours of the model: what is painted in the small one is painted in the great one.
import rooms from './table-rooms.js'; import mat from './table-mat.js';
const { start, plan, table, b, c, w1, cache, cache2, exit } = rooms, { a, warden } = mat;
export default { tunnel: { form: 'flat', wide: 1.45, high: .62 }, rooms: { start, plan, table, a, b, c, w1, cache, cache2, warden, exit } };
