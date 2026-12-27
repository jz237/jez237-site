// The workshop's panel: a shelf of courses, and a bench where one is put together. It lives in the same sheet as the
// other panels and shows its work on the table behind it. What a course is and how it is built: ../workshop/.
import { h, svg, icon } from './dom.mjs'; import { UNKEPT, clock } from '../meta/store.mjs';
import { PIECES, KINDS, ROOMS, LIGHTS, STARTERS } from '../workshop/pieces.mjs'; import { buildSoon, cleanName, plateName, ownName, toCode, fromCode, shapeOf, guessTime, LEAST, MOST, SAME, LAYOUTS, NAME } from '../workshop/course.mjs'; import { Shelf, ROOM } from '../workshop/shelf.mjs';
const DIFF = ['', 'Gentle', 'Fair', 'Lively', 'Tricky', 'Cruel'], nextFrame = () => new Promise((r) => { let done = false; const f = () => { if (!done) { done = true; r(); } }; requestAnimationFrame(f); setTimeout(f, 60); });
const plate = (t, on, k, cls = '') => h('button.plate.small' + cls, { type: 'button', 'data-k': k, onclick: on }, h('span', {}, t)), card = (t, on, k, cls = '') => h('button.card' + cls, { type: 'button', 'data-k': k, onclick: on }, h('span', {}, t)), art = (id) => svg(PIECES[id].art, '0 0 48 36', 'piece'), knob = (i, label, on, k, off) => h('button.knob', { type: 'button', 'data-k': k, 'aria-label': label, title: label, 'aria-disabled': off ? 'true' : null, onclick: on }, icon(i));
const named = (list, id) => list.find((x) => x.id === id).name, empty = () => ({ name: '', world: 'workbench', hour: 'gold', d: 2, v: 0, p: [] }), copy = (s) => ({ name: s.name, world: s.world, hour: s.hour, d: s.d, v: s.v || 0, p: [...s.p] });

export class Workshop {
  constructor(game) {
    this.g = game; this.ui = game.ui; this.shelf = new Shelf(); this.shelf.onfail = () => game.ui.toast(UNKEPT, 5000); this.mode = 'shelf'; this.draft = null; this.at = -1; this.tab = 'calm'; this.ui.workshopSheet = () => { const on = this.mode === 'bench' && this.draft; this.view(true); return [on ? this.title() : 'The workshop', on ? this.bench() : this.shelves()]; };
    this.ui.root.append((this.live = h('p.quiet', { role: 'status' }))); const nav = this.ui.nav.bind(this.ui); this.ui.nav = (dir) => (this.ui.sheet === 'workshop' && this.steer(dir)) || nav(dir);
    const close = this.ui.close.bind(this.ui); this.ui.close = () => { if (this.ui.sheet === 'workshop') this.view(false); close(); }; const tagged = this.ui.tagged; this.ui.tagged = (it, tag) => { tagged?.(it, tag); this.door(it, tag); };
  }
  /** The card of the Dream machine on the first screen leads here too. */
  door(it, tag) { if (it.dream && it.course) tag.append(h('button.link.shoplink', { type: 'button', onclick: () => { this.g.audio.ui('ui_ok'); if (it.workshop) this.change(it); else this.ui.open('workshop', {}); } }, it.workshop ? 'Change it in the workshop' : 'Or build one by hand')); }
  get since() { return this.g.store.data.cleared; }
  /** Steps back a little, so that the whole model fits in what the panel leaves free. */
  view(on) { const u = this.g.stage?.rig?.user; if (this.g.state === 'title' && u && this.seen !== on) { this.seen = on; u.zoom = on ? (innerHeight > innerWidth ? 1.45 : 1.12) : 1; } }
  say(t) { this.live.textContent = ''; setTimeout(() => { this.live.textContent = t; }, 60); }
  draw() { if (this.ui.sheet !== 'workshop') return; this.ui.refresh({}); if (!this.ui.sheetBox.contains(document.activeElement)) (this.ui.sheetBox.querySelector('.chip[aria-pressed=true]') || this.ui.sheetBox.querySelector('.body button'))?.focus({ preventScroll: true }); }
  turn(mode) { this.mode = mode; this.sure = null; this.problem = ''; this.draw(); const b = this.ui.sheetBox.querySelector('.body'); if (b) b.scrollTop = 0; b?.querySelector('button')?.focus({ preventScroll: true }); }

