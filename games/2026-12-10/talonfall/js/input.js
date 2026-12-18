// Talonfall 2026 — Keyboard (Remappable), Gamepad (Rumble + Disconnect Pause), Touch (Thumb-Offset Drag), Local 2P Desktop
export const DEFAULT_KEYMAP = {
  up: 'KeyW',
  down: 'KeyS',
  left: 'KeyA',
  right: 'KeyD',
  fire: 'Space',
  bomb: 'KeyJ',
  special: 'KeyK',
  morph: 'KeyE',
  hold: 'KeyQ',
  pause: 'Escape',
  photo: 'KeyP',
  view: 'KeyF',
  boost: 'KeyB',
  roll: 'KeyR',
};

export const DEFAULT_PADMAP = {
  fire: 0,    // A / Cross
  bomb: 2,    // X / Square
  special: 1, // B / Circle
  morph: 3,   // Y / Triangle
  hold: 5,    // RB / R1
  pause: 9,   // Start
};

// True on phones and tablets (a coarse primary pointer), false on a laptop that merely has a touchscreen.
export function prefersTouch() {
  const hasTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  if (!hasTouch || typeof matchMedia !== 'function') return hasTouch;
  return matchMedia('(pointer: coarse)').matches || !matchMedia('(any-pointer: fine)').matches;
}

// 'KeyW' -> 'W', 'ArrowLeft' -> '←', 'ShiftLeft' -> 'L SHIFT': what a key is called on the keyboard.
export function keyLabel(code) {
  const c = String(code || '');
  const named = { Space: 'SPACE', Escape: 'ESC', Enter: 'ENTER', Tab: 'TAB', Backspace: 'BACKSPACE', ArrowUp: '↑', ArrowDown: '↓',
    ArrowLeft: '←', ArrowRight: '→', Minus: '-', Equal: '=', Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'",
    BracketLeft: '[', BracketRight: ']', Backslash: '\\', Backquote: '`', CapsLock: 'CAPS' };
  if (named[c]) return named[c];
  let m;
  if ((m = /^Key([A-Z])$/.exec(c))) return m[1];
  if ((m = /^Digit(\d)$/.exec(c))) return m[1];
  if ((m = /^Numpad(.+)$/.exec(c))) return 'NUM ' + m[1].toUpperCase();
  if ((m = /^(Shift|Control|Alt|Meta)(Left|Right)$/.exec(c))) return (m[2] === 'Left' ? 'L ' : 'R ') + (m[1] === 'Control' ? 'CTRL' : m[1].toUpperCase());
  return c.toUpperCase();
}

