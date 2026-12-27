// How do the courses feel to a person who is not an expert? Simulated hands, not the autopilot: they see the world a quarter of a second
// late, look only every tenth of a second, aim a little beside where they meant to, notice too much speed late, and know nothing
// about moving parts except what they see (and saw it late, and sometimes get impatient). They do see edges, and take more care
// where they have already fallen. A model, not a user test: use it to compare one obstacle or one version with another.
//   node tools/people.mjs [course,course] [--who novice,careful,decent,good] [--n 60] [--long] [--spots 6] [--src dir] [--marble glass] [--delay 0] [--seed 0] [--json file]
// Prints, for each course and kind of person: finished inside the clock, medals, falls, times, and where they fall and lose time.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { resolve } from 'node:path';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1] === undefined || process.argv[i + 1].startsWith('--') ? true : process.argv[i + 1]; };
// lag: seconds until the hands answer the eyes. pace: share of the sensible speed they dare. wander: how far beside the line they aim (units).
// slip: aim error in radians. late: how much faster than meant before they notice. rash: chance of not waiting for a moving part. keys: eight directions, on or off.
export const PEOPLE = {
  novice: { lag: 0.26, pace: 0.66, wander: 0.75, slip: 0.3, late: 1.4, rash: 0.3, pause: 0.9, foresee: 0.4, eye: 0.13 },
  careful: { lag: 0.24, pace: 0.74, wander: 0.55, slip: 0.22, late: 1.25, rash: 0.16, pause: 0.6, foresee: 0.55, eye: 0.11 },
  decent: { lag: 0.21, pace: 0.96, wander: 0.4, slip: 0.14, late: 1.12, rash: 0.08, pause: 0.25, foresee: 0.75, eye: 0.09 },
  good: { lag: 0.18, pace: 1.08, wander: 0.25, slip: 0.08, late: 1.05, rash: 0.03, pause: 0.08, foresee: 0.9, eye: 0.07 },
};
/** The class of a pair of hands, for tools/rivals.mjs: a worker started with { hands: true } finds it here and takes its own jobs. */
export let Person = null;
const src = pathToFileURL(resolve(String(arg('src', fileURLToPath(new URL('../src', import.meta.url))))) + '/').href;

