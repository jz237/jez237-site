// The ledger: what you have met, found and done, kept across voyages on this device.
//
//   const fresh = ledger.note('bar', {run, rec, state});   -> deeds just earned: [{id, name, text}], usually []
//   ui.open('ledger', createLedgerPage(), {wide: true});
//
// The book must never get in the way of the game. Whatever is wrong with what was stored, or with what is handed in,
// note() answers with an empty list and the rest of the book stays as it was.
import { h, clear, $$, plural, say } from './dom.js';
import { icon, vellum, rosette, flourish } from './ink.js';
import { MUTES, ELITES, OVERTONES, OVERTONE_BY_ID, CHOIR, BELLS, BELL_BY_ID } from './content.js';
import { read, write } from './store.js';
import * as B from './bookplate.js';

B.bindCss();
const KEY = 'ledger', VERSION = 1,
  MUTE_IDS = [
    'mote', 'hush', 'needle', 'shroud', 'glutton', 'mirrorling', 'eaves', 'snuffer', 'caesura', 'unsung'
  ].filter((id) => MUTES[id]);
const DAY = 864e5, MOST = 1e7;

// ------------------------------------------------------------------ days
// A day is a whole number: days since 1970, by the clock at Greenwich. The daily voyage turns over at midnight UTC
// for everybody, so the streak has to be counted the same way, wherever the player is.
export const dayNumber = (d) => {
  const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(d?.date ?? d ?? ''));
  if (!m) return null;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]), n = t / DAY;
  return new Date(t).toISOString().slice(0, 10) === `${m[1]}-${m[2]}-${m[3]}` && n > 0 ? n : null;
};
export const today = (now = Date.now()) => Math.floor(now / DAY);
/** The date on the player's own wall, for things that happened to them and to nobody else. */
const localDay = (now) => Math.floor((now - new Date(now).getTimezoneOffset() * 6e4) / DAY);
export const dayName = (n) => new Date(n * DAY).toISOString().slice(0, 10);
/** Days are kept as runs [first, last], so ten years of them are still a short list. */
function addDay(runs, n) {
  const all = [...runs, [n, n]].sort((a, b) => a[0] - b[0]), out = [];
  for (const [a, b] of all) {
    const l = out[out.length - 1];
    if (l && a <= l[1] + 1) l[1] = Math.max(l[1], b);
    else out.push([a, b]);
  }
  return out.slice(-80);
}

/** The streak is alive until a whole day has gone by without a voyage. */
export function streak(days, now = today()) {
  const l = days.find(([a, b]) => b >= now - 1 && a <= now + 1);
  return l ? l[1] - l[0] + 1 : 0;
}

