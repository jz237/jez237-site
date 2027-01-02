// The choir of 1.5: the POPPET (a hand that has a small doll of your ship on strings) and the TURNCOAT (a coat without a wearer, each coat proof against what took the last one off).
// The poppet does no harm of its own: it pulls you nine metres aside, towards whatever is worst there, and never into rock, for the end of every tug is tried before the first metre of it. At the Table one sits on a reel of thread and has the small ship of the likeness on its strings.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../core/noise.js';
import { reducedMotion } from '../ui/dom.js';
import { FINGERS, tip } from './enemy-models-i.js';
import { coats } from './enemy-minds-i-coat.js';
const vec = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), V = vec(), W = vec(), H = vec(), D = vec(), N = vec(), A = vec(), B = vec(), UP = vec(0, 1, 0), DOWN = vec(0, -1, 0), Q = new THREE.Quaternion(), TAU = Math.PI * 2;
const ROSE = new THREE.Color(1, .30, .66), PINK = new THREE.Color(1, .55, .85), HEM = new THREE.Color(.95, .80, .42), PALE = new THREE.Color(1, .82, .62);
const go = (e, s) => { e.state = s; e.t = 0; e.n = 0; };
const once = new Set(), teach = (C, id, text, sub) => { if (once.has(id) || C.G.demo || C.G.state !== 'play') return; once.add(id); C.G.events.emit('toast', { text, sub, tone: 'info', time: 5 }); };
const cruise = C => C.G.pace?.cruise ?? 1;

export const TYPES = {
  poppet: { size: 1.9, r: 1.8, hp: 70, speed: 13, acc: 34, turn: 5, mass: 1.6, wake: 62, score: 220, cost: 2.6, token: 1, cool: 3.4, color: [1, .55, .85], cap: 8, pitch: 1.25, lamp: 5, heat: .2, spawn: string, struck: hitHand, kill(e, C) { letGo(e, C); return undefined; }, pose: poseHand, glow: glowHand },
  'poppet-doll': { size: 1.05, r: 1, hp: 1, score: 0, cost: 99, part: true, color: [1, .42, .74], cap: 9 }, 'poppet-reel': { size: 1, r: 1, hp: 1, score: 0, cost: 99, part: true, color: [1, .30, .66], cap: 1 },
  turncoat: { size: 1.75, r: 1.8, hp: 205 /* three coats of 60 and the bare stand, 25 */, speed: 17, acc: 40, turn: 5, mass: 2, wake: 62, score: 260, cost: 3, token: 1, cool: 2.8, color: [.95, .80, .42], cap: 6, pitch: .95, lamp: 4, heat: .2, spawn: dress, struck: hitCoat, kill(e, C) { undress(e, C); return undefined; }, glow: glowCoat }
};
const body = (type, seed) => ({ type, seed, scale: TYPES[type].size, elite: false, pos: vec(), quat: new THREE.Quaternion(), vel: vec(), pop: 1, a: { open: 0, charge: 0, spin: 0, clock: seed * 30, flash: 0, crack: 0, swx: 0, swz: 0, apart: 0, form: 1, dim: 0 } });

