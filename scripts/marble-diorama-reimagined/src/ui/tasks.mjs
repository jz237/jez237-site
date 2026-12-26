// The toymaker's orders and the calendar of daily dreams, as the player sees them: the stub on a world's tag, the sheet
// of orders, the ticks on the result, the enamel worlds on the title, and the month in the Dream machine. What an order
// asks and what a streak is stand in meta/tasks.mjs.
import { h, svg, icon, ROMAN } from './dom.mjs';
import { MASTERWORK, WORLDS, clock } from '../meta/store.mjs';
import { KEEPSAKES, ORDERS, PER, TOTAL, Watcher, dayPlus, madeAll, madeIn, monthBy, monthDays, openDay, streak } from '../meta/tasks.mjs';

const pips = (mask, fresh = 0) => h('span.pips', { 'aria-hidden': 'true' }, [0, 1, 2].map((k) => h('i' + (mask & (1 << k) ? '.on' : '') + (fresh & (1 << k) ? '.new' : ''))));
const many = (n) => ['none', 'one', 'two', 'all three'][n], monthName = (d) => new Date(d).toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' }), days = (n) => `${n} ${n === 1 ? 'day' : 'days'}`;
/** A world's token: an empty brass setting, or, with all three orders made, enamel in the world's own color. */
const WITH = WORLDS.filter((id) => ORDERS[id]), token = (id, made) => h('span.token' + (made ? '.made' : ''), { 'data-w': id, 'aria-hidden': 'true' }, h('b', {}, ROMAN[WORLDS.indexOf(id)]));

export class Tasks {
  constructor(game) {
    this.g = game; this.watch = null; this.news = null; const ui = game.ui; this.at = WITH[0]; this.month = null;
    ui.ordersSheet = () => this.sheet(); ui.diary = () => this.diary(); game.acts.day = (d) => { if (game.growing || !openDay(d, game.today())) return; game.audio.ui('ui_ok'); this.seek = true; return game.grow('daily ' + d, 3); };
    const tagged = ui.tagged; ui.tagged = (it, tag) => { tagged?.(it, tag); this.stub(it, tag); const b = tag.querySelector('.stub'); if (b) queueMicrotask(() => b.parentNode === tag && tag.append(b)); /* others may still add a line of their own; the stub is always the foot */ };
    const show = ui.exhibits; ui.exhibits = (items, ...a) => { show.call(ui, items, ...a); items.forEach((it, i) => { const b = ui.strip.children[i], n = it.dream ? 0 : madeIn(game.store.data.orders, it.id); b.classList.toggle('made', n === PER); if (!it.dream) { b.dataset.w = it.id; b.setAttribute('aria-label', `${WORLDS.includes(it.id) ? 'World' : 'Classic'} ${i + 1}: ${it.name}${n ? `, ${many(n)} of its orders made`.replace('all three of its', 'all three') : ''}`); } }); };
    this.card = h('button.card.span.orderscard', { type: 'button', onclick: () => game.acts.open('orders') }, h('span', {}, 'Orders')); ui.pause.querySelector('.pair').append(this.card);
  }
  get made() { return this.g.store.data.orders; }

