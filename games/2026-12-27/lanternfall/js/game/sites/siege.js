// Siege: the woken chime sings a room into being, a bubble of still sound about as wide as two ships are long. It drifts, and it only grows while the Lantern is inside it.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../../core/noise.js';
import { siteKit, GOLD, WHITE, UP } from './kit.js'; import { task, none } from './say.js';
const AWAKE = task('Shoot it awake'), INSIDE = none('Stay inside');
const V = new THREE.Vector3(), W = new THREE.Vector3(), N = new THREE.Vector3(), C = new THREE.Color();
export const R = 8.2; const LONG = 32; // metres, and seconds of holding
export function createSiege(G, D, c, i, { rnd, threat }) {
  const K = siteKit(G), P = G.player, pos = c.pos.clone(), hue = new THREE.Color(...(i % 2 ? G.level.palette.glow2 : G.level.palette.glow)); K.warm();
  // The book's own song is kinder than the others: smaller crowds, 27 s, and it mends the hull a little. Flown twenty times by the autopilot on the hardest setting: six deaths. With crowd .52 and only the 15 a page it was five
  const O = G.level.chimes[i]?.opts || {}, kind = O.ring === 'pages', HOLD = kind ? 27 : LONG, few = kind ? [.45, .45, .3][G.save.settings.difficulty] ?? .45 : O.crowd ?? 1, crowd = threat * few * (G.save.settings.difficulty === 2 ? .75 : 1); // the pilot cannot leave the song: on the hardest setting its crowds are no larger than on the middle one
  let prog = 0, size = 0, on = false, inside = 0, was = false, pulseT = 9, thirds = 0, track = [], leg = 0, legT = 0, wait = 0, dir = 1, loop = null, told = 0, outT = 0, spin = 0, moteT = 0, strength = 0;
  // A slow way round the chime through open air: roomy points, each in plain view of the last, never through the chime itself
  const past = (a, b) => { W.subVectors(b, a); const t = clamp(V.subVectors(c.pos, a).dot(W) / Math.max(W.lengthSq(), .01)); return V.copy(a).addScaledVector(W, t).distanceTo(c.pos); };
  function lay() {
    const Lq = G.level.liquid, wet = Lq?.kind === 'water' && c.pos.y < Lq.y + 10 ? -99 : 7; // a drowned chime sings under water too
    let cand = [], tight = 9; for (const room of [6.8, 5, 3.4]) { cand = []; tight = room; for (let k = 0; k < 90; k++) { const a = rnd() * 6.283, y = (rnd() - .5) * 1.1, d = 14.5 + rnd() * Math.max(4, c.r * .75 - 12), p = new THREE.Vector3(c.pos.x + Math.cos(a) * d, c.pos.y + y * d * .7, c.pos.z + Math.sin(a) * d); if (K.dry(p, room, wet) && K.free(p, 3) && G.world.clear(c.pos, p, .5, true)) cand.push(p); } if (cand.length > 7) break; }
    if (!cand.length) cand.push(G.world.freeSpot(c.pos, c.r * .7, 5, rnd)); cand.sort((a, b) => a.distanceTo(P.pos) - b.distanceTo(P.pos)); track = [cand.shift()];
    while (track.length < 8) { const from = track[track.length - 1]; let best = null, bs = 0; for (const pad of [Math.min(4.2, tight), 2.8]) { if (best) break; for (const p of cand) { const d = p.distanceTo(from); if (d < 8 || d > 26 || past(from, p) < 11.5) continue; let far = 40; for (const q of track) far = Math.min(far, q.distanceTo(p)); if (far > bs && G.world.clear(from, p, pad, true)) { bs = far; best = p; } } } if (!best || bs < 6) break; track.push(best); }
  }
  // The song rings out: shots go out, the choir is thrown back, and the next of them hear it
  function pulse(n) {
    pulseT = 0; if (kind) P.heal(15); /* a page turned is a breath */ G.audio.play('siege-pulse', { pos, gain: 1, rate: 1 + n * .12 }); G.gfx.shock(pos, 52, .06, .9); G.gfx.wave(pos, C.copy(hue).lerp(GOLD, .4), { speed: 48, life: 2.2, strength: 1.1 }); G.fx.ring(pos, UP, hue, 26, .9); G.fx.burst(pos, GOLD, 40, 24, { radius: size * R, size: .07 }); G.weapons.kit.wipeShots(pos, 27); G.weapons.kit.splash(pos, 25, 70, 'song', 9); P.shake(.22);
    c.wave.push(...D.muster(pos, c.r * .8, (n === 1 ? 2.8 : 3.6) * crowd, true)); K.say(n === 1 ? 'The song is a third grown' : 'Nearly a whole note', n === 1 ? 'More of the choir has heard it.' : 'One last crowd is coming. Stay in the light.', 'warn', 3.2);
  }
  function finish() {
    G.audio.play('siege-done', { pos }); loop?.stop(.6); loop = null; G.weapons.kit.wipeShots(pos, 60); G.weapons.kit.splash(pos, 48, 120, 'song', 14); G.gfx.shock(pos, 80, .08, 1.3); G.fx.burst(pos, WHITE, 90, 34, { radius: 4, life: 1.6 }); G.fx.flash(pos, GOLD, 900, 60, .9); P.shake(.3);
    const at = pos.clone(), end = c.pos.clone(); end.y += 1; K.after(S, 1.5, f => { const g = f * f * (3 - 2 * f); V.lerpVectors(at, end, g); K.song(V, R * lerp(1, 2.6, f), 1, 1, f * 1.5, (1 - f) * (1 - f) * 1.3, C.copy(hue).lerp(GOLD, .5), i); for (let k = 0; k < 3; k++) { N.set(Math.sin(k * 2.1 + f * 4), 1.2, Math.cos(k * 2.1 + f * 4)).normalize(); K.hoop(V, N, R * lerp(1.02, .4 + k * .5, f), .07, GOLD, 2.4 * (1 - f)); } G.gfx.addLight(V, GOLD, 380 * (1 - f), 40); });
    D.sing(i);
  }
  const S = {
    kind: 'siege', busy: false, get progress() { return on ? prog : c.charge; }, goal: () => on ? pos : c.pos, get thirds() { return thirds; }, /* 0..2, for a landmark that keeps step with it */
    text() { return !on ? 'Shoot the chime, then stay inside its song' : `${inside > .5 ? 'Stay inside the song' : prog ? 'Get back inside the song' : 'Fly into the song'}, ${Math.floor(prog * 100)}%`; },
    shot: () => c.state === 'asleep' ? AWAKE : INSIDE, instead: () => on ? pos : null,
    hit(amount) {
      if (c.state !== 'asleep') return 'nothing'; if (c.charge === 0) G.enemies.alarm?.(c.pos, 60); c.charge = Math.min(1, c.charge + amount / 260); c.t = 0; S.busy = true; if (c.charge < 1) return 'worked';
      if (kind) P.heal(Math.max(0, 60 - P.hull)); /* nobody begins it half gone: the only well is a long way off */ lay(); pos.copy(track[0]); on = true; leg = 0; legT = 0; dir = 1; wait = 4; size = 0; prog = 0; thirds = 0; D.wake(c, i, { budget: .5 * few, line: null }); loop = G.audio.loop('siege-loop', { pos, gain: .4 }); G.fx.flash(pos, hue, 500, 45, .8); G.gfx.shock(pos, 36, .05, .8); K.say('Hold inside the song', 'It grows only while you are in it, and it drifts. Shots fizzle when it rings.', 'warn', 6); return 'worked';
    },
    update(dt) {
      if (c.state === 'asleep') { if (c.charge > 0 && c.t > 2) c.charge = Math.max(0, c.charge - dt * .05); if (!c.charge) S.busy = false; G.props.setChime?.(i, { charge: c.charge, state: 'asleep' }); return; }
      const d = P.pos.distanceTo(pos), r = R * size, here = P.alive && d < r + .9; size = damp(size, 1, 2.2, dt); pulseT += dt; if (here !== was) { was = here; if (here) { G.audio.play('siege-pulse', { gain: .3, rate: 1.6 }); G.fx.ring(P.pos, V.subVectors(P.pos, pos), hue, 5, .4); } } inside = damp(inside, here ? 1 : 0, 9, dt); outT = here ? 0 : outT + dt;
      // what has rung out stays rung: outside, the song sinks back only as far as its last third
      if (here) { prog = Math.min(1, prog + dt / HOLD); P.refuel(5 * dt); if (kind) P.heal(3 * dt); } else prog = Math.max(thirds / 3, prog - dt * .014);
      if (outT > 4 && told < 2 && P.alive) { told++; outT = -12; K.say('The song is sinking', 'Fly back into the bubble and stay there.', 'warn', 3); }
      while (thirds < 2 && prog >= (thirds + 1) / 3) pulse(++thirds); if (prog >= 1) { finish(); return; }
      // it drifts while you are in it, and waits when you are not
      if (track.length > 1) { if (wait > 0) wait -= dt; else { const a = track[leg], b = track[leg + dir], L = a.distanceTo(b); legT += dt * (here ? 2.3 + prog * .9 : .5) / L; if (legT >= 1) { leg += dir; legT = 0; wait = 1.6; if (!track[leg + dir]) dir = -dir; pos.copy(track[leg]); } else pos.lerpVectors(a, b, smooth(0, 1, legT)); } }
      strength = damp(strength, 1, 3, dt); spin += dt * (.25 + prog * 1.5); const beat = G.gfx.U.uBeat.value, rr = r * (1 + .012 * beat); C.copy(hue).lerp(GOLD, prog * .12);
      K.song(pos, rr, prog, inside, pulseT, strength, C, i);
      // three hoops, one for each third, each a gauge that fills as the song grows
      for (let k = 0; k < 3; k++) { const f = clamp(prog * 3 - k), a = spin * (k & 1 ? -1 : 1) * (.6 + k * .2) + k * 2.1; N.set(Math.sin(a) * (.35 + k * .3), 1 - k * .28, Math.cos(a) * (.35 + k * .3)).normalize(); const o = [.66, -.6, .2][k]; V.copy(pos).addScaledVector(N, rr * o); K.hoop(V, N, rr * 1.015 * Math.sqrt(1 - o * o), .07 + .05 * f, f >= 1 ? GOLD : C, (1.8 + 2.4 * f + beat) * (inside * .5 + .5), { fill: f, turn: -spin * .5, ticks: 48, empty: .22 }); }
      // the string that feeds the chime
      V.copy(c.pos); V.y += 1; W.subVectors(V, pos).normalize(); W.multiplyScalar(rr).add(pos); K.string(W, V, .05, C, .5 + inside * .9, { swing: .12 + .35 * inside * (.4 + prog), waves: 3 + thirds * 2, at: (G.time * (.5 + prog)) % 1, pk: inside * 1.3 });
      G.gfx.addLight(pos, C, (90 + 190 * prog + 70 * beat) * (.45 + .55 * inside) * strength, 30, true); loop?.set({ pos, gain: (.35 + .45 * prog) * (.5 + .5 * inside), rate: .9 + prog * .35 });
      if ((moteT -= dt) <= 0) { moteT = .09; V.set(rnd() - .5, rnd() - .5, rnd() - .5).normalize().multiplyScalar(rr * .97).add(pos); G.fx.burst(V, C, 1, 1.5, { life: 1.6, grav: -.15, size: .05 }); }
    },
    // After a death the song has sunk to its last whole third and waits where it was. It rings once as the ship comes back, so the crowd that won is not all still there
    retry() { if (on) { prog = thirds / 3; outT = -6; wait = 3; pulseT = 0; G.audio.play('siege-pulse', { pos, gain: 1 }); G.fx.ring(pos, UP, hue, 26, .9); G.weapons.kit.splash(pos, 45, 80, 'song', 12); } },
    dispose() { loop?.stop(.2); loop = null; K.drop(S); },
    bot() { if (!on) return null; return { goal: pos, only: true, stay: R * .8, peace: P.pos.distanceTo(pos) > R * 1.8 }; }
  };
  return S;
}
