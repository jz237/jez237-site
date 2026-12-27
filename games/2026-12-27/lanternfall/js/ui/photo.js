// Photo mode: time stops, the camera comes off its hook.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp } from '../core/noise.js';
import { h, text, flag } from './dom.js';
import { range } from './settings.js';
const V = new THREE.Vector3(), N = new THREE.Vector3(), Q = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
export function createPhoto(G) {
  let on = false, from = 'play', clean = false, fov = 70, expo = 1, roll = 0, was = {}, noteT = 0, busy = false; const pos = new THREE.Vector3(), quat = new THREE.Quaternion(), pts = new Map(); let pinch = 0;
  const rows = [range('Lens', 20, 110, 1, () => fov, v => fov = v, v => v + '\u00b0'), range('Tilt', -180, 180, 1, () => roll, v => roll = v, v => v + '\u00b0'), range('Light', .25, 3, .05, () => expo, v => expo = v, v => v.toFixed(2).replace(/0$/, '') + '\u00d7')], note = h('p.photo-note'), help = h('p.photo-help');
  const glass = h('div.photo-glass'), panel = h('div.photo-panel', {}, ...rows, h('div.photo-btns', {}, h('button.ghost', { type: 'button', 'data-nav': true, 'data-first': true, onclick: () => save() }, 'Save picture'), h('button.ghost', { type: 'button', 'data-nav': true, onclick: () => hide(true) }, 'Hide this'), h('button.ghost', { type: 'button', 'data-nav': true, onclick: () => api.exit() }, 'Done')), help), root = h('section.photo', { hidden: true }, glass, panel, note); document.getElementById('ui').append(root);
  const hide = v => { clean = v; flag(root, 'clean', v); if (v) document.activeElement?.blur?.(); };
  glass.addEventListener('pointerdown', e => { if (clean) { hide(false); return; } glass.setPointerCapture?.(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); pinch = 0; document.activeElement?.blur?.(); }); const up = e => { pts.delete(e.pointerId); pinch = 0; }; glass.addEventListener('pointerup', up); glass.addEventListener('pointercancel', up);
  glass.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1], k = fov / innerHeight * Math.PI / 180 * 1.1; p[0] = e.clientX; p[1] = e.clientY; if (pts.size === 1) { quat.multiply(Q.setFromAxisAngle(Y, dx * k)).multiply(Q.setFromAxisAngle(X, dy * k)); } else { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) lens(fov * pinch / d); pinch = d; V.set(-dx, dy, 0).multiplyScalar(.012).applyQuaternion(quat); step(V); } });
  const lens = v => { fov = Math.round(clamp(v, 20, 110)); rows[0].querySelector('input')._adjust(0); }; glass.addEventListener('wheel', e => { e.preventDefault(); lens(fov * (e.deltaY > 0 ? 1.06 : .94)); }, { passive: false });
  function step(d) { const n = Math.max(1, Math.ceil(d.length() / .6)); for (let i = 0; i < n; i++) { pos.addScaledVector(d, 1 / n); G.world.collide(pos, .7, N); } V.subVectors(pos, G.player.pos); if (V.length() > 60) pos.copy(G.player.pos).addScaledVector(V.normalize(), 60); }
  // Draws one clean frame and hands it over as a PNG straight away, before the browser swaps the buffer
  function save() {
    if (busy) return; busy = true; setTimeout(() => { try { for (let i = 0; i < 6; i++) G.step(1e-4, true); const cv = G.gfx.canvas, d = new Date(), name = `lanternfall-${G.level?.id || 'photo'}-${d.toISOString().slice(0, 19).replace(/[:T]/g, '')}.png`; cv.toBlob(b => { busy = false; if (!b) { say('The picture could not be saved'); return; } const a = h('a', { href: URL.createObjectURL(b), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); api.last = { name, size: b.size }; G.audio.play('photo'); flag(root, 'snap', false); void root.offsetWidth; if (!G.save.settings.reducedFlash) flag(root, 'snap', true); say('Saved as ' + name); }, 'image/png'); } catch (e) { busy = false; console.error(e); say('The picture could not be saved'); } }, 0);
  }
  const say = s => { text(note, s); flag(note, 'on', true); noteT = 3; };
  const api = {
    root, last: null, save, get open() { return on; },
    enter() {
      if (on || !G.level || G.demo || (G.state !== 'play' && G.state !== 'paused')) return; if (G.map.open) G.map.toggle(false); from = G.state; on = true; clean = false; const c = G.gfx.camera; was = { fov: c.fov, expo: G.gfx.post.exposure, blur: G.gfx.q.blur }; G.gfx.q.blur = 0; G.setState('photo'); pos.copy(c.position); quat.copy(G.player.quat); if (!G.player.chase) { V.set(3.2, 1.8, 9).applyQuaternion(quat); const l = V.length(); V.divideScalar(l); const hh = G.world.raycast(pos, V, l, .9); pos.addScaledVector(V, hh < 0 ? l : Math.max(0, hh)); }
      fov = Math.round(clamp(c.fov, 20, 110)); expo = 1; roll = 0; for (const r of rows) r.querySelector('input')._adjust(0); root.hidden = false; hide(false); const t = G.input.touch.active; text(help, t ? 'Left thumb moves, right thumb looks, pinch for the lens' : G.input.device === 'pad' ? 'Sticks move and look, B when you are done' : 'Drag to look, fly with the usual keys, wheel for the lens, Enter saves'); G.gfx.cut(); requestAnimationFrame(() => root.querySelector('[data-first]').focus({ preventScroll: true })); G.audio.play('ui-pick');
    },
    exit(quiet) { if (!on) return; on = false; root.hidden = true; const c = G.gfx.camera; c.fov = was.fov; G.gfx.q.blur = was.blur; G.gfx.post.exposure = was.expo; G.gfx.cut(); if (quiet) return; G.audio.play('ui-back'); if (from === 'paused') { G.player.camera(0); G.setState('paused'); } else G.resume(); },
    // Called while the state is 'photo'
    camera(dt) { const g = G.input, w = g.read(Math.max(dt, .001)), sp = (g.held('boost') ? 26 : 9) * dt; if (dt > .001) { V.set(w.x, w.y, -w.z).multiplyScalar(sp).applyQuaternion(quat); step(V); quat.multiply(Q.setFromAxisAngle(Y, w.yaw)).multiply(Q.setFromAxisAngle(X, w.pitch)); if (w.roll) { roll = Math.round(((roll + w.roll * dt * 70 + 540) % 360 - 180)); rows[1].querySelector('input')._adjust(0); } quat.normalize(); } const c = G.gfx.camera; c.position.copy(pos); c.quaternion.copy(quat).multiply(Q.setFromAxisAngle(Z, roll * Math.PI / 180)); c.fov = fov; G.gfx.post.exposure = was.expo * expo; },
    update(dt) { if (noteT > 0 && (noteT -= dt) <= 0) flag(note, 'on', false); G.photoClean = on; }, back() { clean ? hide(false) : api.exit(); }, toggle() { hide(!clean); }
  };
  return api;
}
