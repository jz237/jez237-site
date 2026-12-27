// Saved things: settings, the voyage in progress, the best voyages, and the shared score list.
// Every touch of localStorage is guarded: private windows and full disks must never stop the game.
import { validRun } from './run.js';
import { validBattle } from './sim.js';

const params = new URLSearchParams(typeof location === 'undefined' ? '' : location.search);
export const TEST = params.get('test') === '1';
const PRE = TEST ? 'bellwether.test.' : 'bellwether.';
const memory = new Map();                                      // used when storage is refused
const refused = new Set();                                     // keys whose newest value is only in memory

export function read(key, fallback = null) {
  if (refused.has(key)) return memory.has(key) ? structuredCloneSafe(memory.get(key)) : fallback;   // what is stored is older
  try { const t = localStorage.getItem(PRE + key); return t === null ? fallback : JSON.parse(t); } catch { return fallback; }
}
/** -> true if it will still be there tomorrow, false if it is only kept until the page closes. */
export function write(key, value) {
  memory.set(key, structuredCloneSafe(value));
  try { localStorage.setItem(PRE + key, JSON.stringify(value)); refused.delete(key); return true; } catch { refused.add(key); return false; }
}
export function forget(key) { memory.delete(key); try { localStorage.removeItem(PRE + key); refused.delete(key); } catch { refused.add(key); } }
function structuredCloneSafe(v) { try { return JSON.parse(JSON.stringify(v)); } catch { return v; } }

// ------------------------------------------------------------------ settings
const prefersCalm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
export const DEFAULTS = { music: 0.6, sfx: 0.7, quality: 'auto', text: 1, calm: null, speed: 1, haptics: true, marks: true, initials: '', difficulty: 'true', taught: false, camera: 'lively', bell: 'bellwether' };
export const settings = { ...DEFAULTS, ...(read('settings', {}) || {}) };
for (const k of Object.keys(settings)) if (!(k in DEFAULTS)) delete settings[k];
export function set(key, value) { settings[key] = value; write('settings', settings); }
export const isCalm = () => (settings.calm === null ? prefersCalm() : !!settings.calm);

// ------------------------------------------------------------------ the voyage in progress
/** {run, battle, plan}: battle is the sim state at the start of the current bar, plan the unfinished composition.
 *  Returns false when the browser would not keep it: the voyage can still be left and continued, but not after the page is closed. */
export function saveVoyage(v) { return write('voyage', { v: 1, at: Date.now(), ...v }); }
/** The saved voyage, or null. A voyage that cannot be sailed any further is dropped; one with only a damaged battle starts that battle again. */
export function loadVoyage() {
  const v = read('voyage'); if (!v) return null;
  if (v.v !== 1 || !validRun(v.run)) { dropVoyage(); return null; }
  if (v.battle && !(v.run.phase === 'battle' && validBattle(v.battle))) v.battle = v.plan = null;
  if (v.plan && !(v.battle && v.plan.move && Number.isFinite(v.plan.move.x + v.plan.move.z) && Array.isArray(v.plan.slots) && v.plan.slots.length === 4)) v.plan = null;
  const whole = (r) => (r && Array.isArray(r.parts) && Number.isFinite(r.score) ? r : null); v.res = whole(v.res); v.run.lastReward = whole(v.run.lastReward);
  return v;
}
export function dropVoyage() { forget('voyage'); }

// ------------------------------------------------------------------ best voyages
const SAME = ['score', 'level', 'won', 'difficulty', 'seed', 'stars', 'bars'];
const sameBell = (a, b) => (a.bell || 'bellwether') === b.bell && (a.daily || null) === b.daily;      // lists from the first edition know neither
/** Safe to call again for the same voyage: it is only written down once. */
export function addBest(sum) {
  const list = bestVoyages();
  const entry = { score: sum.score | 0, level: sum.level | 0, won: !!sum.won, difficulty: sum.difficulty, seed: sum.seed, stars: sum.stars | 0, bars: sum.bars | 0, at: sum.at, bell: sum.bell || 'bellwether', daily: sum.daily || null, when: Date.now() };
  const old = list.findIndex((e) => SAME.every((k) => e[k] === entry[k]) && sameBell(e, entry)); if (old >= 0) return { list, place: old };
  list.push(entry); list.sort((a, b) => b.score - a.score); list.length = Math.min(list.length, 12);
  write('best', list);
  return { list, place: list.findIndex((e) => e.when === entry.when && e.score === entry.score) };
}
export function bestVoyages() {
  const l = read('best', []); if (!Array.isArray(l)) return [];
  return l.filter((e) => e && Number.isFinite(e.score) && typeof e.at === 'string').map((e) => ({ ...e, when: Number.isFinite(e.when) ? e.when : 0 })).sort((a, b) => b.score - a.score).slice(0, 12);
}

