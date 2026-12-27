// Where the World ranking is seen (its rules are in meta/ranking.mjs): the first page of the Scores sheet, a quiet line on a
// course's card, and two on the certificate. Nothing here keeps anybody waiting: what the service does not say is left out.
import { h, thousands } from './dom.mjs'; import { ALL, CLASSICS, RECORDS } from '../meta/store.mjs'; import { WORLD, enabled, gameFor, load, rankIn } from '../meta/scores.mjs'; import { COURSES, Ranking, isMe } from '../meta/ranking.mjs'; import { placeOf } from '../meta/champions.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), of = (n) => `${n} of ${COURSES}`, SHOWN = 10, ROWS = 50; // what the service keeps
const TABS = [['ranking', 'World ranking', 'All thirteen courses added up'], ['worlds', 'Worlds', 'Boards of the seven worlds'], ['classics', 'Classics', 'Boards of the six classics']];
/** The boards a signature on which also moves the ranking: those of the courses, on either side of the glass. */
const COUNTED = new Set(RECORDS.map(gameFor));

export class Ranks {
  constructor(game) {
    this.g = game; this.r = new Ranking(game.store); this.turn = 0; const ui = game.ui, was = ui.tagged; ui.tagged = (it, tag) => { was?.(it, tag); this.best(it, tag); this.wake(); }; ui.boardTabs = (shelf) => this.tabs(shelf); ui.rankingSheet = (d) => this.sheet(d);
  }
  /** A run came home. It counts under the same rule that lets it on the board of its course. */
  count(s, score) { if (s.board && s.kind === 'solo' && !s.mirror) this.r.count(s.course.id, score); }
  /** A row that did not get through last time is sent again, once a visit, when the title has settled. */
  async wake() { if (this.woken || this.g.state !== 'title') return; this.woken = true; await sleep(4000); this.r.send(); }

  // ---------- on the certificate ----------
  /** Under the line to sign: what else the signature does. */
  note(game) { const t = this.r.total(), rank = this.g.ui.rank; if (!enabled.post || !COUNTED.has(game) || !t.score || !this.r.able() || !rank.querySelector('.signline')) return; rank.append(h('p.worldly', {}, 'Also signs the World ranking', h('i', {}, `: ${of(t.level)} courses`))); this.g.ui.brim(); }
  /** The signature itself: noted at once, so that it is not lost with the page. */
  sign(game, who) { return COUNTED.has(game) && this.r.owe(who); }
  /** Sends it once the score of the course has gone out, and says what came of it. */
  async tell(owed, gone) {
    const r = owed && (await this.r.send()); if (!r || gone() || (!r.later && r.of === undefined) /* refused for good: nothing to tell */) return; const ui = this.g.ui, n = [of(r.level), h('i', {}, ' courses')]; ui.rank.querySelector('.worldly')?.remove();
    ui.rank.append(h('p.worldly', {}, 'World ranking: ', r.place ? `place ${r.place}, ` : '', n, r.place ? '' : r.later ? ', sent a little later' : `, not yet among the first ${ROWS}`)); ui.brim();
  }

  // ---------- on a course's card ----------
  /** Who leads the world here, unless the champion can be raced or a friend's run is about: those lines say more. */
  async best(it, tag) {
    const g = this.g, turn = ++this.turn, here = () => turn === this.turn && g.state === 'title' && !tag.querySelector('.sentlink'); if (it.dream || !ALL.includes(it.id)) return; await sleep(600); if (!here()) return;
    const board = gameFor(g.ui.recordId?.(it) ?? it.id), list = await load(board, false, 300), top = list?.[0]; if (!list || !here()) return; if (top?.run && placeOf(board) && !(await g.champions.read(board, top, true)).error) return; if (!here()) return;
    tag.querySelector('.worldline')?.remove(); tag.insertBefore(h('p.worldline', {}, top ? ['World best: ', h('span.nb', {}, h('b', {}, top.initials), ' ' + thousands(top.score))] : 'No world score yet. Be the first.'), tag.querySelector('.racelink,.stub'));
  }