// ------------------------------------------------------------------ deeds
// Each is asked at one kind of moment. b: what this battle has been so far. Every one of them can be done.
const kills = (s, how) => (s?.events || []).filter((e) => e.t === 'kill' && (!how || how.includes(e.how)));
export const DEEDS = [
  {
    id: 'first_light', name: 'Somebody had to start', text: 'Wake your first star.', at: 'battle',
    ok: ({ state }) => state.phase === 'won'       // a sky cleared of the Mute wakes its star too, and the game says so
  },
  {
    id: 'after_pause', name: 'After a pause', text: 'Get past the Caesura.', at: 'battle', ok: ({ state }) => state.phase === 'won'
      && state.meta?.kind === 'caesura'
  },
  {
    id: 'choir_practice', name: 'Choir practice', text: 'Land a full choir: five rings on one Mute at once.',
    at: 'bar',
    ok: ({ state, rec }) => (state.events
      || []).some((e) => e.t === 'hit' && e.chord >= 5)
      || (rec?.hits || []).some((q) => q?.chord >= 5)
  },
  {
    id: 'talk_it_out', name: 'Let them talk it out',
    text: 'In one battle, have three Mutes unfolded by collisions or by each other’s lines.', at: 'bar',
    ok: ({ b }) => b.lured >= 3
  },
  {
    id: 'nobody', name: 'Nobody was unfolded',
    text: 'Wake a star without unfolding a single Mute on the way. What the star does afterwards is its own business.',
    at: 'battle',
    ok: ({ state, b }) => state.phase === 'won'
      && state.how === 'kindle'
      && b.whole
      && b.cut === 0
  },
  {
    id: 'loud_rest', name: 'The loudest rest', text: 'Win a battle on a bar of four rests.', at: 'battle',
    ok: ({ state, b }) => state.phase === 'won'
      && b.rested
  },
  {
    id: 'one_nail', name: 'Hanging by one nail', text: 'Win a battle with 1 hull left.', at: 'battle',
    ok: ({ state }) => state.phase === 'won'
      && state.ship?.hull === 1
  },
  {
    id: 'goat', name: 'You met the goat', text: 'Meet the goat. There is nothing more to it than that.', at: 'any',
    ok: ({ run }) => (run?.nodes
      || []).some((n) => n.encounter === 'goat' && n.visited)
  },
  {
    id: 'every_rope', name: 'A bit of everything',
    text: 'Sailing the Bellwether, win a battle with a toll, a lance and a chime all in its last bar.',
    at: 'battle', bell: 'bellwether',
    ok: ({ state, b }) => state.phase === 'won'
      && b.bell === 'bellwether'
      && ['toll', 'lance', 'chime'].every((t) => b.last.includes(t))
  },
  {
    id: 'wedding', name: 'Nobody is getting married',
    text: 'Sailing the Carillon, have five chimes hanging in the sky at the end of a bar.', at: 'bar',
    bell: 'carillon',
    ok: ({ state, b }) => b.bell === 'carillon'
      && (state.gongs || []).filter((g) => g.kind === 'chime').length >= 5
  },
  {
    id: 'the_fire', name: 'Where is the fire?',
    text: 'Sailing the Tocsin, unfold two Mutes in one bar with your lances.', at: 'bar', bell: 'tocsin',
    ok: ({ state, b }) => b.bell === 'tocsin'
      && kills(state, ['lance']).length >= 2
  },
  {
    id: 'last_word', name: 'The last word', text: 'Land a triad under an echoing sky.', at: 'bar', sky: 'echo',
    ok: ({ state, rec, b }) => b.sky === 'echo'
      && ((state.events || []).some((e) => e.t === 'hit' && e.chord >= 3) || (rec?.hits || []).some((q) => q?.chord >= 3))
  },
  {
    id: 'go_with_it', name: 'Going out with it',
    text: 'On a slow tide, win a battle without once touching the helm.', at: 'battle', sky: 'tide',
    ok: ({ state, b }) => state.phase === 'won'
      && b.sky === 'tide'
      && b.whole
      && !b.steered
  },
  {
    id: 'not_your_comet', name: 'Not your comet', text: 'Let a comet hit one of the Mute.', at: 'bar', sky: 'comet',
    ok: ({ state }) => (state.events
      || []).some((e) => e.t === 'cometHit' && e.id)
  },
  {
    id: 'two_for_one', name: 'Two for the breath of one', text: 'Fill the circle of a star that has a twin.', at: 'battle',
    sky: 'twin',
    ok: ({ state, b }) => state.phase === 'won'
      && state.how === 'kindle'
      && b.sky === 'twin'
  },
  {
    id: 'regular_hours', name: 'Regular hours', text: 'Sail the daily voyage seven days running.', at: 'end',
    ok: ({ book }) => book.days.some(([a, z]) => z - a >= 6)
  },
  { id: 'to_begin', name: 'Somebody to begin', text: 'Wake the Unsung.', at: 'end', ok: ({ won }) => won },
  {
    id: 'by_name', name: 'It knew your name', text: 'Wake the Unsung on a cruel voyage.', at: 'end', ok: ({ won, run }) => won
      && run.difficulty === 'cruel'
  },
];
export const DEED_BY_ID = Object.fromEntries(DEEDS.map((d) => [d.id, d]));

