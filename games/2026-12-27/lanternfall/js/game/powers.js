// The Lantern's two great tricks. COMET: burn straight through solid rock. DAYBREAK: swallow the light, then give it all back.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp } from '../core/noise.js';
import { spare } from './signs.js';
import { bound, reducedMotion } from '../ui/dom.js';
const V = new THREE.Vector3(), W = new THREE.Vector3(), GOLD = new THREE.Color(1, .74, .36), WHITE = new THREE.Color(1, .93, .8), HOT = new THREE.Color(1, .5, .16);
export function createPowers(G) {
  const S = { dawn: 0, dawnState: 'idle', cometT: 0, cometCool: 0, COMET_COST: 30 }; let t = 0, cutT = 0, waveR = 0, struck = new Set(), wave = null, dir = new THREE.Vector3(), trail = null, chaseWas = false, tapT = 9, wasBoost = false, bored = 0, cuts = 0, lampWas = 1, paid = 0;
  const soft = () => G.save.settings.reducedFlash || reducedMotion.matches, dim = c => soft() ? c * .2 : c;
  const gain = n => { const was = S.dawn; S.dawn = clamp(S.dawn + n * G.mods.get('dawn')); if (was < 1 && S.dawn >= 1) { G.events.emit('dawn-ready', {}); if (!G.demo) G.events.emit('toast', { text: 'Daybreak is ready', sub: G.input.touch.active ? 'Touch the flame to let it go.' : G.input.device === 'pad' ? 'Press the right stick to let it go.' : 'Press ' + bound(G.save.settings, 'dawn') + ' to let it go.', tone: 'good' }); G.audio.play('refill'); } };
  G.events.on('enemy-dead', e => { if (S.dawnState === 'idle') gain((e.type === 'mote' ? .012 : .055) * (1 + (G.director.combo - 1) * .12)); });
  G.events.on('pickup', e => { if (e.kind === 'wisp') gain(.14); if (e.kind === 'well-core') gain(.3); }); G.events.on('chime-singing', () => gain(.22)); G.events.on('warden-phase', ({ phase = 1 } = {}) => { if (phase > paid) { paid = phase; gain(.25); } }); // once for each part of a warden, however often a relight walks back into it
  S.gain = gain;
  S.reset = () => { if (S.dawnState !== 'idle') { G.player.chase = chaseWas; G.gfx.post.exposure = 1; } S.dawnState = 'idle'; S.cometT = 0; S.cometCool = 0; S.dawn = 0; paid = 0; wave = null; trail?.end?.(); trail = null; G.player.phasing = false; };
  S.load = () => { if (G.run?.carry) S.dawn = G.run.carry.dawn || 0; else if (G.demo) S.dawn = .6; };
  S.comet = () => {
    const P = G.player; if (S.cometT > 0 || S.cometCool > 0 || !P.alive || S.dawnState !== 'idle' || G.state !== 'play') return false; if (!P.spend(S.COMET_COST * G.mods.get('comet'))) { G.audio.play('empty'); return false; }
    S.cometT = 1.15; S.cometCool = G.mods.has('comet3') ? 2 : 3.2; cutT = 0; bored = 0; dir.copy(P.fwd); struck.clear(); P.invuln = Math.max(P.invuln, 1.5); P.phasing = true; trail = G.fx.trail?.(HOT, 2.6, 34); G.audio.play('auger'); G.audio.play('boost', { rate: .6 }); G.gfx.shock(P.pos, 30, .07, .6); P.shake(.5); G.events.emit('comet', {}); return true;
  };
  S.daybreak = () => {
    const P = G.player; if (S.dawn < 1 || S.dawnState !== 'idle' || !P.alive || G.state !== 'play') return false; S.dawn = 0; S.dawnState = 'inhale'; t = 0; S.viewWas = chaseWas = P.chase; P.chase = true; P.invuln = Math.max(P.invuln, 3.2); lampWas = G.gfx.lamp.on; G.audio.play('singularity', { gain: 1 }); G.events.emit('daybreak', {}); return true;
  };
  // Hurt things as the light reaches them, not all at once
  function sweep(from, r0, r1, dmg) { for (const q of [...G.targets]) { if (!q.alive || q.kind === 'chime' || spare(q) || struck.has(q)) continue; const d = q.pos.distanceTo(from) - q.radius; if (d > r1 || r1 > 95) continue; struck.add(q); V.copy(q.pos).sub(from).normalize(); q.hit(q.boss ? dmg * .85 : q.kind === 'crystal' ? 20 : dmg, q.pos.clone(), V.clone(), 'dawn'); q.push?.(V.clone().multiplyScalar(26)); } }
  S.update = dt => {
    const P = G.player, gfx = G.gfx; if (!G.demo && G.state === 'play') { const b = G.input.held('boost'); tapT += G.rawDt; if (b && !wasBoost) { if (tapT < .28 && !G.input.touch.held.has('boost')) S.comet(); tapT = 0; } wasBoost = b; if (G.input.pressed('comet')) S.comet(); if (G.input.pressed('dawn')) S.daybreak(); } else if (G.demo && G.bot.dawn) { G.bot.dawn = false; S.daybreak(); } else if (G.demo && G.bot.comet) { G.bot.comet = false; S.comet(); }
    S.cometCool = Math.max(0, S.cometCool - dt);
    if (S.cometT > 0) {
      S.cometT -= dt; dir.lerp(P.fwd, Math.min(1, dt * 3.2)).normalize(); const speed = 96; P.vel.copy(dir).multiplyScalar(speed); cutT -= dt;
      if (cutT <= 0) { cutT = .055; for (const a of [2.5, 7.5]) { V.copy(P.pos).addScaledVector(dir, a); const inRock = G.world.sd(V.x, V.y, V.z) < 5; if (inRock) { const m = G.world.carve(V, 5.2, { heat: a > 5 && (cuts++ & 1) ? .5 : 0, rough: .24 }); bored += m; if (m > 12) { G.fx.debris?.(V, 4, 20); G.fx.sparks?.(V, W.copy(dir).negate(), 26, { speed: 34, spread: 1.1, life: .9, color: HOT }); P.shake(.09); } } } }
      if (G.world.sd(P.pos.x + dir.x * 3, P.pos.y + dir.y * 3, P.pos.z + dir.z * 3) < .4) { S.cometT = Math.min(S.cometT, .02); G.fx.explode?.(P.pos, { size: 5, color: HOT, heat: 1, light: 1 }); } // met rock that cannot be cut
      gfx.addLight(P.pos, HOT, 420, 46, true); gfx.addLight(V.copy(P.pos).addScaledVector(dir, 9), GOLD, 420, 30); gfx.lens(P.pos, 1.2, .0); trail?.push?.(V.copy(P.pos).addScaledVector(dir, -3)); G.fx.sparks?.(P.pos, W.copy(dir).negate(), 5, { speed: 20, spread: .7, life: .7, color: GOLD }); gfx.post.aberration = .006;
      for (const q of [...G.targets]) if (q.alive && !spare(q) && !struck.has(q) && q.pos.distanceTo(P.pos) < q.radius + 5) { struck.add(q); q.hit(q.boss ? 110 : 160, P.pos.clone(), dir.clone(), 'comet'); q.push?.(dir.clone().multiplyScalar(40)); G.fx.burst?.(q.pos, GOLD, 30, 22); }
      if (S.cometT <= 0) { P.phasing = false; trail?.end?.(); trail = null; P.vel.multiplyScalar(.45); G.fx.explode?.(P.pos, { size: 8, color: HOT, heat: 1, smoke: .6, light: dim(1.2) }); gfx.shock(P.pos, 45, dim(.08), .8); gfx.wave(P.pos, HOT, { speed: 60, life: 1.1, strength: dim(.7) }); G.audio.play('explode-m'); G.events.emit('comet-end', { bored }); }
    } else gfx.post.aberration = damp(gfx.post.aberration, .0022, 5, G.rawDt || .016);
    if (S.dawnState === 'inhale') {
      t += G.rawDt; G.slowmo = Math.max(G.slowmo, .1); const k = clamp(t / 1.05); gfx.lamp.on = lampWas * (1 - k * (soft() ? .3 : .97)); gfx.post.exposure = 1 - k * (soft() ? .25 : .72); gfx.lens(P.pos, .6 + k * 2.6, k * .8); P.shake(G.rawDt * k * 2); P.vel.multiplyScalar(Math.exp(-3 * dt)); G.fx.swirl?.(P.pos, 16 * (1 - k * .4), .3); gfx.addLight(P.pos, GOLD, 60 + 500 * k * k * k, 30);
      if (k >= 1) { S.dawnState = 'burst'; t = 0; struck.clear(); waveR = 0; G.slowmo = 0; gfx.lamp.on = lampWas; gfx.post.exposure = soft() ? .75 : 1.7; wave = P.pos.clone(); gfx.wave(wave, GOLD, { speed: 78, life: 3, strength: dim(3), wide: 7 }); gfx.wave(wave, WHITE, { speed: 52, life: 3, strength: dim(1.6), wide: 10 }); gfx.shock(wave, 130, dim(.16), 1.5); G.fx.explode?.(wave, { size: 17, color: GOLD, heat: 1, smoke: 0, light: dim(2) }); G.fx.burst?.(wave, WHITE, 260, 60, { life: 2 }); P.shake(1); G.audio.play('nova'); G.audio.play('explode-l'); for (const s of (G.weapons.shots || []).slice(0, G.weapons.shotCount?.() || 0)) G.fx.burst?.(s.pos, GOLD, 5, 9); G.weapons.clearShots?.(); }
    } else if (S.dawnState === 'burst') {
      t += dt; const r = 78 * t; sweep(wave, waveR, r, 175); waveR = r; gfx.post.exposure = damp(gfx.post.exposure, 1, 2.6, G.rawDt); gfx.addLight(wave, WHITE, (soft() ? 300 : 2400) * Math.exp(-t * 2.4), 95, true); if (t > .9 && P.alive) P.chase = chaseWas; if (t > 1.9) { S.dawnState = 'idle'; gfx.post.exposure = 1; wave = null; P.refuel(40); P.heal(20); }
    }
  };
  return S;
}
