// Second natures out of the third chimes of the first four second verses, the last part of tempers.js: SLIPKNOT (drawstring), STANDING BLOOM (parasol), TRIPLET (couplet). Passing on (kinsong) is in friend.js.
// Slipknot: as long as you hold on, each further turn round the same ones draws it tighter: 70, 130, 200.
// Standing bloom: let go, and the flower stays open where it is for five seconds. You may stand behind it. Then it throws what it caught.
// Triplet: once a cord joins two, one more bead ties a third to it. What one of them loses the others lose, once.
// They work from outside: the weapons in arms-far.js know nothing of them. weigh() and felt() are asked by strike() for every blow of the ship.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../core/noise.js';
import { fair, want } from './signs.js';
import { strands, ST } from './arms-far.js';
const TAU = Math.PI * 2, rnd = Math.random, v3 = () => new THREE.Vector3(), col = (r, g, b) => new THREE.Color(r, g, b), Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3(0, 0, 1);
const A = v3(), B = v3(), C = v3(), D = v3(), E = v3(), M = v3(), N = v3(), U = v3(), V = v3(), Q = new THREE.Quaternion();
const FIRE = col(1, .46, .12), GOLD = col(1, .80, .34);
const foe = t => t.alive && !t.friend?.P && !t.ghost && (t.boss || !!t.T);