// ------------------------------------------------------------------ the daily voyage, and the last voyage finished
const DAY = 864e5, isDay = (d) => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d);
/** The day it is everywhere at once: the same date for everybody, whatever their clock says. Tests may choose one with ?day=. */
export const today = () => (TEST && isDay(params.get('day')) ? params.get('day') : new Date().toISOString().slice(0, 10));
function dailyBook() {
  const d = read('daily', null) || {}, days = {}; if (d.days && typeof d.days === 'object') for (const k in d.days) if (isDay(k) && Number.isFinite(d.days[k])) days[k] = d.days[k];
  return { days };
}
/** Write down the score of a daily voyage, under the date it was drawn for. Which days were sailed is the ledger's business. */
export function noteDaily(date, score) {
  if (!isDay(date)) return; const b = dailyBook(); b.days[date] = Math.max(b.days[date] ?? 0, score | 0);
  for (const k of Object.keys(b.days).sort().slice(0, -30)) delete b.days[k]; write('daily', b);
}
/** Days in a row up to a date, or up to the day before if that one is still to be sailed. The ledger keeps the days, as runs [first, last]
 *  of days since 1970: every page counts from the same book, so no two pages can disagree. */
function daysInARow(date) {
  const n = Date.parse(date) / DAY, days = read('ledger')?.days, run = Array.isArray(days) && days.find((r) => Array.isArray(r) && r[0] <= n && r[1] >= n - 1);
  return run ? Math.max(0, Math.min(run[1], n) - run[0] + 1) || 0 : 0;
}
/** -> {best: your best score that day or null, streak: days in a row}. */
export function dailyState(date = today()) { return { best: dailyBook().days[date] ?? null, streak: daysInARow(date) }; }

/** Keep the last finished voyage, without what only a voyage under way needs, so it can be heard again. */
export function saveLast(run) { const { lastReward, pending, rng, ...rest } = run; void lastReward; void pending; void rng; return write('last', { at: Date.now(), run: rest }); }
/** The last finished voyage as a run, or null. Only one with enough bars written down to make a tune. */
export function loadLast() {
  const v = read('last'), r = v?.run; if (!r || !Array.isArray(r.song) || r.song.length < 3) return null; r.lastReward = r.pending = null; r.rng = 1; return validRun(r) ? r : null;
}

const SCORES = 'https://game-scores.jez237.workers.dev/scores/bellwether';
export async function fetchScores() {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 7000);
  try {
    const r = await fetch(SCORES, { signal: c.signal });
    if (!r.ok) throw new Error(r.status === 429 ? 'busy' : 'offline');
    const j = await r.json(), list = Array.isArray(j) ? j : Array.isArray(j?.scores) ? j.scores : [];
    return list.filter((e) => e && Number.isFinite(+e.score)).map((e) => ({ initials: String(e.initials || '?').slice(0, 4), score: +e.score, level: +e.level || 0 })).sort((a, b) => b.score - a.score).slice(0, 20);
  } finally { clearTimeout(t); }
}
const uuid = () => crypto.randomUUID?.() || '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16));
/** One id per voyage, so pressing the button twice can never count twice. */
export const newSubmission = uuid;
/** -> {ok, text}. Only ever called from the player's own press of the button. Never sends in test mode. */
export async function postScore({ initials, score, level, submissionId }) {
  const who = String(initials || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
  if (!who) return { ok: false, text: 'One to four letters, please.' };
  if (TEST) return { ok: true, text: 'Test mode: nothing was sent.' };
  const c = new AbortController(), t = setTimeout(() => c.abort(), 9000);
  try {
    const r = await fetch(SCORES, { method: 'POST', signal: c.signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ initials: who, score: Math.max(0, Math.round(score)), level: Math.max(0, Math.round(level)), submissionId }) });
    if (r.ok) return { ok: true, text: 'Your name is on the list.' };
    if (r.status === 429) return { ok: false, retry: true, text: 'The list is busy. Try again in a minute.' };
    return { ok: false, retry: true, text: 'The list would not take it. Your voyage is still kept on this device.' };
  } catch { return { ok: false, retry: true, text: 'No connection. Your voyage is still kept on this device.' }; } finally { clearTimeout(t); }
}
