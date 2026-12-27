// Hands on the sky: mouse, touch, keyboard and gamepad, turned into a handful of plain intentions.
// target() returns the thing that should receive them (the battle or the chart), or null.
export function createInput({ stage, canvas, target, onKind, onPad }) {
  const P = new Map(); let kind = 'mouse', grab = null, pinch = null, lastTap = 0;
  const setKind = (k) => { if (k !== kind) { kind = k; document.documentElement.dataset.input = k; onKind?.(k); } };
  document.documentElement.dataset.input = kind;
  const typing = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && !/^(range|checkbox|radio)$/.test(e.target.type);
  addEventListener('pointerdown', (e) => setKind(e.pointerType === 'touch' ? 'touch' : 'mouse'), true);

  // ---- a page that has just been turned does not listen yet, so presses meant for the last one cannot spill on to it
  const shutUntil = { key: 0, point: 0, most: 0 }, swallowed = new Set(); let eaten = false;
  /** Ignore Enter, Space and the A button for ms, and the mouse and fingers for point ms. */
  function guard(ms = 500, point = 0) { const n = performance.now(); shutUntil.key = n + ms; shutUntil.point = n + point; shutUntil.most = n + 2500; }
  /** Somebody still hammering away is still talking to the last page: every early press keeps the door shut a little longer. */
  function early(what) { const n = performance.now(); if (n >= shutUntil[what]) return false; shutUntil[what] = Math.min(shutUntil.most, Math.max(shutUntil[what], n + 300)); return true; }
  const stop = (e) => { e.preventDefault(); e.stopImmediatePropagation(); };
  addEventListener('keydown', (e) => {
    const confirm = e.key === 'Enter' || e.key === ' ' && !typing(e); if (!confirm && e.key !== 'Escape') return;
    if (e.repeat) return stop(e);                               // a held key says a thing once
    if (confirm && early('key')) { setKind('keys'); swallowed.add(e.key); stop(e); } else swallowed.delete(e.key);
  }, true);
  addEventListener('keyup', (e) => { if (swallowed.delete(e.key)) stop(e); }, true);
  addEventListener('pointerdown', (e) => { eaten = e.isTrusted && !e.target.closest?.('.skipper,.ribbon,.modals') && early('point'); if (eaten) stop(e); }, true);
  for (const n of ['click', 'dblclick']) addEventListener(n, (e) => { if (eaten && e.isTrusted && e.detail) stop(e); }, true);
  // Some browsers pinch the whole page whatever the style sheet says.
  document.addEventListener('gesturestart', (e) => { if (/^(battle|chart)$/.test(document.documentElement.dataset.page) && !document.querySelector('.modal.on') && !((window.visualViewport?.scale || 1) > 1.02)) e.preventDefault(); });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  canvas.addEventListener('pointerdown', (e) => {
    const t = target(); if (!t) return; if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur?.();
    e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch { /* synthetic */ } P.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now() });
    if (P.size === 2) { if (grab?.on) t.cancelDrag?.(grab.what); grab = null; const [a, b] = [...P.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), a: Math.atan2(b.y - a.y, b.x - a.x), y: (a.y + b.y) / 2 }; return; }
    if (P.size > 2) return;
    const right = e.button === 2 || e.button === 1; grab = { id: e.pointerId, what: right ? 'orbit' : t.grabAt?.(e.clientX, e.clientY, e.pointerType === 'touch') || 'orbit', on: false, touch: e.pointerType === 'touch' };
    if (grab.what !== 'orbit' && grab.what !== 'aim-new') { grab.on = true; t.startDrag?.(grab.what, e.clientX, e.clientY); }
  });
  canvas.addEventListener('pointermove', (e) => {
    const t = target(); if (!t) return; const q = P.get(e.pointerId);
    if (!q) { if (e.pointerType !== 'touch') t.hoverAt?.(e.clientX, e.clientY); return; }
    const dx = e.clientX - q.x, dy = e.clientY - q.y; q.x = e.clientX; q.y = e.clientY;
    if (pinch && P.size >= 2) {
      const [a, b] = [...P.values()], d = Math.hypot(a.x - b.x, a.y - b.y), an = Math.atan2(b.y - a.y, b.x - a.x), y = (a.y + b.y) / 2; let da = an - pinch.a; if (da > Math.PI) da -= Math.PI * 2; if (da < -Math.PI) da += Math.PI * 2;
      if (pinch.d > 0) (t.zoom || ((f) => stage.rig.zoom(f)))(d / pinch.d); (t.orbit || ((x, z) => stage.rig.orbit(x, z)))(-da, (y - pinch.y) * .16); pinch = { d, a: an, y }; return;
    }
    if (!grab || grab.id !== e.pointerId) return;
    if (!grab.on && Math.hypot(e.clientX - q.x0, e.clientY - q.y0) > (grab.touch ? 9 : 5)) { grab.on = true; if (grab.what === 'aim-new') { grab.what = 'aim'; t.startDrag?.('aim', e.clientX, e.clientY); } }
    if (!grab.on) return;
    if (grab.what === 'orbit') (t.orbit || ((x, z) => stage.rig.orbit(x, z)))(-dx * .0042, dy * .12); else t.moveDrag?.(grab.what, e.clientX, e.clientY);
  });
  const up = (e) => {
    const q = P.get(e.pointerId); if (!q) return; P.delete(e.pointerId); const t = target(); if (P.size < 2) pinch = null;
    if (!grab || grab.id !== e.pointerId) return; const g = grab; grab = null; if (!t) return;
    if (e.type === 'pointercancel') { if (g.on) t.cancelDrag?.(g.what); return; }
    const still = Math.hypot(e.clientX - q.x0, e.clientY - q.y0) < (g.touch ? 10 : 5);
    if (g.on && g.what !== 'orbit') t.endDrag?.(g.what, still);
    if (still) { const n = performance.now(), twice = n - lastTap < 320; lastTap = n; t.tapAt?.(e.clientX, e.clientY, g.touch, twice, g.what); }
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', (e) => { if (!P.size && e.pointerType !== 'touch') target()?.hoverAt?.(-1, -1); });
  canvas.addEventListener('wheel', (e) => { const t = target(); if (!t) return; e.preventDefault(); (t.zoom || ((f) => stage.rig.zoom(f)))(Math.exp(-Math.sign(e.deltaY) * Math.min(120, Math.abs(e.deltaY)) * .0012)); }, { passive: false });

  // ---- keyboard: single keys go to the target; held keys are read each frame
  const held = new Set();
  addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key.toLowerCase() !== 'z' || e.metaKey && e.key.toLowerCase() !== 'z' || e.altKey) return;
    if (!['Shift', 'Control', 'Meta', 'Alt'].includes(e.key)) setKind('keys'); if (typing(e)) return; const t = target(true);
    if (!t) { const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0, el = e.target; if (e.key === 'Enter' && (el === document.body || el === canvas)) { focusStep(1); e.preventDefault(); } else if (d && !/^(range|radio)$/.test(el.type) && !el.closest?.('[role=radiogroup]')) { if (focusStep(d)) e.preventDefault(); } else if (PAGING[e.key] && !/^(range|radio)$/.test(el.type) && scrollPage(PAGING[e.key])) e.preventDefault(); return; }
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; held.add(k); const onButton = e.target.closest?.('button,a,input,[role=menuitemradio]');
    if (onButton && (k === 'Enter' || k === ' ')) return; if (t.key?.(k, e)) e.preventDefault();
  });
  addEventListener('keyup', (e) => held.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key)); addEventListener('blur', () => held.clear());

  // ---- gamepad
  const was = []; let rep = 0, padSeen = false;
  const press = (b, i) => { const now = !!b[i]?.pressed || (b[i]?.value || 0) > .6, w = was[i]; was[i] = now; return now && !w; };
  function pad(dt) {
    const g = navigator.getGamepads?.() || []; let p = null; for (const q of g) if (q && q.connected && q.mapping === 'standard') { p = q; break; } if (!p) return;
    const dz = (v) => (Math.abs(v) < .18 ? 0 : v), ax = p.axes.map(dz), b = p.buttons, any = ax.some(Boolean) || b.some((q) => q.pressed); if (any) { setKind('pad'); if (!padSeen) { padSeen = true; onPad?.(); } }
    const names = ['a', 'b', 'x', 'y', 'lb', 'rb', 'lt', 'rt', 'select', 'start', 'ls', 'rs', 'up', 'down', 'left', 'right'], hit = []; names.forEach((n, i) => { if (press(b, i)) hit.push(n); });
    rep -= dt; const t = target(true);
    for (const n of hit) { if ((n === 'a' || n === 'rt') && early('key')) continue; if (t?.pad?.(n)) continue; menuPad(n); }
    if (!t?.sticks && ax[3]) { const q = openPage(); if (q) q.scrollTop += ax[3] * dt * 900; }
    if (t?.sticks) t.sticks(ax[0] || 0, ax[1] || 0, ax[2] || 0, ax[3] || 0, dt, hit.length); else if (rep <= 0 && (Math.abs(ax[1]) > .6 || Math.abs(ax[0]) > .6)) { rep = .22; menuPad(Math.abs(ax[1]) > Math.abs(ax[0]) ? (ax[1] > 0 ? 'down' : 'up') : ax[0] > 0 ? 'right' : 'left'); }
  }
  function menuPad(n) {
    if (n === 'a') { const f = document.activeElement; if (f && f !== document.body) f.click?.(); else focusStep(1); } else if (n === 'down' || n === 'right') { if (!slide(1)) focusStep(1); } else if (n === 'up' || n === 'left') { if (!slide(-1)) focusStep(-1); }
    else if (n === 'b' || n === 'start') dispatchEvent(new CustomEvent('bw-back'));
    function slide(d) { const f = document.activeElement; if (!(n === 'left' || n === 'right') || f?.type !== 'range') return false; f.value = +f.value + d * (+f.step || 1); f.dispatchEvent(new Event('input', { bubbles: true })); return true; }
  }
  return { held, pad, guard, get kind() { return kind; }, focusStep };
}
/** The sheet of paper being read, if it is longer than the screen. */
function openPage() {
  const root = document.querySelector('.songpage.on') || document.querySelector('.modal.on:not([inert])') || document.querySelector('.modal:not([hidden]):not([inert])') || document.querySelector('.screen.on');
  for (const e of root?.querySelectorAll('.leafin,.scroller') || []) if (e.scrollHeight > e.clientHeight + 3) return e; return null;
}
const PAGING = { PageDown: .85, PageUp: -.85, End: 1e4, Home: -1e4 };
/** Turn the paper by so many of its own heights. Says whether it moved. */
function scrollPage(k) { const e = openPage(); if (!e) return false; const was = e.scrollTop; e.scrollTop = was + k * e.clientHeight; return Math.abs(e.scrollTop - was) > .5; }

/** Move focus through whatever can be pressed right now, in reading order, and turn the paper where nothing is left to press. Says whether anything changed. */
export function focusStep(d) {
  const root = document.querySelector('.songpage.on') || document.querySelector('.modal:not([hidden]):not([inert])') || document.querySelector('.screen.on') || document.body, was = document.activeElement, paper = openPage();
  const all = [...root.querySelectorAll('button,a[href],input,summary,[tabindex="0"]')].filter((e) => { if (e.disabled || e.closest('[inert]') || e.offsetParent === null) return false; const shut = e.closest('details:not([open])'); return !shut || e.tagName === 'SUMMARY' && e.parentElement === shut; });
  const i = all.indexOf(was); if (paper && (was === paper || !all.length || i >= 0 && (d > 0 ? i === all.length - 1 : i === 0)) && scrollPage(d * .22)) return true;
  for (let k = 1; k <= all.length; k++) { const j = i < 0 ? (d > 0 ? k - 1 : all.length - k) : (i + d * k + all.length * k) % all.length; if (all[j] === paper && all.length > 1) continue; all[j].focus(); if (document.activeElement === all[j] && all[j] !== was) return true; }
  return false;
}
