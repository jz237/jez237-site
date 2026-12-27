// Everything a hand can do: keys, mouse, touch, gamepad and tilt, turned into one smooth vector per player.
// Vectors are in screen space (x right, y up); the game turns them into world axes through the camera.
const LEFT = { KeyW: [0, 1], KeyS: [0, -1], KeyA: [-1, 0], KeyD: [1, 0] }, RIGHT = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
const STEER = new Set([...Object.keys(LEFT), ...Object.keys(RIGHT), 'Space', 'ShiftLeft', 'ShiftRight', 'Slash', 'Enter', 'NumpadEnter']);
/** How far beyond its dead middle a thumb slides for a full push, by the sensitivity. The base of the stick follows a thumb that slides 8 pixels past that, so turning round is always near. */
const DEAD = 5, reach = (sense) => Math.max(22, Math.min(60, 38 / sense));
const unit = (x, y) => { const l = Math.hypot(x, y); return l > 1 ? [x / l, y / l] : [x, y]; };
export class Input {
  /** hooks: action(name), orbit(dx,dy), zoom(f), any(kind), true if that used the press up; settings: live object from the store */
  constructor(el, settings, hooks) {
    this.el = el; this.s = settings; this.on = hooks; this.keys = new Set(); this.live = false; this.players = 1; this.out = [this.blank(), this.blank()]; this.touches = new Map(); this.sticks = [null, null]; this.point = null; this.ball = [0, 0]; this.gesture = null; this.tilt = [0, 0]; this.pad = {}; this.origin = [null, null]; this.lastKind = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys';
    addEventListener('keydown', (e) => this.key(e)); addEventListener('keyup', (e) => { this.keys.delete(e.code); if (e.code === 'KeyC') this.on.action('look', false); }); addEventListener('blur', () => this.release());
    const o = { passive: false }; el.addEventListener('pointerdown', (e) => this.down(e), o); addEventListener('pointermove', (e) => this.move(e), o); for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => this.up(e)); el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('wheel', (e) => { e.preventDefault(); this.on.zoom(Math.exp(Math.max(-80, Math.min(80, e.deltaY)) * 0.0016)); }, o); for (const t of ['gesturestart', 'gesturechange']) el.addEventListener(t, (e) => e.preventDefault(), o);
  }
  /** The radius of the ring on the glass. */
  get ring() { return reach(this.s.sense) + 8; }
  blank() { return { x: 0, y: 0, turbo: false, brake: false }; }
  release() { this.looking = false; this.keys.clear(); this.touches.clear(); this.sticks = [null, null]; this.point = null; this.ball = [0, 0]; this.gesture = null; for (const o of this.out) Object.assign(o, this.blank()); }
  key(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const text = e.target?.matches?.('input[type=text],input:not([type]),textarea,select');
    if (!e.repeat && this.on.any('keys')) return e.preventDefault(); if (text) return; // true: that key ended the demonstration, and does nothing else
    if (this.live) { this.lastKind = 'keys'; if (STEER.has(e.code)) { this.keys.add(e.code); e.preventDefault(); } if (e.repeat) return; const a = { KeyR: 'restart', KeyP: 'pause', Escape: 'pause', KeyF: 'photo', KeyM: 'mute', KeyH: 'show' }[e.code]; if (e.code === 'KeyC') this.on.action('look', true); if (a) { e.preventDefault(); this.on.action(a); } }
    else if (e.code === 'KeyM' && !e.repeat) this.on.action('mute');
  }
  down(e) {
    this.on.any(e.pointerType); const T = this.touches, now = performance.now(); if (e.pointerType === 'mouse') { this.lastKind = 'mouse'; T.set(e.pointerId, { mouse: true, orbit: e.button !== 0 || !this.live || this.free, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, turbo: e.detail >= 2 }); if (this.live && !this.free && e.button === 0) { this.ball = [0, 0]; } e.preventDefault(); if (document.activeElement && document.activeElement !== document.body && this.live) document.activeElement.blur(); return; }
    this.lastKind = 'touch'; const t = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, at: now, side: this.players > 1 ? (innerWidth > innerHeight ? (e.clientX > innerWidth / 2 ? 1 : 0) : e.clientY < innerHeight / 2 ? 1 : 0) : 0 }; T.set(e.pointerId, t);
    const others = [...T.values()].filter((o) => o !== t && !o.mouse && o.side === t.side); const partner = !others.some((o) => o.turbo) && others.find((o) => now - o.at < 130 && Math.hypot(o.x - o.x0, o.y - o.y0) < 14 && Math.hypot(o.x - t.x, o.y - t.y) < 0.4 * Math.max(innerWidth, innerHeight)); /* farther apart they are two thumbs: one steers, one is turbo, and a third finger that brushes the glass changes nothing */
    if (!this.live || this.free) { t.orbit = true; if (others.length) this.pinch([...T.values()].filter((o) => !o.mouse)); } else if (partner && this.players === 1) { t.camera = partner.camera = true; partner.stick = false; this.sticks[0] = null; this.pinch([partner, t]); } else if (others.some((o) => o.stick)) t.turbo = true; else { t.stick = true; this.sticks[t.side] = t; } e.preventDefault();
  }
  pinch(p) { this.gesture = { p, d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y), x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 }; }
  move(e) {
    const t = this.touches.get(e.pointerId); if (!t) { if (this.looking && e.pointerType === 'mouse') this.on.orbit(e.movementX, e.movementY); return; } const dx = e.clientX - t.x, dy = e.clientY - t.y; t.x = e.clientX; t.y = e.clientY;
    if (this.gesture?.p.includes(t)) { const g = this.gesture, [a, b] = g.p, d = Math.hypot(a.x - b.x, a.y - b.y), x = (a.x + b.x) / 2, y = (a.y + b.y) / 2; if (d > 20 && g.d > 20) this.on.zoom(g.d / d); if (this.panning) this.on.pan?.(x - g.x, y - g.y); else this.on.orbit(x - g.x, y - g.y); g.d = d; g.x = x; g.y = y; return; }
    if (t.orbit) { if (this.panning && t.mouse && (e.buttons & 6 || e.shiftKey)) this.on.pan?.(dx, dy); else this.on.orbit(dx, dy); return; }
    if (t.mouse && this.s.mouse === 'ball') { const k = 0.05 * this.s.sense; this.ball = unit(this.ball[0] + dx * k, this.ball[1] - dy * k); }
  }
  up(e) { const t = this.touches.get(e.pointerId); if (!t) return; this.touches.delete(e.pointerId); if (this.sticks[t.side] === t) this.sticks[t.side] = null; if (this.gesture?.p.includes(t)) this.gesture = null; if (this.live && !this.free && !t.mouse) this.handOver(t.side); if (!this.live && t.orbit) this.on.swipe?.(t.x - t.x0, t.y - t.y0, t.mouse, performance.now() - (t.at || 0)); }
  /** The steering finger left the glass while another rests on it: that one steers from where it is. */
  handOver(side) { if (this.sticks[side]) return; for (const o of this.touches.values()) if (!o.mouse && o.side === side) { o.turbo = o.camera = o.orbit = false; o.stick = true; o.x0 = o.x; o.y0 = o.y; this.sticks[side] = o; return; } }
  /** The device was turned round: what the hands were doing no longer means anything. */
  turned() { this.release(); this.recentre(); }
  async enableTilt(on) {
    if (this.tiltOn) { removeEventListener('deviceorientation', this.tiltOn); this.tiltOn = null; this.tilt = [0, 0]; } if (!on || typeof DeviceOrientationEvent === 'undefined') return false;
    try { if (DeviceOrientationEvent.requestPermission && (await DeviceOrientationEvent.requestPermission()) !== 'granted') return false; } catch { return false; } this.rest = null; this.tiltSeen = false;
    this.tiltOn = (e) => { if (e.beta === null || e.gamma === null) return; this.tiltSeen = true; const a = ((screen.orientation?.angle ?? 0) * Math.PI) / 180, r = [e.gamma * Math.cos(a) + e.beta * Math.sin(a), e.beta * Math.cos(a) - e.gamma * Math.sin(a)]; this.rest ||= r; const d = (v) => { const q = Math.max(0, Math.abs(v) - 2.5) / 16; return Math.sign(v) * Math.min(1, q); }; this.tilt = unit(d(r[0] - this.rest[0]), -d(r[1] - this.rest[1])); }; addEventListener('deviceorientation', this.tiltOn); return true;
  }
  recentre() { this.rest = null; }
  pads() { try { return [...(navigator.getGamepads?.() || [])].filter((p) => p && p.connected && p.axes.length >= 2); } catch { return []; } }
  /** Menu navigation from a pad: returns the newly pressed directions and buttons. */
  poll() { const P = this.pads()[0], now = {}, hit = []; if (P) { const b = (k) => !!P.buttons[k]?.pressed; Object.assign(now, { up: b(12) || P.axes[1] < -0.6, down: b(13) || P.axes[1] > 0.6, left: b(14) || P.axes[0] < -0.6, right: b(15) || P.axes[0] > 0.6, ok: b(0), back: b(1), restart: b(3), shelf: b(2), start: b(9), photo: b(8), prev: b(4), next: b(5) }); for (const k in now) if (now[k] && !this.pad[k]) hit.push(k); } this.pad = now; return hit; }
  /** One player's controls this frame. at: the marble on screen in CSS pixels, for hold-and-point. */
  read(i, dt, at) {
    const o = this.out[i], K = this.keys, two = this.players > 1; let x = 0, y = 0, analog = false, turbo = false, brake = false; for (const [m, who] of [[LEFT, 0], [RIGHT, 1]]) if (!two || who === i) for (const k in m) if (K.has(k)) { x += m[k][0]; y += m[k][1]; }
    if (two) { turbo = i ? K.has('ShiftRight') || K.has('Enter') || K.has('NumpadEnter') : K.has('ShiftLeft'); brake = i ? K.has('Slash') : K.has('Space'); } else { turbo = K.has('ShiftLeft') || K.has('ShiftRight'); brake = K.has('Space'); }
    if (this.looking) { this.on.orbit(x * dt * 420, -y * dt * 420); x = y = 0; } [x, y] = unit(x, y); const pads = this.pads(), P = two ? pads[i] : pads[0];
    if (P) { const ax = P.axes[0], ay = -P.axes[1], l = Math.hypot(ax, ay), b = (k) => P.buttons[k]?.value || 0; if (l > 0.14) { const g = Math.min(1, (l - 0.14) / 0.8) ** 1.25 / l; x = ax * g; y = ay * g; analog = true; this.lastKind = 'pad'; } else { const dx = b(15) - b(14), dy = b(12) - b(13); if (dx || dy) [x, y] = unit(dx, dy); } turbo ||= b(7) > 0.3 || b(6) > 0.3 || b(0) > 0.5; brake ||= b(1) > 0.5; const cx = P.axes[2] || 0, cy = P.axes[3] || 0; if (Math.hypot(cx, cy) > 0.2) this.on.orbit(cx * dt * 420, cy * dt * 300); }
    const st = this.sticks[i]; if (st) { const F = reach(this.s.sense), max = F + 8, dx = st.x - st.x0, dy = st.y - st.y0, l = Math.hypot(dx, dy); if (l > max) { st.x0 += (dx / l) * (l - max); st.y0 += (dy / l) * (l - max); } if (l > DEAD) { const g = Math.min(1, (l - DEAD) / F) ** 1.15 / l; x = dx * g; y = -dy * g; analog = true; } } for (const t of this.touches.values()) if (t.turbo && t.side === i && !t.mouse) turbo = true;
    this.point = null; if (i === 0) for (const t of this.touches.values()) if (t.mouse && !t.orbit) { if (this.s.mouse === 'ball') { [x, y] = this.ball; analog = true; } else if (at) { const dx = t.x - at[0], dy = at[1] - t.y, l = Math.hypot(dx, dy); this.point = { x: t.x, y: t.y, from: at, turbo: t.turbo }; if (l > 12) { const g = Math.min(1, ((l - 12) / 130) * this.s.sense) / l; x = dx * g; y = dy * g; analog = true; } turbo ||= t.turbo; } } this.ball = this.ball.map((v) => v * Math.exp(-dt * 3.2));
    if (this.s.tilt && i === 0 && !x && !y && this.tiltOn) { [x, y] = this.tilt; analog = true; }
    const q = analog ? 1 - Math.exp(-dt / 0.025) : 1 - Math.exp(-dt / 0.03); o.x += (x - o.x) * q; o.y += (y - o.y) * q; if (Math.hypot(o.x, o.y) < 0.004) o.x = o.y = 0; o.turbo = turbo; o.brake = brake; return o; // about 70 ms to 90%
  }
  rumble(i, a) { if (!this.s.haptics) return; const P = this.pads()[this.players > 1 ? i : 0]; a = Math.min(1, a); try { P?.vibrationActuator?.playEffect?.('dual-rumble', { duration: 40 + a * 140, strongMagnitude: a, weakMagnitude: a * 0.6 })?.catch?.(() => {}); } catch { /* unsupported */ } if (this.lastKind === 'touch') try { navigator.vibrate?.(Math.round(6 + a * 34)); } catch { /* blocked */ } }
}
