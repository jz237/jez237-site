// THE WORKSHOP: a course whose pieces a person chose, in the order a person chose. The Dream Machine's own layout search
// (dream/generator.mjs) joins them up, so a built course never runs into itself and can always be finished.
// A course is a small spec: { name, world, hour, d: 1..5, v: which layout, p: [piece ids] }. The same spec always builds
// the same course, and the name never changes the shape. Works in Node, without a browser.
import { search, build, extent, crossings, clockOf, SECONDS, PHRASE, cleanText, dreamName } from '../dream/generator.mjs';
import { readWord } from '../dream/words.mjs'; import { rng, hashString } from '../sim/math.mjs'; import { PIECES, BY_LETTER, ROOMS, LIGHTS } from './pieces.mjs';
export const LEAST = 3, MOST = 12, SAME = 4, LAYOUTS = 36, NAME = 28, VERSION = '1'; const DEEP = 60, WIDE = 128, ROUNDS = 48, ENOUGH = 20;

// ---------- names ----------
/** A name fit to be shown, whoever wrote it: cleanText's rules, then only letters, digits and a little punctuation (so
 *  no web address survives), no stacked accents, 28 characters. '' when nothing is left. */
export function cleanName(t) {
  if (typeof t !== 'string' || !t.trim()) return ''; const s = cleanText(t.slice(0, 200)).replace(/[‘’ʼ]/g, "'" /* phones write these */).replace(/[^\p{L}\p{M}\p{N} ',&!?-]/gu, ' ').replace(/(\p{M})\p{M}+/gu, '$1').replace(/^[\p{M}\s',&!?-]+/u, '').replace(/\s+/g, ' ').trim();
  return [...s].slice(0, NAME).join('').trim();
}
/** 'moon run' as it stands on a plate: 'Moon Run'. */
export const plateName = (n) => n.replace(/(^|[\s-])(\p{Ll})/gu, (_, a, b) => a + b.toUpperCase());
/** The cabinet's own title for a course nobody named: one the Dream Machine would give to that world and light. */
export function ownName(spec) {
  const h = hashString(shapeOf(spec)); let any = ''; for (let k = 0; k < 900; k++) { const t = `w${h}x${k}`, w = readWord(t); if (w.egg.name || w.world !== spec.world) continue; const n = dreamName(t); if (w.hour === spec.hour) return n; if (!any && /^(The|Echoes|Return|Beneath|Beyond|Letters|Lost|Asleep) /.test(n)) any = n; } return any || 'The Unnamed Course';
}

// ---------- links ----------
const has = (list, id) => list.find((x) => x.id === id), whole = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
/** Any stored or received thing to a valid spec, or null. Unknown pieces are left out; dropped says how many. */
export function tidySpec(raw) {
  if (!raw || typeof raw !== 'object' || !has(ROOMS, raw.world) || !has(LIGHTS, raw.hour) || !whole(raw.d, 1, 5) || !Array.isArray(raw.p)) return null; const p = [], count = {}; let dropped = 0;
  for (const id of raw.p.slice(0, 64)) if (typeof id === 'string' && Object.hasOwn(PIECES, id) && p.length < MOST && (count[id] || 0) < SAME) { p.push(id); count[id] = (count[id] || 0) + 1; } else dropped++;
  return { name: cleanName(raw.name), world: raw.world, hour: raw.hour, d: raw.d, v: whole(raw.v, 0, LAYOUTS - 1) ? raw.v : 0, p, dropped };
}
/** What decides the shape of the course: not its name and not its light. */
export const shapeOf = (s) => `${has(ROOMS, s.world).letter}${s.d}${s.v.toString(36)}.${s.p.map((id) => PIECES[id].letter).join('')}`;
/** '1.cg3a.abcde': version; world, light, difficulty, layout; one letter for each piece. */
export const toCode = (s) => `${VERSION}.${has(ROOMS, s.world).letter}${has(LIGHTS, s.hour).letter}${s.d}${s.v.toString(36)}.${s.p.map((id) => PIECES[id].letter).join('')}`;
export function fromCode(code, name = '') {
  const m = typeof code === 'string' && code.length <= 80 && /^1\.([a-z])([a-z])([1-5])([0-9a-z])\.([0-9A-Za-z]{1,64})$/.exec(code); if (!m) return null; const world = ROOMS.find((x) => x.letter === m[1])?.id, hour = LIGHTS.find((x) => x.letter === m[2])?.id;
  const s = tidySpec({ name, world, hour, d: +m[3], v: parseInt(m[4], 36), p: [...m[5]].map((c) => BY_LETTER.get(c)) }); return s && s.p.length >= LEAST ? s : null;
}