// ================================================================ the poppet
const SEWN = [[-1.55, .36, .10], [0, .53, .70], [0, .34, -.52], [1.55, .36, .10]], ORDER = [1, 2, 0, 3], REACH = [6, 9, 9], TELL = 1.2, TUG = .5, SNAP = .4, TIMES = 6;
function string(e, C) {
  e.sew = [0, 1, 2, 3].map(() => vec()); e.tips = [0, 1, 2, 3].map(() => vec()); e.strung = [1, 1, 1, 1]; e.left = 4; e.dir = e.dir || vec(); e.pullDir = vec(); e.side = 0; e.uy = 0; e.lean = 0; e.lift = 0; e.sagT = 0; e.tugs = 0; e.snapped = false; e.limp = 0; e.lat = C.rnd() < .5 ? -1 : 1; e.height = 1 + C.rnd() * 7;
  const d = e.doll = body('poppet-doll', C.rnd()); d.pos.copy(e.pos); d.vel.set(0, 0, 0); d.fall = -1; // it is no target: shots pass it
}
function hitHand(e, C) { if (e.left <= 0) return { mul: 3 }; return undefined; }
function letGo(e, C) { if (e.doll && e.doll.fall < 0) { e.doll.fall = 0; C.dolls.push(e.doll); } if (e.fixed) C.G.likeness?.hold?.(null); if (C.tug?.e === e) C.tug = null; }
// May it pull at all just now?
function may(e, C) {
  const G = C.G, P = C.P, D0 = G.director; if (G.state !== 'play' || !P.alive || P.control === false || P.phasing || D0.still || D0.calm || D0.phase !== 'chimes' && D0.phase !== 'gate' || G.powers?.cometT > 0 || G.powers?.dawnState && G.powers.dawnState !== 'idle' || G.ride?.on || C.tug && C.tug.e !== e) return false;
  const x = G.level.nodes?.exit; if (x && P.pos.distanceTo(V.set(...x.pos)) < 20 + (x.r?.[0] ?? x.r ?? 20)) return false; for (const c of D0.chimes) if (c.state === 'waking' && c.site?.carries) return false; return true;
}
// How far the ship can go that way before anything solid is nearer than its own size and a metre. The whole way is walked, and the end has room to spare
export function room(C, from, d, far) {
  const G = C.G, w = G.world, L = G.level.liquid, r = G.player.radius + 1.1, pr = G.weapons.kit.props(from, d, far + r, G.player.radius, .4).d; let ok = pr > 0 ? Math.min(far, pr - r) : far; for (let s = 1; s <= far + .01; s++) { if (s > ok + .01) break; const x = from.x + d.x * s, y = from.y + d.y * s, z = from.z + d.z * s; if (w.sd(x, y, z) < r || L && y < L.y + 3 && y < from.y) { ok = s - 1.5; break; } } return Math.max(0, ok);
}
// Which side: the one with the worst thing on it
function pick(e, C, far) {
  const P = C.P; let best = 0, bx = 0, by = 0, br = 0; for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7]]) {
    D.set(0, 0, 0).addScaledVector(P.right, x).addScaledVector(P.up, y).normalize(); const r = room(C, P.pos, D, far); if (r < 3.5) continue; H.copy(P.pos).addScaledVector(D, r); let s = .5 + .4 * C.rnd() + r / far + (Math.abs(x) > .6 ? .35 : 0); for (const o of C.list) if (o !== e && !o.friend && o.awake) { const q = o.pos.distanceTo(H); if (q < 40) s += (1 - q / 40) * .9; } const g = C.G.world.sd(H.x, H.y, H.z); s += clamp(1 - g / 14) * .5; if (s > best) { best = s; bx = x; by = y; br = r; }
  } if (!best) return false; e.side = bx; e.uy = by; e.far = br; e.pullDir.set(0, 0, 0).addScaledVector(P.right, bx).addScaledVector(P.up, by).normalize(); return true;
}
const farOf = C => (C.diff === 0 || cruise(C) < .85 && (C.G.pace?.time ?? 1) < .8 ? REACH[0] : REACH[C.diff]) * (reducedMotion.matches ? .5 : 1);
function poppetMind(e, C, dt) {
  const G = C.G, P = C.P, sp = e.T.speed * cruise(C); if (e.fixed) { tableHand(e, C, dt); return; } if (e.state === 'cover' || e.state === 'notice') go(e, 'hunt'); if (e.d < 48 && e.see) teach(C, 'poppet', 'The small one is you', 'Shoot the hand. Shots pass the doll.');
  if (e.left <= 0) { e.open = 1; V.copy(e.dir).multiplyScalar(-1); V.y += .4 * Math.sin(C.time * .7 + e.seed * 9); e.want.copy(V).multiplyScalar(sp * .45); C.look(e, D.copy(e.dir).setY(e.dir.y * .2), .6); return; }
  // it stays above and before you, sliding slowly, some twenty-four metres off (thirty to forty-five on paper: too far to see what the doll does)
  if (!e.see && e.lost > 1 || e.d > 52) C.go(e, P.pos, sp * 1.25); else { if ((e.turnT = (e.turnT || 0) - dt) <= 0) { e.turnT = 3 + C.rnd() * 4; e.lat = -e.lat; } V.copy(e.dir).cross(UP).normalize(); e.want.copy(V).multiplyScalar(e.lat * sp * .38).addScaledVector(e.dir, clamp((e.d - 24) / 6, -1, 1) * sp); const y = P.pos.y + e.height - e.pos.y; e.want.y += clamp(y * .6, -sp * .5, sp * .5); }
  C.look(e, D.copy(e.dir).setY(e.dir.y * .25), 1);
  if (e.state === 'wind') windTug(e, C, dt, TELL * Math.max(1, C.windK)); else if (e.state === 'act') { if (!C.tug || C.tug.e !== e) C.rest(e); } else if (e.state === 'rest') { if (e.t > .7) go(e, 'hunt'); } else if (e.see && e.d < 46 && e.cool <= 0 && may(e, C) && C.mayStrike(e, true)) { if (pick(e, C, farOf(C))) { go(e, 'wind'); e.snapped = false; C.snd('poppet-draw', e, .9); } else { C.release(e); e.cool = 1; } }
}
// The doll is drawn aside, slowly, and the thread runs across your glass to that side. In the last of it a slip or a boost against the pull breaks a string
function windTug(e, C, dt, L) {
  const G = C.G, k = clamp(e.t / L); e.charge = smooth(0, .8, k); if (!may(e, C) || !e.see && e.lost > 1.2) { C.release(e); go(e, 'rest'); e.cool = 2; return; } canopy(C, e, k); if (against(e, C) && e.t > L - SNAP) { snap(e, C); return; } if (k >= 1) tug(e, C, e.far, TUG);
}
const against = (e, C) => { const G = C.G, P = C.P; if (G.slip?.active && e.slipW && e.slipW.dot(e.pullDir) < -.35) return true; return P.boosting && P.vel.dot(e.pullDir) < -9; };
function canopy(C, e, k) { // a rose thread in front of the pilot, drawn tight towards the side it is going to, with beads running along it
  const P = C.P; W.copy(P.pos).addScaledVector(P.fwd, 7).addScaledVector(e.pullDir, -2.6 + 2.2 * k); H.copy(P.pos).addScaledVector(P.fwd, 7.5 - 1.5 * k).addScaledVector(e.pullDir, 9.5); LINE.sag = .9 * (1 - k); LINE.grow = clamp(k * 3); LINE.seed = e.seed; C.art.thread(W, H, .05 + .06 * k, ROSE, 1.2 + 2.2 * k, 0, LINE); C.G.gfx.addLight(V.copy(P.pos).addScaledVector(e.pullDir, 5).addScaledVector(P.fwd, 4), ROSE, 14 * k, 9); LINE.sag = 0; for (let i = 0; i < 3; i++) { const q = (C.time * 1.1 + i / 3) % 1; V.lerpVectors(W, H, q); C.art.glint(V, .5 + .5 * k, ROSE, (.8 + 1.8 * k) * Math.sin(q * Math.PI), 0, 0, .1, i * .3); } }
