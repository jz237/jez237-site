// The Choir of 1.4, second half.
// The gleaner never fights: it makes off with what lies about, and hands it all back when it is struck. The bellwether is a captain: it walks in once in a hollow, and while it is near, nobody of the choir strikes except on its beat (C.beat, enemies.js).
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../core/noise.js';
const vec = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), V = vec(), W = vec(), N = vec(), D = vec(), H = vec(), A = vec(), UP = vec(0, 1, 0), TAU = Math.PI * 2;
const GOLD = new THREE.Color(1, .78, .40), HOT = new THREE.Color(1, .36, .14), PALE = new THREE.Color(1, .93, .80);
const go = (e, s) => { e.state = s; e.t = 0; e.n = 0; };
const once = new Set(), teach = (C, id, text, sub) => { if (once.has(id) || C.G.demo || C.G.state !== 'play') return; once.add(id); C.G.events.emit('toast', { text, sub, tone: 'info', time: 5 }); };
const cruise = C => C.G.pace?.cruise ?? 1;

export const TYPES = {
  gleaner: { size: 1.05, r: 1.35, hp: 55, speed: 11, acc: 40, turn: 7, mass: .9, wake: 52, score: 160, cost: 1.4, token: 0, cool: 1, color: [1, .84, .26], cap: 8, pitch: 1.35, lamp: 4, heat: .1, spawn: weaveGleaner, struck: hitGleaner, burst: tipOver, patrol: (e, C, dt) => { gleaning(e, C, dt); return true; }, pose: poseGleaner, glow: glowGleaner, drops: () => false },
  bellwether: { size: 1.62, r: 1.85, hp: 460, speed: 13, acc: 22, turn: 2.6, mass: 7, wake: 400, score: 1200, cost: 6, token: 1.5, cool: 3, color: [1, .72, .34], cap: 3, pitch: .55, lamp: 7, heat: .4, spawn: raiseRam, struck: hitRam, kill: quieted, patrol(e) { e.awake = true; e.aware = 1; e.lost = 4; /* it never sleeps: with lost left as it was it would nod off again at once, every frame */ go(e, 'hunt'); return true; }, pose: poseRam, glow: glowRam, drops: ramDrops }
};
// Over a floor they walk: held at the height of their own legs
function stand(e, C, dt, legs) { const w = C.G.world; if ((e.floorT -= dt) <= 0) { e.floorT = .2; const h = w.raycast(e.pos, V.set(0, -1, 0), 15); e.floor = h < 0 ? 99 : h; } if (e.floor < legs + 9) e.want.y += clamp((legs - e.floor) * 2.4, -8, 8); }

