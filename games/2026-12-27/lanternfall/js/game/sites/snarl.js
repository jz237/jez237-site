// Snarl: something has grown over this chime and drinks every note. Three heart-knots feed it from inside the rock. Follow the sap along the cables, dig the knots out, and burn them.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../../core/noise.js';
import { siteKit, Roots, basis, GOLD, UP } from './kit.js'; import { none, task, SHUT, TASK, STAY } from './say.js';
const UNDER = none('Dig out the knots'), DIG_IT = task('Dig here');
const V = new THREE.Vector3(), W = new THREE.Vector3(), N = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), C = new THREE.Color(), HEALTH = 320, CRUST = 160, KNOT = 2.1;
// How well each light digs rotten rock that cannot be blasted the usual way
const DIG = { auger: 2.4, prism: 1.2, pulse: 1, arc: .9 };
export function createSnarl(G, D, c, i, { rnd, threat }) {
  const K = siteKit(G), P = G.player, w = G.world, level = G.level, Lq = level.liquid, sap = new THREE.Color().copy(G.weapons.threatColor); K.warm();
  const knots = [], offs = []; let told = 0, hints = 0, hintT = 0, near = false, freed = false, freeT = 0, fall = null, anger = 0, busyDig = false;
  // ---- three places in the walls of the room: solid for at least six metres, open in front, and well apart ----
  const spots = (() => {
    const out = [], R = c.r; for (const [gap, thick, face] of [[17, 6.4, .5], [13, 5.6, .35], [9, 5, .1], [5, 4.2, -1]]) for (let k = 0; k < 160 && out.length < 3; k++) {
      V.set(rnd() - .5, (rnd() - .5) * .9, rnd() - .5).normalize(); const h = w.raycast(c.pos, V, R * 1.7, .2); if (h < 13) continue; const at = c.pos.clone().addScaledVector(V, h), n = w.normal(at, new THREE.Vector3()).clone(); if (-n.dot(V) < face) continue; if (Lq && at.y < Lq.y + (Lq.kind === 'melt' ? 7 : 3) && gap > 9) continue; if (Lq?.kind === 'melt' && at.y < Lq.y + 4) continue; if (out.some(q => q.at.distanceTo(at) < gap)) continue;
      let ok = true; for (const d of [2.5, 4, thick]) { W.copy(at).addScaledVector(n, -d); if (w.sd(W.x, W.y, W.z) > -Math.min(2.2, d * .55)) { ok = false; break; } } if (!ok) continue; if ([0, 1, 2].some(a => Math.abs(W.getComponent(a)) > level.size[a] / 2 - 11)) continue; if ((level.protect || []).some(g => Math.hypot(W.x - g.x, W.y - g.y, W.z - g.z) < g.r + 8)) continue; W.copy(at).addScaledVector(n, 7); if (w.air(W.x, W.y, W.z) < 3 || !w.clear(W, X.copy(at).addScaledVector(n, 1.2), .8, true)) continue; out.push({ at, n });
    } while (out.length < 3) { const p = w.freeSpot(c.pos, R * .7, 6, rnd); V.set(0, -1, 0); const h = Math.max(1, w.raycast(p, V, 80)), at = p.clone().addScaledVector(V, h); out.push({ at, n: w.normal(at, new THREE.Vector3()).clone() }); } return out;
  })();
  // ---- the growth: cables out to the knots, roots wound up the chime, claws where each cable dives ----
  const R = new Roots();
  spots.forEach((q, g) => {
    const depth = 3.7 + rnd() * .7, pos = q.at.clone().addScaledVector(q.n, -depth), dH = q.at.clone().sub(c.pos).normalize(), turn = g * 2.094 + rnd() * .5, foot = new THREE.Vector3(Math.cos(turn) * 1.5, -7.2, Math.sin(turn) * 1.5).add(c.pos);
    // it hangs from the foot of the chime to the wall, then creeps along the wall, in and out of the rock, until it is over the knot
    const low = dH.clone().multiplyScalar(.75).add(V.set((rnd() - .5) * .5, dH.y > -.3 ? -.75 : .1, (rnd() - .5) * .5)).normalize(), line = []; for (let k = 0; k <= 11; k++) { const f = k / 11; V.copy(low).lerp(dH, f).normalize(); const h = w.raycast(c.pos, V, c.r * 3, .1); if (h < 8) continue; const p = c.pos.clone().addScaledVector(V, h), n = w.normal(p, N); const dive = k === 11 ? .15 : k < 1 ? .1 : [.45, .35, -1.3, -1.5, .4, .45, -1.2, -1.5, .3, .45, .3][k - 1]; p.addScaledVector(n, dive); if (Lq?.kind === 'melt' && p.y < Lq.y + 1.5) p.y = Lq.y + 1.5; if (!line.length || p.distanceTo(line[line.length - 1]) > 1.2) line.push(p); }
    // the last few metres go in beside the knot and come up behind it, so the cable never hides what has to be shot
    if (!line.length) line.push(c.pos.clone().lerp(q.at, .6)); while (line.length > 1 && line[line.length - 1].distanceTo(q.at) < 5) line.pop(); const by = line[line.length - 1].clone().sub(q.at); by.addScaledVector(q.n, -by.dot(q.n)); if (by.lengthSq() < .5) basis(q.n, by, Y); by.normalize();
    const a = line[0], pts = [foot, foot.clone().lerp(a, .3).add(V.set(0, -2.6, 0)), foot.clone().lerp(a, .68).add(V.set(0, -2.2, 0)), ...line, q.at.clone().addScaledVector(by, 4).addScaledVector(q.n, -1.2), pos.clone().addScaledVector(by, 3).addScaledVector(q.n, -.7), pos.clone().addScaledVector(q.n, -.9)], len = R.pipe(pts, t => .50 + .06 * Math.sin(t * 40), g, t => 1 - t * .98, 8, .7);
    R.pipe(pts.map((p, k) => p.clone().add(V.set(Math.sin(k * 1.9 + g), Math.cos(k * 2.3), Math.sin(k * 1.3 + 2)).multiplyScalar(k > 1 && k < pts.length - 2 ? .62 : .2))), () => .19, g, t => 1 - t * .98, 5, .8, 3);
    for (let r = 0; r < 6; r++) { const a0 = turn + r * 1.05 + rnd() * .5, wind = (r & 1 ? -1 : 1) * (2.2 + rnd() * 2.6), top = 2.2 + rnd() * 5.8, thick = .27 + rnd() * .24, M = 13, L = []; for (let k = 0; k <= M; k++) { const f = k / M, an = a0 + wind * f, rad = lerp(1.7, 2.75, smooth(0, .3, f)) * (1 + .16 * Math.sin(f * 11 + r * 2)) + (f > .85 ? (f - .85) * 5 : 0); L.push(new THREE.Vector3(Math.cos(an) * rad * 1.12, lerp(-7.4, top, f), Math.sin(an) * rad).add(c.pos)); } R.pipe(L, t => thick * (1 - t * .82), g, t => 1.02 + t * .9, 7, .55, r * 3); // thorns that reach outward
      for (let k = 3; k < M; k += 2) { const p = L[k], o = V.subVectors(p, c.pos).setY(0).normalize().clone(); R.pipe([p.clone(), p.clone().addScaledVector(o, .55).add(W.set(0, .25, 0)), p.clone().addScaledVector(o, .95 + rnd() * .6).add(W.set(0, .8 + rnd() * .5, 0))], t => thick * .5 * (1 - t * .95), g, () => 1.02 + k / M * .9, 5, .4, k); } }
    basis(q.n, X, Y); for (let r = 0; r < 7; r++) { const an = r / 7 * 6.283 + rnd() * .5, L = [], o = X.clone().multiplyScalar(Math.cos(an)).addScaledVector(Y, Math.sin(an)), long = 2.4 + rnd() * 2.2; for (let k = 0; k <= 4; k++) { const f = k / 4, p = q.at.clone().addScaledVector(o, .3 + long * f).addScaledVector(q.n, 1.2); const h = w.raycast(p, W.copy(q.n).negate(), 7); if (h >= 0) p.addScaledVector(q.n, -h + (f < 1 ? .28 + .5 * Math.sin(f * 3.1) : -.4)); L.push(p); } R.pipe(L, t => .24 * (1 - t * .8), 3 + g, t => 1 + t * .5, 6, .4, r); }
    const k = { g, at: q.at, n: q.n, pos, depth, hp: HEALTH, health: HEALTH, hpMax: HEALTH, alive: true, open: false, crust: CRUST, face: q.at.clone(), flash: 0, die: 0, dead: 0, spit: 2 + rnd() * 2, seen: false, shy: 0, len, dug: 0, crown: 0, foot, seed: rnd() };
    k.plug = { pos: k.face, radius: 2.4, alive: true, kind: 'prop', knot: g, says: DIG_IT, weak: true, hit: (n, p, dir, kind) => dig(k, n, p, kind) }; k.target = { pos, radius: KNOT, alive: false, kind: 'knot', says: TASK, weak: true, get hp() { return k.hp; }, hpMax: HEALTH, hit: (n, p, dir, kind) => wound(k, n, p, dir) }; G.targets.push(k.plug); knots.push(k);
  });
  const body = K.roots(R); body.sap.copy(sap);
  // ---- digging ---- any blast that opens the rock over a knot counts, and any shot at the rotten place wears it away
  function look(k) { if (k.open || !k.alive) return; if (w.sd(k.pos.x, k.pos.y, k.pos.z) > -.5) return reveal(k); W.copy(k.at).addScaledVector(k.n, 5); V.copy(k.n).negate(); const h = w.raycast(W, V, 5 + k.depth); if (h > 0) { const was = k.face.distanceTo(k.at); k.face.copy(W).addScaledVector(V, h); if (k.face.distanceTo(k.at) > was + .6 && !k.crown) k.crown = .01; } }
  offs.push(G.events.on('carve', ({ op }) => { if (op.fill || op.a) return; for (const k of knots) if (!k.open && k.alive && Math.hypot(op.x - k.pos.x, op.y - k.pos.y, op.z - k.pos.z) < op.r + 9) look(k); }));
  function dig(k, n, p, kind) {
    if (k.open || !k.alive) return 'absorb'; busyDig = true; S.busy = true; k.crust -= n * (DIG[kind] ?? 1); k.flash = Math.min(1, k.flash + .25); if (rnd() < .4) G.fx.debris(p || k.face, 2, 8, null, k.n); if (rnd() < .3) G.fx.sparks(p || k.face, k.n, 4, { color: sap, speed: 10, spread: .8, life: .6 });
    if (k.crust <= 0 && G.time - k.dug > .24) { k.dug = G.time; k.crust = CRUST; V.copy(k.face).addScaledVector(k.n, -.5); w.carve(V, 2, { heat: .55, rough: .22 }); G.audio.play('carve', { pos: k.face, gain: .8 }); G.fx.debris(k.face, 9, 12, null, k.n); G.fx.smoke(k.face, V.copy(k.n).multiplyScalar(4), 2.4, 1.6); G.fx.dust?.(k.face, k.n, 2.2, 3); look(k); } return 'hurt';
  }
  function reveal(k) {
    k.open = true; k.plug.alive = false; un(k.plug); w.carve(k.pos, 3.1, { heat: .35, rough: .2 }); /* blown open from beside or behind: the rock in front of it gives way too, or it would sit unseen behind a skin of stone */ if (!w.clear(W.copy(k.at).addScaledVector(k.n, 5), X.copy(k.pos).addScaledVector(k.n, KNOT + .3), .5)) w.carve(W.copy(k.at).addScaledVector(k.n, -1.2), 2.7, { heat: .35, rough: .2 }); k.target.alive = true; if (!G.targets.includes(k.target)) G.targets.push(k.target); if (!k.crown) k.crown = .01; k.flash = 1; k.spit = 1.4; S.busy = true; G.audio.play('snarl-groan', { pos: k.pos }); G.fx.burst(k.pos, sap, 34, 13); G.fx.flash(k.pos, sap, 260, 24, .5); P.shake(.15); G.enemies.alarm?.(k.pos, 45, .7);
    if (!(told & 2)) { told |= 2; K.say('A heart-knot', 'Shoot it, and its cable dies.', 'info', 3.2); }
  }
  function wound(k, n, p, dir) {
    if (!k.alive) return 'absorb'; k.hp -= n; k.health = k.hp; k.flash = Math.min(1, k.flash + .2 + n / HEALTH); anger = Math.min(1, anger + n / 200); if (rnd() < .5) G.fx.sparks(p || k.pos, dir ? V.copy(dir).negate() : k.n, 5, { color: sap, speed: 12, spread: .7, life: .6 }); if (k.hp > 0) return 'hurt';
    k.alive = false; k.target.alive = false; un(k.target); k.dead = .001; G.audio.play('snarl-cut', { pos: k.pos }); G.audio.play('explode-m', { pos: k.pos, gain: .8 }); G.fx.explode(k.pos, { size: 7, color: sap, heat: .7, smoke: .7, debris: 14, light: .9, shock: true }); w.carve(k.pos, 4.4, { heat: .8 }); P.shake(.25); anger = 1; D.addScore(600, k.pos, 'Heart-knot'); W.copy(k.n).multiplyScalar(9); G.pickups.drop?.('light', k.pos.clone(), W.clone()); G.pickups.drop?.(rnd() < .5 ? 'hull' : 'nova', k.pos.clone(), W.clone().add(V.set(2, 1, 0)));
    const left = knots.filter(q => q.alive).length; if (left) { c.charge = (3 - left) / 3 * .6; K.say(left === 2 ? 'Two knots left' : 'One knot left', 'The roots are coming loose.', 'good', 3); D.muster(c.pos, c.r * .75, (left === 2 ? 1.6 : 2.2) * threat, true); } else { K.say('The snarl lets go', 'The chime can hear itself again.', 'good', 3); G.audio.play('snarl-groan', { pos: c.pos, rate: .8 }); } return 'dead';
  }
  const un = t => { const n = G.targets.indexOf(t); if (n >= 0) G.targets.splice(n, 1); };
  const nearest = () => { let b = null, bd = 1e9; for (const k of knots) if (k.alive) { const d = k.at.distanceTo(P.pos) - (k.open ? 25 : 0) - (k === fall ? 6 : 0); if (d < bd) { bd = d; b = k; } } return fall = b; };
  const goal = new THREE.Vector3();
  const S = {
    kind: 'snarl', busy: false, lines: spots.map(q => [q.at.toArray(), q.at.clone().addScaledVector(q.n, 9).toArray()]), // nothing may grow across these
    goal() { const k = nearest(); return k ? goal.copy(k.open ? k.pos : k.face).addScaledVector(k.n, 1.5) : c.pos; },
    text() { if (c.state === 'waking') return 'Hold until the note settles'; if (c.state === 'singing') return ''; const n = knots.filter(k => k.alive).length, k = fall; return !n ? 'The snarl is coming away' : k?.open ? 'Shoot the heart-knot' : `Shoot the rock where the cables dive, ${n} ${n === 1 ? 'knot' : 'knots'} left`; },
    shot: () => c.state !== 'asleep' ? STAY : knots.some(k => k.alive) ? UNDER : SHUT, instead() { const k = fall?.alive ? fall : knots.find(q => q.alive); return k && c.state === 'asleep' ? k.open ? k.target : k.plug : null; },
    hit() { if (c.state === 'asleep' && !freed && G.time > hintT) { hintT = G.time + 14 + 20 * hints++; K.say('The roots drink every note', 'Follow the sap along the cables. What feeds them is under the rock.', 'info', 5); } return 'nothing'; },
    update(dt) {
      anger = damp(anger, 0, .9, dt); body.u.uAnger.value = anger; const d = P.pos.distanceTo(c.pos), beat = Math.pow(.5 + .5 * Math.sin(G.time * 4.2), 6);
      if (!near && d < 52 && c.state === 'asleep') { near = true; hintT = G.time + 9; K.say('The chime is strangled', 'Three knots under the rock feed the roots. Follow the glowing sap and shoot the rock there.', 'info', 6.5); }
      for (const k of knots) {
        k.flash = damp(k.flash, 0, 5, dt); if (k.crown) { k.crown = Math.min(2, k.crown + dt * 1.6); body.die[3 + k.g] = k.crown; } const dd = k.at.distanceTo(P.pos);
        if (k.dead) { // the cable burns back to the chime, and its roots let go from the foot up
          k.dead = Math.min(2, k.dead + dt * (k.dead < 1 ? .62 : .8)); body.die[k.g] = k.dead; if (k.dead < 1.95) { if (k.dead > 1 && rnd() < dt * 20) { const a = rnd() * 6.283, y = lerp(-7, 6.5, (k.dead - 1)); V.set(Math.cos(a) * 2.6, y, Math.sin(a) * 2.6).add(c.pos); G.fx.debris(V, 1, 4, false); G.fx.sparks(V, UP, 4, { color: sap, speed: 6, spread: 1.6, life: .8 }); G.gfx.addLight(V, sap, 60, 14); } } continue;
        }
        if (dd > 150) continue;
        if (!k.open) { // sap arrives in beats and shines out through the cracks
          const arrive = Math.pow(.5 + .5 * Math.sin(k.len * .45 - G.time * 4.2), 10); V.copy(k.face).addScaledVector(k.n, 1.6); G.gfx.addLight(V, sap, 10 + 60 * arrive + 90 * k.flash, 13); const kk = G.weapons.kit; kk.glow.put(kk.GLOW.soft, W.copy(k.face).addScaledVector(k.n, .5), W, 1.7 + arrive, sap, .35 + .7 * arrive); if (dd < 60) K.hoop(W, k.n, 3.1 - .5 * arrive, .035, sap, .5 + 1.6 * arrive, { fill: S.busy || near ? 1 - k.crust / CRUST * .999 : 1, ticks: 20, turn: G.time * .25, empty: .45 }); if (rnd() < dt * 5 * arrive) G.fx.sparks(k.face, k.n, 2, { color: sap, speed: 5, spread: .9, life: .8 });
        } else {
          const hurt = 1 - k.hp / HEALTH; K.heart(k.pos, KNOT * 1.05, k.flash, hurt, beat, k.seed, sap, 1 + hurt * .6); V.copy(k.pos).addScaledVector(k.n, 1.8); G.gfx.addLight(V, sap, 45 + 90 * beat + 130 * k.flash, 19, dd < 60);
          // cornered, it spits
          if (P.alive && dd < 55 && (k.spit -= dt) <= 0) { if (w.clear(k.pos, P.pos, .2)) { k.spit = 2.7 / (.8 + threat * .15) + rnd() * .6; k.flash = .8; W.subVectors(P.pos, k.pos).normalize(); for (let s = 0; s < 3; s++) { V.copy(W); V.x += (rnd() - .5) * .28; V.y += (rnd() - .5) * .28; V.z += (rnd() - .5) * .28; G.weapons.enemyShot({ pos: X.copy(k.pos).addScaledVector(W, KNOT * .8), dir: V, speed: 27 + rnd() * 7, damage: 7, size: .5, kind: 'orb', life: 4, from: k }); } G.audio.play('enemy-shot', { pos: k.pos, rate: .7 }); } else k.spit = .5; }
        }
      }
      if (!freed) {
        if (c.state === 'asleep') { const left = knots.filter(k => k.alive).length; G.props.setChime?.(i, { charge: c.charge = (3 - left) / 3 * .6, state: 'asleep' }); G.gfx.addLight(V.copy(c.pos).setY(c.pos.y - 5), sap, (6 + 26 * beat) * left / 3 + 40 * anger, 18);
          if (!left && knots.every(k => k.dead > 1.7)) { freed = true; freeT = 0; G.fx.debris(c.pos, 26, 13, false); G.fx.smoke(c.pos, UP, 5, 2); G.audio.play('shatter', { pos: c.pos, rate: .6 }); G.gfx.shock(c.pos, 34, .05, .8); G.fx.burst(c.pos, GOLD, 50, 18); } }
      } else if (c.state === 'asleep') { freeT += dt; G.props.setChime?.(i, { charge: c.charge = lerp(.6, 1, clamp(freeT / 1.2)), state: 'asleep' }); if (freeT > 1.3) { body.free(); D.wake(c, i, { budget: .9 }); } }
      else if (c.state === 'waking') D.outlast(c, i);
      if (c.state === 'singing') { for (const f of offs) f(); offs.length = 0; }
    },
    retry() { for (const k of knots) if (k.open && k.alive) { k.hp = k.health = Math.max(k.hp, HEALTH * .5); k.spit = 3; } },
    dispose() { for (const f of offs) f(); offs.length = 0; for (const k of knots) { k.plug.alive = k.target.alive = false; un(k.plug); un(k.target); } body.free(); K.drop(S); },
    bot() { if (c.state !== 'asleep') return null; const k = nearest(), foe = K.foe(50); if (!k) return { goal: c.pos, peace: !foe }; W.copy(k.at).addScaledVector(k.n, 9); if (w.sd(W.x, W.y, W.z) < 2.5) W.copy(k.at).addScaledVector(k.n, 6); V.copy(k.open ? k.pos : k.face).addScaledVector(k.n, k.open ? KNOT + .4 : 1.2); const see = P.pos.distanceTo(k.at) < 34 && w.clear(P.pos, V, .15); return { goal: W.clone(), target: see ? k.open ? k.target : k.plug : null, first: !foe && see, peace: !foe && !see, only: !see, hold: see }; },
    knots
  };
  return S;
}
