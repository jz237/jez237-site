// Rolls a marble over joints between differently cut pieces and reports vertical kicks.
import RAPIER from '@dimforge/rapier3d-compat'; import { Sim } from '../src/sim/sim.mjs'; import { CourseBuilder } from '../src/sim/builder.mjs';
await RAPIER.init({});
for (const vx of [4, 9, 14]) {
  const b = new CourseBuilder({ id: 't', spawn: [1, 5.5, 2.3], baseY: 0, time: 99 });
  for (let k = 0; k < 8; k++) k % 2 ? b.flat({ x: k * 4, z: 0, w: 4, d: 5, y: 5 }) : b.terrain({ x: k * 4, z: 0, w: 4, d: 5, h: () => 5, res: 0.37 }); b.ramp({ x: 32, z: 0, w: 8, d: 5, y0: 5, y1: 3 }); b.flat({ x: 40, z: 0, w: 14, d: 5, y: 3 });
  b.goal({ box: { x: 90, y: 0, z: 0, w: 1, h: 1, d: 1 } }); const sim = new Sim(RAPIER, b.build(), { timed: false }); sim.start(); for (let k = 0; k < 60; k++) sim.step(); let kick = 0, worst = 0, ev = 0;
  while (sim.marbles[0].p[0] < 53 && sim.t < 20) { const m = sim.marbles[0]; sim.step([{ x: m.v[0] < vx ? 1 : 0, z: 0, turbo: true }]); const vy = Math.abs(m.v[1]); if (m.p[0] < 31 || m.p[0] > 41.5) { kick = Math.max(kick, vy); worst = Math.max(worst, Math.abs(m.p[1] - (m.p[0] < 32 ? 5.5 : 3.5))); } ev += sim.drain().filter((e) => e.type === 'impact').length; }
  console.log('speed', vx, 'max |vy| on flats', kick.toFixed(3), 'height error', worst.toFixed(4), 'impacts', ev);
}
