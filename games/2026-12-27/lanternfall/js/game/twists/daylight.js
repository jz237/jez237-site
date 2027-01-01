// The Open String's rule: in the sun you have a shadow, and what has a shadow is seen. In the shade nobody knows you are there.
// G.twists.current. What others ask: lit (the ship is in the sun, .15 s late, so that nothing flickers at an edge), k (the same, eased 0..1), sun(p) 0..1, shown (s left in which a shot from the shade gives the ship away), peace (s left in which nobody begins), sweep (s left of the shadows running over the land), quiet (s in which nothing notices the ship at all: set it to give a first look), step (chimes that sing)
//   hidden(e) and truce(e) are given to the enemies as C.hidden and C.truce (enemies.js), began(e) as C.began · refuge() is where the autopilot goes when it is hurt · rest, shadows, out: open-rest.js, open-shadows.js, string-out.js
import * as THREE from '../../../vendor/three.module.min.js';
import { damp } from '../../core/noise.js';
import { createRest } from '../open-rest.js'; import { createShadows } from '../open-shadows.js'; import { createStringOut } from './string-out.js';
const EDGE = .15, FILL = 5, SHOWN = 2.5, SWEEP = 12, PEACE = 20, ATFIRST = 120, FIGHT = 8, CLOSE = 20, MILD = .25, SHADE = 45, FLASH = 130, AWAKE = 5;
export function createDaylight(G) {
  const rest = G.rest = createRest(G), shadows = G.shadows = createShadows(G), out = createStringOut(G), at = new THREE.Vector3(), V = new THREE.Vector3(), W = new THREE.Vector3(), blows = []; let level = null, turnT = 0, fired = 99, shots = 0, stillT = 0, look = 0, awake = 0, refugeT = 0, refugeN = 0, again = 0, shadeT = 0, was = false;
  const T = {
    rest, shadows, out, lit: false, k: 0, shown: 0, peace: 0, sweep: 0, quiet: 0, step: 0, blows, get on() { return !!level; }, get fired() { return fired; },
    sun: p => { const v = G.open.sunAt(p); return G.open.dust ? v : v * rest.shade(p); },
    // Nobody sees what sits still in a resting place, nor what has only just come out. In the shade the ship is seen from close by, or by the flash of its own shots. null: ask the eyes
    hidden(e) {
      if (e.friend) return null; if (rest.on || T.quiet > 0) return true; if (e.T.open && !e.awake && awake >= AWAKE) return true; if (e.d < CLOSE || T.lit) return null; return e.d > (T.shown > 0 ? FLASH : SHADE) ? true : null;
    },
    // Looking is allowed: true while this one may only look. One at a time (on Hard two), then a peace, unless the pilot is shooting: then the old machines fight as they do everywhere, and only those of the open still take turns
    truce(e) {
      if (e.friend) return false; if (rest.on || T.quiet > 0 || T.sweep > 0) return true; for (const b of blows) if (b.e === e) return false; const busy = fired < FIGHT; if (!T.step && !busy && e.d > ATFIRST) return true; if (busy && !e.T.open) return false; return T.peace > 0 || blows.length > (G.save.settings.difficulty > 1 ? 1 : 0);
    },
    // The cards of the machines wait: not in the first look, and not in the five seconds after a bell, which belong to the bell
    mute: () => out.look > 0 || T.sweep > SWEEP - 5,
    began(e) { if (e.friend || fired < FIGHT && !e.T.open) return; const b = { e, t: 0 }; blows.push(b); },
    load(l) {
      T.reset(); if (!l.land) return; level = l; rest.load(l); shadows.load(l); out.load(l); T.lit = was = T.sun(G.player.pos) > .5; T.k = T.lit ? 1 : 0; hook();
    },
    update(dt) {
      if (!level) return; hook(); if (dt <= 0) return; const P = G.player, C = G.enemies, D = G.director, now = T.sun(P.pos) > (T.lit ? .42 : .58);
      if (now !== T.lit) { if ((turnT += dt) >= EDGE) { turnT = 0; T.lit = now; G.events.emit('daylight', { lit: now }); G.audio.play(now ? 'sun-in' : 'sun-out', { gain: .5 }); } } else turnT = 0; T.k = damp(T.k, T.lit ? 1 : 0, 9, dt); P.refuelSun = T.lit ? FILL : 0; P.mild = out.look > 0 && fired > out.at ? 0 /* the first look costs nothing */ : fired < FIGHT || D.phase !== 'chimes' && D.phase !== 'gate' ? 1 : MILD;
      const n = D.stats ? D.stats.shots + D.stats.alts : 0; if (n > shots) { fired = 0; if (!T.lit) T.shown = SHOWN; } else fired += dt; shots = n; T.shown = Math.max(0, T.shown - dt); T.sweep = Math.max(0, T.sweep - dt); T.quiet = Math.max(0, T.quiet - dt); T.peace = Math.max(0, T.peace - dt * (fired < FIGHT ? 3 : 1));
      for (let i = blows.length - 1; i >= 0; i--) { const b = blows[i]; b.t += dt; if (b.e.alive && b.e.token && b.t < 8) continue; blows.splice(i, 1); T.peace = PEACE; }
      // Any shade is a place to breathe
      const w = G.want, moves = w && Math.abs(w.x) + Math.abs(w.y) + Math.abs(w.z) > .12; stillT = !T.lit && !moves && P.alive && P.vel.lengthSq() < 4 ? stillT + dt : 0; if (stillT > 1.5 && P.hull < 60) P.hull = Math.min(60, P.hull + 2 * dt);
      suns(C); rest.update(dt); out.update(dt); words(dt); refugeT = Math.max(0, refugeT - dt); again = Math.max(0, again - dt);
    },
    // Hurt and in the open: the nearest shade, for twelve seconds at the most or until the hull is whole enough
    refuge() {
      const P = G.player; if (!level || !P.alive) return null; if (refugeT > 0) { if (P.hull < 70) return at; refugeT = 0; again = 12; return null; } if (P.hull >= 50 || !T.lit || again > 0) return null; again = 1; const q = near(P.pos, 110); if (!q) return null; at.copy(q); refugeT = 12; again = 24; refugeN++; return at;
    },
    get refuges() { return refugeN; }, near: (p, r) => near(p, r),
    bot() { return null; },
    reset() { if (level) { rest.reset(); shadows.reset(); out.reset(); G.player.refuelSun = 0; G.player.mild = 1; const C = G.enemies; C.hidden = C.truce = C.began = C.mute = null; } level = null; blows.length = 0; T.lit = false; T.k = T.shown = T.peace = T.sweep = T.quiet = T.step = 0; turnT = stillT = look = refugeT = refugeN = again = shadeT = shots = 0; fired = 99; }
  };
  const hook = () => { const C = G.enemies; C.mute = T.mute; C.hidden = T.hidden; C.truce = T.truce; C.began = T.began; };
  // Whom does the sun shine on? A few each frame. It wakes whom it finds asleep
  function suns(C) { const L = C.list; awake = 0; for (const e of L) if (e.T.open && e.awake) awake++; for (let i = 0; i < 5 && L.length; i++) { const e = L[look++ % L.length], v = T.sun(e.pos), old = e.lit; e.lit = v; if (old !== undefined && old < .5 && v >= .5 && !e.awake && !T.quiet && !rest.on && !(e.T.open && awake >= AWAKE) && e.pos.distanceToSquared(G.player.pos) < 67600) C.wake(e); } }
  // The nearest place in the shade that one can fly to straight, and stand in
  function near(p, r) {
    const q = G.open.shadeNear?.(p, r); if (q !== undefined) return q; let best = null, bd = r; for (let i = 0; i < 90; i++) { const a = i * 2.39996, d = 10 + (r - 10) * i / 90, y = [0, -.35, .2][i % 3] * d; V.set(p.x + Math.cos(a) * d, p.y + y, p.z + Math.sin(a) * d); if (d > bd || G.world.sd(V.x, V.y, V.z) < 5 || T.sun(V) > .3 || !G.world.clear(p, V, 1.8)) continue; bd = d; best = W.copy(V); break; } return best;
  }
  // She knows it: the word about it is not for the way up to her, nor for the fight, in which the phase may still be the gate's
  const unseen = () => { const D = G.director, w = level.warden?.pos, p = G.player.pos; return D.phase === 'chimes' || D.phase === 'gate' && !G.wardens.active && !(w && Math.hypot(w[0] - p.x, w[1] - p.y, w[2] - p.z) < 170); };
  function words(dt) {
    const W1 = G.words; if (!W1?.say) return; if (T.lit && !was) { was = true; } if (T.lit) { shadeT = 0; for (const e of G.enemies.list) if (e.awake && e.see && e.lost === 0 && e.d > 20) { W1.say('seen', { at: 1.5, while: () => T.lit }); break; } } else if (was && unseen() && (shadeT += dt) > 1.2 && G.open.skyAt(G.player.pos) > .5) W1.say('shade', { at: 1.5, while: () => !T.lit && unseen() && G.open.skyAt(G.player.pos) > .5 }); /* both only while it is so, and in the shade outside, not in the hall */
  }
  G.events.on('chime-singing', ({ left }) => { if (!level || G.level !== level) return; T.step = G.director.chimes.length - left; T.sweep = SWEEP; blows.length = 0; for (const e of G.enemies.list) if (e.token) G.enemies.rest(e); });
  G.events.on('first-place', () => { if (level && G.level === level) T.quiet = Math.max(T.quiet, 12); }); for (const k of ['comet', 'daybreak']) G.events.on(k, () => { if (level && !T.lit) T.shown = SHOWN; });
  return T;
}
