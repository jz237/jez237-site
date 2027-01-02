// The Choir of 1.6, first half: the Heliotrope (a flower of black leaves round a mirror, that throws the sun) and the Fermata (a held note that stands between you and the light).
// Every mind outside asks two things of the day (game/twists/daylight.js): C.hidden(e) is asked for it by enemies.js, so e.see is already false when the ship is in the shade. C.truce(e) is true while it may only look: C.mayStrike(e, true) before a blow, C.truce(e) while harm goes on.
// Heliotrope: e.pos is its lamp. Its leaves open one by one, a burning patch comes over the ground, and only then does it burn. It needs the sun itself: in the shade it is a bud. The star throws a real shadow, a road that leads up to the soft side: a proxy that only the sun sees (G.open.casts) and the same disc in the rule (G.open.shade).
// Fermata: e.pos is the bead, e.bow the great arc over it. It slides up the line to the sun, the lid closes over the glory and over the dials, and the bead falls to where the ship was. Then it hangs open on its cord.
// roam(e): between two blows a Heliotrope lets its light wander over the ground, across the way of a ship that is under way: it is met on the road and not only at its post. It never goes after anybody, it goes by; whoever flies through it is singed
// turn(e): of the three kinds the one that has struck least often goes first
// Slow helps: a Heliotrope that has burned for 40 s gets a cloud for 12 s; from its third miss a Fermata hangs open for 5 s; whoever hardly moves is given a second more.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../core/noise.js';
import { LEAVES as UNDER_IT, BEAD } from './signs-choir.js';
import { STAND, NECK, MIRROR, RIM, LEAVES } from './enemy-models-l.js';
import { marks, PATCH, SCORCH, LID } from './enemy-minds-m-marks.js'; import { CHOIR } from '../ui/lore.js';
const v3 = () => new THREE.Vector3(), V = v3(), W = v3(), N = v3(), H = v3(), O = v3(), S = v3(), X = v3(), Y = v3(), Z = v3(), Q = new THREE.Quaternion(), QI = new THREE.Quaternion(), M4 = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0), DOWN = new THREE.Vector3(0, -1, 0), TAU = Math.PI * 2;
const HOT = new THREE.Color(1, .84, .55), COAL = new THREE.Color(1, .22, .10), PALE = [.60, .54, .47], go = (e, s) => { e.state = s; e.t = 0; e.n = 0; };
const SEES = [1.6, 1.2, 1], BURN = 2.2, SHUT = 3, DOSE = [1.27, 1, .8] /* the hull's own measure (.55, 1, 1.5) makes .7, 1 and 1.2 of it */, HARM = 4, WIDTH = 6, REACH = 200, OTHERS = 12, WAYS = [[1, 0], [.75, 0], [1.35, 0], [1, .25], [1, -.25], [1.7, 0]], STAR = 6.2, TIRED = 40, VEIL = 12, ROAM = 9, STEP = 10.5, SINGE = .5;
const LOW = { low: 10, medium: 42, high: 90, ultra: 160 }; // metres from which a leaf and a bow are worn thin
const HOLD = [2.4, 2, 1.6], SLIDE = 18, AWAY = 70, RUSH = [26, 36, 42], LEAD = [.2, .4, .6], FALL = 55, BLOW = 16, BLAST = 5, HANG = [3.4, 5], CORD = 2.5, ROOF = 97;
const OPT = { dir: null, n: null, sun: null, lean: 0, k: 1, a: 0, b: 0, c: 0, d: 0 }, TH = { seed: 1, sag: 0, sway: 0, grow: 1 };
const body = (type, seed) => ({ type, seed, scale: 1, elite: false, pos: v3(), quat: new THREE.Quaternion(), vel: v3(), pop: 1, ax: v3(), sp: 0, t: 0, a: { open: 0, charge: 0, spin: 0, clock: seed * 30, flash: 0, crack: 0, swx: 0, swz: 0, apart: 0, form: 1, dim: 0 } });
const pull = (G, t) => { t.alive = false; const i = G.targets.indexOf(t); if (i >= 0) G.targets.splice(i, 1); };
const still = e => { e.want.set(0, 0, 0); e.vel.set(0, 0, 0); return true; }, cruise = C => C.G.pace?.cruise ?? 1, sunny = (G, p) => G.open.night > .5 ? 0 : G.twists.current?.sun?.(p) ?? G.open.sunAt(p);
// What stands round the soft part rings, and lets a fifth through
const shell = (e, C, r) => { const t = { pos: v3().copy(e.pos), vel: v3(), radius: r, alive: true, kind: 'prop', minor: true, name: e.type, owner: e, says: e.type === 'heliotrope' ? UNDER_IT : BEAD, instead: e, hit: (n, pt, dir, kind) => { if (!e.alive) return 'absorb'; e.byShell = true; const q = e.hit(n, pt, dir, kind); e.byShell = false; return q; } }; C.G.targets.push(t); (e.shells ||= []).push(t); return t; };
const strip = (e, C) => { if (e.shells) for (const t of e.shells) pull(C.G, t); e.shells = null; };
const worn = (C, b, d) => { const n = b.type.replace('-far', ''), D = LOW[C.G.gfx.quality] ?? 42; b.type = d > (b.type === n ? D : D * .9) ? n + '-far' : n; C.art.body(b); };
// Whose turn is it? One that has struck more often than another kind that is awake and ready lets that one go first, for six seconds at most
function turn(e, C, dt) { if (C.G.twists.current?.out?.busy && !e.friend && !e.lured) return false; /* a scene of the first minutes is being shown */ const N = C.turns ||= {}; let less = false; for (const o of C.list) if (o !== e && o.awake && o.type !== e.type && (o.type === 'heliotrope' || o.type === 'fermata') && (N[o.type] || 0) < (N[e.type] || 0) && o.state === 'hunt' && o.d < 200) { less = true; break; } e.polite = less ? (e.polite || 0) + dt : 0; return !less || e.polite > 6; }
// Whoever has been struck twice by one of the three is told what helps against it, once: its line in the songbook
export function stung(C, e) {
  const G = C.G, n = C.stung ||= {}, id = e.type; if (e.friend || e.lured || G.demo || (n[id] = (n[id] || 0) + 1) < 2) return; const [text, sub] = CHOIR[id] || []; G.words?.say?.('sting-' + id, { text, sub, at: 2.5, late: true, while: () => G.player.alive && /^(chimes|gate)$/.test(G.director.phase) });
}
const struck1 = (e, C) => { (C.turns ||= {})[e.type] = (C.turns[e.type] || 0) + 1; e.polite = 0; };
// Pieces that come off when one dies, and fall by themselves
const loose = (C, b, v, sp, ax) => { b.vel.copy(v); b.sp = sp; b.ax.copy(ax).normalize(); b.t = 0; (C.shed ||= []).push(b); };
export const TYPES = {
  // open: metres within which it is awake, sees and is drawn (enemies.js). stands: it never leaves its place
  heliotrope: {
    size: 1, r: 1.3, hp: 160, speed: 0, acc: 60, turn: 1.6, mass: 60, wake: 260, open: 320, stands: true, score: 500, cost: 3, token: 1, cool: 2, color: [1, .72, .34], cap: 6, pitch: .8, lamp: 5, heat: .6,
    spawn(e, C) {
      const h = C.G.world.raycast(V.copy(e.pos).setY(e.pos.y + 6), DOWN, 60, 0); if (h >= 0) e.pos.y += 6 - h + STAND; e.home.copy(e.pos); e.root = e.pos.clone(); e.spot = v3(); e.roam = 0; e.roamT = 5; e.road = v3(); e.fired = 0; e.tick = 0; e.veil = 0; e.look = v3().set(.1, 1, .1).normalize(); e.eye = v3().copy(e.pos); e.beam0 = v3(); e.end = v3(); e.hot = 0; e.lay = v3().set(1e5, 0, 0); e.day = 1; e.dayT = 0; e.yaw = e.seed * TAU; e.star = 0;
      e.leaves = Array.from({ length: LEAVES }, (_, i) => { const b = body('heliotrope-leaf', (e.seed * 7 + i * .37) % 1); b.k = 0; b.want = 0; return b; }); shell(e, C, 4.4);
    },
    // its bars are thick on the side it throws the light to: from behind, up the road of its own shadow, the flame lies bare
    struck: (e, C, o) => e.byShell ? { mul: .2, armour: true } : { mul: o.dir && o.dir.x * e.look.x + o.dir.z * e.look.z > .05 ? 1.6 : .75 },
    patrol(e) { e.goal = 0; e.roam = 0; return still(e); },
    pose(e, C, dt) { flower(e, C, dt); },
    glow(e, C, dt, far) { const G = C.G, k = e.hot, f = e.a.form; if (far < 130) G.gfx.addLight(W.copy(e.pos).addScaledVector(UP, -1.4), e.col, (9 + 40 * k + 14 * e.a.flash) * f, 14); if (far > 16) C.art.glint(e.pos, 1.7, e.col, (.35 + .7 * k) * f, 0, 0, 1.2, e.seed); return true; },
    kill(e, C) {
      strip(e, C); if (e.cloud) { e.cloud.hold = 0; e.cloud = null; } /* the cloud it was given goes on its way */ C.snd('helio-shut', e, .9, .7); for (const b of e.leaves) { V.copy(b.pos).sub(e.eye).normalize(); loose(C, b, H.copy(V).multiplyScalar(4 + 5 * C.rnd()).addScaledVector(UP, 4 + 4 * C.rnd()), 2 + 4 * C.rnd(), W.set(C.rnd() - .5, C.rnd() - .5, C.rnd() - .5)); } e.leaves.length = 0; if (C.helio) C.helio.moved = true;
    }
  },
  'heliotrope-leaf': { size: 1, r: 1, hp: 1, score: 0, cost: 99, part: true, color: [1, .52, .16], cap: 84 },
  'heliotrope-leaf-far': { size: 1, r: 1, hp: 1, score: 0, cost: 99, part: true, color: [1, .52, .16], cap: 84 },
  fermata: {
    size: 1, r: 1.4, hp: 90, speed: SLIDE, acc: 34, turn: 1.2, mass: 8, wake: 260, open: 320, score: 450, cost: 3, token: 1, cool: 3, color: [1, .26, .13], cap: 6, pitch: .5, lamp: 5, heat: .4,
    spawn(e, C) { e.missed = 0; e.k = 0; e.bow = body('fermata-arc', e.seed); e.bow.pos.copy(e.pos).addScaledVector(UP, CORD); e.face = v3().set(Math.sin(e.seed * 6), 0, Math.cos(e.seed * 6)); e.to = v3(); e.out = false; e.down = v3(); for (let i = 0; i < 3; i++) shell(e, C, 1.7); },
    struck: e => !e.byShell && e.a.open > .3 ? { mul: 1.6 } : { mul: .2, armour: true },
    // asleep it hangs at its place edge on, a black line in the sky, with its lids shut
    patrol(e, C) { e.want.set(0, 0, 0); if (e.age > 3 && e.pos.distanceToSquared(e.home) > 9) C.go(e, e.home, 9, true); return true; },
    pose(e, C, dt) { bow(e, C, dt); },
    glow(e, C, dt, far) { const G = C.G, a = e.a, f = a.form; if (far < 130) G.gfx.addLight(e.pos, e.col, (7 + 60 * a.open + 26 * a.charge + 14 * a.flash) * f, 12 + 6 * a.open); C.art.glint(e.pos, 1.8 + 1.6 * a.open, e.col, (.25 + .8 * a.open + .5 * a.charge) * f * smooth(4, 14, far), 0, 0, 1.4, e.seed); return true; },
    kill(e, C) { strip(e, C); loose(C, e.bow, W.set(0, -1, 0).addScaledVector(e.vel, .1), .5, V.set(.3, .1, 1)); C.snd('string-cut', { pos: e.bow.pos }, .8, .6); }
  },
  'fermata-arc': { size: 1, r: 1, hp: 1, score: 0, cost: 99, part: true, color: [1, .26, .13], cap: 6 },
  'fermata-arc-far': { size: 1, r: 1, hp: 1, score: 0, cost: 99, part: true, color: [1, .26, .13], cap: 6 }
};
// ---------------------------------------------------------------- the flower
// Turns the head, moves the leaves, sets the mirror's middle (e.eye). goal: how far open it wants to be
function flower(e, C, dt) {
  const G = C.G, P = C.P, a = e.a, calm = G.save.settings.reducedMotion, s = G.open?.sun || UP; e.pos.copy(e.root); e.vel.set(0, 0, 0); if ((e.dayT -= dt) <= 0) { e.dayT = .4 + .2 * C.rnd(); C.helio && (C.helio.self = e); e.day = sunny(G, V.copy(e.root).addScaledVector(UP, 5.5)); C.helio && (C.helio.self = null); }
  const up = e.day > .4 && e.state !== 'patrol', acts = e.state === 'wind' || e.state === 'act' || e.roam > 0; if (e.state === 'patrol' || e.day <= .4) V.copy(s).multiplyScalar(.35).add(UP); /* a bud */ else if (acts || e.see) { V.subVectors(acts ? e.spot : P.pos, e.eye).normalize().add(s); /* the glass has to stand half way between the sun and you */ if (V.lengthSq() < .05) V.copy(UP); } else V.copy(s);
  V.normalize(); if (!calm) V.addScaledVector(X.set(Math.sin(C.time * .9 + e.seed * 9), 0, Math.cos(C.time * .7 + e.seed * 5)), .035).normalize(); e.look.lerp(V, 1 - Math.exp(-(acts ? 5 : 2) * dt)).normalize();
  Q.setFromAxisAngle(UP, e.yaw); e.quat.copy(Q); QI.copy(Q).invert(); V.copy(e.look).applyQuaternion(QI); a.swx = Math.asin(clamp(V.z, -1, 1)); a.swz = Math.atan2(-V.x, V.y); a.spin += Math.min(1, Math.abs(a.swx - (e.oldX ?? a.swx)) * 9); e.oldX = a.swx; a.charge = damp(a.charge, e.hot, 9, dt); e.eye.set(NECK[0], NECK[1], NECK[2]).applyQuaternion(Q).add(e.pos).addScaledVector(e.look, MIRROR + .2);
  e.fwd.copy(e.look); if (e.shells) e.shells[0].pos.copy(e.eye).addScaledVector(e.look, 2.3);
  // leaves: X and Z of the turned head are what they stand round
  Z.set(0, 0, 1).applyAxisAngle(X.set(1, 0, 0), a.swx).applyAxisAngle(H.set(0, 0, 1), a.swz).applyQuaternion(Q); X.set(1, 0, 0).applyAxisAngle(H, a.swz).applyQuaternion(Q); const wind = e.state === 'wind' ? e.t / SEES[C.diff] * (LEAVES + 1) : 0; let sum = 0;
  for (let i = 0; i < e.leaves.length; i++) {
    const b = e.leaves[i], w = !up ? 0 : e.state === 'act' ? 1 : e.roam > 0 ? .78 : e.state === 'wind' ? Math.max(.34, clamp(wind - i)) : e.state === 'rest' ? (e.t < .9 ? 0 : .22) : .34; b.k = damp(b.k, w, e.state === 'rest' && e.t < .9 ? 16 - i * .5 : 9, dt); sum += b.k; const t = i / LEAVES * TAU, f = lerp(-.86, 1.46, b.k) + (calm ? 0 : .03 * Math.sin(C.time * 2.1 + i * 1.7 + e.seed * 9) * (1 + b.k)); if (w === 1 && b.want < 1 && e.state === 'wind') C.snd('china-ting', b, .3, .7 + i * .075); b.want = w;
    O.copy(X).multiplyScalar(Math.cos(t)).addScaledVector(Z, Math.sin(t)); b.pos.copy(e.eye).addScaledVector(e.look, .42).addScaledVector(O, RIM); W.copy(e.look).multiplyScalar(Math.cos(f)).addScaledVector(O, Math.sin(f)); /* along the leaf */ H.crossVectors(e.look, O); Y.crossVectors(W, H); b.quat.setFromRotationMatrix(M4.makeBasis(H, Y, W)); H.set(0, 0, 1);
    b.a.clock += dt; b.a.charge = a.charge; b.a.flash = a.flash * .6; b.a.crack = a.crack; b.a.form = a.form; b.pop = e.pop; if (e.d < 420) worn(C, b, e.d);
  }
  e.star = sum / Math.max(1, e.leaves.length); a.open = damp(a.open, e.star, 9, dt);
}
// Where the beam goes: from the glass through the spot to whatever is behind it
function ray(e, C) { const w = C.G.world; V.subVectors(e.spot, e.eye).normalize(); e.beam0.copy(e.eye).addScaledVector(V, 1.5); const far = w.raycast(e.beam0, V, 330, 0); e.far = far < 0 ? 330 : far; e.end.copy(e.beam0).addScaledVector(V, e.far); return V; }
function shine(e, C, dt, k) {
  const G = C.G, P = C.P, d = ray(e, C), t = clamp(W.subVectors(P.pos, e.beam0).dot(d), 0, e.far), off = W.copy(e.beam0).addScaledVector(d, t).distanceTo(P.pos), cam = G.gfx.camera.position, soft = G.save.settings.reducedFlash ? .3 : 1; e.off = off; e.under = off < WIDTH && t < e.far - .5; e.dirB ||= v3(); e.dirB.copy(d);
  // the patch: a pool of moving light, as long as the slant makes it
  if (e.far < 329) { G.world.normal(e.end, N); OPT.dir = d; OPT.n = N; OPT.sun = H.copy(d).negate(); OPT.lean = .12; OPT.k = k; OPT.a = e.seed * 9; OPT.b = OPT.c = OPT.d = 0; marks(G).put(PATCH, e.end, WIDTH * 1.06, OPT); G.gfx.addLight(W.copy(e.end).addScaledVector(d, -4), HOT, 170 * k, 22); }
  // the beam itself is hardly there, unless one stands close to it. The glass flashes for whoever is near its line
  const q = clamp(W.subVectors(cam, e.beam0).dot(d), 0, e.far), near = W.copy(e.beam0).addScaledVector(d, q).distanceTo(cam); TH.sag = TH.sway = 0; TH.seed = e.seed; C.art.thread(e.beam0, e.end, 1.5, HOT, ((e.far < 329 ? .018 : .035) + .05 * smooth(30, 6, near)) * k, 2, TH); C.art.glint(e.beam0, 3.4 + 7 * smooth(26, 5, near) * soft, HOT, (.9 + 2.6 * smooth(26, 5, near) * soft) * k, 3, 0, 1.6, e.seed); if (near < 26) { G.gfx.addLight(W.copy(cam).addScaledVector(d, -5), HOT, 90 * k * smooth(26, 5, near) * soft, 14); }
  e.song ||= G.audio.loop('lens-burn', { pos: e.end, gain: 0 }); e.song.set?.({ pos: e.under ? P.pos : e.end, gain: (e.under ? .9 : .6) * k, rate: e.under ? 1.12 : .9 }); void dt;
}
const hush = e => { e.song?.stop?.(.25); e.song = null; };
function scorch(e, C) {
  const w = C.helio, G = C.G; if (e.far > 329 || e.end.distanceToSquared(e.lay) < 13) return; e.lay.copy(e.end); const L = w.burnt, most = G.gfx.quality === 'low' ? 10 : 24; let b = L.length < most ? null : L.shift(); b ||= { p: v3(), n: v3(), d: v3(), t: 0, s: 0, r: 0 }; b.p.copy(e.end); G.world.normal(e.end, b.n); b.d.set(C.rnd() - .5, .01, C.rnd() - .5); b.t = 0; b.s = C.rnd(); b.r = 4 + 1.6 * C.rnd(); L.push(b);
  if ((w.count = (w.count || 0) + 1) % 3 === 0) G.weapons.kit?.scorch?.(e.end, .5, 1.4); G.fx.smoke(W.copy(e.end).addScaledVector(b.n, .8), H.copy(b.n).multiplyScalar(2.4), 2.2, 2.6, [.30, .26, .23]); if (C.rnd() < .6) G.fx.sparks(e.end, b.n, 5, { color: HOT, speed: 7, spread: .9, life: .8, size: .05 });
}
export const MINDS = {
  heliotrope(e, C, dt) {
    const G = C.G, P = C.P; still(e); e.hot = 0; if (e.state === 'cover') go(e, 'hunt'); if (e.day <= .4 || e.veil > 0 && e.day < .7) { e.roam = 0; if (e.token) C.release(e); if (e.state !== 'rest' || e.t > 1) go(e, 'rest'); hush(e); return; }
    if (e.state === 'hunt') {
      if (e.roam > 0 || (e.roamT -= dt) <= 0) roam(e, C, dt); else hush(e); if (!(e.roam > 0) && e.see && e.d < REACH && e.cool <= 0 && !C.truce?.(e) && turn(e, C, dt) && C.mayStrike(e, true)) { struck1(e, C); go(e, 'wind'); C.snd('helio-open', e, 1); W.copy(P.pos).sub(e.eye).normalize(); H.crossVectors(W, UP).normalize(); e.spot.copy(P.pos).addScaledVector(H, e.lat * (12 + .05 * e.d)); }
    } else if (e.state === 'wind') {
      const T = SEES[C.diff]; e.charge = clamp(e.t / T); e.hot = .25 * e.charge; if (!e.see || C.truce?.(e)) { if (e.lost > .25 || C.truce?.(e)) { shut(e, C); return; } } wander(e, C, dt, .8); shine(e, C, dt, .10 + .35 * e.charge * e.charge); if (e.t > T) { go(e, 'act'); e.tick = 0; }
    } else if (e.state === 'act') {
      e.open = 1; e.hot = 1; if (e.see) wander(e, C, dt, 1); shine(e, C, dt, 1); scorch(e, C); e.fired += dt; const over = C.truce?.(e);
      if ((e.tick -= dt) <= 0) { e.tick = .2; if (e.under && P.alive && !over) { e.burnt = true; P.hurt(HARM * DOSE[C.diff] * .2 * e.dmg * (e.lured ? 3 : 1), e.beam0, 'heliotrope', true); G.fx.sparks(W.copy(P.pos).addScaledVector(P.fwd, 1.8).addScaledVector(UP, -.8), UP, 2, { color: HOT, speed: 4, spread: 1, life: .4, size: .03 }); } others(e, C); }
      if (e.t > BURN || over || !e.see && e.t > .4) shut(e, C);
    } else { hush(e); if (e.t > 1.2) go(e, 'hunt'); }
  },
  fermata(e, C, dt) {
    const G = C.G, P = C.P, s = G.open?.sun || UP, dash = P === G.player && G.open?.dash, sp = SLIDE * cruise(C); if (e.state === 'cover') go(e, 'hunt'); e.want.set(0, 0, 0);
    W.copy(P.pos).addScaledVector(s, AWAY); if (W.y > ROOF) W.y = ROOF; const D0 = e.pos.distanceTo(W), run = P.vel.length(), on = N.subVectors(P.pos, e.pos).normalize().dot(s) < (e.state === 'wind' ? -.94 : -.972) && D0 < (e.state === 'wind' ? 32 : 22); if (P.vel) W.addScaledVector(P.vel, Math.min(.8, D0 / 40)); /* a ship under way is met on its way, and then it goes along */ const at = v => { C.go(e, W, D0 > 8 || run > v ? Math.max(v, Math.min(RUSH[C.diff] * cruise(C), run + 6 + D0 * .25)) : v, true); if (D0 > 8) e.boostAcc = Math.max(e.boostAcc, 1.5); };
    if (e.state === 'hunt') { if (e.see || e.lost < 6) at(sp); if (on && e.see && e.cool <= 0 && !C.truce?.(e) && turn(e, C, dt) && C.mayStrike(e, true)) { struck1(e, C); go(e, 'wind'); e.k = 0; C.snd('fermata-hold', { pos: P.pos }, 1, [.86, 1, 1.2][C.diff]); } }
    else if (e.state === 'wind') {
      at(sp * 1.15); e.k += on ? dt / (HOLD[C.diff] + (P.speed < 6 ? 1 : 0)) : -dt * .45; e.charge = clamp(e.k); if (dash) dash.dim = Math.max(dash.dim, .96 * smooth(0, 1, e.k)); if (!e.see && e.lost > .3 || C.truce?.(e) || e.k < 0) { e.k = 0; C.rest(e); return; }
      if (e.k >= 1) { e.k = 0; go(e, 'act'); e.first = !C.fermataSeen; C.fermataSeen = true; e.to.copy(P.pos); if (e.first) e.to.addScaledVector(P.fwd, 12); else if (run > 6) e.to.addScaledVector(P.vel, LEAD[C.diff] * AWAY / FALL); e.down.subVectors(e.to, e.pos).normalize(); e.out = true; e.fell = 0; C.snd('fermata-drop', e, 1); }
    } else if (e.state === 'act') {
      if (!e.fell) { // the fall
        const d = e.pos.distanceTo(e.to), hit = P.pos.distanceTo(e.pos) < 2.4 && !e.first; e.boostAcc = 40; e.vel.copy(e.down).multiplyScalar(FALL); e.want.copy(e.vel); if (d < FALL * dt * 1.2 || hit || G.world.sd(e.pos.x, e.pos.y, e.pos.z) < 2.6 || e.t > 2.4) { e.fell = 1; e.n = e.t; e.vel.multiplyScalar(.1); e.want.set(0, 0, 0); land(e, C); }
      } else { e.open = 1; e.boostAcc = 3; e.want.set(Math.sin(C.time * 1.3) * .8, Math.sin(C.time * 2.1) * .5, 0); if (e.d < 9) e.want.addScaledVector(V.copy(e.dir).setY(e.dir.y * .3), -(9 - e.d) * 2.4); /* near, but not in your lap */ if (e.t - e.n > HANG[e.missed > 2 ? 1 : 0]) { C.rest(e); e.fell = 0; C.snd('winder-wind', e, .5, 1.2); } }
    } else { e.boostAcc = 4; if (e.out) { W.copy(e.bow.pos).addScaledVector(UP, -CORD).sub(e.pos); const d = W.length(); if (d < 1) { e.out = false; e.back = 0; } else if ((e.back = (e.back || 0) + dt) > 4) { V.copy(e.pos).addScaledVector(UP, CORD).sub(e.bow.pos); const l = V.length(); e.bow.pos.addScaledVector(V, Math.min(1, 24 * dt / Math.max(l, .01))); } /* caught on something: then the bow comes down to the bead */ e.want.copy(W).multiplyScalar(Math.min(42, d * 4 + 3) / Math.max(d, .01)); e.t = Math.min(e.t, .5); } else if (e.t > 1.5) go(e, 'hunt'); }
  }
};
// The light on the road: a strip of ground some way ahead of the ship, across its course, and the patch goes over it once at the pace of a walk
const under = (C, x, y, z) => { O.set(x, y, z); const w = C.G.world; if (w.sd(x, y, z) < 1) return null; const h = w.raycast(O, DOWN, 120, 0); return h < 0 ? null : y - h; };
function roam(e, C, dt) {
  const G = C.G, P = C.P, T = G.twists.current; if (!(e.roam > 0)) {
    e.roamT = .6; if (!T || T.out?.busy || T.quiet > 0 || T.sweep > 0 || T.rest?.on || G.open.night > .3 || !P.alive || C.helio?.roamer?.roam > 0 || P.vel.lengthSq() < 64 || T.out?.at >= 0 && T.out.at < 30 || G.director.chimes.some(c => c.state === 'waking' || c.state === 'asleep' && c.site?.busy && c.pos.distanceTo(P.pos) < 80)) return; for (const b of T.blows) if (b.e !== e) return;
    const L = Math.hypot(P.vel.x, P.vel.z); if (L < 6) return; const fx = P.vel.x / L, fz = P.vel.z / L, s = C.rnd() < .5 ? -1 : 1; let found = false; for (const [q, b] of WAYS) {
      const d = (34 + 1.9 * L) * q, u = fx * d - fz * b * d, w = fz * d + fx * b * d, y = under(C, P.pos.x + u, P.pos.y + 6, P.pos.z + w); if (y == null || P.pos.y - y > 60) continue; e.road.set(P.pos.x + u, y + 1.2, P.pos.z + w); if (e.eye.distanceTo(e.road) < 290 && G.world.clear(e.eye, W.copy(e.road).setY(y + 5), .2)) { found = true; break; }
    } if (!found) return;
    e.side ||= v3(); e.side.set(-fz * s, 0, fx * s); e.roam = ROAM; e.tick = 0; if (C.helio) C.helio.roamer = e; e.spot.copy(e.road).addScaledVector(e.side, -STEP * ROAM / 2); C.snd('helio-open', e, .6, 1.15);
  }
  e.roam -= dt; const at = STEP * (ROAM / 2 - Math.max(0, e.roam)), x = e.road.x + e.side.x * at, z = e.road.z + e.side.z * at, y = under(C, x, e.road.y + 26, z); e.spot.set(x, damp(e.spot.y, y ?? e.road.y, 5, dt), z);
  const k = smooth(0, 1.4, ROAM - e.roam) * smooth(0, 1, e.roam) * .9; e.hot = .7 * k; shine(e, C, dt, k); if (k > .5) scorch(e, C); e.fired += dt * .5; let near = false; for (const b of T.blows) if (b.e !== e) near = true; if (near || T.quiet > 0 || T.sweep > 0 || T.rest?.on || !P.alive || P.vel.lengthSq() < 9 && e.off < 14) e.roam = Math.min(e.roam, .9); /* who stands and looks is let be */
  if ((e.tick -= dt) <= 0) { e.tick = .2; if (e.under && k > .5 && P.alive) { P.hurt(HARM * SINGE * DOSE[C.diff] * .2 * e.dmg, e.beam0, 'heliotrope', true); e.met = (e.met || 0) + .2; } others(e, C); } if (e.roam <= 0) { e.roam = 0; e.roamT = 7 + 5 * C.rnd(); e.under = false; hush(e); }
}
// The patch goes after the ship, but a ship in flight is faster
function wander(e, C, dt, k) { const P = C.P, v = Math.min(14, .10 * e.d) * cruise(C) * k; V.subVectors(P.pos, e.spot); const d = V.length(); if (d > .01) e.spot.addScaledVector(V, Math.min(1, v * dt / d)); }
function shut(e, C) { e.under = false; if (e.burnt) { e.burnt = false; stung(C, e); } e.roamT = 4 + 3 * C.rnd(); C.rest(e); e.cool = Math.max(e.cool, SHUT); hush(e); C.snd('helio-shut', e, 1); }
// Whatever flies through the beam burns, and other machines three times as hard as a hull
function others(e, C) { for (let i = C.list.length - 1; i >= 0; i--) { const o = C.list[i]; if (!o || o === e || o.ghost || o.T.stands || o.fixed) continue; const t = W.subVectors(o.pos, e.beam0).dot(e.dirB); if (t < 0 || t > e.far || W.copy(e.beam0).addScaledVector(e.dirB, t).distanceToSquared(o.pos) > 27) continue; o.hit(OTHERS * .2, W, e.dirB, 'heliotrope'); if (C.rnd() < .5) C.G.fx.smoke(o.pos, UP, 1.1, 1.1, [.2, .17, .15]); } }
// ---------------------------------------------------------------- the held note
function bow(e, C, dt) {
  const G = C.G, P = C.P, b = e.bow, s = G.open?.sun || UP, a = e.a, awake = e.state !== 'patrol'; if (e.out) b.vel.set(0, 0, 0); else { b.pos.copy(e.pos).addScaledVector(UP, CORD); b.vel.copy(e.vel); }
  // awake it turns its breadth to you, so that its shadow lies whole round yours; asleep it hangs edge on
  if (awake) V.subVectors(P.pos, b.pos).normalize(); else { V.subVectors(P.pos, b.pos).setY(0).normalize(); const x = V.x; V.x = V.z; V.z = -x; if (V.dot(e.face) < 0) V.negate(); } e.face.lerp(V, 1 - Math.exp(-2.2 * dt)).normalize(); Z.copy(e.face); X.crossVectors(UP, Z); if (X.lengthSq() < .01) X.set(1, 0, 0); X.normalize(); Y.crossVectors(Z, X); Q.setFromRotationMatrix(M4.makeBasis(X, Y, Z)); b.quat.copy(Q); e.quat.copy(Q); e.fwd.copy(Z);
  const A = b.a; A.clock += dt; A.spin += dt * (e.out ? e.state === 'act' && !e.fell ? 26 : e.state === 'rest' ? -14 : 0 : .1); A.flash = a.flash; A.crack = a.crack; A.form = a.form; A.charge = damp(A.charge, awake ? .15 + .85 * clamp(e.k) : 0, 7, dt); b.pop = e.pop; if (e.d < 420) worn(C, b, e.d);
  if (e.shells) for (let i = 0; i < 3; i++) e.shells[i].pos.set((i - 1) * 7.6, i === 1 ? 9.4 : 6.6, 0).applyQuaternion(b.quat).add(b.pos);
  // the cord, and what all of it throws on the ground
  if (e.out) { TH.sag = e.fell ? .8 : 0; TH.sway = e.fell ? .25 : .05; TH.seed = e.seed; C.art.thread(b.pos, W.copy(e.pos).addScaledVector(UP, 2.1), .10, COAL, 1.1, 0, TH); if (!e.fell) G.shadows?.cast('disc', e.pos, 1.5, 0, .95, 0, .3); } if (awake && !e.lured) G.shadows?.cast('arc', W.copy(b.pos).addScaledVector(Y, 3), 11.5, 0, .88 * a.form, 0, .4);
}
function land(e, C) {
  const G = C.G, P = C.P, d = P.pos.distanceTo(e.pos), hit = d < BLAST && P.alive && !e.first && !C.truce?.(e); if (hit) { P.hurt(BLOW * e.dmg * (e.lured ? 3 : 1), e.pos, 'fermata'); stung(C, e); P.vel?.addScaledVector(V.subVectors(P.pos, e.pos).normalize(), 12); e.missed = 0; } else e.missed++;
  G.fx.ring(e.pos, e.down, e.col, 9, .6); G.fx.sparks(e.pos, UP, 16, { color: e.col, speed: 12, spread: 1, life: .7, size: .06 }); G.fx.flash(e.pos, e.col, 90, 18, .3); C.snd('armor', e, .9, .42); G.world.normal(e.pos, N); if (G.world.sd(e.pos.x, e.pos.y, e.pos.z) < 6) G.fx.dust(W.copy(e.pos).addScaledVector(N, -2), N, 4, 1, 6, PALE); if (d < 30) P.shake?.(.3 * (1 - d / 30));
}
// ---------------------------------------------------------------- shade, scorched ground, clouds, what falls
// The star as the sun sees it: a disc STAR metres across half with twelve points, never drawn for the eye
let starG = null; function starShape() { if (starG) return starG; const p = [0, 0, 0], ix = []; for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, r = 5.5 + 1.7 * Math.pow(.5 + .5 * Math.cos(a * 12), 1.4); p.push(Math.cos(a) * r, 0, Math.sin(a) * r); ix.push(0, i + 1, (i + 1) % 48 + 1); } starG = new THREE.BufferGeometry(); starG.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); starG.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(p.length).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); starG.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); starG.setIndex(ix); return starG; }
let starM = null; const starMade = G => { if (starM) return; starM = G.gfx.gMaterial({ name: 'helio-shade', side: THREE.DoubleSide, surface: 's.albedo=vec3(.1);' }); const m = new THREE.Mesh(starShape(), starM); m.visible = m.matrixAutoUpdate = false; G.gfx.gScene.add(m); /* never drawn: it hands the shader over while the hollow opens */ };
const make = C => { const w = { burnt: [], stars: [], self: null, moved: false, castT: 0, count: 0, open: 0 }; w.shade = p => { const s = C.G.open.sun; let v = 1; for (const q of w.stars) { if (q.e === w.self || q.r < 1) continue; const c = q.c, n = q.n, k = s.x * n.x + s.y * n.y + s.z * n.z; if (Math.abs(k) < .06) continue; const t = ((c.x - p.x) * n.x + (c.y - p.y) * n.y + (c.z - p.z) * n.z) / k; if (t < .5) continue; const x = p.x + s.x * t - c.x, y = p.y + s.y * t - c.y, z = p.z + s.z * t - c.z, d = Math.sqrt(x * x + y * y + z * z) / q.r; if (d < 1.1) v *= smooth(.92, 1.08, d); } return v; }; return w; };
function stars(C, dt) {
  const G = C.G, w = C.helio; if (!G.open.shade.includes(w.shade)) G.open.shade.push(w.shade); let stale = w.moved; w.moved = false; for (let i = w.stars.length - 1; i >= 0; i--) if (!w.stars[i].e.alive) { w.stars[i].m.removeFromParent(); w.stars.splice(i, 1); stale = true; }
  for (const e of C.list) { if (e.type !== 'heliotrope') continue; let q = e.mark; if (!q) { starMade(G); const m = new THREE.Mesh(starShape(), starM); m.matrixAutoUpdate = false; m.frustumCulled = false; m.userData.keep = true; m.layers.set(5); G.gfx.gScene.add(m); q = { e, m, c: v3(), n: v3().set(0, 1, 0), r: 0, was: -1 }; e.mark = q; w.stars.push(q); G.open.casts(m); m.layers.disable(0); }
    const r = STAR * (.5 + .5 * e.star); if (Math.abs(r - q.was) > .9 || q.n.dot(e.look) < .955 || q.was < 0) { q.was = q.r = r; q.n.copy(e.look); q.c.copy(e.eye).addScaledVector(e.look, .4); const f = r / STAR; Q.setFromUnitVectors(UP, q.n); q.m.matrix.compose(q.c, Q, S.set(f, 1, f)); q.m.matrixWorldNeedsUpdate = true; stale = true; } }
  w.castT -= dt; w.stale = w.stale || stale; if (w.stale && w.castT <= 0) { w.castT = .35; w.stale = false; G.open.recast(); }
}
// A flower that has burned long enough is given a cloud
function veils(C, dt) {
  const L = C.G.open.clouds; for (const e of C.list) { if (e.type !== 'heliotrope') continue; if (e.fired > TIRED && !(e.veil > 0)) { let best = null, bd = 1e9; for (const c of L) { if (c.hold > 0 || c.y != null) continue; const d = Math.hypot(c.x - e.pos.x, c.z - e.pos.z); if (d < bd) { bd = d; best = c; } } if (best) { e.veil = VEIL + bd / 34; e.cloud = best; e.fired = 0; } }
    if (e.veil > 0) { e.veil -= dt; const c = e.cloud, G = C.G, s = G.open.sun, y = Math.max(s.y, .07), tx = e.pos.x - s.x / y * (e.pos.y + 4), tz = e.pos.z - s.z / y * (e.pos.y + 4), dx = tx - c.x, dz = tz - c.z, d = Math.hypot(dx, dz), v = Math.min(1, 34 * dt / Math.max(d, .01)); c.x += dx * v; c.z += dz * v; c.hold = 1; if (e.veil <= 0) { c.hold = 0; e.cloud = null; } } }
}
export const systems = [{
  load(C) { if (C.G.level?.land) starMade(C.G); C.fermataSeen = false; C.turns = {}; C.helio = make(C); C.shed = []; },
  clear(C) { const G = C.G, w = C.helio; for (const e of C.list) { if (e.song) hush(e); strip(e, C); if (e.cloud) e.cloud.hold = 0; } if (w) { for (const q of w.stars) q.m.removeFromParent(); const i = G.open?.shade?.indexOf(w.shade) ?? -1; if (i >= 0) G.open.shade.splice(i, 1); w.stars.length = w.burnt.length = 0; } C.helio = null; C.shed = []; },
  update(C, dt) {
    const G = C.G; if (!G.shadows?.on) return; const w = C.helio ||= make(C); stars(C, dt); veils(C, dt); for (const e of C.list) if (e.song && e.state !== 'act' && e.state !== 'wind' && !(e.roam > 0 && e.state === 'hunt')) hush(e);
    const K = marks(G); for (let i = w.burnt.length - 1; i >= 0; i--) { const b = w.burnt[i]; b.t += dt; const t = b.t / 26; if (t >= 1) { w.burnt.splice(i, 1); continue; } OPT.dir = b.d; OPT.n = b.n; OPT.sun = null; OPT.k = smooth(1, .7, t) * smooth(0, .25, b.t); OPT.a = t; OPT.b = b.s; OPT.c = OPT.d = 0; K.put(SCORCH, b.p, b.r, OPT); }
    // the lid over the glory
    for (const e of C.list) if (e.type === 'fermata' && e.state === 'wind' && !e.lured && !e.friend) { const f = G.shadows.of(G.player.pos, S); if (f >= 0) { OPT.dir = V.copy(G.open.sun).negate(); OPT.n = null; OPT.sun = G.open.sun; OPT.lean = 0; OPT.k = smooth(0, .25, e.k); OPT.a = smooth(0, 1, e.k); OPT.b = OPT.c = OPT.d = 0; K.put(LID, S, 7.5, OPT); } break; }
    const L = C.shed; for (let i = L.length - 1; i >= 0; i--) { const b = L[i], a = b.a; b.t += dt; b.vel.y -= 13 * dt; b.vel.multiplyScalar(Math.exp(-.35 * dt)); b.pos.addScaledVector(b.vel, dt); b.quat.premultiply(Q.setFromAxisAngle(b.ax, b.sp * dt)); if (G.world.collide(b.pos, .4, N) > 0) { const into = b.vel.dot(N); if (into < 0) b.vel.addScaledVector(N, -into * 1.3); b.vel.multiplyScalar(Math.exp(-5 * dt)); b.sp *= .9; } a.clock += dt; a.charge = 0; a.flash *= Math.exp(-6 * dt); a.dim = clamp(b.t * 1.2); a.apart = clamp((b.t - 1.7) / 1.1); if (a.apart >= 1) { L.splice(i, 1); continue; } C.art.body(b); }
  }
}];
