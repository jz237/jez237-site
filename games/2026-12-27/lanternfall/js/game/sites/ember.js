// Ember: this chime is stone cold and no blow will warm it. Somewhere else in the hollow a flame is still alive. Fetch it, and keep it alive on the way back.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../../core/noise.js';
import { siteKit, WARM, GOLD, WHITE, UP } from './kit.js'; import { none, SHUT, STAY } from './say.js';
const FIRE = none('Bring it fire');
const V = new THREE.Vector3(), W = new THREE.Vector3(), N = new THREE.Vector3(), LEAN = new THREE.Vector3(), COALS = new THREE.Color(1, .40, .10), HURT = 7, LIVES = 3, REACH = 17, TOP = 9.2; // the flame burns at the head of the chime
export function createEmber(G, D, c, i, { rnd, threat }) {
  const K = siteKit(G), P = G.player, level = G.level, cold = new THREE.Color(.45, .62, .9), root = new THREE.Color(...level.palette.glow2); K.warm();
  // Where it waits: the room furthest along the tunnels that is still a fair flight away, dry, and not somebody else's trouble
  const metres = (() => { const d = { [c.node]: 0 }, open = new Set([c.node]); while (open.size) { let u = null; for (const id of open) if (u === null || d[id] < d[u]) u = id; open.delete(u); for (const e of level.nodes[u].links) { if (e.kind !== 'way') continue; const v = e.a === u ? e.b : e.a, L = d[u] + e.len; if (L < (d[v] ?? 1e9)) { d[v] = L; open.add(v); } } } return d; })();
  const Lq = level.liquid, flood = level.spec.twist === 'tide' ? 18 : 0, dryNode = n => !Lq || n.pos[1] > Lq.y + 9 + flood, // the garden's tide comes that much higher
    rooms = level.nodeList.filter(n => n.id !== c.node && metres[n.id] && !['warden', 'exit', 'start'].includes(n.role) && dryNode(n));
  const score = n => { const d = metres[n.id]; return -Math.abs(d - 210) - (d < 90 ? 200 : 0) - (n.role === 'chime' ? 60 : 0) - (n.role === 'cache' ? 150 : 0) + rnd() * 25; }; let room = null, bs = -1e9; for (const n of rooms) { const s = score(n); if (s > bs) { bs = s; room = n; } } room = room || level.nodes[level.nodeList.find(n => n.role === 'start').id];
  const nest = (() => { const at = new THREE.Vector3(...room.pos); for (let k = 0; k < 60; k++) { const a = rnd() * 6.283, d = (room.role === 'well' || room.role === 'cache' ? 8 : room.role === 'chime' ? 14 : 0) + rnd() * room.r * .4; V.set(at.x + Math.cos(a) * d, at.y - rnd() * room.r * .3, at.z + Math.sin(a) * d); if (K.dry(V, 4.5, 5 + flood)) return V.clone(); } return at; })();
  // The way home, metre by metre: where the flame goes back to when it is lost
  const way = G.world.route(nest, c.pos, e => e.kind === 'way');
  const pos = nest.clone(), vel = new THREE.Vector3(), old = pos.clone(); let state = 'wait', lives = LIVES, t = 0, lit = 1, invuln = 0, wetT = 0, seenT = 0, told = 0, hintT = 0, sparkT = 0, loop = null, homeT = 0, flight = null, puff = 0, bowl = true, near = false, heat = 0;
  const offs = [G.events.on('player-hit', e => { if (state === 'carried' && e.amount >= HURT && invuln <= 0 && e.kind !== 'melt') weaken('It cannot take many blows like that.'); }), G.events.on('player-dead', () => { if (state === 'carried') lose(true); })];
  function take() {
    state = 'carried'; t = 0; invuln = 1.5; lives = LIVES; S.busy = true; bowl = false; vel.copy(P.vel); G.audio.play('ember-take', { pos }); G.fx.burst(pos, WARM, 50, 16, { size: .07 }); G.fx.flash(pos, WARM, 700, 45, .7); G.gfx.shock(pos, 26, .045, .6); G.enemies.alarm?.(pos, 60, 1); P.refuel(30);
    if (told < 2) { told++; K.say('The flame rides with you', 'Hard blows and deep water wear it down. It feeds your light, and everything can see it.', 'good', 5.5); }
  }
  function weaken(why) {
    lives--; invuln = 2.6; puff = 1; G.audio.play('ember-drop', { pos, gain: .6, rate: 1.3 }); G.fx.sparks(pos, UP, 26, { color: COALS, speed: 13, spread: 1.4, life: .9 }); G.fx.smoke(pos, V.set(0, 3, 0), 1.6, 1.4); if (lives <= 0) return lose(false); K.say(lives === 2 ? 'The flame gutters' : 'The flame is almost out', why + (lives === 1 ? ' A well of light would mend it.' : ''), 'warn', 3);
  }
  // Spent, it slips away back along the road it came by, never further than the place it first burned
  function lose(dead) {
    let b = 0, bd = 1e9; way.forEach((q, k) => { const d = q.distanceTo(P.pos); if (d < bd) { bd = d; b = k; } }); let run = 0, k = b; while (k > 0 && (run < 45 || !K.dry(way[k], 3, 4))) { run += way[k].distanceTo(way[k - 1]); k--; }
    const to = k === 0 ? nest : way[k]; flight = { from: pos.clone(), to: to.clone(), len: Math.max(.9, pos.distanceTo(to) / 60) }; state = 'fled'; t = 0; lives = LIVES; G.audio.play('ember-drop', { pos }); G.fx.burst(pos, COALS, 40, 14); if (!dead) K.say('The flame has slipped away', 'It has gone back a little way. Fetch it again.', 'warn', 4);
  }
  function land() {
    state = 'leap'; t = 0; flight = { from: pos.clone(), to: c.pos.clone().setY(c.pos.y + TOP), len: 1.05 }; G.audio.play('ember-light', { pos: c.pos }); G.audio.play('boost', { pos, gain: .5, rate: 1.4 });
  }
  const beat = () => G.gfx.U.uBeat.value;
  function draw(size, k) {
    K.flame(pos, size, LEAN, k, root, i * .37 + .1); const d = pos.distanceTo(G.gfx.camera.position); if (d > 200) return; const fl = 1 + .14 * Math.sin(G.time * 17) + .10 * Math.sin(G.time * 29 + 1);
    G.gfx.addLight(V.copy(pos).addScaledVector(UP, size * .7), WARM, (state === 'carried' ? 330 : 420) * k * fl, state === 'carried' ? 46 : 42, true);
    if ((sparkT -= G.dt) <= 0) { sparkT = .05; V.set(rnd() - .5, rnd() * .6, rnd() - .5).multiplyScalar(size).add(pos); G.fx.sparks(V, UP, 1, { color: WARM, speed: 5 + size * 2, spread: .8, life: 1.3, size: .05, grav: -.25 }); }
  }
  const S = {
    kind: 'ember', busy: false, lines: [[nest.toArray(), nest.clone().setY(nest.y + 2).toArray()]], // nothing may grow here
    goal: () => state === 'wait' || state === 'fled' ? pos : c.pos,
    text() { return c.state === 'waking' ? 'Guard the flame until the note settles' : state === 'carried' ? `Carry the flame to the cold chime${lives < LIVES ? lives === 1 ? ', it is almost out' : ', it is guttering' : ''}` : state === 'leap' ? 'The chime is warming' : S.busy ? 'Fetch the flame again' : 'Find the living flame'; },
    // Shots do nothing for a cold chime, and it says so
    shot: () => c.state !== 'asleep' ? STAY : state === 'leap' ? SHUT : FIRE, instead: () => state === 'wait' || state === 'fled' ? pos : null,
    hit() { if (c.state !== 'asleep' || state === 'leap' || G.time < hintT) return 'nothing'; hintT = G.time + 6; K.say('This chime is stone cold', state === 'carried' ? 'Bring the flame up close to it.' : 'It wants fire, not force. The gold mark leads to a flame.', 'info', 4.5); return 'nothing'; },
    update(dt) {
      t += dt; invuln = Math.max(0, invuln - dt); puff = Math.max(0, puff - dt * 1.8); const d = P.pos.distanceTo(pos);
      if (c.state === 'asleep' && state !== 'leap') { G.props.setChime?.(i, { charge: 0, state: 'asleep' }); if (!near && P.pos.distanceTo(c.pos) < 46) { near = true; if (state === 'wait') K.say('A cold chime', 'It needs a living flame. Follow the gold mark to one.', 'info', 5); } if (G.time % .5 < dt && P.pos.distanceTo(c.pos) < 80) { V.set(rnd() - .5, rnd() - .5, rnd() - .5).multiplyScalar(8).add(c.pos); G.fx.burst(V, cold, 1, .6, { life: 2.5, grav: .1, size: .045 }); } }
      if (state === 'wait') {
        LEAN.set(Math.sin(G.time * .9) * .12, 0, Math.cos(G.time * .7) * .12); pos.y += Math.sin(G.time * 1.4) * .12 * dt; draw(2 + .12 * beat(), 1);
        if (bowl) K.hearth(V.set(nest.x, nest.y - 1.75, nest.z), 1.45, COALS, 1.6 + .7 * beat(), G.time * .15); K.hoop(V.copy(pos).setY(pos.y + .3), N.set(Math.sin(G.time * .5) * .3, 1, Math.cos(G.time * .5) * .3).normalize(), 4 + .15 * Math.sin(G.time * 2), .05, GOLD, 2.2, { ticks: 24, turn: G.time * .3 });
        if (d < 190) { (loop ||= G.audio.loop('ember-loop', { pos, gain: .8 })).set({ pos, gain: .8 }); } if (P.alive && d < 4.2) take(); return;
      }
      if (state === 'fled') {
        const f = clamp(t / flight.len), g = f * f * (3 - 2 * f); old.copy(pos); pos.lerpVectors(flight.from, flight.to, g); pos.y += Math.sin(f * Math.PI) * 3; LEAN.subVectors(old, pos).multiplyScalar(2).clampLength(0, 1.6); draw(lerp(.6, 1.9, f), .5 + .5 * f); loop?.set({ pos, gain: .7 }); if (f >= 1) { state = 'wait'; nest.copy(flight.to); pos.copy(nest); bowl = false; } return;
      }
      if (state === 'carried') {
        // It rides ahead of the ship and a little below, swinging as you turn
        V.copy(P.pos).addScaledVector(P.fwd, 6.2).addScaledVector(P.up, -2.5).addScaledVector(P.vel, .03); old.copy(pos); vel.addScaledVector(W.subVectors(V, pos), 150 * dt).multiplyScalar(Math.exp(-19 * dt)); pos.addScaledVector(vel, dt).addScaledVector(P.vel, dt * .86); W.subVectors(pos, V); if (W.length() > 2.6) pos.copy(V).add(W.setLength(2.6)); G.world.collide(pos, .7, N);
        if (dt > 0) { W.subVectors(old, pos).divideScalar(dt).multiplyScalar(.045).clampLength(0, 1.5); LEAN.lerp(W, 1 - Math.exp(-9 * dt)); } const k = [.4, .5, .74, 1][lives]; lit = damp(lit, k * (1 - puff * .5), 6, dt); draw(1.15 * (.7 + .3 * lit), lit); P.refuel(4 * dt); (loop ||= G.audio.loop('ember-loop', { pos, gain: .5 })).set({ pos, gain: .3 + .25 * lit, rate: 1 + (LIVES - lives) * .12 });
        for (let j = 0; j < lives; j++) { const a = G.time * 1.6 + j * 6.283 / LIVES; V.set(Math.cos(a) * 1.05, .25 + .12 * Math.sin(a * 2), Math.sin(a) * 1.05).add(pos); G.weapons.kit.glow.put(G.weapons.kit.GLOW.soft, V, V, .24, GOLD, 1.6); }
        if ((seenT -= dt) <= 0) { seenT = 1.1; G.enemies.alarm?.(P.pos, 58, .34); } // a light like this is hard to miss
        // Deep water drowns it, unless the chime itself lies down there
        const deep = Lq?.kind === 'water' ? Lq.y - pos.y : -1, home = P.pos.distanceTo(c.pos); if (deep > 3 && home > c.r + 14) { wetT += dt; if (rnd() < dt * 14) G.fx.bubbles?.(pos, 3, .8, .09, 2); if (wetT > 2) { wetT = .2; weaken('Get it out of the water.'); if (state !== 'carried') return; } } else wetT = Math.max(0, wetT - dt * 2);
        if (lives < LIVES) for (const w of level.wells) if (Math.hypot(P.pos.x - w.pos[0], P.pos.z - w.pos[2]) < 5.4 && Math.abs(P.pos.y - w.pos[1]) < w.r + 8) { lives = LIVES; G.audio.play('ember-take', { pos, gain: .7 }); G.fx.burst(pos, WARM, 30, 10); K.say('The flame stands tall again', 'The well has mended it.', 'good', 3); break; }
        if (home < REACH && G.world.clear(pos, c.pos, .3)) land(); return;
      }
      if (state === 'leap') {
        const f = clamp(t / flight.len), g = f * f; old.copy(pos); pos.lerpVectors(flight.from, flight.to, g); pos.y += Math.sin(f * Math.PI) * 5; if (dt > 0) LEAN.subVectors(old, pos).multiplyScalar(.045 / dt).clampLength(0, 1.6); if (f < 1) { draw(lerp(1, 1.7, f), 1); G.props.setChime?.(i, { charge: 0, state: 'asleep' }); return; }
        // it runs up the metal, and the gauge fills behind it
        if (!heat) { G.fx.flash(c.pos, WARM, 900, 60, .8); G.gfx.shock(c.pos, 40, .06, .9); G.fx.ring(c.pos, UP, WARM, 18, .8); G.fx.burst(c.pos, WARM, 80, 20, { life: 1.6 }); P.shake(.3); loop?.set({ pos: c.pos, gain: 1 }); } heat = Math.min(1, heat + dt / 1.5); c.charge = heat; G.props.setChime?.(i, { charge: heat, state: 'asleep' });
        LEAN.set(0, 0, 0); pos.copy(flight.to); draw(lerp(1.7, 2.5, heat), 1); for (let j = 0; j < 3; j++) { const a = G.time * 6 + j * 2.09, y = lerp(-6.5, 6.5, (heat + j * .16) % 1); V.set(Math.cos(a) * 3.2, y, Math.sin(a) * 3.2).add(c.pos); G.fx.sparks(V, UP, 2, { color: WARM, speed: 7, spread: 1, life: .7 }); G.gfx.addLight(V, WARM, 90, 16); }
        if (heat >= 1) { state = 'burn'; t = 0; D.wake(c, i, { budget: 1.05 }); G.gfx.wave(c.pos, WARM, { speed: 50, life: 3, strength: 1.6 }); } return;
      }
      if (state === 'burn') { LEAN.set(Math.sin(G.time) * .1, 0, Math.cos(G.time * 1.3) * .1); pos.copy(c.pos).setY(c.pos.y + TOP); draw(2.5 + .3 * beat(), 1); loop?.set({ pos, gain: .9 }); if (c.state === 'waking') D.outlast(c, i); if (c.state === 'singing') farewell(); }
    },
    retry() { if (state === 'carried') lose(true); },
    dispose() { loop?.stop(.2); loop = null; for (const f of offs) f(); K.drop(S); },
    bot() { if (c.state === 'waking') return null; const foe = K.foe(55); return { goal: state === 'carried' ? c.pos : pos, peace: !foe, only: state === 'carried', run: state === 'carried' }; }
  };
  // The flame goes up into the note
  function farewell() { loop?.stop(1.4); loop = null; for (const f of offs) f(); const at = c.pos.clone(); at.y += TOP; K.after(S, 1.8, f => { V.copy(at).setY(at.y + f * f * 9); LEAN.set(0, 0, 0); K.flame(V, 2.5 * (1 + f * .8), LEAN, 1 - smooth(.2, 1, f), root, i * .37 + .1); G.gfx.addLight(V, WHITE, 420 * (1 - f), 40); }); }
  return S;
}
