// What to render, in which order, and how. Used inside the worker, or on the page itself if workers are not allowed.
import { SFX, LOOPS, renderSfx, renderLoop } from './recipes.js';
import { INSTR, renderNote, renderRoom } from './instruments.js';
export function render(job, lite, rate) { const [kind, name, k] = job, T = kind === 's' ? renderSfx(name, k, lite) : kind === 'l' ? renderLoop(name) : kind === 'n' ? renderNote(name, k) : renderRoom(name, lite, rate); return T && { id: job.join('/'), sr: T.sr, ch: T.c }; }
// Soonest-needed first: the title music and its echo, then the other instruments, then the echo of each hollow
export function jobs(lite) {
  const out = [], ins = n => { const K = INSTR[n].keys; K.forEach((k, i) => { if (!lite || INSTR[n].drum || K.length < 6 || i % 2 === 0) out.push(['n', n, k]); }); }, seen = new Set(), once = l => l.forEach(n => { if (!seen.has(n)) { seen.add(n); ins(n); } });
  out.push(['r', 'title', 0], ['r', 'hall', 0]); once(['drone', 'glass', 'bell', 'oo', 'shimmer', 'ah']); out.push(['r', 'tunnel', 0]); once(['low', 'mid', 'bass', 'pluck', 'tower', 'horn']); once(Object.keys(INSTR).filter(n => !INSTR[n].deep)); for (const r of ['geode', 'nave', 'kiln', 'rime', 'heart']) out.push(['r', r, 0]); return out;
}
// Kept back until they are wanted: 1 the deep hollows, 2 the last two and the way home, whose music also remembers the deep ones and so needs their instruments
// 5 the country outside: a cello, and what the inside of one answers. 3 the echoes of the first two side doors, which play on the instruments of 2; 4 the next two, with a music box and a strip of paper
export function deepJobs(lite, g = 1) { const n = [], r = [[], ['orrery', 'garden', 'shatter'], ['stair', 'firstbell', 'finale'], ['almanac', 'nightline'], ['covered', 'table'], ['string']][g].map(q => ['r', q, 0]); for (const k in INSTR) if (INSTR[k].deep === g) INSTR[k].keys.forEach((q, i, K) => { if (!lite || g < 2 || i % 2 === 0 || i === K.length - 1) n.push(['n', k, q]); }); return [n, r]; }
// Effects are recordings now. These old recipes are rendered only when the recordings cannot be loaded
export function effects(lite) { const out = [], first = ['ui-move', 'ui-pick', 'ui-back', 'pulse', 'hit', 'boost', 'scrape', 'enemy-shot', 'explode-s', 'kill', 'hurt', 'pickup'], rest = Object.keys(SFX).filter(n => !first.includes(n)), add = n => { for (let v = 0; v < Math.min(lite ? 2 : 9, SFX[n].n); v++) out.push(['s', n, v]); }; first.forEach(add); for (const n in LOOPS) out.push(['l', n, 0]); rest.forEach(add); return out; }
