// The World ranking: a player's best on each of the thirteen courses, added up, one row for each player. Only runs that
// could have been signed on a course's own board count. The best kept in the cabinet will not do: it also takes runs with
// soft landings, without a clock and out of a Journey. So the ones that count are kept here, in a place of their own that
// earlier releases neither know nor touch. What was signed before this ranking began counts as well, for a signature was
// never offered for any other run (session.board, from the first release on); an unsigned best from then does not.
import { ALL, KEY, initials, safe } from './store.mjs'; import { WORLD, enabled, gameFor, submitOwn } from './scores.mjs';
export const PLACE = KEY + ':ranking', COURSES = ALL.length, MOST = 40000; // the most a course may bring in, as the service has it: no honest run comes near
const whole = (x, a, b) => (Number.isFinite(x) ? Math.min(b, Math.max(a, Math.floor(x))) : 0), obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
/** A row of the ranking, or null for anything else. */
const line = (x) => { const r = obj(x), e = { initials: initials(r.initials), score: whole(r.score, 0, MOST * COURSES), level: whole(r.level, 0, COURSES) }; return e.initials && e.score && e.level ? { ...e, ...(Number.isFinite(r.ts) && { ts: r.ts }) } : null; };
const same = (a, b) => !!a && !!b && a.initials === b.initials && a.score === b.score && a.level === b.level;
/** Who somebody is, as far as the service knows: 144 random bits that never leave this browser but with a signature. The service keeps a piece of their hash. */
const secret = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18)))).replaceAll('+', '-').replaceAll('/', '_');
export const isMe = (e, mine) => Number.isFinite(mine?.ts) && e.score === mine.score && e.ts === mine.ts;

export class Ranking {
  constructor(store) { this.store = store; }
  /** What is stored right now, so that several windows never argue: best by course, the secret, the row that is on its way
   *  (owed) and the one that stands on the board (mine). "Clear my records" takes away the bests, and nothing else: the row is still the player's. */
  read() {
    let r = this.memory; if (!r) try { r = JSON.parse(safe.get(PLACE)); } catch { /* broken: start again */ } r = obj(r); const old = whole(r.cleared, 0, Infinity) < this.store.data.cleared, best = {};
    if (!old) for (const id of ALL) { const s = whole(obj(r.best)[id], 0, MOST); if (s) best[id] = s; }
    return { v: 1, cleared: Math.max(this.store.data.cleared, whole(r.cleared, 0, Infinity)), best, player: /^[A-Za-z0-9_-]{22,64}$/.test(r.player) ? r.player : '', owed: old ? null : line(r.owed), mine: line(r.mine) };
  }
  /** Whether a signature can go out from here: without a memory every visit would be a new player on the board. A browser that is only full still knows who this is. */
  able() { if (!this.memory) return true; try { const { player } = JSON.parse(safe.get(PLACE)); return !!player && player === this.memory.player; } catch { return false; } }
  /** False when the browser keeps nothing: then it is remembered until the page is closed. */
  write(change) { const r = this.read(); change(r); const kept = safe.set(PLACE, JSON.stringify(r)); this.memory = kept ? null : r; return kept; }
  /** A finished run that may stand on the board of its course. */
  count(id, score) { score = whole(score, 0, MOST); if (ALL.includes(id) && score > this.of(id)) this.write((r) => { r.best[id] = score; }); }
  /** The best that counts on a course: noted here, or signed in this cabinet. */
  of(id, best = this.read().best) { return Math.max(best[id] || 0, ...this.store.board(gameFor(id)).map((e) => whole(e.score, 0, MOST))); }
  /** { score, level }: the sum, and how many of the thirteen are in it. */
  total() { const { best } = this.read(); let score = 0, level = 0; for (const id of ALL) { const s = this.of(id, best); if (s) { score += s; level++; } } return { score, level }; }
  /** Courses whose saved best is of a kind that does not count. */
  left() { const { best } = this.read(); return ALL.filter((id) => this.store.world(id).score > 0 && !this.of(id, best)); }

  /** The player has signed a course: the same letters go on the ranking, with send(). False when there is nothing to send. */
  owe(who) {
    const t = this.total(); who = initials(who); if (!enabled.post || !who || !t.score) return false;
    if (this.write((r) => { r.player ||= secret(); r.owed = { initials: who, ...t }; }) || this.able()) return true; Object.assign(this.memory, { player: '', owed: null }); return false;
  }
  /** Sends the row that is owed, once. { place, of, level } of the row as it stands (place 0: below the last one shown; mine then has no ts), or { later: true } when it
   *  did not get through: it stays owed, until the next signature or the next visit. */
  async send() {
    const { owed, player } = this.read(); if (!enabled.post || !owed || !player) return null; const { status, data } = await submitOwn(WORLD, { ...owed, player });
    if (status !== 200) { if (status === 400) this.write((r) => { if (same(r.owed, owed)) r.owed = null; }); /* it will never be taken */ return { later: status !== 400, level: owed.level }; }
    const mine = line({ ...owed, ...data, initials: owed.initials }), place = data?.rank > 0 ? data.rank : 0; this.write((r) => { if (same(r.owed, owed)) r.owed = null; r.mine = mine; }); return { place, of: data?.total, level: mine.level };
  }
}
