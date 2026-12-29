// Sound that can be seen: rings that run out from whatever makes a noise. The Covered House paints with them (twists/hearing-paint.js); anywhere else the same call is a rolling shell of light, so troubles and wardens may use it in every hollow.
// ring(pos, metres, color, speed = 40, tag): color is a name from HUE, [r, g, b] or a THREE.Color. Returns the ring { pos, R, r now, was, speed, color, tag, t }, which belongs to a pool: do not keep it.
// reach(pos, rad = 0, tag): the ring whose front passes over that place in this very frame, or null. Works with and without the twist. Ask after main.js has updated G.hear, once a frame.
// Places may be vectors or [x, y, z]. wipe(pos, r): takes the paint away there. show(pos, r): that ball keeps its own colours in this frame (call it every frame, like a light). keep(pos, r): it keeps them for good; returns { off() }. All three do nothing without the twist.
// sink: whoever draws the rings instead of the shells: { ring(o), wipe, show, keep }, each optional. Set in load, taken away in reset.
import * as THREE from '../../vendor/three.module.min.js';
export const HUE = { ivory: [.95, .90, .78], green: [.22, .80, .34], brown: [.62, .36, .16], clay: [.82, .46, .26], blue: [.18, .46, 1], gold: [1, .86, .52], vermilion: [1, .22, .06], red: [1, .10, .05], yellow: [1, .74, .08] }, CALM = { vermilion: [.95, .45, .50] };
const V = new THREE.Vector3(), SIZE = 14, LINGER = .35, put = (o, p) => Array.isArray(p) ? o.fromArray(p) : o.set(p.x, p.y, p.z), NONE = Object.freeze({ off() { } }); // seconds a ring stands at its full width before it is given up
export function createHear(G) {
  const pool = Array.from({ length: SIZE }, () => ({ on: false, pos: new THREE.Vector3(), color: new THREE.Color(), R: 0, r: 0, was: 0, speed: 40, t: 0, tag: '', n: 0 })), calm = () => !!G.save.settings.reducedFlash; let last = 0, n = 0;
  const H = {
    rings: pool, sink: null,
    ring(pos, R, color = 'ivory', speed = 40, tag = '') {
      if (!pos || !(R > 0) || !(speed > 0)) return null; let o = pool[0]; for (const q of pool) { if (!q.on) { o = q; break; } if (q.t * q.speed / q.R > o.t * o.speed / o.R) o = q; }
      o.on = true; put(o.pos, pos); const c = typeof color === 'string' ? calm() && CALM[color] || HUE[color] || HUE.ivory : color; if (Array.isArray(c)) o.color.setRGB(c[0], c[1], c[2]); else o.color.setRGB(c.r, c.g, c.b); o.R = R; o.r = o.was = o.t = 0; o.speed = speed; o.tag = tag; o.n = ++n;
      if (H.sink?.ring) H.sink.ring(o); else G.gfx.wave(o.pos, o.color, { speed, life: R / speed, strength: calm() ? .4 : 1, wide: 3 }); return o;
    },
    reach(pos, rad = 0, tag) { put(V, pos); for (const o of pool) { if (!o.on || o.r <= o.was || tag && o.tag !== tag) continue; const d = Math.max(0, o.pos.distanceTo(V) - rad); if (d <= o.R && d <= o.r && (d > o.was || !o.was)) return o; } return null; },
    wipe(pos, r) { H.sink?.wipe?.(put(V, pos), r); }, show(pos, r) { H.sink?.show?.(put(V, pos), r); }, keep(pos, r) { return H.sink?.keep?.(put(V, pos), r) || NONE; },
    // Goes by the picture's clock and may be called twice in a frame: the second time nothing has passed
    update() { const dt = G.gfx.time - last; if (!(dt > 0)) { if (dt < 0) last = G.gfx.time; return; } last = G.gfx.time; for (const o of pool) { if (!o.on) continue; o.t += dt; o.was = o.r; o.r = Math.min(o.R, o.t * o.speed); if (o.t * o.speed > o.R + LINGER * o.speed) o.on = false; } },
    reset() { for (const o of pool) o.on = false; H.sink = null; last = G.gfx.time; }
  };
  return H;
}
