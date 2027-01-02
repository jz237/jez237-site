// The Choir: spawning, senses, steering through the rock, taking turns to strike, being hurt, and falling apart.
// Bodies are in enemy-models.js, drawing in enemy-draw.js, behaviour of each kind in enemy-minds.js.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../core/noise.js';
import { ChoirArt } from './enemy-draw.js';
import { TYPES, MINDS } from './enemy-minds.js';
import { CUT, machineSign, isWeak, insteadOf } from './signs-choir.js'; import * as SOFTS from './enemy-marks.js';
import * as KIND_B from './enemy-minds-b.js';
import * as KIND_C from './enemy-minds-c.js';
import * as KIND_D from './enemy-minds-d.js';
import * as KIND_E from './enemy-minds-e.js';
import * as KIND_F from './enemy-minds-f.js';
import * as KIND_G from './enemy-minds-g.js';
import * as KIND_H from './enemy-minds-h.js';
import * as KIND_I from './enemy-minds-i.js';
import * as KIND_J from './enemy-minds-j.js';
import * as KIND_K from './enemy-minds-k.js'; import * as KIND_L from './enemy-minds-l.js'; import * as KIND_M from './enemy-minds-m.js'; // l, m: the machines of the open ground

Object.assign(TYPES, KIND_B.TYPES, KIND_C.TYPES, KIND_D.TYPES, KIND_E.TYPES, KIND_F.TYPES, KIND_G.TYPES, KIND_H.TYPES, KIND_I.TYPES, KIND_J.TYPES, KIND_K.TYPES, KIND_L.TYPES, KIND_M.TYPES); Object.assign(MINDS, KIND_B.MINDS, KIND_C.MINDS, KIND_D.MINDS, KIND_E.MINDS, KIND_F.MINDS, KIND_G.MINDS, KIND_H.MINDS, KIND_I.MINDS, KIND_J.MINDS, KIND_K.MINDS, KIND_L.MINDS, KIND_M.MINDS); const SYSTEMS = [...KIND_B.systems, ...KIND_C.systems, ...KIND_D.systems, ...KIND_E.systems, ...KIND_F.systems, ...KIND_G.systems, ...KIND_H.systems, ...KIND_I.systems, ...KIND_J.systems, ...KIND_K.systems, ...KIND_L.systems, ...KIND_M.systems, ...SOFTS.systems];
const V = new THREE.Vector3(), W = new THREE.Vector3(), N = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), H = new THREE.Vector3(), Q = new THREE.Quaternion(), M4 = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0), vec = () => new THREE.Vector3();
const SLEEP = 140, CAP = 60, BEADS = 6, WEBS = 9, TAIL = 4, GOLD = new THREE.Color(1, .72, .3), DUST = new THREE.Color(.30, .27, .25);
const HARD = { nova: .5, singularity: .6, auger: .35 }; // weapons that part-ignore armour
const STRAY = [40 * Math.PI / 180, 2], TRIPLE = 3; // a shot at something that is not there: how far off its line it finds one of its own, how fast it turns (rad/s), how much harder it strikes

class Choir {
  constructor(G) {
    this.G = G; this.types = Object.keys(TYPES); this.cost = {}; for (const k of this.types) { TYPES[k].col = new THREE.Color(...TYPES[k].color); this.cost[k] = TYPES[k].cost; }
    this.list = []; this.wrecks = []; this.webs = []; this.rnd = Math.random; this.time = 0; this.dt = 0; this.hush = 0; this.used = 0; this.gap = 0; this.carveFuel = 3; G.gfx.preRender.push(() => this.art.cull()); this.routes = 1; this.diff = 1; this.windK = 1; this.SMOKE = new THREE.Color(.16, .22, .12); this.art = new ChoirArt(G, TYPES); this.id = 0; this.quake = 0;
    for (let i = 0; i < WEBS; i++) { const w = { on: false, a: vec(), b: vec(), t: 0, life: 0, dying: 0, hurtT: 0, beads: [], seed: 0, len: 0, col: TYPES.weaver.col }; for (let k = 0; k < BEADS; k++) w.beads.push({ pos: vec(), radius: 1.15, alive: false, kind: 'prop-thread', minor: true, says: CUT, hit: (n, p, d, kind) => { this.cut(w, kind); return 'dead'; } }); this.webs.push(w); }
    // The Hush drinks light: applied after the renderer has set the lantern up, so nothing else has to know
    G.gfx.preRender.push(() => { if (this.hush < .01) return; const U = G.gfx.U, k = 1 - .88 * this.hush; U.uLampCol.value.multiplyScalar(k); U.uLampHitC.value.multiplyScalar(k); for (const e of this.list) if (e.type === 'hush' && e.drawn) for (const l of G.gfx.lights) { const d = Math.hypot(l.x - e.pos.x, l.y - e.pos.y, l.z - e.pos.z); if (d < 17) { const q = 1 - .8 * smooth(17, 6, d) * (1 - e.a.dim); l.r *= q; l.g *= q; l.b *= q; } } });
    // Noise of falling rock wakes sleepers
    G.events.on('carve', ({ op }) => { if (op && !op.fill && op.r > 1.4 && !this.quiet) this.alarm(op, 22 + op.r * 6, .5, true); });
  }
  // Whom the machine being updated is after. For all of them it is the ship; for one that sings with it (e.friend, see friend.js) it is a stand-in where its own foe is.
  // C.lure = e => a stand-in (standIn() in friend.js) or null fools the others: asked for each machine and each frame, and while it gives one that machine is e.lured. Whoever sets it takes it away again
  // Under an open sky (twists/daylight.js) three more, all null elsewhere: C.hidden(e) -> true: it cannot see the ship though nothing stands between them (anything else: ask its eyes). C.truce(e) -> true: it may only look. C.began(e): it has just been let strike. While C.hidden is there whoever has had no foe for 4 s goes home and sleeps, and a kind with T.open (metres) is awake, sees and is drawn that far. e.lit 0..1: how much sun it stands in
  // C.rouse: how much of its alarm a waking machine passes on to each sleeper within 30 m (null: .5). e.fixed: one that stays where e.anchor is, is in no count, and is never dealt by the director
  get P() { return this.standIn || this.G.player; }
  load(level) { this.clear(); this.time = 0; this.gap = 2; for (const s of SYSTEMS) s.load?.(this, level); }
  reset() { this.clear(); }
  clear() { for (const s of SYSTEMS) s.clear?.(this); /* first: they look through the list for what hangs on each machine */ this.standIn = this.beat = this.lure = this.rouse = this.hidden = this.truce = this.began = null; const T = this.G.targets; for (const e of this.list) { e.alive = false; const i = T.indexOf(e); if (i >= 0) T.splice(i, 1); } this.list.length = this.wrecks.length = 0; for (const w of this.webs) this.unweb(w); this.hush = 0; this.used = 0; this.hum?.stop?.(.4); this.hum = null; this.art.clear(); }
  count(pos, r = 1e9) { let n = 0; if (!pos) { for (const e of this.list) if (!e.fixed) n++; return n; } for (const e of this.list) if (!e.friend && !e.fixed && e.pos.distanceToSquared(pos) < r * r) n++; return n; }
  // Something loud happened here. In the still minute of a late hollow machines do not pass it on; what the ship breaks they still hear (rock)
  alarm(pos, r, amount = 1, rock = false) { if (!rock && this.G.director.still) return; for (const e of this.list) if (!e.awake) { const d = Math.hypot(e.pos.x - pos.x, e.pos.y - pos.y, e.pos.z - pos.z); if (d < r) { e.aware += amount * (1.15 - .6 * d / r); e.wp.set(pos.x, pos.y, pos.z); e.wpT = 8; } } }
  spawn(type, pos, { awake = false, elite = false, home = null, fixed = false } = {}) {
    if (!MINDS[type]) return null; // some types are only parts of another machine's body
    const T = TYPES[type], G = this.G; if (!T || !pos || !G.world.field || this.list.length >= CAP) return null; const scale = T.size * (elite ? 1.28 : 1), r = T.r * scale, p = Array.isArray(pos) ? new THREE.Vector3(...pos) : new THREE.Vector3(pos.x, pos.y, pos.z), P = this.P;
    if (!fixed && G.world.sd(p.x, p.y, p.z) < r + .4 && this.makeRoom(p, r) < r * .6) { let bd = 1e9; Z.copy(p); for (const E of G.level.edges) if (E.kind === 'way') for (const q of E.pts) { const d = Z.distanceToSquared(H.set(...q)); if (d < bd) { bd = d; p.copy(H); } } this.makeRoom(p, r); }
    if (!fixed && p.distanceTo(P.pos) < 26 && G.state === 'play') { let best = null, bd = 0; for (let i = 0; i < 8; i++) { const q = G.world.freeSpot(p, 30, r + .6), d = q.distanceTo(P.pos); if (d > bd) { bd = d; best = q; } if (d > 30) break; } if (best && bd > p.distanceTo(P.pos)) p.copy(best); }
    const seed = this.rnd(), e = {
      id: ++this.id, type, T, kind: type, name: type, pos: p, vel: vec(), quat: new THREE.Quaternion(), fwd: new THREE.Vector3(0, 0, 1), up: new THREE.Vector3(0, 1, 0), heading: V.set(seed - .5, 0, (seed * 7 % 1) - .5).normalize().clone(), radius: r, r, scale, elite, col: T.col, seed, alive: true, awake: false, aware: 0, hpMax: T.hp * (elite ? 2.5 : 1), hp: T.hp * (elite ? 2.5 : 1), dmg: elite ? 1.25 : 1,
      state: 'patrol', t: 0, n: 0, age: 0, cool: T.cool * (.4 + seed * .8), token: 0, lat: seed < .5 ? -1 : 1, lift: 0, turnT: 0, see: false, lost: 99, seeT: seed * .2, d: 1e3, dir: new THREE.Vector3(0, 0, 1), want: vec(), wp: p.clone(), wpT: 0, home: home ? (Array.isArray(home) ? new THREE.Vector3(...home) : new THREE.Vector3(home.x, home.y, home.z)) : p.clone(), aim: new THREE.Vector3(0, 0, 1), path: null, pi: 0, pathAge: 9, pathGoal: vec(), navT: seed * .3, direct: true, come: 0,
      open: 0, charge: 0, flare: 0, drill: 1, bump: 0, boostAcc: 1, pump: 0, smokeT: seed * .2, touchT: 0, hitSnd: 0, ghost: false, shrink: 0, pop: 1, drawn: false, reflT: 0,
      a: { open: 0, charge: 0, spin: seed * 6, clock: seed * 30, flash: 0, crack: 0, swx: 0, swz: 0, vx: 0, vz: 0, apart: 0, form: awake ? 0 : 1, dim: 0 }, lastVel: vec(), hit: null, push: null, lured: null, fixed, anchor: fixed ? p.clone() : null,
      says: q => machineSign(e, q), get weak() { return isWeak(e); }, get instead() { return insteadOf(e); } // what it tells the sights: signs-choir.js
    };
    e.hit = (n, pt, dir, kind) => this.struck(e, n, pt, dir, kind); e.push = v => { if (!e.alive || e.ghost) return; e.vel.addScaledVector(v, 1 / e.T.mass); if (e.type === 'hush' && v.lengthSq() > .04) { e.scareT = .8; e.scare.copy(v).normalize().negate(); this.wake(e, true); } };
    if (type === 'hush') { e.scare = vec(); e.scareT = 0; e.tail = []; for (let i = 0; i < TAIL; i++) e.tail.push(p.clone()); } if (type === 'lithic') { e.bz = [vec(), vec(), vec(), vec()]; e.exitN = vec(); } if (type === 'weaver') { e.ta = vec(); e.tb = vec(); e.wall = new THREE.Vector3(0, 1, 0); }
    if (type === 'cantor') e.heading.set(0, -1, 0);
    if (awake) { e.aware = 1; e.awake = true; e.lost = 0; e.state = 'notice'; e.t = -.5; e.heading.subVectors(P.pos, p).normalize(); if (type === 'cantor') e.heading.set(0, -1, 0); }
    T.spawn?.(e, this); this.turn(e, e.heading, 1e3, 1); this.list.push(e); G.targets.push(e); return e;
  }

