// The rack: hold `next` or `nextAlt` (or a weapon's name on glass) and every weapon of that kind lies open on a board while the world runs slow.
// Slide to one and let go. A short press still steps on by one, when it is let go.
// The board stands as the number keys do: a column for a key, up to three weapons under it. The looks are plain for now; the handling is what others may build on.
import { clamp } from '../core/noise.js';
import { h, text, flag, bound } from './dom.js';
import { glyph } from './lore.js';
const HOLD = .24, KEYS = 4, NONE = -1, BOTH = ['next', 'nextAlt'];
export function createRack(G) {
  const S = G.save.settings, name = h('b'), note = h('span'), grid = h('div.rack-grid'), heads = Array.from({ length: KEYS }, () => h('i.rack-key')), dot = h('i.rack-dot'), board = h('div.rack-board', {}, h('p.rack-name', {}, name, note), grid, dot), root = h('section.rack', {}, board);
  const press = { next: NONE, nextAlt: NONE }, cells = [], R = { root, board, cells, open: '', at: 0, t: 0, HOLD };
  let fed = false, x = 0, y = 0, x0 = 0, y0 = 0, finger = false, slid = false, wait = 0, rect = null, base = null;
  const arr = () => R.open === 'nextAlt' ? G.weapons.alts : G.weapons.list, now = () => R.open === 'nextAlt' ? G.weapons.secondary : G.weapons.primary;
  function show(a) {
    R.open = a; R.at = now(); R.t = 0; wait = -1; base = null; slid = false; G.input.aside = { x: 0, y: 0, sx: 0, sy: 0, dx: 0, dy: 0 }; grid.replaceChildren(...heads); cells.length = 0; const L = arr(), P = G.input.touch.active || G.input.device === 'pad';
    heads.forEach((e, i) => text(e, P ? '' : bound(S, (a === 'nextAlt' ? 's' : 'w') + (i + 1))));
    L.forEach((w, i) => { if (w.stub) return; const el = h('span.rack-cell' + (w.unlocked ? '' : '.locked') + (w.max && !w.ammo ? '.out' : ''), { style: `--c:${w.css};grid-column:${i % KEYS + 1};grid-row:${Math.floor(i / KEYS) + 2}`, html: w.unlocked ? glyph(w.id) : '' }, w.unlocked && w.max ? h('small', {}, String(w.ammo)) : null); grid.append(el); cells.push({ el, i, w, x: 0, y: 0 }); });
    flag(root, 'on', true); flag(root, 'heavy', a === 'nextAlt'); place(); mark(true); G.audio.play('rack', { gain: .7 }); G.events.emit('rack', { open: true, alt: a === 'nextAlt' });
  }
  // Under a thumb the board stands just above it; otherwise beside the sight, lamps left and heavies right (style.css)
  function place() {
    flag(root, 'thumb', finger); board.style.left = board.style.top = ''; if (finger) { const b = board.getBoundingClientRect(), W = innerWidth, H = innerHeight, m = 8; board.style.left = clamp(x0 - b.width / 2, m, Math.max(m, W - b.width - m)) + 'px'; board.style.top = clamp(y0 - b.height - 30, m, Math.max(m, H - b.height - m)) + 'px'; }
    for (const c of cells) { const b = c.el.getBoundingClientRect(); c.x = b.left + b.width / 2; c.y = b.top + b.height / 2; } rect = grid.getBoundingClientRect(); const c = cells.find(q => q.i === R.at); if (!finger && c) { x = c.x; y = c.y; }
  }
  function mark(first) { for (const c of cells) flag(c.el, 'at', c.i === R.at); const w = arr()[R.at]; text(name, w.name); text(note, w.max ? `${w.ammo} left` : ''); board.style.setProperty('--c', w.css); if (!first) G.audio.play('ui-move', { gain: .5 }); }
  const go = i => { if (i !== R.at) { R.at = i; mark(); } };
  // The nearest one that is aboard
  const nearest = () => { let b = null, bd = 1e9; for (const c of cells) { if (!c.w.unlocked) continue; const d = Math.hypot(c.x - x, c.y - y); if (d < bd) { bd = d; b = c; } } return b; };
  // One step of a stick, the d-pad or the wheel
  function step(dx, dy) { const f = cells.find(c => c.i === R.at); let b = null, bs = 1e9; for (const c of cells) { if (c === f || !c.w.unlocked) continue; const X = c.x - f.x, Y = c.y - f.y, along = X * dx + Y * dy, off = Math.abs(X * dy - Y * dx); if (along < 6) continue; const s = along + off * 2; if (s < bs) { bs = s; b = c; } } if (b) { x = b.x; y = b.y; go(b.i); } }
  function shut(take) {
    const a = R.open, w = a && arr()[R.at]; R.open = ''; finger = false; G.input.aside = null; flag(root, 'on', false); if (!a) return; G.events.emit('rack', { open: false, alt: a === 'nextAlt', id: take ? w.id : '' }); if (take) { G.weapons.select(w.id); if (!G.demo) (G.save.progress.seen ||= {}).rack = 1; }
  }
  function slide(I, dt) {
    const A = I.aside; if (!A) return; if (I.wheel) { const n = cells.length, d = Math.sign(I.wheel), f = cells.findIndex(c => c.i === R.at); for (let j = 1; j < n; j++) { const c = cells[(f + d * j + n * 4) % n]; if (c.w.unlocked) { x = c.x; y = c.y; go(c.i); break; } } }
    if (finger) { if (slid) { const c = y > rect.bottom + 22 ? null : nearest(); go(c ? c.i : now()); } } // back where the thumb began: nothing changes
    else if (A.x || A.y) { x = clamp(x + A.x, rect.left, rect.right); y = clamp(y + A.y, rect.top, rect.bottom); A.x = A.y = 0; const c = nearest(); if (c) go(c.i); }
    if (A.dx || A.dy) { step(A.dx, A.dx ? 0 : A.dy); A.dx = A.dy = 0; }
    // a stick that was already flying the ship counts only once it has moved
    base ||= { x: A.sx, y: A.sy }; if (base.x !== 9 && Math.hypot(A.sx - base.x, A.sy - base.y) > .45) base.x = 9; if (Math.hypot(A.sx, A.sy) > .55 && base.x === 9) { if ((wait -= dt) <= 0) { wait = wait < -.5 ? .3 : .19; const side = Math.abs(A.sx) > Math.abs(A.sy); step(side ? Math.sign(A.sx) : 0, side ? 0 : Math.sign(A.sy)); } } else wait = -1;
  }
  // Called by the weapons once a frame while the pilot has the ship. True while the board is open
  R.hands = I => {
    fed = true; const dt = G.rawDt || 0; if (G.map?.open) { if (R.open) shut(false); press.next = press.nextAlt = NONE; }
    if (R.open) slide(I, dt);
    for (const a of BOTH) {
      if (I.pressed(a) && press[a] === NONE) press[a] = 0; else if (press[a] >= 0) press[a] += dt; if (press[a] === NONE) continue;
      if (!I.held(a)) { press[a] = NONE; if (R.open === a) { shut(true); } else if (a === 'next') G.weapons.next(); else G.weapons.nextAlt(); } else if (!R.open && !G.map?.open && press[a] >= HOLD) show(a);
    }
    if (!R.open) return false; R.t += dt; if (R.t < 5) G.slowmo = Math.max(G.slowmo, .06); /* the world waits five seconds, not for ever */ return true;
  };
  // A finger on a weapon's name (hud.js). down: it has just come
  R.point = (px, py, down) => { if (down) { x0 = px; y0 = py; finger = true; slid = false; } x = px; y = py; if (Math.hypot(px - x0, py - y0) > 14) slid = true; };
  R.lift = () => { if (!R.open) finger = false; };
  // Never mind: nothing is chosen
  R.cancel = () => { press.next = press.nextAlt = NONE; finger = false; if (R.open) shut(false); };
  // From the flight display, last in the frame: whoever loses the ship (pause, death, the end) lets go of the rack
  R.update = () => { if (!fed || G.state !== 'play') { if (R.open || press.next >= 0 || press.nextAlt >= 0) R.cancel(); } fed = false; if (!R.open) return; const r = board.getBoundingClientRect(); flag(dot, 'on', !finger); if (!finger) dot.style.transform = `translate(${(x - r.left).toFixed(1)}px,${(y - r.top).toFixed(1)}px)`; };
  addEventListener('blur', () => R.cancel());
  return R;
}