export function createInputManager(canvas, callbacks = {}) {
  // A touchscreen laptop is a keyboard machine until its screen is actually touched: start from the primary
  // pointer, and switch to the touch layout on the first real touch on the playfield (onTouchUi).
  let touchUi = prefersTouch();
  const isTouchDevice = touchUi;
  const keys = new Set();
  // Keys pressed since the last poll. A press and release inside one frame still counts for one simulation step.
  // Taps older than a fifth of a second are ignored, so keys pressed in a menu do not fire when the run starts.
  const tapped = new Map();
  const down = (code) => keys.has(code) || performance.now() - (tapped.get(code) ?? -1e9) < 200;
  let keymap = { ...DEFAULT_KEYMAP };
  let padmap = { ...DEFAULT_PADMAP };
  let autoFire = isTouchDevice; // Auto-fire ON by default on touch!
  let toggleFireMode = false;
  let fireToggledOn = false;
  let prevFireHeld = false;
  let wakeLock = null;

  // Touch state: drag anywhere, craft sits ABOVE thumb so thumb never covers it
  const touch = {
    activeId: null,
    lastX: 0,
    lastY: 0,
    dx: 0,
    dy: 0,
    bombHeld: false,
    specialPressed: false,
    morphPressed: false,
    holdHeld: false, boost:false, roll:false,
  };

  // Connected gamepad tracking (for disconnect auto-pause + local 2P)
  const knownPads = new Set();
  let prevPausePad = false;
  let prevSpecialKey = false;
  let prevSpecialPad = [false, false];

  function triggerAutoPause(reason) {
    if (callbacks.onAutoPause) callbacks.onAutoPause(reason);
  }

  let lastTap = '', tapTime = 0;
  function onKeyDown(e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      if (document.activeElement?.tagName !== 'INPUT') e.preventDefault();
    }
    if (document.activeElement?.tagName === 'INPUT') return;
    if (callbacks.onRemapCapture && callbacks.onRemapCapture('key', e.code)) {
      e.preventDefault();
      return;
    }
    if (e.code === keymap.pause && !e.repeat) {
      if (callbacks.onPauseToggle) callbacks.onPauseToggle();
      return;
    }
    if (e.code === keymap.photo && !e.repeat) {
      if (callbacks.onPhotoToggle) callbacks.onPhotoToggle();
      return;
    }
    if (e.code === keymap.view && !e.ctrlKey && !e.metaKey && !e.altKey &&
        !Object.keys(keymap).some(action => action !== 'view' && keymap[action] === e.code)) {
      if (!e.repeat) callbacks.onViewToggle?.();
      return;
    }
    if (!e.repeat && [keymap.left,keymap.right,'ArrowLeft','ArrowRight'].includes(e.code)) {
      const now = performance.now();
      if (lastTap === e.code && now - tapTime < 280) {
        touch.roll = true;
        lastTap = '';
      } else { tapTime = now; lastTap = e.code; }
    }
    if (!e.repeat && e.code === keymap.roll) touch.roll = true;
    keys.add(e.code);
    if (!e.repeat) tapped.set(e.code, performance.now());
  }

  function onKeyUp(e) {
    keys.delete(e.code);
  }

  function onBlur() {
    keys.clear(); tapped.clear(); lastTap = '';
    touch.boost = touch.roll = touch.holdHeld = false;
    touch.activeId = null;
    touch.dx = 0; touch.dy = 0;
    triggerAutoPause('window_blur');
  }

  function onVisibility() {
    if (document.hidden) {
      keys.clear(); tapped.clear();
      triggerAutoPause('tab_hidden');
    }
  }

  function onGamepadConnected(e) {
    knownPads.add(e.gamepad.index);
  }

  function onGamepadDisconnected(e) {
    if (knownPads.has(e.gamepad.index)) {
      knownPads.delete(e.gamepad.index);
      triggerAutoPause('gamepad_disconnect');
    }
  }

  // Touch drag-anywhere steering (ignores clicks on buttons/overlays)
  function onTouchStart(e) {
    if (e.target !== canvas) return;
    if (!touchUi) { touchUi = true; if (callbacks.onTouchUi) callbacks.onTouchUi(); }
    for (const t of e.changedTouches) {
      if (touch.activeId === null) {
        touch.activeId = t.identifier;
        touch.lastX = t.clientX;
        touch.lastY = t.clientY;
        break;
      }
    }
  }

  function onTouchMove(e) {
    if (touch.activeId === null) return;
    for (const t of e.changedTouches) {
      if (t.identifier === touch.activeId) {
        e.preventDefault();
        touch.dx += (t.clientX - touch.lastX);
        touch.dy += (t.clientY - touch.lastY);
        touch.lastX = t.clientX;
        touch.lastY = t.clientY;
        break;
      }
    }
  }

  function onTouchEnd(e) {
    for (const t of e.changedTouches) {
      if (t.identifier === touch.activeId) {
        touch.activeId = null;
        touch.dx = 0; touch.dy = 0;
        break;
      }
    }
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('gamepadconnected', onGamepadConnected);
  window.addEventListener('gamepaddisconnected', onGamepadDisconnected);
  canvas.addEventListener('touchstart', onTouchStart, { passive: true });
  canvas.addEventListener('touchmove', onTouchMove, { passive: false });
  canvas.addEventListener('touchend', onTouchEnd, { passive: true });
  canvas.addEventListener('touchcancel', onTouchEnd, { passive: true });

  function readPad(padIndex) {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = pads[padIndex];
    if (!gp || !gp.connected) return null;
    knownPads.add(gp.index);
    const dead = 0.18;
    let mx = Math.abs(gp.axes[0] || 0) > dead ? gp.axes[0] : 0;
    let mz = Math.abs(gp.axes[1] || 0) > dead ? gp.axes[1] : 0;
    if (gp.buttons[14]?.pressed) mx = -1;
    if (gp.buttons[15]?.pressed) mx = 1;
    if (gp.buttons[12]?.pressed) mz = -1;
    if (gp.buttons[13]?.pressed) mz = 1;

    const btn = (idx) => !!gp.buttons[idx]?.pressed;
    const pauseNow = btn(padmap.pause);
    if (padIndex === 0 && pauseNow && !prevPausePad) {
      if (callbacks.onPauseToggle) callbacks.onPauseToggle();
    }
    if (padIndex === 0) prevPausePad = pauseNow;

    const spNow = btn(padmap.special) || btn(4);
    const spEdge = spNow && !prevSpecialPad[padIndex];
    prevSpecialPad[padIndex] = spNow;

    return {
      mx, mz,
      fire: btn(padmap.fire) || btn(7),
      bomb: btn(padmap.bomb) || btn(6),
      special: spEdge,
      morph: btn(padmap.morph),
      hold: btn(padmap.hold), boost: btn(10), roll: btn(11),
    };
  }

  function poll(localCoop = false, arcade = false) {
    // Keyboard movement (arrows OR remapped WASD)
    let kmx = 0, kmz = 0;
    if (down(keymap.left) || down('ArrowLeft')) kmx -= 1;
    if (down(keymap.right) || down('ArrowRight')) kmx += 1;
    if (down(keymap.up) || down('ArrowUp')) kmz -= 1;
    if (down(keymap.down) || down('ArrowDown')) kmz += 1;
    if (kmx && kmz) { kmx *= 0.7071; kmz *= 0.7071; }

    const kFireRaw = down(keymap.fire) || down('KeyZ');
    const kBomb = down(keymap.bomb) || down('KeyX') || down('ShiftLeft') || down('ShiftRight');
    const kSpecRaw = down(keymap.special) || down('KeyC');
    const kSpecEdge = kSpecRaw && !prevSpecialKey;
    prevSpecialKey = kSpecRaw;
    const kMorph = down(keymap.morph) || down('KeyV') || down('KeyL');
    const boost = down(keymap.boost) || touch.boost;
    const roll = down(keymap.roll) || touch.roll; touch.roll = false;
    const kHold = down(keymap.hold) || down('ControlLeft');
    tapped.clear();

    if (toggleFireMode) {
      if (kFireRaw && !prevFireHeld) fireToggledOn = !fireToggledOn;
      prevFireHeld = kFireRaw;
    }
    const kFire = autoFire || (toggleFireMode ? fireToggledOn : kFireRaw);

    // Touch delta steering (normalized relative to canvas width for crisp thumb feel)
    let tmx = 0, tmz = 0;
    if (touch.activeId !== null && (Math.abs(touch.dx) > 0.1 || Math.abs(touch.dy) > 0.1)) {
      const sens = Math.max(240, Math.min(window.innerWidth, window.innerHeight)) * (arcade ? 0.024 : 0.045);
      tmx = Math.max(-1, Math.min(1, touch.dx / sens));
      tmz = Math.max(-1, Math.min(1, touch.dy / sens));
      // Keep excess motion across fixed steps when a phone delivers touch events in batches.
      touch.dx = arcade ? touch.dx - tmx * sens * .6 : touch.dx * .35;
      touch.dy = arcade ? touch.dy - tmz * sens * .6 : touch.dy * .35;
    }
    const tSpec = touch.specialPressed;
    touch.specialPressed = false;
    const tMorph = touch.morphPressed;
    touch.morphPressed = false;

    const pad0 = readPad(0);
    const pad1 = readPad(1);

    if (localCoop) {
      // Desktop 2P: Keyboard + Gamepad0, OR Gamepad0 + Gamepad1
      const twoPads = !!pad0 && !!pad1;
      const p0 = twoPads
        ? { mx: pad0.mx, mz: pad0.mz, fire: autoFire || pad0.fire, bomb: pad0.bomb, special: pad0.special, morph: pad0.morph, hold: pad0.hold, boost:pad0.boost, roll:pad0.roll }
        : { mx: kmx, mz: kmz, fire: kFire, bomb: kBomb, special: kSpecEdge, morph: kMorph, hold: kHold, boost, roll };
      const p1Src = twoPads ? pad1 : pad0;
      const p1 = p1Src
        ? { mx: p1Src.mx, mz: p1Src.mz, fire: autoFire || p1Src.fire, bomb: p1Src.bomb, special: p1Src.special, morph: p1Src.morph, hold: p1Src.hold, boost:p1Src.boost, roll:p1Src.roll }
        : { mx: 0, mz: 0, fire: false, bomb: false, special: false, morph: false };
      return [p0, p1];
    }

    // Solo: combine keyboard + pad0 + touch seamlessly
    const mx = Math.max(-1, Math.min(1, kmx + (pad0?.mx || 0) + tmx));
    const mz = Math.max(-1, Math.min(1, kmz + (pad0?.mz || 0) + tmz));
    return [{
      mx, mz,
      fire: kFire || !!pad0?.fire || (touchUi && autoFire),
      bomb: kBomb || !!pad0?.bomb || touch.bombHeld,
      special: kSpecEdge || !!pad0?.special || tSpec,
      morph: kMorph || !!pad0?.morph || tMorph,
      boost: boost || !!pad0?.boost, roll: roll || !!pad0?.roll,
      hold: kHold || !!pad0?.hold || touch.holdHeld,
    }];
  }

  function rumble(durationMs = 120, weak = 0.4, strong = 0.7) {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const gp of pads) {
      if (!gp?.vibrationActuator) continue;
      try {
        gp.vibrationActuator.playEffect('dual-rumble', {
          duration: durationMs,
          weakMagnitude: weak,
          strongMagnitude: strong,
        }).catch(() => {});
      } catch {}
    }
  }

  async function requestWakeLock() {
    try {
      if ('wakeLock' in navigator && !wakeLock) {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => { wakeLock = null; });
      }
    } catch {}
  }

  function releaseWakeLock() {
    if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; }
  }

  return {
    get isTouchDevice() { return touchUi; },
    poll,
    rumble,
    requestWakeLock,
    releaseWakeLock,
    setTouchBoost: held => { touch.boost = held; },
    triggerRoll: () => { touch.roll = true; },
    setTouchBomb: (held) => { touch.bombHeld = !!held; },
    triggerTouchSpecial: () => { touch.specialPressed = true; },
    triggerTouchMorph: () => { touch.morphPressed = true; },
    setTouchHold: (held) => { touch.holdHeld = !!held; },
    setOptions: (o = {}) => {
      if (o.autoFire !== undefined) autoFire = !!o.autoFire;
      if (o.toggleFire !== undefined) { toggleFireMode = !!o.toggleFire; fireToggledOn = false; }
      if (o.keymap) keymap = { ...DEFAULT_KEYMAP, ...o.keymap };
      if (o.padmap) padmap = { ...DEFAULT_PADMAP, ...o.padmap };
    },
    getBindings: () => ({ keymap: { ...keymap }, padmap: { ...padmap } }),
    destroy: () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('gamepadconnected', onGamepadConnected);
      window.removeEventListener('gamepaddisconnected', onGamepadDisconnected);
      releaseWakeLock();
    },
  };
}