  // ---------- during a run ----------
  begin(ses, sim, fair) {
    this.news = null; const ours = ['solo', 'journey'].includes(ses.kind) && !ses.mirror /* the looking glass unlocks nothing */ && WITH.includes(ses.course.id); this.watch = ours ? new Watcher(ses.course.id, sim, { marble: ses.marbles[0], fair }) : null; this.card.hidden = !ours; if (ours) this.at = ses.course.id;
    this.onTime = ses.kind === 'dream' && !!ses.day && ses.day === this.g.today();
  }
  step() { this.watch?.step(); }
  note(e) { this.watch?.note(e); }
  /** The marble is home: keep what was made. Runs that play themselves keep nothing. */
  home(ses, time, score) {
    const S = this.g.store; if (this.g.auto) return; if (this.watch) this.news = { id: this.watch.id, ...S.make(this.watch.id, this.watch.mask) };
    else if (ses.kind === 'dream' && ses.day) { const kept = !!S.data.days[ses.day]?.same; S.dreamt(ses.day, { time, score, same: this.onTime }); this.news = { day: ses.day, same: this.onTime, kept, run: streak(S.data.days, this.g.today()) }; }
  }
  /** What the result says about it. */
  slip() {
    const n = this.news; if (!n) return null; if (n.day) return h('p.unlock.kept', {}, n.same ? (n.run.now > 1 ? `${days(n.run.now)} running` : 'Marked in your calendar') : n.kept ? 'Already in your calendar' : 'Marked in your calendar, a little late');
    const list = ORDERS[n.id].filter((_, k) => n.fresh & (1 << k)), left = PER - madeIn(this.made, n.id);
    return h('div.orderline', {}, h('button', { type: 'button', onclick: () => this.g.acts.open('orders'), 'aria-label': `Orders: ${many(PER - left)} of this world made. Show them` }, h('span', {}, 'Orders'), pips(n.now, n.fresh), h('small', {}, `${madeAll(this.made)} of ${TOTAL}`)), n.whole ? h('p.whole', {}, token(n.id, true), h('span', {}, 'All three are made.', h('br'), `World ${ROMAN[WORLDS.indexOf(n.id)]} is set in enamel.`)) : list.map((o) => h('p', {}, 'Made: ' + o.text)));
  }

  // ---------- the stub at the foot of a world's tag ----------
  stub(it, tag) {
    const g = this.g; if (it.dream) { if (!it.day || it.workshop) return; const s = streak(g.store.data.days, g.today()), t = s.now > 1 ? `${days(s.now)} running` : g.store.data.days[it.day] ? 'Finished' : 'Not finished yet'; tag.append(h('button.stub', { type: 'button', onclick: () => g.acts.open('dream') }, h('span', {}, 'Calendar'), h('small', {}, t))); return; }
    if (!WITH.includes(it.id)) return; /* the classics want nothing but to be rolled down */ const mask = this.made[it.id] || 0; if (!madeAll(this.made) && !WORLDS.some((id) => g.store.world(id).plays)) return; /* first things first: before the first race the card speaks of the world only */ tag.append(h('button.stub', { type: 'button', 'aria-label': `Orders: ${many(madeIn(this.made, it.id))} of this world made, ${madeAll(this.made)} of ${TOTAL} in all`, onclick: () => { this.at = it.id; g.acts.open('orders'); } }, h('span', {}, 'Orders'), pips(mask), h('small', {}, `${madeAll(this.made)} of ${TOTAL}`)));
  }

  // ---------- the sheet ----------
  turn(by) { this.at = WITH[(WITH.indexOf(this.at) + by + WITH.length) % WITH.length]; this.g.audio.ui('page'); this.g.ui.refresh({}); }
  sheet() {
    const g = this.g, id = this.at, mask = this.made[id] || 0, all = madeAll(this.made), run = g.state === 'pause' && this.watch?.id === id ? this.watch : null, S = g.store, knob = (by, t, i) => h('button.knob', { type: 'button', 'data-k': 'ow' + by, 'aria-label': t, onclick: () => this.turn(by) }, icon(i));
    const row = (o, k) => { const on = !!(mask & (1 << k)), now = run && !on ? run.status(k) : ''; return h('li' + (on ? '.on' : '') + (now === 'Not in this run' ? '.gone' : ''), {}, h('b', { 'aria-hidden': 'true' }, String(k + 1)), h('div', {}, h('p', {}, o.text), now && h('small', {}, now)), on && h('span.madeit', {}, 'Made')); };
    const prize = (k, done, how) => h('li' + (done ? '.on' : ''), {}, h('i', { 'aria-hidden': 'true' }, svg(done ? '<path d="m5 12.500 4.500 4.500L19 7" stroke-width="2.400"/>' : '<circle cx="12" cy="12" r="7" stroke-dasharray="2 3"/>')), h('p', {}, h('b', {}, k.name), h('small', {}, done ? 'In your tray' : how)));
    return ['Orders', h('p.lead', {}, 'Small things the toymaker would like to see done. They count when your marble gets home, in Play or in a Journey.'), h('div.picker.worlds', {}, knob(-1, 'Previous world', 'left'), h('div', { 'aria-live': 'polite' }, token(id, mask === 7), h('h3', {}, g.find(id)?.name || '')), knob(1, 'Next world', 'right')), h('ol.slips', {}, ORDERS[id].map(row)),
      h('p.note', {}, 'Orders with a time in them need the clock on and Soft landings off.'), h('h3', {}, 'What they earn'), h('p.note', {}, all ? `${all} of ${TOTAL} orders made so far.` : `There are ${TOTAL} orders in all.`), h('ul.prizes', {}, prize(KEEPSAKES[0], S.unlocked('snow'), 'A marble, for all three orders of any world'), prize(KEEPSAKES[1], S.unlocked('gilt'), TOTAL > MASTERWORK ? `A marble, for ${MASTERWORK} of the ${TOTAL}` : `A marble, for all ${TOTAL}`)), g.state === 'title' && h('button.card.wide', { type: 'button', onclick: () => g.acts.open('tray') }, h('span', {}, 'Marble tray'))];
  }