  // ---------- the shelf ----------
  shelves() {
    const row = (s, k, on, more) => h('li', {}, h('button.made', { type: 'button', 'data-k': k, 'aria-label': `${s.name ? plateName(s.name) : ownName(s)}. ${named(ROOMS, s.world)}, ${s.p.length} pieces, ${DIFF[s.d].toLowerCase()}`, onclick: on }, h('b', {}, s.name ? plateName(s.name) : ownName(s)), h('small', {}, `${named(ROOMS, s.world)}, ${named(LIGHTS, s.hour).toLowerCase()}. ${s.p.length} pieces, ${DIFF[s.d].toLowerCase()}.${more || ''}`), h('span.minis', { 'aria-hidden': 'true' }, s.p.map(art)))), made = this.shelf.read().made;
    const kept = made.map((s) => { const t = this.shelf.best(shapeOf(s), this.since), li = row(s, 'm' + s.id, () => this.take(s, s.id), t ? ` Best ${clock(t)}.` : ''), sure = this.sure === s.id; li.append(sure ? card('Take it down', () => { this.shelf.drop(s.id); if (this.id === s.id) this.id = null; this.sure = null; this.say('Taken down'); this.draw(); }, 'x' + s.id) : knob('bin', `Take ${s.name ? plateName(s.name) : ownName(s)} off the shelf`, () => { this.sure = s.id; this.draw(); }, 'x' + s.id)); return li; });
    return h('div.shop', {}, h('p.lead', {}, 'Choose the pieces, put them in order, and see your own course stand on the table.'), h('div.row', {}, plate('Start a new course', () => { this.g.audio.ui('ui_ok'); this.draft = empty(); this.id = null; this.sent = false; this.at = -1; this.tab = 'calm'; this.turn('bench'); }, 'new', '.primary'), this.draft?.p.length ? card('Back to the bench', () => { this.g.audio.ui('ui_ok'); this.turn('bench'); }, 'bench') : null), made.length ? [h('h3', {}, 'On your shelf'), h('ul.shelf', {}, kept), h('p.note', {}, `${made.length} of ${ROOM} places taken.`)] : null, h('h3', {}, 'Examples to take apart'), h('ul.shelf', {}, STARTERS.map((s, k) => row(s, 's' + k, () => this.take({ ...s, v: 0 }, null, true)))));
  }
  /** Something from the shelf or the examples goes on the bench, and onto the table. */
  take(s, id, example = false) { if (this.busy) return; this.g.audio.ui('ui_ok'); this.draft = copy(s); this.id = id; this.sent = false; this.example = example; this.at = -1; this.tab = PIECES[s.p[0]].kind; this.turn('bench'); return this.build(false); }

