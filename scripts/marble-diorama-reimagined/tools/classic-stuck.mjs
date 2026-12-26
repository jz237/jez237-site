// Can a marble get stuck anywhere on a classic board? Puts one down on every nth tile and pushes it about with keyboard-like steering for a while.
// Lists tiles it never got away from (less than 2.5 units in all that time, still alive) and places where the game had to come to its help.
// node tools/classic-stuck.mjs beginner [--every 3] [--time 10] [--workers 4] [--marble glass] [--turbo]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { fileURLToPath } from 'node:url';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k), v = process.argv[i + 1]; return i < 0 ? d : v === undefined || v.startsWith('--') ? true : v; }, name = (process.argv[2] || 'practice').replace('classic-', '');
const { classic } = await import('../src/courses/classic/kit.mjs'), board = classic(name, { bare: true, par: {} });
if (isMainThread) {
  const n = +arg('workers', 4), every = +arg('every', 3), all = board.cells.filter((c) => c[0] * 7 + c[1] * 3 >= 0 && (c[0] + c[1] * 5) % every === 0 && board.floor(c[0] + 0.5, c[1] + 0.3) !== null), out = []; await Promise.all(Array.from({ length: n }, (_, w) => new Promise((done, fail) => { const W = new Worker(fileURLToPath(import.meta.url), { argv: process.argv.slice(2), workerData: all.filter((_, k) => k % n === w).map((c) => [c[0], c[1]]) }); W.on('message', (m) => out.push(...m)); W.on('error', fail); W.on('exit', done); })));
  const show = (t, L) => console.log(`${t}: ${L.length}${L.length ? '  ' + L.slice(0, 40).map((r) => `${r.x},${r.z}${r.at ? '->' + r.at : ''}`).join('  ') : ''}`); console.log(`${name}: ${out.length} tiles, ${out.filter((r) => r.end === 'fell').length} fell off, ${out.filter((r) => r.end === 'home').length} got home`); show('never got away', out.filter((r) => r.end === 'stuck')); show('helped by the game', out.filter((r) => r.end === 'helped'));
} else {
  const RAPIER = (await import('@dimforge/rapier3d-compat')).default; await RAPIER.init({}); const { Sim, MODE } = await import('../src/sim/sim.mjs'), { getCourse } = await import('../src/courses/index.mjs'), { rng } = await import('../src/sim/math.mjs'), course = getCourse('classic-' + name), res = [];
  for (const [x, z] of workerData) {
    const sim = new Sim(RAPIER, course, { timed: false, marbles: [arg('marble', 'glass')] }), m = sim.marbles[0], y = board.floor(x + 0.5, z + 0.3), r = rng(`${x} ${z}`), p0 = [x + 0.5, y + 0.62, z + 0.3]; sim.t = r() * 20; sim.start(); m.body.setTranslation({ x: p0[0], y: p0[1], z: p0[2] }, true); m.p = p0; m.peakY = p0[1]; let far = 0, end = 'stuck', dir = 0, next = 0, seen = [p0], at = '';
    const T = +arg('time', 10); for (let k = 0; k < T * 120; k++) { if (k / 120 >= next) { next += 0.5 + r() * 0.7; dir = Math.floor(r() * 8) * (Math.PI / 4); } sim.step([{ x: Math.cos(dir), z: Math.sin(dir), turbo: !!arg('turbo', false) }]); far = Math.max(far, Math.hypot(m.p[0] - p0[0], m.p[2] - p0[2])); for (const e of sim.drain()) { if (e.type === 'death') end = 'fell'; if (e.type === 'freed' || (e.type === 'respawn' && end !== 'fell')) { end = 'helped'; at = e.type + ' ' + m.p.map((v) => v.toFixed(0)); } } if (m.mode === MODE.finished) end = 'home'; if (end !== 'stuck') break; }
    if (end === 'stuck' && far > 2.5) end = 'fine'; res.push({ x, z, end, at }); sim.dispose();
  } parentPort.postMessage(res);
}
