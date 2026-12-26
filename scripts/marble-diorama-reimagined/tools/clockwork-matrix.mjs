// All marbles x phases for this course, in one process. node tools/clockwork-matrix.mjs [delays]
import RAPIER from '@dimforge/rapier3d-compat'; process.argv[1] = 'matrix'; const { autorun } = await import('./run.mjs'); const { getCourse } = await import('../src/courses/index.mjs'); await RAPIER.init({});
const delays = (process.argv[2] || '0,1.3,2.9,4.4').split(',').map(Number); let falls = 0, bad = 0;
for (const marble of ['glass', 'steel', 'wood', 'rubber', 'galaxy', 'opal']) { const row = []; for (const delay of delays) { const r = await autorun(getCourse('beginner'), { marble, delay, limit: 110 }); falls += r.falls; if (!r.done) bad++; row.push(`${r.done ? r.time.toFixed(1) : 'DNF@' + r.wp}${r.falls ? ' F' + r.falls + JSON.stringify(r.deaths.slice(0, 2).map((d) => [d.t, d.cause, d.at.join(' '), d.wp])) : ''}`); } console.log(marble.padEnd(7), row.join('  |  ')); }
console.log('falls', falls, 'unfinished', bad);