// ================================================================ the gleaner
// What it may take: only what lies loose and is never missed. Weapons, tempers, lost lights and the heart of a well are not its business
const LOOSE = { light: 1, hull: 1, dart: 1, nova: 1, shard: 1.3 }, FULL = 4, TINT = { light: new THREE.Color(1, .60, .16), hull: new THREE.Color(.22, 1, .46), dart: new THREE.Color(.46, 1, .88), nova: new THREE.Color(1, .52, .16), shard: new THREE.Color(.5, .9, 1) };
function weaveGleaner(e) { e.bag = []; e.prey = null; e.mode = 'seek'; e.mt = 0; e.seekT = 0; e.idle = 0; e.floor = 99; e.floorT = 0; e.lid = 0; e.up2 = 0; e.gifts = 0; e.lamT = 0; e.way = vec(); e.hop = 0; e.still = 0; }
const mode = (e, m) => { e.mode = m; e.mt = 0; };
function seekPrey(e, C) { let b = null, bs = 1e9; const P = C.G.player; for (const p of C.G.pickups.list) { if (!LOOSE[p.kind] || p.age < 1.4 || p.pull > 0) continue; const d = p.pos.distanceTo(e.pos); if (d > 64) continue; let s = d / LOOSE[p.kind] + 26 * smooth(18, 6, p.pos.distanceTo(P.pos)); for (const o of C.list) if (o !== e && o.type === 'gleaner' && o.prey === p) s += 60; if (s < bs) { bs = s; b = p; } } return b; }
// The door furthest from the ship, by the way the ship would have to fly
function farDoor(e, C, out) { const P = C.G.player.pos; let bs = -1e9; for (const n of C.G.level.nodeList) { if (n.role === 'warden' || n.role === 'exit' || n.role === 'cache') continue; H.set(n.pos[0], n.pos[1], n.pos[2]); const s = H.distanceTo(P) - .35 * H.distanceTo(e.pos) - (H.distanceTo(e.pos) < 40 ? 80 : 0); if (s > bs) { bs = s; out.copy(H); } } return out; }
function spill(e, C, extra) {
  const G = C.G, n = e.bag.length; if (!n) return 0; for (let i = 0; i < n; i++) { const a = i / n * TAU + e.seed * 6; G.pickups.drop?.(e.bag[i], A.copy(e.pos).addScaledVector(UP, .9), V.set(Math.cos(a) * 5, 6 + C.rnd() * 3, Math.sin(a) * 5).addScaledVector(e.vel, .2)); } e.bag.length = 0;
  if (extra && e.gifts < 2) { e.gifts++; const P = G.player; G.pickups.drop?.(P.hull < 60 ? 'hull' : P.light < 60 ? 'light' : C.rnd() < .5 ? 'dart' : 'light', A.copy(e.pos).addScaledVector(UP, 1), V.set(C.rnd() - .5, 2.2, C.rnd() - .5).multiplyScalar(4)); }
  C.snd('gleaner-spill', e, 1); G.fx.burst(e.pos, GOLD, 18, 9); G.fx.ring(A.copy(e.pos).addScaledVector(UP, .8), UP, GOLD, 4, .4); G.director.addScore?.(25 * n, e.pos, 'All of it back'); return n;
}
function hitGleaner(e, C) { const n = spill(e, C, true); e.up2 = 1; if (e.mode !== 'fright') { mode(e, 'fright'); farDoor(e, C, e.way); if (!n) C.snd('gleaner-lid', e, .7, 1.4); } e.mt = Math.min(e.mt, .4); return n ? { mul: .6 } : null; }
function tipOver(e, C) { spill(e, C, true); if (e.gifts === 0) { e.gifts = 1; C.G.pickups.drop?.('light', e.pos.clone(), vec(0, 5, 0)); } }
function gleaning(e, C, dt) {
  const G = C.G, P = G.player, cr = cruise(C), sp = e.T.speed * cr; e.mt += dt; e.hop = damp(e.hop, 0, 9, dt); let lid = 0, gaze = null; e.cool = 1;
  if (e.prey && !G.pickups.list.includes(e.prey)) { e.prey = null; if (e.mode === 'creep') { mode(e, 'huh'); } }
  const seen = P.alive && e.see && e.d < 44 && -e.dir.dot(P.fwd) > .965;
  if (e.mode === 'seek') {
    if ((e.seekT -= dt) <= 0) { e.seekT = .5 + C.rnd() * .3; e.prey = seekPrey(e, C); if (e.prey) { mode(e, 'creep'); e.lamT = 0; } } if (e.bag.length && (e.idle += dt) > 4 || e.bag.length && e.d < 17 && e.see) { mode(e, 'run'); farDoor(e, C, e.way); C.snd('gleaner-run', e, .9); return gleaning(e, C, 0); }
    if (e.wpT <= 0 || e.pos.distanceToSquared(e.wp) < 20) { e.wpT = 6 + C.rnd() * 6; const q = G.world.freeSpot(e.home, 26, e.r + 2); e.wp.copy(q); } e.wpT -= dt; C.go(e, e.wp, sp * .42); gaze = e.vel; lid = .10 + .08 * Math.sin(C.time * 2 + e.seed * 9); if (e.see && e.d < 16) { e.want.addScaledVector(e.dir, -9); gaze = e.dir; }
  } else if (e.mode === 'creep') { // on its toes, lid already lifting; and if you look straight at it, it is only a basket
    e.idle = 0; const p = e.prey; H.copy(p.pos); H.y += .3; const d = H.distanceTo(e.pos); if (seen && e.still < 2.2 && d > 3) { e.still += dt; e.want.set(0, 0, 0); e.vel.multiplyScalar(Math.exp(-9 * dt)); lid = 0; e.frozen = true; } else { e.frozen = false; if (!seen) e.still = Math.max(0, e.still - dt * .5); C.go(e, H, d < 9 ? sp * .5 : sp * 1.05); e.want.setLength(Math.max(e.want.length(), Math.min(3, d * 2))); lid = smooth(9, 2.5, d); gaze = V.subVectors(p.pos, e.pos); if (d < 2.3) { mode(e, 'clap'); e.vel.multiplyScalar(.3); } else if (e.mt > 14) { e.prey = null; mode(e, 'seek'); } }
  } else if (e.mode === 'clap') { // up goes the lid, in it goes, and shut
    e.want.set(0, 0, 0); lid = e.mt < .30 ? 1 : 0; const p = e.prey; if (p) { gaze = V.subVectors(p.pos, e.pos); if (p.pull > .5) { e.prey = null; mode(e, 'huh'); } else { p.vel.multiplyScalar(Math.exp(-8 * dt)); H.copy(e.pos).addScaledVector(e.up, .8 * e.scale); p.pos.lerp(H, 1 - Math.exp(-13 * dt)); } } if (e.mt >= .30 && e.prey) { const i = G.pickups.list.indexOf(e.prey); if (i >= 0) { G.pickups.list.splice(i, 1); e.bag.push(e.prey.kind); } e.prey = null; e.lid = .9; e.hop = 1; C.snd('gleaner-lid', e, 1, 1 + .06 * e.bag.length); G.fx.sparks(H, UP, 6, { color: GOLD, speed: 6, spread: 1, life: .4 }); if (e.d < 45) teach(C, 'gleaner', 'It is making off with that', 'Strike it before the door. It hands back everything, and one thing more.'); }
    if (e.mt > .75) { if (e.bag.length >= FULL) { mode(e, 'run'); farDoor(e, C, e.way); C.snd('gleaner-run', e, 1); } else mode(e, 'look'); }
  } else if (e.mode === 'look' || e.mode === 'huh') { // left, right, nobody saw
    e.want.set(0, 0, 0); const k = e.mt / (e.mode === 'huh' ? 1.1 : .95); gaze = V.copy(e.fwd).setY(0).normalize().applyAxisAngle(UP, (k < .5 ? 1 : -1) * .16); lid = e.mode === 'huh' ? .35 * Math.abs(Math.sin(k * 6)) : 0; if (k > 1) { mode(e, 'seek'); e.seekT = 0; }
  } else { // run: legs like wheels, the lid clattering. fright is the same with nothing to show for it
    const run = e.mode === 'run', d = e.pos.distanceTo(e.way); C.go(e, e.way, (run ? 24 : 20) * cr); e.want.y += Math.sin(C.time * 13) * 3; gaze = e.vel; lid = .16 + .16 * Math.sin(C.time * 27); if ((e.lamT -= dt) <= 0) { e.lamT = run ? .34 : .5; if (e.d < 70) C.snd('gleaner-lid', e, .22, 1.5 + .3 * C.rnd()); if (e.d < 80) G.fx.dust?.(V.copy(e.pos).addScaledVector(UP, -2.2 * e.scale), UP, .9, .8, 1); }
    if (!run) { if (e.mt > 5 || d < 9) { mode(e, 'seek'); e.seekT = 1.5; } } else if (d < 9 || e.mt > 26) { if (e.lost > .8 || e.d > 75) { e.gone = true; e.bag.length = 0; C.kill(e, null, 'self', true); return; } farDoor(e, C, e.way); if (e.mt > 26) e.mt = 12; } }
  if (e.mode !== 'fright' && e.mode !== 'run') stand(e, C, dt, 2.75 * e.scale); e.lidTo = lid; if (gaze && gaze.lengthSq() > .05) { D.copy(gaze); D.y *= .25; C.look(e, D, e.mode === 'look' ? 1.4 : 1.6, .3); }
}
function poseGleaner(e, C, dt) { const a = e.a, v = Math.hypot(e.vel.x, e.vel.z), fast = e.mode === 'run' || e.mode === 'fright'; a.spin += dt * (Math.min(20, .15 + v * (fast ? .95 : .75)) - .5 - a.charge * 1.5); e.lid = damp(e.lid, e.lidTo || 0, e.mode === 'clap' && e.mt > .3 ? 30 : 13, dt); a.open = e.lid; e.up2 = damp(e.up2, fast ? .75 : e.frozen ? 0 : .3 + .5 * e.lid, 7, dt); a.charge = e.up2; if (!e.model) e.model = new THREE.Matrix4(); const sq = e.hop * Math.sin(Math.min(1, e.mt * 2.2) * 9) * .16, sh = e.frozen ? .012 * Math.sin(C.time * 60) : 0; e.model.makeScale(1 + sq, 1 - sq, 1 + sq); e.model.elements[12] = sh; e.model.elements[13] = Math.abs(Math.sin(a.spin)) * Math.min(.22, v * .02); }
function glowGleaner(e, C, dt, far) { // what it carries shows in the gap under the lid
  const G = C.G, a = e.a; for (let i = 0; i < e.bag.length; i++) { const b = i / 4 * TAU + e.a.clock * .7; V.set(Math.cos(b) * .42, .52 + .10 * Math.sin(e.a.clock * 5 + i * 2) + .25 * a.open, Math.sin(b) * .42).multiplyScalar(e.scale).applyQuaternion(e.quat).add(e.pos); C.art.glint(V, 1.35, TINT[e.bag[i]] || GOLD, 1.1, 0, 0, 1.1, i); } if (e.bag.length) G.gfx.addLight(V.copy(e.pos).addScaledVector(UP, 1.1), TINT[e.bag[0]] || GOLD, 9 * e.bag.length + 24 * a.open, 11); G.gfx.addLight(V.copy(e.pos).addScaledVector(e.fwd, 1.7), e.col, e.T.lamp * a.form, 9); if (far > 16) C.art.glint(V, 1.8, e.col, .32 * smooth(14, 40, far) * a.form, 0, 0, .6); return true;
}