const LINE = { sag: 0, grow: 1, seed: 0 }, STILL = { sag: 0, grow: 1, seed: .3 };
function snap(e, C) {
  const G = C.G, live = ORDER.filter(i => e.strung[i] > 0), i = live[0]; if (i === undefined) return; e.strung[i] = 0; e.left--; e.a.flash = .8; C.snd('string-cut', e, 1, .9 + .1 * (4 - e.left)); G.fx.sparks(e.tips[i], DOWN, 16, { color: ROSE, speed: 14, spread: .8, life: .5, size: .05 }); G.fx.sparks(e.sew[i], UP, 10, { color: ROSE, speed: 9, spread: 1, life: .4, size: .05 }); G.weapons.pop?.(V.copy(C.P.pos).addScaledVector(C.P.fwd, 6).addScaledVector(e.pullDir, 2), ROSE, 1.6, 1);
  C.release(e); go(e, 'rest'); e.cool = e.T.cool * 1.2; if (C.tug?.e === e) C.tug = null; if (e.left <= 0) { e.doll.fall = 0; e.doll.vel.set(0, 2, 0); C.dolls.push(e.doll); C.snd('pendle-cut', e, .9, .8); }
}
function tug(e, C, far, time, soft = false) { const G = C.G, P = C.P, r = room(C, P.pos, e.pullDir, far); go(e, 'act'); e.tugs++; C.tug = { e, t: 0, time, far: r, done: 0, d: e.pullDir.clone(), y0: P.pos.clone() }; C.tugCount = (C.tugCount || 0) + 1; G.audio.play('poppet-tug', { gain: soft ? .5 : .9, rate: soft ? .8 : 1 }); if (!soft && !reducedMotion.matches) { P.shake(.16); P.kick.addScaledVector(e.pullDir, -.5); } G.events.emit('tug', { by: e, far: r, dir: C.tug.d }); }
// The pull itself, every step tried again. Slipping against it breaks it off
function stepTug(C, dt) {
  const T = C.tug, G = C.G, P = C.P; if (!T) return; if (!T.e.alive || !may(T.e, C)) { C.tug = null; return; } if (T.t < .3 && against(T.e, C)) { snap(T.e, C); return; } T.t += dt; const q = clamp(T.t / T.time), want = T.far * (1 - (1 - q) * (1 - q)); let m = want - T.done; if (m > 0) { m = Math.min(m, room(C, P.pos, T.d, Math.ceil(m + 1))); if (m > 0) { P.pos.addScaledVector(T.d, m); G.world.look?.(G.gfx.camera.position); } T.done = want; } canopy(C, T.e, 1); if (q >= 1) { C.tug = null; if (!T.e.fixed) C.rest(T.e); else go(T.e, 'rest'); }
}
// A thin edge of light on what hangs in a haze: a lamp beside it would only light the haze
const edge = e => lerp(.05, .18, smooth(8, 22, e.d));
function poseHand(e, C, dt) { // the hand leans to the side it is pulling to, seen from where you are
  if (dt <= 0) return; const a = e.a, on = e.state === 'wind' || C.tug?.e === e, k = C.tug?.e === e ? 1.5 : e.charge || 0, s = on ? sideOf(e, C) : 0; e.lean = damp(e.lean, s * k, on ? 7 : 3, dt); a.flash = Math.max(a.flash, edge(e)); a.swz = damp(a.swz, -e.lean * .5, 6, dt); a.spin = 0; if (C.tug?.e === e) a.charge = damp(a.charge, 1, 20, dt); if (!e.fixed) { V.copy(e.vel).applyQuaternion(Q.copy(e.quat).invert()); a.swx = damp(a.swx, clamp(-V.z * .02, -.25, .25), 4, dt); }
}
const sideOf = (e, C) => { N.crossVectors(UP, V.copy(e.dir).setY(0)).normalize(); return clamp(e.pullDir.dot(N) + .0001, -1, 1); };
function glowHand(e, C, dt, far) {
  const a = e.a, d = e.doll, G = C.G, P = C.P, f = clamp(a.form); for (let i = 0; i < 4; i++) tip(i, a.charge, a.open, e.tips[i]).multiplyScalar(e.scale * e.pop).applyQuaternion(e.quat).add(e.pos);
  if (e.fixed) { atTable(e, C, dt, far); return false; }
  if (d.fall < 0) { // it hangs a little below the hand and does what your ship does. When the hand draws, it goes first
    const L = 2.45 * e.scale, on = e.state === 'wind' || C.tug?.e === e, k = C.tug?.e === e ? 1.25 : e.state === 'wind' ? smooth(0, .9, e.charge) : 0; H.set(0, -L, 1.02 * e.scale).applyQuaternion(e.quat).add(e.pos); if (on) H.addScaledVector(e.pullDir, 2.6 * k); H.y += .16 * Math.sin(C.time * 1.9 + e.seed * 9) + .3 * k; H.addScaledVector(e.vel, -.06); if (dt > 0) { W.copy(d.pos); d.pos.lerp(H, d.pos.distanceToSquared(H) > 60 ? 1 : 1 - Math.exp(-7 * dt)); d.vel.subVectors(d.pos, W).divideScalar(Math.max(dt, 1e-3)).clampLength(0, 30); d.quat.slerp(P.quat, 1 - Math.exp(-8 * dt)); if (on) d.quat.multiply(Q.setFromAxisAngle(V.set(0, 0, 1), -e.side * .02 * k)); d.a.flash = Math.max(edge(e), d.a.flash * Math.exp(-8 * dt)); d.a.clock += dt; d.a.swz = .5 * Math.sin(C.time * 6 + e.seed * 5) * (.4 + k); d.a.charge = k; }
    d.pop = e.pop * f; d.a.form = f; d.a.dim = a.dim; C.art.body(d); if (far < 130) for (let i = 0; i < 4; i++) { e.sew[i].set(...SEWN[i]).multiplyScalar(d.scale * d.pop).applyQuaternion(d.quat).add(d.pos); if (!e.strung[i]) { LINE.sag = 0; W.copy(e.tips[i]).addScaledVector(DOWN, 1.1).addScaledVector(e.vel, -.05); C.art.thread(e.tips[i], W, .022, ROSE, .5 * f, 0, STILL); continue; } const taut = on ? 1 : .25 + .2 * Math.sin(C.time * 2 + i); LINE.sag = .25 * (1 - taut); LINE.grow = 1; LINE.seed = i * .2; C.art.thread(e.tips[i], e.sew[i], .15 + .06 * k, ROSE, (2.2 + 1.8 * k) * f, 0, LINE); }
    LINE.sag = 0; if (far < 80) G.gfx.addLight(d.pos, ROSE, (6 + 8 * k) * f, 5); C.art.glint(V.set(0, 0, .98 * d.scale).applyQuaternion(d.quat).add(d.pos), .8 + .5 * k, PALE, .9 * f, 0, 0, .3, e.seed);
  } else { e.a.open = damp(e.a.open, 1, 4, dt); C.art.glint(H.set(0, -.3 * e.scale, 0).applyQuaternion(e.quat).add(e.pos), 3.4, PINK, .8 + .4 * Math.sin(C.time * 7), 2, (C.time * .7) % 1, .8, e.seed); } return false;
}
// ---- the one at the Table ----
function tableHand(e, C, dt) {
  const G = C.G, P = C.P, L = G.likeness, room0 = G.level.nodes?.table, spark = L?.spark; e.awake = true; e.lost = 0; if (!room0 || !L) return; const inIt = P.alive && inRoom(room0, P.pos), holds = inIt && !!spark && e.left > 0; if (holds !== e.holds) { e.holds = holds; L.hold?.(holds ? 'hand' : null); if (holds) { C.snd('poppet-string', e, .8); e.cool = Math.max(e.cool, 5); teach(C, 'poppet', 'The small one is you', 'Shoot the hand. Shots pass the doll.'); } }
  if (spark && inIt) { D.subVectors(spark, e.pos).setY(0); C.look(e, D, .8); } else C.look(e, D.subVectors(L.pos, e.pos).setY(0), .3); if (e.left <= 0) { e.open = 1; return; } const first = e.tugs === 0;
  if (e.state === 'wind') { windTug2(e, C, first); } else if (e.state === 'act') { if (!C.tug || C.tug.e !== e) { go(e, 'rest'); e.cool = 13; } } else if (e.state === 'rest') { C.release(e); if (e.t > .7) { go(e, 'hunt'); e.cool = Math.max(e.cool, 13); } } else if (holds && e.tugs < TIMES && e.cool <= 0 && may(e, C) && C.list.every(o => o === e || !o.awake || o.d > 45 || o.friend) && pick(e, C, first ? 4 : farOf(C))) { go(e, 'wind'); C.snd('poppet-draw', e, 1); G.audio.play('poppet-draw', { gain: .5 }); }
}
function windTug2(e, C, first) { const L = first ? 2.2 : TELL * Math.max(1, C.windK), k = clamp(e.t / L); e.charge = smooth(0, .8, k); if (!may(e, C) || !e.holds) { go(e, 'rest'); e.cool = 5; return; } canopy(C, e, k); if (against(e, C) && e.t > L - SNAP) { snap(e, C); return; } if (k >= 1) tug(e, C, e.far, first ? 1.3 : TUG, first); }
const inRoom = (n, p) => { const r = n.r, x = r[0] ?? r, y = r[1] ?? r, z = r[2] ?? r, c = n.pos; return ((p.x - c[0]) / x) ** 2 + ((p.y - c[1]) / y) ** 2 + ((p.z - c[2]) / z) ** 2 < 1.1; };
function atTable(e, C, dt, far) { // long strings from its fingers down to the small ship in the small hollow
  const G = C.G, L = G.likeness, s = L?.spark, on = e.state === 'wind' || C.tug?.e === e, k = on ? Math.max(.3, e.charge || 0) : 0; if (C.reel) { C.reel.a.clock += dt; C.art.body(C.reel); } if (!s || !e.holds) { for (let i = 0; i < 4; i++) { W.copy(e.tips[i]).addScaledVector(DOWN, 1.5 + .4 * i); W.x += .15 * Math.sin(C.time + i); C.art.thread(e.tips[i], W, .024, ROSE, .6, 0, STILL); } return; }
  for (let i = 0; i < 4; i++) { if (!e.strung[i]) continue; e.sew[i].set(...SEWN[i]).multiplyScalar(.34).applyQuaternion(C.P.quat).add(s); if (on) e.sew[i].addScaledVector(e.pullDir, .4 * k); LINE.sag = 1.2 * (1 - k); LINE.grow = 1; LINE.seed = i * .2; C.art.thread(e.tips[i], e.sew[i], .035 + .03 * k, ROSE, 1.0 + 1.6 * k, 0, LINE); } LINE.sag = 0; C.art.glint(s, 1.5 + k, ROSE, .8 + k, on ? 2 : 0, k, .2, e.seed);
}
// Somewhere at the table's rim where the hand has room, nearest to where a reel would stand
function seat(C) { const G = C.G, w = G.world, L = G.likeness, c = L?.pos; if (!c) return null; let best = null, bs = -1e9; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + .3; for (const r of [27, 31]) { H.set(c.x + Math.cos(a) * r, c.y - 1, c.z + Math.sin(a) * r); if (w.sd(H.x, H.y, H.z) < 5) continue; let t = G.world.raycast(H, DOWN, 40); const q = G.weapons.kit.props(H, DOWN, t < 0 ? 40 : t, .2, .3).d; if (q > 0 && (t < 0 || q < t)) t = q; if (t < 0) t = 12; const s = -Math.abs(t - 12) - r * .05; if (s > bs) { bs = s; best = { x: H.x, y: H.y - t, z: H.z }; } } } return best; }
const strings = {
  load(C, level) { C.dolls = []; C.tug = null; C.tugCount = 0; C.reel = null; C.seatT = level?.id === 'table' ? 1.2 : -1; C.cloths = []; if (!C.slipEar) { C.slipEar = true; const w = vec(); C.G.events.on('slip', ({ x, y }) => { const P = C.G.player; w.set(0, 0, 0).addScaledVector(P.right, x).addScaledVector(P.up, y).normalize(); for (const e of C.list) if (e.type === 'poppet') (e.slipW ||= vec()).copy(w); }); } if (C.seatT > 0) C.art.ready?.(['poppet']); },
  clear(C) { if (C.dolls) C.dolls.length = 0; if (C.cloths) C.cloths.length = 0; C.tug = null; C.reel = null; C.seatT = -1; C.G.likeness?.hold?.(null); coats(C.G).clear(); },
  update(C, dt) {
    const G = C.G; if (!C.dolls) return; if (dt > 0) stepTug(C, dt); if (C.seatT > 0 && dt > 0 && (G.director.phase === 'chimes') && (C.seatT -= dt) <= 0) { const q = seat(C); if (q) { const R = C.reel = body('poppet-reel', .3); R.pos.set(q.x, q.y, q.z); R.scale = 1.5; const e = C.spawn('poppet', V.set(q.x, q.y + 14, q.z).clone(), { fixed: true, awake: true }); if (e) { e.cool = 6; e.scale *= 1.55; e.r *= 1.5; e.radius *= 1.5; } else C.reel = null; } }
    for (let i = C.dolls.length - 1; i >= 0; i--) { const d = C.dolls[i]; if (dt > 0) { d.fall += dt; d.vel.y -= 15 * dt; d.pos.addScaledVector(d.vel, dt); if (G.world.collide(d.pos, .5, N) > 0) { const into = d.vel.dot(N); if (into < 0) d.vel.addScaledVector(N, -into * 1.3); d.vel.multiplyScalar(Math.exp(-3 * dt)); } d.quat.multiply(Q.setFromAxisAngle(V.set(.4, .2, .9).normalize(), dt * 2.4 * clamp(d.vel.length() / 6))); d.a.clock += dt; d.a.dim = clamp(d.fall / 2); d.a.apart = clamp((d.fall - 2.2) / 1.1); } if (d.a.apart >= 1) { C.dolls.splice(i, 1); continue; } C.art.body(d); }
    if (C.cloths.length) stepCloths(C, dt);
  }
};