// ------------------------------------------------------------------ the book itself
const count = (x) => (Number.isFinite(x) && x > 0 ? Math.min(MOST, Math.floor(x)) : 0);
const own = (o, k) => (o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined);
/** Whatever was stored, a whole and sensible book comes back. Damaged lines are left blank; the others are kept. */
export function mendBook(raw) {
  const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {},
    b = {
      v: VERSION, mutes: {}, overtones: {}, voices: {}, bells: {}, skies: {}, days: [], best: 0, tot: {}, deeds: {},
      battle: null, ended: []
    };
  for (const id of MUTE_IDS) {
    const m = own(r.mutes, id), met = count(own(m, 'met')), n = count(own(m, 'n'));
    if (met || n) b.mutes[id] = { met: Math.max(1, met), n };
  }
  for (const o of OVERTONES) { const n = count(own(r.overtones, o.id)); if (n) b.overtones[o.id] = n; }
  for (const c of CHOIR) { const n = count(own(r.voices, c.id)); if (n) b.voices[c.id] = n; }
  for (const q of BELLS) {
    const m = own(r.bells, q.id), out = count(own(m, 'out')), home = count(own(m, 'home'));
    if (out || home) b.bells[q.id] = { out: Math.max(out, home), home };
  }
  for (const k of ['echo', 'tide', 'comet', 'twin']) { const n = count(own(r.skies, k)); if (n) b.skies[k] = n; }
  if (Array.isArray(r.days))
    for (const d of r.days.slice(-80))
      if (Array.isArray(d) && Number.isInteger(d[0]) && Number.isInteger(d[1]) && d[0] > 0 && d[1] >= d[0] && d[1] < 1e6
        && d[1] - d[0] < 4e4) {
        b.days = addDay(b.days, d[0]);
        const l = b.days.find((q) => q[0] <= d[0] && q[1] >= d[0]);
        l[1] = Math.max(l[1], d[1]);
        b.days = addDay(b.days, d[1]);
      }
  b.best = Math.max(Math.min(4e4, count(r.best)), 0, ...b.days.map(([a, z]) => z - a + 1));
  for (const k of ['voyages', 'home', 'bars', 'kills', 'stars', 'chords']) b.tot[k] = count(own(r.tot, k));
  for (const d of DEEDS) { const n = own(r.deeds, d.id); if (Number.isFinite(n) && n > 0) b.deeds[d.id] = Math.floor(n); }
  const q = r.battle;
  if (q && typeof q === 'object' && typeof q.key === 'string')
    b.battle = {
      key: q.key.slice(0, 80), seen: count(q.seen), cut: count(q.cut), lured: count(q.lured), steered: !!q.steered,
      whole: q.whole === true, rested: !!q.rested,
      last: Array.isArray(q.last) ? q.last.filter((s) => typeof s === 'string').slice(0, 4) : [],
      bell: BELL_BY_ID[q.bell] ? q.bell : 'bellwether', sky: typeof q.sky === 'string' ? q.sky : null,
      met: Array.isArray(q.met) ? q.met.filter((s) => MUTES[s]) : []
    };
  if (Array.isArray(r.ended)) b.ended = r.ended.filter((s) => typeof s === 'string').map((s) => s.slice(0, 80)).slice(-8);
  return b;
}

