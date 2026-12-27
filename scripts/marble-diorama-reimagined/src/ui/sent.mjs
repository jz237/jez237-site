// A run sent by a friend: reading it from the address, offering it on the title, racing it, and sending one's own.
import { h } from './dom.mjs'; import { marbleName } from '../meta/tasks.mjs'; import { ALL, clock, safe } from '../meta/store.mjs'; import { makeGhost } from '../meta/replay.mjs'; import { able, codeIn, decodeRun, encodeRun, linkFor, verdict } from '../meta/challenge.mjs'; import { called } from '../meta/champions.mjs';
const button = (cls, t, on) => h('button.' + cls, { type: 'button', onclick: on }, h('span', {}, t)), KEEP = 'mm-diorama-sent', theMarble = (id) => 'the ' + marbleName(id).replace(/^The /, '');
const visit = { get() { try { return sessionStorage.getItem(KEEP); } catch { return null; } }, set(v) { try { if (v) sessionStorage.setItem(KEEP, v); else sessionStorage.removeItem(KEEP); } catch { /* private mode */ } } };

export class Sent {
  constructor(game) {
    this.g = game; this.run = null; this.code = this.take(); const ui = game.ui, was = ui.tagged; ui.tagged = (it, tag) => { was?.(it, tag); this.dress(it, tag); }; ui.sentSheet = (d) => this.sheet(d);
    addEventListener('hashchange', () => { const c = this.take(); if (c !== null) { if (game.state === 'boot') this.late = c; else this.arrive(c); } });
  }
  /** Takes the run out of the address at once, so that it is not passed on or counted with it. A reload in the same tab still knows it. */
  take() { const c = codeIn(location.hash); if (c === null) return null; try { history.replaceState(history.state, '', location.pathname + location.search); } catch { /* framed */ } visit.set(c); return c; }
  read(code) { return decodeRun(code, (id) => this.g.find(id)?.course); }
  /** While the box is still closed: put the sent world on the table. */
  async unpack() { const fresh = this.code !== null, code = fresh ? this.code : visit.get(); if (!code && !fresh) return; const r = await this.read(code); if (r.error) { visit.set(null); this.trouble = fresh ? r : null; return; } this.run = r; if (fresh) { this.g.reach(r.world); this.fresh = true; } }
  /** The lid is off: say what has come. */
  greet() { if (this.trouble) this.sorry(this.trouble); else if (this.fresh && this.run && this.g.state === 'title') this.g.ui.open('sent', this.run); this.trouble = null; this.fresh = false; if (this.late !== undefined) { const c = this.late; this.late = undefined; this.arrive(c); } }
  /** A link opened while the game is already running. */
  async arrive(code) { const g = this.g, turn = (this.turn = (this.turn || 0) + 1), r = await this.read(code); if (turn !== this.turn) return; if (r.error) { visit.set(null); return this.sorry(r); } this.run = r; g.home = undefined; if (g.state !== 'title') g.toTitle(); g.ui.close(); if (g.item.id !== r.world) { const k = g.reach(r.world); g.index = -1; g.pick(k); } else g.ui.world(g.item, g.item.course); g.ui.open('sent', r); }
  sorry(r) { this.g.ui.toast(r.error === 'changed' ? `Somebody sent you a run through ${this.g.find(r.world).name}, but the course has changed since. Ask them for a new one.` : able() ? 'Somebody sent you a run, but the link did not arrive in one piece. Ask them to copy it again.' : 'Somebody sent you a run, but this browser is too old to unpack it.', 8000); }
  sheet(r) {
    const g = this.g, it = g.find(r.world), w = g.store.world(g.glass.record({ course: it.course, mirror: r.mirror }));
    return ['A run for you', h('p.lead', {}, 'Somebody sent you a run:'), h('p.sentline', {}, h('b', {}, clock(r.time)), ` with ${theMarble(r.marble)}`), h('h3', {}, it.name), h('p', {}, [r.mirror && 'Rolled through the looking glass, so left is right.', r.soft && 'Soft landings were on.', w.best !== null ? `Your best ${r.mirror ? 'there' : 'here'} is ${clock(w.best)}.` : `You have not finished it${r.mirror ? ' that way round' : ''} yet.`].filter(Boolean).join(' ')), h('p.note', {}, `Their marble runs beside yours as a ghost. You roll with your own, ${theMarble(g.store.data.marble)}.`), h('div.row', {}, button('plate.primary.small', 'Race it', () => this.race()), button('card', 'Not now', () => g.acts.closeSheet()))];
  }
  /** While a sent run is about, the card of its world says so. */
  dress(it, tag) { const r = this.run; if (!r || it.dream || it.id !== r.world) return; tag.append(h('button.link.sentlink', { type: 'button', onclick: () => { this.g.audio.ui('ui_ok'); this.g.ui.open('sent', r); } }, `A run you were sent: ${clock(r.time)}`)); }
  /** Off against a run: the one that was sent, or one from the boards (ui/champions.mjs). */
  race(r = this.run) { const g = this.g; if (!r || !['title', 'results'].includes(g.state)) return; g.audio.ui('ui_ok'); g.reach(r.world); g.ui.close(); return g.race({ kind: 'solo', item: g.item, course: g.item.course, marbles: [g.store.data.marble], mirror: r.mirror, rival: r }); }
  /** Two lines for the result: how it compares, and what would otherwise have stood there. */
  lines(s, time, line, note, score) {
    const r = s.rival; if (!r) return { line, note }; const quick = time < r.time, more = score > r.score; /* the boards count points: say so when the watch tells only half of it */
    return { line: verdict(time, r.time, r.name || (r.who && called(r.who))) + (r.score > 0 && quick !== more ? (quick ? ', but not on points' : ', but you have more points') : ''), note: note || line };
  }

  // ---------- sending ----------
  /** Packs the run just finished, so that the link is ready the moment it is asked for. Returns the button for the result. */
  offer(s, time) {
    this.packed = null; if (s.kind !== 'solo' || !ALL.includes(s.course.id) || !able()) return []; const g = this.g, m = s.marbles[0], code = (this.packed = encodeRun(makeGhost(g.tape, s.course, time, m, g.splits), s.course, { mirror: !!s.mirror, soft: !!g.sim.opt.assist }).catch(() => null)) /* goes with a signature too */, packed = code.then((c) => c && linkFor(c, location.href)); return [[s.rival && !s.rival.who && !s.rival.toy ? 'Send yours back' : 'Send this run', (e) => this.send(packed, e?.currentTarget)]];
  }
  async send(packed, b) {
    const g = this.g, link = await packed; if (!link) return g.ui.toast('This run is too long to fit in a link.'); this.link = link; let ok = false; try { await navigator.clipboard.writeText(link); ok = true; } catch { ok = this.byHand(link); }
    if (!ok) { try { prompt('Copy this link and send it', link); } catch { /* framed */ } return; } g.audio.ui('ui_ok'); const t = b?.querySelector('span'); if (t) t.textContent = 'Link copied'; g.ui.toast('The link holds your run. Whoever opens it races your ghost.', 4200);
  }
  /** For browsers that keep the clipboard shut. */
  byHand(text) { const a = document.activeElement, t = h('textarea', { 'aria-hidden': 'true', style: 'position:fixed;left:0;top:0;opacity:0' }); t.value = text; document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { /* refused */ } t.remove(); a?.focus?.({ preventScroll: true }); return ok; }
}