// ================================================================ the turncoat
const COAT = 60, BARE = 25, FADE = 8, TENTH = .1, DRAW = .7, BUTTON = { speed: 25, damage: 9, r: .62 };
const tintOf = (C, kind) => { const W0 = C.G.weapons, o = W0.list?.find(w => w.id === kind) || W0.alts?.find(w => w.id === kind); return o?.color || TINTS[kind] || HEM; }, TINTS = { dart: new THREE.Color(.52, 1, .86), lance: new THREE.Color(1, .5, .2), comet: new THREE.Color(1, .85, .5) };
function dress(e, C) { e.coat = 0; e.lastKind = ''; e.proof = ''; e.proofK = 0; e.tint = new THREE.Color().copy(HEM); e.proofTint = new THREE.Color().copy(HEM); e.dyed = 0; e.arms = 0; e.wide = 0; e.flying = []; e.vl = vec(); e.lat = C.rnd() < .5 ? -1 : 1; e.slid = 0; }
const floorHp = e => e.hpMax * (BARE + COAT * (2 - e.coat)) / (BARE + COAT * 3); // what is left when the coat that is outermost now has gone
// What took the last coat off runs down the next one and drops from its hem. A tenth goes through all the same, and in eight seconds it has forgotten
function hitCoat(e, C, { amount, kind, point, dir }) {
  if (e.coat >= 3 || !(amount > 0)) return undefined; const open = e.flying.length > 0, w = e.awake ? 1 : 1.5; let n = amount * w; e.struckAt = C.time; const same = kind === e.proof && e.proofK > .02 && !open; e.lastKind = kind || ''; e.tint.copy(tintOf(C, kind)); if (same) { n *= TENTH + (1 - TENTH) * (1 - smooth(0, .35, e.proofK)); if (C.time > e.slid) { e.slid = C.time + .12; C.snd('coat-proof', e, .8, .95 + .1 * C.rnd()); if (point) C.G.fx.sparks(point, DOWN, 7, { color: e.proofTint, speed: 10, spread: .5, life: .5, size: .05 }); } if (e.d < 60) teach(C, 'turncoat', 'The next coat has learned that', 'Change your weapon.'); }
  const f = floorHp(e); if (e.hp - n <= f) { const past = f - (e.hp - n); n = e.hp - f + past * TENTH; shed(e, C, kind, open, dir); } return { mul: n / amount / w, armour: same };
}
function shed(e, C, kind, open, dir) {
  const G = C.G, i = e.coat++; e.a.flash = .3; C.snd('coat-fall', e, 1, 1 - .08 * i); const q = { which: i, pos: e.pos.clone(), quat: e.quat.clone(), scale: e.scale, vel: vec((C.rnd() - .5) * 3, 1.5, (C.rnd() - .5) * 3).addScaledVector(dir || UP, 5), lv: vec(), arms: 0, wide: .6, seed: C.rnd(), tint: e.tint.clone(), dyed: 1, proof: 0, flash: .5, gone: 0, t: 0, ax: vec(C.rnd() - .5, .2, C.rnd() - .5).normalize() }; C.cloths.push(q); G.fx.sparks(e.pos, UP, 14, { color: HEM, speed: 10, spread: 1, life: .6, size: .05 });
  if (e.coat < 3 && !open) { e.proof = kind || ''; e.proofK = 1; e.proofTint.copy(e.tint); } else { e.proof = ''; e.proofK = 0; } e.dyed = 0; if (e.state === 'wind') { C.release(e); C.rest(e); } if (e.coat >= 3) { teachBare(e, C); } }
