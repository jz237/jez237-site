// Every marble and start delay for the Porcelain Tide course: node tools/porcelain-check.mjs
import RAPIER from '@dimforge/rapier3d-compat'; import { autorun } from './run.mjs'; import { getCourse } from '../src/courses/index.mjs';
await RAPIER.init({}); const c = getCourse('intermediate'); let falls = 0, bad = 0, all = [];
for (const delay of [0, 1.3, 2.9, 4.4]) { let row = `delay ${delay}: `; for (const marble of ['glass', 'steel', 'wood', 'rubber', 'galaxy', 'opal']) { const r = await autorun(c, { marble, delay, limit: 100 }); falls += r.falls; if (!r.done) bad++; all.push(r.time); row += `${marble} ${r.time}s ${r.falls ? 'FALLS ' + JSON.stringify(r.deaths) : 'ok'}${r.done ? '' : ' UNFINISHED wp' + r.wp} c${r.crystals}  `; } console.log(row); }
console.log(`falls ${falls}, unfinished ${bad}, fastest ${Math.min(...all)}, slowest ${Math.max(...all)}`);