  // Moves a point to the roomiest place nearby
  makeRoom(p, r) { const w = this.G.world; let best = w.sd(p.x, p.y, p.z); X.copy(p); for (let i = 0; i < 60 && best < r + .5; i++) { const R = 5 + i * .35; Y.set(this.rnd() * 2 - 1, this.rnd() * 2 - 1, this.rnd() * 2 - 1).multiplyScalar(R).add(X); const s = w.sd(Y.x, Y.y, Y.z); if (s > best) { best = s; p.copy(Y); } } return best; }
  // ---- being hurt ----
  struck(e, amount, point, dir, kind) {
    if (!e.alive || e.ghost || !(amount > 0)) return 'absorb'; const G = this.G, T = e.T, D = dir && dir.lengthSq?.() > .01 ? V.copy(dir).normalize() : V.subVectors(e.pos, point || this.P.pos).normalize(), face = -D.dot(e.fwd); let mul = 1, armour = false, worked = false;
    if (e.type === 'mirror') { const open = e.a.open > .45; if (face > .35 && !open) { armour = true; mul = HARD[kind] || 0; } else mul = open ? 1.35 : face < -.2 ? 1.7 : 1; }
    else if (e.type === 'lithic') { if (e.a.open > .4) mul = 1.5; else if (face > -.05) { armour = true; mul = Math.max(.12, HARD[kind] || 0); } else mul = face < -.45 ? 1.8 : 1; }
    else if (e.type === 'cantor') mul = e.a.open > .5 ? 1.35 : .85;
    if (T.struck) { const q = T.struck(e, this, { amount, point, dir: D, face, kind }); if (q?.absorb) return q.worked ? 'worked' : 'absorb'; if (q) { mul = q.mul ?? mul; armour = !!q.armour; worked = !!q.worked; } } if (mul >= .5) armour = false; /* what half of it gets through is no armour */ if (e.ward > 0) { e.ward -= amount; e.a.flash = Math.max(e.a.flash, .3); this.wake(e, true); if (this.time > e.hitSnd) { e.hitSnd = this.time + .07; G.audio.play('ward', { pos: e.pos, gain: .7 }); } if (e.ward <= 0) { e.ward = 0; T.wardBroke?.(e, this); return 'worked'; } return e.wardBy ? 'absorb' : 'hurt'; /* its own shell counts as hull; while somebody sings for it, she is the one to shoot */ }
    if (!e.awake && !(this.hidden && e.pos.distanceToSquared(this.G.player.pos) > 3600)) mul *= 1.5; this.wake(e, true); const n = amount * mul; e.hp -= n; e.vel.addScaledVector(D, Math.min(9, n * .22) / T.mass);
    if (armour) { if (worked) e.a.flash = Math.max(e.a.flash, .22); /* what turns a shot away does not light up under it */ if (this.time > e.hitSnd) { e.hitSnd = this.time + .07; G.audio.play('armor', { pos: e.pos, gain: .7, rate: e.type === 'mirror' ? 1.25 : .8 }); G.fx.sparks(point || e.pos, N.copy(D).negate(), 7, { color: e.col, speed: 14, spread: .5, life: .4, size: .06 }); }
      // the polished face gives some of it back
      if (e.type === 'mirror') { e.turned = (e.turned || 0) + Math.min(.25, this.time - (e.turnedAt ?? this.time)); e.turnedAt = this.time; } // ... but on easy and normal not in the first second in which it has had to turn shots away
      if (e.type === 'mirror' && this.diff > 0 && (this.diff > 1 || e.turned > 1) && this.time > e.reflT && amount > 2 && kind !== 'nova') { e.reflT = this.time + .4; N.copy(e.fwd); W.copy(D).addScaledVector(N, -2 * D.dot(N)); W.x += (this.rnd() - .5) * .24; W.y += (this.rnd() - .5) * .24; W.z += (this.rnd() - .5) * .24; H.copy(e.pos).addScaledVector(N, e.r * .6); this.shoot(e, H, W.normalize(), { speed: 46, damage: 4, size: .3, life: 2, kind: 'bolt', homing: 0 }); }
      if (e.hp > 0) return worked ? 'worked' : 'armor';
    } else { e.a.flash = Math.min(1, e.a.flash + .28 + n / e.hpMax * 1.6); if (this.time > e.hitSnd) { e.hitSnd = this.time + .06; if (n > e.hpMax * .12) G.fx.shards(point || e.pos, 3, e.col, 9); } }
    if (e.hp <= 0) { this.kill(e, D, kind, n > e.hpMax * .9); return e.alive ? 'hurt' : 'dead'; } // the twice-sung refuse the first one
    // a heavy blow breaks its concentration
    if (n > e.hpMax * .3 && (e.state === 'wind' || e.state === 'notice')) { this.release(e); e.state = 'rest'; e.t = 0; e.cool = Math.max(e.cool, 1.2); e.charge = e.open = 0; }
    return armour ? 'armor' : 'hurt';
  }
  kill(e, dir, kind = 'shot', clean = false) {
    if (!e.alive || e.T.kill?.(e, this, dir, kind) === false) return; const G = this.G, L = this.list, i = L.indexOf(e), j = G.targets.indexOf(e); e.alive = false; this.release(e); if (i >= 0) L.splice(i, 1); if (j >= 0) G.targets.splice(j, 1); e.ghost = false; const small = e.type === 'mote' || e.T.small, self = kind === 'self';
    G.events.emit('enemy-dead', { enemy: e, pos: e.pos, type: e.type, score: self ? 0 : T5(e.T.score * (e.elite ? 2.5 : 1)), kind }); G.audio.play('kill', { pos: e.pos, rate: e.T.pitch, gain: small ? .5 : .9 }); if (!self) G.fx.shards(e.pos, small ? 6 : 14, e.col, 12); G.fx.flash(e.pos, e.col, small ? 30 : 80, small ? 12 : 20, .25);
    e.w = { t: 0, life: small || clean || e.type === 'hush' ? 0 : .55 + this.rnd() * .75, spark: 0, burst: false, ax: new THREE.Vector3(this.rnd() - .5, this.rnd() - .5, this.rnd() - .5).normalize(), sp: (this.rnd() < .5 ? -1 : 1) * (2.5 + this.rnd() * 5), self }; if (dir) e.vel.addScaledVector(dir, 7 / e.T.mass); e.open = .8; this.wrecks.push(e);
  }
  burst(e) {
    const G = this.G, s = e.r, w = e.w; w.burst = true; w.t = 0; const small = e.type === 'mote' || e.T.small; e.T.burst?.(e, this); G.audio.play('shatter', { pos: e.pos, rate: lerp(e.T.pitch, 1, .5), gain: small ? .5 : 1 });
    if (small) { if (!w.self) G.fx.burst(e.pos, e.col, 16, 13, { life: .5 }); G.fx.shards(e.pos, w.self ? 4 : 10, e.col, 13); G.fx.flash(e.pos, e.col, 50, 13, .25); }
    else { G.fx.explode(e.pos, { size: s * 1.7, color: e.col, heat: e.T.heat, smoke: .3 + e.T.heat * .4, debris: false, light: .55, shock: e.elite ? 1.2 : .7, shake: false }); G.fx.shards(e.pos, 26, e.col, 18); G.audio.play(s > 2.8 ? 'explode-m' : 'explode-s', { pos: e.pos, gain: .9 }); const d = e.pos.distanceTo(this.P.pos); if (d < 30) this.P.shake((1 - d / 30) * .3); }
    if (!w.self) this.drops(e);
  }
  drops(e) {
    const D = this.G.pickups.drop; if (!D || e.T.drops?.(e, this) === false) return; const small = e.type === 'mote' || e.T.small, r = this.rnd(), P = this.P, give = k => { V.set(this.rnd() - .5, this.rnd() * .6, this.rnd() - .5).multiplyScalar(7).addScaledVector(e.vel, .15); D.call(this.G.pickups, k, e.pos.clone(), V.clone()); };
    if (e.elite) { give('light'); give('hull'); give(r < .5 ? 'dart' : 'nova'); return; } if (small) { if (r < .16) give('light'); return; }
    const need = P.light < 45 ? .2 : 0, hurt = P.hull < 50 ? .16 : 0; if (r < .46 + need) give('light'); const q = this.rnd(); if (q < .11 + hurt) give('hull'); else if (q < .22 + hurt) give('dart'); else if (q < .255 + hurt) give('nova');
  }

