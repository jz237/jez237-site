// Every page of the atlas that is not the sky itself: title, pages, cards, pause, options, endings.
import { h, clear, $, $$, flash, wait, say, plural, word, cap, clamp } from './dom.js';
import { icon, vellum, rosette, vignette, foundryArt, flourish, dropCap, sealSvg } from './ink.js';
import { OVERTONE_BY_ID, DIFFICULTY, CHOIR, BELLS, BELL_BY_ID, SKIES } from './content.js';
import { settings, set, isCalm, bestVoyages, fetchScores, postScore, newSubmission, today, dailyState } from './store.js';
import { NODE_KINDS, silencePreview } from './run.js';

/** '2026-12-26' -> '26 December', the way this reader writes it. The date belongs to the whole world, so no clock may shift it. */
export const dayName = (d, o = { day: 'numeric', month: 'long' }) => { const t = Date.parse(d + 'T00:00:00Z'); return Number.isFinite(t) ? new Date(t).toLocaleDateString(undefined, { ...o, timeZone: 'UTC' }) : ''; };
const bellOf = (id) => BELL_BY_ID[id] || BELLS[0];
/** What a finished or saved voyage was, in a few words. Voyages from the first edition know no bell and no date. */
const voyageName = (r, name) => (r.daily ? `The voyage of ${dayName(r.daily)}` : `${name} voyage`) + (r.bell ? ` in the ${bellOf(r.bell).name}` : '');

const RARITY = { common: 'Common', rare: 'Rare', mythic: 'Mythic' };
const press = (label, fn, cls = '', extra = {}) => h('button', { class: 'press ' + cls, type: 'button', onclick: (e) => { if (e.detail) e.currentTarget.blur(); fn(e); }, ...extra }, h('span', null, label));
const sheetPage = (cls, ...kids) => { const s = h('div', { class: 'leaf ' + cls }, h('div', { class: 'leafin' }, kids)); vellum(s, { rough: 3.600, bleed: 12 }); return s; };

/** How many roads there are between here and the Unsung, by the shortest way. */
function toGo(run) {
  let at = [run.at]; const seen = new Set(at); for (let n = 0; n < 30 && at.length; n++) { if (at.some((id) => run.nodes.find((q) => q.id === id)?.kind === 'unsung')) return n; const next = []; for (const id of at) for (const b of run.nodes.find((q) => q.id === id)?.edges || []) if (!seen.has(b)) { seen.add(b); next.push(b); } at = next; } return 0;
}

/** Every star that some road still leads to. */
function roadsAhead(run) {
  const seen = new Set(), walk = [run.at];
  while (walk.length) { const at = walk.pop(); for (const id of run.nodes.find((q) => q.id === at)?.edges || []) if (!seen.has(id)) { seen.add(id); walk.push(id); } }
  return seen;
}

