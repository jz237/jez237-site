// The Lampwright's bench, where shards become lasting work on the ship, and the three boons a fathom offers. Both hang off menu.js as screens.
import { h, text, flag, num } from './dom.js';
import { glyph, BOON_ART } from './lore.js';
import { UPGRADES } from '../game/mods.js';
import { BOON } from '../game/boons.js';
export const purse = n => h('span.purse', { 'aria-label': n + ' shards' }, h('i', { html: glyph('shard') }), h('b', {}, num(n)));
const ART = { regen: 'regen', pulse: 'pulse' };
export function benchScreen(G, { head, item, backItem, sound }) {
  const M = G.mods, P = G.save.progress, have = h('b'), bag = h('p.bag', { 'aria-live': 'polite' }, h('i', { html: glyph('shard') }), have, h('span', {}, 'shards')), grid = h('div.scroll.benchgrid'); let shown = P.shards || 0, raf = 0;
  const cards = UPGRADES.map((u, i) => {
    const flames = [0, 1, 2].map(() => h('i')), now = h('span.now'), next = h('span.next'), price = h('span.price'), top = u.top ? h('span.top', {}, 'Third level: ' + u.top) : null;
    const b = h('button.up', { type: 'button', 'data-nav': true, 'data-first': i === 0, onclick: () => { if (M.buy(u.id)) { G.audio.play('upgrade', { gain: .9 }); b.classList.remove('lit'); void b.offsetWidth; b.classList.add('lit'); fill(); } else { G.audio.play('empty', { gain: .7 }); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); } } }, h('span.art', { html: glyph(ART[u.id] || u.id) }), h('b', {}, u.name), h('em', {}, u.line), top, h('span.gain', {}, now, next), h('span.foot2', {}, h('span.flames', { 'aria-hidden': 'true' }, flames), price));
    return { u, b, show() { const n = M.level(u.id), c = M.price(u.id), v = k => u.say(k ? u.at[k - 1] : 1, k); flames.forEach((f, k) => flag(f, 'on', k < n)); text(now, v(n)); text(next, n < 3 ? v(n + 1) : ''); price.replaceChildren(...(c === null ? ['Finished'] : [h('i', { html: glyph('shard') }), String(c)])); flag(b, 'full', c === null); flag(b, 'dear', c !== null && c > (P.shards || 0)); b.setAttribute('aria-label', `${u.name}, level ${n} of 3. ${u.line} ${c === null ? 'Finished.' : `Next level ${v(n + 1)}, for ${c} shards.`}`); } };
  });
  // The purse counts down rather than jumping
  const count = () => { raf = 0; const to = P.shards || 0; shown += Math.sign(to - shown) * Math.max(1, Math.round(Math.abs(to - shown) * .18)) * (to === shown ? 0 : 1); if (Math.abs(to - shown) < 1) shown = to; text(have, num(shown)); if (shown !== to && have.isConnected) raf = requestAnimationFrame(count); };
  const leave = backItem(), back = item('Take it all back', () => { const n = M.refund(); if (n) G.audio.play('shatter', { gain: .35, rate: 1.3 }); fill(); leave.focus({ preventScroll: true }); }, { cls: 'quiet', sure: 'Undo all work for every shard? Press again' });
  function fill() { for (const c of cards) c.show(); if (!raf) count(); const n = M.spent(); back.disabled = !n; if (back.firstChild) back.firstChild.textContent = n ? `Take it all back (${num(n)} shards)` : 'Nothing to take back yet'; }
  grid.append(...cards.map(c => c.b)); text(have, num(shown)); fill();
  return h('section.screen.sheet.bench', { 'aria-label': 'The Lampwright\u2019s bench' }, h('div.benchhead', {}, head('The Lampwright\u2019s bench', 'Bring shards up from the hollows. What is made here stays made.'), bag), grid, h('div.under', {}, back, leave));
}
// Three cards, one choice. pick(id) is called once, after the card has had its moment
export function boonScreen(G, { head, item, backItem }, carry, offer, pick) {
  let done = false; const have = carry?.boons || {}, held = Object.keys(have).filter(id => BOON[id]);
  const choose = (b, el) => { if (done) return; done = true; G.audio.play('boon'); el.classList.add('taken'); el.parentNode.classList.add('chosen'); setTimeout(() => pick(b.id), 620); };
  const cards = offer.map((b, i) => { const n = (have[b.id] || 0) + 1, el = h('button.boon.hue-' + b.hue, { type: 'button', 'data-nav': true, 'data-first': i === 0, style: `--i:${i}`, onclick: () => choose(b, el) }, h('span.num', { 'aria-hidden': 'true' }, String(i + 1)), h('span.art', { html: glyph(BOON_ART[b.id] || 'ember') }), h('b', {}, b.name), h('em', {}, b.line), h('span.say', {}, b.say(n)), n > 1 && !b.once ? h('span.stack', {}, `You carry ${n - 1 === 1 ? 'one' : n - 1} already`) : null); return el; });
  const el = h('section.screen.sheet.boons', { 'aria-label': 'Choose a boon' }, head('Keep one', 'It stays with you until this fall ends.', `Fathom ${(G.run.depth || 0) + 1} is behind you`), h('div.boonrow', {}, cards), held.length ? h('div.held', {}, h('span', {}, 'You carry'), held.map(id => chip(BOON[id], have[id]))) : h('div.held'), h('div.under', {}, backItem()));
  el._digit = n => cards[n - 1]?.click(); return el;
}
export const chip = (b, n) => h('span.chip.hue-' + b.hue, { title: b.line }, h('i', { html: glyph(BOON_ART[b.id] || 'ember') }), b.name + (n > 1 ? ' \u00d7' + n : ''));