  // ---- taking turns ----
  mayStrike(e, blind) {
    // One that sings with the ship waits for nobody. Under a captain's bell (C.beat, see beating) everyone near it holds until the stroke, and then they go together
    const B = this.beating(e); if (e.cool > 0 || !B && !e.friend && this.gap > 0) return false; if (B && !B.open) return false; const P = this.P, G = this.G; if (e.friend) return P.alive && G.state === 'play' && e.a.form >= 1; if (!P.alive || G.state !== 'play' || G.arrive.on || this.time < 3 || P.invuln > 0 || e.age < 1.6 || e.a.form < 1) return false;
    if (this.truce?.(e)) { e.cool = .5; return false; } const behind = e.dir.dot(P.fwd) > .25; if (behind && !blind && !B && this.rnd() < .65) { e.cool = .5; return false; } // mostly let those in view go first
    if (!blind && G.weapons.kit.props(e.pos, e.dir, e.d - 2, .1, 1.8).d >= 0) { e.cool = .35; return false; } // a landmark or a great gear stands between
    const c = e.T.token, D = G.director, full = [1.5, 2.5, G.mode === 'campaign' && G.level.id === 'heart' ? 3.2 : 4][this.diff] + Math.min(1.5, (G.level.spec?.fathom || G.mode === 'night' && G.level.spec?.night?.step || 0) * .2), lim = (D.still && this.used ? full * .6 : full) /* in the still minute one may always strike, hardly ever two */ + (B ? B.extra ?? 3 : 0); if (this.used + c > lim + 1e-3) { e.cool = .25 + this.rnd() * .3; return false; } e.token = c; this.used += c; if (!B) this.gap = [.8, .45, .2][this.diff] * (e.type === 'mote' ? .45 : 1); this.began?.(e); return true;
  }
  // The captain whose beat this one keeps, or null. C.beat = { by: the captain, r: metres round it (45), open: true while the stroke rings, extra: attack tokens on top of the usual while it does (3) }
  beating(e) { const B = this.beat; return B && B.by?.alive && B.by !== e && !e.friend && e.pos.distanceToSquared(B.by.pos) < (B.r ?? 45) ** 2 ? B : null; }
  release(e) { if (e.token) { this.used = Math.max(0, this.used - e.token); e.token = 0; } }
  rest(e) { this.release(e); e.state = 'rest'; e.t = 0; e.n = 0; e.cool = e.T.cool * [1.45, 1, .75][this.diff] * (.8 + this.rnd() * .5) * (e.elite ? .8 : 1); }
  // Where to shoot: leads the ship, but never perfectly
  aim(e, speed, out, spread) { const P = this.P, d = Math.max(1, P.pos.distanceTo(e.pos)), k = [.3, .6, .85][this.diff] * Math.min(1.1, d / speed); out.copy(P.pos).addScaledVector(P.vel, k * (spread ? .75 + this.rnd() * .4 : 1)); const m = spread * [2.6, 1.6, .9][this.diff] * Math.min(1, d / 40); out.x += (this.rnd() - .5) * m * 2; out.y += (this.rnd() - .5) * m * 2; out.z += (this.rnd() - .5) * m * 2; return out.sub(e.pos).normalize(); }
  shoot(e, pos, dir, o) { const L = !!e.lured; this.G.weapons.enemyShot?.({ pos: pos.clone(), dir: dir.clone(), color: e.col, from: e, friend: L || !!e.friend, lean: L ? STRAY : null, ...o, damage: o.damage * e.dmg * (L ? TRIPLE : 1), gravity: 0, carve: 0 }); if (o.knock) e.vel.addScaledVector(dir, -o.knock / e.T.mass); }
  touch(e, dmg, knock) { const P = this.P; if (e.touchT > 0 || !P.alive) return false; e.touchT = .9; P.hurt(dmg * e.dmg, e.pos, e.type); P.vel.addScaledVector(V.subVectors(P.pos, e.pos).normalize(), knock); W.copy(P.pos).addScaledVector(V, -2.4); if (e.type === 'mote') this.G.fx.flash(W, e.col, 30, 9, .15); else this.G.fx.impact(W, V, 'metal', .25); return true; }
  // How far a lance goes: to the rock, or to whatever solid thing stands in the room before the ship or just behind it
  reach(o, d) { const G = this.G, h = G.world.raycast(o, d, 170, 0), far = h < 0 ? 170 : h, p = G.weapons.kit.props(o, d, Math.min(far, this.P.pos.distanceTo(o) + 8), .1, 1.5).d; return p < 0 ? far : Math.max(.5, p); }
  lance(e, a, b, far) {
    const G = this.G, P = this.P, d = V.subVectors(P.pos, a), t = clamp(d.dot(e.aim), 0, far), miss = W.copy(a).addScaledVector(e.aim, t).distanceTo(P.pos); e.beam = { a: a.clone(), b: b.clone(), t: 0 }; this.snd('enemy-lance', e, 1, 1); e.vel.addScaledVector(e.aim, -20); e.flare = 1; G.fx.ring?.(a, e.aim, e.col, 3, .3); N.copy(e.aim).negate();
    if (miss < P.radius + .75) { P.hurt(18 * e.dmg, e.pos, 'lance'); P.vel.addScaledVector(e.aim, 14); } if (far < 169) { G.fx.impact(b, N, 'rock', .8); this.carve(b, 1.9, { heat: .8 }); }
    if (e.elite && !e.twice) { e.twice = true; e.state = 'wind'; e.t = .45 * this.windK; e.n = 0; } else { e.twice = false; this.rest(e); }
  }
  carve(p, r, o) { if (this.carveFuel < 1) return false; this.carveFuel -= 1; this.quiet = true; this.G.world.carve(p, r, o); this.quiet = false; return true; }