  // ---------- in the Scores sheet ----------
  tabs(shelf) { return h('div.who2.tabs3', { role: 'group', 'aria-label': 'Which boards' }, TABS.map(([k, name, title]) => h('button.card', { type: 'button', title, 'data-k': 'sh' + k, 'aria-pressed': String(k === shelf), onclick: () => k !== shelf && this.g.acts.boardsOf(k) }, h('span', {}, name)))); }
  /** How the player stands, in one sentence. list as in the sheet: undefined while it is asked for, null when nobody answers. */
  standing(list, t = this.r.total()) {
    const { owed, mine } = this.r.read(), full = !!list && list.length >= ROWS && mine?.score <= list.at(-1).score, at = mine && list ? list.findIndex((e) => isMe(e, mine)) + 1 || (!full && Math.abs(Date.now() - mine.ts) < 3e5 ? rankIn(list, mine.score) /* so new that the list does not have it yet */ : 0) : 0;
    if (!this.r.able()) return 'This browser is not keeping records, so your total cannot go on the board.'; if (owed) return `Signed ${owed.initials}. It has not got through yet and is sent again with your next signature or visit.`; if (!mine) return t.score ? 'Not signed yet. Sign your next run on any course and you are on the board.' : 'Nothing of yours counts yet. Finish any course by the clock and sign it.';
    const now = list ? (at ? `Place ${at}, signed ${mine.initials}.` : full ? `Signed ${mine.initials}, but not among the first ${ROWS} just now.` : `Signed ${mine.initials}. The board does not show it just now.`) : `Signed ${mine.initials}.`; return list && !at ? (t.score > mine.score ? `${now} Your total has grown since: sign your next run.` : now) : t.score > mine.score ? `${now} The board has ${thousands(mine.score)}: your next signature raises it.` : t.score < mine.score ? `${now} The board keeps your ${thousands(mine.score)}.` : now;
  }
  sheet({ global }) {
    const t = this.r.total(), { mine, best } = this.r.read(), left = new Set(this.r.left()), row = (e, i) => { const me = isMe(e, mine); return h('li' + (me ? '.own' : ''), {}, h('span', {}, String(i + 1)), h('b', {}, e.initials, me && h('small', {}, 'you')), h('small', {}, e.level ? of(e.level) : ''), h('span', {}, thousands(e.score))); };
    const at = global ? global.findIndex((e) => isMe(e, mine)) : -1, everyone = global === undefined ? h('p.note', {}, 'Asking the post office…') : global === null ? h('p.note', {}, 'The World ranking cannot be reached just now. Your own total is safe in this cabinet.') : !global.length ? h('p.note', {}, 'Nobody has signed yet. The first place is free.') : h('ol.board.ranking', {}, global.slice(0, SHOWN).map(row), at >= SHOWN && [h('li.gap', { 'aria-hidden': 'true' }, '· · ·'), row(global[at], at)]);
    return ['Scores', this.tabs('ranking'), h('p.note', {}, 'Your best on each of the thirteen courses, added up. One place for every player.'),
      h('div.standing.brass', { role: 'group', 'aria-label': 'Your total' }, h('p', {}, h('small', {}, 'Your total'), h('b', {}, thousands(t.score))), h('p', {}, h('small', {}, 'Courses'), h('b', {}, of(t.level))), h('p', { 'aria-live': 'polite' }, this.standing(global, t))),
      h('h4', {}, 'Everyone'), everyone, h('h4', {}, 'What your total is made of'), h('ul.thirteen', {}, ALL.map((id) => { const s = this.r.of(id, best); return h('li', {}, h('span', {}, (CLASSICS.includes(id) ? 'Classic ' : '') + this.g.find(id).name), h('i', { 'aria-hidden': 'true' }), s ? h('b', {}, thousands(s)) : h('em', {}, left.has(id) ? 'does not count' : 'not yet')); })), left.size > 0 && h('p.note', {}, 'Only runs in Play count, by the clock and without soft landings. A best from before this ranking counts if you signed it; otherwise roll the course once more.')];
  }
}
