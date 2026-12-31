// The sketchbook: where the pages are kept, and the chapter of the songbook that shows them. render/sketch.js draws them.
// The pictures lie in this browser's own store (IndexedDB 'lanternfall', store 'pages', key 'hollow/room'), and the save knows only which rooms have one. Three things can go wrong there, and each has its own words:
// the browser keeps nothing (the pages last until it is closed), it is full (the same), or it has thrown them away since (the page got wet: the next look draws it again).
import { h, flag } from './dom.js';
import { opened } from '../world/levels.js';
import { emblem, slide, hue } from './emblem.js';
import { glyph } from './lore.js';
// Every room with a name and something great in it
// In the open every place has a name, but only five make a page: the rim, the hall under the wood, the page of music, the canyon under the rosin, and the night from the scroll
const OPEN = { string: { rim: 'The Crack', belly: 'The Belly', a: 'The Page', canyon: 'The Stone Country', exit: 'The Curl' } };
export const roomsOf = L => OPEN[L.id] ? Object.entries(OPEN[L.id]).map(([id, name]) => ({ id, key: L.id + '/' + id, name: L.rooms?.[id]?.name || name })) : Object.entries(L.rooms || {}).filter(([, r]) => r.name && r.landmark && [].concat(r.landmark).length).map(([id, r]) => ({ id, key: L.id + '/' + id, name: r.name }));
export function createPages(G) {
  const P = G.save.progress, mem = new Map() /* what could not be kept lives here */, wet = new Set(), hand = new Set(); let opening = null, state = '';
  const ask = r => new Promise((f, no) => { r.onsuccess = () => f(r.result); r.onerror = () => no(r.error); });
  function base() {
    return opening ||= (async () => { const r = window.indexedDB.open('lanternfall', 1); r.onupgradeneeded = () => r.result.createObjectStore('pages'); let late; const d = await Promise.race([ask(r), new Promise((f, no) => { late = setTimeout(() => no(new Error('the store does not answer')), 5000); })]); clearTimeout(late); d.onclose = () => { opening = null; }; d.onversionchange = () => { d.close(); opening = null; }; state = 'kept'; return d; })().catch(() => { state = 'off'; return null; });
  }
  // One thing asked of the store; a connection the browser has shut meanwhile is opened once more
  async function use(mode, f, twice) { const d = await base(); if (!d) throw new Error('off'); let t; try { t = d.transaction('pages', mode); } catch (e) { if (twice) throw e; opening = null; return use(mode, f, true); } const done = new Promise((ok, no) => { t.oncomplete = ok; t.onabort = t.onerror = () => no(t.error || new Error('aborted')); }), r = f(t.objectStore('pages')); if (mode === 'readwrite') { r.onerror = () => { }; await done; return r.result; } done.catch(() => { }); return ask(r); }
  const api = {
    listed: key => { const [id, room] = key.split('/'); return !OPEN[id] || !!OPEN[id][room]; }, /* the open country has thirteen names and five pages */
    get state() { return state; }, has: key => hand.has(key) || mem.has(key) || !!P.pages[key] && !wet.has(key), wet: key => wet.has(key),
    // While it is being drawn a room counts as drawn
    hold(key) { hand.add(key); }, drop(key) { hand.delete(key); },
    // -> 'kept', 'off' (nothing can be kept here) or 'full'
    async put(key, page) { let how = 'kept'; try { await use('readwrite', s => s.put(page, key)); mem.delete(key); P.pages[key] = 1; wet.delete(key); G.save.write(); } catch (e) { how = /quota/i.test(e?.name + e?.message) ? 'full' : 'off'; mem.set(key, page); } hand.delete(key); state = how; return how; },
    async get(key) { if (mem.has(key)) return mem.get(key); if (!P.pages[key]) return null; try { const p = await use('readonly', s => s.get(key)); if (p?.blob?.size > 0) { wet.delete(key); return p; } wet.add(key); } catch { } return null; },
    // Which of a hollow's pages are gone although the save has them: the rooms may be drawn again
    async look(hollow) { const mine = Object.keys(P.pages).filter(k => k.startsWith(hollow + '/')); if (!mine.length) return; try { const have = new Set(await use('readonly', s => s.getAllKeys(IDBKeyRange.bound(hollow + '/', hollow + '/\uffff')))); for (const k of mine) if (have.has(k)) wet.delete(k); else wet.add(k); } catch { for (const k of mine) if (!mem.has(k)) wet.add(k); } },
    async any(hollow) { for (const k of [...mem.keys(), ...Object.keys(P.pages)]) if (k.startsWith(hollow + '/')) { const p = await api.get(k); if (p) return p; } return null; },
    async clear() { mem.clear(); wet.clear(); for (const k in P.pages) delete P.pages[k]; try { await use('readwrite', s => s.clear()); } catch { } }
  };
  return api;
}
const small = s => s.replace(/^The /, 'the ');
// The chapter. turnIn: what songbook.js calls to put a page of it on the screen
export function createSketches(G) {
  const P = G.save.progress; let at = '', large = '';
  const pages = () => G.sketch?.pages, drawn = L => roomsOf(L).filter(r => pages()?.has(r.key)).length, tint = L => `--g:${hue(L.palette.glow)};--g2:${hue(L.palette.glow2)}`;
  const picture = (p, alt) => { const u = URL.createObjectURL(p.blob), i = h('img', { alt, draggable: 'false', onload: () => URL.revokeObjectURL(u), onerror: () => URL.revokeObjectURL(u) }); i.src = u; return i; };
  function frames(L, page, sound) {
    return roomsOf(L).map(r => { const has = pages()?.has(r.key), lost = pages()?.wet(r.key), sheet = h('span.sheetpaper', { html: emblem(L, 190, 107, r.id) }), b = h('button.sketch' + (has ? '.drawn' : '.empty'), { type: 'button', 'data-nav': true, 'data-first': large === r.key, 'aria-label': `${r.name}, ${has ? 'drawn' : 'not yet drawn'}`, onclick: () => { if (!b.classList.contains('drawn')) { sound('empty'); return; } sound('glass-turn'); large = r.key; show(page, sound); } }, sheet, h('b', {}, r.name), h('small', {}, lost ? 'The page got wet. Go and look again' : has ? '' : 'Not yet drawn'));
      if (has || lost) pages().get(r.key).then(p => { if (!p) { flag(b, 'drawn', false); flag(b, 'empty', true); b.lastChild.textContent = 'The page got wet. Go and look again'; return; } sheet.replaceChildren(picture(p, '')); flag(b, 'drawn', true); flag(b, 'empty', false); b.lastChild.textContent = ''; }); return b; });
  }
  function one(L, r, page, sound) {
    const back = () => { sound('ui-back'); large = ''; show(page, sound, r.key); }, frame = h('span.sheetpaper.big'), facts = h('p.hint'), again = h('button.plainbtn', { type: 'button', 'data-nav': true, disabled: true, onclick: () => { G.sketch.redo(r.key); again.textContent = 'The next look replaces it'; sound('ui-pick'); } }, G.sketch?.redoing(r.key) ? 'The next look replaces it' : 'Draw it again'), copy = h('button.plainbtn', { type: 'button', 'data-nav': true, disabled: true }, 'Keep a copy');
    pages().get(r.key).then(p => { if (!p) { frame.textContent = 'The page got wet. Go and look again'; return; } frame.replaceChildren(picture(p, 'A pencil sketch of ' + small(r.name))); facts.textContent = `Drawn from ${p.far || 0} m${p.home ? ', on the way out' : ''}${p.night ? ', on another night' : ''}.`; again.disabled = copy.disabled = false; copy.onclick = () => { const u = URL.createObjectURL(p.blob), a = h('a', { href: u, download: `lanternfall-${L.id}-${r.id}.${/webp/.test(p.blob.type) ? 'webp' : 'jpg'}` }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 20000); copy.textContent = 'It is with your downloads'; sound('ui-pick'); }; });
    const home = h('button.plainbtn', { type: 'button', 'data-nav': true, 'data-first': true, onclick: back }, 'Back to the pages'); return h('section.onepage', { style: tint(L) }, frame, h('div.onewords', {}, h('p.over', {}, L.name), h('h3', {}, r.name), facts, h('div.onebtns', {}, home, again, copy)));
  }
  function show(page, sound, focus) {
    const all = G.hollows.filter(L => roomsOf(L).length), here = all.find(L => L.id === at) || all.find(L => L.id === G.level?.id && G.state !== 'menu') || all.find(L => drawn(L)) || all[0]; at = here.id; const r = large && roomsOf(here).find(q => q.key === large); if (r && pages()) { page.replaceChildren(one(here, r, page, sound)); page.scrollTop = 0; page.querySelector('[data-first]')?.focus({ preventScroll: true }); return; }
    large = ''; const n = all.reduce((s, L) => s + drawn(L), 0), of = all.reduce((s, L) => s + roomsOf(L).length, 0), rooms = roomsOf(here), on = opened(P, here);
    const tabs = all.map(L => { const open = opened(P, L); return h('button.slip' + (L === here ? '.on' : '') + (open ? '' : '.shut'), { type: 'button', 'data-nav': true, 'aria-pressed': L === here, 'aria-label': `${open ? L.name : L.sub}, ${drawn(L)} of ${roomsOf(L).length} drawn`, style: tint(L), onclick: () => { if (at === L.id) return; at = L.id; sound('ui-move'); show(page, sound); page.querySelector('.slip.on')?.focus({ preventScroll: true }); } }, h('span.pane', { html: slide(L.id) }), h('small', {}, drawn(L) ? `${drawn(L)}` : '')); });
    page.replaceChildren(h('section.songs.sketches', { style: tint(here) }, h('h3', {}, 'The sketchbook', h('small', {}, `${n} of ${of}`)), h('p.hint', {}, pages()?.state === 'off' ? 'This browser does not keep pictures. The pages last until you close it.' : pages()?.state === 'full' ? 'There is no room left for pictures. The last ones are here until you close the browser.' : 'Look at the great thing of a room for a moment, in peace, and a page is drawn from where you are.'), h('div.slips', {}, tabs),
      h('div.doublehead', {}, h('b', {}, on ? here.name : here.sub), h('small', {}, on ? `${drawn(here)} of ${rooms.length} drawn` : 'Not yet open')), on ? h('div.doublepage', {}, frames(here, page, sound)) : null)); if (focus) page.querySelectorAll('.sketch')[rooms.findIndex(q => q.key === focus)]?.focus({ preventScroll: false });
  }
  return { show, drawn: () => G.hollows.reduce((s, L) => s + drawn(L), 0), of: () => G.hollows.reduce((s, L) => s + roomsOf(L).length, 0), leave() { large = ''; }, back(page, sound) { if (!large) return false; const k = large; large = ''; sound('ui-back'); show(page, sound, k); return true; } };
}
