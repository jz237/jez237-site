// The songbook: a bestiary and an armoury that fill in as things are met, and a line of advice the first time each one appears.
import { TYPES } from '../game/enemy-minds.js';
import { h, bound } from './dom.js';
import { hue } from './emblem.js';
import { glyph, LIGHTS, HEAVY, SECOND, CHOIR, GILDED, TROUBLES, SELF } from './lore.js';
export function createSongbook(G) {
  const P = G.save.progress; let quiet = 8, scan = 0; const wait = [];
  // What every pilot begins with counts as met. Old saves: so does whatever is already aboard or has long been fought
  const met = () => { const m = P.met ||= {}; if (!m.pulse) { for (const id of ['pulse', 'darts', 'lamp', 'chime', ...(P.arms || [])]) m[id] = 1; if (P.kills > 40) for (const id of ['mote', 'cantor', 'shrike']) m[id] = 1; } return m; };
  const meet = (id, table, say) => { if (!table[id] || met()[id] || G.demo) return; met()[id] = 1; if (say && !SELF.has(id)) wait.push({ id, table, age: 0 }); };
  // How to call up a weapon: which number, and whether to press it twice
  const keyOf = id => { const W = G.weapons; let i = W.list.findIndex(w => w.id === id), a = 'w'; if (i < 0) { i = W.alts.findIndex(w => w.id === id); a = 's'; } if (i < 0 || G.input.touch.active || G.input.device === 'pad') return ''; const k = bound(G.save.settings, a + (i % 4 + 1)); return i > 3 ? `Press ${k} twice for it.` : `Press ${k} for it.`; };
  G.events.on('unlock', e => { const l = LIGHTS[e.id] || HEAVY[e.id]; meet(e.id, l === LIGHTS[e.id] ? LIGHTS : HEAVY, false); });
  G.events.on('weapon', e => meet(e.id, e.alt ? HEAVY : LIGHTS, G.mode === 'fathoms')); G.events.on('enemy-dead', e => { meet(e.type, CHOIR, false); if (e.enemy?.affix) meet(e.enemy.affix, GILDED, false); });
  const row = (id, l, table) => { const w = [...G.weapons.list, ...G.weapons.alts].find(q => q.id === id), c = table === CHOIR ? TYPES[id]?.color : table === TROUBLES ? null : w?.color ? [w.color.r, w.color.g, w.color.b] : null, on = !!met()[id]; return h('article.song' + (on ? '' : '.unlit'), { tabindex: '-1', 'data-nav': true, style: c ? `--c:${hue(c, .3)}` : null }, h('span.art', { html: glyph(id) }), h('div', {}, h('b', {}, on ? l[0] : table !== LIGHTS && table !== HEAVY ? 'Not yet met' : 'Not yet found'), on ? h('p', {}, l[1]) : null)); };
  const part = (title, sub, table) => { const all = Object.entries(table), n = all.filter(([id]) => met()[id]).length; return h('section.songs', {}, h('h3', {}, title, h('small', {}, `${n} of ${all.length}`)), sub ? h('p.hint', {}, sub) : null, h('div.songrow', {}, all.map(([id, l]) => row(id, l, table)))); };
  // Second natures can be put to sleep and woken again: the weapon goes back to its plain self at once
  const second = () => { const T = G.tempers, all = Object.entries(SECOND); return h('section.songs', {}, h('h3', {}, 'Second natures', h('small', {}, `${all.filter(([id]) => T.has(id)).length} of ${all.length}`)), h('p.hint', {}, 'Found in the deepest hollows, and kept. Each changes how a weapon is used; choose one here to put it to sleep, or to wake it.'), h('div.songrow', {}, all.map(([id, [name, line]]) => {
    const w = G.weapons.kit.def(id), has = T.has(id), c = `--c:${hue([w.color.r, w.color.g, w.color.b], .3)}`, art = h('span.art', { html: glyph(id) }); if (!has) return h('article.song.unlit', { tabindex: '-1', 'data-nav': true }, art, h('div', {}, h('b', {}, 'Not yet found')));
    const word = h('em'), show = b => { const on = T.on(id); b.setAttribute('aria-pressed', on); word.textContent = on ? 'Awake' : 'Asleep'; }, b = h('button.song.second', { type: 'button', 'data-nav': true, style: c, onclick: () => { if (T.set(id, !T.on(id))) { G.audio.play('switch', { rate: T.on(id) ? 1.15 : .8 }); show(b); } } }, art, h('div', {}, h('b', {}, name, h('small', {}, w.name)), h('p', {}, line)), word); show(b); return b;
  }))); };
  return {
    keyOf, line: id => SELF.has(id) ? '' : (LIGHTS[id] || HEAVY[id] || CHOIR[id] || TROUBLES[id])?.[1] || '',
    screen: ({ head, backItem }) => h('section.screen.sheet.songbook', { 'aria-label': 'Songbook' }, head('Songbook', 'Everything you have met so far, and what to do about it.'), h('div.scroll', {}, part('The choir', '', CHOIR), part('The gilded', 'Now and then one of the choir is touched with gold. It is worth more, and it cheats.', GILDED), part('Troubled chimes', '', TROUBLES), part('Lamp weapons', 'Made of light. All but the pulse drink it while they burn.', LIGHTS), part('Heavy weapons', 'Counted, and found as you go.', HEAVY), second()), h('div.under', {}, backItem())),
    // Looks a few times a second at what is near and in view, and says one thing at a time
    update(dt) {
      if (G.state !== 'play' || G.demo || dt <= 0) return; quiet -= dt; if ((scan -= dt) <= 0) { scan = .3; const o = G.player.pos, f = G.player.fwd; for (const e of G.enemies.list || []) { if (met()[e.type] || !e.alive || !CHOIR[e.type]) continue; const x = e.pos.x - o.x, y = e.pos.y - o.y, z = e.pos.z - o.z, d = Math.hypot(x, y, z); if (d < 62 && (x * f.x + y * f.y + z * f.z) / d > .86 && G.world.clear(o, e.pos, 0)) meet(e.type, CHOIR, true); } const c = G.director.phase === 'chimes' && G.director.focus; if (c && c.kind !== 'chime' && (c.site?.busy || c.pos.distanceTo(o) < 48)) meet(c.kind, TROUBLES, false); }
      for (let i = wait.length - 1; i >= 0; i--) if ((wait[i].age += dt) > 20) wait.splice(i, 1); if (wait.length && quiet <= 0 && !G.wardens.active && G.director.phase !== 'fall') { const w = wait.shift(), [name, line] = w.table[w.id]; quiet = 11; G.events.emit('toast', { text: name, sub: line, tone: 'info', time: 5 }); }
    }
  };
}