export function create(kit, T) {
  const { G, gfx, P, W, AIM, GLOW, RIB, glow, rib, spark, def, ext } = kit, world = G.world, strand = strands(kit, 150), snd = (n, o) => G.audio.play(n, o), stats = (shots, hits) => { const s = G.director.stats; if (s) { s.shots += shots; s.hits += hits; } };

  // ================================================================ SLIPKNOT
  const TIER = [70, 130, 200], PLAIN = 90 /* what one closed loop is worth asleep */, WAITS = 2.6, SC = def('drawstring').color, knot = { was: false, got: new Map() }; // who has been drawn in while this thread was held: {n: how often, t: since when, at}
  // More than one inside is still worth more, and a plated one still takes less than a third
  function tighten(t, n) { let g = knot.got.get(t); if (!g) knot.got.set(t, g = { n: 0, t: 0, k: 0 }); g.n = Math.min(TIER.length, g.n + 1); g.t = 0; g.k = 1; if (g.n > 1) { const lift = g.n; snd('string-close', { pos: t.pos, gain: .7, rate: 1 + .18 * (lift - 1) }); spark(GLOW.star, t.pos, SC, 2.4 + t.radius + lift, .22, 1); } return Math.max(4, n + (TIER[g.n - 1] - PLAIN) * (n < PLAIN - 1 ? .3 : 1)); }
  const RN = 26, rp = new Float32Array(RN * 3), ru = new Float32Array(RN), rk = new Float32Array(RN);
  function stepKnot(dt) {
    const s = ext.drawstring.tell; if (!s.on && !s.loops && knot.got.size) for (const g of knot.got.values()) g.out = g.out || 1e-3; if (s.on && !knot.was) for (const g of knot.got.values()) if (!g.out) g.out = 1e-3; knot.was = s.on;
    for (const [t, g] of knot.got) {
      g.t += dt; g.k = damp(g.k, 0, 4, dt); if (g.out) g.out += dt; if (!t.alive || g.out > .35) { knot.got.delete(t); continue; }
      if (dt > 0 && !g.out && t.T && !t.boss && t.a && g.t < WAITS && g.t > .02) { const h = kit.hold(t); h.stun = Math.max(h.stun, Math.min(.3, WAITS - g.t)); } // held a little longer, so that there is time to fly round once more
      const f = g.out ? 1 - g.out / .35 : Math.min(1, g.t * 6), R = (t.radius + .7) * (1.25 - .1 * g.n + .5 * g.k); for (let i = 0; i < g.n; i++) { // one turn of thread for each time, each a little tighter and turned against the last
        N.set(Math.sin(i * 2.1 + .4), 1.25, Math.cos(i * 2.1 + .4)).normalize(); U.crossVectors(N, X).normalize(); V.crossVectors(N, U); const r = R * (1 - i * .10) * (g.out ? 1 + g.out * 3 : 1); for (let j = 0; j < RN; j++) { const a = j / RN * TAU + gfx.time * (i & 1 ? -.9 : .9), w = r * (1 + .05 * Math.sin(a * 3 + gfx.time * 5 + i)); M.copy(t.pos).addScaledVector(U, Math.cos(a) * w).addScaledVector(V, Math.sin(a) * w).toArray(rp, j * 3); ru[j] = j / RN * TAU * r; rk[j] = f * (1.1 + 1.6 * g.k); } strand.run(rp, ru, rk, RN, true, .20 + .05 * g.n, SC, ST.thread, .25 * g.n + .4 * g.k, i * 1.7, 0);
      }
      gfx.addLight(A.copy(t.pos).addScaledVector(Y, t.radius + .6), SC, (14 + 12 * g.n) * f, 13);
    }
  }

  // ================================================================ STANDING BLOOM
  const LIVE = 5, FULL = 8, WIDE = 3.9, WORTH = 26, PC = def('parasol').color, ORDER = [0, 4, 2, 6, 1, 5, 3, 7], CAST = { lance: 3, lightning: 3, fulgur: 3, watcher: 3, shot: 1, mine: 2, pendle: 2, fire: 2, toll: 2, shard: 1, petal: 1 }, px = ext.parasol, stood = []; let rest = 0, up = 0;
  const flower = () => kit.pools.find(p => p.mesh?.material?.name === 'flower');
  const standing = () => T.on('parasol') && px.tell.on;
  function plant() {
    const s = px.tell; for (const f of stood) if (!f.out) hurl(f); /* one at a time: the last one throws */ const f = { pos: v3().copy(P.pos).addScaledVector(P.fwd, 3.5), dir: v3().copy(P.fwd), q: P.quat.clone(), age: 0, n: s.n, v: new Float32Array(FULL), flash: .6, spin: 0, out: 0 }; f.q.multiply(Q.setFromUnitVectors(Z, D.set(0, 0, -1))); // it looks where you looked
    if (world.sd(f.pos.x, f.pos.y, f.pos.z) < 1.2) f.pos.copy(P.pos).addScaledVector(P.fwd, 1.2); for (let i = 0; i < f.n; i++) f.v[ORDER[i]] = i < s.gold ? 2 : 1; stood.push(f); px.cancel(); stats(1, 0); snd('parasol-open', { pos: f.pos, gain: 1, rate: .8 }); spark(GLOW.ring, f.pos, PC, 5, .45, 1); gfx.shock(f.pos, 14, .02 * kit.calm(), .4);
  }
  const let0 = px.release, fire0 = px.fire; px.release = dt => { if (standing()) plant(); else let0.call(px, dt); };
  // The autopilot never lets go by itself: it plants the flower when something is in it, or after a while
  px.fire = (dt, ticked, first) => { if (G.demo && T.on('parasol')) { if (rest > 0) { stats(ticked ? -1 : 0, 0); return; } up = px.tell.on ? up + dt : 0; if (up > 2.3 && px.tell.n || up > 3.6 || px.tell.n >= 4) { plant(); up = 0; rest = 2.2; stats(ticked ? -1 : 0, 0); return; } } fire0.call(px, dt, ticked, first); };
  function petal(f, worth, at) { for (let i = 0; i < worth && f.n < FULL; i++) f.v[ORDER[f.n++]] = .02; f.flash = Math.min(1.4, f.flash + .7); snd('parasol-catch', { pos: at, gain: .8, rate: Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][Math.max(0, f.n - 1)] / 12) }); spark(GLOW.star, at, FIRE, 2.4, .16, 1.1); G.fx.sparks(at, f.dir, 7, { color: FIRE, speed: 13, spread: 1, life: .45, size: .045 }); }
  // Does the way from a to b go through the open flower? From either side: it is cover, not a mirror
  const through = (f, a, b, out) => { const da = A.subVectors(a, f.pos).dot(f.dir), db = B.subVectors(b, f.pos).dot(f.dir); if (da * db > 0 || Math.abs(da - db) < 1e-4) return false; out.lerpVectors(a, b, da / (da - db)); return out.distanceTo(f.pos) < WIDE * clamp(f.age * 6, .6, 1); };
  function guard() { const dt = G.dt; for (const f of stood) if (!f.out) kit.eachShot(s => { if (s.friend || s.kind === 2) return false; if (s.kind === 3) { if (s.fuse > 0 || s.pos.distanceTo(f.pos) > 3) return false; petal(f, 2, s.pos); return true; } C.copy(s.pos).addScaledVector(s.vel, dt * 1.15); if (!through(f, s.pos, C, E)) return false; petal(f, s.kind === 0 ? 2 : 1, E); return true; }); }
  const hurt = P.hurt; P.hurt = function (n, from, kind, quiet) { const w = CAST[kind]; if (w && from?.isVector3 && !quiet && P.alive) for (const f of stood) if (!f.out && through(f, from, P.pos, E)) { petal(f, w, E); return; } return hurt.call(this, n, from, kind, quiet); };
  // Each petal goes its own way, to one of those the flower can see; the rest straight on
  function hurl(f) {
    f.out = 1e-3; if (!f.n) { G.fx.burst(f.pos, PC, 14, 6, { life: .8 }); snd('parasol-throw', { pos: f.pos, gain: .4, rate: 1.3 }); return; } const to = []; for (const t of G.targets) if (foe(t) && want(t) && t.pos.distanceTo(f.pos) < 75 && world.clear(f.pos, t.pos, .1)) to.push(t); to.sort((a, b) => a.pos.distanceTo(f.pos) - b.pos.distanceTo(f.pos)); if (to.length > 4) to.length = 4;
    let k = 0; for (let i = 0; i < FULL; i++) { if (!f.v[i]) continue; const gold = f.v[i] > 1, a = i / FULL * TAU, t = to.length ? to[k++ % to.length] : null; U.set(Math.cos(a), Math.sin(a), 0).applyQuaternion(f.q); A.copy(f.pos).addScaledVector(U, 1.6); if (t) D.subVectors(t.pos, A).addScaledVector(t.vel || Y, t.vel ? A.distanceTo(t.pos) / 80 : 0).normalize(); else D.copy(f.dir); D.addScaledVector(U, .12).normalize(); W.enemyShot({ pos: A, dir: D, speed: 80, damage: WORTH * (gold ? 1.5 : 1), size: .62, life: 1.6, kind: 'bolt', color: gold ? GOLD : FIRE, raw: true, friend: true, as: 'parasol', lean: [.6, 5] }); G.fx.burst(A, gold ? GOLD : FIRE, 5, 7, { life: .6 }); }
    snd('parasol-throw', { pos: f.pos, gain: 1.1, rate: 1.05 }); spark(GLOW.star, f.pos, FIRE, 4, .18, 1); G.fx.ring(f.pos, f.dir, PC, 7, .4); stats(1, to.length ? 1 : 0);
  }
  function stepStood(dt) {
    rest = Math.max(0, rest - dt); if (!stood.length) return; if (dt > 0) guard(); const pool = flower(); for (let i = stood.length - 1; i >= 0; i--) {
      const f = stood[i]; f.age += dt; f.flash = damp(f.flash, 0, 6, dt); if (!f.out && f.age > LIVE) hurl(f); if (f.out && (f.out += dt) > .5) { stood.splice(i, 1); continue; } const g = f.out ? 1 - f.out / .5 : 1, left = LIVE - f.age, open = smooth(0, .35, f.age), shake = !f.out && left < .8 ? .06 * Math.sin(f.age * 46) * (1 - left / .8) : 0;
      f.spin += dt * (.25 + (f.out ? 5 : left < .8 ? 2.5 * (1 - left / .8) : 0)); if (dt > 0) for (let j = 0; j < FULL; j++) if (f.v[j] && f.v[j] < 1) f.v[j] = Math.min(1, f.v[j] + dt * 3.4); pool?.put(f.pos, f.q, lerp(2.75, WIDE, open) * (f.out ? 1 + f.out * .8 : 1), f.out ? 1.1 + f.out * .5 : clamp(.95 + .08 * Math.sin(f.age * 9) * Math.exp(-f.age * 3) + shake, 0, 1.2), g, f.spin, 1, f.v, PC, f.flash * kit.calm() * .7);
      // the rim says how long it will stand; the stem that is not there glows a little
      if (!f.out) rib.put(RIB.orbit, f.pos, f.dir, .06, PC, .9 * smooth(0, .5, left) + .3, WIDE * 1.04, .3, (left / LIVE) % 1); glow.put(GLOW.soft, f.pos, f.pos, 1.4, f.n ? FIRE : PC, .5 * g); gfx.addLight(A.copy(f.pos).addScaledVector(f.dir, -.8), f.n ? FIRE : PC, (18 + 5 * f.n + 30 * f.flash) * g, 18);
    }
  }

  // ================================================================ TRIPLET
  // The cord itself lives in arms-far.js and only says how many there are. Beads that hit are seen in felt(): the first waits, the second ties, a third within reach of a living cord joins it
  const SING = 14, LONG = 60, BEAR = 500, HEAVY = .45, CC = def('couplet').color, cx = ext.couplet, ties = [], due = []; let wait = null, hit = null, wasFirst = false, back = null, sayT = 0;
  const same = (a, b) => a.via === b || b.via === a, member = (g, t) => g.a === t || g.b === t || g.c === t;
  // A cord that could still take a third: both ends are machines, none of them is this one
  const room = t => { let best = null, bd = LONG; for (const g of ties) { if (g.c || g.out || !g.a.alive || !g.b.alive || g.a === t || g.b === t) continue; const d = Math.min(g.a.pos.distanceTo(t.pos), g.b.pos.distanceTo(t.pos)); if (d < bd) { bd = d; best = g; } } return best; };
  function third(g, t) {
    g.c = t; g.off = v3().subVectors(g.a.pos, t.pos).setLength(t.radius * .82); g.len = Math.max(14, middle(g, A).distanceTo(t.pos)); g.pluck = 1.2; g.t3 = 0; snd('couplet-tie', { pos: t.pos, gain: 1, rate: 1.26 }); spark(GLOW.ring, t.pos, CC, 3.4 + t.radius, .4, 1); spark(GLOW.star, t.pos, CC, 3, .2, 1); G.fx.flash?.(t.pos, CC, 130, 20, .3); stats(0, 1);
    back = t; t.alive = false; // for the rest of this one bead it is nothing worth tying, or arms-far.js would begin a new cord with it. unhide() gives it back before anything else is asked
  }
  const unhide = () => { if (!back) return; if (back.hp === undefined || back.hp > 0) back.alive = true; back = null; const w = def('couplet'); w.ammo = Math.max(0, w.ammo - 1); /* the bead was given back as if it had met nothing */ };
  const middle = (g, o) => o.addVectors(g.a.pos, g.b.pos).multiplyScalar(.5);
  function felt(t, h0, kind, quiet, amount) {
    if (kind === 'couplet' && quiet) { if (T.on('couplet') && t.alive && foe(t)) { const f = cx.tell.first, g = f ? null : room(t); if (g) third(g, t); else hit = t; } return; }
    if (kind === 'couplet' || !ties.length) return; const lost = h0 === undefined ? amount : Math.max(0, h0 - (t.hp ?? 0)); if (!(lost > 0)) return; for (const g of ties) if (g.c && !g.out && member(g, t)) { for (const q of t === g.c ? [g.a, g.b] : [g.c]) if (!same(t, q)) due.push({ g, to: q, n: lost, kind }); (g.stamp ||= new Map()).set(t, { t: G.time, kind }); }
  }
  function share() {
    for (const q of due) { const t = q.to, g = q.g, s = g.stamp?.get(t); if (g.out || !t.alive || t.ghost || s && s.t === G.time && s.kind === q.kind && /nova|singularity|dart|drawstring|parasol/.test(q.kind)) continue; /* both in the same blast: not twice */ const n = Math.min(q.n * (t.boss ? HEAVY : 1), BEAR - g.load); if (n <= 0) continue; g.load += n; D.subVectors(t.pos, P.pos).normalize(); U.crossVectors(D, Y).normalize().addScaledVector(D, .2); A.copy(t.pos).addScaledVector(D, -t.radius * .8); t.hit(n, A, U, 'couplet'); g.pluck = Math.min(1.4, g.pluck + .25 + n / 60); g.run = 0; if (sayT <= G.time) { sayT = G.time + .09; snd('couplet-share', { pos: A, gain: clamp(.35 + n / 90), rate: 1.33 }); spark(GLOW.star, A, CC, 1.8 + Math.min(2.5, n * .02), .16, .9); } } due.length = 0;
  }
  const CN = 13, cp = new Float32Array(CN * 3), cu = new Float32Array(CN), ck = new Float32Array(CN);
  function stepTies(dt) {
    const s = cx.tell; if (s.first) { if (hit) wait = hit; else if (!wasFirst) wait = null; /* a bead that waits on the rock */ } else { if (wasFirst && hit && wait && wait !== hit && s.cords) ties.push({ a: wait, b: hit, c: null, ha: wait.hit, hb: hit.hit, t: 0, out: 0, load: 0, pluck: 0, run: 9, seed: rnd() }); wait = null; } wasFirst = s.first; hit = null;
    if (due.length) share(); let open = null; for (let i = ties.length - 1; i >= 0; i--) {
      const g = ties[i]; g.t += dt; if (!g.out && (g.t > SING || !g.a.alive || !g.b.alive || !s.cords || g.load >= BEAR || g.c && !g.c.alive || g.a.hit !== g.ha && g.b.hit !== g.hb)) { if (!g.c) { ties.splice(i, 1); continue; } g.out = 1e-3; } if (g.out && (g.out += dt) > .4) { ties.splice(i, 1); continue; } if (!g.c) { if (!open) open = g; continue; }
      // the third strand runs from the middle of the cord to it, and holds it as the cord holds the others
      const t = g.c; g.t3 += dt; g.run += dt; g.pluck = damp(g.pluck, 0, 2.6, dt); middle(g, A); const L = A.distanceTo(t.pos); if (dt > 0 && !g.out && !t.boss && t.vel && !t.fixed && L > g.len + 4) { D.subVectors(A, t.pos).divideScalar(L); t.pos.addScaledVector(D, Math.min(L - g.len - 4, 40 * dt)); const v = t.vel.dot(D); if (v < 0) t.vel.addScaledVector(D, -v * .9); if (world.collide(t.pos, t.radius * .8, N) > 0) G.solid(t.pos, t.radius * .8, t.vel); g.pluck = Math.max(g.pluck, .3); }
      const k = (g.out ? Math.max(0, 1 - g.out / .4) : Math.min(1, g.t3 * 6)) * (g.t > SING - 2.5 ? .75 + .25 * Math.sin(g.t * 16) : 1); D.subVectors(A, t.pos).normalize(); B.copy(t.pos).addScaledVector(D, t.radius * .82); U.crossVectors(D, Math.abs(D.y) < .95 ? Y : X).normalize(); V.crossVectors(U, D); const am = .10 + .75 * g.pluck; for (let j = 0; j < CN; j++) { const f = j / (CN - 1), w1 = Math.sin(f * Math.PI) * Math.cos(gfx.time * 22 + 1), w2 = Math.sin(f * TAU) * Math.cos(gfx.time * 33) * .7; M.lerpVectors(A, B, f).addScaledVector(U, am * w1).addScaledVector(V, am * w2); M.y -= Math.sin(f * Math.PI) * Math.min(1.4, L * .035); M.toArray(cp, j * 3); cu[j] = f * Math.max(6, L); ck[j] = k * (1 + 4.5 * Math.exp(-(((f - g.run * 5) / .14) ** 2)) * kit.calm()); if (j === 6) gfx.addLight(M, CC, (22 + 60 * g.pluck) * k, 15); } strand.run(cp, cu, ck, CN, false, .20, CC, ST.cord, .15 + Math.min(.6, g.pluck * .5), g.seed, 0);
      for (const p of [A, B]) { glow.put(GLOW.star, p, p, .9 + .3 * g.pluck, CC, 1.1 * k, 0, g.seed); glow.put(GLOW.soft, p, p, 1.7, CC, .75 * k); }
    }
    // The autopilot, holding a cord that has room, looks for the third by itself
    if (open && G.demo && dt > 0 && open.t > .7 && T.on('couplet') && !s.first && !s.beads && W.currentAlt().id === 'couplet' && def('couplet').ammo > 0) { let q = null, bd = LONG; for (const t of G.targets) if (foe(t) && fair(t) && !member(open, t) && room(t) === open) { const d = t.pos.distanceTo(P.pos); if (d < bd && world.clear(P.pos, t.pos, .1)) { bd = d; q = t; } } if (q) { def('couplet').ammo--; C.copy(AIM); AIM.copy(q.pos); cx.fire(); AIM.copy(C); open.t += .3; } }
  }
  const pen0 = cx.reticle; cx.reticle = pen => { const r = pen0.call(cx, pen), g = T.on('couplet') && ties.find(g => !g.out); if (g) { const { x, y, K, c } = pen, dy = pen.gap + 26 * K; pen.arc(x, y + dy, 3.6 * K, 0, TAU); pen.stroke(pen.color, 1.4, .95); if (g.c) { c.fillStyle = pen.color; c.fill(); } } return r; }; // a third ring below the two, open as long as the cord has room

  // ---------------------------------------------------------------- what strike() asks, every frame, between levels
  return {
    weigh: (t, n, kind, quiet) => kind === 'drawstring' && !quiet && T.on('drawstring') ? tighten(t, n) : n, felt,
    step(dt) { unhide(); stepKnot(dt); stepStood(dt); stepTies(dt); },
    clear() { unhide(); knot.got.clear(); knot.was = false; stood.length = ties.length = due.length = 0; wait = hit = null; wasFirst = false; rest = up = 0; },
    live: { knot, stood, ties } // for tests
  };
}

