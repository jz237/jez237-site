// Talonfall 2026 — Menu plumbing: dialog semantics, focus handling and gamepad navigation for every menu.
// Nothing here knows about the game: it works on what is visible in the page.
//   - every .modal is announced as a dialog, takes the focus when it opens and gives it back when it closes;
//   - Tab stays inside the menu on top;
//   - a gamepad moves the focus with the stick or D-pad, A presses, B goes back, Start resumes a paused flight.
// Pad buttons act on release, so a button that closes a menu is not still held when the flight resumes.

const FOCUSABLE = 'button, select, input, a[href], [tabindex]:not([tabindex="-1"])';

function visible(el) {
  return !el.disabled && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
}
function focusables(root) {
  return [...root.querySelectorAll(FOCUSABLE)].filter(visible);
}
function topModal() {
  const open = [...document.querySelectorAll('.modal')].filter((m) => !m.hidden && m.getClientRects().length > 0);
  return open[open.length - 1] || null;
}
// The menu a pad would be steering right now: the dialog on top, a cutscene's buttons, or the title screen.
function menuRoot() {
  const modal = topModal();
  if (modal) return modal;
  for (const id of ['cutscene-overlay', 'title-screen']) {
    const el = document.getElementById(id);
    if (el && !el.hidden && el.getClientRects().length > 0) return el;
  }
  return null;
}
function firstChoice(root) {
  const all = focusables(root);
  return all.find((el) => el.hasAttribute('data-autofocus'))
    // otherwise the first control that is not the close button; never a text box (it would raise a phone keyboard)
    || all.find((el) => !el.classList.contains('close-x') && !(el.tagName === 'INPUT' && el.type === 'text'))
    || all[0] || null;
}