export function createLedger({ load = () => read(KEY, null), save = (b) => write(KEY, b), now = () => Date.now() } = {}) {
  let book = null;
  const open = () => {
    if (!book) {
      let raw = null;
      try {
        raw = load();
      } catch { /* unreadable: a new book */ }
      book = mendBook(raw);
    }
    return book;
  };
  const sky = (state) => (typeof state?.sky === 'string' ? state.sky : state?.sky?.id || null);

  /** What is remembered of the battle under way. It is stored too, so leaving in the middle of one loses nothing. */
  function battleOf(run, state, rung) {
    const key = `${run?.seed}:${run?.jumps}:${state?.meta?.seed ?? run?.at}`, bars = state?.stats?.bars | 0; let b = book.battle;
    if (!b || b.key !== key || (rung && bars <= 1 && b.seen >= 1))
      b = book.battle = {
        key, seen: 0, cut: 0, lured: 0, steered: false, whole: true, rested: false, last: [],
        bell: state?.loadout?.bell || run?.bell || 'bellwether', sky: sky(state), met: []
      };
    return b;
  }
  function meet(b, type) {
    if (!MUTES[type]) return;
    const m = (book.mutes[type] ||= { met: 0, n: 0 });
    if (!b.met.includes(type)) {
      b.met.push(type);
      m.met++;
    }
  }

  const NOTE = {
    start({ run }) {
      const id = BELL_BY_ID[run?.bell] ? run.bell : 'bellwether', q = (book.bells[id] ||= { out: 0, home: 0 });
      q.out++;
      book.tot.voyages++;
    },
    bar({ run, rec, state }) {
      const b = battleOf(run, state, true), bars = state.stats?.bars | 0;
      if (bars && b.seen >= bars) return false;   // rung again after a reload: it is in the book already
      b.seen++;
      if (b.seen !== bars) b.whole = false;       // it began before anybody was counting
      for (const m of state.mutes || []) meet(b, m.type);
      for (const e of state.events || [])
        if (e.t === 'kill') {
          meet(b, e.type);
          if (book.mutes[e.type]) book.mutes[e.type].n++;
          if (e.how !== 'nova') b.cut++;
          if (e.how === 'crash' || e.how === 'line') b.lured++;
        }
      const slots = rec?.plan?.slots || state.lastPlan?.slots || [], move = rec?.plan?.move || state.lastPlan?.move;
      b.last = slots.map((s) => s?.type || 'rest');
      b.rested = b.last.length === 4 && b.last.every((s) => s === 'rest');
      if (!move || Math.hypot(+move.x || 0, +move.z || 0) > .001) b.steered = true;
    },
    battle({ run, state }) {
      const b = battleOf(run, state), s = state.stats || {};
      for (const k of ['bars', 'kills']) book.tot[k] += count(s[k]);
      if (Array.isArray(s.chords)) book.tot.chords += s.chords.slice(2).reduce((a, c) => a + count(c), 0);
      if (state.phase === 'won') {
        book.tot.stars++;
        if (b.sky && b.sky in { echo: 1, tide: 1, comet: 1, twin: 1 })
          book.skies[b.sky] = (book.skies[b.sky] || 0) + 1;
      }
    },
    overtone({ id }) { if (OVERTONE_BY_ID[id]) book.overtones[id] = (book.overtones[id] || 0) + 1; },
    voice({ id }) { if (CHOIR.some((c) => c.id === id)) book.voices[id] = (book.voices[id] || 0) + 1; },
    end({ run, sum }) {
      const id = BELL_BY_ID[run?.bell] ? run.bell : 'bellwether',
        key = `${run.seed}:${run.difficulty}:${id}:${run.score}:${run.jumps}:${run.stats?.bars}`;
      if (book.ended.includes(key)) return false;     // its last page was only opened again
      book.ended = [...book.ended, key].slice(-8);
      const won = sum ? !!sum.won : run.phase === 'won', q = (book.bells[id] ||= { out: 1, home: 0 });
      if (won) {
        q.home++;
        q.out = Math.max(q.out, q.home);
        book.tot.home++;
      }
      for (const o of run.overtones || [])
        if (OVERTONE_BY_ID[o] && !book.overtones[o]) book.overtones[o] = 1;
      for (const v of run.voices || [])
        if (CHOIR.some((c) => c.id === v) && !book.voices[v]) book.voices[v] = 1;
      // the day belongs to the voyage, not to the clock: one finished after midnight still counts for the day it was drawn for
      const n = run.daily ? dayNumber(run.daily) : null;
      if (n && n <= today(now()) + 1 && run.over?.how !== 'left') {
        book.days = addDay(book.days, n);
        book.best = Math.max(book.best, ...book.days.map(([a, z]) => z - a + 1));
      }
      return { won };
    },
  };

  function note(kind, data = {}) {
    try {
      if (!NOTE[kind] || !data) return []; open(); const was = JSON.stringify(book); let extra;
      try { extra = NOTE[kind](data); } catch { book = mendBook(JSON.parse(was)); return []; }
      if (extra === false) return []; const c = { ...data, ...(extra || {}), book, b: book.battle }, fresh = [];
      for (const d of DEEDS)
        if (!book.deeds[d.id] && (d.at === kind || d.at === 'any')) {
          let ok = false;
          try {
            ok = !!d.ok(c);
          } catch { /* not this time */ }
          if (ok) {
            book.deeds[d.id] = Math.max(1, localDay(now()));
            fresh.push({ id: d.id, name: d.name, text: d.text });
          }
        }
      if (kind === 'battle') book.battle = null; try { save(book); } catch { /* kept until the page closes */ } return fresh;
    } catch { return []; }
  }
  return {
    note, /** A copy of the whole book. */ get book() {
      return mendBook(open());
    }, reload() {
      book = null;
    }, get streak() {
      return streak(open().days, today(now()));
    }, today: () => today(now())
  };
}