  // ---- senses ----
  wake(e, now) { if (e.awake || this.G.arrive.waiting) return; e.awake = true; e.aware = 1; e.lost = 0; e.state = 'notice'; e.t = now ? .35 : 0; e.cool = .35 + this.rnd() * (e.type === 'mote' ? 2.2 : 1.1); if (e.type !== 'hush') { this.snd('enemy-alert', e, .8, e.T.pitch); e.pop = 1.18; } if (!this.G.director.still) for (const o of this.list) if (o !== e && !o.awake && o.pos.distanceToSquared(e.pos) < 30 * 30) o.aware += this.rouse ?? .5; }
  sense(e, dt) {
    const P = this.P, w = this.G.world; e.dir.subVectors(P.pos, e.pos); e.d = e.dir.length(); e.dir.multiplyScalar(1 / Math.max(e.d, .01)); if ((e.seeT -= dt) <= 0) { e.seeT = .16 + this.rnd() * .1; e.see = P.alive && e.d < (e.T.open || 130) && w.clear(e.pos, P.pos, .15); } if (e.see && this.hidden && !e.lured && this.hidden(e) === true) e.see = false; if (this.G.arrive.on && !e.friend && !e.fixed) { /* the ship has only just come in, and nobody has noticed it: arrive.js */ if (this.G.arrive.waiting) { e.see = false; if (e.awake && !e.ghost) { this.release(e); e.awake = false; e.state = 'patrol'; e.wpT = 0; e.beam = null; } } if (!e.awake) { e.see = false; e.aware = 0; e.lost += dt; return; } } e.lost = e.see ? 0 : e.lost + dt;
    if (e.awake) { if (e.ghost) return; if (e.lost > 15 && e.d > 60 || this.hidden && e.lost > 4 && !e.friend && !(e.token && e.lost < 9) || !P.alive && e.t > 2 && e.state === 'hunt') { e.awake = false; e.aware = 0; e.state = 'patrol'; e.wpT = 0; this.release(e); } return; }
    let gain = 0; if (e.see && e.d < e.T.wake) { const ahead = e.fwd.dot(e.dir), lit = -e.dir.dot(P.fwd) > .93 ? 1.8 : 1; gain = (.45 + 1.5 * (1 - e.d / e.T.wake)) * (ahead > -.1 || e.type === 'cantor' || e.d < 14 ? 1 : .3) * lit; } if (P.boosting && e.d < 34) gain += .6; if (this.G.director.still) gain *= .7; e.aware = Math.max(0, e.aware + (gain || -.12) * dt); if (e.aware >= 1) this.wake(e);
  }
  snd(name, e, gain = 1, rate = 1) { this.G.audio.play(name, { pos: e.pos, gain, rate }); }
  // The Hush runs from lamps thrown on the rock and from collapsing stars. Returns how afraid, writes the way out
  fear(e, out) { let f = 0; out.set(0, 0, 0); const G = this.G, add = (p, R, k) => { if (!p) return; W.subVectors(e.pos, p); const d = W.length(); if (d < R) { const q = (1 - d / R) * k; out.addScaledVector(W, q / Math.max(d, .1)); f = Math.max(f, q); } }; for (const l of G.weapons.lamps || []) if (l && l.on !== false) add(l.pos || l, 30, 1.6); if (e.scareT > 0) { e.scareT -= this.dt; out.add(e.scare); f = 1; } if (f > 0) out.normalize(); return clamp(f); }