export function setupMenus() {
  // ---- dialogs ----
  const wasOpen = new WeakMap();
  const returnTo = new WeakMap();
  let n = 0;
  for (const modal of document.querySelectorAll('.modal')) {
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    const heading = modal.querySelector('h2');
    if (heading) {
      if (!heading.id) heading.id = `dialog-title-${++n}`;
      modal.setAttribute('aria-labelledby', heading.id);
    }
    wasOpen.set(modal, !modal.hidden);
    new MutationObserver(() => {
      const open = !modal.hidden;
      if (open === wasOpen.get(modal)) return;
      wasOpen.set(modal, open);
      if (open) {
        const from = document.activeElement;
        if (from && from !== document.body && !modal.contains(from)) returnTo.set(modal, from);
        // wait a frame: several menus fill themselves in right after they are shown
        requestAnimationFrame(() => {
          if (modal.hidden || topModal() !== modal || modal.contains(document.activeElement)) return;
          firstChoice(modal)?.focus({ preventScroll: true });
        });
      } else {
        const back = returnTo.get(modal);
        returnTo.delete(modal);
        const lost = !document.activeElement || document.activeElement === document.body || modal.contains(document.activeElement);
        if (back && lost && back.isConnected && visible(back)) back.focus({ preventScroll: true });
      }
    }).observe(modal, { attributes: true, attributeFilter: ['hidden'] });
  }

  // Tab stays inside the menu on top
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || e.altKey || e.ctrlKey || e.metaKey) return;
    const modal = topModal();
    if (!modal) return;
    const all = focusables(modal);
    if (!all.length) return;
    const i = all.indexOf(document.activeElement);
    const next = e.shiftKey ? (i <= 0 ? all.length - 1 : i - 1) : (i === all.length - 1 || i < 0 ? 0 : i + 1);
    if (i < 0 || (e.shiftKey && i === 0) || (!e.shiftKey && i === all.length - 1)) {
      e.preventDefault();
      all[next].focus();
    }
  });

  // ---- gamepad ----
  let ring = null;
  function setRing(el) {
    if (ring && ring !== el) ring.classList.remove('pad-focus');
    ring = el;
    if (el) el.classList.add('pad-focus');
  }
  for (const ev of ['pointerdown', 'keydown']) window.addEventListener(ev, () => setRing(null), { passive: true, capture: true });

  function focusOn(el) {
    if (!el) return;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    setRing(el);
  }
  function current(root) {
    const a = document.activeElement;
    return a && a !== document.body && root.contains(a) && visible(a) ? a : null;
  }
  function adjust(el, dir) {
    if (el.tagName === 'SELECT') {
      const i = Math.max(0, Math.min(el.options.length - 1, el.selectedIndex + dir));
      if (i === el.selectedIndex) return true;
      el.selectedIndex = i;
    } else if (el.tagName === 'INPUT' && el.type === 'range') {
      if (dir > 0) el.stepUp(); else el.stepDown();
    } else return false;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }
  function move(root, dx, dy) {
    const from = current(root);
    if (!from) return focusOn(firstChoice(root));
    if (dx && adjust(from, dx)) return;
    const a = from.getBoundingClientRect();
    const ax = a.left + a.width / 2, ay = a.top + a.height / 2;
    let best = null, bestScore = Infinity;
    for (const el of focusables(root)) {
      if (el === from) continue;
      const b = el.getBoundingClientRect();
      const bx = b.left + b.width / 2, by = b.top + b.height / 2;
      // distance along the pressed direction, measured between the facing edges; sideways drift costs double
      const along = dx ? (dx > 0 ? b.left - a.right : a.left - b.right) : (dy > 0 ? b.top - a.bottom : a.top - b.bottom);
      const centre = dx ? (bx - ax) * dx : (by - ay) * dy;
      if (centre <= 1) continue;
      const across = dx ? Math.abs(by - ay) : Math.abs(bx - ax);
      const overlap = dx ? Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) : Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const score = Math.max(0, along) + (overlap > 0 ? 0 : across * 2) + across * 0.15;
      if (score < bestScore) { bestScore = score; best = el; }
    }
    if (best) focusOn(best);
  }
  function press(root) {
    const el = current(root) || firstChoice(root);
    if (!el) return;
    if (el !== document.activeElement) return focusOn(el);
    if (el.tagName === 'SELECT') {                 // A steps through a list and wraps round
      el.selectedIndex = (el.selectedIndex + 1) % el.options.length;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return;
    }
    el.click();
  }
  function back(root) {
    const close = root.id && root.querySelector(`[data-close="${root.id}"]`);
    if (close) return close.click();
    resume(root);
  }
  function resume(root) {
    for (const id of ['btn-resume', 'av-resume', 'btn-cs-resume']) {
      const b = document.getElementById(id);
      if (b && root.contains(b) && visible(b)) return b.click();
    }
  }

  const held = new Map();      // button index -> true while down
  const stale = new Set();     // buttons that were already down when the menu changed: ignored until released
  let lastRoot = null, dirHeld = '', dirAt = 0, dirRepeat = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let gp = null;
    for (const p of pads) if (p && p.connected) { gp = p; break; }
    if (!gp) { lastRoot = null; return; }
    const root = menuRoot();
    const isDown = (i) => !!gp.buttons[i]?.pressed;
    const buttons = [0, 1, 9];
    if (root !== lastRoot) {
      // a menu just opened or closed: whatever is held now belongs to what came before
      lastRoot = root;
      for (const i of buttons) { held.set(i, false); if (isDown(i)) stale.add(i); else stale.delete(i); }
      dirHeld = 'wait';
      return;
    }
    if (!root) return;
    for (const i of buttons) {
      const downNow = isDown(i), was = held.get(i);
      if (stale.has(i)) { if (!downNow) stale.delete(i); continue; }   // still the press that opened this menu
      held.set(i, downNow);
      if (was && !downNow) {
        if (i === 0) press(root); else if (i === 1) back(root); else resume(root);
        return;
      }
    }
    const x = gp.axes[0] || 0, y = gp.axes[1] || 0;
    const dir = isDown(14) || x < -0.55 ? 'l' : isDown(15) || x > 0.55 ? 'r' : isDown(12) || y < -0.55 ? 'u' : isDown(13) || y > 0.55 ? 'd' : '';
    if (dirHeld === 'wait') { if (!dir) dirHeld = ''; return; }
    if (!dir) { dirHeld = ''; return; }
    if (dir !== dirHeld) { dirHeld = dir; dirAt = now; dirRepeat = 380; }
    else if (now - dirAt < dirRepeat) return;
    else { dirAt = now; dirRepeat = 150; }
    move(root, dir === 'l' ? -1 : dir === 'r' ? 1 : 0, dir === 'u' ? -1 : dir === 'd' ? 1 : 0);
  }
  requestAnimationFrame(tick);

  return { topModal, menuRoot };
}