// ---------- building ----------
/** Roughly how long a tidy run will take, before anything is built. */
export const guessTime = (p) => Math.round((p.reduce((t, id) => t + (SECONDS[id] || 2) + 1.5, 0) + 4) / 5) * 5;
const wordOf = (s) => { const shape = shapeOf(s); return { text: 'workshop ' + shape, egg: {}, world: s.world, hour: s.hour, hue: Math.round((rng('hue:' + shape)() - 0.5) * 24) }; };
const phrases = (p) => { const u = [...new Set(p)], pick = u.length < 4 ? u : [u[0], u[Math.floor(u.length / 2)], u[u.length - 1]], t = pick.map((k) => PHRASE[k]), s = t.length === 1 ? `Nothing but ${t[0]}, again and again` : t.length === 2 ? `${t[0]} and ${t[1]}` : `${t[0]}, ${t[1]}, and ${t[2]}`; return s[0].toUpperCase() + s.slice(1) + '.'; };
/** The search keeps strangers off a piece's floor, but a marble in the air from a catapult has no floor: nothing may stand
 *  or hang in its flight either. (way[1] is the pad and way[2] the landing; the flight takes 1.5 seconds under 28 of pull.) */
function flightClear(plans) {
  const T = 1.5; for (const c of plans) if (c.name === 'catapult') { const a = c.way[1].p, b = c.way[2].p; for (let k = 1; k < 24; k++) { const u = k / 24, x = a[0] + (b[0] - a[0]) * u, z = a[2] + (b[2] - a[2]) * u, y = a[1] + 0.5 + (b[1] - a[1]) * u + 14 * T * T * u * (1 - u); for (const q of plans) if (q !== c) for (const B of q.boxes) if (x > B.x0 - 0.8 && x < B.x1 + 0.8 && z > B.z0 - 0.8 && z < B.z1 + 0.8 && y > B.lo - 0.8 && y < B.hi + 0.8) return false; } } return true;
}
/** Tries layouts one after another and keeps the most compact of the first that fit. */
function* layouts(s, rounds = ROUNDS, enough = ENOUGH) {
  const word = wordOf(s); let best = null, low = Infinity, found = 0, deep = 0, wide = 0;
  for (let k = 0; k < rounds && found < enough; k++) {
    const L = search(word, s.d, k, s.p, rng(hashString(`${word.text}|${k}`))); yield; if (!L || !flightClear(L.plans)) continue; const [ex, ez] = extent(L.plans), size = Math.max(ex, ez), fall = -L.plans[L.plans.length - 1].end.y;
    if (fall > DEEP) { deep++; continue; } if (size > WIDE) { wide++; continue; } found++; const v = size * 0.6 + Math.abs(ex - ez) * 0.25 + Math.max(0, size - 82) * 1.5 + L.hidden * 1.5 - Math.min(2, crossings(L.plans)) * 5; if (v < low) { low = v; best = { L, names: s.p, salt: k, t: clockOf(L.plans).t }; }
  }
  return { word, best, deep, wide };
}
/** Builds step by step; each yield is a chance to let the page breathe. advise: when nothing fits, also find out which
 *  piece is in the way, which takes several more searches and is of use only to somebody at the bench. The rounds
 *  themselves are never cut short: a few good courses in a thousand first fit after round 20, and their links must open. Returns { course } or { why }. */
export function* building(spec, advise = true) {
  const s = tidySpec(spec); if (!s || s.p.length < LEAST) return { why: `A course needs at least ${LEAST} pieces.` }; const r = yield* layouts(s);
  if (!r.best) return { why: advise ? yield* advice(s, r) : 'Those pieces do not fit together.' }; const c = build(r.word, s.d, s.d, r.best), shape = shapeOf(s);
  Object.assign(c, { id: 'workshop:' + shape, seed: `workshop:${shape}|${s.hour}`, name: s.name ? plateName(s.name) : ownName(s), classic: 'Workshop', blurb: phrases(s.p), workshop: { shape, code: toCode(s) } }); return { course: c };
}
/** Which single piece stands in the way? */
function* advice(s, r) {
  const drop = (id) => ['corkscrew', 'halfpipe', 'tube', 'funnel', 'switchback', 'catapult', 'stairs'].indexOf(id);
  if (r.deep >= Math.max(1, r.wide)) { const id = s.p.filter((x) => drop(x) >= 0).sort((a, b) => drop(a) - drop(b))[0]; return `That goes down further than the table is high. Try it with fewer drops${id ? `, for a start without the ${PIECES[id].name.toLowerCase()}` : ''}.`; }
  if (r.wide) return 'That is wider than the table. Try it with fewer pieces.';
  if (s.d === 5) { const q = yield* layouts({ ...s, d: 4 }, 8, 1); if (q.best) return 'Those pieces do not fit in that order on the narrow floors of a Cruel course. One step gentler, at Tricky, they do.'; }
  for (let i = s.p.length - 1; i >= 0 && s.p.length > LEAST; i--) { const t = { ...s, p: s.p.filter((_, k) => k !== i) }, q = yield* layouts(t, 6, 1); if (q.best) return `Those pieces get in each other’s way in that order. It fits without number ${i + 1}, the ${PIECES[s.p[i]].name.toLowerCase().replace(/^the /, '')}.`; }
  return 'Those pieces get in each other’s way in that order. Swap one or two of them for something else.';
}
/** All at once, for tests and tools. */
export function buildNow(spec) { const g = building(spec); for (;;) { const n = g.next(); if (n.done) return n.value; } }
/** For the page: hands the thread back whenever a dozen milliseconds have gone by. */
export async function buildSoon(spec, breathe, advise = true) { const g = building(spec, advise); let t = performance.now(); for (;;) { const n = g.next(); if (n.done) return n.value; if (performance.now() - t > 12) { await breathe(); t = performance.now(); } } }
