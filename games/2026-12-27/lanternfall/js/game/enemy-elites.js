// The gilded ones. Each elite carries one affix with a sign you can read from a distance. It is laid over the kind's own hooks, never in place of them:
// an elite gets its own T, which falls through to the shared one for everything it does not change.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, smooth } from '../core/noise.js';
const vec = () => new THREE.Vector3(), V = vec(), W = vec(), N = vec(), A = vec(), UP = new THREE.Vector3(0, 1, 0), GOLD = new THREE.Color(1, .72, .3), FIRE = new THREE.Color(1, .34, .05), PALE = new THREE.Color(.75, .88, 1), told = new Set();
const NAMES = { warded: ['Warded', 'A shell of light covers it, and grows back if you let it rest.'], restless: ['Restless', 'It is quick, and slips aside when struck. Fire where it lands.'], burning: ['Burning', 'It leaves fire where it dies, and the fire bursts. Keep clear.'], 'twice-sung': ['Twice-sung', 'It will rise once more. Be there when it does.'] };
const FUSE = 1.35, BLAST = 9;
// Every wrapper calls what was there first
const over = (e, hooks) => { const base = e.T; e.T = Object.assign(Object.create(base), hooks(base)); };
const KITS = {
  warded(e, C) {
    e.wardMax = Math.max(26, e.hpMax * .32); e.ward = Math.max(e.ward || 0, e.wardMax); e.wardRest = 0; e.wardFlash = 0;
    over(e, b => ({ struck(e, C, h) { e.wardRest = 3.6; e.wardFlash = Math.min(1, e.wardFlash + .35); return b.struck?.(e, C, h); }, wardBroke(e, C) { b.wardBroke?.(e, C); e.wardRest = 5; C.G.audio.play('ward-break', { pos: e.pos, gain: 1 }); C.G.fx.shards(e.pos, 24, PALE, 17); C.G.fx.ring(e.pos, UP, PALE, e.r * 4, .4); C.G.gfx.shock(e.pos, e.r * 6, .03, .4); } }));
  },
  restless(e, C) {
    e.slipWait = .4; e.trail2 = [e.pos.clone(), e.pos.clone()]; over(e, b => ({ speed: b.speed * 1.35, acc: b.acc * 1.35, turn: b.turn * 1.2, struck(e, C, h) { const r = b.struck?.(e, C, h); if (!r?.absorb && e.slipWait <= 0) e.slipNow = true; return r; } })); void C;
  },
  burning(e, C) { over(e, b => ({ burst(e, C) { b.burst?.(e, C); C.fires.push({ pos: e.pos.clone(), t: 0, r: BLAST * (e.r > 2.8 ? 1.15 : 1), seed: e.seed, dmg: 24 }); C.G.audio.play('enemy-charge', { pos: e.pos, gain: 1, rate: .55 }); } })); void C; },
  'twice-sung'(e, C) {
    over(e, b => ({ struck(e, C, h) { return e.rising > 0 ? { absorb: true } : b.struck?.(e, C, h); }, kill(e, C, dir, kind) {
      if (!e.risen && kind !== 'self' && kind !== 'uproot') { e.risen = true; e.rising = 1.5; e.hp = e.hpMax * .4; C.release(e); if (!b.still || e.type === 'canticle') { e.state = 'notice'; e.t = -1.5; } e.awake = true; e.vel.multiplyScalar(.3); e.charge = 0; e.beam = null; C.G.audio.play('kill', { pos: e.pos, rate: .6, gain: .8 }); C.G.audio.play('chime-wake', { pos: e.pos, rate: 1.3, gain: .5 }); C.G.fx.shards(e.pos, 16, GOLD, 12); C.G.fx.flash(e.pos, GOLD, 130, 22, .4); return false; } return b.kill?.(e, C, dir, kind); } })); void C;
  }
};
// Rooted and burrowing things cannot step aside
const canSlip = e => !e.ghost && !e.T.still && e.type !== 'weaver';
function blink(e, C) {
  const w = C.G.world; let best = null, bq = -1; for (let i = 0; i < 9; i++) { V.set(C.rnd() - .5, (C.rnd() - .5) * .8, C.rnd() - .5); V.addScaledVector(e.dir, -V.dot(e.dir) * .85).normalize(); const L = 6 + C.rnd() * 4; W.copy(e.pos).addScaledVector(V, L); const s = w.sd(W.x, W.y, W.z); if (s < e.r + .8 || !w.clear(e.pos, W, e.r * .4)) continue; if (s + L > bq) { bq = s + L; best = N.copy(W); } } if (!best) return false;
  const a = e.pos.clone(); C.G.fx.shards(a, 9, e.col, 10); C.G.fx.flash(a, e.col, 70, 14, .2); e.pos.copy(best); e.vel.addScaledVector(V.subVectors(best, a).normalize(), 8); C.G.fx.beam(a, e.pos, e.col, .35, .28); C.G.fx.flash(e.pos, e.col, 110, 16, .28); C.G.audio.play('slip', { pos: e.pos, gain: .9, rate: 1.15 }); e.a.form = .3; e.pop = 1.25; e.trail2[0].copy(a); return true;
}
function dress(e, C) {
  let kinds = Object.keys(KITS); if (!canSlip(e)) kinds = kinds.filter(k => k !== 'restless'); if (e.type === 'stalk') kinds = kinds.filter(k => k !== 'twice-sung'); const k = e.affix && KITS[e.affix] ? e.affix : kinds[Math.floor(C.rnd() * kinds.length)]; e.affix = k; KITS[k](e, C);
  over(e, b => ({ drops(e, C) { const r = b.drops?.(e, C), D = C.G.pickups.drop, give = k => D?.call(C.G.pickups, k, e.pos.clone(), new THREE.Vector3(C.rnd() - .5, C.rnd() * .7, C.rnd() - .5).multiplyScalar(9)); give('shard'); give('light'); if (C.rnd() < .5) give('hull'); return r; }, burst(e, C) { b.burst?.(e, C); C.G.audio.play('elite-die', { pos: e.pos, gain: 1 }); C.G.fx.ring(e.pos, UP, GOLD, e.r * 7, .7); C.G.fx.burst(e.pos, GOLD, 26, 16, { life: 1.1 }); } }));
}
function stepFires(C, dt) {
  const G = C.G, P = C.P; for (let i = C.fires.length - 1; i >= 0; i--) {
    const f = C.fires[i]; if (!f) continue; f.t += dt; const t = clamp(f.t / FUSE), born = smooth(0, .25, f.t); C.veils.dome(f.pos, f.r * (.4 + .6 * born), FIRE, 2, t, .9 * born, f.seed); G.gfx.addLight(f.pos, FIRE, 60 + 130 * t * t + 25 * Math.sin(f.t * 31), 22); C.art.glint(f.pos, 2.5 + 3 * t, FIRE, 1.6 + 2 * t, 2, t, 1, f.seed); if (C.rnd() < dt * 45) { V.set(C.rnd() - .5, C.rnd() - .5, C.rnd() - .5).multiplyScalar(3 + 5 * t).add(f.pos); G.fx.burst(V, FIRE, 2, 4, { life: .8 }); }
    if (f.t < FUSE) continue; C.fires.splice(i, 1); G.fx.explode(f.pos, { size: f.r * 1.25, color: FIRE, heat: 1, smoke: .7, debris: G.world.sd(f.pos.x, f.pos.y, f.pos.z) < 6 ? 10 : false, light: 1, shock: 1 }); G.audio.play('explode-m', { pos: f.pos, gain: 1, rate: .95 }); const d = Math.max(0, f.pos.distanceTo(P.pos) - P.radius); if (d < f.r && P.alive) { P.hurt(f.dmg * (1 - .6 * d / f.r), f.pos, 'fire'); P.vel.addScaledVector(V.subVectors(P.pos, f.pos).normalize(), 16); }
    for (const o of [...C.list]) if (o.alive && o.pos.distanceTo(f.pos) - o.r < f.r * .85) C.struck(o, 50, o.pos, A.subVectors(o.pos, f.pos).normalize().clone(), 'fire');
  }
}
export const elites = {
  load(C) { C.fires ||= []; }, clear(C) { if (C.fires) C.fires.length = 0; },
  update(C, dt) {
    const G = C.G, t = C.time; stepFires(C, dt);
    for (const e of C.list) {
      if (!e.elite) continue; if (!e.dressed) { e.dressed = true; dress(e, C); } if (!e.drawn) continue; const far = e.d;
      if (!told.has(e.affix) && e.awake && e.see && far < 62 && G.state === 'play' && !G.demo && !C.mute?.()) { told.add(e.affix); const [text, sub] = NAMES[e.affix]; G.events.emit('toast', { text, sub, tone: 'warn', time: 5 }); }
      if (e.affix === 'warded') { e.wardFlash *= Math.exp(-7 * dt); e.wardRest -= dt; if (e.wardRest <= 0 && e.ward < e.wardMax) { if (!(e.ward > 0)) G.audio.play('ward', { pos: e.pos, gain: .8, rate: .7 }); e.ward = Math.min(e.wardMax, e.ward + e.wardMax * .4 * dt); } e.wardShow = damp(e.wardShow || 0, e.ward > 0 ? .35 + .65 * e.ward / e.wardMax : 0, 9, dt); if (e.wardShow > .02) { C.veils.dome(e.pos, e.r * 1.42 + .5, PALE, 1, clamp(e.ward / e.wardMax), .8 * Math.min(1, e.wardShow * 1.4), e.seed, e.wardFlash); if (e.segs) for (let i = 0; i < e.segs.length; i += 2) C.veils.dome(e.segs[i].pos, e.segs[i].radius * 1.4, PALE, 1, clamp(e.ward / e.wardMax), .5 * e.wardShow, e.seed + i, e.wardFlash); } }
      else if (e.affix === 'restless') { // two late shadows of itself
        e.slipWait -= dt; if (e.slipNow) { e.slipNow = false; if (canSlip(e) && e.alive && blink(e, C)) e.slipWait = 1.9; } const p = e.pos, f = e.a.form, c = e.a.charge; e.trail2.forEach((q, i) => q.lerp(i ? e.trail2[0] : p, 1 - Math.exp(-(9 - i * 3) * dt))); if (far < 90 && f > .9 && !e.ghost) { e.a.charge = Math.max(c, .5); for (let i = 0; i < 2; i++) if (e.trail2[i].distanceToSquared(p) > 1.2) { e.pos = e.trail2[i]; e.a.form = .42 - i * .14; C.art.body(e); } e.pos = p; e.a.form = f; e.a.charge = c; }
      } else if (e.affix === 'burning') { if (far < 110) { const k = .7 + .3 * Math.sin(t * 13 + e.seed * 9); G.gfx.addLight(e.pos, FIRE, 26 * k, 15); C.art.glint(e.pos, e.r * 2.0, FIRE, .5 * k, 0, 0, e.r * .6); if (C.rnd() < dt * 26) { V.set(C.rnd() - .5, C.rnd() - .3, C.rnd() - .5).multiplyScalar(e.r * 1.6).add(e.pos); G.fx.burst(V, FIRE, 2, 2.5, { life: 1 }); } if ((e.sootT = (e.sootT || 0) - dt) <= 0 && far < 70) { e.sootT = .16; G.fx.smoke(e.pos, V.set(0, 2.5, 0), 1.6, 1.5, FIRE); } } }
      else { // its second life goes round it, a small gold star; then the star falls in
        if (e.rising > 0) { e.rising -= dt; const k = clamp(1 - e.rising / 1.5); e.a.dim = Math.max(e.a.dim, .85 * (1 - k)); C.art.glint(e.pos, e.r * 3.2, GOLD, 1.8, 2, k, e.r * .8, e.seed); G.gfx.addLight(e.pos, GOLD, 30 + 90 * k, 22); if (e.rising <= 0) { e.a.flash = 1; e.pop = 1.3; e.flare = 1; G.fx.ring(e.pos, UP, GOLD, e.r * 6, .6); G.audio.play('echo-right', { pos: e.pos, rate: 1.5, gain: .8 }); G.audio.play('enemy-alert', { pos: e.pos, rate: e.T.pitch * .8, gain: 1 }); e.T.rise?.(e, C); } }
        else if (!e.risen) for (let i = 0; i < 2; i++) { const a = t * 2.6 + i * Math.PI + e.seed * 9; W.copy(e.pos).addScaledVector(UP, Math.sin(a * .5) * e.r * .5).addScaledVector(V.set(Math.cos(a), 0, Math.sin(a)), e.r * 1.75); C.art.glint(W, .95 + far * .006, GOLD, 1.7, 0, 0, .2); C.art.glint(W, .6 + far * .004, GOLD, .7, 3, 0, .2); }
      }
    }
  }
};