// ================================================================ the bellwether
// Its beat: hold (crook down, nobody strikes) | count (the crook goes up, the bell strikes once, twice) | open (the third stroke: all together) | after (a rest, nobody strikes)
const HOLD = [3.4, 2.7, 2.2], RAISE = .62, STROKE3 = .82, OPEN = 1.5, AFTER = [3, 2.4, 1.9], NEAR = 45;
function raiseRam(e, C) { e.phase = 'hold'; e.pt = 0; e.bars = 0; e.swung = 0; e.floor = 99; e.floorT = 0; e.met = false; e.farT = 0; e.lead = []; e.stroke = 0; e.crook = 0; e.aimed = vec(); e.hitOnce = false; e.beat = { by: e, r: NEAR, open: false, extra: 3 }; e.quit = false; }
function hitRam(e, C, { face }) { e.met = true; if (e.state === 'act') return face > .35 ? { mul: .3, armour: true } : { mul: 1 }; if (e.state === 'dazed') return { mul: 1.5 }; return { mul: 1 }; }
function ramDrops(e, C) { const D0 = C.G.pickups.drop; for (let i = 0; i < 5; i++) D0?.('shard', e.pos.clone(), vec(C.rnd() - .5, C.rnd() * .7, C.rnd() - .5).multiplyScalar(13)); D0?.('nova', e.pos.clone(), vec(0, 5, 0)); D0?.('hull', e.pos.clone(), vec(C.rnd() - .5, .6, C.rnd() - .5).multiplyScalar(7)); return false; }
// With it gone the others lose the beat, and their nerve
function quieted(e, C) { if (C.beat?.by === e) C.beat = null; const G = C.G; (C.rout ||= { t: 0, p: vec() }).t = 5; C.rout.p.copy(e.pos); C.snd('wether-bell', e, 1, .8); G.gfx.wave?.(e.pos, e.col, { speed: 44, life: 2.4, strength: 1.4, wide: 4 }); for (const o of C.list) if (o !== e && !o.friend && o.pos.distanceTo(e.pos) < 60) { C.release(o); if (o.state === 'wind' || o.state === 'hunt') { o.state = 'rest'; o.t = 0; } o.cool = Math.max(o.cool, 5); o.charge = 0; } G.director.addScore?.(300, e.pos, 'Bell quieted'); }
const phase = (e, p) => { e.phase = p; e.pt = 0; };
// Nobody is held by a captain who cannot see what they are at: far off, or long without sight of the ship, or after the ship is gone, everyone is free
function keepBeat(e, C, dt) {
  const G = C.G, P = C.P, on = P.alive && G.state === 'play' && !e.friend && (e.met || !busy(C)) && e.d < 64 && (e.lost < 3.5 || e.state === 'act'); if (!on) { if (C.beat?.by === e) C.beat = null; if (e.phase !== 'hold') phase(e, 'hold'); e.pt = Math.min(e.pt, .8); return; } C.beat = e.beat; e.pt += dt;
  if (e.phase === 'hold') { e.beat.open = false; if (e.pt > HOLD[C.diff] && P.invuln <= 0) { phase(e, 'count'); e.stroke = 0; if (e.d < NEAR + 20) teach(C, 'beat', 'They strike on its beat', 'The crook goes up, and on the third stroke they come together.'); } }
  else if (e.phase === 'count') { // up with the crook; then the call, whose third stroke is the sign. Those who are to come are ready by then
    if (e.stroke === 0 && e.pt > RAISE) { e.stroke = 1; C.snd('wether-call', e, 1); toll(e, C, .5); for (const o of C.list) if (C.beating(o) && !o.friend) o.cool = Math.min(o.cool, STROKE3 + C.rnd() * .5); } if (e.stroke === 1 && e.pt > RAISE + STROKE3 / 2) { e.stroke = 2; toll(e, C, .6); } if (e.pt > RAISE + STROKE3) { phase(e, 'open'); e.beat.open = true; e.stroke = 3; e.flare = 1; e.bars++; toll(e, C, 1); C.gap = 0; } }
  else if (e.phase === 'open') { if (e.pt > OPEN) { e.beat.open = false; phase(e, 'after'); } }
  else if (e.pt > AFTER[C.diff]) phase(e, 'hold');
}
function toll(e, C, k) { e.a.vx += 5 * k; crookTip(e, W); C.G.gfx.wave?.(W, e.col, { speed: 34, life: 1.1 + k * .6, strength: .35 + .8 * k, wide: 2 + k }); C.G.fx.ring(W, null, k > .9 ? HOT : e.col, 3 + 5 * k, .4); }
// Where the crook ends: the same joint the shader turns, worked out here
function crookTip(e, out) { const a = -1.12 + 1.12 * e.a.open, y = 4.05, z = .33; return out.set(.53, .78 + Math.cos(a) * y - Math.sin(a) * z, -.35 + Math.sin(a) * y + Math.cos(a) * z).multiplyScalar(e.scale).applyQuaternion(e.quat).add(e.pos); }
function ramMind(e, C, dt) {
  const G = C.G, P = C.P, w = G.world, sp = e.T.speed * cruise(C); if (e.state === 'cover') go(e, 'hunt'); keepBeat(e, C, dt); e.open = e.phase === 'count' || e.phase === 'open' ? 1 : e.phase === 'after' ? .25 : .12;
  if (e.state === 'wind') { // it lowers its head, paws the ground, and the line it will take is lit
    const L = 1.05 * C.windK, k = clamp(e.t / L); e.charge = k; e.want.copy(e.aimed).multiplyScalar(-3); if (k < .6) e.aimed.copy(e.dir); C.look(e, D.copy(e.aimed).setY(e.aimed.y * .6), 3); if (e.n < 2 && e.t > e.n * .4) { e.n++; e.a.spin += 1.6; C.snd('enemy-charge', e, .5, .45 + .1 * e.n); G.fx.dust?.(V.copy(e.pos).addScaledVector(UP, -2.4 * e.scale), UP, 1.6, 1, 2); } if (k >= 1) { go(e, 'act'); e.hitOnce = false; e.vel.copy(e.aimed).multiplyScalar(30 * cruise(C)); C.snd('wether-butt', e, 1); } return; }
  if (e.state === 'act') {
    const v = [30, 34, 38][C.diff] * cruise(C); e.charge = 1; e.boostAcc = 4; e.want.copy(e.aimed).multiplyScalar(v); C.look(e, e.aimed, 3); if (!e.hitOnce && e.d < e.r + P.radius + .7) { e.hitOnce = C.touch(e, 18, 26); if (e.hitOnce) C.snd('wether-butt', e, 1, .8); }
    const hard = e.bump > 9 && e.t > .15; if (hard || e.t > 1.15 || e.t > .3 && e.vel.dot(e.aimed) < v * .3) { if (hard) { G.fx.impact(V.copy(e.pos).addScaledVector(e.aimed, e.r), N.copy(e.aimed).negate(), 'rock', 1.2); G.fx.debris(V, 8, 11, null, N); if (e.d < 45) P.shake((1 - e.d / 45) * .4); C.snd('wether-butt', e, .7, .7); } C.release(e); go(e, 'dazed'); e.long = hard ? 2.4 : 1.4; } return; }
  if (e.state === 'dazed') { e.want.set(0, 0, 0); e.a.vz = (e.a.vz || 0) + Math.sin(C.time * 9) * dt * 9; if (e.t > (e.long || 1.5)) { C.rest(e); go(e, 'hunt'); e.cool = Math.max(e.cool, 5); } return; }
  if (e.state === 'rest') { if (e.t > .8) go(e, 'hunt'); e.want.set(0, 0, 0); return; }
  // it walks. Far off and unseen it steps out; near the ship it goes slowly, and round
  const waking = busy(C); if (!e.met) { if (waking && e.d < 95) { e.want.set(0, 0, 0); C.look(e, D.copy(e.dir).setY(0), 1); stand(e, C, dt, 2.48 * e.scale); return; } /* a chime is waking: it waits outside until that is settled */ if (e.d < NEAR && e.see) { e.met = true; C.snd('wether-bell', e, .8, 1); toll(e, C, 1); } }
  if (!e.see && e.lost > 1 || e.d > 40) { C.go(e, P.pos, e.d > 90 && !e.see ? sp * 1.8 : sp); D.copy(e.vel); e.farT = e.see ? 0 : e.farT + dt; if (e.farT > 40 && !waking) { e.farT = 0; const q = entry(C, 60, 130); if (q && !G.world.sees?.(e.pos, 6)) { e.pos.copy(q); e.path = null; e.vel.set(0, 0, 0); } } }
  else { e.farT = 0; e.turnT -= dt; if (e.turnT <= 0) { e.turnT = 4 + C.rnd() * 3; e.lat = C.rnd() < .5 ? -1 : 1; } V.copy(e.dir).cross(UP).normalize(); const k = clamp((e.d - 30) / 8, -1, 1); e.want.copy(V).multiplyScalar(e.lat * sp * .28).addScaledVector(e.dir, k * sp * .7); D.copy(e.dir); }
  stand(e, C, dt, 2.48 * e.scale); D.y *= .15; if (D.lengthSq() > .02) C.look(e, D, .9);
  // on every other beat, or when it stands alone, it comes itself
  if (e.phase === 'open' && e.pt < .5 && e.see && e.d > 9 && e.d < 46 && (e.bars % 2 === 0 || alone(e, C)) && e.cool <= 0 && w.clear(e.pos, P.pos, 1.4) && C.mayStrike(e, true)) { e.aimed.copy(e.dir); go(e, 'wind'); }
}
const alone = (e, C) => { for (const o of C.list) if (o !== e && C.beating(o) && o.type !== 'gleaner' && o.type !== 'swell') return false; return true; };
function poseRam(e, C, dt) { const a = e.a, v = Math.hypot(e.vel.x, e.vel.z); a.spin += dt * (v * .33 - .5 - a.charge * 1.5) * (e.state === 'act' ? 1.6 : 1); if (dt > 0) { a.vx += (-a.swx * 42 - a.vx * 1.6) * dt; a.swx = clamp(a.swx + a.vx * dt, -.8, .8); a.vz *= Math.exp(-3 * dt); a.swz = damp(a.swz, a.vz * .1, 6, dt); a.vx += Math.sin(a.spin) * v * dt * .9; } }
function glowRam(e, C, dt, far) {
  const G = C.G, a = e.a, art = C.art, up = a.open, hot = e.phase === 'open'; crookTip(e, W); const k = (.5 + .9 * up + (hot ? 1.2 : 0)) * a.form; art.glint(W, (3.4 + 2.2 * up) * (1 + smooth(40, 120, far)), hot ? HOT : e.col, .8 * k, 0, 0, .6, e.seed); if (e.phase === 'count') art.glint(W, 7, e.col, 1.2, 2, clamp(e.pt / (RAISE + STROKE3)), .5, e.seed); G.gfx.addLight(W, hot ? HOT : e.col, 60 + 130 * up * k, 24); G.gfx.addLight(V.copy(e.pos).addScaledVector(e.fwd, 2.4 * e.scale), e.col, 16, 12); if (e.flare > .05) art.glint(W, 9, HOT, 1.5 * e.flare, 0, 0, .5);
  // a thread of light from the crook to everyone who is waiting for it: slack and dim while they are held, drawn tight as it counts, gone when they are let go
  if (C.beat?.by === e && !hot) { let n = 0; for (const o of C.list) { if (n > 7 || !C.beating(o) || !o.awake || o.type === 'gleaner') continue; n++; const t = e.phase === 'count' ? clamp(e.pt / (RAISE + STROKE3)) : 0; LEAD.sag = lerp(5, .2, t); LEAD.seed = o.seed; LEAD.sway = lerp(.5, .05, t); art.thread(W, o.pos, .05 + .06 * t, e.col, (.55 + 1.8 * t) * (e.phase === 'after' ? .4 : 1), 0, LEAD); } }
  if (e.state === 'wind') { const q = clamp(e.t / (1.05 * C.windK)); C.mouth(e, 1.9, H); V.copy(H).addScaledVector(e.aimed, 34); art.thread(H, V, .16, HOT, 1.2 + 2.2 * q, 1, AIM); } return false;
}
const LEAD = { sag: 0, seed: 0, sway: 0 }, AIM = { seed: .75 };