if (isMainThread) {
  const { ORDER, CLASSIC_ORDER, getCourse } = await import(src + 'courses/index.mjs'), first = process.argv[2] && !process.argv[2].startsWith('--') && process.argv[2] !== 'all' ? (process.argv[2] === 'classics' ? CLASSIC_ORDER : process.argv[2].split(',')) : ORDER, who = String(arg('who', 'careful,decent')).split(','), n = +arg('n', 60), spots = +arg('spots', 6), seed = +arg('seed', 0), jobs = [];
  for (const id of first) for (const w of who) for (let k = 0; k < n; k++) jobs.push({ id, who: w, k: seed + k, marble: arg('marble', 'glass'), delay: +arg('delay', 0) }); for (const id of first) jobs.push({ id, who: 'autopilot', k: 0, marble: 'glass', delay: 0 });
  const out = []; let next = 0; await Promise.all(Array.from({ length: Math.min(+arg('workers', 20), jobs.length) }, () => new Promise((done, fail) => { const w = new Worker(fileURLToPath(import.meta.url), { argv: process.argv.slice(2) }), feed = () => { if (next < jobs.length) w.postMessage(jobs[next++]); else { w.postMessage(null); done(); } }; w.on('message', (m) => { if (m !== 'ready') out.push(m); feed(); }); w.on('error', fail); })));
  if (arg('json', null)) (await import('node:fs')).writeFileSync(arg('json'), JSON.stringify(out));
  const pc = (a, q) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : NaN; }, mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
  for (const id of first) { const c = getCourse(id), auto = out.find((r) => r.id === id && r.who === 'autopilot'); console.log(`\n${c.name} (${id})  clock ${c.time}  gold ${c.par.gold} silver ${c.par.silver} bronze ${c.par.bronze}  autopilot ${auto.time.toFixed(1)}`);
    for (const w of who) { const R = out.filter((r) => r.id === id && r.who === w), end = R.filter((r) => r.done), ok = end.filter((r) => r.time <= c.time + (r.extra || 0)), md = [0, 0, 0, 0]; for (const r of ok) md[r.time <= c.par.gold ? 3 : r.time <= c.par.silver ? 2 : r.time <= c.par.bronze ? 1 : 0]++;
      console.log(`  ${w.padEnd(8)} in time ${String(Math.round(100 * ok.length / R.length)).padStart(3)}%  gold ${md[3]} silver ${md[2]} bronze ${md[1]} plain ${md[0]} of ${R.length}  falls ${mean(R.map((r) => r.falls)).toFixed(2)}  clean ${Math.round(100 * R.filter((r) => !r.falls).length / R.length)}%  time p10 ${pc(end.map((r) => r.time), 0.1).toFixed(0)} p50 ${pc(end.map((r) => r.time), 0.5).toFixed(0)} p90 ${pc(end.map((r) => r.time), 0.9).toFixed(0)}  never ${R.length - end.length}${end.length < R.length ? ` (${[...new Set(R.filter((r) => !r.done).map((r) => r.end))].slice(0, +arg('ends', 2)).join(' | ')})` : ''}  worst run of falls at one spot ${Math.max(...R.map((r) => r.streak))}`);
      const at = {}; for (const r of R) for (const d of r.deaths) (at[d.wp] ||= []).push(d); const top = Object.entries(at).sort((a, b) => b[1].length - a[1].length).slice(0, spots); if (top.length) console.log('    falls at ' + top.map(([k, d]) => { const m = [0, 1, 2].map((i) => pc(d.map((e) => e.from[i]), 0.5).toFixed(0)), why = {}; for (const e of d) why[e.cause] = (why[e.cause] || 0) + 1; return `wp${k} [${m}] ${(d.length / R.length).toFixed(2)} ${Object.entries(why).map(([a, b]) => (Object.keys(why).length > 1 ? `${a} ${b}` : a)).join('/')}`; }).join('; '));
      const lost = auto.at.map((t, k) => [k, mean(R.filter((r) => r.at[k] !== undefined).map((r) => r.at[k] - (r.at[k - 1] ?? 0))) - (t - (auto.at[k - 1] ?? 0)) * 1]).filter((x) => x[1] === x[1]).sort((a, b) => b[1] - a[1]).slice(0, spots); console.log('    slowest against the autopilot ' + lost.map(([k, s]) => `wp${k} [${c.path[k].p.map((v) => v.toFixed(0))}] +${s.toFixed(1)}s`).join('; ')); } }
  process.exit(0);
} else {
  const RAPIER = (await import('@dimforge/rapier3d-compat')).default; await RAPIER.init({}); const { Sim, MODE } = await import(src + 'sim/sim.mjs'), { Pilot } = await import(src + 'sim/pilot.mjs'), { rng, clamp } = await import(src + 'sim/math.mjs'), { getCourse } = await import(src + 'courses/index.mjs'); // courses are pure data: one copy per worker will do
  const TRY = [1, 0.88, 1.12, 1.3, 0.8, 1.2, 1.4]; // after a fall: more care first, then more pace, then anything
  Person = class extends Pilot {
    constructor(sim, who, seed) { super(sim); this.w = PEOPLE[who]; this.rand = rng(`${who} ${seed}`); this.g = () => { let s = 0; for (let k = 0; k < 6; k++) s += this.rand(); return (s - 3) * 1.41; }; this.keys = seed % 3 !== 2; this.seen = []; this.next = 0; this.hold = { x: 0, z: 0 }; this.o = { x: 0, z: 0 }; this.side = 0; this.err = 0; this.care = {}; this.idle = this.w.pause; this.open = []; this.nerve = null; }
    relocate(m, low) { super.relocate(m, low); if (low) return; const P = this.sim.path, q = P[this.k].p; if (Math.hypot(q[0] - m.p[0], q[1] - m.p[1], q[2] - m.p[2]) < 9) return; let bd = 9; for (let k = 0; k < P.length; k++) { const p = P[k].p, d = Math.hypot(p[0] - m.p[0], (p[1] - m.p[1]) * 3, p[2] - m.p[2]) - k * 0.02; if (d < bd) { bd = d; this.k = k; } } this.far = Math.max(this.far, this.k); } // somewhere else altogether, by accident or by a shortcut
    floor(x, y, z) { return !!this.sim.world.castRay(new RAPIER.Ray({ x, y: y + 0.2, z }, { x: 0, y: -1, z: 0 }), 2.6, true, undefined, undefined, undefined, this.sim.marbles[0].body); }
    update() {
      const sim = this.sim, m = sim.marbles[0], P = sim.path, w0 = this.w, t = sim.t; if (m.mode !== MODE.rolling && m.mode !== MODE.dizzy) { if (m.mode === MODE.broken && !this.dead) { this.care[this.k] = (this.care[this.k] || 0) + 1; this.dead = true; } this.seen.length = 0; this.hold = { x: 0, z: 0 }; this.o = { x: 0, z: 0 }; return this.o; }
      if (this.dead) { this.dead = false; this.relocate(m); this.idle = 0.25 + w0.pause * this.rand(); this.nerve = null; }
      this.seen.push([m.p, m.v, m.grounded ? m.support : [0, 0, 0]]); const late = Math.round(w0.lag * 120); if (this.seen.length > late + 1) this.seen.shift();
      if (this.idle > 0) { this.idle -= 1 / 120; return this.o; }
      if (t >= this.next) { // a glance: decide anew
        this.next = t + w0.eye * (0.7 + 0.6 * this.rand()); this.hold = this.decide(m, P, w0, t);
      }
      if (this.hold.brake) { const vx = m.v[0] - m.support[0], vz = m.v[2] - m.support[2], l = Math.hypot(vx, vz), k = m.grounded ? Math.min(1, l * 0.5) / (l || 1) : 0; return { x: -vx * k, z: -vz * k }; } // what the brake key does in the game
      const q = 1 - Math.exp(-(1 / 120) / 0.03); this.o = { x: this.o.x + (this.hold.x - this.o.x) * q, z: this.o.z + (this.hold.z - this.o.z) * q }; return this.o; // the same smoothing as the game's own controls
    }
    decide(m, P, w0, t) {
      const sim = this.sim, [sp, sv, ss] = this.seen[0], L = w0.lag * w0.foresee, p = [sp[0] + sv[0] * L, sp[1], sp[2] + sv[2] * L], flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]), live = (k) => { const q = P[k]; return q && q.on ? { ...q, p: this.spot(q) } : q; };
      this.part(m); this.fallen(m, w0.eye); let w = live(this.k); while (w && this.k < P.length - 1) {
        const n = live(this.after(this.k)), sx = n.p[0] - w.p[0], sz = n.p[2] - w.p[2], sl = Math.hypot(sx, sz) || 1, wide = w.gate || w.strict ? w.r * 1.35 : Math.max(w.r, 1.1), near = Math.abs(w.p[1] - p[1]) < 3; if (!(near && (flat(w.p, p) < wide || (!w.strict && ((p[0] - w.p[0]) * sx + (p[2] - w.p[2]) * sz) / sl > 0 && flat(w.p, p) < Math.max(2.6, w.r * 2.2))))) break;
        if (w.gate) { // look, wait, go; an impatient one goes anyway
          if (!this.nerve || this.nerve.k !== this.k) this.nerve = { k: this.k, until: this.rand() < w0.rash / (1 + (this.care[this.k] || 0) + (this.care[this.k + 1] || 0)) ? t + 0.3 + this.rand() * 1.6 : 1e9, at: null, shut: false, bold: this.rand() < 0.35 + w0.pace * 0.4 }; const N = this.nerve; if (N.at === null) { const open = w.gate(sim, m); if (!open) N.shut = true; if (open && (N.shut || N.bold)) N.at = t + w0.lag + 0.08 * this.rand(); else if (t > N.until) N.at = t; } if (N.at === null || t < N.at) break; this.nerve = null;
        }
        this.onward(); w = live(this.k);
      }
      // hands that drift: slow wandering of the line and of the direction
      const j = Math.exp(-w0.eye / 0.8); this.side = this.side * j + this.g() * w0.wander * Math.sqrt(1 - j * j); this.err = this.err * j + this.g() * w0.slip * Math.sqrt(1 - j * j);
      const prev = this.before(), waiting = w.gate && flat(w.p, p) < w.r * 2; let tx = w.p[0], tz = w.p[2], d = Math.hypot(tx - p[0], tz - p[2]) || 1e-6, dx = (tx - p[0]) / d, dz = (tz - p[2]) / d; const tries = (this.care[this.k] || 0) + (this.care[this.k + 1] || 0) + (this.care[this.k - 1] || 0); let speed = w.v * w0.pace * TRY[Math.min(tries, 3) + (tries > 3 ? (tries - 3) % 4 : 0)]; const fast = Math.hypot(sv[0] - ss[0], sv[2] - ss[2]); if (fast > speed && (this.whoosh > t || (!m.grounded && m.air > w0.lag))) speed = fast; // thrown through the air: nobody brakes until there is floor again
      if (prev && !w.on && !prev.on && !waiting) { const s = [w.p[0] - prev.p[0], w.p[2] - prev.p[2]], l = Math.hypot(...s); if (l > 0.5) { const u = [s[0] / l, s[1] / l], a = clamp((p[0] - prev.p[0]) * u[0] + (p[2] - prev.p[2]) * u[1], 0, l); let look = a + 1.6 + fast * 0.28, off = this.side; // looking past the next corner cuts it a little, as people do
        const nose = [p[0] + u[0] * fast * 0.2, p[2] + u[1] * fast * 0.2], L1 = this.floor(nose[0] - u[1] * 1.25, p[1], nose[1] + u[0] * 1.25), R1 = this.floor(nose[0] + u[1] * 1.25, p[1], nose[1] - u[0] * 1.25); if (!L1 && R1) off = Math.min(off, 0) - 0.35; else if (L1 && !R1) off = Math.max(off, 0) + 0.35; else if (!L1 && !R1) { off *= 0.35; speed *= 0.86; }
        const nx = P[this.after(this.k)], past = look - l; if (past > 0 && nx && !nx.on && !w.gate) { const e = [nx.p[0] - w.p[0], nx.p[2] - w.p[2]], el = Math.hypot(...e) || 1, g = Math.min(past, el, 2.2); tx = w.p[0] + (e[0] / el) * g; tz = w.p[2] + (e[1] / el) * g; } else { look = Math.min(look, l); tx = prev.p[0] + u[0] * look; tz = prev.p[2] + u[1] * look; }
        tx += -u[1] * off; tz += u[0] * off; const e = [tx - p[0], tz - p[2]], el = Math.hypot(...e); if (el > 0.2) { dx = e[0] / el; dz = e[1] / el; } } }
      if (waiting || w.stop || w.on) speed = Math.min(speed, d * 1.9); else { const n = P[this.after(this.k)]; if (n && !w.gate && d < 3 && n.v < w.v) speed = Math.min(speed, n.v * w0.pace); }
      if (w.on && !(m.ground?.kind === 'mover' && sim.movers[m.ground.mover].m.id === w.on)) { // about to step onto something that moves: stop at the edge while there is nothing to step onto
        const e = d < 1e-3 ? 1 : d, g = 0.75 + fast * 0.22, o = sim.movers.find((k) => k.m.id === w.on), going = [(o.pose.p[0] - o.prev.p[0]) * 60, (o.pose.p[2] - o.prev.p[2]) * 60], away = d > (o.m.shape.r || Math.max(...(o.m.shape.size || [3])) / 2) + 1.6 && Math.hypot(w.p[0] + going[0] - p[0], w.p[2] + going[1] - p[2]) > d + 0.4; /* it is leaving: anyone can see that */ const step = (r) => this.floor(p[0] + ((w.p[0] - p[0]) / e) * r, p[1], p[2] + ((w.p[2] - p[2]) / e) * r); if (m.grounded && (away || (!step(g) && !step(g + 0.4)))) /* a crack is not a drop */ { speed = 0; this.missed = (this.missed || 0) + w0.eye; if (this.missed > 0.8) { this.missed = 0; if (this.k > 1 && P[this.k - 1].gate) this.k--; } } else this.missed = 0; }
      if (w.look && m.grounded && this.missing(w, p, 0.75 + fast * 0.22)) speed = 0; // floor that comes and goes: anyone sees that it is not there just now
      const over = fast > speed * w0.late || !speed ? 1 : fast > speed ? speed / fast : 1, c = Math.cos(this.err), s = Math.sin(this.err), carried = w.on && m.ground?.kind === 'mover' ? ss : [0, 0, 0], ex = (dx * c - dz * s) * (over < 1 ? fast : speed) + carried[0] - sv[0], ez = (dx * s + dz * c) * (over < 1 ? fast : speed) + carried[2] - sv[2]; let x = ex * 0.42 + dx * 0.12, z = ez * 0.42 + dz * 0.12; const q = Math.hypot(x, z);
      if ((waiting && d < Math.min(1.3, w.r * 1.2)) || !speed) return { x: 0, z: 0, brake: fast > 0.4 }; // standing by: hands off, or on the brake
      if (Math.hypot(m.v[0], m.v[2]) < 0.3 && !waiting) this.stuck += w0.eye; else this.stuck = Math.max(0, this.stuck - w0.eye / 2); if (this.stuck > 1.2) { const a = t * 3; if (this.stuck > 2.4) { this.stuck = 0; this.relocate(m, w.p[1] > m.p[1]); } return { x: Math.cos(a), z: Math.sin(a) }; }
      if (this.keys) { if (q < 0.3) return { x: 0, z: 0 }; const a = Math.round(Math.atan2(z, x) / (Math.PI / 4)) * (Math.PI / 4), tap = q < 0.62 ? 0.62 : 1; return { x: Math.cos(a) * tap, z: Math.sin(a) * tap }; } // short taps come out as part pressure
      return q > 1 ? { x: x / q, z: z / q } : { x, z };
    }
    /** Thrown, launched or bounced: what everybody notices at once. */
    hear(e) {
      const { sim } = this, c = sim.course, m = sim.marbles[0]; if (e.type === 'boost' || e.type === 'bounce') { this.whoosh = sim.t + 0.6; const q = c.path[this.k]; if (e.type === 'bounce' && !q.gate && this.k < c.path.length - 1 && Math.abs(q.p[1] - m.p[1]) < 1.5 && Math.hypot(q.p[0] - m.p[0], q.p[2] - m.p[2]) < 3.6) this.k++; /* the pad was the place to reach: on the way to the next one now */ }
      else if (e.type === 'launch') { let k = this.k, best = 1e9; for (let j = this.k; j < Math.min(this.k + 4, c.path.length); j++) { const q = c.path[j].p, d = Math.hypot(q[0] - e.to[0], q[1] - e.to[1], q[2] - e.to[2]); if (d < best) { best = d; k = j; } } this.k = k; this.far = Math.max(this.far, k); }
    }
  };
  const { writeSync } = await import('node:fs'), say = (...a) => writeSync(1, a.join(' ') + '\n');
  const TR = arg('trace', null) === null ? null : String(arg('trace')).split(','); // --who careful --n 1 --trace from,to[,seed]: a line every fifth of a second
  if (!workerData?.hands) parentPort.on('message', (job) => {
    if (!job) return process.exit(0); const c = getCourse(job.id), sim = new Sim(RAPIER, c, { marbles: [job.marble], timed: false }), P = job.who === 'autopilot' ? new Pilot(sim) : new Person(sim, job.who, job.k), m = sim.marbles[0], at = [0], deaths = []; let extra = 0 /* seconds won on the way, for squashing something */, last = 0, streak = 0, run = 0, lastWp = -9;
    sim.t = -3.8 - job.delay; while (sim.t < -1e-6) sim.step([]); sim.t = 0; sim.drain(); sim.start(); // as the game does: the machinery is already running when the flag drops
    let roll = c.spawn; while (sim.phase === 'run' && sim.t < 170) { if (m.grounded && m.ground?.kind === 'static' && m.mode === MODE.rolling) roll = m.p; sim.step([P.update()]); if (TR && job.who !== 'autopilot' && job.k === +(TR[2] || 0) && sim.t > +TR[0] && sim.t < +TR[1] && sim.frame % +(TR[3] || 24) === 0) say(sim.t.toFixed(1), 'wp' + P.k, m.p.map((v) => v.toFixed(1)).join(' '), 'v', m.v.map((v) => v.toFixed(1)).join(' '), 'hold', P.hold.x.toFixed(1), P.hold.z.toFixed(1), 'mode', m.mode, m.grounded ? m.ground.kind : 'air'); for (const e of sim.drain()) if (P.hear?.(e), e.type === 'time') extra += e.s; else if (e.type === 'death') { deaths.push({ wp: P.k, cause: e.cause, from: roll.map((v) => +v.toFixed(1)), pos: e.pos.map((v) => +v.toFixed(1)), t: +sim.t.toFixed(1) }); run = Math.abs(P.k - lastWp) < 2 ? run + 1 : 1; lastWp = P.k; streak = Math.max(streak, run); } for (; last < Math.min(P.far ?? P.k, c.path.length - 1); ) at[++last] = sim.t; }
    const r = { ...job, end: `wp${P.k} ${m.p.map((v) => v.toFixed(1))}`, done: sim.phase === 'done', time: sim.t, falls: m.falls, extra, deaths, at, streak }; sim.dispose(); parentPort.postMessage(r);
  }), parentPort.postMessage('ready');
}
