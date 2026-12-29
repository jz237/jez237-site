// Keyboard, mouse, gamepad and touch, folded into one set of actions.
import { clamp } from './noise.js';
export const DEFAULT_KEYS = { forward: 'KeyW', back: 'KeyS', left: 'KeyA', right: 'KeyD', up: 'Space', down: 'KeyC', rollL: 'KeyQ', rollR: 'KeyE', boost: 'ShiftLeft', fire: 'Mouse0', alt: 'Mouse2', slip: 'Mouse1', lamp: 'KeyF', drop: 'KeyG', map: 'Tab', view: 'KeyV', next: 'KeyX', nextAlt: 'KeyB', level: 'KeyR', guide: 'KeyH', dawn: 'KeyT', comet: 'KeyZ', photo: 'KeyP', w1: 'Digit1', w2: 'Digit2', w3: 'Digit3', w4: 'Digit4', s1: 'Digit5', s2: 'Digit6', s3: 'Digit7', s4: 'Digit8' };
export class Input {
  constructor(canvas, settings) {
    this.canvas = canvas; this.settings = settings; this.down = new Set(); this.hit = new Set(); this.mx = this.my = 0; this.wheel = 0; this.locked = false; this.device = 'keyboard'; this.enabled = false; this.onLockChange = null; this.pad = null; this.padPrev = []; this.aside = null; // while the rack is open the look goes here instead of turning the ship: { x, y } mouse travel, { sx, sy } a stick, { dx, dy } one step of the d-pad
    // Touch UI writes here: move {x,y} strafe/forward, look {x,y}, plus held action names in touch.held
    this.touch = { active: false, mx: 0, my: 0, lx: 0, ly: 0, roll: 0, vert: 0, held: new Set() };
    addEventListener('keydown', e => { if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName) && e.target.type !== 'range') return; if (this.enabled && ['Tab', 'Space', 'ControlLeft', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault(); if (this.enabled && e.ctrlKey && ['KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyR', 'KeyP'].includes(e.code)) e.preventDefault(); if (!e.repeat) { this.down.add(e.code); this.hit.add(e.code); } this.device = 'keyboard'; });
    addEventListener('keyup', e => this.down.delete(e.code)); addEventListener('blur', () => this.down.clear());
    canvas.addEventListener('mousedown', e => { if (!this.enabled) return; if (!this.locked && !this.touch.active) { this.lock(); return; } if (e.button === 1) e.preventDefault(); this.down.add('Mouse' + e.button); this.hit.add('Mouse' + e.button); }); addEventListener('mouseup', e => this.down.delete('Mouse' + e.button)); canvas.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('mousemove', e => { if (this.locked && this.enabled) { this.mx += clamp(e.movementX, -250, 250); this.my += clamp(e.movementY, -250, 250); this.device = 'keyboard'; } }); addEventListener('wheel', e => { if (this.enabled) this.wheel += Math.sign(e.deltaY); }, { passive: true });
    document.addEventListener('pointerlockchange', () => { const had = this.locked; this.locked = document.pointerLockElement === canvas; if (!this.locked) { this.down.delete('Mouse0'); this.down.delete('Mouse2'); this.down.delete('Mouse1'); } if (had !== this.locked) this.onLockChange?.(this.locked); /* a click while the first request is still waiting brings a word of loss for a mouse that was never held: that must not pause the game */ });
  }
  lock() { try { const p = this.canvas.requestPointerLock?.({ unadjustedMovement: true }); p?.catch?.(() => { try { this.canvas.requestPointerLock()?.catch?.(() => { }); } catch { } }); } catch { } }
  unlock() { if (document.pointerLockElement) document.exitPointerLock(); }
  key(a) { return this.settings.keys?.[a] || DEFAULT_KEYS[a]; }
  held(a) { return this.down.has(this.key(a)) || this.touch.held.has(a) || !!this.padHeld?.[a]; }
  pressed(a) { return this.hit.has(this.key(a)) || !!this.padHit?.[a] || this.touchHit?.has(a); }
  tap(a) { (this.touchHit ||= new Set()).add(a); }
  poll() {
    const p = [...(navigator.getGamepads?.() || [])].find(g => g?.connected && g.buttons.length > 9); this.pad = p || null; this.padHeld = {}; this.padHit = {}; if (!p) return; const b = i => (p.buttons[i]?.value || 0) > .35;
    const map = { alt: b(6), fire: b(7), rollL: b(4), rollR: b(5), up: b(0), down: b(1), next: b(3), nextAlt: b(2), map: b(8), boost: b(10), dawn: b(11), lamp: b(12), drop: b(13), guide: b(14), view: b(15) }; for (const k in map) { this.padHeld[k] = map[k]; this.padHit[k] = map[k] && !this.padPrev[k]; } this.padPause = b(9) && !this.padPrev.pause; map.pause = b(9); if (this.aside) { const A = this.aside, H = this.padHit; A.dx += (H.view ? 1 : 0) - (H.guide ? 1 : 0); A.dy += (H.drop ? 1 : 0) - (H.lamp ? 1 : 0); for (const k of ['lamp', 'drop', 'guide', 'view']) this.padHeld[k] = this.padHit[k] = false; } this.padPrev = map; if (Object.values(map).some(Boolean) || p.axes.some(a => Math.abs(a) > .3)) this.device = 'pad';
  }
  // The pilot's wishes this frame: move (x right, y up, z forward) -1..1, turn (yaw, pitch, roll) in radians
  read(dt) {
    const s = this.settings, ax = (a, b) => (this.held(b) ? 1 : 0) - (this.held(a) ? 1 : 0), dz = v => Math.abs(v) < .14 ? 0 : Math.sign(v) * Math.pow((Math.abs(v) - .14) / .86, 1.6), sens = (s.sens ?? 1) * .0021, inv = s.invertY ? -1 : 1, o = { x: ax('left', 'right'), y: ax('down', 'up'), z: ax('back', 'forward'), yaw: -this.mx * sens, pitch: -this.my * sens * inv, roll: ax('rollR', 'rollL') };
    const kx = (this.down.has('ArrowRight') ? 1 : 0) - (this.down.has('ArrowLeft') ? 1 : 0), ky = (this.down.has('ArrowUp') ? 1 : 0) - (this.down.has('ArrowDown') ? 1 : 0); o.yaw -= kx * 1.9 * dt; o.pitch += ky * 1.7 * dt * inv;
    if (this.aside) { const A = this.aside, a = this.pad?.axes, far = i => a ? Math.hypot(a[i], a[i + 1]) : 0, i = far(2) > far(0) ? 2 : 0; A.x += this.mx; A.y += this.my; A.sx = a ? a[i] : 0; A.sy = a ? a[i + 1] : 0; o.yaw = o.pitch = 0; } else if (this.pad) { const a = this.pad.axes, k = (s.padSens ?? 1) * 2.7 * dt; o.x += dz(a[0]); o.z -= dz(a[1]); o.yaw -= dz(a[2]) * k; o.pitch -= dz(a[3]) * k * inv; }
    const t = this.touch; if (t.active) { o.x += t.mx; o.z += t.my; o.yaw -= t.lx * (s.touchSens ?? 1) * .0052; o.pitch -= t.ly * (s.touchSens ?? 1) * .0052 * inv; o.roll += t.roll; o.y += t.vert; t.lx = t.ly = 0; }
    o.x = clamp(o.x, -1, 1); o.y = clamp(o.y, -1, 1); o.z = clamp(o.z, -1, 1); this.mx = this.my = 0; return o;
  }
  endFrame() { this.hit.clear(); this.touchHit?.clear(); this.wheel = 0; this.padPause = false; }
}
