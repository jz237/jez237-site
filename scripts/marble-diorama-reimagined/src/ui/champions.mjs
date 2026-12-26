// Racing the names on the boards: the mark beside a name, the offer on a world's card and the one on the result. The race
// itself is the one against a run somebody sent (ui/sent.mjs). Everything here arrives by itself or not at all: nobody waits
// for the service, and names are three letters at most, set as text.
import { h, svg, thousands } from './dom.mjs'; import { clock } from '../meta/store.mjs'; import { gameFor, load, savedInitials } from '../meta/scores.mjs'; import { above, called, champion, placeOf } from '../meta/champions.mjs';
/** A marble that is hardly there, and where it was a moment ago. */
export const mark = () => svg('<circle cx="15.500" cy="12" r="6.500"/><path d="M8.200 5.800a9.500 9.500 0 0 0 0 12.400" opacity=".7"/><path d="M4.300 7.600a9.500 9.500 0 0 0 0 8.800" opacity=".42"/><path d="M13 9.400a3.600 3.600 0 0 1 2.600-1.300"/>', '0 0 24 24', 'ico ghostly');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), SORRY = { away: 'That ghost cannot be reached just now. Try again in a moment.', gone: 'That ghost has moved on. Its run is no longer kept.', broken: 'That ghost did not arrive in one piece.' };

export class Champions {
  constructor(game) {
    this.g = game; this.turn = this.wish = 0; const ui = game.ui, was = ui.tagged; ui.tagged = (it, tag) => { was?.(it, tag); this.tempt(it, tag); }; ui.haunted = (board) => !!placeOf(board); ui.chase = (board, row, first, b) => this.pick(board, row, first, b); ui.ghostMark = mark;
  }
  read(board, row, first) { return champion(board, row, (id) => this.g.find(id)?.course, first); }
  /** Whether this is the visitor's own best run. */
  own(r) { const best = this.g.store.world(this.g.glass.record({ course: { id: r.world }, mirror: r.mirror })).best; return r.who === savedInitials() && best !== null && Math.abs(best - r.time) < 0.011; }
  /** Off against that ghost, from the title or from a result. */
  race(r) { return this.g.sent.race(r); }
  offer(cls, text, r) { return h('button' + cls, { type: 'button', onclick: () => this.race(r) }, mark(), h('span', {}, text)); }

  /** On a world's card, once it has lain there for a moment: the best run of all, if it can be raced. */
  async tempt(it, tag) {
    const g = this.g, turn = ++this.turn, here = () => turn === this.turn && g.state === 'title'; if (it.dream) return; const board = gameFor(g.ui.recordId?.(it) ?? it.id); if (!placeOf(board)) return;
    await sleep(600); if (!here()) return; const top = (await load(board, false, 300 /* a look at a card need not be fresher */))?.[0]; if (!top?.run || !here()) return; const r = await this.read(board, top, true); if (r.error || !here() || g.sent.run?.world === it.id /* a friend goes first */) return;
    tag.insertBefore(this.offer('.link.sentlink.champlink', this.own(r) ? `You are the champion: ${clock(r.time)}` : [h('i', {}, `Race the champion: ${called(r.who)} ${thousands(r.score)} in `), h('i.brief', {}, `Champion: ${called(r.who)} `), /* where there is less room */ clock(r.time)], r), tag.querySelector('.stub'));
  }
  /** On the result: whoever stands just above. Too late is not at all, or the buttons would move under a finger. */
  async next(board, score, rival) {
    const g = this.g, ep = g.epoch, rank = g.ui.rank, till = performance.now() + 5000, here = () => ep === g.epoch && rank.isConnected && performance.now() < till; if (!placeOf(board)) return;
    for (const row of above(await load(board), score, rival?.id)) { if (!here()) return; const r = await this.read(board, row); if (r.error === 'away') return; if (r.error || this.own(r)) continue; if (here()) { rank.after(h('p.chase', {}, this.offer('', [h('i', {}, 'Next above you: '), h('i.brief', {}, 'Next: '), `${called(r.who)} ${clock(r.time)}`], r))); g.ui.brim(); } return; }
  }
  /** A name on the board was pressed. */
  async pick(board, row, first, b) {
    const g = this.g, ui = g.ui, wish = ++this.wish, here = () => wish === this.wish && ui.sheet === 'scores' && g.state === 'title' && g.games(g.boardShelf)[g.boardAt]?.game === board; g.audio.ui('ui_ok'); b?.setAttribute('aria-busy', 'true');
    const r = await this.read(board, row, first); b?.removeAttribute('aria-busy'); if (!here()) return; if (!r.error) return this.race(r); g.audio.ui('ui_back'); ui.toast(r.error === 'changed' ? `${g.find(placeOf(board).id).name} has changed since that run, so its ghost no longer fits.` : SORRY[r.error], 5000);
    if (r.error !== 'away') { await g.openSheet('scores', true); if (here()) ui.focus(ui.sheetBox.querySelector('.haunted') ? '.haunted button' : '[data-k="nx"]'); } // the row is an ordinary one now
  }
}
