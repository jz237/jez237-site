// The toymaker's rivals: for every course a bronze, a silver and a gold marble to chase, and the toymaker's own. They are recorded
// runs of the simulated hands of tools/people.mjs (the last one of the autopilot), started as the game starts a race and packed as a
// run in a link. A medal's rival comes home without a fall and just under its time: whoever beats it has the medal.
//   node tools/rivals.mjs [course,course] [--workers 8] [--tries 90] [--out assets/rivals.json] [--check] [--debug]
// Every rival is looked for by itself with seeds of its own, so the same sources always give the same file however many workers
// there are. With course names only those are renewed. --check records nothing and only says whether the file fits the sources: the
// toymaker's own runs are rolled again, and when one differs the physics of that course has changed and its rivals must be renewed.
// Run it again whenever a course, the physics or a medal time has changed; the check of a run only notices part of that.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { fileURLToPath } from 'node:url'; import { readFileSync, writeFileSync, existsSync } from 'node:fs'; import { availableParallelism } from 'node:os';
const HANDS = { bronze: 'careful', silver: 'decent', gold: 'good' }, KINDS = [...Object.keys(HANDS), 'master'], NEAR = 0.012 /* close enough under the par to stop looking */, FAR = 0.06 /* further is no rival for that medal */;
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1] === undefined || process.argv[i + 1].startsWith('--') ? true : process.argv[i + 1]; };

