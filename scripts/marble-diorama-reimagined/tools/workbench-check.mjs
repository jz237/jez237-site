// Autopilot through "First Light" with every marble and phase: node tools/workbench-check.mjs [--trace-worst]
import { autorun } from './run.mjs'; import { getCourse } from '../src/courses/index.mjs';
const rows = []; let bad = 0; for (const marble of ['glass', 'steel', 'wood', 'rubber', 'galaxy', 'opal']) for (const delay of [0, 1.3, 2.9, 4.4]) { const r = await autorun(getCourse('practice'), { marble, delay, limit: 90 }); if (!r.done || r.falls) bad++; rows.push(`${marble.padEnd(7)} +${delay}  ${r.done ? 'done' : 'STUCK'} ${r.time}s falls ${r.falls} crystals ${r.crystals} wp ${r.wp} vmax ${r.maxv} ${JSON.stringify(r.deaths)}`); }
console.log(rows.join('\n')); console.log(bad ? `${bad} runs with trouble` : 'all clean');
