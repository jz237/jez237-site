// The looking glass. The finished picture is turned left to right by the browser (the canvas itself knows nothing of it),
// and every hand, ear and label that thinks in screen space asks side.x which way right is. The race underneath, its
// ghosts, replays and autopilot are exactly those of the ordinary world.
import { h, svg } from '../ui/dom.mjs'; import { behind, shelfOf } from '../meta/store.mjs'; import { gameFor } from '../meta/scores.mjs';
/** 1 in the ordinary world, -1 through the glass. Multiply anything that points right on the screen by it. */
export const side = { x: 1 };
const kind = (id) => (shelfOf(id) === 'classics' ? 'course' : 'world');
const FACE = '<ellipse cx="12" cy="8.600" rx="5.600" ry="6.600"/><path d="M12 15.200v6.300M10.300 21.500h3.400M9.300 8.200c.3-1.700 1.200-2.800 2.500-3.200"/>';

export class LookingGlass {
  constructor(game, view) {
    this.g = game; this.view = view; this.on = false; const ui = game.ui; this.button = h('button.knob.lookglass', { type: 'button', onclick: () => this.toggle() }, svg(FACE)); ui.tag.after(this.button);
    ui.recordId = (it) => (this.shows(it) ? behind(it.id) : it.id); const was = ui.tagged; ui.tagged = (it, tag) => { was?.(it, tag); this.dress(it, tag); };
  }
  /** A world opens in the glass once it has been finished, on either side of it. */
  opened(it) { const S = this.g.store; return !!it && !it.dream && (S.world(it.id).wins > 0 || S.world(behind(it.id)).wins > 0); }
  shows(it) { return this.g.store.settings.glass && this.opened(it); }
  /** Whose records a race belongs to. */
  record(s) { return s.mirror ? behind(s.course.id) : s.course.id; }
  /** The Journey and the dreams stay on this side; a run somebody sent decides for itself. */
  forRace(s) { return s.mirror ?? (['solo', 'duel', 'watch'].includes(s.kind) && this.shows(s.item)); }
  dress(it, tag) {
    const on = this.shows(it), open = this.opened(it), b = this.button; tag.classList.toggle('silvered', on); b.hidden = !open; /* a closed one would only be a riddle: the first finish of a world tells of it */ b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', `Looking glass: play this ${kind(it.id)} mirrored`); b.title = on ? 'Back through the looking glass (G)' : 'Play it mirrored, in the looking glass (G)';
    if (on) { const c = tag.querySelector('.classic'); if (c) c.textContent = c.textContent.split(' · ')[0] + ' · in the looking glass'; }
  }
  toggle() {
    const g = this.g, it = g.item; if (g.state !== 'title' || g.ui.sheet || it.dream) return; g.idle = 0; if (!this.opened(it)) { g.audio.ui('ui_back'); g.ui.toast(`Finish ${it.name} once and this looking glass opens.`, 3600); return; }
    g.store.set('glass', !g.store.settings.glass); g.audio.ui('page'); g.ui.world(it, it.course); this.follow();
  }
  /** Which way round the picture ought to be for what is going on now. */
  wanted() { const s = this.g.session; return s ? !!s.mirror : this.shows(this.g.item); }
  /** Turn the picture if the right model already stands there; otherwise it changes in the dark, when the next one is set up. */
  follow() { const g = this.g, s = g.session || { course: g.item.course, marbles: [g.store.data.marble] }; if (s.course && g.have === g.key(s)) this.set(this.wanted(), !g.calm); }
  land() { this.set(this.wanted(), false); }
  set(on, turn) {
    if (on === this.on) return; this.on = on; side.x = on ? -1 : 1; this.view.classList.toggle('mirrored', on); this.g.offset[0] *= -1; this.moving?.cancel(); this.moving = null; if (!turn) return;
    const a = on ? 0 : 180, at = (d, z) => `perspective(1800px) translateZ(${z}px) rotateY(${a + d}deg)`; this.moving = this.view.animate([{ transform: at(0, 0), easing: 'cubic-bezier(.5,0,.8,.6)' }, { transform: at(90, -260), easing: 'cubic-bezier(.2,.4,.4,1)' }, { transform: at(180, 0) }], { duration: 760 });
  }
  /** Said once, on the first finish of a world: what else that opened. */
  news(s, rec) { return s.kind === 'solo' && !s.mirror && rec.best && rec.previous === null && this.opened(s.item) ? `New on this ${kind(s.course.id)}’s card: a looking glass, to play it mirrored` : null; }
  /** The boards behind the glass, for the worlds that are open there. */
  boards(items) { const S = this.g.store; return items.filter((i) => this.opened(i) && (S.settings.glass || S.world(behind(i.id)).wins > 0)).map((i) => ({ name: `${i.name}, mirrored`, game: gameFor(behind(i.id)) })); }
  /** Which board belongs to what is on the table. */
  boardAt(it) { const list = this.g.games(); return Math.max(0, it.dream ? (it.today ? list.length - 1 : 0) : list.findIndex((x) => x.game === gameFor(this.shows(it) ? behind(it.id) : it.id))); }
  /** A saved picture is taken from the canvas, so it has to be turned as well. */
  async picture(blob) { if (!blob || !this.on) return blob; try { const im = await createImageBitmap(blob), c = document.createElement('canvas'), k = c.getContext('2d'); c.width = im.width; c.height = im.height; k.translate(c.width, 0); k.scale(-1, 1); k.drawImage(im, 0, 0); im.close(); return (await new Promise((r) => c.toBlob(r, 'image/png'))) || blob; } catch { return blob; } }
}
