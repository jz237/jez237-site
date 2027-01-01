// The words of the morning after. While the ship drifts they come and go by themselves, two hollows at a time; afterwards the same account stands still, for as long as you want to read it.
import { h, flag, num, LANTERN } from './dom.js';
import { SECOND, WARDEN, GUEST, withGuest } from './lore.js';
import { hue } from './emblem.js';
// When each part begins, in seconds. pair: how long two hollows stay. last and end move up when there are no second natures to name
export const SPAN = { title: 7.4, names: 19, pair: 5, sum: 44.2, natures: 50, wardens: 55.4, last: 67.6, end: 77.5 };
const FULL = { ...SPAN }, GAP = 5.4;
// The short morning after a night: its name, the descents one after another, then what the last guest made of the sky
export const NIGHT = { title: .8, way: 5, last: 17.2, end: 24 }, NTH = ['First', 'Second', 'Third', 'Last'];
// One line for each warden, now that nobody has to fear it
const EPITAPH = {
  carillon: 'It rang the hours for no one. The valley keeps them now.', precentor: 'It led a drowned choir. The water sings by itself today.', auger: 'It dug for nine thousand years and never once looked up.', organ: 'Every pipe held a breath. You let them all go.', unlit: 'It drank the light because it was cold.',
  escapement: 'It counted every moment except this one.', gardener: 'It planted in the dark, and hoped.', tempest: 'Even the storm kept one quiet place inside.', other: 'It knew the way as well as you did. It let you go first.', firstsinger: 'It asked, and it waited. You came all this way to answer.',
  oldyear: 'It stayed up to see the new one in. Then it went home.', engine: 'It kept to its timetable for nine thousand years. Today it is allowed to be late.',
  housekeeper: 'It took the sheets off by itself. It wanted to see the windows.', layfigure: 'It put the last piece where it belonged and sat down beside it.',
  nocturne: 'She kept her children out of the light. Now they fly in it.'
};
const LAST = ['It was never asleep.', 'It was listening for someone who would come all this way to ask.', 'It is morning. You can put the lamp out now.'];
const long = t => { const m = Math.round(t / 60), q = Math.floor(m / 60); return m < 1 ? 'Under a minute' : q ? `${q} h ${m % 60} min` : `${m} min`; };
export function createEnding(G, { flyOn, account, choosing }) {
  let el = null, cues = [], next = 0, hint = null, A = null, call = null, bar = null; const cards = [];
  const facts = a => [['Time in the dark', long(a.time)], ['Chimes woken', num(a.hollows.reduce((n, L) => n + (L.woken ? L.chimes.length : 0), 0))], ['Wisps carried out', a.wisps ? num(a.wisps) : 'None yet'], ['Machines silenced', num(a.machines)], ['Times the lamp was relit', a.falls ? num(a.falls) : 'None'], ['Second natures', `${a.natures.length} of ${Object.keys(SECOND).length}`]];
  // What the last hollow and the climb have earned. Nobody has told of it before this page
  const earned = () => { const F = G.feats?.flight.map(id => G.feats.list.find(f => f.id === id)).filter(Boolean) || []; return F.length ? [h('h3', {}, F.length > 1 ? `${F.length} achievements` : 'An achievement'), h('p.naturelist.earned', {}, F.sort((a, b) => b.pts - a.pts).map(f => f.name).join(', '))] : null; };
  const place = (L, i) => h('section.wokenplace' + (L.woken ? '' : '.asleep'), { style: `--g:${hue(L.glow, .34)}` }, h('p.over', {}, L.sub), h('h2', {}, L.name), L.woken ? h('ul', {}, L.chimes.map((c, k) => h('li', { style: `--i:${k}` }, c))) : h('p.not', {}, 'Not yet woken'));
  const keeper = L => h('div', { style: `--g:${hue(L.glow, .34)}` }, h('dt', {}, WARDEN[L.warden]?.[0] || ''), h('dd', {}, EPITAPH[L.warden] || ''));
  // ---- the cards that pass over the picture. Each is added when its moment comes, so a screen reader hears it then
  // Only the ten of the way down pass by, each under its own bell; a side door that was opened stands with them on the page afterwards
  function lay(a) {
    a = { ...a, ten: a.hollows.filter(L => !L.aside) }; const T = SPAN, C = [], add = (from, to, make) => C.push({ from, to, make }), shift = a.natures.length ? 0 : GAP; Object.assign(SPAN, FULL); T.wardens -= shift; T.last -= shift; T.end -= shift; add(T.title, T.names - 1, () => h('h1.spoken', {}, 'Lanternfall'));
    for (let i = 0; i < a.ten.length; i++) { const at = T.names + Math.floor(i / 2) * T.pair + (i % 2) * T.pair * .5, end = T.names + Math.floor(i / 2) * T.pair + T.pair - .4 + (i % 2) * .15; add(at, end, () => h('div.passing.' + (i % 2 ? 'low' : 'high'), {}, place(a.ten[i], i))); }
    if (!G.demo || a.time) add(T.sum, T.natures - .5, () => h('div.passing.mid.sums', {}, h('h2', {}, 'What you carried up'), h('dl', {}, facts(a).slice(0, 5).map(([k, v], i) => h('div', { style: `--i:${i}` }, h('dt', {}, k), h('dd', {}, v))))));
    if (a.natures.length) add(T.natures, T.wardens - .5, () => h('div.passing.mid.natures', {}, h('h2', {}, 'Second natures'), h('ul', {}, a.natures.map((id, i) => h('li', { style: `--i:${i}` }, SECOND[id][0])))));
    const half = Math.ceil(a.ten.length / 2), page = (T.last - T.wardens) / 2; for (const p of [0, 1]) add(T.wardens + p * page, T.wardens + (p + 1) * page - .5, () => h('div.passing.mid.keepers', {}, h('h2', {}, p ? 'And those below them' : 'Those who kept the dark'), h('dl', {}, a.ten.slice(p * half, (p + 1) * half).filter(L => L.woken).map(keeper))));
    LAST.forEach((s, i) => add(T.last + [0, 1.9, 5][i], T.end + 9, () => h('p.lastline.l' + i, {}, s))); return C.sort((p, q) => p.from - q.from);
  }
  const drop = c => { c.el.classList.remove('in'); c.el.classList.add('gone'); const e = c.el; setTimeout(() => e.remove(), 1100); };
  function clean() { for (const c of cards) c.el?.remove(); cards.length = 0; next = 0; }
  const touching = () => G.input.touch.active || G.input.device === 'touch', say = demo => demo ? '' /* the line of ui/watch.js stands there */ : touching() ? 'Drag to steer. Tap to go on.' : 'Steer if you like, or let the ship drift. Enter goes on.';
  const api = {
    begin(a, demo) { A = a; clean(); cues = lay(a); if (hint) { hint.textContent = say(demo); flag(hint, 'on', false); } },
    // { guest, lines: [{ host, guest }], title }
    night({ guest, lines, title }, demo) {
      clean(); const n = lines.length, each = (NIGHT.last - .4 - NIGHT.way) / Math.max(1, n), L = GUEST[guest] || {}, of = { 2: 'two', 4: 'four' }[n] || n, name = id => G.hollows.find(q => q.id === id); cues = [{ from: NIGHT.title, to: NIGHT.way - .3, make: () => h('div.passing.mid', {}, h('h2', {}, title)) }];
      lines.forEach((l, i) => { const H = name(l.host); cues.push({ from: NIGHT.way + i * each, to: Math.min(NIGHT.last - .3, NIGHT.way + (i + 2) * each - .5), make: () => h('div.passing.' + (i % 2 ? 'low' : 'high'), {}, h('section.wokenplace', { style: `--g:${hue(H.palette.glow, .34)}` }, h('p.over', {}, `${i === n - 1 ? 'Last' : NTH[i]} of ${of}`), h('h2', {}, H.name), h('ul', {}, h('li', { style: '--i:0' }, withGuest(l.guest))))) }); });
      cues.push({ from: NIGHT.last, to: 1e9, make: () => h('div.passing.mid.nightword', {}, h('h2', {}, L.morning || 'Morning'), h('p', {}, L.say || '')) }); if (hint) { hint.textContent = say(demo); flag(hint, 'on', false); }
    },
    // Shows what belongs to second t. After a jump, only what is still on the screen at that moment
    at(t) {
      if (!el || choosing()) { if (bar) { if (t < bar._t) bar._t = t; flag(bar, 'on', t - (bar._t ??= t) < 7); } return; }
      if (hint) flag(hint, 'on', t > 2.3 && t < 7); while (next < cues.length && cues[next].from <= t) { const c = cues[next++]; if (c.to <= t) continue; c.el = c.make(); el.append(c.el); void c.el.offsetWidth; c.el.classList.add('in'); cards.push(c); } for (let i = cards.length - 1; i >= 0; i--) if (cards[i].to <= t) { drop(cards[i]); cards.splice(i, 1); }
    },
    // While you go on flying after the choices: one line that says how to come back
    flying(back) { call = back; bar?.remove(); bar = h('div.homeward', {}, h('button', { type: 'button', onclick: () => { const f = call; api.close(); f?.(); } }, touching() ? 'Tap here when you have seen enough' : 'Escape or Enter when you have seen enough')); document.getElementById('ui').append(bar); void bar.offsetWidth; flag(bar, 'on', true); },
    close() { clean(); bar?.remove(); bar = null; call = null; },
    // The page itself. menu.js lends its building blocks
    screen({ item, hang, go }) {
      if (!choosing()) { hint = h('p.passhint', {}, say(G.demo)); el = h('section.screen.morning', { 'aria-label': 'The morning after', 'aria-live': 'polite' }, h('div.dusk', { 'aria-hidden': 'true' }), hint); return el; }
      el = null; const a = account(); return h('section.screen.side.morningafter', { 'aria-label': 'The morning after' }, h('div.shade'), h('div.side-in', {}, h('header.head', {}, h('h1', {}, 'The lantern comes home'), h('p.sub', {}, LAST[2])), hang(item('Fly on', flyOn, { first: true, note: 'The valley is yours' }), item('Fathoms', () => { G.quit(); go('fathoms'); }, { note: 'Down again, a little deeper every time' }), item('Title', () => G.quit(), { back: true }))),
        h('aside.account.scroll', { tabindex: 0, 'aria-label': 'Everything you woke and carried' }, earned(), h('dl.sumlist', {}, facts(a).map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v)))), h('h3', {}, 'What sings again'), h('div.places', {}, a.hollows.map(place)), a.natures.length ? [h('h3', {}, 'Second natures'), h('p.naturelist', {}, a.natures.map(id => SECOND[id][0]).join(', '))] : null, h('h3', {}, 'Those who kept the dark'), h('dl.keeplist', {}, a.hollows.filter(L => L.woken).map(keeper))));
    }
  };
  return api;
}