export const ledger = createLedger();

// ------------------------------------------------------------------ the page
const HINT = {
  mote: 'Something small and quick. There is usually one near the Cradle.',
  hush: 'A round thing that breathes. You will notice when it stops.',
  needle: 'Long and thin. Stand somewhere else.', shroud: 'Wide, and fond of covering things up.',
  glutton: 'Your gongstones have been going missing.',
  mirrorling: 'You may have seen yourself in it.',
  eaves: 'It has been listening for you.', snuffer: 'Something is going about putting out candles.',
  caesura: 'Halfway along, every road stops at the same place.', unsung: 'At the end of every road.',
};
const BY_RARITY = ['common', 'rare', 'mythic'].flatMap((r) => OVERTONES.filter((o) => o.rarity === r));
const TAGS = {
  toll: 'tolls', lance: 'lances', chime: 'chimes', rest: 'rests', stone: 'gongstones', star: 'stars',
  hull: 'the hull', move: 'steering', chord: 'chords'
},
  RARE = { common: 'A common one', rare: 'A rare one', mythic: 'A mythic one' };
const VOICE_ART = {
  bourdon: '<path d="M10 32c8-14 20-14 28 0M6 38h36M24 10v12"/><circle class="f" cx="24" cy="26" r="4"/>',
  glass: '<path class="f" d="M13 9h22c0 12-4 17-11 18-7-1-11-6-11-18Z"/><path d="M24 27v12M15 40h18M12 6c8-3 16-3 24 0"/>',
  formant: '<path class="f" d="M10 24c4-8 9-9 14-5 5-4 10-3 14 5-6 10-22 10-28 0Z"/><path d="M12 24c8 3 16 3 24 0"/>',
  musicbox: '<path class="f" d="M7 21h30v17H7Z"/><path d="M7 21l5-8h30l-5 8M37 38l5-8V13M37 30h6v-5M12 28h20M12 33h20"/>',
  drum: '<ellipse class="f" cx="24" cy="18" rx="17" ry="7"/><path d="M7 18v11c0 9 34 9 34 0V18M12 24l5 11M24 26v10M36 24l-5 11"/>',
  reed: '<path class="f" d="M14 6h5v36h-5ZM27 6h5v36h-5Z"/><path d="M14 16h5M14 23h5M14 30h5M27 13h5M27 20h5M27 27h5"/>',
  harp: '<path class="f" d="M12 41C8 26 10 12 16 6c4 6 14 4 22 1-1 15-9 27-26 34Z"/><path d="M17 12v24M22 13v19M27 12v15M32 11v10"/>'
};
const words = (n) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n.toLocaleString()} times`),
  DATE = (n) => new Date(n * DAY).toLocaleDateString(undefined,
    { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

/** An engraved plate, drawn when it is looked at and again if the page changes size. */
function plate(cls, draw) {
  const c = h('canvas', { class: 'plate ' + cls, 'aria-hidden': 'true' }); let was = 0;
  c.redraw = () => {
    const w = c.clientWidth, k = Math.min(2.5, devicePixelRatio || 1);
    if (!w || w * k === was) return;
    was = w * k;
    c.width = c.height = Math.round(w * k);
    const g = c.getContext('2d');
    g.scale(k, k);
    draw(g, w);
  };
  return c;
}

/**
 * The page for a modal. Hand it to ui.open('ledger', createLedgerPage(), {wide: true}).
 * opts.close: what the cross does; without it, it asks the shell to go back, exactly as Escape does.
 */
export function createLedgerPage({ close, from = ledger, tab = 'mutes' } = {}) {
  const book = from.book, day = from.today(), body = h('div', { class: 'ledgerbody' }), el = h('div', { class: 'leaf ledger' });
  const found = OVERTONES.filter((o) => book.overtones[o.id]).length,
    met = MUTE_IDS.filter((id) => book.mutes[id]).length, done = DEEDS.filter((d) => book.deeds[d.id]).length,
    sang = CHOIR.filter((c) => book.voices[c.id]).length;
  const side = (...k) => h('section', { class: 'side' }, k),
    head = (t, s) => h('header', { class: 'sidehead' }, h('h2', null, t), s ? h('p', null, s) : null),
    nav = (label, kids) => h('div', { class: 'cells', role: 'group', 'aria-label': label }, kids);

  /** Two facing pages: on the left things to choose from, on the right the one chosen. */
  function spread({ title, sub, cls, items, show, first }) {
    const right = side(),
      keys = items.map((it, i) => h('button',
        {
          type: 'button', class: `cell ${it.known ? 'known' : 'unknown'}`,
          'aria-label': it.known ? it.name : `Not yet known, ${i + 1} of ${items.length}`, 'aria-pressed': 'false',
          onclick: () => pick(i, true)
        },
        it.art()));
    function pick(i, loud) {
      keys.forEach((b, k) => {
        b.setAttribute('aria-pressed', String(k === i));
      });
      clear(right).append(...show(items[i], i).filter(Boolean));
      right.dataset.known = items[i].known;
      paint();
      if (loud) say(right.textContent);
    }
    const box = nav(title, keys);
    arrows(box, keys);
    pick(Math.max(0, first));
    right.classList.add('detail');
    return [Object.assign(side(head(title, sub), box), { className: `side index ${cls}` }), right];
  }
  /** Arrow keys walk about in a grid of buttons. */
  function arrows(box, keys) {
    box.addEventListener('keydown', (e) => {
      const i = keys.indexOf(document.activeElement);
      if (i < 0) return;
      const row = keys.filter((b) => Math.abs(b.offsetTop - keys[0].offsetTop) < 4).length || 1,
        d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: row, ArrowUp: -row }[e.key];
      if (!d) return;
      const n = keys[i + d];
      if (n) {
        e.preventDefault();
        e.stopPropagation();
        n.focus();
        n.click();
      }
    });
  }

  const PAGES = {
    mutes: ['The Mute', () => spread({
      title: 'The Mute', sub: `${met} of ${MUTE_IDS.length} met`, cls: 'mutes', first: MUTE_IDS.findIndex((id) => book.mutes[id]),
      items: MUTE_IDS.map((id) => ({
        id, name: MUTES[id].name, known: !!book.mutes[id],
        art: () => plate('small',
          (g, w) => B.engrave(g, B.muteFigure(id), { x: w / 2, y: w / 2, size: w * .84, known: !!book.mutes[id], ...B.POSE[id] }))
      })),
      show: ({ id, known }) => {
        const m = MUTES[id], n = book.mutes[id];
        return [
          plate('large', (g, w) => B.engrave(g, B.muteFigure(id), { x: w / 2, y: w / 2, size: w * .92, known, ...B.POSE[id] })),
          h('h3', null, known ? m.name : 'Not met yet'),
          known
            ? h('p', { class: 'tally2' },
              `Met in ${plural(n.met, 'battle')}. ${n.n ? `Unfolded ${words(n.n)}.` : 'Never unfolded.'}`)
            : null,
          h('p', { class: known ? '' : 'hint' }, known ? m.blurb : HINT[id]),
          known ? h('p', { class: 'tip2' }, m.tip) : null,
          known && ELITES[id] ? h('p', { class: 'fine' }, `The old one of its kind: ${ELITES[id].name}. ${ELITES[id].text}`) : null
        ];
      },
    })],
    overtones: ['Overtones', () => spread({
      title: 'Overtones', sub: `${found} of ${OVERTONES.length} found`, cls: 'notes',
      first: BY_RARITY.findIndex((o) => book.overtones[o.id]),
      items: BY_RARITY.map((o) => ({
        o, name: `${o.name}, ${o.rarity}`, known: !!book.overtones[o.id],
        art: () => h('span', { class: 'fig ' + o.rarity, html: book.overtones[o.id] ? rosette(o, 60) : blank(o) })
      })),
      show: ({ o, known }) => [
        h('div', { class: 'bigfig ' + o.rarity, html: known ? rosette(o, 200) : blank(o) }),
        h('h3', null, known ? o.name : 'Not heard yet'),
        h('p', { class: 'rar ' + o.rarity },
          known
            ? RARE[o.rarity].replace(/^A (.)(.*) one$/, (_, a, b) => a.toUpperCase() + b)
            : `${RARE[o.rarity]}, for ${o.tags.map((t) => TAGS[t] || t).join(' and ')}`),
        known
          ? h('p', null, o.text)
          : h('p', { class: 'hint' },
            o.rarity === 'common'
              ? 'Any star may teach it to you.'
              : o.rarity === 'rare'
                ? 'Old quiets and choir stars know more of these.'
                : 'Few stars know one of these. Boss and choir stars are the likeliest.'),
        known ? h('p', { class: 'fine' }, `Taken ${words(book.overtones[o.id])}.`) : null
      ],
    })],
    choir: [
      'Voices and bells',
      () => [side(head('Voices', `${sang} of ${CHOIR.length} have sung with you`), h('ul', { class: 'voices' }, CHOIR.map((c) => {
        const n = book.voices[c.id];
        return h('li', { class: n ? 'known' : 'unknown' },
          h('svg-holder',
            { class: 'vart', 'aria-hidden': 'true', html: `<svg viewBox="0 0 48 48" class="ic">${VOICE_ART[c.id] || ''}</svg>` }),
          h('div', null, h('b', null, n ? c.name : 'A voice not heard yet'),
            h('span', null, n ? `${c.title}. Joined you ${words(n)}.` : 'Win at a choir star, and someone will join you.')));
      }))),
      side(head('Bells', 'The three you can sail'), h('ul', { class: 'belfry' }, BELLS.map((b) => {
        const q = book.bells[b.id];
        return h('li', { class: q ? 'known' : 'unknown' },
          plate('bell', (g, w) => B.drawBell(g, b.id, w / 2, w / 2, w * .86, { known: !!q })),
          h('div', null, h('b', null, b.name), h('i', null, b.title),
            h('span', null,
              q
                ? `Sailed ${words(q.out)}. ${q.home ? `Brought home ${words(q.home)}.` : 'Not brought home yet.'}`
                : 'Still on the slip. She is yours to sail whenever you like.')));
      })))]
    ],
    days: ['Days', () => {
      const now = streak(book.days, day), all = book.days.reduce((a, [x, y]) => a + y - x + 1, 0),
        sailed = (n) => book.days.some(([a, z]) => n >= a && n <= z), start = day - 41 + (6 - (day + 3) % 7),
        cells = [];
      for (let i = 0; i < 42; i++) {
        const n = start + i, on = sailed(n);
        cells.push(h('li',
          {
            class: `${on ? 'on' : ''}${n === day ? ' now' : ''}${n > day ? ' later' : ''}`,
            'aria-label': `${DATE(n)}${on ? ', sailed' : ''}`,
            html: on ? icon('star') : `<span>${new Date(n * DAY).getUTCDate()}</span>`
          }));
      }
      return [
        side(head('Days', 'One chart a day, the same for everybody'),
          h('dl', { class: 'daystats' },
            h('div', { class: 'main' }, h('dt', null, now === 1 ? 'day running' : 'days running'), h('dd', null, String(now))),
            h('div', null, h('dt', null, 'longest streak'), h('dd', null, String(book.best))),
            h('div', null, h('dt', null, 'days in all'), h('dd', null, String(all)))),
          h('p', null, sailed(day)
            ? 'You have sailed today. The next chart is drawn at midnight, Greenwich time.'
            : now ? 'Today’s chart is waiting. Sail it to keep the days running.'
            : 'Sail today’s voyage to the end, won or lost, and the day is marked in gold.'),
          h('div', { html: flourish() }),
          h('dl', { class: 'totals' }, [
            ['voyages begun', book.tot.voyages], ['brought home', book.tot.home], ['stars lit', book.tot.stars], ['Mutes unfolded', book.tot.kills], ['chords', book.tot.chords], ['bars rung', book.tot.bars]].map(([k, v]) => h('div', null, h('dt', null, k), h('dd', null, v.toLocaleString()))))),
        side(head('Six weeks'), h('ol', { class: 'weekdays', 'aria-hidden': 'true' }, 'Mon Tue Wed Thu Fri Sat Sun'.split(' ')
          .map((d) => h('li', null, d))), h('ol', { class: 'calendar' }, cells), h('p', { class: 'fine' }, 'The days are counted at Greenwich, so the sheet may turn before or after your own midnight.'))
      ];
    }],
    deeds: ['Deeds', () => {
      const row = (d) => {
        const n = book.deeds[d.id];
        return h('li', { class: n ? 'known' : 'unknown' },
          h('span',
            {
              class: 'sealed', 'aria-hidden': 'true',
              html: `<svg viewBox="0 0 60 60"><circle class="rim" cx="30" cy="30" r="26"/>
                <circle class="rim2" cx="30" cy="30" r="21.5"/>
                <g transform="translate(15 15) scale(.625)" class="ic">${n ? deedIcon(d) : ''}</g></svg>`
            }),
          h('div', null,
            h('b', null, d.name,
              n ? h('small', null, h('span', { class: 'sr' }, ', done '), DATE(n)) : h('span', { class: 'sr' }, ', not done yet')),
            h('span', null, d.text)));
      }, mid = Math.ceil(DEEDS.length / 2);
      return [
        side(head('Deeds', `${done} of ${DEEDS.length} done`), h('ul', { class: 'deeds' }, DEEDS.slice(0, mid).map(row))),
        side(h('ul', { class: 'deeds second' }, DEEDS.slice(mid).map(row)))
      ];
    }],
  };
  const blank = (o) => `<svg class="rosette none ${o.rarity}" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
    <circle cx="100" cy="100" r="88"/><circle cx="100" cy="100" r="37"/>
    <path d="${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `M${(100 + Math.cos(a) * 80).toFixed(1)} ${(100 + Math.sin(a) * 80).toFixed(1)}L${(100 + Math.cos(a) * 88).toFixed(1)} ${(100 + Math.sin(a) * 88).toFixed(1)}`; }).join('')}"/></svg>`;
  const names = Object.keys(PAGES), tabs = names.map((k) => h('button', {
    type: 'button', role: 'tab', id: 'ledger-' + k, 'aria-controls': 'ledger-body', class: 'booktab', onclick: (e) => {
      if (e.detail) e.currentTarget.blur();
      turn(k);
    }
  }, h('span', null, PAGES[k][0])));
  body.id = 'ledger-body'; body.setAttribute('role', 'tabpanel');
  function paint() { for (const c of $$('canvas.plate', el)) c.redraw?.(); }
  function turn(k, quiet) {
    names.forEach((n, i) => {
      tabs[i].setAttribute('aria-selected', String(n === k));
      tabs[i].tabIndex = n === k ? 0 : -1;
    });
    body.setAttribute('aria-labelledby', 'ledger-' + k);
    el.dataset.page = k;
    clear(body).append(...PAGES[k][1]());
    page.scrollTop = 0;
    body.classList.remove('turned');
    if (!quiet) {
      void body.offsetWidth;
      body.classList.add('turned');
    }
    paint();
  }
  const bar = h('div', { class: 'booktabs', role: 'tablist', 'aria-label': 'The ledger' }, tabs);
  bar.addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement), d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (i < 0 || !(d || e.key === 'Home' || e.key === 'End')) return;
    e.preventDefault();
    e.stopPropagation();
    const n = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + d + tabs.length) % tabs.length;
    turn(names[n]);
    tabs[n].focus();
  });
  const page = h('div', { class: 'leafin' }, h('h1', { class: 'sr' }, 'The ledger'), body);
  el.append(bar,
    h('button',
      {
        type: 'button', class: 'plain shut', 'aria-label': 'Close', html: icon('close'),
        onclick: () => (close ? close() : dispatchEvent(new CustomEvent('bw-back')))
      }),
    page);
  el.dataset.title = 'The ledger';
  vellum(el, { rough: 3.4, bleed: 12, seed: 91, corners: innerWidth > 760 });
  turn(PAGES[tab] ? tab : 'mutes', true);
  tabs[names.indexOf(PAGES[tab] ? tab : 'mutes')].dataset.first = 'true';
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(paint).observe(el); return el;
}

function deedIcon(d) {
  const k = {
    first_light: 'star', after_pause: 'pause', choir_practice: 'chord', talk_it_out: 'line', nobody: 'heart',
    loud_rest: 'rest', one_nail: 'crack', goat: 'hungry', every_rope: 'toll', wedding: 'chime', the_fire: 'lance',
    last_word: 'echo', go_with_it: 'move', not_your_comet: 'now', two_for_one: 'star', regular_hours: 'repeat',
    to_begin: 'ring', by_name: 'guard'
  }[d.id];
  return icon(k === 'hungry' ? 'bite' : k).replace(/^<svg[^>]*>|<\/svg>$/g, '');
}
