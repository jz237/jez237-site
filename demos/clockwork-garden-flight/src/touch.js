// Thumbs: a stick on the left that comes to where it is touched, up / down / land on the right, and the rest of the picture to look round by.
export function touch(flight, $) {
  const pad = $('pad'), nub = $('nub'), ring = $('ring'); let id = null, o = [0, 0]; const R = 46;
  const set = (x, y) => { const l = Math.hypot(x, y), k = l > R ? R / l : 1; x *= k; y *= k; nub.style.transform = `translate(${x}px, ${y}px)`; const a = Math.min(1, l / R), b = a < .14 ? 0 : (a - .14) / .86; flight.tch = b ? [x / R * b / (a || 1), -y / R * b / (a || 1)] : null; };
  pad.addEventListener('pointerdown', (e) => { if (id !== null) return; id = e.pointerId; pad.setPointerCapture(id); const r = pad.getBoundingClientRect(); o = [Math.min(r.right - 60, Math.max(r.left + 60, e.clientX)), Math.min(r.bottom - 60, Math.max(r.top + 60, e.clientY))]; ring.style.left = o[0] - r.left + 'px'; ring.style.top = o[1] - r.top + 'px'; ring.classList.add('on'); set(e.clientX - o[0], e.clientY - o[1]); });
  pad.addEventListener('pointermove', (e) => { if (e.pointerId === id) set(e.clientX - o[0], e.clientY - o[1]); });
  const off = (e) => { if (e.pointerId !== id) return; id = null; set(0, 0); ring.style.left = ring.style.top = ''; ring.classList.remove('on'); }; for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(k, off);
  for (const [b, k] of [['up', 'Space'], ['down', 'KeyQ']]) { const e = $(b); e.addEventListener('pointerdown', (v) => { e.setPointerCapture(v.pointerId); flight.key.add(k); }); for (const q of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(q, () => flight.key.delete(k)); e.addEventListener('contextmenu', (v) => v.preventDefault()); }
  $('act').addEventListener('click', () => flight.act());
}
