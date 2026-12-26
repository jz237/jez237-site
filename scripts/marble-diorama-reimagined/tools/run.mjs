// Headless autopilot run: node tools/run.mjs <course|all|classics> [--marble glass] [--seeds 1] [--trace] [--limit 150]
import RAPIER from '@dimforge/rapier3d-compat';
import { Sim, STEP } from '../src/sim/sim.mjs'; import { Pilot } from '../src/sim/pilot.mjs'; import { COURSES, getCourse, ORDER, CLASSIC_ORDER } from '../src/courses/index.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]?.startsWith('--') || process.argv[i + 1] === undefined ? true : process.argv[i + 1]; };
await RAPIER.init({}); const which = process.argv[2] || 'all';
export async function autorun(course, { marble = 'glass', limit = 150, trace = false, timed = false, delay = 0 } = {}) {
  const sim = new Sim(RAPIER, course, { marbles: [marble], timed }), pilot = new Pilot(sim, 0), log = { deaths: [], splits: [], events: {} }; for (let k = 0; k < delay * 120; k++) sim.step(); sim.drain(); const t0 = sim.t; sim.start(); let last = -1, nextTrace = 0, maxv = 0;
  while (sim.phase === 'run' && sim.t - t0 < limit) {
    sim.step([pilot.update()]); const m = sim.marbles[0]; maxv = Math.max(maxv, Math.hypot(...m.v));
    for (const e of sim.drain()) { log.events[e.type] = (log.events[e.type] || 0) + 1; if (e.type === 'death') log.deaths.push({ t: +(sim.t - t0).toFixed(1), cause: e.cause, at: e.pos.map((v) => +v.toFixed(1)), wp: pilot.k }); }
    if (pilot.k !== last) { last = pilot.k; log.splits.push(+(sim.t - t0).toFixed(1)); }
    if (trace && sim.t >= nextTrace) { nextTrace = sim.t + 0.5; console.log(sim.t.toFixed(1), 'wp', pilot.k, m.p.map((v) => v.toFixed(2)).join(' '), 'v', Math.hypot(...m.v).toFixed(1), m.grounded ? m.ground?.mat : 'air'); }
  }
  const r = { course: course.id, marble, done: sim.phase === 'done', time: +(sim.t - t0).toFixed(2), falls: sim.marbles[0].falls, crystals: sim.crystalCount, wp: `${pilot.k}/${course.path.length - 1}`, maxv: +maxv.toFixed(1), ...log }; sim.dispose(); return r;
}
if (process.argv[1].endsWith('run.mjs')) for (const id of which === 'all' ? ORDER : which === 'classics' ? CLASSIC_ORDER : [which]) { const t = performance.now(), r = await autorun(getCourse(id), { marble: arg('marble', 'glass'), trace: !!arg('trace', false), limit: +arg('limit', 150), delay: +arg('delay', 0) }); console.log(JSON.stringify(r)); console.log(`  ${(performance.now() - t).toFixed(0)} ms wall, tris ${getCourse(id).statics.reduce((s, x) => s + x.indices.length / 3, 0)}`); }