export function createUI({ root, audio, act }) {
  const screens = new Map(), modals = []; let current = null, lastFocus = null;
  const lay = h('div', { class: 'screens' }), over = h('div', { class: 'modals' }); root.append(lay, over);
  const byKeys = () => { const k = document.documentElement.dataset.input; return k === 'keys' || k === 'pad'; };

  function mount(name, el) { const old = screens.get(name); if (old && old !== el) old.remove(); screens.set(name, el); el.classList.add('screen'); if (el.parentNode !== lay) lay.append(el); return el; }
  function show(name, focus = true) {
    for (const [n, e] of screens) { const on = n === name; e.classList.toggle('on', on); e.inert = !on; e.setAttribute('aria-hidden', String(!on)); }
    current = name; const e = screens.get(name); if (e && focus) { if (name === 'battle' || name === 'chart') document.getElementById('sky')?.focus({ preventScroll: true }); else if (byKeys()) requestAnimationFrame(() => (e.querySelector('[data-first]') || e.querySelector('button:not(:disabled)'))?.focus({ preventScroll: true })); else document.activeElement?.blur?.(); }
  }

  // ------------------------------------------------------------------ modals
  function open(name, el, { onClose, wide, sound = 'open' } = {}) {
    if (!modals.length) lastFocus = document.activeElement; const m = h('div', { class: `modal ${name}${wide ? ' wide' : ''}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': el.dataset.title || name }, h('div', { class: 'veil', onclick: () => close() }), el);
    for (const q of modals) q.el.inert = true; lay.inert = true; over.append(m); modals.push({ name, el: m, onClose }); audio.ui(sound); requestAnimationFrame(() => { m.classList.add('on'); if (byKeys()) { const paper = m.querySelector('.leafin'); if (name === 'howto' && paper && paper.scrollHeight > paper.clientHeight + 3) { paper.tabIndex = 0; paper.focus(); } else (m.querySelector('[data-first]') || m.querySelector('button,input'))?.focus(); } for (const p of m.querySelectorAll('.leafin')) if (p.scrollHeight > p.clientHeight + 3) p.tabIndex = 0; }); return m;
  }
  function close(name) {
    const i = name ? modals.findIndex((m) => m.name === name) : modals.length - 1; if (i < 0) return false; const [m] = modals.splice(i, 1); m.el.classList.remove('on'); m.el.inert = true; setTimeout(() => m.el.remove(), 260); audio.ui('close');
    const top = modals[modals.length - 1]; if (top) top.el.inert = false; else { lay.inert = false; lastFocus?.focus?.({ preventScroll: true }); if (!byKeys()) document.activeElement?.blur?.(); } m.onClose?.(); return true;
  }
  const closeAll = () => { while (modals.length) close(); };
  const pageHead = (t, sub) => h('header', { class: 'pagehead' }, h('h1', null, t), sub ? h('p', { class: 'sub' }, sub) : null, h('div', { html: flourish() }));
  const shut = (label = 'Close') => h('button', { class: 'plain shut', type: 'button', 'aria-label': label, html: icon('close'), onclick: () => close() });

  // ------------------------------------------------------------------ title
  function title({ canContinue, where, last }) {
    const item = (label, sub, fn, first) => h('li', null, h('button', { type: 'button', class: 'entry', 'data-first': first, onclick: fn, onpointerenter: () => audio.ui('hover') },
      h('span', { class: 'lead', html: icon('toll') }), h('span', { class: 't' }, label), sub ? h('span', { class: 's' }, sub) : null));
    const el = h('main', { class: 'titlepage' },
      h('div', { class: 'mast' }, h('h1', { class: 'wordmark' }, 'Bellwether'), h('p', { class: 'tagline' }, 'The stars are a choir, and they are going quiet.')),
      h('nav', { 'aria-label': 'Main' },
        h('ul', { class: 'menu' },
          canContinue ? item('Continue', where, () => act.resume(), true) : null,
          item('New voyage', null, () => newVoyage(canContinue), !canContinue),
          item('Today’s voyage', dailyLine(), () => dailyVoyage(canContinue))),
        h('ul', { class: 'menu minor' },
          last ? item('Hear your last voyage', null, () => hear(last)) : null,
          item('How to play', null, () => howTo()), item('Ledger', null, () => ledger()), item('Best voyages', null, () => best()), item('Watch it play', null, () => act.demo()), item('Options', null, () => options()))),
      h('a', { class: 'gamesback', href: '/games/' }, 'More games'));
    mount('title', el); return el;
  }
  const inARow = (n) => (n > 1 ? `${cap(word(n))} days in a row` : '');
  function dailyLine() {
    const d = act.daily?.(); if (!d) return null; const s = dailyState(d.date);
    return [bellOf(d.bell).name, s.best != null ? `best ${s.best.toLocaleString()}` : '', s.streak > 1 ? inARow(s.streak).toLowerCase() : '', nextOne(d.date)].filter(Boolean).join(', ');
  }
  /** How long this chart lasts. The day turns at Greenwich, so a bare date would be tomorrow's for half the world. */
  function nextOne(date) {
    const left = Math.max(1, Math.ceil((Date.parse(date + 'T00:00:00Z') + 864e5 - Date.now()) / 6e4)); if (left > 1440) return '';
    return `next one in ${left >= 60 ? plural(left / 60 | 0, 'hour') : plural(left, 'minute')}`;
  }

  // ------------------------------------------------------------------ a new voyage: the yard, where the bells hang
  const roomy = () => innerWidth > 760 && innerHeight > 520;       // a ruled border needs a margin to stand in
  const hullOf = (b, d) => (DIFFICULTY[d]?.hull ?? 10) + (b.hull || 0);
  /** One bell on a sheet of vellum. On a narrow page only its head shows; the rest is told underneath, for the chosen one. */
  function bellCard(b, { chosen, pick, d, seed }) {
    const hull = h('em', null, String(hullOf(b, d))), inner = h('span', { class: 'bcin', 'aria-hidden': pick ? 'true' : null },
      h('span', { class: 'bfig', html: icon(b.id) }), h('span', { class: 'bname2' }, h('b', null, b.name), h('i', null, b.title)), h('span', { class: 'bhull' }, 'Hull ', hull),
      h('span', { class: 'btell' }, h('span', { class: 'does' }, b.text), h('span', { class: 'rules' }, b.rules.map((r) => h('span', null, r)))));
    const radio = pick ? h('input', { type: 'radio', name: 'bell', value: b.id, checked: chosen, 'aria-label': `${b.name}, ${b.title}. ${b.text} ${b.rules.join(' ')}`, onchange: () => pick(b.id) }) : null;
    const el = h(pick ? 'label' : 'div', { class: 'bellcard' + (chosen ? ' on' : ''), onpointerenter: pick ? () => audio.ui('hover') : null }, radio, inner);
    vellum(el, { rough: 2.600, bleed: 8, corners: false, rule: roomy(), seed }); return { el, radio, setHull(q) { hull.textContent = String(hullOf(b, q)); } };
  }
  /** The page both kinds of voyage begin on: the ship herself above, what is known about her below, and one button. */
  function yard({ name, title: t, sub, cards, under, foot, warn, go, step }) {
    let leaving = false; const view = h('div', { class: 'yardview' });
    const el = h('form', { class: 'yard', novalidate: true, onsubmit: (e) => { e.preventDefault(); if (leaving) return; leaving = true; closeAll(); go(); } },
      h('header', { class: 'yardhead' }, h('h1', null, t), h('p', null, sub)), shut('Back to the title'), view, cards, under,
      h('div', { class: 'yardfoot' }, foot, h('div', { class: 'setout' }, warn ? h('p', { class: 'warnline' }, 'This replaces the voyage you have under way.') : null, h('button', { type: 'submit', class: 'press main', 'data-first': true }, h('span', null, 'Set out')))));
    el.dataset.title = t; const measure = () => { const r = view.getBoundingClientRect(); if (r.width > 40 && !leaving) act.yard?.({ top: r.top, left: r.left, bottom: innerHeight - r.bottom, right: innerWidth - r.right }); };
    const watch = window.ResizeObserver ? new ResizeObserver(measure) : null; addEventListener('resize', measure);
    open(name, el, { onClose: () => { watch?.disconnect(); removeEventListener('resize', measure); removeEventListener('keydown', keys); if (!leaving) act.yard?.(null); } }).classList.add('yardmodal'); measure(); watch?.observe(view);
    if (step) {   // left and right change the bell from anywhere on the page, and so does a sweep of the finger over her
      addEventListener('keydown', keys);
    }
    function keys(e) { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d && !/^(radio|text)$/.test(e.target.type)) { e.preventDefault(); step(d); } }
    if (step) {
      let x0 = null; view.addEventListener('pointerdown', (e) => { x0 = e.clientX; view.setPointerCapture?.(e.pointerId); }); view.addEventListener('pointerup', (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 36) step(e.clientX < x0 ? 1 : -1); x0 = null; });
    }
    return el;
  }
  function newVoyage(has) {
    let d = settings.difficulty in DIFFICULTY ? settings.difficulty : 'true', bell = bellOf(settings.bell).id;
    const at = () => BELLS.findIndex((b) => b.id === bell), told = BELLS.map((b) => h('div', { class: b.id === bell ? 'on' : '' }, h('span', { class: 'does' }, b.text), h('span', { class: 'rules' }, b.rules.map((r) => h('span', null, r)))));
    const tell = h('div', { class: 'belltell', 'aria-hidden': 'true' }, h('div', { class: 'belltellin' }, told)); vellum(tell, { rough: 2.600, bleed: 7, corners: false, rule: false, seed: 61 });
    const cards = BELLS.map((b, i) => bellCard(b, { chosen: b.id === bell, pick, d, seed: 700 + i * 13 })), about = h('p', { class: 'dtext' }, DIFFICULTY[d].text);
    function pick(id) {
      const from = at(); if (id === bell) return; bell = id; const to = at(); cards.forEach((c, i) => { c.el.classList.toggle('on', i === to); c.radio.checked = i === to; });
      told.forEach((e, i) => e.classList.toggle('on', i === to)); act.showBell?.(id, to > from ? 1 : -1); audio.ui('select');
    }
    const seed = h('input', { type: 'text', id: 'seed', maxlength: 24, autocomplete: 'off', spellcheck: 'false', placeholder: 'any word or number' }), lesson = h('input', { type: 'checkbox', checked: !settings.taught });
    const hard = h('fieldset', { class: 'hard' }, h('legend', null, 'How hard should the sky be?'), h('div', { class: 'hardrow' }, Object.values(DIFFICULTY).map((q) => h('label', null, h('input', { type: 'radio', name: 'difficulty', value: q.id, checked: q.id === d, onchange: () => { d = q.id; about.textContent = q.text; cards.forEach((c) => c.setHull(d)); audio.ui('select'); } }), h('span', null, q.name)))), about);
    const more = h('details', { ontoggle: (e) => { if (e.target.open) e.target.scrollIntoView({ block: 'nearest' }); } }, h('summary', null, 'More'), h('div', { class: 'morein' }, h('p', { class: 'field' }, h('label', { for: 'seed' }, 'Chart'), seed, h('small', null, 'The same word always draws the same chart. Leave it empty for a new one.')), h('label', { class: 'tick' }, lesson, h('span', null, 'Teach me in the first battle'))));
    yard({
      name: 'voyage', title: 'A new voyage', sub: 'Ten jumps from the Cradle to the Unsung, about forty minutes.', warn: has, cards: h('div', { class: 'bells', role: 'radiogroup', 'aria-label': 'Which bell will you sail?' }, cards.map((c) => c.el)), under: tell, foot: [hard, more],
      step: (s) => pick(BELLS[(at() + s + BELLS.length) % BELLS.length].id),
      go: () => { set('difficulty', d); set('bell', bell); const s = seed.value.trim(); act.begin({ difficulty: d, bell, seed: s || null, tutorial: lesson.checked }); },
    });
    act.showBell?.(bell);
  }

  /** One chart, one bell, the same for everybody until the day turns. */
  function dailyVoyage(has) {
    const v = act.daily?.(); if (!v) return; const b = bellOf(v.bell), s = dailyState(v.date), next = nextOne(v.date), here = new Date(), sameDay = v.date === [here.getFullYear(), here.getMonth() + 1, here.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
    const line = (k, x) => h('div', null, h('dt', null, k), h('dd', null, x)), day = h('div', { class: 'bellcard day on' }, h('div', { class: 'bcin' }, h('dl', null, line('Your best today', s.best != null ? s.best.toLocaleString() : 'not sailed yet'), line('Days in a row', s.streak ? cap(word(s.streak)) : 'none yet'), line('Difficulty', DIFFICULTY[v.difficulty]?.name || 'True')), h('p', { class: 'fine' }, `Everyone has this chart and this bell today. Sail it as often as you like. ${next ? `${cap(next)}.` : ''}`)));
    vellum(day, { rough: 2.600, bleed: 8, corners: false, rule: roomy(), seed: 88 });
    yard({ name: 'daily', title: 'Today’s voyage', sub: dayName(v.date, { weekday: 'long', day: 'numeric', month: 'long' }) + (sameDay ? '' : ', by the clock at Greenwich'), warn: has, cards: h('div', { class: 'bells two2' }, bellCard(b, { chosen: true, d: v.difficulty, seed: 700 }).el, day), under: null, foot: null, go: () => act.beginDaily(v) });
    act.showBell?.(b.id);
  }

  // ------------------------------------------------------------------ the voyage played back, and the ledger: written elsewhere, fetched when first asked for
  let hearing = false;
  async function hear(run) {
    if (hearing) return; hearing = true; const at = act.where?.(), over = modals.length; let page = null;
    try { page = await act.songPage?.(); } finally { hearing = false; }
    if (at !== act.where?.() || over !== modals.length) return;                  // it took a while, and they have gone on to something else
    if (!page) { notice('The tune could not be fetched. Check the connection and try again.'); return; }
    if (page.isOpen) return; act.songOn?.(); page.open(run, act.sum(run));       // it lies over everything, keeps the keys to itself, and tells act.songClosed when it is put away
  }
  async function ledger() {
    const el = await act.ledgerPage?.(); if (!el) { notice('The ledger could not be fetched. Check the connection and try again.'); return; }
    if (modals.some((m) => m.name === 'ledger')) return; const page = el.classList.contains('leaf') ? el : sheetPage('ledgerleaf', el); if (!page.querySelector('.shut')) page.prepend(shut()); page.dataset.title ||= 'The ledger'; open('ledger', page, { wide: true });
  }

  // ------------------------------------------------------------------ how to play
  /** The signs on the chart, drawn by the chart's own hand. */
  function signs() {
    if (!act.sign) return null; const row = [['mute', 'Dying star', 'A battle, and an overtone if you win.'], ['elite', 'Old quiet', 'A harder battle. The overtone is rarer.'], ['choir', 'Choir star', 'A hard battle. A voice joins you.'], ['foundry', 'Foundry', 'Mend, or recast an overtone.'], ['drift', 'Drift', 'No battle. A choice to make.'], ['caesura', 'The Caesura', 'It stands across every road.'], ['unsung', 'The Unsung', 'Where you are going.']];
    try { return [h('h2', null, 'Signs on the chart'), h('ul', { class: 'how four signs' }, row.map(([k, t, d]) => h('li', null, h('span', { class: 'hi' }, act.sign(k)), h('div', null, h('b', null, t), h('span', null, d))))), h('p', { class: 'fine' }, 'Overtones are what the bell learns from a star. Each one lasts the whole voyage. A swallowed star is harder to win, and teaches something rarer.')]; } catch { return null; }
  }
  function howTo() {
    const it = (ic, t, d) => h('li', null, h('span', { class: 'hi', html: icon(ic) }), h('div', null, h('b', null, t), h('span', null, d)));
    const key = (k, t) => h('div', null, h('dt', null, k.split(' ').map((x) => h('kbd', null, x))), h('dd', null, t));
    const el = sheetPage('howto', shut(), pageHead('How to play'),
      h('p', { class: 'lede goal' }, 'The Unsung has silenced the stars. Cross the chart and wake it. Stay ahead of the white: stars it swallows come back harder.'),
      h('p', { class: 'lede', html: 'You steer a great bronze bell. Each turn you write one bar of four beats, then ring it, and everything in the sky moves at once for four seconds. What you see before you ring is <em>exactly</em> what will happen.' }),
      h('h2', null, 'Four things to put on a beat'), h('ul', { class: 'how four' }, it('toll', 'Toll, 2 breath', 'A wide ring from the ship. Power 2, less when far away.'), it('lance', 'Lance, 2 breath', 'A straight line that hits the first thing on it for 3.'), it('chime', 'Chime, 1 breath', 'A small bell you hang in the sky. When a ring touches it, it rings too.'), it('rest', 'Rest', 'Gives 1 breath back. Every new bar gives you 2 more.')),
      h('h2', null, 'The Mute'), h('p', null, 'The folded paper things that keep a star quiet are the Mute. Strike one until its number is gone and it unfolds: just a clean sheet of paper, drifting off.'), h('h2', null, 'Chords'), h('p', { html: 'When two rings reach one of the Mute at nearly the same moment, the second hits harder: a <b>dyad</b>. Three make a <b>triad</b>, and so on. Use grey gongstones, your own chimes, and tolls on different beats from different places.' }),
      h('h2', null, 'Two ways to win'), h('ul', { class: 'how' }, it('star', 'Wake the star', 'Rings that reach it kindle it. A toll always does, a gongstone once a bar, a chime once in its life. Fill the circle and it lights, and you leave with full breath.'), it('bite', 'Unfold every Mute', 'Clear the sky instead, and you have time to mend 1 hull.')),
      h('h2', null, 'What hurts'), h('ul', { class: 'how danger' }, it('ring', 'A ring of silence', 'It cannot pass a world, so stand in the shade. It stills stones and cools the star.'), it('line', 'A piercing line', 'Drawn before you ring. Be somewhere else, or let one of them stand on it.'), it('bite', 'Motes', 'The smallest of the Mute. They glide at you and bite, and they steer badly.'), it('listen', 'The Eavesdrop', 'Still until you toll, then it leaps up to 40 paces toward where you rang. Let it leap into a world.'), it('snuff', 'The Snuffer', 'Ignores you. It walks to the star and takes 3 kindling.'), it('rest', 'A long battle', 'After twelve bars the quiet closes in and takes hull every bar, a little more each time.')),
      signs(),
      h('h2', null, 'Skies'), h('p', null, 'Some stars have weather of their own. The chart marks them before you choose.'), h('ul', { class: 'how four' }, Object.values(SKIES).map((s) => it('sky-' + s.id, s.name, s.text))),
      h('h2', null, 'Three bells to sail'), h('ul', { class: 'how four' }, BELLS.map((b) => it(b.id, b.name, b.rules.join(' ')))),
      h('h2', { class: 'keyshead' }, 'Keys'), h('dl', { class: 'keys' }, key('1 2 3 4', 'choose a beat'), key('T L C R', 'toll, lance, chime, rest'), key('W A S D', 'steer the ship'), key('Arrows', 'aim a lance or chime'), key(', .', 'look ahead along the bar'), key('Space', 'watch the bar before ringing it'), key('Enter', 'ring'), key('H', 'ask for a suggestion'), key('Z', 'undo'), key('N', 'read about the next Mute'), key('F', 'speed'), key('Esc', 'pause')), h('h2', null, 'Controller'), h('p', null, 'Left and right choose a beat, up and down change its sound. The left stick steers and the right stick aims. A rings, B undoes, Y suggests, and the shoulder buttons look ahead.'),
      h('p', { class: 'fine' }, 'Drag with the right button, or two fingers, to look round. Scroll or pinch to come closer. Double tap the sky to put it back. A gamepad works too.'));
    el.dataset.title = 'How to play'; open('howto', el, { wide: true });
  }

  // ------------------------------------------------------------------ options
  function options() {
    const slide = (label, k, fn) => { const o = h('output', null, Math.round(settings[k] * 100)), id = 'opt-' + k; return h('div', { class: 'opt' }, h('label', { for: id }, label), h('input', { id, type: 'range', min: 0, max: 100, step: 5, value: Math.round(settings[k] * 100), oninput: (e) => { set(k, e.target.value / 100); o.textContent = e.target.value; fn(settings[k]); audio.ui('slide'); } }), o); };
    const pick = (label, k, list, fn) => { const box = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': label }, list.map(([v, t]) => h('button', { type: 'button', role: 'radio', onclick: (e) => { set(k, v); mark(e.currentTarget); audio.ui('toggle'); fn?.(v); } }, t))), all = $$('button', box);
      // One stop for the Tab key, and the arrows choose within it, as in any group of radio buttons.
      const mark = (on) => all.forEach((b) => { b.setAttribute('aria-checked', String(b === on)); b.tabIndex = b === on ? 0 : -1; }); mark(all[Math.max(0, list.findIndex(([v]) => v === settings[k]))]);
      box.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], i = all.indexOf(e.target); if (!d || i < 0) return; e.preventDefault(); const b = all[(i + d + all.length) % all.length]; b.focus(); b.click(); });
      return h('div', { class: 'opt' }, h('span', { class: 'lab' }, label), box); };
    const el = sheetPage('options', shut(), pageHead('Options'), slide('Music', 'music', (v) => audio.setMusic(v)), slide('Bells and effects', 'sfx', (v) => audio.setSfx(v)),
      pick('Picture', 'quality', [['auto', 'Auto'], ['low', 'Low'], ['medium', 'Medium'], ['high', 'High'], ['ultra', 'Ultra']], (v) => act.quality(v)), pick('Text', 'text', [[1, 'Normal'], [1.15, 'Large'], [1.3, 'Largest']], () => act.textSize()),
      pick('Motion', 'calm', [[null, 'As my device'], [false, 'Full'], [true, 'Calm']], () => act.calm()), pick('Camera', 'camera', [['lively', 'Lively'], ['steady', 'Steady']]), pick('Bar speed', 'speed', [[1, '1×'], [2, '2×']]), pick('Marks over the Mute', 'marks', [[true, 'Show'], [false, 'Hide']]), navigator.vibrate ? pick('Vibration', 'haptics', [[true, 'On'], [false, 'Off']]) : null,
      document.fullscreenEnabled ? h('div', { class: 'opt' }, h('span', { class: 'lab' }, 'Full screen'), h('div', { class: 'seg' }, h('button', { type: 'button', onclick: () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); audio.ui('toggle'); } }, 'Switch'))) : null);
    el.dataset.title = 'Options'; open('options', el);
  }

  // ------------------------------------------------------------------ best voyages
  function best() {
    const when = (t) => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }), mine = [bestVoyages()].flat().filter((e) => e && Number.isFinite(e.score));
    const far = h('div', { class: 'far' }, h('p', { class: 'fine' }, 'Asking the other captains…'));
    const el = sheetPage('best', shut(), pageHead('Best voyages'), h('div', { class: 'two' }, h('section', null, h('h2', null, 'On this device'), mine.length ? h('ol', { class: 'scores' }, mine.slice(0, 10).map((e) => h('li', null, h('b', null, e.score.toLocaleString()), h('span', null, `${e.won ? 'Reached the end' : `Lost at ${e.at}`}, ${DIFFICULTY[e.difficulty]?.name.toLowerCase() || ''}`), h('small', null, [e.daily ? `Daily voyage of ${dayName(e.daily, { month: 'short', day: 'numeric', year: 'numeric' })}` : '', BELL_BY_ID[e.bell]?.name || '', e.when > 0 && !e.daily ? when(e.when) : ''].filter(Boolean).join(', '))))) : h('p', { class: 'fine' }, 'No voyages yet. The first one is always the best so far.')), h('section', null, h('h2', null, 'Everyone'), far)));
    el.dataset.title = 'Best voyages'; open('best', el, { wide: true });
    fetchScores().then((l) => { clear(far).append(l.length ? h('ol', { class: 'scores' }, l.slice(0, 10).map((e) => h('li', null, h('b', null, e.score.toLocaleString()), h('span', { class: 'ini' }, e.initials), h('small', null, `star ${e.level} of 10`)))) : h('p', { class: 'fine' }, 'Nobody has signed the list yet.')); }).catch((e) => { clear(far).append(h('p', { class: 'fine' }, e.message === 'busy' ? 'The list is busy just now. Try again in a minute.' : 'The shared list cannot be reached. Yours are safe here.')); });
  }

  // ------------------------------------------------------------------ overtones
  function overtoneRow(ids) { return ids.map((id) => { const o = OVERTONE_BY_ID[id]; return h('span', { role: 'listitem' }, h('button', { class: 'ot ' + o.rarity, type: 'button', 'aria-label': `${o.name}: ${o.text}`, html: rosette(o, 44), onclick: (e) => { if (e.detail) e.currentTarget.blur(); overtones(ids); } }, h('span', { class: 'ottip' }, h('b', null, o.name), o.text))); }); }
  function overtoneList(ids, pick) { return h('ul', { class: 'otlist' }, ids.map((id) => { const o = OVERTONE_BY_ID[id], body = [h('span', { class: 'fig', html: rosette(o, 64) }), h('span', { class: 'ottext' }, h('b', null, o.name), h('i', null, RARITY[o.rarity]), h('span', null, o.text))]; return h('li', null, pick ? h('button', { type: 'button', class: 'otpick', onclick: () => pick(id) }, body) : h('div', { class: 'otpick' }, body)); })); }
  function overtones(ids) { const el = sheetPage('overtones', shut(), pageHead('Your overtones', 'What the bell has learned so far.'), ids.length ? overtoneList(ids) : h('p', { class: 'fine' }, 'None yet. Every star you rekindle teaches it one.')); el.dataset.title = 'Your overtones'; open('overtones', el); }

  /** Who has joined the choir, for the pages with no room to name them. */
  function choir(ids) {
    const row = (id) => { const c = CHOIR.find((q) => q.id === id); return h('li', null, h('div', { class: 'otpick only' }, h('span', { class: 'ottext' }, h('b', null, c.name), h('i', null, c.title), h('span', null, c.text)))); };
    const el = sheetPage('overtones', shut(), pageHead('Your choir', 'Everybody who sings with you on this voyage.'), h('ul', { class: 'otlist' }, ids.map(row))); el.dataset.title = 'Your choir'; open('overtones', el);
  }

  // ------------------------------------------------------------------ pause
  function pause({ run, battle, demo, unsaved }) {
    const el = sheetPage('pause', pageHead('Paused', run ? `${voyageName(run, DIFFICULTY[run.difficulty].name)}, chart ${run.seed}` : null), unsaved && !demo ? h('p', { class: 'fine warnline' }, 'This browser will not keep your voyage after you close the page.') : null, h('div', { class: 'stack' }, press('Go on', () => close('pause'), 'main', { 'data-first': true }), press('How to play', howTo), run?.overtones.length ? press('Your overtones', () => overtones(run.overtones)) : null, press('Options', options), demo ? press('Stop watching', () => { closeAll(); act.quit(); }) : press(unsaved ? 'Leave' : 'Save and leave', () => { closeAll(); act.quit(); }), !demo && run ? press('Abandon this voyage', () => confirm('Abandon this voyage?', 'It cannot be picked up again. The score so far still counts.', 'Abandon it', () => { closeAll(); act.abandon(); }), 'quiet') : null));
    el.dataset.title = 'Paused'; open('pause', el, { onClose: () => act.unpause() });
  }
  function confirm(t, d, yes, fn) { const el = sheetPage('confirm', pageHead(t), h('p', null, d), h('div', { class: 'row end' }, press('No', () => close('confirm'), '', { 'data-first': true }), press(yes, fn, 'danger'))); el.dataset.title = t; open('confirm', el); }

  // ------------------------------------------------------------------ the chart
  function chart(run, nodes, cb) {
    let sel = null, shown = null; const left = toGo(run), info = h('div', { class: 'info', 'aria-live': 'polite', onscroll: () => more() }), go = h('button', { class: 'ringer sail', type: 'button', html: sealSvg(), onclick: (e) => { if (e.detail) go.blur(); if (sel) cb.go(sel); } }, h('span', { class: 'ringword' }, 'Set sail'));
    const pins = h('div', { class: 'pins', role: 'group', 'aria-label': 'Stars you can reach' }), map = new Map(), spots = [], reach = new Set(nodes.map((n) => n.id)), ahead = roadsAhead(run);
    const order = nodes.slice().sort((a, b) => a.y - b.y || a.x - b.x);
    for (const n of order) {
      const b = h('button', { class: `pin ${n.kind}${n.swallowed ? ' dead' : ''}`, type: 'button', 'aria-label': `${n.name}, ${NODE_KINDS[n.kind].name}${n.swallowed ? ', swallowed by the Silence' : ''}${SKIES[n.sky] ? `. ${SKIES[n.sky].name}: ${SKIES[n.sky].text}` : ''}`, onclick: (e) => { if (sel === n.id && !e.detail) { cb.go(n.id); return; } choose(n.id); if (e.detail) b.blur(); }, ondblclick: () => cb.go(n.id), onpointerenter: () => { cb.hover(n.id); describe(n.id); audio.ui('hover'); }, onpointerleave: () => { cb.hover(sel); describe(sel); }, onfocus: () => { if (byKeys()) { cb.hover(n.id); describe(n.id); } }, onblur: () => { if (byKeys()) { cb.hover(sel); describe(sel); } } }, h('span', { class: 'pring', 'aria-hidden': 'true' }), h('span', { class: 'pname' }, n.name, h('small', null, NODE_KINDS[n.kind].name)));
      pins.append(b); map.set(n.id, b);
    }
    function choose(id) { sel = id; for (const [k, b] of map) b.classList.toggle('sel', k === id); if (id) { audio.ui('select'); cb.hover(id); describe(id); } }
    /** A lower edge that fades says there is more to read. */
    const more = () => info.classList.toggle('more', info.scrollHeight - info.clientHeight - info.scrollTop > 3);
    /** Why there is no way to a star, if there is none. */
    const roadless = (n) => (reach.has(n.id) || n.id === run.at || n.visited ? '' : ahead.has(n.id) ? 'No road from here yet.' : 'No road leads there any more.');
    function describe(id) {
      const n = id && run.nodes.find((q) => q.id === id); clear(info); info.scrollTop = 0; shown = n ? id : null;
      go.disabled = !sel || !!shown && !reach.has(shown);         // the seal never sails anywhere but to a star the words are about
      tell(n); more();
    }
    function tell(n) {
      const id = n?.id;
      if (!n) { const at = run.nodes.find((q) => q.id === run.at); info.append(h('h2', null, run.jumps ? 'Where next?' : 'Wake the Unsung'), h('p', null, run.jumps ? `You are at ${at.name}. Choose a star that a road leads to.` : 'It has silenced the stars. Cross the chart to it, and stay ahead of the white: stars it swallows come back harder. Choose your first star.')); return; }
      const can = reach.has(id), v = n.voice && CHOIR.find((c) => c.id === n.voice), p = can ? silencePreview(run, id) : null, lost = p ? p.swallows.map((q) => run.nodes.find((z) => z.id === q)?.name).filter(Boolean) : [];
      const said = n.lit && n.kind !== 'cradle' ? 'You lit this one. It is still singing.' : n.kind === 'cradle' ? n.text : v ? `${NODE_KINDS.choir.text} ${v.text}` : NODE_KINDS[n.kind].text, no = roadless(n);
      const worse = n.kind === 'foundry' || n.kind === 'drift' ? 'The Silence has been here, but the place still stands.' : n.kind === 'mute' ? 'The Silence left something worse behind here. What you learn from it is rarer, too.' : 'The Silence left something worse behind here.';
      // What the choice costs comes before what the place is like: on a small page only the first lines are in sight.
      info.append(...[h('h2', null, n.name), h('p', { class: 'kind' }, NODE_KINDS[n.kind].name + (n.lit ? ', rekindled' : n.swallowed ? ', swallowed' : '')), no ? h('p', { class: 'noroad' }, no) : null,
        lost.length ? h('p', { class: 'fine price' }, `Go here, and the Silence takes ${lost.length > 2 ? `${lost.slice(0, 2).join(', ')} and ${word(lost.length - 2)} more` : lost.join(' and ')}.`) : null,
        SKIES[n.sky] && !n.lit && !n.visited ? h('p', { class: 'skyline', html: icon('sky-' + n.sky) }, h('span', null, h('b', null, SKIES[n.sky].name + '. '), SKIES[n.sky].text)) : null,
        h('p', null, said), n.swallowed && !n.lit ? h('p', { class: 'warn' }, worse) : null].filter(Boolean));
    }
    const hull = h('div', { class: 'cstat' }, h('b', null, 'Hull'), h('em', null, String(run.hull), h('small', null, ` of ${run.hullMax}`)), h('span', { class: 'bar' }, h('i', { style: { width: run.hull / run.hullMax * 100 + '%' } })));
    const voices = h('div', { class: 'cstat' }, h('b', null, 'Choir'), h('em', { class: run.voices.length ? 'who' : '' }, run.voices.length ? run.voices.map((v) => CHOIR.find((c) => c.id === v).name.split(' ').pop()).join(', ') : ['nobody', h('span', { class: 'yet' }, ' yet')]),
      run.voices.length ? h('button', { type: 'button', class: 'howmany', 'aria-label': `${plural(run.voices.length, 'voice')}. See who sings with you`, onclick: () => choir(run.voices) }, String(run.voices.length)) : null);
    const strip = h('div', { class: 'staffsheet strip' + (nodes.some((n) => SKIES[n.sky] && !n.lit) ? ' skied' : '') }, h('div', { class: 'cstats' }, hull, voices, h('div', { class: 'cstat' }, h('b', null, 'Score'), h('em', null, run.score.toLocaleString()))), info, run.overtones.length ? h('div', { class: 'ots onpage', role: 'list', 'aria-label': 'Your overtones' }, overtoneRow(run.overtones)) : null); vellum(strip, { corners: false, bleed: 9, rough: 3.400, seed: 44 });
    const el = h('main', { class: 'chartpage' }, h('header', { class: 'charthead' }, h('button', { class: 'plain pause', type: 'button', 'aria-label': 'Pause', html: icon('pause'), onclick: () => act.pause() }), h('div', null, h('h1', { class: 'where' }, 'The chart'), h('p', { class: 'foes' }, left > 1 ? `${cap(word(left))} jumps to the Unsung` : left === 1 ? 'One jump to the Unsung' : 'The end of every road'))), pins, h('div', { class: 'dock' }, strip, go));
    mount('chart', el); describe(null); if (nodes.length === 1) choose(nodes[0].id);
    return { el, map, choose, get selected() { return sel; }, /** Where the seal would sail to now, or null while it is grey. */ get bound() { return go.disabled ? null : sel; }, strip, hoverNode: (id) => describe(id || sel), step(d) { const i = order.findIndex((n) => n.id === sel); choose(order[(i + d + order.length) % order.length].id); const b = map.get(sel); if (byKeys()) b.focus({ preventScroll: true }); },
      place(f) {
        const W = innerWidth; spots.length = 0; for (const [id, b] of map) spots.push(b, f(id));           // read everything first, then write
        for (let i = 0; i < spots.length; i += 2) { const b = spots[i], p = spots[i + 1], key = !p || p.behind ? '' : `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; if (b._at === key) continue; b._at = key; b.style.visibility = key ? '' : 'hidden'; if (key) { b.style.transform = key; b.classList.toggle('leftward', p.x > W - 190); } }
      } };
  }

  // ------------------------------------------------------------------ reward
  function otCard(o, i, fn) { const b = h('button', { class: `otcard ${o.rarity}`, type: 'button', style: { '--i': i }, 'data-first': i === 0, onclick: () => fn(o.id), onpointerenter: () => audio.ui('hover') }, h('span', { class: 'otin' }, h('span', { class: 'fig', html: rosette(o, 180) }), h('span', { class: 'words' }, h('b', null, o.name), h('i', null, RARITY[o.rarity]), h('span', { class: 'does' }, o.text)))); vellum(b, { rough: 2.600, bleed: 9, corners: false, seed: 300 + i * 17 }); return b; }
  function reward({ run, res, choices, from, take }) {
    const star = run.nodes.find((n) => n.id === run.at), kin = res?.how === 'kindle', head = from === 'foundry' ? ['The metal is ready', 'Choose what to cast.'] : from === 'drift' ? ['Something learned', 'Choose one to keep.'] : [kin ? `${star.name} ${/Brothers/.test(star.name) ? 'sing' : 'sings'} again` : `The sky is clear at ${star.name}`, kin ? 'It lends you a full breath for the next battle.' : res?.mended ? `You had time to mend ${res.mended} hull.` : 'The star will do the rest by itself.'];
    const tally = res?.parts ? h('dl', { class: 'tally' }, res.parts.filter((p) => p.score).map((p, i) => h('div', { style: { '--i': i } }, h('dt', null, p.label + (p.n > 1 ? ` × ${p.n}` : '')), h('dd', null, `+${p.score}`))), h('div', { class: 'sum', style: { '--i': res.parts.length } }, h('dt', null, res.mul !== 1 ? `Together, × ${res.mul}` : 'Together'), h('dd', null, `+${res.score}`))) : null;
    const news = deedLines(), voice = res?.voice ? h('div', { class: 'newvoice' }, h('p', { class: 'nv' }, `${res.voice.name}, ${res.voice.title}, joins the choir.`), h('p', null, res.voice.text)) : null; let done = false;
    const pick = (id) => { if (done) return; done = true; const i = choices.findIndex((c) => c.id === id); $$('.otcard', el).forEach((c, k) => c.classList.add(k === i ? 'taken' : 'left')); audio.ui(id ? 'take' : 'back'); say(id ? `${OVERTONE_BY_ID[id].name} taken.` : 'Nothing taken.'); setTimeout(() => take(id), isCalm() ? 150 : 720); };
    const el = h('main', { class: 'rewardpage' }, h('div', { class: 'scroller' }, h('header', { class: 'nighthead' }, h('h1', null, head[0]), h('p', null, head[1]), voice, tally, news), h('h2', { class: 'choosetitle' }, 'Choose an overtone', h('small', null, 'yours for the whole voyage')), h('div', { class: 'otcards' }, choices.map((o, i) => otCard(o, i, pick))), h('div', { class: 'row mid' }, press(run.hull < run.hullMax ? 'Take none, and mend 1 hull' : 'Take none', () => pick(null), 'night'), run.overtones.length ? press('See what you have', () => overtones(run.overtones), 'night') : null)));
    mount('reward', el); el._pick = pick; return el;
  }

  // ------------------------------------------------------------------ the drift
  function encounter({ enc, run, choose, done }) {
    const first = enc.body.trim(), art = h('div', { class: 'art', html: vignette(enc.id) }), body = h('div', { class: 'story' }, h('p', { class: 'first', html: dropCap(first[0], enc.id.length) + first.slice(1) }));
    const list = h('div', { class: 'choices' }, enc.choices.map((c, i) => h('button', { type: 'button', class: 'way', disabled: c.disabled, 'data-first': i === 0, onclick: () => pick(c.id) }, h('b', null, c.text), h('span', null, c.disabled ? c.why : c.outcome))));
    const el = h('main', { class: 'storypage' }, sheetPage('encounter', art, h('h1', null, enc.title), body, list)); mount('encounter', el);
    function pick(id) {
      const i = enc.choices.findIndex((c) => c.id === id), r = choose(id); if (!r) return; act.turned?.(); audio.ui(/Mend/.test(enc.choices[i].outcome) ? 'mend' : 'select');
      clear(list).append(h('p', { class: 'after' }, r.text), h('p', { class: 'outcome' }, enc.choices[i].outcome, r.lost ? ` You gave up ${r.lost.name}.` : ''), h('div', { class: 'row end' }, press(r.choices.length ? 'Choose an overtone' : 'Sail on', () => done(r), 'main', { 'data-first': true }))); say(r.text); if (byKeys()) $('button', list)?.focus();
    }
    el._pick = pick; el._done = () => $('button', list)?.click(); return el;
  }

  // ------------------------------------------------------------------ the foundry
  function foundry({ run, opts, use, leave, swallowed }) {
    const pic = { mend: 'mend', temper: 'hull', recast: 'chord', linger: 'rest' };
    const list = h('div', { class: 'choices' }, opts.map((o, i) => h('button', { type: 'button', class: 'way withic', disabled: o.disabled, 'data-first': i === 0, onclick: () => pick(o.id) }, h('span', { class: 'wi', html: icon(pic[o.id]) }), h('b', null, o.title), h('span', null, o.disabled ? o.why : o.text))));
    const node = run.nodes.find((n) => n.id === run.at), body = h('p', { class: 'lede' }, swallowed ? 'The fires are out, but someone left the tools in order, and the metal remembers how to be warm.' : 'Warm brick, wet sand, and a kettle on. They look your ship over without a word, then roll up their sleeves.'), ol = h('div');
    const el = h('main', { class: 'storypage' }, sheetPage('foundry', h('div', { class: 'art', html: foundryArt() }), h('h1', null, node.name), h('p', { class: 'fine' }, `Hull ${run.hull} of ${run.hullMax}. You may ask for one thing.`), body, list, ol, h('div', { class: 'row end' }, press('Leave it be', leave, 'quiet')))); mount('foundry', el);
    function pick(id, what) { if (id === 'recast' && !what) { audio.ui('open'); body.textContent = 'Which one goes into the fire?'; list.hidden = true; ol.replaceChildren(overtoneList(run.overtones, (q) => pick('recast', q)), press('Keep them all', () => { list.hidden = false; ol.replaceChildren(); body.textContent = 'Something else, then.'; }, 'quiet')); if (byKeys()) $('button', ol).focus(); return; } audio.ui(id === 'recast' ? 'foundry' : 'mend'); use(what ? { id, overtone: what } : id); }
    el._pick = pick; return el;
  }

  // ------------------------------------------------------------------ endings
  function end({ sum, best: b, submit, again, home, abandoned, daily, hear: tune }) {
    const won = sum.won, t = won ? 'The Unsung sings' : abandoned ? 'The voyage ends here' : 'The bell is quiet', lines = won ? 'It was never cruel. It only wanted somebody to begin. All along the road behind you the stars pick up the tune, and in the Cradle everyone goes outside to listen.' : abandoned ? 'You turn the ship for home. The stars you lit are still lit.' : `The last ring went out from ${sum.at} and did not come back. But ${sum.stars ? `${word(sum.stars)} star${sum.stars > 1 ? 's are' : ' is'} singing that ${sum.stars > 1 ? 'were' : 'was'} not singing before` : 'someone heard it, and has gone to find a rope and a hammer'}.`;
    const stat = (n, l) => h('div', null, h('b', null, String(n)), h('span', null, l)), id = newSubmission();
    const ini = h('input', { id: 'initials', type: 'text', maxlength: 4, autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', value: settings.initials || '', 'aria-describedby': 'inimsg' }), msg = h('p', { id: 'inimsg', class: 'fine', role: 'status' }, 'One to four letters, for the shared list.');
    const form = h('form', { class: 'sign', onsubmit: async (e) => { e.preventDefault(); if (form._busy) return; form._busy = true; go.disabled = true; msg.textContent = 'Sending…'; const r = await postScore({ initials: ini.value, score: sum.score, level: sum.level, submissionId: id }); msg.textContent = r.text; form._busy = false; if (r.ok) { set('initials', ini.value.toUpperCase().slice(0, 4)); audio.ui('seal'); ini.disabled = true; go.querySelector('span').textContent = 'Signed'; } else go.disabled = false; } }, h('label', { for: 'initials' }, 'Sign the list'), ini), go = h('button', { class: 'press', type: 'submit' }, h('span', null, 'Sign')); form.append(go, msg);
    const big = h('b', { 'aria-label': sum.score.toLocaleString() }, won && !isCalm() ? '0' : sum.score.toLocaleString()), lit = h('div', { class: 'litrow', 'aria-hidden': 'true' }, won ? Array.from({ length: Math.min(12, sum.stars) }, () => h('i', { html: icon('star') })) : null);
    const kids = [h('p', { class: 'bigscore' }, h('span', null, 'Score'), big, b && b.place === 0 && b.list?.length > 1 ? h('i', null, 'Your best yet') : null), h('div', { class: 'stats' }, stat(sum.stars, sum.stars === 1 ? 'star lit' : 'stars lit'), stat(sum.kills, sum.kills === 1 ? 'Mute unfolded' : 'Mutes unfolded'), stat(sum.chords[2] + sum.chords[3] + sum.chords[4] + sum.chords[5], 'chords'), stat(sum.bars, 'bars rung')), deedLines(), sum.overtones.length ? h('div', { class: 'ots onpage', role: 'list', 'aria-label': 'Your overtones' }, overtoneRow(sum.overtones.map((o) => o.id))) : null, tune ? h('div', { class: 'hearrow' }, h('button', { type: 'button', class: 'hear', html: icon('play'), onclick: (e) => { if (e.detail) e.currentTarget.blur(); hear(tune); } }, h('span', null, h('b', null, 'Hear your voyage'), h('small', null, 'The bars you rang, played back as one tune')))) : null, sum.score > 0 && submit ? form : null, h('p', { class: 'fine' }, `${voyageName(sum, sum.difficultyName)}, chart ${sum.seed}.${daily?.best > sum.score ? ` Your best that day is ${daily.best.toLocaleString()}.` : ''}${daily?.streak > 1 ? ` ${inARow(daily.streak)}.` : ''}`)];
    // The two ways on stay at the foot of the sheet, whatever else has to be scrolled.
    const foot = h('div', { class: 'leaffoot row end' }, press('Title page', home), press(daily?.open ? 'Sail it again' : 'Sail again', again, 'main')), leaf = (...k) => { const s = sheetPage(...k); s.append(foot); return s; };
    // Whoever arrives by keyboard lands on the heading: nothing here should happen by leaning on a key.
    const heading = (e) => { const q = e.querySelector('h1'); q.tabIndex = -1; q.dataset.first = 'true'; return e; };
    const el = won ? h('main', { class: 'storypage endpage won' }, heading(h('header', { class: 'finale' }, h('h1', null, t), h('p', null, lines), lit)), leaf('end won', ...kids)) : h('main', { class: 'storypage endpage' }, heading(leaf('end lost', pageHead(t), h('p', { class: 'lede' }, lines), ...kids)));
    if (won) { // the stars you lit answer one at a time, and the score climbs with them
      const stars = [...lit.children], n = Math.max(1, stars.length), step = isCalm() ? 0 : 230, t0 = performance.now() + (isCalm() ? 0 : 1100);
      stars.forEach((e, i) => setTimeout(() => { if (!el.isConnected) return; e.classList.add('on'); if (!isCalm() && current === 'end') audio.event({ t: 'chime', id: i, x: (i - n / 2) * 9 }); }, step ? 1100 + i * step : 0));
      if (step) { const run = () => { if (!el.isConnected) return; const k = clamp((performance.now() - t0) / (n * step + 500)); big.textContent = Math.round(sum.score * (1 - (1 - k) ** 2)).toLocaleString(); if (k < 1) requestAnimationFrame(run); }; requestAnimationFrame(run); }
    }
    mount('end', el); return el;
  }

  // ------------------------------------------------------------------ passing words
  const ann = h('div', { class: 'announce', 'aria-hidden': 'true' }); root.append(ann);
  /** A title that comes up over the sky and goes away by itself. */
  function announce(big, small, ms = 2600, grand = false) { ann.classList.toggle('grand', grand); ann.replaceChildren(h('b', null, big), small ? h('span', null, small) : null); say(`${big}. ${small || ''}`); flash(ann, 'on', ms); ann.style.setProperty('--ms', ms + 'ms'); }
  const ribbon = h('div', { class: 'ribbon', hidden: true }, h('span', null, 'Watching the ship play itself'), h('button', { type: 'button', class: 'press night', onclick: () => act.quit() }, h('span', null, 'Stop watching'))); root.append(ribbon);
  const skipper = h('button', { type: 'button', class: 'press night skipper', hidden: true }, h('span', null, 'Skip')); root.append(skipper);

  /** A line that stays a while at the top, for something worth knowing that needs no answer. */
  function notice(t) { const n = h('div', { class: 'notice', role: 'status' }, h('span', null, t), h('button', { type: 'button', class: 'press night small', onclick: () => n.remove() }, h('span', null, 'All right'))); root.querySelector('.notice')?.remove(); root.append(n); setTimeout(() => n.remove(), 12000); }

  // Deeds come up one at a time in a corner, never take a press meant for something else, and wait while there is anything to follow.
  const slip = h('div', { class: 'deed', 'aria-hidden': 'true' }), told = h('div', { class: 'sr', role: 'status', 'aria-live': 'polite' }), waiting = []; root.append(slip, told); let held = true, showing = 0;
  function nextDeed() {
    if (held || showing || !waiting.length) return; const d = waiting.shift(); slip.replaceChildren(h('span', { class: 'dseal', html: icon('star') }), h('span', null, h('small', null, 'New in the ledger'), h('b', null, d.name), h('span', null, d.text)));
    slip.classList.add('on'); told.textContent = `New in the ledger: ${d.name}. ${d.text}`; audio.ui('deed'); showing = setTimeout(() => { slip.classList.remove('on'); showing = setTimeout(() => { showing = 0; nextDeed(); }, 500); }, 5200);
  }
  /** The deeds nobody has been told of yet, as lines on a page that has room for them; the slip in the corner then has nothing left to say. */
  function deedLines() {
    const list = waiting.splice(0); if (!list.length) return null; told.textContent = list.map((d) => `New in the ledger: ${d.name}. ${d.text}`).join(' ');
    return h('ul', { class: 'newdeeds', 'aria-label': 'New in the ledger' }, list.map((d) => h('li', null, h('span', { class: 'dseal', html: icon('star') }), h('span', null, h('b', null, d.name), ' ', d.text))));
  }
  /** Newly earned deeds, as the ledger gives them. */
  function deeds(list) { for (const d of list || []) if (d?.name) waiting.push(d); nextDeed(); }
  /** Hold them back while there is something to follow or to read. */
  function holdDeeds(on) { held = on; if (on && showing) { clearTimeout(showing); showing = 0; slip.classList.remove('on'); } else if (!on) setTimeout(nextDeed, 900); }

  return { deeds, holdDeeds, hear, ledger, dailyVoyage, notice, mount, show, open, close, closeAll, title, newVoyage, howTo, options, best, overtones, overtoneRow, pause, confirm, chart, reward, encounter, foundry, end, announce, sheetPage, press,
    unannounce() { ann.classList.remove('on'); }, demo(on) { ribbon.hidden = !on; }, skipper(fn) { skipper.hidden = !fn; skipper.onclick = fn ? (e) => { e.stopPropagation(); fn(); } : null; }, get current() { return current; }, get modal() { return modals.length ? modals[modals.length - 1].name : null; }, get screens() { return screens; } };
}
