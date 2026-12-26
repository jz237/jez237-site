// Every marble and every delay for the sweetshop: node tools/sweetshop-all.mjs
import { autorun } from './run.mjs'; import { getCourse } from '../src/courses/index.mjs';
let falls = 0; for (const delay of [0, 1.3, 2.9, 4.4]) for (const marble of ['glass', 'steel', 'wood', 'rubber', 'galaxy', 'opal']) { const r = await autorun(getCourse('silly'), { marble, delay, limit: 90 }); falls += r.falls; console.log(delay, marble.padEnd(7), r.done ? 'done' : 'NOT DONE', r.time, 'falls', r.falls, 'max', r.maxv, 'cr', r.crystals, 'sq', r.events.squash || 0, JSON.stringify(r.deaths.slice(0, 4))); } console.log('total falls', falls);
// Side routes: the biscuit beam (crystal 2) and the stick (crystal 3)
import { CourseBuilder } from '../src/sim/builder.mjs';
const base = getCourse('silly'), find = (x, z) => base.path.findIndex((w) => Math.hypot(w.p[0] - x, w.p[2] - z) < 0.6), W = (p, v, o = {}) => ({ p, v, r: 0.8, ...o });
const beam = [...base.path.slice(0, find(46.4, 39.6) + 1), W([50.5, 13.8, 34.6], 5), W([53, 13.8, 34.4], 4), W([61, 14.4, 34.4], 5.5), W([69.5, 15, 34.4], 5.5), W([74.5, 15, 34.5], 6), ...base.path.slice(find(75, 30))];
const stick = [...base.path.slice(0, find(71, 12.6)), W([68.15, 17.2, 17.5], 4, { r: 0.5 }), W([68.15, 17.2, 25.4], 3.5, { r: 0.5, stop: true }), W([68.15, 17.2, 17.5], 3.5), ...base.path.slice(find(71, 12.6))];
for (const [n, path] of [['beam', beam], ['stick', stick]]) { const r = await autorun({ ...base, path }, { limit: 90 }); console.log(n, r.done ? 'done' : 'NOT DONE', r.time, 'falls', r.falls, 'cr', r.crystals, JSON.stringify(r.deaths.slice(0, 5))); }
