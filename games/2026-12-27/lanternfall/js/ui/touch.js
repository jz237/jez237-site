// Thumbs on glass: a stick that appears under the left thumb, the view under the right, and a small arc of buttons.
import { h, flag, svg } from './dom.js';
const I = { // line drawings, one idea each
  fire: '<circle cx="12" cy="12" r="3"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>', alt: '<path d="M12 3l3.500 7v7l-3.500 4-3.500-4v-7zM12 10v5"/>', boost: '<path d="M6 13l6-7 6 7M6 19l6-7 6 7"/>', up: '<path d="M6 15l6-7 6 7"/>', down: '<path d="M6 9l6 7 6-7"/>', rollL: '<path d="M5 9a8 8 0 1 1 0 6M5 4v5h5"/>', rollR: '<path d="M19 9a8 8 0 1 0 0 6M19 4v5h-5"/>',
  drop: '<path d="M12 3v3M7 10l5-4 5 4-1.500 9h-7z"/>', guide: '<path d="M5 19c1-6 5-4 7-7s2-6 6-7M18 5l-4 0M18 5l0 4"/>', map: '<path d="M4 7l5-2 6 2 5-2v12l-5 2-6-2-5 2zM9 5v12M15 7v12"/>', pause: '<path d="M9 6v12M15 6v12"/>'
};
I.slip = '<path d="M3 12h12M11 7l5 5-5 5M20 5v14"/>'; I.comet = '<path d="M20 4l-9 9M15 3l-5 5M21 9l-5 5"/><circle cx="8" cy="16" r="4"/>'; I.dawn = '<path d="M12 3c3 4 5 6 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 1 1 1 2 2 2 1-3 0-5 1-8z"/>';
export function createTouch(G) {
  const T = G.input.touch, stick = h('div.stick', {}, h('i')), knob = stick.firstChild, area = h('div.pads'), btns = {}, hint = h('p.turn', {}, 'Turn the screen sideways for more room'); let base = null, stickId = null, lookId = null, lx = 0, ly = 0, far = false, holdT = 0;
  const btn = (name, label, opts = {}) => {
    const b = btns[name] = h('button.tb.tb-' + name, { type: 'button', tabindex: '-1', 'aria-label': label, html: svg(24, 24, I[name]) }); let id = null, px = 0, py = 0;
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); id = e.pointerId; try { b.setPointerCapture(id); } catch { } px = e.clientX; py = e.clientY; b.classList.add('on'); opts.down?.(); if (opts.hold) T.held.add(name); if (opts.tap || opts.hold) G.input.tap(name); });
    b.addEventListener('pointermove', e => { if (e.pointerId !== id || !opts.look) return; T.lx += e.clientX - px; T.ly += e.clientY - py; px = e.clientX; py = e.clientY; }); const up = e => { if (e.pointerId !== id) return; id = null; b.classList.remove('on'); T.held.delete(name); opts.up?.(); }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); return b;
  };
  const root = h('section.touch', { 'aria-hidden': 'true' }, area, stick,
    h('div.t-right', {}, btn('fire', 'Fire', { hold: true, look: true }), btn('alt', 'Heavy weapon', { hold: true, look: true }), btn('boost', 'Boost', { hold: true, look: true }), btn('slip', 'Slip aside', { tap: true, look: true }), btn('comet', 'Comet', { tap: true }), btn('dawn', 'Daybreak', { tap: true }), btn('up', 'Rise', { down: () => T.vert = 1, up: () => T.vert = 0 }), btn('down', 'Sink', { down: () => T.vert = -1, up: () => T.vert = 0 })),
    h('div.t-left', {}, btn('rollL', 'Roll left', { down: () => T.roll = 1, up: () => T.roll = 0 }), btn('rollR', 'Roll right', { down: () => T.roll = -1, up: () => T.roll = 0 }), btn('drop', 'Set a lamp', { tap: true }), btn('guide', 'Show the way', { tap: true })), h('div.t-top', {}, btn('map', 'Map', { tap: true }), btn('pause', 'Pause', { down: () => G.pause() })), hint); document.getElementById('ui').append(root);
  const finger = () => document.documentElement.classList.add('finger'); if (matchMedia('(pointer:coarse)').matches) finger(); /* the menus make their rows tall enough before the first touch too */
  const activate = on => { if (T.active === on) return; T.active = on; if (on) finger(); document.documentElement.classList.toggle('touching', on); if (!on) clear(); };
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { G.input.device = 'touch'; activate(true); } }, true); addEventListener('mousemove', e => { if (T.active && G.input.locked) activate(false); }); addEventListener('keydown', e => { if (T.active && G.state === 'play' && !matchMedia('(pointer: coarse)').matches && /^(Key[WASD]|Space)$/.test(e.code)) activate(false); }); if (matchMedia('(pointer: coarse)').matches) activate(true);
  area.addEventListener('pointerdown', e => {
    e.preventDefault(); try { area.setPointerCapture(e.pointerId); } catch { } const left = e.clientX < innerWidth * .44; if (left && stickId === null) { stickId = e.pointerId; const m = 62; base = { x: Math.max(m, e.clientX), y: Math.min(innerHeight - m, e.clientY) }; stick.style.transform = `translate(${base.x}px,${base.y}px)`; flag(stick, 'on', true); moveStick(e); } else if (lookId === null) { lookId = e.pointerId; lx = e.clientX; ly = e.clientY; holdT = 0; }
  });
  function moveStick(e) { let dx = e.clientX - base.x, dy = e.clientY - base.y; const d = Math.hypot(dx, dy), m = 52; far = d > m * (far ? 1.35 : 1.65); if (d > m) { dx *= m / d; dy *= m / d; } knob.style.transform = `translate(${dx}px,${dy}px)`; const k = Math.hypot(dx, dy) / m, s = k < .12 ? 0 : (k - .12) / .88 / Math.max(k, .01); T.mx = dx / m * s; T.my = -dy / m * s; flag(stick, 'far', far); if (far) T.held.add('boost'); else if (!btns.boost.classList.contains('on')) T.held.delete('boost'); }
  area.addEventListener('pointermove', e => { if (e.pointerId === stickId) moveStick(e); else if (e.pointerId === lookId) { T.lx += e.clientX - lx; T.ly += e.clientY - ly; lx = e.clientX; ly = e.clientY; } });
  const up = e => { if (e.pointerId === stickId) { stickId = null; T.mx = T.my = 0; T.held.delete('boost'); flag(stick, 'on', false); flag(stick, 'far', false); } else if (e.pointerId === lookId) { lookId = null; if (!btns.fire.classList.contains('on')) T.held.delete('fire'); } }; area.addEventListener('pointerup', up); area.addEventListener('pointercancel', up);
  function clear() { T.mx = T.my = T.lx = T.ly = T.roll = T.vert = 0; T.held.clear(); stickId = lookId = null; flag(stick, 'on', false); for (const k in btns) btns[k].classList.remove('on'); }
  let was = false;
  return {
    clear, get active() { return T.active; },
    update(dt) { const on = T.active && !G.demo && !G.map.open && (G.state === 'play' || G.state === 'photo'); if (on !== was) { was = on; clear(); } flag(root, 'on', on); flag(root, 'photo', G.state === 'photo'); if (!on) return; flag(btns.dawn, 'ready', G.powers.dawn >= 1); flag(btns.comet, 'ready', G.powers.cometCool <= 0 && G.player.light >= G.powers.COMET_COST * G.mods.get('comet')); flag(btns.slip, 'ready', G.player.boost >= G.slip.cost()); if (G.state === 'play' && lookId !== null && G.save.settings.touchFire) { holdT += dt; if (holdT > .15 && G.hud.target) T.held.add('fire'); else if (!btns.fire.classList.contains('on')) T.held.delete('fire'); } }
  };
}
