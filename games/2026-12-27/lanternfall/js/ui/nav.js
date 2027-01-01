// One way of moving through menus for keys, mouse, touch and gamepad. Items are elements with data-nav; the lantern hangs beside whichever has focus.
export function createNav(G, { root, back, sound }) {
  let enabled = () => true, padPrev = {}, rep = 0, repDir = '';
  const items = () => [...(root()?.querySelectorAll('[data-nav]') || [])].filter(e => !e.disabled && e.getClientRects().length), cur = () => root()?.contains(document.activeElement) && document.activeElement.hasAttribute('data-nav') ? document.activeElement : null;
  function focus(el, quiet) { if (!el || el === document.activeElement) return; el.focus({ preventScroll: true }); el.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }); if (!quiet) sound('ui-move'); }
  function move(dx, dy) {
    const all = items(), c = cur(); if (!all.length) return; if (!c) return focus(all[0]); if (dy && c._turn?.(dy)) return; /* the field for the letters, with a gamepad */ if (dx && c._adjust) { c._adjust(dx); return; } const a = c.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2, page = dy && c.closest('.scroll'); let best = null, bs = 1e9, inside = false; // up and down, what lies further on in the same page comes before a button that stands still beside it
    for (const e of all) { if (e === c || dx && (e.matches('.chapter') && !c.matches('.chapter') || e.closest('.groups') !== c.closest('.groups') || c.matches('.feat') && !e.matches('.feat'))) continue; const b = e.getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height / 2, along = dx ? (bx - ax) * dx : (by - ay) * dy, off = dx ? Math.abs(by - ay) : Math.max(0, Math.abs(bx - ax) - (a.width + b.width) / 2 * .9) + Math.abs(b.left - a.left) * .05; if (along < 4) continue; const s = along + off * 2.2, near = !!page && off < 60 && page.contains(e); if (inside && !near) continue; if (near && !inside) { inside = true; bs = 1e9; } if (s < bs) { bs = s; best = e; } }
    if (!best && dy) { const i = all.indexOf(c); best = dy > 0 ? all[0] : all[all.length - 1]; if (Math.abs(i - all.indexOf(best)) < 1) return; } if (best && !c.matches('.chapter') && best.matches('.chapter')) best = root().querySelector('.chapter.on') || best; if (best) focus(best);
  }
  addEventListener('keydown', e => {
    if (!enabled() || e._used) return; if (G.state === 'photo' && /^(Key[WASD]|Space)$/.test(e.code)) { e.preventDefault(); if (document.activeElement !== document.body) document.activeElement.blur(); return; } const typing = e.target?.tagName === 'INPUT' && e.target.type !== 'range', k = e.code, d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] }[k];
    const leaf = !typing && root()?._flip && { KeyQ: -1, PageUp: -1, KeyE: 1, PageDown: 1 }[k]; if (k === 'Escape') { e.preventDefault(); e._used = true; back(); } else if (leaf) { e.preventDefault(); root()._flip(leaf); } else if (d && !(typing && (!k.startsWith('Arrow') || d[0]))) { e.preventDefault(); move(...d); } else if ((k === 'Enter' || k === 'NumpadEnter' || k === 'Space') && !typing) { const c = cur(); if (c && c.tagName !== 'INPUT') { e.preventDefault(); if (!e.repeat) c.click(); } else if (!c) { e.preventDefault(); move(0, 1); } }
  }, true);
  let on = null, rest = 0; // data-still: the pointer passes over it; data-rest: only a pointer that stops on it chooses it
  document.addEventListener('pointermove', e => { if (e.pointerType === 'touch' || !enabled()) return; const el = e.target.closest?.('[data-nav]'); if (el && root()?.contains(el) && !el.disabled && el !== document.activeElement && document.activeElement?.type !== 'text' && !el.hasAttribute('data-still')) { if (el.hasAttribute('data-rest')) { if (el !== on || Math.abs(e.movementX) + Math.abs(e.movementY) > 2) { on = el; clearTimeout(rest); rest = setTimeout(() => { if (on === el && el.isConnected && enabled() && !el.hasAttribute('data-still')) focus(el); }, 120); } return; } on = null; focus(el); } else on = el; }, { passive: true });
  return {
    items, cur, focus, move, enable(f) { enabled = f; },
    first(sel) { const r = root(), el = (sel && r?.querySelector(sel)) || r?.querySelector('[data-first]:not([disabled])') || items()[0]; focus(el, true); },
    // Polled each frame, because gamepads have no events
    pad(dt) {
      const p = G.input.pad; if (!p) { padPrev = {}; return null; } const b = i => (p.buttons[i]?.value || 0) > .4, now = { a: b(0), b: b(1), start: b(9), y: b(3), x: b(2), l: b(4), r: b(5), right: b(15) }, hit = {}; for (const k in now) { hit[k] = now[k] && !padPrev[k] && padPrev.ready; } padPrev = { ...now, ready: true }; if (!enabled()) return hit; if (G.state === 'photo') { if (hit.b) back(); return hit; }
      const dx = b(15) || p.axes[0] > .55 ? 1 : b(14) || p.axes[0] < -.55 ? -1 : 0, dy = b(13) || p.axes[1] > .55 ? 1 : b(12) || p.axes[1] < -.55 ? -1 : 0, key = dx + ',' + dy; if (dx || dy) { if (key !== repDir) { repDir = key; rep = .38; move(dy ? 0 : dx, dy); } else if ((rep -= dt) <= 0) { rep = .11; move(dy ? 0 : dx, dy); } } else repDir = ''; if (Math.abs(p.axes[3]) > .3) { const s = root()?.querySelector('.scroll'); if (s) s.scrollTop += p.axes[3] * dt * 900; }
      if (hit.l || hit.r) root()?._flip?.(hit.r ? 1 : -1); if (hit.a) (cur() || items()[0])?.click(); if (hit.b) back(); return hit;
    }
  };
}
