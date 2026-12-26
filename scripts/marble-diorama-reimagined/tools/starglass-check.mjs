// Starglass acceptance: every marble and phase delay through the autopilot.
import { autorun } from './run.mjs'; import ultimate from '../src/courses/ultimate.mjs';
let falls = 0, runs = 0; const M = ['glass', 'steel', 'wood', 'rubber', 'galaxy', 'opal'], D = (process.argv[2] || '0,1.3,2.9,4.4').split(',').map(Number);
for (const d of D) { const out = []; for (const marble of M) { const r = await autorun(ultimate(), { marble, delay: d, limit: 120 }); runs++; falls += r.falls; out.push(`${marble} ${r.done ? r.time : 'DNF'}${r.falls ? ` F${r.falls} ` + r.deaths.map((x) => `${x.cause}@${x.at}#${x.wp}`).join(' ') : ''}`); } console.log(`+${d}s`, out.join(' | ')); }
console.log(runs, 'runs', falls, 'falls'); process.exit(0);