if (isMainThread) {
  const { ALL } = await import('../src/meta/store.mjs'), named = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2].split(',') : ALL, odd = named.filter((id) => !ALL.includes(id)); if (odd.length) throw new Error('No such course: ' + odd);
  const check = !!arg('check', false), file = fileURLToPath(new URL('../' + arg('out', 'assets/rivals.json'), import.meta.url)), was = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}, t0 = Date.now(), jobs = named.flatMap((id) => (check ? ['master'] : KINDS).map((kind) => ({ id, kind, tries: +arg('tries', 90), debug: !!arg('debug', false) }))), out = {}; let next = 0, bad = 0;
  await Promise.all(Array.from({ length: Math.min(+arg('workers', Math.max(2, Math.min(12, availableParallelism() - 2))), jobs.length) }, () => new Promise((done, fail) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { hands: true } }); w.on('message', (r) => { if (r !== 'ready') (out[r.id] ||= {})[r.kind] = r; if (next < jobs.length) w.postMessage(jobs[next++]); else { w.postMessage(null); done(); } }); w.on('error', fail); })));
  if (check) for (const id of named) { const same = was[id]?.master === out[id].master.code; if (!same) bad++; console.log(id.padEnd(22), same ? 'fits' : 'HAS CHANGED since its rivals were recorded'); }
  else {
    for (const id of named) { console.log(id); for (const kind of KINDS) { const r = out[id][kind]; if (!r.code) bad++; console.log('  ' + kind.padEnd(7), r.code ? `${r.time.toFixed(2)}${r.par ? ` of ${r.par}, ${((1 - r.time / r.par) * 100).toFixed(1)}% under` : ''}  ${r.who}, attempt ${r.tried}, stood still ${r.still.toFixed(1)} s at most, ${r.code.length} letters${was[id]?.[kind] === r.code ? ', as before' : ''}` : 'NOT FOUND ' + r.why); } }
    const all = Object.fromEntries(ALL.map((id) => [id, Object.fromEntries(KINDS.map((k) => [k, out[id]?.[k]?.code || was[id]?.[k]]).filter((x) => x[1]))]).filter(([, r]) => Object.keys(r).length)), text = '{\n' + Object.entries(all).map(([id, r]) => `"${id}":{${Object.entries(r).map(([k, c]) => `\n"${k}":"${c}"`)}}`).join(',\n') + '\n}\n'; writeFileSync(file, text); console.log(`${Object.values(all).reduce((s, r) => s + Object.keys(r).length, 0)} runs, ${(text.length / 1024).toFixed(1)} KB`);
  }
  console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s'); process.exit(bad ? 1 : 0);
} else {
  const RAPIER = (await import('@dimforge/rapier3d-compat')).default, { Person, PEOPLE } = await import('./people.mjs') /* starts the engine too */, { Sim, STEP } = await import('../src/sim/sim.mjs'), { Pilot } = await import('../src/sim/pilot.mjs'), { getCourse } = await import('../src/courses/index.mjs'), { rng } = await import('../src/sim/math.mjs'), { Tape, makeGhost } = await import('../src/meta/replay.mjs'), { encodeRun, decodeRun } = await import('../src/meta/challenge.mjs');
  /** One race from the run-up on, given up at the first fall or once it takes too long. */
  function roll(c, hands, limit) {
    const sim = new Sim(RAPIER, c, { marbles: ['glass'], timed: false }), m = sim.marbles[0], tape = new Tape(sim.frameSize()), f = sim.writeFrame(), splits = []; sim.t = -3.8; while (sim.t < -1e-6) sim.step([]); sim.t = 0; sim.drain(); sim.writeFrame(f); tape.offer(f, true); sim.start();
    const P = hands(sim); let at = m.p, since = 0, still = 0; while (sim.phase === 'run' && sim.t < limit && !m.falls) { sim.step([P.update()]); sim.writeFrame(f); tape.offer(f); if (Math.hypot(m.p[0] - at[0], m.p[1] - at[1], m.p[2] - at[2]) > 0.9) { at = m.p; since = sim.t; } still = Math.max(still, sim.t - since); for (const e of sim.drain()) { P.hear?.(e); if (e.type === 'checkpoint') splits[e.k] = e.t; } }
    const r = { k: P.k, done: sim.phase === 'done' && !m.falls, falls: m.falls, time: m.finishT || sim.t, still }; if (r.done) r.ghost = () => makeGhost(tape, c, r.time, 'glass', Array.from(splits, (x) => x || 0)); sim.dispose(); return r;
  }
  const pack = async (c, r) => { const code = await encodeRun(r.ghost(), c), back = await decodeRun(code, (id) => (id === c.id ? c : null)); if (back.error) throw new Error(`${c.id}: the run does not open again (${back.error})`); return code; };
  /** One pair of hands that has rolled this course before. care: how often it has fallen at which place; from: [time, seed, pace] of
   *  every change of luck or haste. Until such a time the run is the same as the one before it, step for step. */
  function practised(sim, who, { care, from }) {
    const p = new Person(sim, who, from[0][1]), drive = p.update, haste = (pace) => { p.w = { ...PEOPLE[who], pace: PEOPLE[who].pace * pace }; }; haste(from[0][2]); p.care = { ...care }; let n = 1; p.update = () => { while (n < from.length && sim.t >= from[n][0]) { haste(from[n][2]); p.rand = rng(`${who} ${from[n++][1]}`); } return drive.call(p); }; return p;
  }
  /** Looks for a run without a fall just under the par. A fall is mended: the same run again, with other luck from a few seconds before it.
   *  A whole one that took nearly the right time is hurried or held back from somewhere on the way; any other begins anew at another pace. */
  async function look({ id, kind, tries, debug }) {
    const c = getCourse(id); if (kind === 'master') { const r = roll(c, (sim) => new Pilot(sim), 170); return r.done ? { id, kind, time: r.time, still: r.still, who: 'autopilot', tried: 1, code: await pack(c, r) } : { id, kind, why: 'the autopilot fell' }; }
    const par = c.par[kind], under = kind === 'gold' ? 0 : c.par[kind === 'silver' ? 'gold' : 'silver'], floor = Math.max(par * (1 - FAR), under + 0.01), aim = par * (1 - NEAR / 2), who = HANDS[kind], care = {}; let pace = 1, from = [[0, 0, 1]], best = null, falls = 0, last = -99, again = 0, turns = 0, spare = tries;
    for (let k = 1; k <= tries && spare > 0; k++, spare--) {
      const r = roll(c, (sim) => practised(sim, who, { care, from }), par * 1.3); if (debug) console.log(`${id} ${kind} ${k} ${from.map((x) => `${x[0].toFixed(0)}s x${x[2].toFixed(2)}`).join(' ')}: ${r.done ? 'home in' : r.falls ? 'fell at' : 'gave up at'} ${r.time.toFixed(1)} of ${par}`);
      if (r.falls) { falls++; again = Math.abs(r.time - last) < 5 ? again + 1 : 0; last = r.time; if (again % 2) care[r.k] = (care[r.k] || 0) + 1; const t = r.time - 3 - 2 * again; const was = from.filter((x) => x[0] < t), now = from.at(-1); from = t <= 0 ? [[0, k, pace]] : [...was, [t, k, was.at(-1)[2]], ...(now[0] > t && now[0] < r.time ? [[now[0], k + 0.5, now[2]]] : [])]; continue; }
      if (r.done && r.time <= par && r.time > floor) { const off = 1 - r.time / par + Math.max(0, r.still - 5) * 0.01 /* nobody chases a marble that stands about */; if (!best) spare = Math.min(spare, 25); /* good enough; a little longer for a better one */ if (!best || off < best.off) best = { ...r, off, tried: k }; if (off < NEAR) break; }
      if (r.done && Math.abs(r.time / aim - 1) < 0.16 && turns < 6) { const t = r.time * [0.82, 0.62, 0.88, 0.45, 0.74, 0.3][turns++], was = from.filter((x) => x[0] < t); from = [...was, [t, k, was.at(-1)[2] * Math.min(1.5, Math.max(0.62, (r.time - t) / Math.max(1, aim - t)))]]; last = -99; continue; }
      turns = 0; pace *= r.done ? Math.min(1.12, Math.max(0.89, (r.time / aim) ** 0.8)) : 1.08; from = [[0, k, pace]]; last = -99;
    }
    return best ? { id, kind, par, time: best.time, still: best.still, who, tried: best.tried, code: await pack(c, best) } : { id, kind, why: `in ${tries} attempts (${falls} falls, pace now ${pace.toFixed(2)})` };
  }
  parentPort.on('message', async (job) => (job ? parentPort.postMessage(await look(job)) : process.exit(0))); parentPort.postMessage('ready');
}