// ---- bringing it in ---- once in a hollow, out of the furthest room, never while a chime is waking
const busy = C => { const D0 = C.G.director; for (const c of D0.chimes) if (c.state === 'waking') return true; return false; };
// A room far off that the ship cannot see. Between near and far metres if both are given, else the furthest there is
function entry(C, near = 70, far = 1e9) {
  const G = C.G, w = G.world, P = G.player.pos; w.look?.(G.gfx.camera.position); let best = null, bs = -1; for (const n of G.level.nodeList) { if (n.role === 'warden' || n.role === 'exit' || n.role === 'cache') continue; H.set(n.pos[0], n.pos[1], n.pos[2]); const d = H.distanceTo(P); if (d < near || d > far || d < bs || w.sd(H.x, H.y, H.z) < 3.6 || d < 235 && w.sees?.(H, 8) !== false) continue; let r = null; if (C.open) { r = w.route(H, P, C.open); if (!r || r.length < 1) continue; } bs = d; best = n; } return best ? vec(...best.pos) : null;
}
const captain = {
  load(C, level) { C.captain = { due: level?.spec?.captain === 'bellwether', t: -1, wait: 6, calm: 0, e: null, n: 0 }; if (C.rout) C.rout.t = 0; if (C.captain.due) C.art.ready?.(['bellwether']); },
  clear(C) { if (C.captain) C.captain.e = null; if (C.rout) C.rout.t = 0; },
  update(C, dt) {
    const K = C.captain, G = C.G, D0 = G.director; if (C.rout?.t > 0 && dt > 0) { C.rout.t -= dt; for (const o of C.list) { if (o.friend || o.T.token === 0 || o.type === 'bellwether') continue; V.subVectors(o.pos, C.rout.p); const d = V.length(); if (d > 80) continue; V.divideScalar(Math.max(d, .5)).addScaledVector(o.dir, -1.1); o.cool = Math.max(o.cool, C.rout.t); o.vel.addScaledVector(V.normalize(), o.T.acc * .9 * dt).clampLength(0, o.T.speed * 1.5); } }
    if (C.beat && !C.beat.by?.alive) C.beat = null; if (!K?.due || dt <= 0) return; if (D0.phase !== 'chimes' && D0.phase !== 'gate') { return; }
    const quiet = G.state === 'play' && G.player.alive && !G.arrive.waiting && !busy(C) && !D0.still; K.calm = quiet ? K.calm + dt : 0; if (K.t < 0) { // it comes when one chime sings, or when the ship has been about for a while
      const sung = D0.chimes.some(c => c.state === 'singing'); if (K.calm > 5 && (sung || (D0.stats?.time ?? 0) > 100) && C.list.length < 50 && G.player.invuln <= 0 && (K.wait -= dt) <= 0) { K.wait = 2.5; K.at = entry(C); if (K.at) { K.t = 0; K.n = 0; } } return; }
    if (!quiet && K.n < 3) { K.t = -1; K.wait = 6; return; } /* something woke in the middle of it: another time */ K.t += dt;
    if (K.n < 2 && K.t > K.n * 1.75) { K.n++; G.audio.play('wether-bell', { gain: .85, rate: K.n === 1 ? 1 : .94 }); G.gfx.wave?.(K.at, TYPES.bellwether.col, { speed: 70, life: 3.4, strength: 1.2, wide: 5 }); for (const o of C.list) if (o.awake && !o.friend) { o.cool = Math.max(o.cool, 1.6); if (o.state === 'hunt') o.a.flash = Math.max(o.a.flash, .12); } if (K.n === 2) G.events.emit('room', { id: '', name: 'The Bellwether' }); }
    if (K.t > 3.6) { G.world.look?.(G.gfx.camera.position); const far = H.copy(K.at).distanceTo(G.player.pos); if (far < 40 || far < 235 && G.world.sees?.(H, 8)) { const q = entry(C); if (!q) { K.t = -1; K.n = 0; K.wait = 4; return; } K.at = q; } /* the ship has flown on meanwhile: it never comes out of nothing before your eyes */ const e = C.spawn('bellwether', K.at, { awake: true }); if (e) { K.due = false; K.e = e; K.n = 3; e.state = 'hunt'; e.t = 0; e.lost = 0; } else { K.t = -1; K.wait = 4; } }
  }
};
export const MINDS = { gleaner: gleaning, bellwether: ramMind };
export const systems = [captain];
