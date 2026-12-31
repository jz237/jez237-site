// The slip: the ship rolls on its keel and slides aside, and for that third of a second nothing can touch it. Shots it passes through come apart into light.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp } from '../core/noise.js';
import { bound, reducedMotion } from '../ui/dom.js';
const V = new THREE.Vector3(), W = new THREE.Vector3(), D = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), PALE = new THREE.Color(1, .86, .58), COOL = new THREE.Color(.62, .86, 1);
const LAST = .3, REACH = 10, COST = .26, WIN = .27, REST = .6; // seconds, metres, share of a full boost, longest gap in a double tap, and how long after a slip the boost waits before it comes back (or a pilot could slip for ever)
export function createSlip(G) {
  const P = G.player, me = { active: false, t: 0, count: 0, rest: 0, cost: () => COST * (G.mods.has('slip3') ? .67 : 1) * (G.mods.has('thinskin') ? .7 : 1) }, tap = { a: '', t: 9 }, dir = new THREE.Vector3(); let sx = 1, sy = 0, base = 0, cool = 0, nearSeen = 0, nearT = 0, blocked = 0, side = 1, turn = 0, botT = 0, emptyT = 0, trails = null, tail = 0; const seen = new WeakMap(); /* when it last looked at this shot */
  const ease = k => 1.72 * (1 - k) * (1 - k) + .43; // integrates to 1: most of the way is covered at once, then it settles
  // x right, y up in ship space. Returns whether it went
  me.go = (x = 0, y = 0) => {
    if (me.active || cool > 0 || !P.alive || !P.control || G.state !== 'play' || G.powers.cometT > 0 || G.powers.dawnState !== 'idle') return false; const c = me.cost(); if (P.boost < c) { if (emptyT <= 0) { emptyT = .4; G.audio.play('empty', { gain: .6 }); } return false; }
    const l = Math.hypot(x, y); if (l < .2) { x = side; y = 0; } else { x /= l; y /= l; } sx = x; sy = y; if (Math.abs(x) > .3) side = Math.sign(x); turn = Math.abs(x) > .3 ? -Math.sign(x) : -side; P.boost -= c; me.rest = LAST + REST; P.boosting = false; me.active = true; me.t = 0; me.count = 0; blocked = 0; tail = 0; dir.set(0, 0, 0).addScaledVector(P.right, x).addScaledVector(P.up, y).normalize(); base = clamp(P.vel.dot(dir), 0, 31) * .55; P.invuln = Math.max(P.invuln, LAST + .06);
    G.audio.play('slip', { rate: .96 + Math.random() * .1 }); P.kick.addScaledVector(dir, -.34); G.fx.sparks?.(V.copy(P.pos).addScaledVector(P.fwd, 4).addScaledVector(dir, 2.2), W.copy(dir).negate(), 16, { color: PALE, speed: 30, spread: .28, life: .32, size: .05 }); G.gfx.shock(P.pos, 11, .028, .32); if (P.chaseK > .3) { trails?.forEach(t => t.end()); trails = [-1, 1].map(() => G.fx.trail(PALE, .12, 20)); }
    G.events.emit('slip', { x, y }); return true;
  };
  // A shot undone: it feeds the lantern, and each one in the same slip rings a step higher
  function graze(pos, k = 1) {
    const n = ++me.count, st = G.director.stats; if (st) st.grazes = (st.grazes || 0) + 1; P.refuel(5 * k); P.boost = clamp(P.boost + .05 * k); G.powers.gain?.(.018 * k); G.director.addScore?.(60 * Math.min(n, 5), pos.clone?.() || P.pos.clone(), n === 1 ? 'Slipped' : '', 'slip'); G.audio.play('graze', { gain: .8, rate: Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][Math.min(n - 1, 7)] / 12) });
    V.copy(pos); G.weapons.pop?.(V, PALE, 2.6, 1.1); G.fx.sparks?.(V, W.subVectors(P.pos, V).normalize(), 9, { color: PALE, speed: 16, spread: .5, life: .45, size: .05 }); G.fx.flash?.(V, PALE, 90, 15, .2); G.events.emit('graze', { n, pos: V.clone() });
  }
  // The ship was struck while slipping (a beam, a claw, a wave): the blow goes through it, and still counts once
  me.through = (from, kind) => { if (!me.active || blocked || kind === 'melt' || kind === 'tide' || kind === 'rock') return; blocked = 1; graze(W.copy(P.pos).addScaledVector(P.fwd, 2.4).addScaledVector(dir, -1.4).clone()); };
  const OPP = { left: 'right', right: 'left', up: 'down', down: 'up' }, AXIS = { left: [-1, 0], right: [1, 0], up: [0, 1], down: [0, -1] };
  // Two quick taps of the same direction. On a gamepad the bumpers slide and A and B rise and sink
  function hands(rdt) {
    const I = G.input, mode = G.save.settings.doubleTap ?? 'all'; tap.t += rdt; if (I.pressed('slip')) { const w = G.want || {}; me.go(Math.abs(w.x) > .2 ? w.x : 0, Math.abs(w.y) > .2 ? w.y : 0); return; } if (mode === 'off') return;
    for (const a of ['left', 'right', 'up', 'down']) { const pad = I.padHit?.[a === 'left' ? 'rollL' : a === 'right' ? 'rollR' : a], hit = pad || !I.padHit?.[a] && I.pressed(a) && !(I.touch.active && I.device === 'touch'); if (!hit || mode === 'sides' && (a === 'up' || a === 'down')) continue; if (tap.a === a && tap.t < WIN && !I.held(OPP[a])) { tap.a = ''; me.go(...AXIS[a]); } else { tap.a = a; tap.t = 0; } }
  }
  // The autopilot slips aside from about half of what would have hit it
  function bot(dt) {
    botT -= dt; if (botT > 0 || cool > 0 || P.boost < .4) return; const L = G.weapons.shots, n = G.weapons.shotCount(); for (let i = 0; i < n; i++) { const s = L[i]; if (s.kind === 3 || s.kind === 2 || Math.abs(G.time - (seen.get(s) ?? -9)) < .8) continue; V.subVectors(P.pos, s.pos); const sp = s.vel.length() || 1, along = V.dot(s.vel) / sp; if (along < 0 || along / sp > .24) continue; const miss = Math.sqrt(Math.max(0, V.lengthSq() - along * along)); if (miss > 2.4) continue; seen.set(s, G.time); if (Math.random() < .75) { V.crossVectors(s.vel, P.up).normalize(); const r = G.world.raycast(P.pos, V, 14), x = (r < 0 || r > 11 ? 1 : -1) * Math.sign(V.dot(P.right) || 1); if (me.go(x, 0)) { botT = 1.6; return; } } }
  }
  me.update = dt => {
    const rdt = G.rawDt || dt; emptyT -= rdt; nearT -= dt; cool = Math.max(0, cool - dt); me.rest = Math.max(0, me.rest - dt); if (G.state === 'play' && P.alive) { if (G.demo) bot(dt); else hands(rdt); }
    if (me.active) {
      me.t += dt; const k = clamp(me.t / LAST), want = base + REACH * G.mods.get('slip') / LAST * ease(k); P.vel.addScaledVector(dir, want - P.vel.dot(dir)); P.invuln = Math.max(P.invuln, .06); G.gfx.addLight(V.copy(P.pos).addScaledVector(dir, -2), PALE, 70 * (1 - k), 18); if (trails) for (let i = 0; i < 2; i++) trails[i].push(V.copy(P.pos).addScaledVector(P.right, i ? 2 : -2).addScaledVector(P.fwd, -.8));
      // whatever passes through the ship now is undone. Mines are too solid; a hoop of sound is only crossed
      const L = G.weapons.shots, kit = G.weapons.kit; for (let i = G.weapons.shotCount() - 1; i >= 0; i--) { const s = L[i]; if (s.kind === 3 || s.hitDone) continue; V.subVectors(s.pos, P.pos); if (s.kind === 2) { D.copy(s.vel).normalize(); const z = V.dot(D); if (Math.abs(z) < 2.6 && Math.abs(Math.sqrt(Math.max(0, V.lengthSq() - z * z)) - s.R) < 3.4) { s.hitDone = true; graze(P.pos); } } else if (V.lengthSq() < 30) s.undone = true; }
      kit?.eachShot(s => { if (!s.undone) return false; s.undone = false; graze(s.pos); return true; });
      if (k >= 1) { me.active = false; cool = .14; P.vel.addScaledVector(dir, base * .7 + 9 - P.vel.dot(dir)); trails?.forEach(t => t.end()); trails = null; if (me.count > 1) G.events.emit('slip-many', { n: me.count }); }
    }
    // The view leans into it, less with less shake, and hardly at all where motion is unwelcome
    const soft = (reducedMotion.matches ? .12 : 1) * clamp(G.save.settings.shake ?? 1, 0, 1.2); if (me.active || tail < 1) { if (!me.active) tail += dt / .22; const k = clamp(me.t / LAST), a = me.active ? Math.sin(Math.min(1, k * 1.25) * Math.PI * .5) : (1 - tail) * Math.cos(tail * 5.2); P.lean = turn * .42 * a * soft; } else P.lean = 0;
    const near = G.weapons.nearMiss || 0; if (near !== nearSeen) { nearSeen = near; if (near && nearT <= 0 && !me.active && G.state === 'play') { nearT = .3; P.refuel(1.5); G.powers.gain?.(.005); G.director.addScore?.(15, P.pos, '', 'near'); G.audio.play('graze', { gain: .22, rate: .75 }); G.events.emit('graze', { near: true, n: 0, pos: P.pos }); } }
  };
  me.end = () => { trails?.forEach(t => t.end()); trails = null; me.active = false; me.t = 0; tail = 1; cool = me.rest = 0; P.lean = 0; tap.a = ''; };
  me.load = () => { me.end(); nearSeen = G.weapons.nearMiss || 0; botT = 3; }; me.reset = me.end; G.events.on('player-dead', me.end);
  // Told once, the first time something thrown finds its mark (the first flight has its own lesson)
  G.events.on('player-hit', e => { const seen = G.save.progress.seen; if (e.kind !== 'shot' || G.demo || seen.slip || G.time < 6) return; seen.slip = 1; G.events.emit('toast', { text: 'Slip through what they throw', sub: `${me.hint()} Nothing can touch you while you slide.`, tone: 'info', time: 6 }); });
  // Seen from outside, the whole ship goes round once
  const model = G.ship?.model, place = model?.place; if (place) model.place = function (p, q, ...o) { if (me.active) { const k = clamp(me.t / LAST); S.copy(q).multiply(Q.setFromAxisAngle(Z, turn * Math.PI * 2 * k * k * (3 - 2 * k))); return place.call(model, p, S, ...o); } return place.call(model, p, q, ...o); };
  const key = pre => { const b = bound(G.save.settings, 'slip'); return pre + (/click/.test(b) ? b.toLowerCase() : 'press ' + b); };
  me.hint = () => G.input.touch.active ? 'Push the stick the way you want to go and touch the slip button.' : G.input.device === 'pad' ? 'Tap a bumper twice.' : G.save.settings.doubleTap === 'off' ? `${key('')[0].toUpperCase()}${key('').slice(1)} while you fly sideways.` : `Tap ${bound(G.save.settings, 'left')} or ${bound(G.save.settings, 'right')} twice${key(', or ')}.`;
  return me;
}
