// The toymaker's rivals: a bronze, a silver and a gold marble to chase on every course, and the toymaker's own. They are recorded runs
// (tools/rivals.mjs) that arrive as one small file once the lid is open, or not at all: then the race is held without them and nobody is
// told. By default the next medal the player lacks runs ahead; with the gold in hand it is the player's own best run, as it always was.
import { h } from './dom.mjs'; import { ALL, clock } from '../meta/store.mjs'; import { able, decodeRun } from '../meta/challenge.mjs'; import { Ghost } from '../meta/replay.mjs'; import { mark } from './champions.mjs';
export const TOYS = ['bronze', 'silver', 'gold', 'master'], nameOf = (toy) => (toy === 'master' ? 'the toymaker himself' : `the toymaker's ${toy}`);
const FILE = 'assets/rivals.json', PATIENCE = 300, TURN = [...TOYS, 'best', 'none'] /* what a press on the card's line leads through */, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/** Who runs ahead when nobody was picked: way as in the settings, medal in hand 0 to 3, mine() whether there is a run of one's own to race. */
export const nextRival = (way, medal, mine) => (way === 'none' ? 'none' : way === 'best' ? 'best' : medal < 3 ? TOYS[medal] : mine() ? 'best' : 'master');

export class Rivals {
  constructor(game) {
    this.g = game; this.runs = new Map(); this.picks = new Map(); this.turn = 0; const ui = game.ui, was = ui.tagged; ui.tagged = (it, tag) => { was?.(it, tag); this.dress(it, tag); };
    const S = game.store.settings; if (!S.ghost) { S.race = 'none'; S.ghost = true; game.store.save(); } // the tick of earlier releases, "Ghost of your best run", taken away: nobody
  }
  /** The file, asked for once; an answer that did not come is asked for again with the next course, but not for ever. */
  file() { return (this.asked ||= able() && !(this.away > 2) ? fetch(FILE, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null).then((f) => { if (!f || typeof f !== 'object') { this.asked = null; this.away = (this.away || 0) + 1; } return f; }) : Promise.resolve(null)); }
  /** One rival, unpacked and checked, or null. */
  read(id, toy) {
    const key = id + ' ' + toy, k = this.runs.get(key); if (k) return k; const p = (async () => { const code = (await this.file())?.[id]?.[toy]; if (!code) return null; const r = await decodeRun(code, (w) => (w === id ? this.g.find(id)?.course : null)); return r.error ? null : { ...r, toy, name: nameOf(toy) }; })().catch(() => null);
    this.runs.set(key, p); p.then((r) => { if (!r) this.runs.delete(key); }); return p;
  }
  /** The marble that rolls the run of a rival. */
  open(r, course) { return Ghost.open(r.raw, course); }
  /** Is there a run of the player's own to race on this record? */
  mine(rec, course) { return Ghost.open(this.g.store.ghost(rec), course); }
  /** Whom to race on a record: what was picked on its card, a medal only until it has been won; otherwise as the settings say. */
  choice(rec, course) { const S = this.g.store, m = S.world(rec).medal, p = this.picks.get(rec); if (p && p.medal !== m && TOYS.slice(0, m).includes(p.who)) this.picks.delete(rec); return this.picks.get(rec)?.who || nextRival(S.settings.race, m, () => !!this.mine(rec, course)); }
  /** The rival for a race about to begin, or null: then the player's own ghost runs, if it may (see ghostly). Never keeps the race waiting long. */
  async offer(s) {
    if (s.kind !== 'solo' || !ALL.includes(s.course.id)) return null; const rec = this.g.glass.record(s), who = this.choice(rec, s.course); if (!TOYS.includes(who)) return null;
    const r = await Promise.race([this.read(s.course.id, who), sleep(PATIENCE)]); return r ? { ...r, mirror: !!s.mirror } : null; // the same track either way: a race itself is never mirrored
  }
  /** May the player's own best run be the ghost of this race? */
  ghostly(s) { return s.kind === 'journey' ? this.g.store.settings.race !== 'none' : s.kind === 'solo' && this.choice(this.g.glass.record(s), s.course) !== 'none'; }

  // ---------- the line on a course's card ----------
  async dress(it, tag) {
    const g = this.g, turn = ++this.turn; if (it.dream || !ALL.includes(it.id) || g.state === 'boot' /* nothing is fetched under the lid */) return; if (!this.asked) { await sleep(900); /* let the lid swing open first */ if (turn !== this.turn) return; } const rec = g.ui.recordId?.(it) ?? it.id, runs = await Promise.all(TOYS.map((t) => this.read(it.id, t))); if (turn !== this.turn || g.item !== it || !runs.some(Boolean)) return;
    const time = (who) => (who === 'best' ? this.mine(rec, it.course)?.time : runs[TOYS.indexOf(who)]?.time), words = (who) => (who === 'none' ? 'nobody' : [who === 'master' ? 'the toymaker ' : who === 'best' ? 'my best ' : who + ' ', time(who) === undefined ? '' : h('span.nb', {}, clock(time(who)))]), text = h('span'), b = h('button.link.racelink', { type: 'button', title: 'Choose whom to race', onclick: () => { this.step(rec, it.course, time); g.audio.ui('ui_move'); show(); } }, mark(), text);
    const show = () => { let who = this.choice(rec, it.course); if (who !== 'none' && time(who) === undefined) who = 'none'; text.replaceChildren('Race: ', ...[words(who)].flat().filter(Boolean)); this.show = show; b.setAttribute('aria-label', `Race against ${who === 'none' ? 'nobody' : who === 'best' ? 'my best run' : nameOf(who)}${time(who) === undefined ? '' : ', ' + clock(time(who))}. Press for another`); }; show(); tag.querySelector('.racelink')?.remove(); tag.insertBefore(b, tag.querySelector('.stub'));
  }
  /** The settings say otherwise now: that goes for every course, and "nobody" at once. */
  changed(way) { this.picks.clear(); this.show?.(); if (way === 'none') { this.g.ghost = null; this.g.wraith.visible = false; } }
  /** On to the next one there is; the one that would run anyway is no pick, so that the medals go on from there. */
  step(rec, course, time) {
    const S = this.g.store, medal = S.world(rec).medal, at = this.choice(rec, course), now = time(at) === undefined ? 'none' /* as the card says */ : at; let k = TURN.indexOf(now); do k = (k + 1) % TURN.length; while (TURN[k] !== 'none' && time(TURN[k]) === undefined); this.picks.delete(rec); if (this.choice(rec, course) !== TURN[k]) this.picks.set(rec, { who: TURN[k], medal });
  }
}
