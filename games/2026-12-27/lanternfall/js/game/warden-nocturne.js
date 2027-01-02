// THE NOCTURNE: the mother of the paper moths, as large as a hill. One sentence for the whole fight: it is open where there is no sun. Here is her mind; the body is warden-nocturne-body.js, the sun, the strings and the lights in the dark are warden-nocturne-sky.js.
// She is never angry. She follows whatever is bright, and what hurts is her haste. All her hull hangs in the lantern under her breast, three times three quarters of a minute of plain fire (a full rack does two or three times as much); shut away it takes .35, never nothing, bare it takes double.
//   sleep  she is the paper hill. With the third chime sung she waits until somebody on the bridge's side has had the hill before his eyes for a second (or 25 s)
//   1  in the last sun, 9.6 to 4.5 degrees in 30 s. In the light she is quick and shut. She follows the ship; over the blue river, which is the shade of the bridge, she goes slack for five seconds. Help: after 35 s a cloud comes and stands over her
//   2  4.5 to 0 in 45 s. She climbs after the light. Whenever the line has passed her she folds into a dart, and who steps aside late finds it stuck in the wood. Three at most. Help: with the third miss it sticks for six seconds, and night comes in any case
//   3  night. The ship is the only light, so she comes and closes round it like a book, unless something else shines: a lamp, a string, a fire. She goes there, settles and reads. Help: after 12 s a string flares by itself
//   end  she folds, sinks and holds her lantern out. Yours lights it, and the way home begins (wing.js takes `body` over, lit and lying on the wood)
import { THREE, V3, Boss, clamp, damp, lerp, smooth, say, FIRE, PLAIN, NOT_YET } from './warden-kit.js';
import * as M from '../world/land/string-map.js';
import { bound } from '../ui/dom.js'; import { createBody } from './warden-nocturne-body.js'; import { createNight } from './warden-nocturne-sky.js';
const HER_LAMP = say('shut', 'Shoot her lantern'), RING = say('fire', 'Shoot it', { who: 'task' }), WAY = ['Lead her into shade', 'When she is stuck', 'Leave her a lamp'].map(w => say('shut', w)); // when it hangs bare, in each part
const UP = V3(0, 1, 0), DOWN = V3(0, -1, 0), T1 = V3(), T2 = V3(), T3 = V3(), T4 = V3(), QI = new THREE.Quaternion(), RED = new THREE.Color(1, .16, .10), GOLD = new THREE.Color(1, .62, .24), DUST = [.62, .54, .47], INK = new THREE.Color(1, .36, .07) /* the ember's edge of the ink she draws with */;
const SECONDS = [50, 50, 50], SHARE = [.30, .30, .25], FOLDED = .35, SKIN = .15, BARE = 2; // no opening is worth more than so much of a third: then she gathers herself
const MID = [98, -104], REACH = [27, 54], LOW = 48, HIGH = 75, TOP = 85; // where she may be: her middle, so that no wing goes into the bridge or the fingerboard
const IDLE = 20, LATE = 48, CALMED = .34; // whoever does not so much as touch her for 20 s only looks on: then the evening goes on without him, and with each page she has read in peace a third of what is left in the last part is gone
const WAKE = 125, PATIENCE = 25, CLOSE = [48, 4] /* who is as near as this has done what was asked of him, wherever he looks */, LOOK = 1, SAG = 5, FIRM = 9, CLOUD = [35, 7], TRUCE = 6, CLIMB = 45, DARTS = 3, READ = 5, FLARE = 12, DIVE = 55, STAND = [[66, -94], [78, -64], [70, -20], [74, -118], [92, -96]];
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export class Nocturne extends Boss {
  get kind() { return 'nocturne'; } get name() { return 'The Nocturne'; } get title() { return /^(sleep|enter|fight)$/.test(this.state) ? ['In the shade she hangs open', 'After she folds she hangs open', 'Beside a lamp she hangs open'][this.phase - 1] || 'In the shade she hangs open' : ''; } // the line under her name: her way in this part. What to do is the goal's to say
  get hour() { return true; } /* she has the sun while she fights */ get mood() { return this.state === 'dying' || this.state === 'dead' ? 'silence' : 'warden'; } get won() { return this.phase; }
  // Which of the pilot's things she would like to see now: for whoever draws the buttons
  get wants() { return this.state === 'fight' && this.phase === 3 && !this.light && /^(stalk|book)$/.test(this.mode) ? 'lamp' : null; }
  build() {
    const G = this.G; this.body = createBody(this.K); this.sky = createNight(this.K); this.pos = this.body.pos; this.vel = V3(); this.to = V3(); this.end3 = V3(); this.dir = V3(0, 0, 1); this.look = V3(0, 0, 1); this.at = V3(); this.top3 = V3(); this.gust = { t: 0, k: 0, dir: V3() }; this.cord = { pos: V3(), radius: 1.5, alive: false, kind: 'prop', says: () => this.cord.alive ? RING : PLAIN }; /* the string he looks at while she wants a light: a shot rings it */ this.goalO = { pos: this.body.lantern.pos, text: '' };
    this.bag = this.target(this.body.lantern.pos, 3.1, 1); this.breast = this.target(V3(), 6.5, 0); this.plan = { goal: V3(), look: V3(), target: this.bag, first: true, only: true, hold: true }; this.side = V3(); this.hash = { t: -1, k: '', o: null };
    this.body.on('step', () => { if (this.state === 'gone') return; T1.copy(this.pos); T1.y -= 14; G.audio.play('settle', { pos: T1, gain: .9, rate: .7 }); G.fx.dust?.(T1, UP, 5, 5, DUST); this.near(.25, 90); });
    this.body.on('beat', o => { if (this.state === 'gone' || this.state === 'dead') return; G.audio.play('noct-beat', { pos: this.pos, gain: o?.rise ? 1 : 1.1 }); if (o?.rise) { this.near(.5, 140); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; T1.set(this.pos.x + Math.cos(a) * 24, this.pos.y - 15, this.pos.z + Math.sin(a) * 24); T2.set(Math.cos(a), .25, Math.sin(a)); G.fx.dust?.(T1, T2, 6, 3, DUST); } } else if (this.act === 'turn') this.wind(); });
    this.body.on('fold', o => { if (this.state === 'fight') G.audio.play('noct-fold', { pos: this.pos, gain: .7 + .12 * (o?.i || 0), rate: .9 + .09 * (o?.i || 0) }); }); this.body.on('clap', () => { if (this.state === 'fight') this.clap(); });
  }
  target(pos, radius, bag) { const self = this, o = { pos, vel: V3(), radius, alive: false, boss: true, kind: 'warden', weak: !!bag, says: () => self.bare ? bag ? FIRE : HER_LAMP : WAY[self.phase - 1] || NOT_YET, get instead() { return bag ? null : self.bag; }, flash: 0, armor: !bag, get hp() { return self.now?.hp ?? 1; }, get max() { return self.now?.max ?? 1; }, hit: (n, pt, dir, kind) => self.struck(o, n, pt, dir, kind), falter: s => self.falter(s) }; return o; }
  put(o, on) { if (o.alive === on) return; o.alive = on; const L = this.G.targets, i = L.indexOf(o); if (on) { if (i < 0) L.push(o); } else if (i >= 0) L.splice(i, 1); }
  near(k, r) { const G = this.G, d = this.pos.distanceTo(G.player.pos); if (!this.calm && d < r) G.player.shake(k * (1 - d / r)); }
  get calm() { return !!this.G.save.settings.reducedMotion; } get dim() { return !!this.G.save.settings.reducedFlash; }
  show(on) { super.show(on); this.body?.show(on && this.mode !== 'still'); }
  snd(n, gain = 1, rate = 1, pos = this.pos) { this.G.audio.play(n, { pos, gain, rate }); }
  // ---- set out ----
  place(level) {
    this.d = clamp(this.G.save.settings.difficulty ?? 1, 0, 2) | 0; this.hp3 = SECONDS.map((s, i) => this.part(s * [1.15, 1, 1][this.d], 3, { i, quiet: true })); this.now = this.hp3[0]; this.body.load(level); this.sky.load(level); this.mode = 'still'; this.body.show(false); this.vel.set(0, 0, 0); this.jump = 0; this.act = ''; this.actT = 0; this.seen = 0; this.waited = this.by = 0; this.bedO = null; this.wakeR = this.wakeR ?? level.warden.r; this.ofLevel = level; level.warden.r = 0; // nobody wakes her by passing under the arch: see sleep()
    this.restT = 2.5; this.turnN = 0; this.round = 1; this.firm2 = 0; this.dark = 0; this.shadeT = 0; this.sinceOpen = 0; this.open = false; this.openT = 0; this.floor = 0; this.missed = 0; this.dartN = 0; this.hitIn = false; this.hurtT = 0; this.shedT = 0; this.stuckT = 0; this.again = false; this.light = null; this.fed = 0; this.lampT = 2; this.gust.t = 0; this.line = null; this.ringT = 0; this.alt = LOW; this.quietT = 0; this.stage = ''; this.previewed = false; this.lit0 = false;
  }
  get soft() { return clamp(1.2 - .2 * (this.fell || 0), .4, 1); } // whoever goes dark before her again and again is struck more softly each time
  reset() { this.fell = /^(enter|fight|dying)$/.test(this.state) ? (this.fell || 0) + 1 : 0; if (this.ofLevel) { this.ofLevel.warden.r = this.wakeR; this.ofLevel = null; } this.wakeR = undefined; super.reset(); this.body.reset(); this.sky.reset(); }
  clean() { const G = this.G; if (this.line) { this.line.dead = true; this.line = null; } this.put(this.bag, false); this.put(this.breast, false); this.gust.t = 0; if (this.dodgeF && G.bot?.dodge === this.dodgeF) G.bot.dodge = undefined; }
  get health() { if (this.state === 'dying' || this.state === 'dead') return 0; let a = 0, b = 0; for (const p of this.parts) { a += Math.max(0, p.hp); b += p.max; } return b ? a / b : 1; }
  get goal() { this.goalO.text = this.words(); return this.goalO; } // the mark on the glass points at her lantern: the sign of where she is, whichever way one looks
  // The hill she is, for the mark: just above it
  get bed() { const H = this.body.home?.pos; if (!H) return null; if (!this.bedO) { this.bedO = V3(H.x, 0, H.z); const h = this.G.world.raycast(T1.set(H.x, 90, H.z), DOWN, 110, 0); this.bedO.y = h < 0 ? H.y + 12 : 90 - h + 5; } return this.bedO; }
  // What there is to do, in every moment of it
  words() {
    if (this.state === 'dying') return this.mode === 'lit' ? 'Stay with her while it catches' : 'Go to her. She holds out her lantern'; if (this.state !== 'fight') return 'Give her room to rise'; if (this.open) return 'Her lantern hangs bare. Shoot it'; if (this.phase === 1) return 'Lead her into the blue shade'; if (this.phase === 2) return this.mode === 'stuck' ? 'Her lantern hangs bare. Shoot it' : 'Step aside when she folds';
    if (/^(drawn|settle|read)$/.test(this.mode)) return 'She has seen a light. Let her come to it'; const G = this.G, w = (G.weapons.alts || []).find(a => a.id === 'lamp'); if (!w?.unlocked || !(w.ammo > 0)) return 'Shoot a string. She reads by its glow'; return 'Leave her a lamp to read by. ' + (G.input.touch.active ? 'The lantern button sets one' : G.input.device === 'pad' ? 'Down on the D-pad sets one' : bound(G.save.settings, 'drop') + ' sets one');
  }
  // Her lantern can be hurt now. Not once this part of her is spent, though the lantern closes a step later
  get bare() { return this.open && this.state === 'fight' && !this.now?.done; }
  hull() { return this.bare ? HER_LAMP : WAY[this.phase - 1] || NOT_YET; }
  solid(p, r, v) { if (this.state === 'dying' || this.state === 'dead' || this.mode === 'still') return; this.body.solid(p, r, v); }
  // Tells last a quarter longer for the gentle and the unhurried
  get tf() { return [1.25, 1, .9][this.d] * (this.G.pace.time < .8 ? 1.2 : 1); }
  get cr() { return this.G.pace.cruise || 1; }

  // ---- waking ----
  // The hill of the place lies there until nobody looks (or until it moves). Then it is her
  lie() { if (this.mode === 'hill') return; this.mode = 'hill'; this.body.show(true); this.body.pose('hill'); }
  sleep(dt) {
    const G = this.G, D = G.director, P = G.player, H = this.body.home.pos; if (this.jump) return; if (this.mode === 'still' && G.world.sd(H.x, H.y, H.z) > 0) this.lie(); /* her rock is gone already: she has been awake once */
    if (D.phase !== 'gate' || D.atDoors || !(this.sky.e < 9.8)) return; /* the heart is whole when the shadows have come to rest */ T1.copy(H).y += 12; const d = P.pos.distanceTo(T1); T2.subVectors(T1, P.pos).multiplyScalar(1 / Math.max(d, 1)); const front = T2.dot(P.fwd); if (this.mode === 'still' && (front < .3 || d > 240)) this.lie();
    if (!P.alive || d > WAKE || P.pos.z > 74 || P.pos.y < -8) return; this.waited += dt; this.by = d < CLOSE[0] ? this.by + dt : 0; if (front > .80 && (d < 40 || G.world.clear(P.pos, T1, -9))) this.seen += dt; if (this.seen > LOOK || this.waited > PATIENCE || this.by > CLOSE[1]) { this.lie(); this.ofLevel.warden.r = 1e4; }
  }
  resume(n) { if (this.state !== 'sleep') return; this.jump = clamp(n, 1, 3); this.mode = 'up'; this.body.show(true); this.body.pose('hill'); const H = this.body.home.pos; if (this.G.world.sd(H.x, H.y, H.z) < 0) this.body.pose('rise'); /* the sheets of the place and the rock under them have gone with her */ this.body.pose('fly'); this.pos.set(MID[0], 62, MID[1]); this.body.aim(T1.set(-.5, 0, 1).normalize()); if (this.ofLevel) this.ofLevel.warden.r = 1e4; }
  begin() { if (this.state !== 'sleep') return; if (this.ofLevel) this.ofLevel.warden.r = this.wakeR; this.state = 'enter'; this.t = 0; this.phase = 1; this.loops = [this.G.audio.loop?.('noct-read', { pos: this.pos, gain: .5 })]; this.enter(); }
  enter() {
    const s = this.seq, n = this.jump; if (n > 1) { this.jump = 0; for (let i = 0; i < n - 1; i++) { const p = this.hp3[i]; p.hp = 0; p.done = true; } this.now = this.hp3[n - 1]; this.phase = n - 1; this.snd('noct-call'); s.at(.6, () => { this.fight(); if (n === 2) { this.sky.go(4.6, 1); this.second(); } else { this.sky.go(.4, 0); this.third(); } }); return; }
    this.lie(); this.mode = 'rise'; this.body.pose('rise'); this.snd('noct-wake', 1.2); s.at(.45, () => this.snd('paper-tear', .8, .55)); s.at(.9, () => this.snd('noct-slack', 1, .8)); s.at(3.6, () => this.snd('noct-call')); s.at(5.05, () => { this.fight(); this.first(); });
  }
  fight() { this.state = 'fight'; this.fightT = this.T; this.touchT = 0; this.put(this.bag, true); this.put(this.breast, true); this.G.bot && (this.G.bot.dodge = this.dodgeF ||= mv => this.aside(mv)); }
  setPhase(n) { if (n <= this.phase) return; this.phase = n; this.phaseT = 0; const G = this.G; G.events.emit('warden-phase', { phase: n }); G.weapons.clearShots?.(); this.body.staff.clear(); this.supply(true); }
  first() { this.phaseT = 0; this.go('dance'); this.sinceOpen = 0; this.sky.go(4.5, 30); this.lower(); }
  go(m) { this.mode = m; this.modeT = 0; if (m === 'climb') this.sunned = false; }

  // ---- being struck ----
  struck(o, n, pt, dir, kind) {
    const p = this.now, G = this.G; if (this.state !== 'fight' || !p || p.done) return 'absorb'; const h = this.hash; if (h.t === G.time && h.k === kind && h.o !== o && !/^(pulse|shot)$/.test(kind || '')) return this.open ? 'hurt' : 'absorb'; h.t = G.time; h.k = kind; h.o = o; /* one blast counts once */
    this.touchT = this.T; const bare = o === this.bag && this.open, was = p.hp; p.hp -= n * (bare ? BARE : o === this.bag ? FOLDED : SKIN); if (bare) { this.hitIn = true; if (p.hp < this.floor && this.floor > 0) { p.hp = Math.max(p.hp, this.floor - .1); this.enough(); } } this.body.shiver(bare ? .35 : .12); if (bare && this.shedT <= 0) { this.shedT = .5; this.body.shed(2, T1.copy(o.pos).setY(o.pos.y + 6)); }
    if (this.hurtT <= 0) { this.hurtT = bare ? .55 : 1.1; this.snd('paper-tear', bare ? .42 : .2, bare ? 1.1 : 1.5, o.pos); } if (p.hp <= 0 && was > 0) { p.hp = 0; p.done = true; p.pos.copy(o.pos); p.broke = true; return 'dead'; } return bare ? 'hurt' : 'armor';
  }
  get alone() { return this.T - Math.max(this.touchT || 0, this.fightT || 0) > IDLE; }
  let_be() { const p = this.now; if (!p || p.done) return; p.hp = 0; p.done = true; this.now = this.hp3.find(q => !q.done) || p; }
  lower() { const p = this.now, f = p.hp - p.max * SHARE[p.i]; this.floor = f < p.max * .06 ? 0 : f; this.hitIn = false; }
  // She has lost as much as one opening may cost her: she gathers herself early
  enough() { this.floor = 0; this.open = false; this.shutT = 1; if (this.mode === 'slack') this.openT = Math.min(this.openT, .25); else if (this.mode === 'stuck') this.stuckT = Math.min(this.stuckT, .3); else if (this.mode === 'read') this.openT = Math.min(this.openT, .3); }
  partDead() { const p = this.hp3.find(q => !q.done); if (!p) return this.die(); this.now = p; this.lower(); if (p.i === 0 || this.phase === 3) { if (this.phase === 3) this.G.weapons.clearShots?.(); return; } if (this.phase === 1) this.second(); else this.third(); }

  // ---- how she flies ----
  // Towards `to`, with weight; keeps off rock. The way she looks is given in this.look
  steer(to, most, dt, ease = 1.5, bank = 1) {
    const v = most * this.cr; T1.subVectors(to, this.pos); const d = T1.length(); T1.multiplyScalar(v * Math.min(1, d / (v * .8)) / Math.max(d, .01)); this.vel.lerp(T1, 1 - Math.exp(-ease * dt)); const s = this.G.world.sd(this.pos.x, this.pos.y, this.pos.z); if (s < 17 && s > -30) { this.G.world.normal(this.pos, T2); this.vel.addScaledVector(T2, (17 - s) * 2.2 * dt); }
    if (bank && this.phase && !(this.mode === 'stalk' && this.restT <= 0)) { T2.subVectors(this.pos, this.G.player.pos); const q = T2.length(); if (q < 36) { T2.y = this.pos.y > TOP ? 0 : Math.max(T2.y, 4) + 6; /* and not up out of sight either */ this.vel.addScaledVector(T2.normalize(), (36 - q) * 5 * dt * this.cr); } } /* over the ship, and not through it */
    if (this.phase && this.pos.y > TOP) this.vel.y = Math.min(this.vel.y, (TOP + 5 - this.pos.y) * 1.5); this.pos.addScaledVector(this.vel, dt); T3.copy(this.look).setY(this.look.y * .5).normalize(); QI.copy(this.body.quat).conjugate(); T4.copy(this.vel).applyQuaternion(QI); this.body.aim(T3, clamp(-T4.x * .014 * bank, -.38, .38), dt, this.heavy(T3, 1.9, 1.45));
  }
  // so large a thing does not whirl round: never more than w radians a second
  heavy(dir, rate, w) { T4.set(0, 0, 1).applyQuaternion(this.body.quat); return Math.min(rate, w / Math.max(.01, Math.acos(clamp(T4.dot(dir), -1, 1)))); }
  face(k = 1) { T1.subVectors(this.G.player.pos, this.pos).normalize(); T2.copy(this.vel).multiplyScalar(1 / 34); return this.look.copy(T1).multiplyScalar(k).addScaledVector(T2, 1 - k * .5).normalize(); }
  // A place on the ring round the ship. She runs round it once in twenty seconds and turns back before she is out of the picture: whoever follows her with his eyes is turned round, whoever does not has her cross his nose
  ring(dt, D = 46) {
    const P = this.G.player, f = P.fwd, now = Math.atan2(this.pos.x - P.pos.x, this.pos.z - P.pos.z), nose = Math.hypot(f.x, f.z) > .2 ? Math.atan2(f.x, f.z) : now, off = wrap(now - nose); if (off * this.round > .70) this.round = -this.round; this.off = off; const a = now + this.round * (Math.abs(off) > 1 ? .8 : .52), o = this.to.set(P.pos.x + Math.sin(a) * D, 0, P.pos.z + Math.cos(a) * D); return this.keep(o);
  }
  // into the round place where she has room for her wings
  keep(o) { let x = (o.x - MID[0]) / REACH[0], z = (o.z - MID[1]) / REACH[1]; const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; } o.x = MID[0] + x * REACH[0]; o.z = MID[1] + z * REACH[1]; return o; }
  get quick() { return Math.abs(this.off || 0) > 1 ? 36 : 25; }
  dusky(p) { return this.G.open.sunAt(p) < .42; }

  // ---- every step ----
  tick(dt) {
    const G = this.G, B = this.body, P = G.player, reads = this.state === 'fight' && this.phase === 3 && !this.open && !/^(drawn|settle|read)$/.test(this.mode), cord = reads ? G.strings?.aimed(P.pos, P.fwd, this.cord.pos) ?? -1 : -1; this.cord.alive = cord >= 0 && !this.sky.dry(cord); this.modeT = (this.modeT || 0) + dt; this.actT += dt; this.hurtT -= dt; this.shedT -= dt; this.shutT = Math.max(0, (this.shutT || 0) - dt); this.sky.update(dt); if (this.state === 'sleep') this.sleep(dt); else if (this.state === 'fight') { if (this.phase === 1) this.one(dt); else if (this.phase === 2) this.two(dt); else this.three(dt); this.blow(dt); } else if (this.state === 'dying') this.farewell(dt); else if (this.state === 'enter' && this.mode === 'up') this.steer(this.keep(this.to.set(MID[0], 0, MID[1])).setY(62), 12, dt);
    B.update(dt); this.breast.pos.set(0, 0, -5).applyQuaternion(B.quat).add(B.pos); for (const o of [this.bag, this.breast]) { if (!o.was) o.was = V3().copy(o.pos); T1.subVectors(o.pos, o.was).multiplyScalar(1 / Math.max(dt, 1e-3)); if (T1.lengthSq() < 9e3) o.vel.lerp(T1, Math.min(1, dt * 9)); o.was.copy(o.pos); }
    if (this.state === 'fight') { const bare = B.lantern.bare > .6 && this.openT > 0 && !(this.shutT > 0); if (bare && !this.open) this.lower(); if (bare !== this.open || bare === this.breast.alive) this.put(this.breast, !bare); /* paper is thin: while the lantern hangs bare, light goes through her and finds it from behind as well */ this.open = bare; this.sinceOpen = bare ? 0 : this.sinceOpen + dt; } else this.open = false; if (B.staff.on && this.state === 'fight') this.notes(dt);
  }

  // ---- the first part: over the blue river ----
  one(dt) {
    const G = this.G, P = G.player, B = this.body, S = this.sky; this.firm2 -= dt; this.shadeT = P.alive && !(G.twists?.current?.lit ?? this.G.open.sunAt(P.pos) > .5) ? this.shadeT + dt : 0;
    if (this.phaseT > LATE && this.alone && this.mode === 'dance' && !this.act) { this.let_be(); return this.second(); }
    if (this.mode === 'slack') { this.openT -= dt; this.to.copy(this.pos).addScaledVector(this.vel, .4); this.to.y = Math.max(this.pos.y - 3, LOW - 4); this.steer(this.to, 5, dt, .9); this.face(.8); if (this.openT <= 0) this.gather(); return; }
    this.ring(dt); const seek = this.firm2 <= 0 && this.previewed && this.shadeT > .5, u = this.to; let y = clamp(P.pos.y + 10, LOW + 4, HIGH - 6) + 4 * Math.sin(this.T * .7), top = S.top(u.x, u.z);
    if (seek && !this.act) { /* whoever has gone into the shade is looked for there */ T3.subVectors(this.pos, P.pos).setY(0); const l = T3.length() || 1; u.copy(P.pos).addScaledVector(T3, Math.min(1, 30 / l)); this.keep(u); for (let i = 0; i < 6 && S.top(u.x, u.z) < LOW + 3; i++) u.x -= 6; top = S.top(u.x, u.z); y = top > 0 ? clamp(P.pos.y + 6, LOW, Math.max(LOW, top - 9)) : y; } else if (top > 0 && !S.clouding) y = Math.max(y, Math.min(TOP, top + 9)); // she knows where the light ends, and stays above it
    u.y = y; this.steer(u, seek ? 30 : this.quick, dt, 1.5); this.face(.55);
    // slack wherever the sun does not reach her
    this.dark = this.dusky(B.pos) ? this.dark + dt : 0; if (this.dark > .45 && (this.firm2 <= 0 || S.clouding) && this.previewed && !/^(lines|turn)$/.test(this.act)) return this.sag();
    if (this.sinceOpen > CLOUD[0] && !S.clouding && !this.act) { S.cloud(this.pos, CLOUD[1]); this.sinceOpen = CLOUD[0] - 14; }
    // before anything else one wing dips into the river and goes limp
    if (!this.previewed) { if (this.modeT > .9 && !this.act) { this.act = 'dip'; this.actT = 0; T1.set(1, 0, 0).applyQuaternion(B.quat); const c = MID[0] - 31 - this.pos.x; B.pose('dip', { side: T1.x * c > 0 ? 1 : -1 }); this.snd('noct-slack', .7, 1.25); } if (this.act === 'dip' && this.actT > 3.4) { this.previewed = true; this.act = ''; this.restT = 1; } return; }
    this.acts(dt, true, seek);
  }
  sag() { this.mode = 'slack'; this.modeT = 0; this.act = ''; this.openT = SAG + 1.2; this.dark = 0; this.body.pose('slack'); this.snd('noct-slack', 1.2); this.G.weapons.clearShots?.(); }
  gather() { this.go('dance'); this.openT = 0; this.firm2 = FIRM; this.body.pose('fly', { quick: 1 }); this.snd('noct-beat', .8, 1.2); this.restT = Math.max(this.restT, 1.4); this.shadeT = 0; }

  // ---- what she does: one thing at a time ----
  acts(dt, lines, wait) {
    const P = this.G.player, B = this.body; if (this.act === 'lines') { if (this.actT > this.actS) this.after(); return; } if (this.act === 'turn') { if (this.actT > 3.0) this.after(1.2); return; } if (this.act) return; this.restT -= dt; if (this.restT > 0 || wait || !P.alive || G_far(this)) return; const n = this.turnN++;
    if (lines && n % 3 !== 2) this.startLines(); else this.startTurn();
  }
  after(k = 1) { this.act = ''; this.restT = [3.2, 2.1, 1.3][this.d] * k; }
  startLines() {
    const B = this.body, P = this.G.player, tell = 1.4 * this.tf; this.act = 'lines'; this.actT = 0; B.pose('lines'); B.feeler(1, T1); B.feeler(-1, T2); T1.add(T2).multiplyScalar(.5); T3.set(1, 0, 0).applyQuaternion(this.body.quat); T4.set(0, 1, 0).applyQuaternion(this.body.quat); T3.addScaledVector(T4, (this.r() - .5) * .7).normalize(); T2.copy(P.pos).addScaledVector(P.vel, .35).sub(T1); T4.crossVectors(T2, T3).normalize(); if (T4.y > 0) T4.negate(); T2.addScaledVector(T4, 2.3); /* the staff runs away under the ship, so that one sees five lines and not their edge */ const total = B.staff.start({ from: T1, dir: T2, side: T3, gap: 7, len: 120, tell, speed: 40 * this.cr, step: 14, color: INK }); this.actS = this.d ? tell + (this.d === 2 ? 1.6 : 2.4) : total; this.noteT = 0; this.snd('noct-lines', 1, 1 / this.tf);
  }
  notes(dt) { const P = this.G.player; this.noteT = (this.noteT || 0) - dt; if (this.noteT <= 0 && P.alive && this.body.staff.hit(P.pos, 1.5)) { this.noteT = 1.1; P.hurt(12 * this.dmgK * this.soft, T1.copy(this.pos).clone(), 'shot'); P.vel.addScaledVector(this.body.staff.dir, 7); this.G.fx.burst?.(P.pos, INK, 12, 12); } }
  startTurn() { this.act = 'turn'; this.actT = 0; this.body.pose('turn'); this.snd('noct-fold', .9, .62); }
  // The page is turned: one beat, a wall of wind. Behind anything solid it is still, and who puts his nose into it and gives fire stays where he is
  wind() {
    const G = this.G, P = G.player, g = this.gust; T1.subVectors(P.pos, this.pos); const d = T1.length(); T1.multiplyScalar(1 / Math.max(d, 1)); T2.set(0, 0, 1).applyQuaternion(this.body.quat); g.dir.copy(T1); g.t = .5; g.k = T1.dot(T2) > 0 ? smooth(125, 70, d) : 0; T3.copy(P.pos).addScaledVector(T1, -3); if (!G.world.clear(this.pos, T3, -.6)) g.k = 0;
    this.snd('dust-wall', .9, 1.1); this.body.shed(9); if (!this.dim) G.gfx.wave?.(this.pos, new THREE.Color(.5, .42, .36), { speed: 70, life: 1.5, strength: .35, wide: 8 }); for (let i = 0; i < 9; i++) { T3.copy(this.pos).addScaledVector(T1, 12 + i * 8); T3.x += (this.r() - .5) * 26; T3.y += (this.r() - .5) * 18 - 8; T3.z += (this.r() - .5) * 26; G.fx.dust?.(T3, T1, 6, 2, DUST); }
  }
  blow(dt) { const g = this.gust, P = this.G.player; if (g.t <= 0) return; g.t -= dt; const into = P.boosting ? smooth(.35, .85, -P.fwd.dot(g.dir)) : 0; P.vel.addScaledVector(g.dir, 118 * g.k * (1 - .8 * into) * Math.min(dt, .05)); if (!this.calm && g.k > .3) P.shake(.6 * dt); }

  // ---- the second part: the last light climbs, and she after it ----
  second() { const G = this.G; this.setPhase(2); this.act = ''; this.openT = 0; if (this.mode === 'slack') this.body.pose('fly', { quick: 1 }); this.go('truce'); this.lower(); this.snd('noct-call', 1.1); this.sky.go(4.5, Math.max(1, TRUCE * .8)); this.sky.climb(true); this.dartN = 0; this.missed = 0; this.dartT = 0; this.restT = 3; this.alt = 0; G.words?.say?.('climb', { while: () => this.phase === 2 && this.state === 'fight' }); }
  two(dt) {
    const G = this.G, P = G.player, B = this.body, S = this.sky; this.dartT -= dt; if (this.mode !== 'truce') this.dusk = (this.dusk || 0) + dt;
    if (this.mode === 'truce') { this.dusk = 0; this.ring(dt); this.up(dt); this.steer(this.to, this.quick, dt, 1.2); this.face(.45); if (this.modeT > TRUCE) { this.go('climb'); this.dark = 0; S.go(0, CLIMB); this.dartT = 0; } return; }
    const over = this.dusk > CLIMB; if (over && !/^(fold|dart|stuck)$/.test(this.mode)) return this.third();
    if (this.mode === 'climb') { this.ring(dt); this.up(dt); this.steer(this.to, this.quick, dt, 1.3); this.face(.55); if (this.dusky(B.pos)) this.dark += dt; else { this.dark = 0; if (this.modeT > .4) this.sunned = true; } /* first she has to be up in the light again */ if (this.dartN < DARTS && this.dartT <= 0 && !this.act && P.alive && (this.sunned && this.dark > .35 || this.modeT > 9.5) && !G_far(this)) return this.fold(); this.acts(dt, false, this.dartN < DARTS && (this.dartT < 3.5 || this.modeT > 4)); }
    else if (this.mode === 'fold') this.folding(dt); else if (this.mode === 'dart') this.diving(dt);
    else if (this.mode === 'stuck') { T1.subVectors(P.pos, this.pos); T2.crossVectors(UP, this.dir).normalize(); T3.crossVectors(this.dir, T2); let w = Math.atan2(T1.dot(T2), -T1.dot(T3)); if (Math.abs(w) > 2.6) w = this.lay * 2.1; else this.lay = w < 0 ? -1 : 1; this.tilt = damp(this.tilt, clamp(w, -2.1, 2.1), this.modeT < 1.6 ? 3.2 * smooth(0, .7, this.modeT) : 1.4, dt); B.aim(this.dir, this.tilt); /* it leans over to whoever is there. The lantern has slid to the very end of the paper, which stands up in the air: whoever flew straight on has it before his eyes, and so has everybody else */ this.openT = this.stuckT -= dt; if (this.stuckT <= 0) { if (!this.hitIn) this.missed++; this.openT = 0; B.pose('unfold'); this.snd('noct-fold', .8, .8); this.go('loose'); this.again = this.d === 2 && !this.twice; this.twice = this.again; } }
    else if (this.mode === 'loose') { this.to.copy(this.pos); this.to.y += 30; T1.subVectors(this.pos, P.pos).setY(0).normalize(); this.to.addScaledVector(T1, 24); /* up and away from the ship: she opens a hundred metres of wing */ this.look.copy(this.dir).setY(0).setY(.35).normalize(); this.steer(this.to, 24, dt, 1.6); if (this.modeT > 1.5) { this.alt = 0; if (this.again && P.alive && !over) this.fold(true); else { this.go('climb'); this.dark = 0; this.restT = 1.2; } } }
  }
  // She keeps a little above the line, and it is quicker than she is
  up() { const u = this.to, S = this.sky; for (let i = 0; i < 7 && S.top(u.x, u.z) > 0 && u.x < 127; i++) u.x += 5; const l = S.line(u.x, u.z); if (!this.alt) this.alt = clamp(Math.max(l + 11, LOW + 2), LOW, TOP); u.y = this.alt + 2 * Math.sin(this.T * .8); return u; }
  fold(quick) {
    const B = this.body; if (!quick) { this.dartN++; this.twice = false; } this.go('fold'); this.act = ''; this.graze = !!quick; this.dark = 0; this.dartT = 8; this.foldS = 1.5 * Math.max(1, this.tf); B.pose('fold'); this.snd('noct-dart', .9, 1 / Math.max(1, this.tf)); this.aimDart(); const L = this.line = this.K.beams.add({ a: this.pos, b: this.end3, r: .5, tell: 9, fire: 0, dmg: 0, color: RED, light: 0 }); if (L) L.t = 2; this.ringT = 0;
  }
  // From her through the ship and on into the wood. Never flatter than that she can stand in it
  aimDart() {
    const G = this.G, P = G.player; T1.copy(P.pos).addScaledVector(P.vel, clamp(P.pos.distanceTo(this.pos) / (DIVE * this.cr), 0, 1.5) * [.25, .5, .7][this.d]); this.dir.subVectors(T1, this.pos).normalize(); if (this.dir.y > -.42) { const f = Math.hypot(this.dir.x, this.dir.z) || 1, k = .9075 / f; this.dir.set(this.dir.x * k, -.42, this.dir.z * k); }
    let h = -1; for (let i = 0; i < 5; i++) { h = G.world.raycast(this.pos, this.dir, 118, 0); if (h > 0) break; /* nothing there but dunes, far below: steeper then */ const y = Math.max(-.97, this.dir.y - .13), f = Math.hypot(this.dir.x, this.dir.z) || 1, k = Math.sqrt(1 - y * y) / f; this.dir.set(this.dir.x * k, y, this.dir.z * k); } this.hits = h > 0; this.end3.copy(this.pos).addScaledVector(this.dir, h > 0 ? h : 100);
  }
  folding(dt) {
    const k = this.modeT / this.foldS, L = this.line, G = this.G; this.vel.multiplyScalar(Math.exp(-3 * dt)); this.pos.addScaledVector(this.vel, dt); this.pos.y += (k < .7 ? 3 : -2) * dt; if (this.foldS - this.modeT > .5) this.aimDart(); this.look.copy(this.dir); this.body.aim(this.dir, 0, dt, this.heavy(this.dir, 3.4 + 5 * smooth(.6, 1, k), 2.8)); if (L && !L.dead) { this.body.nose(L.a); L.a.lerp(this.pos, .5); L.b.copy(this.end3); L.t = 2 + 6 * k; }
    if ((this.ringT -= dt) < 0 && this.hits) { this.ringT = .35; G.fx.ring?.(this.end3, UP, RED, 5 + 4 * (1 - k), .4); } if (this.modeT >= this.foldS) { this.go('dart'); this.body.pose('dart'); this.body.aim(this.dir); if (L) { L.dead = true; this.line = null; } this.ran = false; this.vel.copy(this.dir).multiplyScalar(DIVE * this.cr); this.snd('noct-dart', 1.2, 1.5); this.near(.2, 120); }
  }
  diving(dt) {
    const G = this.G, P = G.player, B = this.body, v = DIVE * this.cr * smooth(-.12, .22, this.modeT); this.pos.addScaledVector(this.dir, v * dt); this.vel.copy(this.dir).multiplyScalar(v); this.body.aim(this.dir, 0, dt, 8); if (!this.ran && P.alive) { T1.subVectors(P.pos, this.pos).applyQuaternion(QI.copy(B.quat).conjugate()); if (T1.z > -30 && T1.z < 30 && Math.abs(T1.y) < 3.4 && Math.abs(T1.x) < 1.6 + (29 - T1.z) * .20) { this.ran = true; P.hurt(26 * this.dmgK * this.soft, this.pos.clone(), 'ram'); T2.set(Math.sign(T1.x) || 1, .5, 0).applyQuaternion(B.quat); P.vel.addScaledVector(T2, 26); } }
    const left = T1.subVectors(this.end3, this.pos).dot(this.dir); if (this.graze || !this.hits) { if (left < 40) { this.graze = false; B.pose('unfold'); this.snd('noct-beat', 1.1, 1.1); this.dir.y = 0; this.dir.normalize(); this.vel.y *= .3; this.again = false; this.go('loose'); } return; }
    if (left < 26.5) { this.pos.copy(this.end3).addScaledVector(this.dir, -26.5); this.vel.set(0, 0, 0); this.go('stuck'); this.tilt = 0; T2.set(1, 0, 0).applyQuaternion(B.quat); this.lay = T1.subVectors(P.pos, this.pos).dot(T2) > 0 ? 1 : -1; this.stuckT = this.missed >= 2 ? 6 : [5, 4.5, 4][this.d]; this.openT = this.stuckT; B.pose('stuck'); this.hitIn = false; this.snd('wood-ring', 1.3); this.near(.7, 110); G.fx.dust?.(this.end3, UP, 6, 6, DUST); G.fx.impact?.(this.end3, UP, 'rock', .8); G.gfx.shock?.(this.end3, 40, .03, .7); B.shed(6); }
  }

  // ---- the third part: night, and she wants something to read by ----
  third() {
    const G = this.G; this.setPhase(3); if (this.alone && this.now === this.hp3[1]) this.let_be(); this.act = ''; this.openT = 0; if (this.line) { this.line.dead = true; this.line = null; } this.sky.catch_(); this.body.pose('fly'); this.go('gloom'); this.lower(); this.snd('noct-call', 1); this.sky.go(-6, this.sky.e > 1.5 ? 7 : this.dim ? 2.4 : 3.8); this.light = null; this.fed = 0; this.restT = 2; this.sang = false; this.sinceOpen = 0; G.words?.say?.('night', { while: () => this.phase === 3 && this.state === 'fight' });
  }
  three(dt) {
    const G = this.G, P = G.player, B = this.body, S = this.sky; this.fed -= dt;
    if (this.mode === 'gloom') { this.ring(dt); this.to.y = 60; this.steer(this.to, 18, dt, 1); this.face(.4); if (S.night && !this.sang) { this.sang = true; S.hunt(true); this.flare(); this.modeT = 0; } if (this.sang && this.modeT > .7) { this.light = S.best(this.pos, P.pos) || this.light; if (this.light || this.modeT > 3) this.go(this.light ? 'drawn' : 'stalk'); } return; }
    // whatever shines and is not the ship
    const near = this.mode === 'book' || this.mode === 'stalk' && this.act !== 'lines' && this.restT <= 0; /* with one page read she looks round for the ship first; but what is lit while she comes for it is always the better light */ if ((this.fed <= 0 || near) && !/^(read|settle|drawn|clap)$/.test(this.mode)) { const l = S.best(this.pos, P.pos, this.fed <= 0 ? 1e9 : this.modeT + .1); if (l) { this.light = l; if (this.mode === 'book') B.pose('fly'); this.act = ''; this.go('drawn'); this.snd('noct-call', .8, 1.15); } }
    if (this.mode === 'drawn') this.drawn(dt); else if (this.mode === 'settle' || this.mode === 'read') this.reading(dt); else if (this.mode === 'stalk') this.stalk(dt); else if (this.mode === 'book') this.closing(dt); else if (this.mode === 'clap') { this.vel.multiplyScalar(Math.exp(-2 * dt)); this.steer(this.to.copy(this.pos), 6, dt); if (this.modeT > 1.5) { this.go('stalk'); this.restT = [4.5, 3, 2][this.d]; } }
  }
  flare() { const S = this.sky, i = S.nearest(this.pos); this.snd('sun-in', .5, .7); S.sing(i, this.pos); }
  // She sees a light: over there, legs first
  drawn(dt) {
    const l = this.light, S = this.sky; if (!S.alive(l)) { this.light = null; this.go('stalk'); return; } this.at.copy(l.pos); if (l.kind === 'lamp') this.at.y += .8; if (this.modeT < .05 || !this.perch) this.perch = this.seat(this.at, l.kind === 'string'); T1.subVectors(this.at, this.pos).setY(0).normalize(); this.to.copy(this.top3); this.look.copy(T1).setY(-.1).normalize(); this.steer(this.to, 38, dt, 2); if (this.pos.distanceTo(this.to) < 9 || this.modeT > 7) { this.perch = null; this.go('settle'); this.body.pose('settle', { at: this.at }); this.snd('moth-land', 1); this.openT = READ + 1.6; }
  }
  // Where she has room to stand round it, on the side she comes from
  seat(p, string) {
    const W = this.G.world; if (string) { this.top3.set(this.pos.x < -4 ? -21 : 21, p.y + 5, p.z); return true; } let bs = -1e9; T1.subVectors(this.pos, p).setY(0); const a0 = Math.atan2(T1.x, T1.z), h = W.raycast(p, DOWN, 30, 0), y = h >= 0 && h < 22 ? 14 - Math.min(8, h * .4) : 6; for (let i = 0; i < 9; i++) { const a = a0 + (i % 2 ? 1 : -1) * (i + 1 >> 1) * .7; T2.set(p.x + Math.sin(a) * 12, p.y + y, p.z + Math.cos(a) * 12); const s = Math.min(24, W.sd(T2.x, T2.y, T2.z)) - i * 1.4 - (Math.abs(T2.x) < 18 && T2.z < 74 ? 14 : 0); if (s > bs) { bs = s; this.top3.copy(T2); } } return true;
  }
  reading(dt) { this.steer(this.top3, 10, dt, 2.2, 0); this.openT -= dt; if (this.mode === 'settle' && this.modeT > 2) { this.mode = 'read'; this.snd('noct-read', .6); } if (this.light?.kind === 'lamp' && this.light.ref) this.light.ref.age = Math.max(this.light.ref.age, 1); if (this.openT <= 0) { this.sky.read(this.light); this.light = null; if (this.alone) { const p = this.now; p.hp = Math.max(0, p.hp - p.max * CALMED); if (p.hp < p.max * .02) { this.let_be(); if (this.hp3.every(q => q.done)) return this.die(); } } this.body.pose('fly'); this.snd('noct-beat', .8, 1.05); this.go('stalk'); this.fed = [7, 8, 9][this.d]; this.restT = [2.5, 1.6, .9][this.d]; this.sinceOpen = 0; } }
  // Yours is the only one left
  stalk(dt) {
    const G = this.G, P = G.player; if (this.sinceOpen > FLARE && this.fed <= 0) { this.sinceOpen = FLARE - 6; this.flare(); } if (this.act === 'lines') { this.ring(dt, 50); this.to.y = clamp(P.pos.y + 8, LOW, HIGH); this.steer(this.to, 16, dt); this.face(.8); if (this.actT > this.actS) this.after(); return; }
    this.restT -= dt; const d = this.pos.distanceTo(P.pos), far = G_far(this); if (this.restT > 0 || far || !P.alive) { this.ring(dt, 40); this.to.y = clamp(P.pos.y + 9, LOW - 6, HIGH); this.steer(this.to, this.quick, dt); this.face(.6); if (far) this.restT = Math.max(this.restT, .5); this.modeT = 0; return; }
    if (this.d === 2 && this.turnN % 3 === 2) { this.turnN++; this.startLines(); return; }
    T1.subVectors(this.pos, P.pos).setY(0).normalize(); this.to.copy(P.pos).addScaledVector(T1, 18); this.keep(this.to); /* whoever flies at her may not drive her out of her country, where no other light is near */ this.to.y += 2; /* level with the ship, breast to nose */ this.steer(this.to, 33, dt, 2.2); this.face(1); if (d < 28 && Math.abs(this.pos.y - P.pos.y) < 13 && T2.set(0, 0, 1).applyQuaternion(this.body.quat).dot(T1) > .8) { this.turnN++; this.go('book'); this.bookS = 1.8 * this.tf; this.body.pose('book'); this.snd('noct-close', 1.1, 1 / this.tf); } else if (this.modeT > 7) { this.modeT = 0; this.restT = 1.5; this.turnN++; if (this.d) this.startLines(); }
  }
  // Two printed walls stand left and right, a line of light in the fold. Out over the top, or back the way one came, or give her something better
  closing(dt) {
    const P = this.G.player; if (this.modeT < this.bookS - .6) { T1.subVectors(this.pos, P.pos).setY(0).normalize(); this.keep(this.to.copy(P.pos).addScaledVector(T1, 19)); this.to.y = lerp(this.pos.y, P.pos.y, .3); this.steer(this.to, 13, dt, 2, 0); this.face(1); } else { this.vel.multiplyScalar(Math.exp(-5 * dt)); this.pos.addScaledVector(this.vel, dt); } if (this.modeT > this.bookS) { this.go('clap'); this.body.pose('clap'); }
  }
  clap() { const G = this.G, P = G.player; this.near(.45, 80); T1.set(0, 0, 22).applyQuaternion(this.body.quat).add(this.pos); G.fx.dust?.(T1, UP, 5, 4, DUST); this.body.shed(8); T1.subVectors(P.pos, this.pos).applyQuaternion(QI.copy(this.body.quat).conjugate()); if (P.alive && T1.z > -4 && T1.z < 50 && T1.y > -30 && T1.y < 32 && Math.abs(T1.x) < 7 + T1.z * .75) { P.hurt(24 * this.dmgK * Math.min(this.soft, this.alone ? .4 : 1), this.pos.clone(), 'clap'); T2.set(0, .5, 1).applyQuaternion(this.body.quat); P.vel.addScaledVector(T2, 30); } }

  // ---- the end ----
  die() { if (this.state !== 'fight') return; this.state = 'dying'; this.t = 0; this.phaseT = 0; for (const p of this.parts) { this.disarm(p); p.hp = 0; } this.K.clear(); this.G.weapons.clearShots?.(); this.loops?.forEach(l => l?.stop?.(2.5)); this.loops = null; this.death(); }
  death() {
    const G = this.G, W = G.world, B = this.body; this.clean(); this.open = false; this.openT = 0; this.act = ''; B.staff.clear(); this.sky.hunt(false); this.light = null; if (this.sky.e > -5) this.sky.go(-6, 3.5); G.enemies.clear?.(); let bd = 1e9; const y0 = this.top3; y0.set(66, M.wood(66, -94) + B.stand, -94); for (const [x, z] of STAND) { const g = (a, b) => { const h = W.raycast(T1.set(a, 34, b), DOWN, 80, 0); return h < 0 ? -99 : 34 - h; }, y = g(x, z); if (y < -12 || Math.abs(g(x + 12, z) - y) > 6 || Math.abs(g(x - 12, z) - y) > 6) continue; const d = Math.hypot(x - this.pos.x, z - this.pos.z) + .4 * Math.hypot(x - G.player.pos.x, z - G.player.pos.z); if (d < bd) { bd = d; y0.set(x, y + B.stand, z); } }
    this.at.copy(this.pos); this.sinkS = clamp(this.pos.distanceTo(y0) / 13, 3.2, 5.5); this.go('sink'); this.snd('noct-call', .8, .8); B.pose(B.is === 'stuck' || B.is === 'dart' || B.is === 'fold' ? 'unfold' : 'fly'); this.lit0 = false;
  }
  farewell(dt) {
    const G = this.G, P = G.player, B = this.body, t = this.modeT; P.invuln = Math.max(P.invuln, .3); if (this.mode === 'sink') { const k = smooth(0, 1, t / this.sinkS); if (t > .5 && B.is !== 'sink' && B.is !== 'unfold') { B.pose('sink'); this.snd('noct-slack', .7, .8); } T1.lerpVectors(this.at, this.top3, k); T1.y += 3 * Math.sin(Math.PI * k); this.vel.subVectors(T1, this.pos).multiplyScalar(1 / Math.max(dt, .004)); this.pos.copy(T1); this.toward(dt, 1.1); if (t > this.sinkS + .25) { this.go('offer'); B.pose('offer'); this.snd('noct-fold', .5, .7); } return; }
    this.pos.copy(this.top3); if (this.mode === 'offer') { this.toward(dt, .8); if (t > 1.5 && (P.pos.distanceTo(B.lantern.pos) < 25 || t > 5.5)) this.kindle(); return; }
    // gold goes through a hundred metres of paper
    if (this.mode === 'lit' && t > 4.6) this.finish();
  }
  toward(dt, r) { T1.subVectors(this.G.player.pos, this.pos).setY(0); if (T1.lengthSq() < 4) return; this.body.aim(T1.normalize(), 0, dt, r); }
  // From your lamp to hers
  kindle() {
    const G = this.G, P = G.player, L = this.body.lantern; this.go('lit'); T1.copy(P.pos).addScaledVector(P.up, -.8); const d = T1.distanceTo(L.pos); T2.subVectors(L.pos, T1).normalize(); if (d < 90) { for (let i = 0; i < 12; i++) { T3.copy(T1).addScaledVector(T2, d * i / 12); G.fx.sparks?.(T3, T2, 3, { color: [1, .62, .24], speed: 7, spread: .25, life: 1.1, size: .06, grav: -.05 }); } G.fx.beam?.(T1, L.pos, GOLD, .12, .5); }
    this.body.light(1, 3.2); this.snd('noct-lit', 1.2, 1, L.pos); G.audio.play('cello-chord', { gain: .55 }); G.gfx.wave?.(L.pos, GOLD, { speed: 26, life: 5, strength: this.dim ? .25 : .7, wide: 10 }); G.words?.say?.('read'); this.lit0 = true; this.body.shed(6);
  }
  finish(pos = this.pos) { this.state = 'dead'; this.seq.clear(); this.K.clear(); this.clean(); this.G.events.emit('warden-dead', { pos: pos.clone() }); } // she stays where she is, and stays lit: from here on she is carried by wing.js

  // ---- the autopilot ----
  aside() {} // it is told where to be in bot()
  bot() {
    if (this.state !== 'fight' && this.state !== 'enter') return null; const G = this.G, P = G.player, o = this.plan, g = o.goal, B = this.body; o.hold = true; o.target = this.bag.alive ? this.bag : null; T1.subVectors(P.pos, this.pos); const d = T1.length() || 1; T1.multiplyScalar(1 / d); // T1: from her to the ship
    // round her at forty metres, on the side where there is room
    T2.set(-T1.z, 0, T1.x).normalize(); if ((this.sideT = (this.sideT || 0) - G.dt) < 0) { this.sideT = 3; T3.copy(P.pos).addScaledVector(T2, 25); this.hand = G.world.sd(T3.x, T3.y, T3.z) > 6 ? 1 : -1; } const D = this.open ? 30 : 42; g.copy(this.pos).addScaledVector(T1, D).addScaledVector(T2, 16 * (this.hand || 1)); g.y = clamp(this.pos.y - 8, 24, 78); if (this.open) { T3.set(0, 0, 1).applyQuaternion(B.quat).setY(0).normalize().multiplyScalar(.8).addScaledVector(T1, .6).normalize(); T4.copy(B.lantern.pos).addScaledVector(T3, 28); if (G.world.sd(T4.x, T4.y, T4.z) > 4) g.copy(T4); g.y = clamp(B.lantern.pos.y + 3, 12, 78); } // to stand before the bare lantern
    if (this.phase === 1 && this.state === 'fight') { if (this.mode !== 'slack' && this.firm2 < 1 && this.previewed) { g.z = clamp(this.pos.z + (P.pos.z > this.pos.z ? 32 : -32), -140, -56); g.x = this.sky.river(g.z); g.y = clamp(this.sky.top(g.x, g.z) - 14, 30, 48); } }
    if (B.staff.on && B.staff.t > .5) { const s = B.staff, q = T3.subVectors(P.pos, s.from).dot(s.side), n = Math.round(q / 7), e = q - n * 7; if (Math.abs(q) < 18) g.copy(P.pos).addScaledVector(s.side, (3.5 - Math.abs(e)) * (e < 0 ? -1 : 1) * 3); } // between two lines
    if (this.mode === 'fold' && this.foldS - this.modeT < .55 || this.mode === 'dart') { T3.crossVectors(this.dir, UP).normalize(); const q = T4.subVectors(P.pos, this.pos).dot(T3); g.copy(P.pos).addScaledVector(T3, (q < 0 ? -1 : 1) * 20); }
    if (this.mode === 'book') { g.copy(P.pos); g.y += 40; T3.set(0, 0, 1).applyQuaternion(B.quat); g.addScaledVector(T3, 30); if (this.modeT < .5) g.y -= 30; }
    if (this.phase === 3 && (this.mode === 'book' && this.modeT > .3 || this.mode === 'stalk' && this.sinceOpen > 9)) { this.lampT -= G.dt; if (this.lampT <= 0) { this.lampT = 5; const w = (G.weapons.alts || []).find(a => a.id === 'lamp'); if (w?.unlocked && w.ammo > 0) { G.bot.alt = true; G.bot.pickAlt = 'lamp'; } } }
    if (Math.abs(g.x - 74) > 50) g.x = 74 + Math.sign(g.x - 74) * 50; g.z = clamp(g.z, -165, -10); if (g.x < 16 && g.z < 74) g.x = 16; return o;
  }
}
// too far off for anything that would only be seen as a surprise
const G_far = o => o.pos.distanceTo(o.G.player.pos) > 150;
