// The settings page: every row works with keys, mouse, touch and gamepad, and applies at once.
import { DEFAULT_KEYS } from '../core/input.js';
import { h, keyName, bound } from './dom.js';
const ACTIONS = [['forward', 'Forward'], ['back', 'Back'], ['left', 'Slide left'], ['right', 'Slide right'], ['comet', 'Comet (or double-tap boost)'], ['dawn', 'Daybreak'], ['up', 'Rise'], ['down', 'Sink'], ['rollL', 'Roll left'], ['rollR', 'Roll right'], ['boost', 'Boost'], ['slip', 'Slip aside'], ['level', 'Level out'], ['fire', 'Fire'], ['alt', 'Heavy weapon'], ['next', 'Next weapon (hold for all)'], ['nextAlt', 'Next heavy (hold for all)'], ['lamp', 'Headlight'], ['drop', 'Set a lamp'], ['map', 'Map'], ['guide', 'Show the way'], ['view', 'Change view'], ['photo', 'Photo mode'], ['w1', 'Weapon 1'], ['w2', 'Weapon 2'], ['w3', 'Weapon 3'], ['w4', 'Weapon 4'], ['s1', 'Heavy 1'], ['s2', 'Heavy 2'], ['s3', 'Heavy 3'], ['s4', 'Heavy 4']];
export const DIFFICULTY = ['Gentle', 'True', 'Merciless'];
const DIFF_LINE = ['Less harm, more time. For the sights.', 'As the hollows were meant to be flown.', 'They wake faster and hit harder.'];
const PACES = ['Unhurried', 'Steady', 'Swift'], PACE_LINE = ['Slow and wide-eyed. Boost to hurry.', 'Time to look about you. Boost to hurry.', 'All of it faster, the ship most of all.'];
let listening = null, cancel = null;
export const isListening = () => !!listening;
export const cancelListening = () => cancel?.();
export function choice(label, options, get, set, note) {
  const val = h('span.val'), sub = note ? h('small') : null, row = h('button.row.choice', { type: 'button', 'data-nav': true }, h('span.name', {}, label, sub), h('span.pick', { 'aria-hidden': 'true' }, h('i.prev'), val, h('i.next')));
  const show = () => { const i = Math.max(0, options.findIndex(o => o[0] === get())); val.textContent = options[i][1]; if (sub) sub.textContent = note(options[i][0]); row.setAttribute('aria-label', label + ': ' + options[i][1]); }, step = d => { const i = options.findIndex(o => o[0] === get()), n = (Math.max(0, i) + d + options.length) % options.length; set(options[n][0]); show(); };
  row._adjust = step; row.addEventListener('click', e => { const r = val.parentNode.getBoundingClientRect(); step(e.clientX && e.clientX > r.left && e.clientX < r.left + r.width * .3 ? -1 : 1); }); show(); row._show = show; return row;
}
export function range(label, min, max, stepBy, get, set, fmt) {
  const out = h('output'), inp = h('input', { type: 'range', min, max, step: stepBy, 'data-nav': true, 'aria-label': label }), row = h('label.row.range', {}, h('span.name', {}, label), inp, out);
  const show = () => { inp.value = get(); inp.style.setProperty('--v', (get() - min) / (max - min)); out.textContent = fmt(get()); }; inp.addEventListener('input', () => { set(+inp.value); show(); }); inp._adjust = d => { set(Math.round(Math.min(max, Math.max(min, get() + d * stepBy)) * 1000) / 1000); show(); }; show(); return row;
}
export function buildSettings(G, sound) {
  const S = G.save.settings, save = () => G.save.write(), set = (k, f) => v => { S[k] = v; save(); f?.(v); sound('ui-move'); }, onoff = [[true, 'On'], [false, 'Off']], pc = v => Math.round(v * 100) + '%', x = v => v.toFixed(2).replace(/0$/, '') + '\u00d7';
  const tog = (label, k, f, flip) => choice(label, onoff, () => flip ? !S[k] : !!S[k], v => set(k, f)(flip ? !v : v));
  const quality = v => { G.autoQuality = v === 'auto'; const q = v === 'auto' ? (matchMedia('(pointer: coarse)').matches ? 'low' : 'high') : v; if (G.gfx.quality !== q || G.gfx.dyn !== 1) G.gfx.setQuality(q); }, group = (title, ...rows) => h('section.group', {}, h('h3', {}, title), ...rows);
  const keys = h('div.keys'), fill = () => { keys.replaceChildren(...ACTIONS.map(([a, name]) => { const k = h('kbd', {}, bound(S, a)); return h('button.row.key', { type: 'button', 'data-nav': true, 'aria-label': name + ': ' + bound(S, a), onclick: () => listen(a, k) }, h('span.name', {}, name), k); })); };
  function listen(a, k) {
    if (listening) return; k.textContent = 'Press a key'; k.classList.add('wait'); const done = code => { removeEventListener('keydown', kd, true); removeEventListener('mousedown', md, true); listening = cancel = null; if (code) { S.keys ||= {}; const was = S.keys[a] || DEFAULT_KEYS[a]; for (const [b] of ACTIONS) if (b !== a && (S.keys[b] || DEFAULT_KEYS[b]) === code) S.keys[b] = was; S.keys[a] = code; save(); sound('ui-pick'); } const i = ACTIONS.findIndex(q => q[0] === a); fill(); keys.children[i]?.focus({ preventScroll: true }); };
    const kd = e => { e.preventDefault(); e.stopImmediatePropagation(); done(e.code === 'Escape' ? null : e.code); }, md = e => { e.preventDefault(); e.stopImmediatePropagation(); done('Mouse' + e.button); }; listening = a; cancel = () => done(null); setTimeout(() => { if (listening !== a) return; addEventListener('keydown', kd, true); addEventListener('mousedown', md, true); }, 0);
  } fill();
  const reset = h('button.row.plain', { type: 'button', 'data-nav': true, onclick: () => { S.keys = {}; save(); fill(); sound('ui-back'); } }, 'Put the keys back as they were'); let sure = false; const wipe = h('button.row.plain', { type: 'button', 'data-nav': true, onclick: () => { if (!sure) { sure = true; wipe.textContent = 'Press again to forget all hollows and scores'; return; } G.sketch?.pages?.clear(); G.save.wipe(); sure = false; wipe.textContent = 'Forgotten'; sound('ui-back'); }, onblur: () => { if (sure) { sure = false; wipe.textContent = 'Forget my progress'; } } }, 'Forget my progress');
  return h('div.scroll.settings', {},
    group('Play', choice('Difficulty', DIFFICULTY.map((n, i) => [i, n]), () => S.difficulty, set('difficulty'), v => DIFF_LINE[v]), choice('Pace', PACES.map((n, i) => [i, n]), () => S.pace, set('pace'), v => PACE_LINE[v]), tog('Keep level', 'autoLevel'), tog('Inside the cockpit', 'cockpit'), tog('Aiming mark', 'crosshair')),
    group('Picture', choice('Quality', [['auto', 'Automatic'], ['low', 'Low'], ['medium', 'Medium'], ['high', 'High'], ['ultra', 'Ultra']], () => S.quality, set('quality', quality), v => v === 'auto' ? 'Trades sharpness for a steady frame rate' : ''), range('Field of view', 60, 105, 1, () => S.fov, set('fov'), v => v + '\u00b0'), range('Screen shake', 0, 1.5, .1, () => S.shake, set('shake'), pc), range('Motion blur', 0, 1.5, .1, () => S.blur, set('blur'), pc), tog('Reduced flashes', 'reducedFlash'), tog('Show frame rate', 'fps')),
    group('Sound', range('Everything', 0, 1, .05, () => S.master, set('master'), pc), range('Music', 0, 1, .05, () => S.music, set('music'), pc), range('Effects', 0, 1, .05, () => S.sfx, set('sfx'), pc), range('Voice', 0, 1, .05, () => S.voice, set('voice'), pc)),
    group('Hands', range('Mouse speed', .2, 3, .05, () => S.sens, set('sens'), x), range('Stick speed', .3, 2.5, .05, () => S.padSens, set('padSens'), x), range('Touch speed', .3, 2.5, .05, () => S.touchSens, set('touchSens'), x), tog('Invert up and down', 'invertY'), tog('Touch: fire when a target is in sight', 'touchFire')),
    h('section.group.wide', {}, h('h3', {}, 'Keys'), keys, reset, wipe));
}
