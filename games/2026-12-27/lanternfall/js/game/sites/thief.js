// A chime whose voice has been stolen. The thief is a quick thing of glass and china that carries it, lit, between folded hands.
// It runs the tunnels, laughs, leaves mines and false selves behind, and tires. Break its three shells and the voice comes free.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, damp, lerp } from '../../core/noise.js';
import { Rig, Road, Bells, artOf, empty, paint, drawVoice, v3, UP, WHITE, WAY } from './kit2.js'; import { none, FIRE, SHUT as WAIT, STAY } from './say.js';
const A = v3(), B = v3(), C = v3(), X = v3(), Y = v3(), Z = v3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler(), M4 = new THREE.Matrix4(), O = v3();
const CATCH = none('Catch the thief'), TOUCH = none('Touch its voice'), BRING = none('Bring its voice');
const SHELL = 74, SHUT = .4, DASH = 56, SIZE = 1.25, RUN = 43, TIRED = 15, WIND = 7.5, PANT = 4.6; // hits in a shell, share of a hit that counts while the shells are shut, metres a second in fright, fresh and spent, seconds of breath, seconds to get it back

export function createThief(G, D, c, i, { level, rnd, threat }) {
  const W = G.world, P = G.player, art = artOf(G), { a: col } = paint(G, i), hp0 = Math.round(SHELL * (1 + .14 * threat)), ways = id => level.nodes[id].links.filter(WAY), other = (e, id) => e.a === id ? e.b : e.a;
  const T = { pos: v3(), vel: v3(), f: v3(0, 0, 1), up: v3(0, 1, 0), radius: 2.3, alive: true, kind: 'thief', name: 'Voice thief', hp: hp0, hpMax: hp0, says: () => safe > 0 ? WAIT : FIRE, /* spent, it takes the whole of a shot; and whoever asks after the last shell hears that it broke */ get weak() { return rest > 0 || stun > 0 || sat || !T.alive; } }, bells = new Bells(G), rig = Rig.take(G, 'thief'), voice = Rig.take(G, 'voice'), V = { pos: v3(), vel: v3() };
  let mode = 'lurk', t = 0, shells = 3, breath = WIND, rest = 0, stun = 0, safe = 0, flash = 0, road = null, s = 0, at = c.node, prev = null, chase = 0, taunt = 3, mineT = 3, open = .25, flap = 0, trail = null, hum = null, gone = false, seen = false, voiceT = 0, held = false, homeRoad = null, hs = 0, hurtS = 0, ghosts = [], off = null, dodge = v3(), dodgeT = 0, called = false, sat = false, dash = 0, stuckT = 0, wokeT = 0, refuse = 0, bank = 0, lastF = v3(0, 0, 1);
  { const p = W.freeSpot(c.pos, Math.min(c.r * .7, 20), 4, rnd); T.pos.copy(p.distanceTo(c.pos) > 7 ? p : c.pos.clone().add(v3(0, -1, 11))); W.collide(T.pos, 2.4); T.f.subVectors(c.pos, T.pos).normalize(); }
  empty(G, i, true); T.hit = (n, p, d, kind) => {
    if (!T.alive) return 'dead'; if (mode === 'lurk') bolt(); if (safe > 0) { flash = Math.max(flash, .12); return 'armor'; } flash = Math.max(flash, .55); T.hp -= n * (rest > 0 || stun > 0 || mode === 'lurk' ? 1 : SHUT); if (hurtS <= 0) { hurtS = .22; G.audio.play('thief-hurt', { pos: T.pos, gain: .7, rate: .95 + .12 * (3 - shells) }); } if (T.hp <= 0) { crack(d); return shells ? 'worked' : 'dead'; } return 'hurt';
  }; T.push = v => T.vel.addScaledVector(v, .35); G.targets.push(T);

  // Which way now? Away from the ship, not straight back, and not into a dead end if there is a choice
  function choose() {
    const L = ways(at), here = level.nodes[at]; let best = null, bs = -1e9; A.subVectors(P.pos, T.pos).normalize(); for (const e of L) { const id = other(e, at), n = level.nodes[id]; if (n.role === 'start' || n.role === 'warden') continue; B.set(...n.pos).sub(T.pos).normalize(); const p = e.a === at ? e.pts[Math.min(1, e.pts.length - 1)] : e.pts[Math.max(0, e.pts.length - 2)]; C.set(...p).sub(T.pos).normalize(); let v = -A.dot(C) * 1.6 - A.dot(B) * .5 + rnd() * .7 - (id === prev ? 1.1 : 0) - (ways(id).length < 2 ? .9 : 0) - (e.crawl ? .5 : 0); if (v > bs) { bs = v; best = id; } }
    if (best === null) best = L.length ? other(L[0], at) : at; prev = at; at = best; const n = level.nodes[at], to = W.freeSpot(A.set(...n.pos), n.r * .35, 4, rnd); road = new Road(G, T.pos, best === prev ? c.pos : to); s = 3;
  }
  function bolt() { if (mode === 'run') return; mode = 'run'; breath = WIND; rest = 0; if (!road || s > road.len - 6) choose(); laugh(); G.fx.burst(T.pos, col, 16, 18); if (!seen) { seen = true; G.events.emit('toast', { text: 'The voice has been stolen', sub: 'Chase the thief and shoot it. It tires. Break its three shells.', tone: 'warn', time: 6 }); } }
  const laugh = (gain = .9) => { G.audio.play('thief-laugh', { pos: T.pos, gain, rate: .94 + rnd() * .14 }); taunt = 6 + rnd() * 5; };
  function crack(d) {
    shells--; flash = 1.6; safe = 2.6; stun = .8; dash = 3; T.hp = hp0; breath = WIND * .9; rest = 0; G.audio.play('thief-break', { pos: T.pos, rate: 1 + .09 * (2 - shells) }); G.audio.play('shatter', { pos: T.pos, gain: .5 }); G.fx.shards(T.pos, 26, [1, .92, .78], 17); G.fx.burst(T.pos, col, 30, 22, { life: 1 }); G.fx.flash(T.pos, col, 700, 40, .35); G.gfx.shock(T.pos, 22, .05, .5); G.weapons.bloom?.(T.pos, col, 9, .5, 1.8); D.addScore(300 * (3 - shells), T.pos, shells ? 'Shell' : 'Voice freed'); if (d) T.vel.addScaledVector(d, 16);
    if (shells === 2 && !called) { called = true; for (let k = 0; k < 2; k++) G.enemies.spawn('mote', W.freeSpot(T.pos, 9, 1.6), { awake: true }); }
    if (shells === 1) for (let k = 0; k < 2; k++) ghosts.push(split(k)); if (shells <= 0) free();
  }
  // A false self: the same shape, half made of nothing, running the other way
  function split(k) {
    const L = ways(at), e = L.length ? L[(k + 1) % L.length] : null, n = e ? level.nodes[other(e, at)] : level.nodes[c.node], g = { pos: T.pos.clone(), f: T.f.clone(), up: v3(0, 1, 0), rig: Rig.take(G, 'thief'), age: 0, s: 3, road: new Road(G, T.pos, A.set(...n.pos)), radius: 2.2, alive: true, kind: 'prop', name: 'False thief', flap: k * 2 };
    g.hit = () => { if (g.alive) { g.alive = false; G.fx.shards(g.pos, 16, [.8, .9, 1], 12); G.fx.burst(g.pos, col, 12, 12); G.audio.play('shatter', { pos: g.pos, gain: .6, rate: 1.4 }); D.addScore(50, g.pos, 'False'); } return 'dead'; }; G.targets.push(g); return g;
  }
  const unlist = o => { o.alive = false; const k = G.targets.indexOf(o); if (k >= 0) G.targets.splice(k, 1); };
  function free() { mode = 'voice'; unlist(T); T.alive = false; hum?.stop?.(.4); hum = null; trail?.end(); trail = null; voiceT = 0; V.pos.copy(T.pos); V.vel.set(0, 5, 0); G.fx.explode(T.pos, { size: 5, color: col, heat: .4, smoke: .4, debris: 10, light: .8 }); G.gfx.wave?.(T.pos, col, { speed: 40, life: 1.6, strength: .8 }); rig.show(T.pos, 0, false); bells.say([0, 3, 7, 12], V.pos, { gap: .13 }); G.events.emit('toast', { text: 'The voice is free', sub: 'Touch it and lead it home. Left alone, it will find its own way.', tone: 'good', time: 5.5 }); }
  function pose(r, o, form, lit, op, sh, dt, pant) {
    // nose along its way, banking into turns, breathing hard when spent
    o.up.lerp(UP, 1 - Math.exp(-2 * dt)).normalize(); Z.copy(o.f); X.crossVectors(o.up, Z); if (X.lengthSq() < .01) X.set(1, 0, 0); X.normalize(); Y.crossVectors(Z, X); Q.setFromRotationMatrix(M4.makeBasis(X, Y, Z)); Q.multiply(Q2.setFromAxisAngle(A.set(0, 0, 1), o === T ? bank : 0)); r.set(0, o.pos, Q, SIZE);
    o.flap = (o.flap || 0) + dt * (pant ? 7 : 26); const fl = o.flap, br = Math.sin(t * 7) * (pant ? .10 : .02); r.hang(1, 0, A.set(0, .32 + br * .6, 1.62), Q2.setFromEuler(E.set((pant ? .45 : -.05) + br, .22 * Math.sin(t * 1.7), .18 * Math.sin(t * 1.1))), .92);
    for (let k = 0; k < 3; k++) { const a = k * 2.0944 + 1.5708, w = (op + (pant ? .12 * Math.sin(t * 7) : 0)) * .95; Q2.setFromAxisAngle(A.set(-Math.sin(a), Math.cos(a), 0), w); r.hang(2 + k, 0, B.set(Math.cos(a) * w * .55, Math.sin(a) * w * .55, -.1), Q2, k < sh ? 1 : 0); }
    for (let k = 0; k < 4; k++) { const sd = k % 2 ? -1 : 1, low = k > 1, a = (low ? -.35 : .35) + Math.sin(fl + (low ? 1.2 : 0)) * (pant ? .25 : .55); Q2.setFromEuler(E.set(0, low ? .5 : .15, a)); if (sd < 0) Q2.premultiply(TQ.setFromAxisAngle(A.set(0, 1, 0), Math.PI)); r.hang(5 + k, 0, B.set(sd * .42, low ? -.12 : .22, -1.25), Q2, 1); }
    for (const b of [9, 10]) r.hang(b, 0, A.set((b === 9 ? 1 : -1) * .42, 1.05 + br * .6, 1.45), Q2.setFromEuler(E.set((pant ? .7 : -.15) + .14 * Math.sin(t * 5 + b), 0, 0)), .9); r.hang(11, 0, A.set(0, 0, -2.85), Q2.setFromEuler(E.set(.22 * Math.sin(t * 6), .3 * Math.sin(t * 4.3), 0)), 1);
    r.ca.copy(col); r.cb.copy(col); r.fx.set(lit, o === T ? flash : 0, sh < 3 ? .35 + .22 * (3 - sh) : clamp(1 - T.hp / hp0) * .4, form); r.show(o.pos, 5);
  }
  const TQ = new THREE.Quaternion();
  function run(dt) {
    const d = P.pos.distanceTo(T.pos), late = clamp((chase - 35) / 45), slow = G.pace.cruise /* it runs no harder than the ship that is after it */, view = d < 60 && W.clear(P.pos, T.pos, .2); let want = 0;
    if (mode === 'lurk') { if (P.alive && (d < 30 || d < 48 && view)) bolt(); else { T.vel.multiplyScalar(Math.exp(-3 * dt)); if ((taunt -= dt) <= 0 && d < 130) laugh(.7); A.subVectors(P.pos, T.pos).normalize(); T.f.lerp(A, 1 - Math.exp(-2.5 * dt)).normalize(); } }
    if (mode === 'run') {
      chase += dt * (d < 140 ? 1 : .8); dash = Math.max(0, dash - dt); if (stun > 0) { stun -= dt; want = 6; } else if (chase > 90) { rest = PANT; want = 0; if (!sat) { sat = true; T.vel.multiplyScalar(.3); G.audio.play('thief-hurt', { pos: T.pos, gain: .7, rate: .6 }); } /* a minute and a half is enough: it sits down where it is and waits to be caught */ } else if (rest > 0) { rest -= dt; want = lerp(TIRED * slow, 9, late); if (rest <= 0) { breath = WIND * (1 - .4 * late); if (d < 60) laugh(); } } else {
        // Far ahead it saves its breath and lets itself be seen; close behind it spends it
        want = d > 95 ? lerp(14 * slow, 9, late) : d > 62 ? lerp(25, 14, late) * slow : lerp(dash > 0 ? DASH : RUN, 26, late * .8) * (1 + slow) / 2; want *= .7 + .1 * shells; /* each shell it has lost costs it a tenth for good */ if (d < 62 + 38 * late) breath -= dt * (d < 32 ? 1.35 : 1); if (breath <= 0) { rest = PANT * (1 + .5 * late); G.audio.play('thief-hurt', { pos: T.pos, gain: .5, rate: .7 }); }
        if (d > 190) { mode = 'lurk'; taunt = 4; } if (chase < 60 && (mineT -= dt) <= 0 && d < 70 && d > 14) { mineT = 4.2 + rnd() * 2.5; A.copy(T.f).negate(); B.copy(T.pos).addScaledVector(T.f, -4.5); G.weapons.enemyShot?.({ pos: B, dir: A, speed: 5, damage: 11 + threat, kind: 'mine', life: 14, from: T }); G.audio.play('enemy-mine', { pos: T.pos, gain: .6 }); } if ((taunt -= dt) <= 0 && d < 90) laugh(.8);
      }
      if (!road || s > road.len - 5) choose(); if (s < 0) s = 0; road.at(s, A); const lag = A.distanceTo(T.pos); if (lag < 11) s += Math.max(want, 8) * dt * 1.05; road.dir(s, B); X.crossVectors(B, UP).normalize(); Y.crossVectors(X, B);
      // It weaves, wider in rooms, and jinks once in a while; never while it pants
      if ((dodgeT -= dt) <= 0) { dodgeT = .7 + rnd() * .9; const k = rest > 0 || stun > 0 ? .6 : clamp(W.sd(T.pos.x, T.pos.y, T.pos.z) - 2.6, 0, 6), a = rnd() * 6.283; dodge.set(Math.cos(a) * k, Math.sin(a) * k * .8, 0); }
      A.addScaledVector(X, dodge.x).addScaledVector(Y, dodge.y); A.sub(T.pos); const L = A.length(); A.multiplyScalar(want * clamp(L / 5, .25, 1.12) / Math.max(L, .01)); if (sat && stun <= 0) A.set(0, W.sd(T.pos.x, T.pos.y - 2.4, T.pos.z) > .4 ? -5 : 0, 0); T.vel.lerp(A, 1 - Math.exp(-(stun > 0 ? 1.4 : 4.2) * dt));
      if (T.vel.length() < 2.5 && want > 8) { if ((stuckT += dt) > 1.6) { stuckT = 0; const p = road.at(Math.min(s, road.len), v3()); G.fx.burst(T.pos, col, 12, 10); T.pos.copy(p); W.collide(T.pos, 1.8); } } else stuckT = 0;
      const sp = T.vel.length(); if (stun > 0) { Q2.setFromAxisAngle(UP, 9 * dt * stun); T.f.applyQuaternion(Q2); } else if (sp > 2) { B.copy(T.vel).divideScalar(sp); T.f.lerp(B, 1 - Math.exp(-7 * dt)).normalize(); }
    }
    X.crossVectors(lastF, T.f); bank = damp(bank, clamp(-X.y * 14, -1, 1), 4, dt); lastF.copy(T.f); T.pos.addScaledVector(T.vel, dt); W.collide(T.pos, 1.7, A) && T.vel.addScaledVector(A, Math.max(0, -T.vel.dot(A)));
  }
  function flyVoice(dt) {
    voiceT += dt; if (voiceT < 1.1) { V.vel.multiplyScalar(Math.exp(-2.5 * dt)); V.pos.addScaledVector(V.vel, dt); W.collide(V.pos, 1); return; } const d = P.pos.distanceTo(V.pos), dc = V.pos.distanceTo(c.pos);
    if (!held && P.alive && d < 16 && !homeRoad) { if (d < 7) { held = true; G.audio.play('pickup-big', { pos: V.pos }); bells.say([7, 12, 10, 12], V.pos, { gap: .12 }); D.addScore(400, V.pos, 'Voice'); } A.subVectors(P.pos, V.pos).normalize().multiplyScalar(26); V.vel.lerp(A, 1 - Math.exp(-4 * dt)); }
    else if (held && P.alive && dc > 34 && !homeRoad) { // it keeps at the pilot's shoulder, just inside the glass's view
      A.set(3.4, 1.7, -9).applyQuaternion(P.quat || G.gfx.camera.quaternion).add(P.pos); A.sub(V.pos); const L = A.length(); A.multiplyScalar(Math.min(62, L * 5) / Math.max(L, .01)); A.add(P.vel); V.vel.lerp(A, 1 - Math.exp(-8 * dt)); if (L > 60) { V.pos.copy(P.pos); V.vel.set(0, 0, 0); } if (Math.random() < dt * .35 && !bells.busy) bells.say([[0, 7], [12, 10], [3, 7, 10]][Math.floor(Math.random() * 3)], V.pos, { gap: .15, gain: .35 }); }
    else if (homeRoad || voiceT > 26 || held && dc <= 34 && W.clear(V.pos, c.pos, .3) || held && !P.alive || held && dc < 20) {
      if (!homeRoad) { homeRoad = new Road(G, V.pos, c.pos); hs = 2; bells.say([0, 4, 7, 12, 16], V.pos, { gap: .1 }); } const v = held ? 40 : 24; homeRoad.at(hs, A); if (A.distanceTo(V.pos) < 9) hs += v * dt; if (hs > homeRoad.len - 2 && dc < 14) A.copy(c.pos).setY(c.pos.y + .9); A.sub(V.pos); const L = A.length(); A.multiplyScalar(v * clamp(L / 5, .3, 1.2) / Math.max(L, .01)); V.vel.lerp(A, 1 - Math.exp(-6 * dt)); if (dc < 4.8 || voiceT > 160) land(); }
    else { A.set(Math.sin(t * .9), Math.sin(t * 1.7) * 1.3, Math.cos(t * .8)).multiplyScalar(1.6); V.vel.lerp(A, 1 - Math.exp(-2 * dt)); }
    V.pos.addScaledVector(V.vel, dt); if (dc > 7) W.collide(V.pos, .6); if (!trail) trail = G.fx.trail(col, .5, 16, .7); trail?.push?.(V.pos);
  }
  function land() { mode = 'home'; voice.show(V.pos, 0, false); trail?.end(); trail = null; empty(G, i, false); c.charge = 1; G.fx.burst(c.pos, col, 60, 26, { life: 1.3 }); G.weapons.bloom?.(c.pos, col, 18, .7, 2.4); G.fx.flash(c.pos, col, 1400, 70, .7); G.audio.play('chime-ring', { pos: c.pos }); D.addScore(held ? 900 : 400, c.pos, held ? 'Voice brought home' : 'Voice home'); D.wake(c, i, { budget: .6 }); }
  const site = {
    kind: 'thief', get busy() { return mode === 'run' || mode === 'voice'; },
    goal() { return mode === 'home' ? c.pos : mode === 'voice' ? held ? c.pos : V.pos : T.pos; },
    text: () => mode === 'home' ? 'Hold until the note settles' : mode === 'voice' ? held ? 'Lead the voice home to its chime' : homeRoad ? 'The voice is finding its own way home' : 'Gather up the voice' : mode === 'run' ? sat ? 'Shoot the thief, it has sat down' : rest > 0 ? 'Shoot the thief now, it is out of breath' : 'Chase the thief. Shoot it when it stops' : 'Find who took the voice of this chime',
    // A shot at the dark chime: a dull sound, and a word about why
    shot: () => c.state !== 'asleep' ? STAY : mode === 'voice' ? held ? BRING : homeRoad ? WAIT : TOUCH : CATCH, instead: () => c.state !== 'asleep' || held || homeRoad ? null : mode === 'voice' ? V.pos : T,
    hit() { if (mode === 'lurk' || mode === 'run') if (refuse <= 0) { refuse = 14; G.events.emit('toast', { text: 'It has no voice to answer with', sub: 'Follow the glow. The thief is carrying it.', tone: 'info' }); } if (mode === 'lurk' && T.pos.distanceTo(c.pos) < 45) bolt(); return 'nothing'; },
    update(dt) {
      t += dt; refuse -= dt; hurtS -= dt; safe = Math.max(0, safe - dt); flash *= Math.exp(-6 * dt); bells.update(dt);
      if (T.alive) {
        run(dt); const pant = rest > 0, d = T.pos.distanceTo(P.pos); open = damp(open, stun > 0 ? .8 : pant ? .62 : mode === 'lurk' ? .32 : .05, 5, dt); pose(rig, T, 1, pant ? 1 : .55, open, shells, dt, pant); O.copy(T.f).multiplyScalar(.1).add(T.pos); drawVoice(G, voice, O, t, col, (pant || stun > 0 ? 1.25 : .8) * (d < 260 ? 1 : 0), .95);
        const g = G.weapons.draw?.glow; if (pant && g) { const p = t * 1.3 % 1; g.put(7, T.pos, T.pos, 8, WHITE, .5, p); } if (mode === 'run') { if (!trail) trail = G.fx.trail(col, .9, 40, 1.8); A.copy(T.f).multiplyScalar(-3).add(T.pos); trail?.push?.(A); } if (d < 150) { if (!hum) hum = G.audio.loop('chime-hum', { pos: T.pos, gain: .01 }); hum?.set?.({ pos: T.pos, gain: .85, rate: 1.5 + .12 * Math.sin(t * 5) - (pant ? .25 : 0) }); } else if (hum) { hum.stop?.(.5); hum = null; }
        c.charge = 0; G.props.setChime?.(i, { charge: 0, state: 'asleep' });
      } else if (mode === 'voice') { flyVoice(dt); if (mode === 'voice') drawVoice(G, voice, V.pos, t, col, 1.2, 1); G.props.setChime?.(i, { charge: 0, state: 'asleep' }); }
      else if (c.state === 'waking') D.outlast(c, i);
      for (let k = ghosts.length - 1; k >= 0; k--) { const g = ghosts[k]; g.age += dt; g.road.at(g.s += 27 * dt, A); B.subVectors(A, g.pos); if (B.lengthSq() > .001) g.f.lerp(B.normalize(), 1 - Math.exp(-8 * dt)).normalize(); g.pos.copy(A); if (!g.alive || g.age > 6 || g.s > g.road.len - 2) { unlist(g); g.rig.give(); ghosts.splice(k, 1); continue; } pose(g.rig, g, .56 * clamp((6 - g.age) * 1.5), .5, .05, 3, dt, false); G.gfx.addLight(g.pos, col, 40, 16); }
    },
    retry() { if (mode === 'run') { mode = 'lurk'; taunt = 3; breath = WIND; } if (mode === 'voice' && voiceT > 1.1 && !homeRoad) { homeRoad = new Road(G, V.pos, c.pos); hs = 2; } },
    // The pilot of the demo: chase, shoot, gather, go home
    bot() { if (mode === 'home') return null; if (mode === 'voice') return homeRoad ? { goal: c.pos } : held ? { goal: c.pos, peace: true, only: true } : { goal: V.pos, peace: true, only: true }; const d = P.pos.distanceTo(T.pos); const see = d < 85 && W.clear(P.pos, T.pos, .2); return { goal: T.pos, target: see ? T : null, first: true, peace: !see && G.enemies.count(P.pos, 45) < 1 }; },
    debug: { T, V, rig, get mode() { return mode; }, get shells() { return shells; }, get rest() { return rest; }, get breath() { return breath; }, get chase() { return chase; }, set chase(v) { chase = v; }, get held() { return held; }, get at() { return at; }, get ghosts() { return ghosts; }, set rest(v) { rest = v; }, bolt },
    dispose() { if (gone) return; gone = true; off?.(); unlist(T); for (const g of ghosts) { unlist(g); g.rig.give(); } ghosts.length = 0; hum?.stop?.(.2); hum = null; trail?.end?.(); trail = null; bells.clear(); rig.give(); voice.give(); empty(G, i, false); }
  };
  off = G.events.on('chime-singing', e => { if (e.i === i) site.dispose(); }); return site;
}
