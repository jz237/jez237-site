// The toymaker helps. Whoever falls twice at one place gets a word of advice instead of a joke; after the third fall he offers to show how it is done:
// he rolls the marble over the hard spot himself, puts it back where it was, and the clock waits. Whoever has had help still gets home, but that run
// goes on no board and in no record.
import { h } from './dom.mjs'; import { STEP } from '../sim/sim.mjs'; import { Guide } from '../sim/pilot.mjs'; import { tipFor } from '../courses/tips.mjs';
const OFFER = 6, TIP = 3000, GRAB = 0.4; // seconds the strip stays, milliseconds a tip stays, seconds of steering that take the marble back

export class Showing {
  constructor(game) {
    this.g = game; this.label = h('span'); this.key = h('kbd', { 'aria-hidden': 'true' });
    this.strip = h('button.showing.paper', { type: 'button', tabindex: -1 /* Space and Enter belong to the marble */, 'aria-keyshortcuts': 'H', onpointerdown: (e) => { e.preventDefault(); e.stopPropagation(); }, onclick: (e) => { if (!(e.timeStamp - this.tapped < 500)) this.press(); }, onpointerup: (e) => { if (!e.isPrimary) { this.tapped = e.timeStamp; this.press(); } } /* a second finger, while the first still rests on the glass, never makes a click */ }, this.label, this.key); game.ui.hud.root.append(this.strip); this.clear();
  }
  /** A new race, or the end of one: nothing on offer, nobody at the marble. */
  clear() { this.guide = null; this.offer = null; this.left = 0; this.asked = 0; this.land = null; this.hide(); this.g.ui.hud.top.classList.remove('held'); }
  hide() { this.left = 0; this.strip.classList.remove('on'); }
  /** Alone on a course, against nobody but one's own ghost or a toy: only there may a lost run be bent like this. */
  get allowed() { const g = this.g, s = g.session; return !!s && (s.kind === 'solo' || s.kind === 'dream') && !(s.rival && !s.rival.toy) && !g.auto && !g.pilots; }
  words() { return { touch: 'Pull back to brake', pad: 'B brakes' }[this.g.input.lastKind] || 'Space brakes'; }

  /** What to say instead of the joke, at the second fall in a row at one place; '' for a plain word from then on. */
  advice(e, m) { if (this.g.session.kind === 'duel' || !e.again) return null; return e.again > 1 ? '' : tipFor(this.g.session.course.id, m.safe.p) || this.words(); }
  /** The marble is back at its safe place. */
  back(e) {
    if (e.shown || this.guide || !this.allowed) return; if (!e.again) { this.asked = 0; this.land = null; this.offer = null; return this.hide(); }
    if (this.land ? e.again >= this.next : e.again === 2 || (this.asked && e.again >= this.next)) this.ask(this.land ? 'land' : 'show');
  }
  ask(what) { this.offer = what; this.asked++; this.next = Infinity; this.left = OFFER; this.say(what === 'land' ? 'Set me down on the other side?' : 'Shall I show you?'); }
  say(text) { const k = { touch: '', pad: 'X' }[this.g.input.lastKind] ?? 'H'; this.label.textContent = text; this.key.textContent = k; this.key.hidden = !k; this.strip.classList.add('on'); }

  /** H, the button X, or a touch of the strip. The offer stands as long as the marble would come back to this place, also when the strip has gone. */
  press() {
    const g = this.g; if (g.state !== 'race') return; if (this.guide) return this.stop(); if (!this.offer || !this.allowed) return; const what = this.offer, m = g.sim.marbles[0];
    if (what === 'show') { const G = new Guide(g.sim); if (!G.ok) return; this.guide = G; this.held = this.free = 0; this.easy = false; this.steps = 0; g.ui.hud.top.classList.add('held'); g.ui.hud.caption('Watch', 0); this.say('Let me try'); } else { g.sim.setDown(m, this.land.p, this.land.progress); this.land = null; g.ui.hud.caption('There you are', 1500); this.hide(); }
    this.offer = null; this.helped(); g.audio.ui('ui_ok'); this.snap();
  }
  /** From here on the run is one that had help: it is off every board, and there is nothing left to race against. */
  helped() { const g = this.g, s = g.session; s.shown = true; s.board = false; delete s.rival; g.ghost = null; if (g.wraith) g.wraith.visible = false; g.tasks.watch = null; g.lesson = null; }
  /** The marble is somewhere else all at once: no frame in between. */
  snap() { const g = this.g; g.sim.writeFrame(g.b); g.a.set(g.b); }

  /** Once for every step of the race: whose hands are on the marble? */
  drive(inp) {
    if (this.left > 0 && !this.guide && (this.left -= STEP) <= 0) this.hide(); const G = this.guide; if (!G) { if (this.offer && !this.g.sim.sameAgain(this.g.sim.marbles[0])) { this.offer = null; this.next = 0; this.hide(); } /* past it alone: nobody is fetched back by a stray H */ return inp; }
    // whoever still holds the stick from before the fall is not taken at their word until they have let go once; a phone that is held at a slant never lets go
    const o = inp[0] || { x: 0, z: 0 }, firm = Math.hypot(o.x, o.z); if (firm < 0.15) this.easy = true; this.held = this.easy && firm > 0.3 && !this.g.input.tiltOn ? this.held + STEP : 0;
    const roll = this.held >= GRAB ? null : G.step(); if (!roll) { this.stop(); return inp; } return [roll];
  }
  stop() {
    const G = this.guide, g = this.g; this.guide = null; G.end(); this.land = G.land; this.next = g.sim.marbles[0].again + 2; this.hide(); g.ui.hud.top.classList.remove('held'); g.ui.hud.caption('Now you', 1600); this.snap();
  }
}
