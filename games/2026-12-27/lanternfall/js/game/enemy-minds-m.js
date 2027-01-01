// The Choir of 1.6, second half: the Cutpurse, a shadow with nobody above it. It does no harm: it takes hold of your shadow, and you hang on that as on a cord. Climb, and your shadow runs away from it until the thread snaps.
// On the ground it is a shape (enemy-minds-m-marks.js) whose fingers feel about; when it has got something it peels off the ground, as thin as paper (enemy-models-m.js), and then it can be shot.
// e.pos is its palm. It crawls on whatever surface is there: dunes, wood, the wall of a canyon. Where the shadow of the ship lies: G.shadows.of(pos, out) -> metres along the ray, or -1.
// The signs, in this order: the edge of the glory round your shadow turns red (20 m), the dark hand passes over the dials (WIND seconds, only while it is over your shadow), the scissors, the pull. While it holds you a black thread is tight across the window and sings higher the farther your shadow has got.
// It is a shadow, so it may go into any shade and come out of another: when the ship is in the sun and none of them is near, the next one comes up some way before the ship's shadow and runs along with it for a few seconds (meet). While a trouble is being tried for the first time, in the first look, and for WAIT seconds after a hold it only follows and feels about. One holds at a time, and while it does the other two of the open wait
// C.purse.show(pos, dir, { shut, let, heat, k, size }) draws one for a story (the paper bird beside the crack). Nothing else of it is needed for that
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, smooth } from '../core/noise.js';
import { stung } from './enemy-minds-l.js'; import { marks, HAND, RIM } from './enemy-minds-m-marks.js';
import { SPAN, TIP } from './enemy-models-m.js';
const v3 = () => new THREE.Vector3(), V = v3(), W = v3(), H = v3(), N = v3(), S = v3(), X = v3(), Y = v3(), Z = v3(), Q = new THREE.Quaternion(), M4 = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0), INK = new THREE.Color(.10, .012, .016), RED = new THREE.Color(1, .10, .06);
const go = (e, s) => { e.state = s; e.t = 0; e.n = 0; }, OPT = { dir: null, n: null, sun: null, lean: 0, k: 1, a: 0, b: 0, c: 0, d: 0 }, TH = { seed: 1, sag: 0, sway: 0, grow: 1 };
const SPEED = [14, 16, 18], WIND = [1.35, 1.1, 1], CORD = 30, HIGH = 50, SIGHT = 140, DASH = [22, 28, 31], WAIT = [45, 34, 26], FIRST = 18, TRY = 40, NEAR = 48, MORE = 4, CLIMB = 10, LEAP = 27, REDDEN = 20, REACH = 3.6, LETGO = 3, ALL = 6, LIFT = 5.2, EDGE = 6, LEAN = .18;
// metres its shadow has to run from the hand before the thread snaps: what ten metres of climbing make of it at this hour
const snap = G => clamp(CLIMB / Math.tan(Math.max(.05, Math.asin(clamp(G.open?.sun.y ?? 1)))), LEAP, 150) * .92;
// Keeps to the ground: turns the wish into the plane it stands on, and holds it `off` metres above that
function crawl(e, C, off) {
  const w = C.G.world, s = w.sd(e.pos.x, e.pos.y, e.pos.z); w.normal(e.pos, N); if (s > 7) N.copy(UP); e.nrm.lerp(N, 1 - Math.exp(-9 * C.dt)).normalize(); const L = e.want.length(); if (L > .01) { e.want.addScaledVector(e.nrm, -e.want.dot(e.nrm)); const l = e.want.length(); if (l > .05) e.want.multiplyScalar(L / l); } e.boostAcc = 2; e.high = s; e.want.addScaledVector(L <= .01 && e.nrm.y > .5 ? UP : e.nrm, clamp((off - s) * 6, -34, 22)); /* at rest it does not slide downhill */
}
function toward(e, p, sp, stop = 0) { e.want.subVectors(p, e.pos); const d = e.want.length(); e.want.multiplyScalar(Math.min(sp, Math.max(0, d - stop) * 3) / Math.max(d, .01)); if (d > 1.5) e.way.lerp(V.copy(e.want).normalize(), .12); return d; }
export const TYPES = {
  cutpurse: {
    size: 1, r: 1.35, hp: 45, speed: 16, acc: 60, turn: 3, mass: 1.4, wake: 260, open: 320, score: 400, cost: 2.5, token: .5, cool: 2, color: [.9, .10, .08], cap: 6, pitch: 1.2, lamp: 0, heat: 0,
    spawn(e) { e.at = v3(); e.nrm = v3().set(0, 1, 0); e.way = v3().set(Math.sin(e.seed * 6.3), 0, Math.cos(e.seed * 6.3)); e.spot = v3(); e.far = -1; e.lift = 0; e.shut = .9; e.let = 0; e.clk = e.seed * 40; e.heat = 0; e.pull = 0; e.high = 1; e.lay = 1; e.sv = v3(); e.sl = v3().set(1e6, 0, 0); e.wind = 1; e.form = 1; },
    // flat on the ground there is next to nothing to hit: a fifth, and it rings
    struck: e => e.lift > .5 ? { mul: 1.6 } : { mul: .2, armour: true },
    patrol(e, C) { e.want.set(0, 0, 0); /* it waits at the edge of the shade that swallowed the ship, then goes home and folds */ if (e.age > 3 && e.lost > EDGE + 4) toward(e, e.home, 7); crawl(e, C, 1.3); return true; },
    pose(e, C, dt) {
      const held = e.state === 'act', a = e.a, s = e.state; e.lift = damp(e.lift, held && e.t > .12 ? 1 : 0, held ? 7 : 11, dt); if (!held && e.lift < .02) e.lift = 0; a.spin = e.clk; a.open = damp(a.open, held ? 1 - e.let * .9 : .15, 8, dt); a.charge = held ? .02 + .22 * e.pull * e.pull : 0; e.pop = Math.max(.02, 1.55 * smooth(0, .85, e.lift)); /* it grows as it comes off the ground */
      const home = s === 'patrol' || s === 'rest' && e.t < .4; e.shut = damp(e.shut, held ? 1 : s === 'wind' ? .55 * smooth(.6, 1, e.k || 0) : home ? .92 : 0, held ? 16 : 5, dt); e.heat = damp(e.heat, held ? 1 : s === 'wind' ? .55 : s === 'patrol' ? .06 : .28, 6, dt); e.clk += dt * (held ? .3 : s === 'patrol' ? .35 : s === 'wind' ? 3.4 : 1.1 + e.vel.length() * .13);
      // lying: fingers along its way, inked side up. Lifted: it stands on its cuff like a cobra and shows the pilot its palm
      Z.copy(e.way).addScaledVector(e.nrm, -e.way.dot(e.nrm)); if (Z.lengthSq() < 1e-3) Z.set(e.nrm.y, e.nrm.z, e.nrm.x).addScaledVector(e.nrm, -(e.nrm.y * e.nrm.x + e.nrm.z * e.nrm.y + e.nrm.x * e.nrm.z)); Z.normalize(); Y.copy(e.nrm); X.crossVectors(Y, Z); Q.setFromRotationMatrix(M4.makeBasis(X, Y, Z));
      if (e.lift > 0) { V.copy(e.dir); V.addScaledVector(e.nrm, -V.dot(e.nrm)); if (V.lengthSq() < .01) V.copy(Z); V.normalize(); Z.copy(e.nrm).multiplyScalar(.93).addScaledVector(V, .20 + .16 * e.pull).normalize(); Y.copy(V).addScaledVector(Z, -V.dot(Z)).normalize(); X.crossVectors(Y, Z); e.quat.copy(Q).slerp(S4.setFromRotationMatrix(M4.makeBasis(X, Y, Z)), smooth(0, 1, e.lift)); if (held && !C.G.save.settings.reducedMotion) e.quat.multiply(S4.setFromAxisAngle(V.set(0, 0, 1), .05 * Math.sin(e.t * 31) * e.pull)); } else e.quat.copy(Q);
      e.form = Math.min(1, e.form + dt / 1.1); e.fwd.set(0, 0, 1).applyQuaternion(e.quat); e.up.set(0, 1, 0).applyQuaternion(e.quat);
    },
    glow(e, C, dt, far) {
      // up in the air it is a hole in the picture: the dark runs off its fingers and stands behind it like breath
      const G = C.G; if (e.lift > .15 && far < 230) { const s = e.pop, k = e.lift * (1 - .5 * e.let), sway = i => Math.sin(C.time * (1.1 + i * .37) + e.seed * 9 + i * 2.4); C.art.darkness(W.copy(e.pos).addScaledVector(e.fwd, 1.1 * s).addScaledVector(e.up, -.7), 3.1 * s, .34 * k, e.seed); for (let i = 0; i < 4; i++) { W.set((i - 1.5) * 1.15 + .3 * sway(i), -.7, 3.6 + .5 * sway(i + 3)).applyQuaternion(e.quat).multiplyScalar(s).add(e.pos); C.art.darkness(W, (1.5 + .25 * sway(i + 1)) * s, .42 * k, e.seed + i * .21); } W.copy(e.pos).addScaledVector(e.fwd, -4.2 * s); C.art.darkness(W, 2.5 * s, .7 * k, e.seed + .9);
        G.gfx.addLight(W.copy(e.pos).addScaledVector(e.up, 1.2), e.col, (1.5 + 9 * e.pull) * e.lift, 8); C.art.glint(W, 1.3, e.col, (.35 + .8 * e.pull) * e.lift, 0, 0, .6, e.seed); } void dt; return true;
    },
    kill(e, C) { drop(C, e); }, burst(e, C) { C.G.fx.smoke(e.pos, V.set(0, 1.5, 0), 2.2, 1.6, [.05, .04, .05]); }
  }
};
const S4 = new THREE.Quaternion();
// May one of them take hold now? Not in the first look nor while one of its scenes runs, not where a trouble is being tried for the first time, not in a sweep or at rest, and never while anything else of the open is at it
function barred(C) {
  const G = C.G, T = G.twists.current, D = G.director, P = G.player; if (!T || !P.alive || G.state !== 'play' || G.arrive.on || T.quiet > 0 || T.sweep > 0 || T.rest?.on || D.phase !== 'chimes' && D.phase !== 'gate') return true; const o = T.out; if (o && (o.at < FIRST || o.at < FIRST + 14 && P.vel.lengthSq() < 81) || o?.busy) return true;
  for (const c of D.chimes) if (c.state === 'waking' || c.state === 'asleep' && c.site && (c.site.time ?? 99) < TRY && (c.site.busy || c.pos.distanceTo(P.pos) < NEAR)) return true; return false;
}
const others = (C, e) => { for (const b of C.G.twists.current?.blows || []) if (b.e !== e) return true; return false; };
function leave(e, C) { const S0 = C.purse; if (e.friend || e.lured) return C.mayStrike(e, true); return e.cool <= 0 && e.age > 1 && C.time > 3 && !(C.P.invuln > 0) && !S0?.held && !(S0?.wait > 0) && !S0?.bar && !others(C, e); }
// While it is at it the others look on: its turn stands in the list of the day, and is taken out again without the long peace that follows a blow, for nobody was hurt
function claim(e, C) { const L = C.G.twists.current?.blows; if (!L || e.friend || e.lured || e.turnB) return; e.token = .5; C.used += .5; L.push(e.turnB = { e, t: 0 }); }
function yieldTurn(e, C) { const T = C.G.twists.current, L = T?.blows, i = L ? L.indexOf(e.turnB) : -1; if (i >= 0) { L.splice(i, 1); T.peace = Math.max(T.peace, 4); } e.turnB = null; }
// None is near, the ship flies in the sun and throws a shadow it could reach: the nearest that has nothing to do goes under, and comes up again before that shadow. Best out of a shade, or where nobody looks; else it grows where it is, like damp in cloth
const E1 = v3(), E2 = v3(), DN = new THREE.Vector3(0, -1, 0);
function meet(C, dt) {
  const G = C.G, S0 = C.purse, P = G.player, T = G.twists.current; if ((S0.lookT -= dt) > 0) return; S0.lookT = .35; if (C.time < S0.next) return; const f = T?.lit ? G.shadows.of(P.pos, S) : -1; if (f < 0 || S0.bar || S0.wait > 2.5 || S0.held || P.pos.y - S.y > HIGH - 4 || f > SIGHT - 10 || P.vel.lengthSq() < 9) { S0.sunT = 0; return; } if ((S0.sunT += .35) < 1.4) return;
  let e = null, bd = 1e9; for (const o of C.list) { if (o.type !== 'cutpurse' || o.fixed || o.friend || o.lured) continue; const d = o.pos.distanceTo(S); if (o.awake && o.state !== 'patrol' && d < 42 && o.form > .5 || o.state === 'act' || o.state === 'wind') return; if (d < bd) { bd = d; e = o; } } if (!e && S0.more >= MORE) return; /* a shadow that was shot away is not the only one there is */
  const cam = G.gfx.camera.position, L = Math.hypot(P.vel.x, P.vel.z), yaw = Math.atan2(P.vel.x, P.vel.z); let best = null, bs = 1e9; for (let i = 0; i < 14; i++) {
    const a = yaw + (i % 7 - 3) * .26, d = (i < 7 ? 15 : 24) + L * 1.1; E1.set(S.x + Math.sin(a) * d, S.y + 24, S.z + Math.cos(a) * d); if (G.world.sd(E1.x, E1.y, E1.z) < 2) continue; const h = G.world.raycast(E1, DN, 56, 0); if (h < 0) continue; E1.y += 1.3 - h; if (G.level.open?.edge && G.open.out(E1) > -20) continue; const k = sunny(G, E1), c = E1.distanceTo(cam), v = V.subVectors(E1, cam).dot(P.fwd) / Math.max(1, c); if (c < 24) continue;
    const s = (k < .3 ? 0 : v < .45 ? 6 : c > 60 ? 12 : 24) + Math.abs(E1.y - 1.3 - S.y) * 1.2 + Math.abs(i % 7 - 3) * 2; if (s < bs) { bs = s; best = E2.copy(E1); }
  } if (!best || bs > 60) return; if (!e) { S0.more++; e = C.spawn('cutpurse', best, { awake: true }); if (!e) return; }
  e.pos.copy(best); e.home.copy(best); e.vel.set(0, 0, 0); e.wp.copy(best); e.form = 0; e.wind = 1; e.lift = 0; e.sl.set(1e6, 0, 0); e.awake = true; e.aware = 1; e.lost = 0; e.see = true; e.seeT = .3; e.cool = Math.min(e.cool, .6); go(e, 'hunt'); e.way.subVectors(S, best).setY(0).normalize(); S0.met++; S0.next = C.time + 6; C.snd('purse-snip', e, .35, .7);
}
// The tone of the thread, one for the whole hollow
function drop(C, e) { yieldTurn(e, C); if (C.purse && C.purse.held === e) { C.purse.held = null; } }
function cut(e, C, clean) {
  const G = C.G, P = C.P, long = e.t > 1.8; drop(C, e); C.snd('string-cut', { pos: P.pos }, clean ? .95 : .6, clean ? 1.25 : .9); if (clean) { G.fx.sparks(W.copy(P.pos).addScaledVector(UP, -2.2), UP, 10, { color: RED, speed: 9, spread: 1, life: .5, size: .05 }); e.vel.addScaledVector(V.copy(e.dir).negate().setY(0), 26); }
  C.rest(e); e.cool = 6; if (C.purse && !e.friend && !e.lured) { if (long) { C.purse.holds++; stung(C, e); } C.purse.wait = long ? WAIT[C.diff] * (C.purse.holds > 2 ? 2 : 1) : 9; } e.flee = clean ? 2.2 : .8;
}
export const MINDS = {
  cutpurse(e, C, dt) {
    const G = C.G, P = C.P, sp = SPEED[C.diff] * (G.pace?.cruise ?? 1), far = e.far = G.shadows?.of?.(P.pos, S) ?? -1, up = P.pos.y - S.y; e.want.set(0, 0, 0); if (far >= 0) { e.spot.copy(S); if (dt > 0) { V.subVectors(S, e.sl).multiplyScalar(1 / dt); if (V.lengthSq() < 4900) e.sv.lerp(V, 1 - Math.exp(-5 * dt)); e.sl.copy(S); } } else e.sv.multiplyScalar(Math.exp(-3 * dt)); const run = e.sv.length();
    if (e.state === 'cover') go(e, 'hunt'); const see = far >= 0 && (e.see || (e.d < 26 || e.pos.distanceTo(S) < 46) && !C.hidden?.(e));
    if (e.state === 'hunt') {
      if (!see || C.purse?.bar && !e.friend && !e.lured && C.G.twists.current?.out?.at < FIRST) { toward(e, e.pos, 0); crawl(e, C, 1.3); return; }
      // it may always come and look; without leave it stays an arm's length away and feels about there
      // where the shadow will be when it gets there. Close to it, it runs as fast as the shadow does and a little faster, for as long as its breath lasts
      const own = e.friend || e.lured, may = own ? !C.truce?.(e) && e.cool <= 0 : leave(e, C), D0 = e.pos.distanceTo(S), dash = may && D0 < 58 && e.wind > 0 && up < HIGH && far < SIGHT, v = dash ? Math.min(DASH[C.diff] * (G.pace?.cruise ?? 1), Math.max(sp, run + 8)) : sp; e.wind = clamp(e.wind + (dash && v > sp ? -dt / 6 : dt / 7), dash ? 0 : -.2, 1); if (e.wind === 0) e.wind = -.4;
      if (may) W.copy(S).addScaledVector(e.sv, Math.min(1.6, D0 / Math.max(8, v + 4))); else W.copy(S); toward(e, W, v, may ? 0 : 9); if (may && D0 < REACH + 1.6 && up < HIGH && far < SIGHT && leave(e, C)) { go(e, 'wind'); e.k = 0; claim(e, C); }
    } else if (e.state === 'wind') {
      const d = far >= 0 ? S.distanceTo(e.pos) : 99; if (far >= 0) { toward(e, W.copy(S).addScaledVector(e.sv, .12), Math.max(sp * 1.15, Math.min(DASH[C.diff] * 1.3 * (G.pace?.cruise ?? 1), run + 10))); e.want.addScaledVector(e.sv, .25 * smooth(6, 14, run)); } if (d < REACH + 3.4) e.k = Math.min(1, (e.k || 0) + dt / WIND[C.diff]); else e.k -= .6 * dt; e.charge = clamp(e.k); if (P === G.player && G.open) G.open.dash.hand = clamp(e.k, .02, .98);
      if (far < 0 || d > 19 || up > HIGH + 3 || e.k < -.3 || C.truce?.(e) || C.purse?.bar && !e.friend && !e.lured) { yieldTurn(e, C); C.rest(e); e.cool = 1.5; go(e, 'hunt'); } else if (e.k >= 1) {
        go(e, 'act'); e.let = 0; e.far0 = 0; e.pull = 0; e.at.copy(P.pos); e.cord = Math.max(CORD * .8, Math.hypot(P.pos.x - e.pos.x, P.pos.z - e.pos.z) + 2); C.snd('purse-snip', { pos: P.pos }, 1); C.snd('purse-tug', { pos: P.pos }, .9); P.kick?.addScaledVector(V.copy(e.dir).negate(), .5); if (C.purse) C.purse.held = e;
      }
    } else if (e.state === 'act') {
      e.open = 1; e.charge = .5; if (far >= 0) toward(e, S, e.t < 1.6 ? Math.max(sp * .5, run * .6) : sp * .25); e.let = smooth(LETGO, ALL, e.t); const L = snap(G) * (1 - .75 * e.let), away = far >= 0 ? V.subVectors(S, e.pos).length() : 0; e.pull = damp(e.pull, clamp(away / L), 14, dt);
      // the cord: free upwards, short on every side
      V.subVectors(e.pos, P.pos).setY(0); const h = V.length(), over = h - e.cord; if (over > 0) { V.multiplyScalar(1 / h); const out = -P.vel.dot(V); P.vel.addScaledVector(V, Math.min(120, over * 18 + Math.max(0, out) * 5) * dt); } P.vel.multiplyScalar(Math.exp(-.25 * dt));
      if (P === G.player && G.open) G.open.dash.thread = Math.max(G.open.dash.thread, .30 + .70 * e.pull); W.set(TIP[0], TIP[1], TIP[2]).applyQuaternion(e.quat).multiplyScalar(e.pop).add(e.pos); H.copy(P.pos).addScaledVector(P.up, -1.6).addScaledVector(P.fwd, 1.2); TH.sag = 2.2 * (1 - e.pull); TH.sway = .05 + .12 * e.pull; C.art.thread(W, H, .085, INK, 1, 1, TH);
      if (far < 0) e.n += dt; else e.n = 0; e.far0 = away > L ? (e.far0 || 0) + dt : 0; /* a shadow leaps over a ledge: that alone does not part a thread, and it gets a moment to be seen */ if (e.far0 > (e.t < 1.6 ? 1.6 - e.t : .2)) cut(e, C, true); else if (e.n > .2 || G.slip?.active && P === G.player || e.t > ALL || C.truce?.(e) || !P.alive) cut(e, C, false);
    } else { // away, on its back and offended, and then it begins again
      e.flee = Math.max(0, (e.flee || 0) - dt); if (e.flee > 0) { V.copy(e.dir).negate(); e.want.copy(V).multiplyScalar(sp * .8); e.way.lerp(V.setY(0).normalize(), .1); } if (e.t > 2.4) go(e, 'hunt');
    }
    crawl(e, C, 1.3 + (LIFT - 1.3) * e.lift);
  }
};
export const systems = [{
  load(C) { C.purse = begin(C); if (C.G.level?.land) marks(C.G); /* made now, so that its shader is ready with the others */ },
  clear(C) { C.purse?.tone?.stop?.(.1); C.purse = null; if (C.G.shadows?.on) marks(C.G).clear(); },
  update(C, dt) {
    const G = C.G; if (!G.shadows?.on) { if (C.drawn) { C.drawn = false; marks(G).clear(); } return; } /* the marks are made where there is a sun, and nowhere else */ C.drawn = true; const K = marks(G); const S0 = C.purse ||= begin(C); let red = 0, near = null; tied(C, S0.tie); S0.wait = Math.max(0, S0.wait - dt); if ((S0.barT -= dt) <= 0) { S0.barT = .2; S0.bar = barred(C); } if (dt > 0) meet(C, dt);
    for (const e of C.list) {
      if (e.type !== 'cutpurse' || !e.drawn) continue; const k = sunny(G, V.copy(e.pos).addScaledVector(e.nrm, .6)); W.copy(e.pos).addScaledVector(e.nrm, -Math.min(e.high, 6)); OPT.dir = e.way; OPT.n = e.nrm; OPT.sun = G.open.sun; OPT.lean = LEAN; OPT.k = .96 * k * (1 - .62 * e.lift) * clamp(e.a.form) * smooth(0, 1, e.form); OPT.a = e.shut; OPT.b = e.clk; OPT.c = e.state === 'act' ? e.let : 0; OPT.d = e.heat * (1 - e.lift); K.put(HAND, W, SPAN * (1 + .10 * e.lift + 1.5 * smooth(70, 250, e.d) * (1 - e.lift)), OPT); /* far off it lies larger, or nobody would see a hand in it */
      if (e.far >= 0 && !e.lured && !e.friend && (e.state === 'hunt' || e.state === 'wind' || e.state === 'act')) { const d = e.pos.distanceTo(e.spot), r = e.state === 'hunt' ? smooth(REDDEN, REDDEN - 11, d) : 1 - .82 * e.lift; /* it would paint the hand red as well */ if (r > red) { red = r; near = e; } }
    }
    // the edge of the glory: red all round where the ship's shadow lies
    if (near) { OPT.dir = near.way; OPT.n = near.nrm; OPT.sun = G.open.sun; OPT.lean = 0; OPT.k = red; OPT.a = C.time; OPT.b = OPT.c = OPT.d = 0; K.put(RIM, near.spot, 4.4 + .5 * Math.sin(C.time * 5), OPT); }
    // the thread sings, and higher the tighter it is
    const h = S0.held; if (h && (!h.alive || h.state !== 'act')) S0.held = null; S0.k = damp(S0.k, S0.held ? 1 : 0, S0.held ? 12 : 30, dt); if (S0.held && !S0.tone) S0.tone = G.audio.loop('string-pay', { gain: 0, rate: .6 }); if (S0.tone) { if (S0.held) S0.rate = .62 + 1.5 * S0.held.pull; S0.tone.set?.({ gain: S0.k * (.35 + .55 * (S0.held?.pull || 0)), rate: S0.rate }); if (!S0.held && S0.k < .02) { S0.tone.stop?.(.1); S0.tone = null; } }
    K.flush();
  }
}];
// the paper bird of the first minutes on its three threads (string-out.js says where): tight each time it beats
const TIED = {}, TIE = new THREE.Color(1, .50, .34); /* they are drawn in light: a black thread cannot be seen over a black hand */ function tied(C, o) { if (!(o.k > .02)) return; const beat = Math.abs(Math.cos(o.t * 3.4)); for (let i = 0; i < 5; i++) { const w = i * 1.2566 + .5; V.copy(o.a); V.x += Math.cos(w) * 5.2; V.z += Math.sin(w) * 5.2; V.y += .3; W.copy(o.b); W.x += Math.cos(w) * .5; W.z += Math.sin(w) * .5; W.y -= .3; TIED.sag = .05 + .9 * beat; TIED.sway = .05; TIED.seed = i + 2; C.art.thread(V, W, .22, TIE, o.k * (2.4 - 1.2 * beat), 1, TIED); } o.k = 0; }
const begin = C => ({ tie: { a: v3(), b: v3(), t: 0, k: 0 }, held: null, tone: null, rate: .6, k: 0, wait: 0, bar: true, barT: 0, holds: 0, met: 0, more: 0, next: 0, sunT: 0, lookT: 0, show(pos, dir, o = {}) { const G = C.G; OPT.dir = dir; OPT.n = o.n || null; OPT.sun = G.open.sun; OPT.lean = LEAN; OPT.k = (o.k ?? .95) * sunny(G, V.copy(pos).setY(pos.y + .6)); OPT.a = o.shut || 0; OPT.b = G.time * 1.6; OPT.c = o.let || 0; OPT.d = o.heat ?? .3; marks(G).put(HAND, pos, SPAN * (o.size || 1), OPT); } });
const sunny = (G, p) => G.open.night > .5 ? 0 : smooth(.05, .6, G.twists.current?.sun?.(p) ?? G.open.sunAt(p));