function teachBare(e, C) { C.release(e); go(e, 'hunt'); e.cool = 99; }
function undress(e, C) { for (let i = e.coat; i < 3; i++) C.cloths.push({ which: i, pos: e.pos.clone(), quat: e.quat.clone(), scale: e.scale, vel: vec((C.rnd() - .5) * 8, 3 + 2 * i, (C.rnd() - .5) * 8), lv: vec(), arms: 0, wide: .6, seed: C.rnd(), tint: e.tint.clone(), dyed: .6, proof: 0, flash: .4, gone: 0, t: .3 * i, ax: vec(C.rnd() - .5, .2, C.rnd() - .5).normalize() }); e.flying.length = 0; }
function coatMind(e, C, dt) {
  const P = C.P, sp = e.T.speed * cruise(C); if (e.state === 'cover' || e.state === 'notice') go(e, 'hunt'); if (dt > 0) { e.proofK = Math.max(0, e.proofK - dt / FADE); e.dyed = Math.max(0, damp(e.dyed, e.lastKind && C.time - (e.struckAt || 0) < 3 ? 1 : 0, 2, dt)); if (e.dyed < .02) e.lastKind = ''; } const bare = e.coat >= 3, mid = bare ? 46 : 24; let arms = 0;
  if (!e.see && e.lost > 1 || e.d > 62) C.go(e, P.pos, sp); else { if ((e.turnT = (e.turnT || 0) - dt) <= 0) { e.turnT = 1.6 + C.rnd() * 2; e.lat = -e.lat; } V.copy(e.dir).cross(UP).normalize(); e.want.copy(V).multiplyScalar(e.lat * sp * (bare ? .9 : .6)).addScaledVector(e.dir, clamp((e.d - mid) / 8, -1, 1) * sp); e.want.y += Math.sin(C.time * 1.3 + e.seed * 9) * 3; } C.look(e, D.copy(e.dir).setY(e.dir.y * .4), 1.2);
  if (e.state === 'wind') { const L = DRAW * Math.max(.9, C.windK), k = clamp(e.t / L); arms = -smooth(0, .8, k); e.charge = k; e.want.multiplyScalar(.35); for (const s of [1, -1]) C.art.glint(cuff(e, s, arms, H), 1.6 + 1.6 * k, e.col, 1.6 * k, 2, k, .3, e.seed); if (k >= 1) { throwButtons(e, C); go(e, 'act'); C.release(e); } }
  else if (e.state === 'act') { arms = 1 - .3 * smooth(.3, 1.5, e.t); if (!e.flying.length) { C.rest(e); } } else if (e.state === 'rest') { if (e.t > .4) go(e, 'hunt'); }
  else if (!bare && e.see && e.d < 46 && e.d > 7 && e.cool <= 0 && C.mayStrike(e)) { go(e, 'wind'); C.snd('coat-button', e, .7); C.snd('button-rattle', e, .6, 1.2); } if (dt > 0) { e.arms = damp(e.arms, arms, 14, dt); e.wide = damp(e.wide, e.flying.length ? 1 : 0, 9, dt); }
}
function cuff(e, s, arms, out) { const a = -arms * 1.75 * (arms > 0 ? 1 : .72), y = -1.5, c = Math.cos(a), n = Math.sin(a); return out.set(s * (1.02 + .5), .74 + y * c - .15 * n, y * n + .15 * c).multiplyScalar(e.scale).applyQuaternion(e.quat).add(e.pos); }
// They fly out past you, one on each side of where you were, and come back to the coat the other way: two passes, both of them easy to see
function throwButtons(e, C) { const P = C.P; C.aim(e, 30, A, .4); const d = clamp(e.d + 7, 16, 52); for (const s of [1, -1]) { const b = { s, p: cuff(e, s, .4, vec()), pos: vec(), vel: vec(), far: vec().copy(e.pos).addScaledVector(A, d), t: 0, T: d / (BUTTON.speed * cruise(C)), back: false, hit: 0, q: new THREE.Quaternion(), swing: vec().crossVectors(A, UP).normalize().multiplyScalar(-s * d * .22) }; b.pos.copy(b.p); e.flying.push(b); } C.snd('enemy-shot', e, .7, 1.4); }
function stepButtons(e, C, dt) { const G = C.G, P = C.P; for (let i = e.flying.length - 1; i >= 0; i--) { const b = e.flying[i]; if (dt > 0) { b.t += dt; const k = b.t / b.T; W.copy(b.pos); if (k <= 1) { b.pos.lerpVectors(b.p, b.far, k).addScaledVector(b.swing, Math.sin(k * Math.PI) * .8); } else { const q = clamp(k - 1); b.pos.lerpVectors(b.far, cuff(e, b.s, .5, H), q).addScaledVector(b.swing, -Math.sin(q * Math.PI) * .8); if (q >= 1) { e.flying.splice(i, 1); C.snd('button-rattle', e, .5, 1.3); continue; } } D.subVectors(b.pos, W); b.hit -= dt; const L = D.length(); if (L > .001) { D.divideScalar(L); const h = G.world.raycast(W, D, L + .3); if (h >= 0) { G.fx.impact(b.pos, D.negate(), 'metal', .4); C.snd('shatter', e, .2, 1.8); e.flying.splice(i, 1); continue; } }
      V.subVectors(P.pos, W); const u = clamp(V.dot(D), 0, L); if (b.hit <= 0 && P.alive && V.addScaledVector(D, -u).lengthSq() < (P.radius + BUTTON.r) ** 2) { b.hit = 9; P.hurt(BUTTON.damage, b.pos, 'button'); } b.q.setFromAxisAngle(V.set(.25 * b.s, 1, 0).normalize(), C.time * 13 * b.s).multiply(Q.setFromAxisAngle(V.set(1, 0, 0), 1.2)); }
    THROWN.pos = b.pos; THROWN.quat = b.q; THROWN.seed = b.s; H.set(.30, -.12, .62).multiplyScalar(THROWN.scale); coats(G).put(THROWN); C.art.glint(b.pos, 1.5, e.col, 1.1, 0, 0, .2, e.seed); if (dt > 0 && G.gfx.frame % 2 === 0) G.fx.sparks(b.pos, V.copy(D).negate(), 1, { color: HEM, speed: 3, spread: .3, life: .35, size: .05 }); G.gfx.addLight(b.pos, HEM, 26, 9); } }
