// The pages of another night: the one it starts from, the last seven, what is asked when the light is gone, and the card after the morning.
// Everything about the night itself is asked of G.night (game/night.js); here are only the words and how they stand. menu.js lends its building blocks.
import { HOLLOWS } from '../world/levels.js';
import { h, num } from './dom.js';
import { choice } from './settings.js';
import { slide, morningSlide, hue } from './emblem.js';
import { glyph, GUEST, LIGHTS, HEAVY, withGuest } from './lore.js';
const NTH = ['First', 'Second', 'Third', 'Last'], MANY = { 2: 'two', 4: 'four' }, WAY = { 0: 'left', 1: 'right' };
export const nth = (step, steps) => `${step >= steps - 1 ? 'Last' : NTH[step] || 'Last'} of ${MANY[steps] || steps}`;
const hollow = id => HOLLOWS.find(q => q.id === id), small = s => s.replace(/^The /, 'the '), names = list => (list || []).map(id => (LIGHTS[id] || HEAVY[id])?.[0]).filter(Boolean).join(', ');
const relit = n => n ? `${['No', 'One', 'Two', 'Three'][n] || n} ${n === 1 ? 'relight' : 'relights'} used` : 'Never once relit';
export function nightScreens(G, { item, hang, head, backItem, go, sound, songs, line }) {
  const P = G.save.progress, S = G.save.settings; let seed = null; // whose night the page shows: null is tonight
  const N = () => G.night, open = () => !!N()?.open, mornings = () => Object.keys(GUEST).filter(id => P.night.mornings[id]).length;
  const pane = (id, guest) => { const L = hollow(id); return L ? h('span.nightpane', { style: `--g:${hue(L.palette.glow)}` }, h('span.pane', { html: slide(id) }), GUEST[guest] ? h('i.guestmark', { html: glyph(GUEST[guest].glyph) }) : null) : null; };
  // A drawing in the clipboard's way of thinking: first the clipboard, then the old way, and if neither works the words themselves to mark by hand
  async function copy(b, s) { const say = t => { b.firstChild.textContent = t; }; try { await navigator.clipboard.writeText(s); say('Copied'); sound('ui-pick'); return; } catch { } const a = h('textarea.cardtext', { readonly: true, 'aria-label': 'This night in words' }); a.value = s; b.after(a); a.focus(); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { } if (ok) { a.remove(); b.focus(); say('Copied'); } else say('Mark it and copy'); }
  return {
    open, mornings, pane, show(s) { seed = s || null; }, get seed() { return seed; },
    night() {
      const T = N()?.tonight?.(seed || undefined) || {}, now = N()?.now, D = T.first, L = D && hollow(D.host), kept = mornings(), begin = o => N()?.begin?.(o), words = names(T.lent), waits = now && `${nth(now.step ?? now.path?.length ?? 0, now.steps || 4)}${now.date && now.date !== T.date ? ', ' + small(N().tonight?.(now.seed)?.title || '') : now.own ? ', a night of your own' : ''}`;
      return h('section.screen.sheet.night', { 'aria-label': 'Another night', style: L ? `--g:${hue(L.palette.glow)};--g2:${hue(L.palette.glow2)}` : null }, h('div.left', {}, head('Another night', T.steps === 2 ? 'Two short descents, a guest in each, and a morning. Four once you keep five hollows.' : 'Four short descents, a guest in each, and a morning.', T.title), hang(...[
        now ? item('Go on with this night', () => N().go?.(), { first: true, note: waits }) : null,
        item('Begin', () => begin(seed ? { seed } : {}), { first: !now, note: 'The same doors for everybody', sure: now ? 'Leave the other one? Press again' : null }), item('A night of my own', () => begin({ own: true, mine: !!S.nightMine }), { note: 'Dealt for you alone', sure: now ? 'Leave the other one? Press again' : null }),
        item('Seven nights back', () => go('nights'), { cls: 'quiet' }), item(`Mornings kept: ${kept} of ${Object.keys(GUEST).length}`, () => { songs.at('mornings'); go('songbook'); }, { cls: 'quiet' }), backItem()].filter(Boolean))),
      h('div.right', {}, D ? pane(D.host, D.guest) : null, D ? h('p.begins', {}, `It begins in ${small(L.name)}, ${withGuest(D.guest)}`) : null, words ? h('p.lent', {}, 'Lent until morning: ', h('b', {}, words)) : null, T.all === false ? h('p.hint', {}, 'Tonight is dealt from the hollows you know. There are more.') : null, waits ? h('p.waits', {}, 'Waiting\u00a0for\u00a0you: ', h('b', {}, waits)) : null, /* on phones, where the notes beside the lines are hidden */ choice('On a night of my own', [[false, 'Lent weapons'], [true, 'My weapons']], () => !!S.nightMine, v => { S.nightMine = v; G.save.write(); sound('ui-move'); })));
    },
    nights() {
      const list = N()?.days?.() || [], now = N()?.now; return h('section.screen.sheet.nights', { 'aria-label': 'Seven nights back' }, head('Seven nights back', 'Each date is one night, the same for everybody. Your best score counts.'), h('div.scroll.nightlist', { tabindex: 0 }, list.map((d, i) => {
        const b = d.best, g = b && GUEST[b[2]], mine = now && !now.own && now.seed === d.seed, was = mine ? `Waiting for you: ${nth(now.step, now.steps).toLowerCase()}` : b ? [b[1] ? 'Doors: ' + [...b[1]].map(q => WAY[q]).join(', ') : null, g ? g.morning : null].filter(Boolean).join('. ') : 'Not yet flown', words = h('span', {}, was); let sure = !now || mine;
        // The waiting night is gone on with. Any other one would take its place, so that is asked first
        return h('button.nightrow' + (b ? '.flown' : '') + (mine ? '.waiting' : ''), { type: 'button', 'data-nav': true, 'data-first': mine || !i && !list.some(q => now && !now.own && q.seed === now.seed), onclick: () => { if (!sure) { sure = true; words.textContent = 'Leave the other one? Press again'; sound('ui-move'); return; } sound('ui-pick'); mine ? N().go() : N().begin?.({ seed: d.seed }); }, onblur: () => { if (now && !mine) { sure = false; words.textContent = was; } } }, h('i', { html: glyph(g ? g.glyph : 'night') }), h('b', {}, d.title), words, b ? h('em', {}, num(b[0])) : null); })), h('div.under', {}, backItem()));
    },
    // The light is gone. While there are relights it is as everywhere; when the third is used the descent can always be tried again
    dead(base) {
      const D = G.director, st = N()?.state || {}, can = D.canRetry ? D.canRetry() : false; if (can) return base; const step = st.step ?? 0;
      return h('section.screen.side.dead', { 'aria-label': 'The night was longer than your light' }, h('div.shade'), h('div.side-in', {}, head('The night was longer than your light', step ? 'What you reached at the last door is kept.' : 'It can be lit again.', G.level?.spec.sub || ''), hang(item('Try this descent again', () => N()?.again?.(), { first: true, note: 'With three new relights' }), item('Leave the night', () => N()?.leave ? N().leave() : G.quit(), { cls: 'minor', back: true, note: step || st.own ? 'It waits for you' : '' }))));
    },
    leaving() { const st = N()?.state; return item(st?.step || st?.own ? 'Leave, and go on later' : 'Leave the night', () => N()?.leave ? N().leave() : G.quit(), { sure: 'This descent starts over then. Press again', cls: 'minor', back: true }); },
    nightend() {
      const r = N()?.result || {}, g = GUEST[r.morning] || {}, lines = r.lines || [], won = G.feats?.flight.map(id => G.feats.list.find(f => f.id === id)?.name).filter(Boolean) || [];
      const copier = item('Copy this night', () => { }, { first: true }); copier.addEventListener('click', () => copy(copier, N()?.card?.() || ''));
      return h('section.screen.side.nightend', { 'aria-label': 'The night is over' }, h('div.shade'), h('div.side-in', {}, head(g.morning || 'Morning', g.say || '', r.title), h('p.big', {}, num(r.score)), line('night'), h('p.bigsub', {}, `${relit(r.relights)}${r.best && r.first === false ? '. Your best for this night' : ''}`), r.first ? h('p.newmorning', {}, 'A morning for the songbook. The title can wear it.') : null, hang(copier, item('Another one', () => { G.quit(); go('night'); }), item('Back to the title', () => G.quit(), { cls: 'minor', back: true }))),
        h('aside.nightcard', { 'aria-label': 'Where the night went' }, h('span.morningpane', { html: morningSlide(r.morning, g.sky) }), h('ol', {}, lines.map((d, i) => h('li', { style: `--i:${i}` }, pane(d.host, d.guest), h('div', {}, h('b', {}, hollow(d.host)?.name || ''), h('span', {}, withGuest(d.guest)))))), won.length ? h('p.feats', {}, `Achievement${won.length > 1 ? 's' : ''}: `, h('b', {}, won.length > 3 ? `${won.slice(0, 2).join(', ')} and ${won.length - 2} more` : won.join(', '))) : null));
    }
  };
}
