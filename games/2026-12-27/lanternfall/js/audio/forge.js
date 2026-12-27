// What to render, in which order, and how. Used inside the worker, or on the page itself if workers are not allowed.
import { SFX, LOOPS, renderSfx, renderLoop } from './recipes.js';
import { INSTR, renderNote, renderRoom } from './instruments.js';
export function render(job, lite, rate) { const [kind, name, k] = job, T = kind === 's' ? renderSfx(name, k, lite) : kind === 'l' ? renderLoop(name) : kind === 'n' ? renderNote(name, k) : renderRoom(name, lite, rate); return T && { id: job.join('/'), sr: T.sr, ch: T.c }; }
// Soonest-needed first: the interface and the title music, then weapons, then the rest
export function jobs(lite) {
  const out = [], take = lite ? 2 : 9, sfx = n => { for (let v = 0; v < Math.min(take, SFX[n].n); v++) out.push(['s', n, v]); }, ins = n => { const K = INSTR[n].keys; K.forEach((k, i) => { if (!lite || INSTR[n].drum || K.length < 6 || i % 2 === 0) out.push(['n', n, k]); }); }, seen = new Set(), once = (f, l) => l.forEach(n => { if (!seen.has(n)) { seen.add(n); f(n); } });
  out.push(['r', 'title', 0], ['r', 'hall', 0]); once(sfx, ['ui-move', 'ui-pick', 'ui-back']); once(ins, ['drone', 'glass', 'bell', 'oo', 'shimmer', 'ah']); out.push(['r', 'tunnel', 0]); once(sfx, ['pulse', 'hit', 'boost', 'scrape', 'enemy-shot', 'explode-s', 'kill', 'hurt', 'pickup']); out.push(['l', 'engine', 0], ['l', 'chime-hum', 0]); once(ins, ['low', 'mid', 'bass', 'pluck', 'tower', 'horn']); once(sfx, Object.keys(SFX)); for (const n in LOOPS) if (n !== 'engine' && n !== 'chime-hum') out.push(['l', n, 0]); once(ins, Object.keys(INSTR)); for (const r of ['geode', 'nave', 'kiln', 'rime', 'heart']) out.push(['r', r, 0]); return out;
}
