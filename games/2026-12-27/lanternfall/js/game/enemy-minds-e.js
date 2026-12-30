// The Watcher (hollow IX). Same shapes as enemy-minds-d.js.
// The rule a player can learn: it stands still while you see it with light on it. Look away, or leave it in the dark, and it is nearer when you look again; you never catch it moving.
// Beside you, unlit, it lifts its snuffer and strikes once, then stands for some seconds, bowed and open. Light or a look stops the hand. Where a hollow has no long dark, to be seen is enough to hold it.
// Several never strike together: one hand at a time, with a breath between.
// And in the long dark one of them comes on purpose (haunt): it is suddenly behind a pilot who has not looked round for a while, clicking, its own light falling past the ship on the rock ahead.
// It keeps up with a ship that flies on. Turn, and there is a face, stopped in the act; it stands open for some seconds, and that is the time to break it.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, smooth } from '../core/noise.js'; import { bookOf, lampOn } from './twists/dark.js';
const vec = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), V = vec(), W = vec(), A = vec(), B = vec(), P1 = vec(), SIDE = vec(), UP = vec(0, 1, 0), GOLD = new THREE.Color(1, .72, .30), BONE = new THREE.Color(.95, .90, .82);
const SLIDE = 1.45, LIT = .30, NEAR = 7.2, RING = 12.5, REACH = 11.5, FARTHEST = 90; // how much light holds it; metres: where it strikes from, where it waits its turn, how far the strike goes, beyond which a look does not hold it
const STILL = [6, 4.6, 3.6], BREATH = [4.6, 3.2, 2], PACE = [1.3, 1, .86], WIND = 1.2, HAUNT = [40, 24, 17], DREAD = 2.3, CAUGHT = 2.6; // seconds, by difficulty; the wind is stretched by the choir's own. HAUNT: between two comings, DREAD: how long the hand takes then, CAUGHT: how long it stands open when it is seen in time
const once = new Set(), teach = (C, id, text, sub) => { if (once.has(id) || C.G.demo || C.G.state !== 'play') return; once.add(id); C.G.events.emit('toast', { text, sub, tone: 'info', time: 6 }); };
const go = (e, s) => { e.state = s; e.t = 0; e.n = 0; };
// The long dark, if this hollow has one
const night = C => { const T = C.G.twists?.current; return T?.lightAt && T.darkAt ? T : null; };
// Is any of it inside the picture? r: how large it is
function inPicture(C, p, r) { const c = C.G.gfx.camera, t = Math.tan(c.fov * Math.PI / 360); V.copy(p).applyMatrix4(c.matrixWorldInverse); const z = -V.z; return z > -r * .5 && z < FARTHEST && Math.abs(V.x) < z * t * c.aspect + r && Math.abs(V.y) < z * t + r; }
const lightOn = (C, p) => { const n = night(C); return n ? n.lightAt(p) : lampOn(C.G, p) * .9 + bookOf(C.G).at(p) * .55; };
const alone = (C, e, p, room) => { for (const o of C.list) if (o !== e && o.alive && o.pos.distanceToSquared(p) < (o.type === 'watcher' ? room * room : (o.r + e.r + .5) ** 2)) return false; return true; };

export const TYPES = {
  watcher: { size: 1, r: 2.6, hp: 92, speed: 9, acc: 0, turn: 0, mass: 6, wake: 0, score: 280, cost: 2.2, token: .5, cool: .8, color: [1, .76, .40], cap: 14, pitch: .7, lamp: 3, heat: 0, spawn: stand, patrol: sleep, struck, pose, glow, kill: fallen, burst: broken },
  'watcher-face': { size: 1, r: 1, hp: 1, score: 0, cost: 99, part: true, color: [1, .74, .34], cap: 14 }
};

