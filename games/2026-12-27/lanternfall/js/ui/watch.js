// Watch: the page where any hollow can be chosen for the Lantern to fly by itself, the slim line at the foot while it does, and the short card between two hollows.
// Nothing seen here is the player's own: every module asks G.demo before it writes anything down. menu.js lends its building blocks and asks here what comes after a flight.
import { HOLLOWS, MAIN, opened } from '../world/levels.js'; import { VERSES } from '../game/verses.js'; import { HOSTS, descent, length } from '../game/night-deal.js';
import { h, flag, text, clock } from './dom.js';
import { DIFFICULTY, choice } from './settings.js';
import { slide, hue } from './emblem.js';
// The way down as one would fly it: each hollow, then the doors that lead off it
const WAY = MAIN.flatMap(m => [m, ...HOLLOWS.filter(q => q.aside && q.after === m.id)]).map(m => HOLLOWS.indexOf(m)), TWICE = WAY.filter(i => VERSES[HOLLOWS[i].id]), CARD = 6, STAY = 5, LAST = MAIN[MAIN.length - 1].id;
const tint = L => `--g:${hue(L.palette.glow)};--g2:${hue(L.palette.glow2)}`, relit = n => n ? `Relit ${n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times'}` : 'Never relit';
export function watchScreens(G, { item, head, backItem, sound, nav, today }) {
  const P = G.save.progress, S = G.save.settings; let at = -1, twice = false, how = 'one', on = false, held = false, back = false, stay = 0, over = null, sum = null, mx = -1, my = -1, stick = false;
  // ---- setting out. how: 'one' this hollow and then the next, 'all' the whole way down, 'night', 'fathoms', 'climb'. All of it is flown as a demo
  const set = k => { how = k; on = true; back = false; held = false; stay = STAY; drop(); }, second = i => twice && TWICE.includes(i);
  function fly(i, all) { set(all ? 'all' : 'one'); at = i; G.start('campaign', { index: i, demo: true, ...(!all && second(i) && { verse: true }), ...(all && HOLLOWS[i].id === LAST && { climb: true }) }); }
  const go = { one: () => fly(at), all: () => { sum = { time: 0, wisps: 0, falls: 0, machines: 0 }; fly(WAY[0], true); }, night: () => { set('night'); G.night.begin({ demo: true, known: HOSTS }); }, fathoms: () => { set('fathoms'); G.start('fathoms', { seed: today(), depth: 0, demo: true }); }, climb: () => { set('climb'); G.start('climb', { demo: true }); } };
  const after = () => { const L = how === 'one' && second(at) ? TWICE : WAY, k = L.indexOf(at) + 1; return how === 'all' && k >= L.length ? -1 : L[k % L.length]; }, last = () => G.state === 'finale';
  // Whatever would come next, at once
  function next() {
    if (last()) return; const r = G.run; if (!on) { how = 'one'; at = r.index || 0; twice = !!r.verse; } sound('ui-pick');
    if (G.mode === 'fathoms') { set('fathoms'); G.start('fathoms', { seed: r.seed, depth: (r.depth || 0) + 1, demo: true, carry: r.carry }); }
    else if (G.mode === 'night') { set('night'); const K = r.known, n = length(K), k = r.path.length; if (k < n - 1) { G.night.begin({ seed: r.seed, path: r.path + (r.seed >> k & 1), known: K, demo: true }); return; } const lines = Array.from({ length: n }, (_, i) => { const d = descent(r.seed, r.path.slice(0, i), K); return { host: d.host, guest: d.guest }; }); G.finale.begin({ replay: true, night: { guest: lines[n - 1].guest, lines, title: G.night.tonight(r.seed).title } }); }
    else if (G.mode === 'climb') { set(how); G.finale.begin(); } else { const i = after(); if (i < 0) { set('all'); G.start('climb', { demo: true }); } else fly(i, how === 'all'); }
  }
  function stop() { if (G.mode === 'campaign' && G.run) { at = G.run.index || 0; if (how !== 'all') twice = !!G.run.verse; } drop(); on = held = false; back = true; sound('ui-back'); G.quit(); }
  function hold(v = !held) { if (G.state === 'loading' || !live()) return; held = v; stay = STAY; sound('ui-move'); }
  // ---- the card between two hollows
  const card = h('div.watchcard', { role: 'status' }), between = v => document.documentElement.classList.toggle('between', v), drop = () => { over = null; flag(card, 'on', false); between(false); }, tally = s => { if (sum && s) { sum.time += s.time || 0; sum.wisps += s.wisps || 0; sum.falls += s.deaths || 0; sum.machines += s.kills || 0; } };
  function done(r) { // true: it is seen to
    if (!on) { set('one'); at = G.run.index || 0; twice = !!G.run.verse; } if (how === 'all') tally(r.stats); const L = G.level.spec, i = after(), N = HOLLOWS[i];
    card.style.cssText = tint(L); card.replaceChildren(h('p.over', {}, L.sub), h('h2', {}, L.name), h('p', {}, `Flown in ${clock(r.stats.time)}. ${relit(r.stats.deaths)}`), N ? h('p.then', {}, 'Next: ', N.name) : ''); over = { t: CARD }; stay = Math.max(stay, 2); flag(card, 'on', true); between(true); G.audio.music?.('victory', {}); return true;
  }
  G.events.on('level-start', ({ mode, opts }) => { if (!opts.demo) { on = false; sum = null; } else if (mode === 'climb') { if (how === 'all') tally(opts.result?.stats); } });
  // ---- the line at the foot
  const key = s => h('kbd', { 'aria-hidden': 'true' }, s), btn = (label, k, fn) => { const b = h('button', { type: 'button', onclick: e => { if (e.detail) b.blur(); fn(); } }, h('b', {}, label), key(k)); return b; };
  const words = h('p', {}, ''), bStop = btn('Stop', 'Esc', () => stop()), bHold = btn('Pause', 'Space', () => hold()), bNext = btn('Next', 'N', () => next()), bar = h('div.watchbar', { role: 'group', 'aria-label': 'The Lantern is flying itself' }, words, h('div', {}, bStop, bHold, bNext)), root = h('div.watching-over', {}, card, bar); document.getElementById('ui').append(root);
  const live = () => G.demo && G.state !== 'menu' && G.state !== 'boot', wake = () => { stay = Math.max(stay, STAY); };
  addEventListener('keydown', e => {
    if (!live() || e.ctrlKey || e.metaKey || e.altKey) return; const c = e.code, f = c === 'Escape' || c === 'Backspace' ? stop : c === 'Space' || c === 'KeyP' ? hold : c === 'ArrowRight' || c === 'KeyN' ? next : null; wake(); if (!f) return; e.preventDefault(); e.stopImmediatePropagation(); e._used = true; if (!e.repeat) f();
  }, true);
  addEventListener('pointerdown', () => { if (live()) wake(); }, true); addEventListener('pointermove', e => { const was = mx < 0 || e.clientX === mx && e.clientY === my; mx = e.clientX; my = e.clientY; if (!was && live()) wake(); }, { passive: true });
  function update(dt, hit) {
    const L = live(); flag(root, 'on', L); if (!L) { if (stay) { stay = 0; flag(bar, 'on', false); document.documentElement.classList.remove('unwatched'); } return; }
    if (hit) { if (hit.b) return stop(); if (hit.start) hold(); else if (hit.right || hit.r) return next(); else if (hit.a || hit.x || hit.y || hit.l) wake(); const a = G.input.pad?.axes.some(v => Math.abs(v) > .4); if (a && !stick) wake(); stick = a; }
    // `held` is the truth: a flight that stands still for another reason (nobody was looking at the page) goes on by itself
    if (held && G.state === 'play') G.pause(); else if (!held && G.state === 'paused') G.resume();
    if (over && !held && (over.t -= dt) <= 0) { const i = after(); fly(i < 0 ? WAY[0] : i, how === 'all'); return; }
    const load = G.state === 'loading', pad = G.input.device === 'pad'; if (load) stay = Math.max(stay, 4); else if (!held) stay = Math.max(.001, stay - dt); const s = held || stay > .01; if (!s && bar.contains(document.activeElement)) document.activeElement.blur();
    flag(bar, 'on', s); bar.inert = !s; flag(bar, 'held', held); document.documentElement.classList.toggle('unwatched', !s); text(words, held ? last() ? 'The morning waits' : 'The Lantern waits' : last() ? 'The morning' : 'The Lantern is flying itself'); text(bHold.firstChild, held ? 'Go on' : 'Pause'); bHold.disabled = load; bNext.hidden = last(); text(bStop.lastChild, pad ? 'B' : 'Esc'); text(bHold.lastChild, pad ? 'Start' : 'Space'); text(bNext.lastChild, pad ? 'RB' : 'N');
  }
  // ---- the page
  function page() {
    if (!HOLLOWS[at]) at = Math.min(Math.max(1, P.unlocked), MAIN.length) - 1; const name = h('div'), verse = h('div.watchverse'), pane = h('span.wpane'), first = k => how === k, start = h('button.descend', { type: 'button', 'data-nav': true, 'data-first': first('one'), onclick: () => { sound('ui-pick'); go.one(); } }, 'Watch this hollow'), pick = h('div.watchpick', {}, pane, h('div.watchname', {}, name, start));
    const panes = WAY.map(i => { const L = HOLLOWS[i], o = opened(P, L); return h('button.slip', { type: 'button', 'data-nav': true, style: tint(L), title: L.name, 'aria-label': `${L.sub}, ${L.name}${o ? '' : ', not yet opened to you'}`, onclick: e => { if (i === at) { sound('ui-pick'); go.one(); return; } at = i; sound('ui-move'); show(); if (!e.detail) nav.focus(start, true); } }, h('span.pane', { html: slide(L.id) }), h('i' + (o ? '' : '.dark'))); });
    const verses = () => { const two = TWICE.includes(at), c = choice('Verse', two ? [[false, 'First'], [true, 'Second']] : [[false, 'First']], () => two && twice, v => { twice = v; sound('ui-move'); show(true); }, v => two ? '' : 'Only the ten hollows of the way down have a second'); if (!two) c._adjust = () => { }; return c; };
    let row = null; function show(same) {
      const L = HOLLOWS[at], v = second(at); panes.forEach((b, k) => { flag(b, 'on', WAY[k] === at); b.setAttribute('aria-pressed', WAY[k] === at); }); pick.style.cssText = tint(L); pane.replaceChildren(h('span.pane', { html: slide(L.id) }));
      name.replaceChildren(h('p.over', {}, L.sub + (v ? ', second verse' : '')), h('h2', {}, L.name), h('p.line', {}, v ? VERSES[L.id].line : L.line), opened(P, L) ? '' : h('p.dark', {}, h('i.dark'), 'Not yet opened to you')); if (!same || !row) { row = verses(); verse.replaceChildren(row); } const b = panes[WAY.indexOf(at)], R = b.parentNode; if (R?.clientWidth) R.scrollTo?.({ left: b.offsetLeft - R.offsetLeft - R.clientWidth / 2 + b.offsetWidth / 2 });
    }
    const way = (k, label, note) => h('button.wayrow' + (k === 'climb' ? '.tell' : ''), { type: 'button', 'data-nav': true, 'data-first': first(k), onclick: () => { sound('ui-pick'); go[k](); } }, h('b', {}, label), h('span', {}, note));
    const el = h('section.screen.sheet.watchpage', { 'aria-label': 'Watch' }, head('Watch', 'The Lantern flies itself and you look on. Nothing seen here counts as your own.'), h('div.scroll', {}, h('div.slips', { role: 'group', 'aria-label': 'Hollows' }, panes), h('div.watchgrid', {}, pick, h('div.ways', { role: 'group', 'aria-label': 'Longer ways' },
      way('all', 'All the way down', 'Every hollow and every door in turn, then the climb and the ending'), way('night', 'Another night', `${G.night.tonight().title}. Four short descents and a morning`), way('fathoms', 'Fathoms', 'Today\u2019s way down from the first fathom, deeper and deeper'), way('climb', 'The climb and the morning', 'This is the ending. Fly there yourself first, if you can wait')))),
      h('div.under', {}, verse, choice('Difficulty', DIFFICULTY.map((n, i) => [i, n]), () => S.difficulty, v => { S.difficulty = v; G.save.write(); sound('ui-move'); }, () => 'Your own flights use it too'), backItem())); show(); setTimeout(() => show(true)); return el;
  }
  return { page, done, update, stop, next, hold, get held() { return held && live(); }, get sum() { return how === 'all' ? sum : null; }, get how() { return on ? how : ''; }, get left() { return over?.t || 0; }, returns() { const b = back; back = false; return b; } };
}