  // ---- moving ----
  // Heads for a place, straight when the way is clear and along the tunnels when it is not
  go(e, goal, speed, loose) {
    const w = this.G.world; if ((e.navT -= this.dt) <= 0) {
      e.navT = .28 + this.rnd() * .16; e.direct = w.clear(e.pos, goal, Math.min(1.2, e.r * .4));
      if (!e.direct && !loose) { if ((!e.path || e.pathAge > 3.5 || e.pathGoal.distanceToSquared(goal) > 200) && this.routes > 0) { this.routes--; e.path = w.route(e.pos, goal, this.open); e.pi = 0; e.pathAge = 0; e.pathGoal.copy(goal); } const p = e.path; if (p) for (let k = Math.min(p.length - 1, e.pi + 4); k > e.pi; k--) if (w.clear(e.pos, p[k], Math.min(1, e.r * .35))) { e.pi = k; break; } } else e.path = null;
    } e.pathAge += this.dt; let to = goal; if (e.path && !e.direct) { const p = e.path; if (e.pi < p.length - 1 && e.pos.distanceToSquared(p[e.pi]) < 36) e.pi++; to = p[e.pi]; } e.want.subVectors(to, e.pos); const d = e.want.length(); e.want.multiplyScalar(speed * Math.min(1, d / 5) / Math.max(d, .01));
  }
  patrol(e, dt) {
    const sp = e.T.speed * (this.G.time < e.come ? .85 : e.type === 'mote' ? .5 : .32); /* come: called to a room, and in a hurry until then */ e.wpT -= dt; const L = this.G.level;
    if (e.wpT <= 0 || e.pos.distanceToSquared(e.wp) < 20) { e.come = 0; e.wpT = 7 + this.rnd() * 7; let ok = false; for (let i = 0; i < 6 && !ok; i++) { const E = L.edges[Math.floor(this.rnd() * L.edges.length)], q = E.pts[Math.floor(this.rnd() * E.pts.length)]; if (E.kind === 'way' && Math.hypot(q[0] - e.home.x, q[1] - e.home.y, q[2] - e.home.z) < 62) { e.wp.set(...q); ok = true; } } if (!ok || this.rnd() < .5) { const q = this.G.world.freeSpot(e.home, 24, e.r + 2); e.wp.copy(q); } if (this.G.arrive.waiting && e.wp.distanceToSquared(this.P.pos) < 900) { e.wpT = 1; if (e.pos.distanceToSquared(this.P.pos) > 484) e.wp.copy(e.pos); } /* nobody strolls up to a ship that has only just come in */ }
    if (!(this.G.arrive.waiting && /^(bellwether|ragpicker)$/.test(e.type)) /* the two that never sleep */ && e.T.patrol?.(e, this, dt)) return; if (e.type === 'mote') { for (const o of this.list) { if (o === e || o.type !== 'mote') continue; if (o.id < e.id && o.pos.distanceToSquared(e.pos) < 400) { e.wp.copy(o.wp); e.wpT = 3; break; } } }
    if (this.hidden) { e.wpT = 1; e.wp.copy(e.home); } /* outside a sleeper goes home, folds and stays */ this.go(e, e.wp, sp); if (e.type === 'mote' && !this.hidden) this.flock(e, 1.1); if (e.type === 'cantor') this.hang(e); else if (e.type === 'weaver') { this.cling(e, dt); this.look(e, e.vel, .7); } else { V.copy(e.vel); if (e.type === 'thurible') V.y = 0; if (V.lengthSq() > .5) this.look(e, V, .5); } if (e.type === 'thurible' && e.d < 80 && (e.smokeT -= dt) <= 0) { e.smokeT = .35; this.censer(e, W); this.G.fx.smoke(W, V.set(0, 1, 0), 1.3, 2.2, this.SMOKE); }
  }
  // Boids: stay close, match heading, never touch
  flock(e, k) { let n = 0; X.set(0, 0, 0); Y.set(0, 0, 0); Z.set(0, 0, 0); for (const o of this.list) { if (o === e || o.type !== 'mote' || o.state === 'act') continue; const dx = e.pos.x - o.pos.x, dy = e.pos.y - o.pos.y, dz = e.pos.z - o.pos.z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > 150) continue; n++; X.add(o.pos); Y.add(o.vel); if (d2 < 14) { const q = 1 / (d2 + .3); Z.x += dx * q; Z.y += dy * q; Z.z += dz * q; } } if (!n) return; X.multiplyScalar(1 / n).sub(e.pos).multiplyScalar(.7 * k); Y.multiplyScalar(1 / n).sub(e.vel).multiplyScalar(.35 * k); e.want.add(X).add(Y).addScaledVector(Z, 13 * k); }
  fly(e, dt) {
    const w = this.G.world, T = e.T, p = e.pos, v = e.vel; V.subVectors(e.want, v); const L = V.length(), m = T.acc * e.boostAcc * dt; if (L > m) V.multiplyScalar(m / L); v.add(V);
    if (e.boostAcc < 2) { // soft hands: feel for rock around and ahead
      const s = w.sd(p.x, p.y, p.z), room = e.r + (e.type === 'weaver' ? .6 : 2.6); if (s < room) { w.normal(p, N); const q = 1 - Math.max(0, s) / room; v.addScaledVector(N, q * q * T.acc * 2.2 * dt); }
      H.copy(p).addScaledVector(v, .5); const s2 = w.sd(H.x, H.y, H.z); if (s2 < e.r + .6) { w.normal(H, N); const into = v.dot(N); if (into < 0) v.addScaledVector(N, -into * Math.min(1, dt * 7)); v.addScaledVector(N, T.acc * .8 * dt); }
    }
    for (const o of this.list) { if (o === e || o.ghost) continue; const dx = p.x - o.pos.x, dy = p.y - o.pos.y, dz = p.z - o.pos.z, R = (e.r + o.r) * (e.type === 'mote' ? 1.1 : 1.9), d2 = dx * dx + dy * dy + dz * dz; if (d2 < R * R && d2 > 1e-3) { const d = Math.sqrt(d2), q = (1 - d / R) * T.acc * 1.3 * dt / d; v.x += dx * q; v.y += dy * q; v.z += dz * q; } }
    const P = this.P, near = e.r + P.radius; if (e.d < near && e.state !== 'act') { N.copy(e.dir).negate(); p.addScaledVector(N, (near - e.d) * .6); const into = v.dot(N); if (into < 0) v.addScaledVector(N, -into); }
    const steps = Math.max(1, Math.min(6, Math.ceil(v.length() * dt / .9))); e.bump = 0; for (let i = 0; i < steps; i++) { p.addScaledVector(v, dt / steps); const d = w.collide(p, e.r * .82, N); if (d > 0) { const into = -v.dot(N); if (into > 0) { v.addScaledVector(N, into * 1.2); e.bump = Math.max(e.bump, into); } } } if (e.type === 'thurible') { H.copy(p); H.y += 4.6 * e.scale; if (w.collide(H, 1.5 * e.scale, N) > 0) { p.set(H.x, H.y - 4.6 * e.scale, H.z); const into = v.dot(N); if (into < 0) v.addScaledVector(N, -into); } } this.G.solid(p, e.r * .82, v);
  }
  // Turns to look along `dir`; k scales the kind's own turning speed, bank leans it into corners
  look(e, dir, k = 1, bank = 0) { if (dir.lengthSq() < 1e-4) return; e.heading.copy(dir).normalize(); e.turnK = k; e.bank = bank; }
  hang(e) { V.set(0, -1, 0).addScaledVector(e.vel, -.045); this.look(e, V, .6); }
  // Weavers keep close to the nearest wall and lean out from it
  cling(e) { const w = this.G.world, s = w.sd(e.pos.x, e.pos.y, e.pos.z); w.normal(e.pos, N); e.wall.lerp(N, Math.min(1, this.dt * 3)).normalize(); e.want.addScaledVector(N, clamp((3.6 * e.scale - s) * 1.6, -10, 8)); }
  turn(e, dir, rate, dt) {
    Z.copy(dir); if (e.type === 'weaver') { H.copy(e.wall || UP).multiplyScalar(.5); H.y += .78; H.normalize(); Z.addScaledVector(H, -Z.dot(H) * .8); if (Z.lengthSq() < .02) Z.copy(e.fwd); Z.normalize(); } else if (e.type === 'cantor') { H.set(0, 1, 0).applyQuaternion(e.quat); if (Math.abs(H.dot(Z)) > .97) H.set(1, 0, 0).applyQuaternion(e.quat); }
    else { H.copy(UP); if (e.bank) { V.subVectors(e.vel, e.lastVel).multiplyScalar(e.bank / Math.max(dt, .004) * .4).clampLength(0, 1.6); H.add(V); } if (Math.abs(Z.y) > .98) H.set(0, 1, 0).applyQuaternion(e.quat); if (Math.abs(H.dot(Z)) > .995 * H.length()) H.set(1, 0, 0); }
    X.crossVectors(H, Z).normalize(); Y.crossVectors(Z, X); Q.setFromRotationMatrix(M4.makeBasis(X, Y, Z)); const ang = e.quat.angleTo(Q); if (ang > 1e-4) e.quat.slerp(Q, Math.min(1, Math.max(1 - Math.exp(-rate * dt), 0), rate * dt * 1.2 / Math.max(ang, .02) + (rate > 100 ? 1 : 0))); e.quat.normalize(); e.fwd.set(0, 0, 1).applyQuaternion(e.quat); e.up.set(0, 1, 0).applyQuaternion(e.quat);
  }
  findCover(e) { const w = this.G.world, P = this.P; for (let i = 0; i < 7; i++) { X.set(this.rnd() - .5, (this.rnd() - .5) * .8, this.rnd() - .5).multiplyScalar(52).add(e.pos); if (w.sd(X.x, X.y, X.z) > e.r + 1 && X.distanceToSquared(P.pos) > 200 && !w.clear(X, P.pos) && w.clear(e.pos, X, .8)) { e.wp.copy(X); return true; } } return false; }
  mouth(e, z, out) { return out.copy(e.pos).addScaledVector(e.fwd, z * e.scale); }
  censer(e, out) { return out.set(e.a.swz * 4.2, 0, -e.a.swx * 4.2).applyQuaternion(e.quat).multiplyScalar(e.scale).add(e.pos); }

  // ---- the drill's road through the rock ----
  guarded(p, m) { for (const g of this.G.level.protect || []) if (this.G.world.field.protect.length && (p.x - g.x) ** 2 + (p.y - g.y) ** 2 + (p.z - g.z) ** 2 < (g.r + m) ** 2) return true; const S = this.G.level.size; return Math.abs(p.x) > S[0] / 2 - 13 || Math.abs(p.y) > S[1] / 2 - 13 || Math.abs(p.z) > S[2] / 2 - 13; }
  // Finds a way in near the drill and a way out near the ship, both in thick rock, joined by a road that stays inside it
  thick(o, d, t) { const w = this.G.world, q = k => w.sd(o.x + d.x * (t + k), o.y + d.y * (t + k), o.z + d.z * (t + k)); if (t < 0 || q(5) > -2 || q(13) > -3) return false; H.copy(o).addScaledVector(d, t); if (this.guarded(H, 5)) return false; H.addScaledVector(d, 15); return !this.guarded(H, 4); }
  planBurrow(e) {
    const w = this.G.world, P = this.P, b = e.bz; if (e.d > 110 || this.time < (e.planT || 0) || this.quakeBy && this.quakeBy !== e && this.quakeBy.alive && this.quakeBy.ghost) return false; e.planT = this.time + 2.5; const ins = this.ins || (this.ins = Array.from({ length: 7 }, () => [vec(), vec()])), outs = this.outs || (this.outs = Array.from({ length: 7 }, () => [vec(), vec()])); let ni = 0, no = 0;
    for (let i = 0; i < 40 && ni < 7; i++) { X.set(this.rnd() - .5, this.rnd() - .5, this.rnd() - .5).normalize(); const t = w.raycast(e.pos, X, 55); if (this.thick(e.pos, X, t)) { ins[ni][0].copy(e.pos).addScaledVector(X, t); ins[ni++][1].copy(X); } }
    if (ni) for (let i = 0; i < 40 && no < 7; i++) { X.copy(P.fwd).multiplyScalar(this.rnd() * 1.1 - .1).addScaledVector(P.right, (this.rnd() - .5) * 2.4).addScaledVector(P.up, (this.rnd() - .5) * 1.7).normalize(); const t = w.raycast(P.pos, X, 58); if (t > 10 && this.thick(P.pos, X, t)) { outs[no][0].copy(P.pos).addScaledVector(X, t); outs[no++][1].copy(X); } }
    let best = 0; for (let i = 0; i < ni; i++) for (let k = 0; k < no; k++) { const A = ins[i], B = outs[k], gap = A[0].distanceTo(B[0]); if (gap < 11 || gap > 62) continue; const deep = 9 + gap * .28; this.bA = this.bA || [vec(), vec(), vec(), vec()]; const c = this.bA; c[0].copy(A[0]); c[1].copy(A[0]).addScaledVector(A[1], deep); c[2].copy(B[0]).addScaledVector(B[1], deep); c[3].copy(B[0]); let solid = 0, bad = false, L = 0; H.copy(c[0]); for (let n = 1; n <= 10; n++) { this.bez(c, n / 10, W); if (this.guarded(W, 3)) { bad = true; break; } if (n < 10 && w.sd(W.x, W.y, W.z) < -.5) solid++; L += W.distanceTo(H); H.copy(W); } if (bad || solid < 6) continue; const q = solid - Math.abs(B[0].distanceTo(P.pos) - 24) * .09 - e.pos.distanceTo(A[0]) * .05 - L * .03 + 4; if (q > best) { best = q; for (let n = 0; n < 4; n++) b[n].copy(c[n]); e.exitN.copy(B[1]).negate(); e.inN = (e.inN || vec()).copy(A[1]); e.roadL = L; } }
    if (best <= 0) return false; e.road = 0; e.lastCut = -9; e.warned = false; this.quakeBy = e; return true;
  }
  bez(b, t, out) { const u = 1 - t, c0 = u * u * u, c1 = 3 * u * u * t, c2 = 3 * u * t * t, c3 = t * t * t; return out.set(b[0].x * c0 + b[1].x * c1 + b[2].x * c2 + b[3].x * c3, b[0].y * c0 + b[1].y * c1 + b[2].y * c2 + b[3].y * c3, b[0].z * c0 + b[1].z * c1 + b[2].z * c2 + b[3].z * c3); }
  burrow(e, dt) {
    const G = this.G, w = G.world, P = this.P, left = e.roadL - e.road, sp = 15; e.charge = .75; e.drill = 24;
    if (e.state === 'dive') { // still in the air: straight at the wall, drill first
      e.want.subVectors(e.bz[0], e.pos); const d = e.want.length(); e.want.multiplyScalar(23 / Math.max(d, .1)); e.boostAcc = 4; this.look(e, e.want, 3); if (d < e.r * 1.25 + .8 || e.t > 1 && e.bump > 3 && d < 9) { e.state = 'under'; e.t = 0; e.ghost = true; const i = G.targets.indexOf(e); if (i >= 0) G.targets.splice(i, 1); e.bz[0].copy(e.pos); G.fx.explode(H.copy(e.pos).addScaledVector(e.inN, e.r), { size: 5, color: e.col, heat: .7, smoke: .8, debris: 10, light: .4, shock: .5 }); } else if (e.t > 4.5) { this.quakeBy = null; this.rest(e); } return; }
    const s = w.sd(e.pos.x, e.pos.y, e.pos.z);
    let step = sp * dt; if (e.road + step > e.lastCut + 3.5 && s < 3.4) { this.bez(e.bz, Math.min(1, (e.road + 2.2) / e.roadL), W); if (this.carve(W, 3.35 * Math.min(1.15, e.scale), { heat: .55, rough: .12 })) { e.lastCut = e.road; if (e.d < 80) G.fx.debris(e.pos, 3, 6); } else step *= .15; }
    e.road += step; const t = clamp(e.road / e.roadL); this.bez(e.bz, t, W); e.vel.subVectors(W, e.pos).multiplyScalar(1 / Math.max(dt, .004)).clampLength(0, 30); e.pos.copy(W); this.look(e, e.vel, 3);
    // the warning: shaking air, then dust and light where it will come out
    e.rumT = (e.rumT || 0) - dt; if (e.rumT <= 0) { e.rumT = .16; const k = clamp(1 - e.d / 46); if (k > 0) P.shake(k * .085); if (e.d < 60) { X.copy(e.dir).negate(); const h = w.raycast(P.pos, X, e.d); if (h > 0) { W.copy(P.pos).addScaledVector(X, h - .2); w.normal(W, N); G.fx.smoke(W, V.copy(N).multiplyScalar(2.2), 1.6 + this.rnd(), 1.5, DUST); if (this.rnd() < .5) G.fx.debris(W, 2, 4); } } } e.rumS = (e.rumS || 0) - dt; if (e.rumS <= 0) { e.rumS = 1.05; this.snd('burrow', e, 1, .85 + .3 * t); }
    const warnT = 1.35 * this.windK, eta = left / sp; if (eta < warnT) { const k = clamp(1 - eta / warnT), at = e.bz[3]; if (!e.warned) { e.warned = true; this.snd('enemy-charge', { pos: at }, 1, .42); } W.copy(at).addScaledVector(e.exitN, .5); this.art.glint(W, 5.5, e.col, 1.5 * (.3 + k), 2, k, .3, e.seed); G.gfx.addLight(W.addScaledVector(e.exitN, 1.5), e.col, 42 * k, 20); if (this.rnd() < dt * 26) { V.set(this.rnd() - .5, this.rnd() - .5, this.rnd() - .5).multiplyScalar(5).add(at); G.fx.smoke(V, N.copy(e.exitN).multiplyScalar(3 + 5 * k), 1.8 + k * 1.6, 1.3, DUST); if (this.rnd() < .4) G.fx.debris(V, 2, 5 + 6 * k); } }
    if (t >= 1) { e.ghost = false; G.targets.push(e); this.carve(e.pos, 4.6, { heat: 1, rough: .3 }) || w.carve(e.pos, 4.6, { heat: 1 }); G.fx.explode(e.pos, { size: 7, color: e.col, heat: .8, smoke: .8, debris: 14, light: .7, shock: .8 }); this.snd('explode-m', e, 1, .8); if (e.d < 50) P.shake((1 - e.d / 50) * .6); this.aim(e, 34, e.aim, .4); if (e.aim.dot(e.exitN) < .1) e.aim.lerp(e.exitN, .6).normalize(); e.vel.copy(e.aim).multiplyScalar(30); if (e.elite) for (let i = 0; i < 7; i++) { V.set(this.rnd() - .5, this.rnd() - .5, this.rnd() - .5).multiplyScalar(1.1).add(e.aim).normalize(); this.shoot(e, e.pos, V, { speed: 24 + this.rnd() * 8, damage: 7, size: .5, life: 3, kind: 'bolt', homing: 0 }); } e.state = 'act'; e.t = 0; this.quakeBy = null; }
  }

  // ---- strung threads ----
  planThread(e) {
    const w = this.G.world, P = this.P; let mine = 0; for (const q of this.webs) if (q.on && q.owner === e) mine++; if (mine >= (e.elite ? 4 : 3)) return false; Z.copy(P.vel); if (Z.lengthSq() < 60) Z.copy(P.fwd); Z.normalize();
    for (let i = 0; i < 8; i++) { X.copy(P.pos).addScaledVector(Z, 13 + this.rnd() * 14); if (w.sd(X.x, X.y, X.z) < 2) { X.copy(P.pos).lerp(e.pos, .35 + this.rnd() * .4); if (w.sd(X.x, X.y, X.z) < 2) continue; } Y.set(this.rnd() - .5, this.rnd() - .5, this.rnd() - .5).normalize(); Y.addScaledVector(Z, -Y.dot(Z) * .85).normalize(); const a = w.raycast(X, Y, 34); H.copy(Y).negate(); const b = w.raycast(X, H, 34); if (a < 0 || b < 0 || a + b < 8) continue; e.ta.copy(X).addScaledVector(Y, a + .2); e.tb.copy(X).addScaledVector(H, b + .2); if (this.segDist(P.pos, e.ta, e.tb) > 6.5) return true; } return false;
  }
  segDist(p, a, b) { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = dx * dx + dy * dy + dz * dz, t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy + (p.z - a.z) * dz) / Math.max(L, .01)); this.segT = t; return Math.hypot(a.x + dx * t - p.x, a.y + dy * t - p.y, a.z + dz * t - p.z); }
  weave(e, a, b) { let w = this.webs.find(q => !q.on); if (!w) { w = this.webs[0]; for (const q of this.webs) if (q.t > w.t) w = q; this.unweb(w); } w.on = true; w.a.copy(a); w.b.copy(b); w.t = 0; w.life = 15 + this.rnd() * 5; w.dying = 0; w.hurtT = 0; w.owner = e; w.seed = this.rnd(); w.len = a.distanceTo(b); const n = Math.min(BEADS, Math.max(2, Math.floor(w.len / 5))); w.n = n; w.beads.forEach((q, i) => { q.alive = false; if (i < n) q.pos.lerpVectors(a, b, (i + .5) / n); }); }
  unweb(w) { if (!w.on) return; w.on = false; const T = this.G.targets; for (const q of w.beads) { q.alive = false; const i = T.indexOf(q); if (i >= 0) T.splice(i, 1); } }
  cut(w) { if (!w.on || w.dying) return; w.dying = .001; const T = this.G.targets, fx = this.G.fx; for (let i = 0; i < w.n; i++) { const q = w.beads[i], j = T.indexOf(q); q.alive = false; if (j >= 0) T.splice(j, 1); fx.burst(q.pos, w.col, 5, 6, { life: .5 }); } this.G.audio.play('arc', { pos: w.beads[0].pos, gain: .35, rate: 1.7 }); }
  updateWebs(dt) {
    const P = this.P, G = this.G; for (const w of this.webs) {
      if (!w.on) continue; w.t += dt; const grow = smooth(0, .75, w.t); if (w.dying) { w.dying += dt; const k = clamp(w.dying / .45); if (k >= 1) { this.unweb(w); continue; } V.lerpVectors(w.a, w.b, .5 * (1 - k)); this.art.thread(w.a, V, .22, w.col, 2.4 * (1 - k), 0, { seed: w.seed, sway: 1.2 * k, sag: 2 * k }); V.lerpVectors(w.b, w.a, .5 * (1 - k)); this.art.thread(w.b, V, .22, w.col, 2.4 * (1 - k), 0, { seed: w.seed, sway: 1.2 * k, sag: 2 * k }); continue; }
      const armed = w.t > .85; if (armed && !w.beads[0].alive) for (let i = 0; i < w.n; i++) { w.beads[i].alive = true; G.targets.push(w.beads[i]); } if (w.t > w.life || (w.owner && !w.owner.alive && w.t < w.life - 1.5 && (w.life = w.t + 1.5))) if (w.t > w.life) { this.cut(w); continue; }
      const fade = Math.min(1, (w.life - w.t) * .8), pulse = armed ? 1 : .45; this.art.thread(w.a, w.b, .26, w.col, 2.6 * pulse * (.35 + .65 * fade), 0, { grow, seed: w.seed, sway: armed ? .05 : .22 }); this.art.glint(w.a, 1.1, w.col, .8, 0, 0, .5); if (grow > .98) this.art.glint(w.b, 1.1, w.col, .8, 0, 0, .5);
      const d = this.segDist(P.pos, w.a, w.b); if (d < 75) { V.lerpVectors(w.a, w.b, clamp(this.segT, .12, .88)); G.gfx.addLight(V, w.col, 8 * pulse, 14); }
      if (armed && P.alive && d < P.radius + .35) { P.hurt(12, V.lerpVectors(w.a, w.b, this.segT), 'thread'); P.vel.multiplyScalar(.35); this.snag = .7; G.fx.sparks(V, UP, 18, { color: w.col, speed: 14, spread: 1, life: .6, size: .07 }); this.cut(w); }
    } if (this.snag > 0) { this.snag -= dt; P.slow = Math.min(P.slow ?? 1, .4); }
  }

  // ---- every frame ----
  update(dt) {
    const G = this.G; if (!G.world.field || !G.level) return; this.dt = dt; this.time += dt; this.diff = clamp(Math.round(G.save.settings.difficulty ?? 1), 0, 2); this.windK = [1.35, 1, .82][this.diff]; this.gap -= dt; let used = 0; for (const e of this.list) used += e.token; this.used = used; this.carveFuel = Math.min(3, this.carveFuel + dt * 3.2); this.routes = 1; const D = G.director; this.open = this.openFn || (this.openFn = E => E.kind === 'way' || E.kind === 'gate' && !['chimes', undefined].includes(G.director?.phase)); void D;
    const art = this.art, P = G.player; art.begin(); let hush = 0, hum = null, humD = 70;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const e = this.list[i]; if (!e) continue; e.lured = e.friend ? null : this.lure?.(e) || null; this.standIn = e.friend?.P || e.lured; e.age += dt; const far = e.pos.distanceTo(P.pos); if (far > (this.hidden ? Math.max(230, e.T.open ? 420 : 0) : SLEEP) && !e.awake && !(this.G.time < e.come)) { e.drawn = false; e.d = far; continue; }
      e.t += dt; e.cool -= dt; e.touchT -= dt; e.charge = e.open = 0; e.boostAcc = 1; e.pump = 0; e.shrink = 0; e.drill = 1; e.want.set(0, 0, 0); this.sense(e, dt);
      if (e.state === 'patrol') this.patrol(e, dt); else if (e.state === 'notice') { this.notice(e); } else { if (e.state === 'cover' && e.type !== 'shrike') e.want.set(0, 0, 0); MINDS[e.type](e, this, dt); if (!e.alive) continue; }
      if (e.fixed) { e.pos.copy(e.anchor ||= e.pos.clone()); e.vel.set(0, 0, 0); } if (dt > 0) { if (!e.ghost && !e.fixed) this.fly(e, dt); this.turn(e, e.heading, e.T.turn * (e.turnK || 1), dt); } this.pose(e, dt); e.lastVel.copy(e.vel);
      e.drawn = true; if (far < (e.T.open ? 420 : 230) && !(e.ghost && G.world.sd(e.pos.x, e.pos.y, e.pos.z) < -9)) art.body(e); this.glow(e, dt, far);
      if (e.type === 'hush') { hush = Math.max(hush, smooth(34, 9, e.d) * (1 - e.a.dim) * (1 - e.shrink * .6) * (e.see ? 1 : .55)); if (e.d < humD) { humD = e.d; hum = e; } }
    } this.standIn = null;
    this.hush = damp(this.hush, hush, 3.5, dt); if (hum) { if (!this.hum) this.hum = G.audio.loop('hush-hum', { pos: hum.pos, gain: .01 }); this.hum?.set?.({ pos: hum.pos, gain: smooth(60, 8, humD) }); } else if (this.hum) { this.hum.stop?.(.6); this.hum = null; }
    for (const s of SYSTEMS) s.update?.(this, dt); this.updateWebs(dt); this.updateWrecks(dt); art.end();
  }
  // The beat between being seen and being hunted: a jolt, a star, a sound
  notice(e) { e.want.copy(e.dir).multiplyScalar(-3); if (e.type === 'cantor') this.hang(e); else this.look(e, e.dir, 2.2); e.open = e.type === 'cantor' || e.type === 'hush' ? .25 * Math.sin(Math.min(1, Math.max(0, e.t) / .7) * Math.PI) : 0; if (e.t > 0 && e.type !== 'hush') { const k = clamp(e.t / .7); this.art.glint(W.copy(e.pos).addScaledVector(e.up, 0), 3.2 * Math.max(1, e.r * .6), e.col, 1.5, 1, k, e.r + .6, e.seed); } if (e.t > .75) { e.state = 'hunt'; e.t = 0; e.wp.copy(e.pos); } }
  pose(e, dt) {
    const a = e.a, T = e.T, f = r => 1 - Math.exp(-r * dt); a.clock += dt * (1 + a.charge); a.open += (e.open - a.open) * f(7); a.charge += (Math.min(1, e.charge) - a.charge) * f(12); a.flash *= Math.exp(-11 * dt); if (this.G.save.settings.reducedFlash) { a.flash = Math.min(a.flash, .3); e.flare = Math.min(e.flare, .3); } a.crack += (clamp(1 - e.hp / e.hpMax) * .95 - a.crack) * f(9); a.form = Math.min(1, a.form + dt / .9); a.dim = damp(a.dim, e.shrink * .75, 4, dt); e.pop = damp(e.pop, 1, 7, dt); e.flare *= Math.exp(-9 * dt);
    a.spin += dt * (e.type === 'lithic' ? e.drill : e.type === 'mote' ? 2 + e.vel.length() * .45 : e.type === 'weaver' ? 1 + e.vel.length() * .9 : e.type === 'mirror' ? .5 + a.charge * 7 : e.type === 'hush' ? .5 + a.charge * 2 : .5 + a.charge * 1.5);
    if (e.type === 'thurible' && dt > 0) { // a damped pendulum dragged about by its hanger
      V.subVectors(e.vel, e.lastVel).multiplyScalar(1 / dt).clampLength(0, 40).applyQuaternion(Q.copy(e.quat).invert()); const L = 4.2, g = 15; a.vx += (-g / L * Math.sin(a.swx) + V.z / L) * dt; a.vz += (-g / L * Math.sin(a.swz) - V.x / L) * dt; if (Math.abs(a.vx) + Math.abs(a.vz) < .5 || e.pump) { a.vx += Math.sign(a.vx || 1) * dt * (e.pump ? 2.6 : .5); a.vz += Math.sign(a.vz || .5) * dt * (e.pump ? 1.6 : .3); } const k = Math.exp(-.35 * dt); a.vx *= k; a.vz *= k; a.swx = clamp(a.swx + a.vx * dt, -.85, .85); a.swz = clamp(a.swz + a.vz * dt, -.85, .85); }
    T.pose?.(e, this, dt); if (e.tail) { for (let i = 0; i < TAIL; i++) { const lead = i ? e.tail[i - 1] : e.pos, t = e.tail[i]; t.lerp(lead, f(5.5 - i * .7)); } }
  }
  glow(e, dt, far) {
    const a = e.a, G = this.G, art = this.art, T = e.T; if (T.glow?.(e, this, dt, far)) return;
    if (e.beam) { const b = e.beam; b.t += dt; const k = 1 - b.t / .34; if (k <= 0) e.beam = null; else { art.thread(b.a, b.b, .55 * k + .12, e.col, 5 * k * k + .4, 2, { seed: e.seed }); V.lerpVectors(b.a, b.b, .5); G.gfx.addLight(b.a, e.col, 80 * k, 22); G.gfx.addLight(b.b, e.col, 60 * k, 18); } }
    if (e.type === 'hush') { const k = a.form * (1 - a.dim * .8); W.copy(e.pos).addScaledVector(e.fwd, -1.2 * e.scale); art.darkness(W, 3.7 * e.scale * (1 + .1 * a.open), 1.15 * k, e.seed); e.tail.forEach((t, i) => art.darkness(t, (3.1 - i * .5) * e.scale, (.75 - i * .15) * k, e.seed + i * .17)); return; }
    if (e.ghost) return; if (e.type === 'thurible') this.censer(e, W); else if (e.type === 'lithic') this.mouth(e, -2.4, W); else if (e.type === 'mirror') this.mouth(e, a.open > .4 ? 1.4 : -1.5, W); else if (e.type === 'cantor') this.mouth(e, 1.4, W); else W.copy(e.pos);
    if (far < 90) G.gfx.addLight(W, e.col, (T.lamp * (e.elite ? 1.5 : 1) * (.55 + .45 * Math.sin(this.time * 2 + e.seed * 9) * .4 + 1.3 * a.charge) + 45 * e.flare + 14 * a.flash) * a.form, (T.lamp < 3.5 ? 8 : 13) + 6 * a.charge + 6 * e.flare);
    if (far > 14) art.glint(W, e.r * (e.type === 'mote' ? 1.5 : 1.1), e.col, (e.type === 'mote' ? .55 : .26 + .6 * a.charge) * smooth(10, 32, far) * a.form, 0, 0, e.r * .8); if (e.flare > .05) art.glint(W, e.r * 1.6, e.col, 1.5 * e.flare, 0, 0, e.r * .7); if (e.elite && far < 120) art.glint(W, e.r * 1.9, GOLD, .10, 0, 0, 0);
  }
  updateWrecks(dt) {
    const G = this.G, L = this.wrecks; for (let i = L.length - 1; i >= 0; i--) {
      const e = L[i], w = e.w, a = e.a; w.t += dt; a.flash *= Math.exp(-8 * dt); a.clock += dt; if (e.beam) e.beam = null;
      if (!w.burst) { e.vel.y -= 17 * dt; e.vel.multiplyScalar(Math.exp(-.25 * dt)); e.pos.addScaledVector(e.vel, dt); const d = G.world.collide(e.pos, e.r * .7, N); let hard = false; if (d > 0) { const into = -e.vel.dot(N); if (into > 0) { e.vel.addScaledVector(N, into * 1.45); hard = into > 9; w.sp *= -.7; } } e.quat.premultiply(Q.setFromAxisAngle(w.ax, w.sp * dt)); a.dim = .35 + .55 * (Math.sin(w.t * 47 + e.seed * 9) > .1 ? 1 : .2); a.crack = 1; a.open += (.75 - a.open) * Math.min(1, dt * 4); a.apart = Math.min(.05, w.t * .06); if ((w.spark -= dt) <= 0) { w.spark = .07; G.fx.sparks(e.pos, UP, 3, { color: e.col, speed: 8, spread: 1, life: .5, size: .05 }); G.fx.smoke(e.pos, V.set(0, 1.5, 0), 1.2, 1.2, DUST); } if (w.t < 1.5) G.gfx.addLight(e.pos, e.col, 40 * (1 - a.dim), 13); if (w.t >= w.life || hard) this.burst(e); }
      else { a.apart = Math.min(1, .05 + w.t / .85); a.dim = clamp(w.t * 1.4); a.crack = 1; e.vel.multiplyScalar(Math.exp(-2 * dt)); e.pos.addScaledVector(e.vel, dt); if (a.apart >= 1) { L.splice(i, 1); continue; } }
      this.art.body(e); if (e.type === 'hush') this.art.darkness(e.pos, 3.6 * e.scale * (1 + a.apart), 1.1 * (1 - a.apart), e.seed);
    }
  }
}
const T5 = n => Math.round(n / 5) * 5;
export function createEnemies(G) { return new Choir(G); }
