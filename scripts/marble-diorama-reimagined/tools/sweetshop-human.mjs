// A clumsier driver: slower or faster than the autopilot, with reaction delay and wobble. Shows where people will fall.
import RAPIER from '@dimforge/rapier3d-compat'; import { Sim } from '../src/sim/sim.mjs'; import { Pilot } from '../src/sim/pilot.mjs'; import { getCourse } from '../src/courses/index.mjs';
await RAPIER.init({}); const where = {};
for (const [skill, lag, wob] of [[0.75, 0, 0], [1.15, 0, 0], [1, 12, 0.2], [0.85, 18, 0.3], [1, 24, 0.35], [1.1, 18, 0.45], [0.9, 30, 0.4]]) {
  const sim = new Sim(RAPIER, getCourse('silly'), { timed: false }), p = new Pilot(sim, 0, { skill }), q = []; sim.start(); const falls = [];
  while (sim.phase === 'run' && sim.t < 150) { q.push(p.update()); const i = q.length > lag ? q.shift() : { x: 0, z: 0 }, a = Math.sin(sim.t * 1.7) * wob * 2; sim.step([{ x: i.x * Math.cos(a) - i.z * Math.sin(a), z: i.x * Math.sin(a) + i.z * Math.cos(a), turbo: i.turbo }]); for (const e of sim.drain()) if (e.type === 'death') falls.push(e.cause + '@' + e.pos.map((v) => v.toFixed(0)).join(',') + ' wp' + p.k); }
  console.log(`skill ${skill} lag ${(lag / 120).toFixed(2)}s wobble ${wob}:`, sim.phase, sim.t.toFixed(1) + 's', 'falls', falls.length, falls.join(' | ')); sim.dispose();
}