  // ---------- the calendar in the Dream machine ----------
  diary() {
    const g = this.g, box = h('section.diary', { 'aria-label': 'Calendar of daily dreams' }), today = g.today(), D = g.store.data.days, it = g.dream, picked = g.item === it && !it.workshop ? it.day : null; this.month = monthBy((this.seek && picked) || this.month || today, 0, today);
    const turn = (by) => { const m = monthBy(this.month, by, today); if (m === this.month) return; this.month = m; g.audio.ui('page'); draw(); box.querySelector(`[data-k=mo${by}]`).focus({ preventScroll: true }); };
    const draw = () => {
      const m = this.month, { lead, days: list } = monthDays(m), knob = (by, t, i) => h('button.knob', { type: 'button', 'data-k': 'mo' + by, 'aria-label': t, 'aria-disabled': monthBy(m, by, today) === m ? 'true' : null, onclick: () => turn(by) }, icon(i));
      const cell = (d, k) => { const e = D[d], n = String(k + 1), now = d === today, cls = (now ? '.now' : '') + (e ? (e.same ? '.done' : '.late') : ''); if (!openDay(d, today)) return h('span.day.off', { 'aria-hidden': 'true' }, n); return h('button.day' + cls, { type: 'button', 'data-k': 'd' + d, 'aria-pressed': String(d === picked), 'aria-label': `${monthName(d)} ${k + 1}${now ? ', today' : ''}, ${e ? `finished${e.same ? '' : ' later'}, ${clock(e.time)} seconds` : 'not finished'}`, onclick: () => g.acts.day(d) }, h('span', {}, n)); };
      const s = streak(D, today), line = s.now ? `${days(s.now)} running.${s.today ? '' : ' Today’s is still to come.'}${s.best > s.now ? ` Your longest is ${s.best}.` : ''}` : s.best ? `Your longest run is ${days(s.best)}.` : 'Finish a dream on its own day to begin a run of days.';
      box.replaceChildren(h('div.picker', {}, knob(-1, 'Previous month', 'left'), h('h3', { 'aria-live': 'polite' }, `${monthName(m + '-01')} ${m.slice(0, 4)}`), knob(1, 'Next month', 'right')), h('div.week', { 'aria-hidden': 'true' }, ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((t) => h('span', {}, t))), h('div.month', {}, Array.from({ length: lead }, () => h('span')), list.map(cell)), h('p.run', {}, line), h('p.note', {}, 'Any day so far can be played again, on its own board. A day begins at midnight, Greenwich time.'));
    };
    draw(); if (this.seek && !g.growing) { this.seek = false; requestAnimationFrame(() => { const e = g.ui.sheetBox.querySelector('.grown'); if (!e) return; e.scrollIntoView({ block: 'nearest', behavior: g.calm ? 'auto' : 'smooth' }); g.ui.focus('.grown .plate'); }); } return box;
  }
}