const hush = G => G.save.settings.reducedFlash ? .35 : 1; // reduced flashes: a coat that is struck or falls only warms a little
const THROWN = { which: 3, pos: null, quat: null, scale: 1.25, tint: HEM, seed: 0 }, SHOWN = { which: 0, pos: null, quat: null, scale: 1, arms: 0, wide: 0, bare: false, vel: null, seed: 0, tint: null, dyed: 0, proof: 0, flash: 0, gone: 0 };
export function showCoat(G, o, coat, extra) { SHOWN.pos = o.pos; SHOWN.quat = o.quat; SHOWN.scale = o.scale * (o.pop ?? 1); SHOWN.seed = o.seed; for (const k in extra) SHOWN[k] = extra[k]; SHOWN.which = coat; coats(G).put(SHOWN); }
const EXTRA = { arms: 0, wide: 0, bare: false, vel: vec(), tint: HEM, dyed: 0, proof: 0, flash: 0, gone: 0 };
function glowCoat(e, C, dt, far) {
  const G = C.G, a = e.a; EXTRA.vel.copy(e.vel).applyQuaternion(Q.copy(e.quat).invert()); EXTRA.gone = 1 - clamp(a.form); for (let i = e.coat; i < 3; i++) { const outer = i === e.coat; EXTRA.arms = e.arms * (1 - .04 * (i - e.coat)) + .03 * (i - e.coat); EXTRA.wide = outer ? e.wide : e.wide * .6; EXTRA.bare = outer && e.flying.length > 0; EXTRA.flash = outer ? a.flash * hush(G) : 0; EXTRA.tint = outer && e.proofK > .02 && !e.lastKind ? e.proofTint : outer ? e.tint : HEM; if (outer && e.proofK > .02) EXTRA.tint = e.proofTint; EXTRA.dyed = outer && !(e.proofK > .02 && e.lastKind === e.proof) ? e.dyed * clamp(.2 + .8 * (1 - (e.hp - floorHp(e)) / (e.hpMax * COAT / 205))) : 0; EXTRA.proof = outer && !e.flying.length ? e.proofK : 0; showCoat(G, e, i, EXTRA); }
  if (e.flying.length) stepButtons(e, C, dt); if (e.dyed > .1 && far < 80) G.gfx.addLight(H.copy(e.pos).addScaledVector(UP, -1.6 * e.scale), e.proofK > .02 ? e.proofTint : e.tint, 40 * Math.max(e.dyed, e.proofK), 11); return false;
}
function stepCloths(C, dt) { const L = C.cloths, w = C.G.world; for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; if (dt > 0) { q.t += dt; q.vel.y -= 7 * dt; q.vel.multiplyScalar(Math.exp(-.9 * dt)); q.pos.addScaledVector(q.vel, dt); if (w.collide(q.pos, 1, N) > 0) { const into = q.vel.dot(N); if (into < 0) q.vel.addScaledVector(N, -into); q.vel.multiplyScalar(Math.exp(-4 * dt)); } q.quat.premultiply(Q.setFromAxisAngle(q.ax, dt * 1.1)); q.arms = -.4 * Math.sin(q.t * 2); q.flash *= Math.exp(-6 * dt); q.gone = clamp((q.t - .9) / 1.7); q.lv.copy(q.vel).applyQuaternion(Q.copy(q.quat).invert()); } if (q.gone >= 1) { L.splice(i, 1); continue; } const X = EXTRA; X.arms = q.arms; X.wide = q.wide; X.bare = false; X.vel.copy(q.lv); X.tint = q.tint; X.dyed = q.dyed; X.proof = 0; X.flash = q.flash * hush(C.G); X.gone = q.gone; showCoat(C.G, q, q.which, X); } }
export const MINDS = { poppet: poppetMind, turncoat: coatMind };
export const systems = [strings];