function stand(e, C) {
  e.face = { type: 'watcher-face', col: GOLD, scale: e.scale, seed: e.seed, elite: false, pos: e.pos, quat: e.quat, vel: vec(), pop: 1, a: { open: 0, charge: 0, spin: 0, clock: 0, flash: 0, crack: 0, swx: 0, swz: 0, apart: 0, form: 0, dim: 0 } };
  Object.assign(e, { hop: .4 + e.seed, lit: 0, litT: e.seed * .1, shown: false, held: false, holdT: 0, dusk: 0, plates: 0, pOpen: 0, pX: 0, pZ: 0, hush: 0, far: 0 }); strike(e, C, 0); look(e, C);
}
// A new stance. Only ever taken between two glances
function strike(e, C, open) { e.pOpen = open; e.pX = (C.rnd() - .35) * .30; e.pZ = (C.rnd() - .5) * .62; }
function look(e, C) { A.subVectors(C.P.pos, e.pos); A.y *= .35; if (A.lengthSq() < .01) A.set(0, 0, 1); e.heading.copy(A).normalize(); C.turn(e, e.heading, 1e3, 1); }
// Until it knows of you it is a statue among statues
function sleep(e, C, dt) { still(e, C, dt); if (e.see && e.d < 74 && !(e.held && e.d > 34)) { C.wake(e); e.state = 'hunt'; e.t = 0; e.hop = .5 + C.rnd(); } return true; }
// Is it held? Seen, and with light on it if this hollow has a dark to stand in
function still(e, C, dt) {
  e.vel.multiplyScalar(Math.exp(-4 * dt)); e.want.set(0, 0, 0);
  if ((e.litT -= dt) <= 0) { e.litT = .09; const n = lightOn(C, e.pos); e.lit += (n - e.lit) * (n > e.lit ? 1 : .4); } if (e.a.flash > .12) e.lit = Math.max(e.lit, .7);
  if ((e.hidT = (e.hidT ?? 0) - dt) <= 0) { e.hidT = .22 + .1 * e.seed; e.hid = e.see && e.d > 8 && C.G.weapons.kit.props(e.pos, e.dir, e.d - 3, .1, 1.8).d >= 0; } /* a great thing of the room hides it as well as rock does */ e.shown = e.see && !e.hid && inPicture(C, e.pos, e.r * .8); const was = e.held; e.held = e.shown && (!night(C) || e.lit > LIT); e.holdT = e.held ? e.holdT + dt : 0;
  if (e.held && !was && e.awake && e.d < 34 && C.time > (C.stillAt || 0)) { C.stillAt = C.time + 2.5; C.snd('watcher-still', e, .7, .95 + e.seed * .1); }
  return e.held;
}
// Moves it, between two looks, along open air. False when there is nowhere to go
function step(e, C, want) {
  const w = C.G.world, P = C.P, T = night(C), gap = e.d - want; if (Math.abs(gap) < 1.8) { look(e, C); return false; }
  const near = e.see && e.d < 30; if (gap > 0) { e.navT = 0; e.pathAge += .5; C.go(e, P.pos, 1); } else e.want.copy(e.dir).negate(); B.copy(e.want); e.want.set(0, 0, 0); if (B.lengthSq() < 1e-6) return false; B.normalize(); SIDE.crossVectors(B, UP); if (SIDE.lengthSq() < .01) SIDE.set(1, 0, 0); SIDE.normalize();
  const L = near ? Math.min(Math.abs(gap), 4.5 + 3 * C.rnd() + .3 * P.vel.length()) : Math.min(Math.abs(gap), 13);
  for (let i = 0; i < 7; i++) {
    const s = i ? (i & 1 ? 1 : -1) * (.25 + .22 * i) : (C.rnd() - .5) * .5, k = i > 4 ? .4 : i > 2 ? .65 : 1; W.copy(B).addScaledVector(SIDE, s).addScaledVector(UP, i > 2 ? (C.rnd() - .5) * .9 : 0).normalize().multiplyScalar(L * k).add(e.pos);
    if (w.sd(W.x, W.y, W.z) < e.r + .35 || !w.clear(e.pos, W, .9) || !alone(C, e, W, 6) || W.distanceTo(P.pos) < NEAR - 1.4) continue;
    // never in plain sight, never into the light before your eyes
    if (inPicture(C, W, e.r) && w.clear(P.pos, W, .1) && (!T || lightOn(C, W) > LIT * .8)) continue;
    e.pos.copy(W); e.vel.set(0, 0, 0); e.d = e.pos.distanceTo(P.pos); e.dir.subVectors(P.pos, e.pos).normalize(); look(e, C); const close = smooth(30, 8, e.d); strike(e, C, .10 * close * C.rnd()); if (e.d < 60) C.snd('watcher-tick', e, .55 + .45 * close, .92 + C.rnd() * .2 - .1 * close); return true;
  }
  return false;
}
// Behind the ship, in the dark, as near as an arm: where it will be `lead` seconds from now. False when all of that is lit, or rock
function come(e, C, lead) {
  const w = C.G.world, P = C.P; P1.copy(P.pos).addScaledVector(P.vel, lead); if (!w.clear(P.pos, P1, .5)) P1.copy(P.pos);
  for (let i = 0; i < 9; i++) {
    W.copy(P.fwd).multiplyScalar(-1).addScaledVector(P.right, (C.rnd() - .5) * (1.1 + i * .16)).addScaledVector(P.up, (C.rnd() - .35) * (.7 + i * .10)).normalize().multiplyScalar(NEAR + 1 + C.rnd() * 1.6).add(P1);
    if (w.sd(W.x, W.y, W.z) < e.r + .35 || inPicture(C, W, e.r) || !w.clear(P.pos, W, .4) || !alone(C, e, W, 5) || lightOn(C, W) > LIT * .9) continue;
    e.pos.copy(W); e.vel.set(0, 0, 0); e.dir.subVectors(P.pos, e.pos); e.d = e.dir.length(); e.dir.multiplyScalar(1 / Math.max(e.d, .1)); e.see = true; e.path = null; e.hid = false; e.lit = Math.min(e.lit, LIT * .5); look(e, C); return true;
  }
  return false;
}
// One of them comes on purpose. Only in the deep of the dark, only when little else is going on, and never twice in a short while
function haunt(C, dt) {
  const G = C.G, P = C.P, T = night(C), d = C.diff, ph = G.director?.phase; if (!T || T.k < .8 || !P.alive || P.invuln > 0 || G.state !== 'play' || G.arrive.waiting || (ph !== 'chimes' && ph !== 'gate') || C.time < (C.watchT || 0)) return; if ((C.hauntT -= dt) > 0) return; C.hauntT = 1.2;
  let who = null, best = 130, near = 0; for (const e of C.list) { if (e.type !== 'watcher') { if (e.awake && e.see && e.d < 45) near += e.T.small || e.type === 'mote' ? .34 : 1; continue; } if (!e.alive || e.state === 'wind' || e.state === 'rest' || e.shown || e.a.form < 1 || e.d > best) continue; best = e.d; who = e; } if (!who || near > 3 + d * .6 || !come(who, C, .25)) return;
  if (!who.awake) { C.wake(who, true); } who.haunt = 1; C.hauntT = HAUNT[d] * (.8 + .5 * C.rnd()); C.gap = Math.max(C.gap, .8); C.watchT = C.time + BREATH[d] + DREAD * C.windK; go(who, 'wind'); who.n = -1; C.snd('watcher-wind', who, 1, .8 / C.windK); C.came = (C.came || 0) + 1;
}
function rest(e, C, k = 1) { e.haunt = 0; e.caught = false; C.release(e); go(e, 'rest'); e.restT = STILL[C.diff] * k * (e.elite ? .8 : 1); e.cool = e.restT; }
function blow(e, C) {
  const G = C.G, P = C.P, d = P.pos.distanceTo(e.pos), calm = G.save.settings.reducedFlash; e.pOpen = 1.15; e.pX = .22; e.pZ = 0; e.a.open = 1.15; C.snd('watcher-strike', e, 1, 1); A.subVectors(P.pos, e.pos).normalize(); G.fx.ring(P1.copy(e.pos).addScaledVector(A, Math.min(d, 5)), A, GOLD, 6, .45); G.gfx.shock(P1, 7, .03, .4);
  if (d < REACH + P.radius && G.world.clear(e.pos, P.pos, .1) && P.alive) {
    const hard = [.55, 1, 1.5][C.diff]; P.hurt(Math.min(25 * e.dmg, .55 * (P.hullMax || 100) / hard), e.pos, 'watcher'); P.vel.addScaledVector(A, 15); P.light = Math.max(0, P.light - 12); C.snuff = calm ? .6 : 1.2; G.fx.sparks(P.pos, A, 20, { color: GOLD, speed: 13, spread: 1, life: .6, size: .06 }); teach(C, 'struck', 'It put your lamp out', 'It cannot strike in light. Turn to it before the note ends.');
  }
  C.watchT = C.time + BREATH[C.diff]; rest(e, C);
}
export const MINDS = {
  watcher(e, C, dt) {
    const P = C.P, held = still(e, C, dt), T = night(C); if (e.state !== 'wind') C.release(e);
    if (e.shown && e.d < 48) { if (T) { if (T.k > .5 || e.lit < LIT) teach(C, 'dark', 'A Watcher stands in the dark', 'Light holds it still. Keep your lamp on it and shoot, or leave a glow-lamp beside it.'); } else teach(C, 'seen', 'A Watcher stands there', 'It only comes nearer when you look away. Keep it in sight and shoot.'); }
    if (e.state === 'cover') go(e, 'hunt');
    if (e.state === 'wind') {
      // the hand goes up in four ticks, and with each it may be nearer. Light, or a look, or a long way stays it
      const H = e.haunt, L = (H ? DREAD * (C.G.input.touch.active ? 1.25 : 1) : WIND) * C.windK * (T ? 1 : 1.2), k = clamp(e.t / L), n = Math.min(3, Math.floor(k * 4)); e.charge = .25 + .75 * k; if (n > e.n) { e.n = n; e.pOpen = [.1, .3, .55, .8][n]; e.pX = .05 * n; if (H && n === 1) teach(C, 'behind', 'Something is behind you', 'Turn round before the clicking stops.'); if (n > 0 && e.d > NEAR + 1.5 && !held && e.lit < LIT) { if (!H) step(e, C, NEAR); else if (P.speed < 42) come(e, C, L * .22); e.pOpen = [.1, .3, .55, .8][n]; } C.snd('watcher-tick', e, .9, 1.15 + n * .16); look(e, C); }
      if (held && e.d < 24) { // caught in the act: it stands there with its hand up, open, and you are looking at its face
        C.release(e); e.charge = 0; C.snd('watcher-face', e, 1, 1); C.snd('watcher-still', e, 1, .8); if (e.d < 15) P.shake(.16); C.watchT = Math.max(C.watchT || 0, C.time + BREATH[C.diff]); C.G.director.addScore?.(150, e.pos, 'Seen in time'); teach(C, 'caught', 'You saw it in time', 'It cannot move while you look. Strike it now.'); go(e, 'rest'); e.haunt = 0; e.caught = true; e.restT = CAUGHT; e.cool = CAUGHT + 1; return;
      }
      if (held || e.lit > LIT || e.d > 32 || !P.alive) { e.haunt = 0; C.release(e); e.charge = 0; e.pOpen = Math.min(e.pOpen, .3); C.watchT = Math.max(C.watchT || 0, C.time + .9); C.snd('watcher-still', e, .9, .9); go(e, 'hunt'); e.hop = 1.1 * PACE[C.diff]; e.cool = 1.4; return; }
      C.snuff = Math.max(C.snuff || 0, .25 * k); if (k >= 1) blow(e, C); return;
    }
    if (e.state === 'rest') { if (e.t > (e.restT ?? 1.4) && !held) { e.restT = null; go(e, 'hunt'); e.hop = .5; } return; }
    if (held || !P.alive) { e.hop = Math.max(e.hop, .28); e.far = 0; return; }
    // it is free
    const turnOf = C.time > (C.watchT || 0) && e.cool <= 0, calm = e.lit > LIT; e.far += dt; e.hop -= dt * (e.elite ? 1.2 : 1);
    if (turnOf && !calm && e.see && e.d < NEAR + 6 && e.hop < .3) { C.gap = Math.min(C.gap, 0); if (C.mayStrike(e, true)) { C.watchT = C.time + BREATH[C.diff] + WIND; go(e, 'wind'); e.n = -1; C.snd('watcher-wind', e, 1, 1 / C.windK); return; } }
    if (e.hop > 0) return; const close = e.d < 16; e.hop = (close ? .72 : .5) * PACE[C.diff] * (.8 + .4 * C.rnd());
    if (step(e, C, turnOf && !calm ? NEAR : RING)) { e.far = 0; return; }
    // Lost behind the rock for a long time: it is found again further along your way, out of sight
    if (e.far > 14 && e.d > 18) { e.far = 4; for (let i = 0; i < 6; i++) { const q = C.G.world.freeSpot(P.pos, 46, e.r + 1.2); if (!q || C.G.world.sd(q.x, q.y, q.z) < e.r + .5 || q.distanceTo(P.pos) < 26 || inPicture(C, q, e.r) || !alone(C, e, q, 7)) continue; e.pos.copy(q); e.path = null; look(e, C); break; } }
  }
};
// Plates come away as it is worn down, and there is gold behind them
function struck(e, C, { point, dir }) {
  const left = e.hp / e.hpMax, n = left < .28 ? 3 : left < .55 ? 2 : left < .8 ? 1 : 0; if (n > e.plates) { e.plates = n; C.snd('watcher-crack', e, 1, 1.12 - n * .08); C.G.fx.shards(point || e.pos, 12 + n * 5, BONE, 10); C.G.fx.sparks(point || e.pos, W.copy(dir).negate(), 12, { color: GOLD, speed: 9, spread: .9, life: .9, size: .05 }); }
  e.lit = Math.max(e.lit, .8); return { mul: e.state === 'rest' ? 1.6 : 1 };
}
function pose(e, C, dt) {
  const a = e.a; if (e.state === 'notice' && !(e.rising > 0)) { e.state = 'hunt'; e.t = 0; e.hop = Math.max(e.hop, .6); }
  e.pop = 1; if (!e.awake) e.pOpen = 0; a.open = e.pOpen; a.clock = e.seed * 30; a.spin = 0; a.swx = e.pX; a.swz = e.pZ; a.apart = [0, .006, .013, .022][e.plates]; a.dim = e.state === 'rest' && !e.caught ? .45 : 0;
  // the face: slowly out of the glaze in light, gone again in the dark, and there at once when its hand is up
  const f = e.face, want = Math.max(e.awake || e.shown ? smooth(.12, .55, e.lit) : 0, a.charge, e.caught && e.state === 'rest' ? 1 : 0); f.a.form = damp(f.a.form, want * a.form, want > f.a.form ? 3.2 : 1.4, dt); f.a.swx = a.swx; f.a.swz = a.swz; f.a.charge = a.charge * .5; f.a.flash = a.flash; f.a.dim = .25; f.a.clock += dt; f.pop = 1; f.pos = e.pos; f.quat = e.quat;
}
function glow(e, C, dt, far) {
  const a = e.a, G = C.G, L = G.gfx.lights; if (e.face.a.form > .04 && far < 70) C.art.body(e.face); W.copy(e.pos).addScaledVector(e.up, -2.2 * e.scale); const n = L.length;
  if (far < 90) { G.gfx.addLight(W, e.col, (5 * (1 - a.dim) + 16 * a.charge + 9 * (a.crack > .3 ? a.crack : 0) + 10 * a.flash) * a.form, 11 + 5 * a.charge); if (L.length > n) { const l = L[L.length - 1]; l.own = true; l.s = -1; } } // its own light neither holds it nor is remembered
  if (e.haunt && a.charge > .05) { const m = L.length; G.gfx.addLight(P1.copy(e.pos).addScaledVector(e.fwd, 2.5).addScaledVector(e.up, 1.5), e.col, 130 * a.charge * (.75 + .25 * Math.sin(C.time * 17) * (G.save.settings.reducedFlash ? 0 : 1)), 34); if (L.length > m) { const l = L[L.length - 1]; l.own = true; l.s = -1; } } // you see it on the rock before you, and your own shadow in it
  if (a.charge > .05) { P1.set(.72, 2.4 + SLIDE * a.open, 1.34).sub(V.set(.44, 1.26, .02)).applyAxisAngle(V.set(1, 0, 0), 1.02 * a.open).add(V.set(.44, 1.26, .02)).multiplyScalar(e.scale).applyQuaternion(e.quat).add(e.pos); C.art.glint(P1, 2.6 + 1.6 * a.charge, e.col, 1.5 * a.charge, 2, clamp(a.charge), .5, e.seed); }
  // far off in the dark there is still a line of gold at the hem
  if (far > 16) C.art.glint(W, 1.7, e.col, .30 * smooth(14, 40, far) * a.form * (1 - a.dim), 0, 0, 1.6); if (e.elite && far < 120) C.art.glint(e.pos, e.r * 1.6, e.col, .10, 0, 0, 0); return true;
}
function fallen(e, C) { e.face.a.form = 0; C.snd('watcher-crack', e, 1, .8); }
function broken(e, C) {
  const G = C.G; C.snd('watcher-break', e, 1, 1); for (let i = 0; i < 3; i++) G.fx.shards(P1.copy(e.pos).addScaledVector(e.up, (i - 1) * 2.1 * e.scale), 18, BONE, 9 + i * 3); G.fx.burst(e.pos, GOLD, 60, 9, { life: 1.6 }); G.fx.sparks(e.pos, UP, 26, { color: GOLD, speed: 8, spread: 1, life: 1.5, size: .05 }); G.gfx.wave(e.pos, GOLD, { speed: 22, life: 1.4, strength: G.save.settings.reducedFlash ? .5 : 1.1 });
}
// The lamp a Watcher has put out comes back by itself
export const systems = [{
  load(C) { C.watchT = 0; C.snuff = 0; C.stillAt = 0; C.hauntT = HAUNT[C.diff ?? 1] * .55; C.came = 0; }, clear(C) { C.watchT = 0; C.snuff = 0; C.stillAt = 0; C.hauntT = 30; },
  update(C, dt) { if (C.list.length && dt > 0) haunt(C, dt); if (C.list.length && !night(C)) { let any = false; for (const e of C.list) if (e.type === 'watcher') { any = true; break; } if (any) bookOf(C.G).step(dt, true); } if (!(C.snuff > 0)) return; C.snuff -= dt; const k = smooth(0, .35, C.snuff); C.G.gfx.lamp.on *= 1 - .9 * k; }
}];