  // ---------- the bench ----------
  bench() {
    const s = this.draft, n = s.p.length, at = this.at, P = PIECES[s.p[at]], tab = (k, t) => { const b = card(t, () => { this.tab = k; this.draw(); }, 'tab' + k); b.setAttribute('aria-pressed', String(this.tab === k)); return b; };
    const track = n ? h('ol.track', { 'aria-label': 'Your course, from start to finish' }, s.p.map((id, i) => h('li', {}, h('button.chip.' + PIECES[id].kind, { type: 'button', 'data-k': 'c' + i, 'data-i': i, 'aria-pressed': String(i === at), 'aria-label': `${i + 1} of ${n}: ${PIECES[id].name}`, onclick: () => this.pick(i) }, art(id), h('i', {}, String(i + 1)))))) : h('p.track.none', {}, 'Nothing here yet. Choose the first piece below.');
    if (n) this.drag(track); return h('div.shop.onbench', {}, track,
      P ? h('div.handle', {}, h('p', {}, h('b', {}, P.name), h('small', {}, P.line)), knob('left', `Move ${P.name} earlier`, () => this.move(-1), 'earlier', at === 0), knob('right', `Move ${P.name} later`, () => this.move(1), 'later', at === n - 1), knob('bin', `Take ${P.name} out`, () => this.remove(), 'out')) : n ? h('p.note.hint', {}, 'Press a piece to move it or take it out.') : null,
      h('div.tabs', { role: 'group', 'aria-label': 'What to choose from' }, ...Object.entries(KINDS).map(([k, t]) => tab(k, t)), tab('room', 'Setting'), card('Shelf', () => { this.g.audio.ui('page'); this.turn('shelf'); }, 'shelf')), this.tab === 'room' ? this.room() : h('div.box', {}, Object.values(PIECES).filter((p) => p.kind === this.tab).map((p) => h('button.pick1.' + p.kind, { type: 'button', 'data-k': 'p' + p.id, 'aria-label': `${p.name}. ${p.line}`, onclick: () => this.add(p.id) }, art(p.id), h('span', {}, h('b', {}, p.name), h('small', {}, p.line))))), (this.footEl = this.foot()));
  }
  title() { return this.draft.name ? plateName(this.draft.name) : this.draft.p.length >= LEAST ? ownName(this.draft) : 'A new course'; }
  room() {
    const s = this.draft, step = (label, list, key) => { const i = list.findIndex((x) => x.id === s[key]), go = (d) => { s[key] = list[(i + d + list.length) % list.length].id; this.g.audio.ui('page'); this.problem = ''; this.say(named(list, s[key])); this.draw(); }; return h('div.step', { role: 'group', 'aria-label': label }, h('span', {}, label), knob('left', `Previous ${label.toLowerCase()}`, () => go(-1), key + '-'), h('b', {}, list[i].name), knob('right', `Next ${label.toLowerCase()}`, () => go(1), key + '+')); };
    const name = h('input.word', { type: 'text', value: this.typed ?? (s.name ? plateName(s.name) : ''), maxlength: String(NAME), placeholder: 'your name for it', autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'done', 'aria-label': 'A name for the course', 'data-k': 'name', oninput: () => { s.name = cleanName(name.value); this.typed = name.value; this.ui.sheetBox.querySelector('h2').textContent = this.title(); this.refoot(); }, onchange: () => { this.typed = undefined; }, onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); this.typed = undefined; if (s.p.length >= LEAST && !this.standing()) this.build(); } } }), word = h('b', {}, DIFF[s.d]);
    return h('div.room', {}, h('div.wordline', {}, name), step('World', ROOMS, 'world'), step('Light', LIGHTS, 'hour'), h('label.slide.dial', {}, h('span', {}, 'Difficulty'), h('input', { type: 'range', min: '1', max: '5', step: '1', value: String(s.d), 'data-k': 'dial', 'aria-label': 'Difficulty', oninput: (e) => { s.d = +e.target.value; word.textContent = DIFF[s.d]; this.problem = ''; this.refoot(); } }), word), h('p.note', {}, 'A harder course has narrower floors, fewer rails and quicker machinery.'), s.p.length >= LEAST ? [card('Lay it out another way', () => { s.v = (s.v + 1) % LAYOUTS; this.build(); }, 'other', '.wide'), h('p.note', {}, 'The same pieces in the same order, turning at other corners.')] : null);
  }
  foot() {
    const s = this.draft, n = s.p.length, up = this.standing(), kept = this.id && this.shelf.made.some((m) => m.id === this.id), text = this.problem || (n < LEAST ? (n ? `${n} of ${MOST} pieces. ${['', 'Two', 'One'][n]} more will make a course.` : 'Three pieces make a course. Twelve fill the table.') : `${n} of ${MOST} pieces, about ${guessTime(s.p)} seconds.${up && kept ? ' On your shelf.' : ''}`);
    return h('div.foot', {}, h('p' + (this.problem ? '.bad' : ''), this.problem ? { role: 'alert' } : {}, text), h('div.row', {}, this.busy ? plate('Building…', () => {}, 'go', '.primary') : up ? plate('Play', () => this.g.acts.play(), 'go', '.primary') : (() => { const b = plate('Build it', () => this.build(), 'go', '.primary'); if (n < LEAST) b.setAttribute('aria-disabled', 'true'); return b; })(), up && !this.busy ? card(this.copied ? 'Link copied' : 'Copy a link', () => this.share(), 'share') : null, up && !this.busy && !kept ? card('Keep it', () => this.keep(true), 'keep') : null));
  }
  refoot() { const f = this.foot(); this.footEl?.replaceWith(f); this.footEl = f; }
  /** Is this very course the one on the table? */
  standing() { const it = this.g.dream; return this.draft.p.length >= LEAST && this.g.item === it && it.workshop?.code === toCode(this.draft) && it.workshop.spec.name === this.draft.name; }

  changed(t) { this.problem = ''; this.copied = false; if (t) this.say(t); this.draw(); }
  pick(i) { this.at = this.at === i ? -1 : i; this.g.audio.ui('ui_move'); this.draw(); if (this.at >= 0) this.ui.sheetBox.querySelector('.body').scrollTop = 0; /* where its buttons are */ }
  /** A new piece goes in after the chosen one, or at the end. */
  add(id) {
    const s = this.draft, P = PIECES[id], no = s.p.length >= MOST ? 'Twelve pieces fill the table. Take one out first.' : s.p.filter((x) => x === id).length >= SAME ? 'Four of the same is all there are in the box.' : ''; if (no) { this.g.audio.ui('ui_back'); this.problem = no; return this.draw(); }
    const i = this.at < 0 ? s.p.length : this.at + 1; s.p.splice(i, 0, id); if (this.at >= 0) this.at = i; this.g.audio.ui('ui_ok'); this.changed(`${P.name} is number ${i + 1} of ${s.p.length}`);
  }
  remove() { const s = this.draft, [id] = s.p.splice(this.at, 1), i = Math.min(this.at, s.p.length - 1); this.at = i; this.g.audio.ui('ui_back'); this.changed(`${PIECES[id].name} taken out`); }
  move(d) { this.shift(this.at, this.at + d); }
  shift(i, j) { const p = this.draft.p; if (i === j || j < 0 || j >= p.length || !p[i]) return; const [id] = p.splice(i, 1); p.splice(j, 0, id); this.at = j; this.g.audio.ui('ui_move'); this.changed(`${PIECES[id].name} is now number ${j + 1} of ${p.length}`); }
  /** Pieces can also be dragged along the course. */
  drag(track) {
    let from = -1, to = -1, x = 0, y = 0, on = null; const chip = (e) => document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.chip'), clear = () => { on?.classList.remove('lifted'); track.querySelector('.over')?.classList.remove('over'); from = to = -1; on = null; };
    track.addEventListener('pointerdown', (e) => { const c = e.target.closest('.chip'); if (!c || e.button) return; from = +c.dataset.i; x = e.clientX; y = e.clientY; });
    track.addEventListener('pointermove', (e) => { if (from < 0) return; if (!on) { if (Math.hypot(e.clientX - x, e.clientY - y) < 10) return; on = track.querySelectorAll('.chip')[from]; on.classList.add('lifted'); try { track.setPointerCapture(e.pointerId); } catch { /* gone already */ } } const c = chip(e); track.querySelector('.over')?.classList.remove('over'); to = c && track.contains(c) ? +c.dataset.i : -1; if (to >= 0 && to !== from) c.classList.add('over'); });
    track.addEventListener('pointerup', () => { const a = from, b = to, moved = !!on; clear(); if (moved && b >= 0) this.shift(a, b); }); track.addEventListener('pointercancel', clear);
  }
  /** Up and down stay inside the box of pieces until its edge; the bar at the foot would otherwise catch every step. */
  steer(dir) {
    const a = document.activeElement, grid = a?.closest?.('.box'); if (!grid) return false; const all = [...grid.children], i = all.indexOf(a), top = all[0].getBoundingClientRect().top, cols = all.filter((b) => Math.abs(b.getBoundingClientRect().top - top) < 4).length, row = Math.floor(i / cols); let j = dir === 'left' ? (i % cols ? i - 1 : -1) : dir === 'right' ? (i % cols < cols - 1 && i + 1 < all.length ? i + 1 : -1) : dir === 'up' ? i - cols : Math.min(i + cols, row < Math.floor((all.length - 1) / cols) ? all.length - 1 : i + cols);
    if (dir === 'left' || dir === 'right') { if (j < 0) return true; } else if (j < 0 || j >= all.length) return false; all[j].focus(); this.g.audio.ui('ui_move'); return true;
  }

  // ---------- building ----------
  /** Puts the course on the bench together and shows it on the table. keep: also put it on the shelf. */
  async build(keep = true) {
    const g = this.g, draft = this.draft; if (this.busy || g.growing || !draft) return; const s = copy(draft); /* the bench stays open meanwhile: what is built, shown and kept is what stood there now */ if (s.p.length < LEAST) { this.g.audio.ui('ui_back'); return this.draw(); } this.busy = g.growing = true; this.problem = ''; this.copied = false; if (keep) { this.example = false; } this.draw(); await nextFrame(); let r;
    try { r = await buildSoon(s, nextFrame); } catch (e) { g.errors.push(String(e?.stack || e)); r = { why: 'Something slipped while building that. Try moving a piece.' }; } this.busy = g.growing = false; if (g.state !== 'title') return; if (!r.course) { this.problem = r.why; g.audio.ui('ui_back'); return this.draw(); }
    if (g.shown?.course.id === r.course.id && g.shown.course.name !== r.course.name) g.have = ''; /* some worlds have the name on a plate: set it up again */ this.table(r.course, s); g.ui.exhibits(g.items, g.index); g.ui.world(g.item, r.course); if (keep && this.draft === draft && this.standing()) this.keep(); this.say(`${r.course.name} is built`); this.draw(); g.audio.preload?.('dream'); return g.present(r.course, [g.store.data.marble]);
  }
  /** The course takes the Dream Machine's place in the row of worlds, until a word is grown or a page is opened again. */
  table(course, s) {
    const me = this, it = this.g.dream, sent = this.sent, name = s.name ? plateName(s.name) : '', source = sent ? 'Somebody sent you this' + (name ? `, and calls it “${name}”` : '') : this.example ? 'An example from the workshop' : 'From your workshop';
    Object.assign(it, { course, word: '', seed: '', difficulty: s.d, day: null, today: false, fromLink: false, workshop: { code: course.workshop.code, spec: copy(s), id: this.id, sent, source, get tag() { const t = me.shelf.best(course.workshop.shape, me.since); return this.source + (t ? `. Best ${clock(t)}` : ''); } } }); this.g.index = this.g.dreamAt;
  }
  keep(asked) { if (asked && this.sent) { this.sent = false; return this.build(); } const s = this.draft, id = this.shelf.put(s, this.id); if (id) { this.id = id; if (asked) { this.g.audio.ui('ui_ok'); this.say('On your shelf'); } this.mine(); } else this.problem = `The shelf is full. Take one down to keep this one.`; if (asked) this.draw(); }
  /** From here on it is this player's own, under the name on the bench. */
  mine() { const it = this.g.dream, s = this.draft; this.sent = this.example = false; if (it.workshop?.code !== toCode(s)) return; Object.assign(it.workshop, { id: this.id, sent: false, spec: copy(s), source: 'From your workshop' }); if (this.g.item === it) this.g.ui.world(it, it.course); }
  async share() { const s = this.draft, u = new URL(location.href); u.search = ''; u.hash = ''; u.searchParams.set('made', toCode(s)); if (s.name) u.searchParams.set('name', s.name); try { await navigator.clipboard.writeText(u.href); this.copied = true; this.g.audio.ui('ui_ok'); this.say('Link copied'); this.refoot(); this.ui.sheetBox.querySelector('[data-k=share]')?.focus({ preventScroll: true }); } catch { this.ui.toast(u.href, 9000); } }
  /** A course that came in a link is built before the lid opens. Its name is somebody else's, so it is only ever quoted. */
  async arrive(code, name) {
    if (!code) return false; const s = fromCode(code, name || ''); let why = 'That link does not hold a course this workshop can read.', r = null; let n = 0, t = performance.now(); const on = () => { n++; if (performance.now() - t < 120) return; /* the lid is still shut: a frame now and then is enough */ this.g.progress(0.92 - 0.12 * 0.97 ** n); return nextFrame().then(() => { t = performance.now(); }); }; if (s) try { this.g.progress(0.8, 'Laying out the course in your link'); await nextFrame(); r = await buildSoon({ ...s, name: '' }, on, false); why = r.why; } catch (e) { this.g.errors.push(String(e?.stack || e)); } this.g.progress(0.92, 'Setting out the pieces');
    const tell = (t) => { const go = () => (this.g.state === 'title' && !document.querySelector('#lid') ? this.ui.toast(t, 5200) : setTimeout(go, 300)); go(); }; if (!r?.course) { tell(s ? 'The course in that link cannot be built here.' : why); return false; }
    if (s.dropped) tell('Some pieces in that link are not in this box. The rest is here.'); delete s.dropped; this.draft = s; this.id = null; this.sent = true; this.example = false; this.at = -1; this.mode = 'bench'; this.table(r.course, s); return true;
  }
  /** After a race: back to the title with this course on the bench. */
  change(it = this.g.dream) { const W = it.workshop; this.g.toTitle(); if (!W) return; this.draft = copy(W.spec); this.id = W.id; this.sent = W.sent; this.at = -1; this.mode = 'bench'; this.problem = ''; this.g.index = this.g.dreamAt; this.g.acts.open('workshop'); }
  finished(course, time) { return this.shelf.race(course.workshop.shape, time, this.since); }
}
