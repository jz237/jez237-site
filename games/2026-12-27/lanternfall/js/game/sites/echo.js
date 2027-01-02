// Echo: the chime will not be shot awake, it wants to be answered. It sings a phrase on glass bells hung round it; shoot the bells in the same order. Three notes, then four, then five.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../../core/noise.js';
import { siteKit, GOLD, WHITE, UP } from './kit.js'; import { say, none, shut, task, SHUT, STAY, PLAIN } from './say.js';
const LISTEN = shut('Listen'), ORDER = task('Shoot in that order'), NEXT = task('Shoot this one'), LIT = say('spare', 'The lit one first'), ONE = none('Use single shots'), HEAR = none('Listen first'), BELLS = none('Shoot the bells first');
const V = new THREE.Vector3(), W = new THREE.Vector3(), N = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), C = new THREE.Color(), BAD = new THREE.Color(1, .16, .08);
// A low, slow scale with no wrong neighbours: big bells are low, small ones high, and they hang in that order from left to right
const SCALE = [-9, -7, -4, -2, 0, 3], HUES = [[1, .20, .12], [1, .60, .16], [.66, .95, .30], [.18, .90, .74], [.28, .52, 1], [.84, .40, 1]], SIZES = [2.05, 1.8, 1.55, 1.35, 1.15, 1], STAGES = [3, 4, 5], BLIND = /^(nova|singularity|dawn|comet|song|explode|vesper|kindle|seedstone|secondwind)/;
export function createEcho(G, D, c, i, { rnd, threat }) {
  const K = siteKit(G), P = G.player, count = threat < 1.8 ? 5 : 6, head = c.pos.clone().setY(c.pos.y + 7.4), front = new THREE.Vector3(), stand = new THREE.Vector3(); K.warm();
  // Something to shoot at may be wider than what it stops a ship with (a coral, a loom): a bell behind its edge would be in full view, and no shot from here would reach it
  const caught = (from, p) => { V.subVectors(p, from); V.y -= 1.3; const L = V.length(); V.divideScalar(L || 1); return G.targets.some(t => t.landmark && t.alive && W.copy(from).addScaledVector(V, clamp(N.subVectors(t.pos, from).dot(V), 0, L)).distanceTo(t.pos) < t.radius + .5); };
  // They hang in a fan on the side with the most room, so that all of them can be seen from one place: the roomiest sides are tried in turn, and the first that hides none is taken
  const spots = []; { const sides = [], S1 = new THREE.Vector3(); let least = 1e9; const level = G.level, near = G.world.route(new THREE.Vector3(...level.start.pos), c.pos, e => e.kind === 'way'), came = near[Math.max(0, near.length - 5)] || P.pos; for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283; V.set(Math.cos(a), 0, Math.sin(a)); const h = G.world.raycast(c.pos, V, 44, 2, true), open = h < 0 ? 44 : h, s = open + 9 * V.dot(W.subVectors(came, c.pos).normalize()); sides.push({ s, f: V.clone(), at: c.pos.clone().addScaledVector(V, Math.min(open - 2, 28)) }); }
    sides.sort((a, b) => b.s - a.s); const more = []; for (const k of [.7, .5]) for (const q of sides.slice(0, 12)) more.push({ f: q.f, at: q.at.clone().sub(c.pos).multiplyScalar(k).add(c.pos) }); for (const q of [...sides.slice(0, 5), /* no such luck: then every other side, and nearer to the chime */ ...sides.slice(5, 14), ...more]) { S1.crossVectors(UP, q.f).normalize(); const set = []; let bad = 0; for (let b = 0; b < count; b++) { const p = hang(b, q.f, S1, q.at); set.push(p); bad += (G.world.clear(q.at, p, .4, true) && G.world.clear(q.at, W.copy(p).setY(p.y - 1.4), .4, true) && !caught(q.at, p) ? 0 : 3) + (G.world.sd(p.x, p.y - 1.5, p.z) < 2 ? 1 : 0); } if (bad < least) { least = bad; front.copy(q.f); stand.copy(q.at); spots.splice(0, 9, ...set); } if (!bad) break; } }
  const bells = [], seq = [];
  for (let b = 0; b < count; b++) {
    const pos = spots[b];
    const color = new THREE.Color(...HUES[b]), B = { b, pos, mid: new THREE.Vector3(), size: SIZES[b] * (count === 5 ? 1.05 : 1), color, note: Math.pow(2, SCALE[b] / 12), lit: 0, rung: 9, wrong: 0, hint: 0, sw: new THREE.Vector3(), sv: new THREE.Vector3(), pk: -1, back: false, hung: 0, seed: rnd() };
    B.mid.copy(pos).y -= .85 * B.size; B.target = { pos: B.mid, radius: 1.05 * B.size + .55, alive: true, kind: 'prop', bell: b, byHand: true, says: q => bellSays(B, q), get weak() { return misses >= 2 && state === 'hear' && seq[k] === b; }, hit: (n, p, dir, kind) => struck(B, dir, kind), push: v => B.sv.addScaledVector(v, .03) }; bells.push(B); G.targets.push(B.target);
  }
  // A clear place near where a bell ought to hang
  function hang(b, front, side, from) {
    const f = count > 1 ? b / (count - 1) * 2 - 1 : 0, a = f * 1.15, pos = new THREE.Vector3(); let room = -1e9;
    for (let j = 0; j < 100; j++) { const k = Math.min(j, 30) + (j % 7) * .3, d = 14 + (j % 5) * .9 * (j & 1 ? 1 : -1), y = 3.6 - Math.abs(f) * 2.2 + (b & 1 ? 2.4 : -1.4) + ((j * .37) % 1 - .5) * k * .28, q = a + ((j * .61) % 1 - .5) * k * .012; V.copy(c.pos).addScaledVector(front, Math.cos(q) * d).addScaledVector(side, Math.sin(q) * d); V.y += y; const s = Math.min(G.world.air(V.x, V.y, V.z), 3.4) - k * .05 - (G.world.clear(from, V, .8, true) ? 0 : 3); if (s > room) { room = s; pos.copy(V); } if (s > 3) break; }
    return pos;
  }
  // hush: nobody near. sing: the chime plays. hear: your turn. sour: a wrong note dies away. sweet: a phrase is finished
  let state = 'hush', t = 0, stage = 0, k = 0, playT = 0, at = 0, hits = [], last = null, lastT = -9, fails = 0, misses = 0, told = 0, gone = false, show = 0, quiet = 0, freeT = 1, spared = false;
  // The tune grows by a note or two each time, and never sounds the same bell twice running (one long burst must not count as two notes)
  const compose = () => { while (seq.length < STAGES[stage]) { let b = Math.floor(rnd() * count); if (seq.length && b === seq[seq.length - 1]) b = (b + 1 + Math.floor(rnd() * (count - 1))) % count; if (seq.length > 1 && b === seq[seq.length - 2] && rnd() < .7) b = (b + 1) % count === seq[seq.length - 1] ? (b + 2) % count : (b + 1) % count; seq.push(b); } };
  compose();
  function ring(B, loud, back) { B.lit = Math.max(B.lit, loud); B.rung = 0; B.pk = 0; B.back = back; B.sv.addScaledVector(V.set(rnd() - .5, 0, rnd() - .5), 1.6); G.audio.play('echo-right', { pos: B.mid, rate: B.note, gain: .75 + .35 * loud }); G.fx.ring(B.mid, V.subVectors(G.gfx.camera.position, B.mid).normalize(), B.color, 3 + B.size * 2.2, .55); G.fx.burst(B.mid, B.color, 10, 6, { radius: B.size * .5 }); }
  const again = (s = 'sing', wait = .7) => { state = s; t = -wait; at = 0; k = 0; last = null; };
  // Weapons that touch several things at once would play a chord, so only the bell nearest the sight line speaks
  function struck(B, dir, kind) { if (dir) B.sv.addScaledVector(dir, 2.2 / B.size); if (gone || c.state !== 'asleep') return 'absorb'; if (BLIND.test(kind || '')) return 'nothing'; if (state === 'hear' && B.b !== seq[k] && G.weapons.aimTarget && G.weapons.aimTarget === bells[seq[k]]?.target) B = bells[seq[k]]; /* the sights rest on the right one: the other barrel has only brushed its neighbour */ if (state === 'hear' && last && B !== last && B.b !== seq[k] && G.weapons.aimTarget === last.target) return 'absorb'; /* or on the one that has just rung: this was the end of the same burst */ if (hits.length < 12) hits.push(B); if (state !== 'hear' || deaf(B)) return 'absorb'; let b = B, a = 9; for (const o of hits) { const q = off(o); if (q < a) { a = q; b = o; } } return b.b === seq[k] ? 'worked' : 'wrong'; }
  const off = B => K.aim(B.mid) - Math.atan(B.size / Math.max(3, B.mid.distanceTo(P.pos))), deaf = B => B === last || last && G.time - lastT < .12; // it still rings from the last shot, and makes no second note of it
  function bellSays(B, q) { return gone || c.state !== 'asleep' ? PLAIN : BLIND.test(q.kind) ? ONE : state !== 'hear' ? LISTEN : deaf(B) ? PLAIN : misses < 2 ? ORDER : B.b === seq[k] ? NEXT : LIT; } // which one is next is told once it is lit
  function answer(B) {
    const same = B === last; if (same && G.time - lastT < .6) { lastT = G.time; return; } if (last && !same && G.time - lastT < .12) return; lastT = G.time;
    if (state === 'hush') { again('sing', .5); return; } if (state !== 'hear') { if (!same) { B.lit = Math.max(B.lit, .25); last = B; } return; }
    if (B.b === seq[k]) { last = B; k++; t = 0; ring(B, 1, true); G.weapons.pop?.(B.mid, B.color, 3 + B.size, 1); c.charge = (stage + k / seq.length) / 3; D.addScore(40, B.mid, undefined, 'note'); if (k >= seq.length) { state = 'sweet'; t = 0; misses = 0; spared = false; stage++; } return; }
    if (same) return; // still ringing from the last shot
    // The first wrong note of a phrase costs nothing: the bell shakes its head, and the song waits where it was. A perfect ear has none of them
    if (!spared) { spared = true; last = B; misses++; fails++; t = 0; B.wrong = .7; B.lit = .35; G.audio.play('echo-right', { pos: B.mid, rate: B.note * .94, gain: .4 }); if (misses === 2) lit(); return; }
    // The next one comes straight back at you
    last = B; misses++; fails++; B.wrong = 1; B.lit = .6; G.audio.play('echo-wrong', { pos: B.mid }); G.audio.play('echo-right', { pos: B.mid, rate: B.note * .94, gain: .5 }); V.copy(P.pos).addScaledVector(P.fwd, 1.5); V.y -= .6; G.fx.arc(B.mid, V, BAD, .16, .35); G.fx.sparks(B.mid, UP, 18, { color: BAD, speed: 12, spread: 1.6, life: .6 }); P.light = Math.max(0, P.light - 10); P.shake(.22); G.gfx.shock(B.mid, 14, .03, .4); again('sour', 0);
    if (misses === 2) lit();
  }
  const lit = () => K.say('Listen again', 'The next bell will light up for you.', 'info', 3.5);
  const S = {
    kind: 'echo', busy: false, lines: spots.map(p => [stand.toArray(), p.toArray()]), // nothing may grow across these
    goal: () => state === 'hush' ? c.pos : stand,
    text() { if (c.state === 'waking') return 'Hold until the note settles'; const n = seq.length; return state === 'hush' ? 'Go to the chime with the glass bells' : state === 'hear' ? `Shoot the bells in that order, ${k} of ${n}` : state === 'sweet' ? 'It likes that' : `Listen, ${n} notes`; },
    shot: () => c.state !== 'asleep' ? STAY : gone ? SHUT : state === 'hear' ? BELLS : HEAR, instead: () => state === 'hear' && misses >= 2 ? bells[seq[k]]?.target || null : null, lead: () => spots[count >> 1], // which bell comes next is not given away before the second mistake
    hit() { if (c.state === 'asleep' && state === 'hush') again('sing', .4); return 'nothing'; }, // in your turn a stray shot at the chime behind the bells is not heard
    update(dt) {
      t += dt; const d = P.pos.distanceTo(c.pos); show = damp(show, d < 150 ? 1 : 0, 2, dt);
      if (hits.length) { let b = null, a = 9; for (const B of hits) { const q = off(B); if (q < a) { a = q; b = B; } } hits.length = 0; if (b) answer(b); }
      // Rock that grows over a bell melts off it again: a tune with a buried note could never be answered
      if ((freeT -= dt) <= 0 && d < 80 && !gone) { freeT = 1.1; for (const B of bells) if (G.world.sd(B.mid.x, B.mid.y, B.mid.z) < .8 + B.size * .6) G.world.carve(B.mid, 3 + B.size, { heat: .5 }); if (G.world.sd(stand.x, stand.y, stand.z) < 1.8) G.world.carve(stand, 4.5, { heat: .4 }); }
      if (c.state === 'asleep') {
        if (state === 'hush') { if (d < 48 && P.alive && G.world.clear(P.pos, c.pos, .3)) { again('sing', 1.2); S.busy = true; if (!told++) K.say('It wants an answer', 'Listen, then shoot the bells in the same order.', 'info', 5.5); } }
        else if (state === 'sing') { const gap = stage ? .52 : .62; if (t >= at * gap) { if (at < seq.length) { const B = bells[seq[at]]; ring(B, .95, false); at++; } else if (t >= at * gap + .25) { state = 'hear'; t = 0; k = 0; last = null; lastT = -9; G.audio.play('chime-hit', { pos: c.pos, gain: .4, rate: 1.5 }); } } if (d > 80) again('hush', 0); }
        else if (state === 'hear') { if (t > (k ? 6.5 : 9)) again('sing', .3); if (d > 80) again('hush', 0); }
        else if (state === 'sour') { if (t > 1.25) again('sing', .2); }
        else if (state === 'sweet') { if (t > .55 && !gone) { G.fx.burst(c.pos, GOLD, 40, 18); G.gfx.wave(c.pos, C.setRGB(...G.level.palette.glow), { speed: 40, life: 2, strength: .8 }); if (stage >= 3) { gone = true; G.audio.play('chime-ring', { pos: c.pos }); D.addScore(fails ? 400 : 1200, c.pos, fails ? 'Answered' : 'Perfect ear'); } else { compose(); again('sing', .8); G.audio.play('chime-hit', { pos: c.pos, rate: 1 + stage * .12 }); state = 'sing'; } } if (gone && t > 1.6) { G.targets.forEach(q => { if (q.bell !== undefined && bells.some(B => B.target === q)) q.alive = false; }); D.wake(c, i, { budget: .9 }); } }
        G.props.setChime?.(i, { charge: c.state === 'asleep' ? c.charge = Math.max(stage / 3, state === 'hear' ? (stage + k / seq.length) / 3 : stage / 3) : 1, state: c.state === 'asleep' ? 'asleep' : undefined });
      } else if (c.state === 'waking') D.outlast(c, i);
      draw(dt, 1); if (c.state === 'singing') bye();
    },
    // A phrase already given back goes on to the next by itself
    retry() { if (c.state === 'asleep' && state !== 'sweet') { state = 'hush'; t = 0; k = 0; at = 0; last = null; hits.length = 0; } },
    dispose() { unhook(); K.drop(S); },
    bot() { if (c.state !== 'asleep') return null; const foe = K.foe(50); if (state === 'hush') return { goal: stand, peace: !foe }; const B = bells[seq[k]], at = B ? post(B) : stand, now = state === 'hear' && G.time - lastT > .3 && (at.distanceTo(P.pos) < 2.5 || open(P.pos, B)); return { goal: at, target: now ? B?.target : null, first: !foe, peace: !foe && !now, hold: true, fine: true }; }
  };
  // The autopilot shoots only where no other bell hangs before the one it means, and moves a little aside if from the best place one does
  function open(from, B) { if (!B) return true; V.subVectors(B.mid, from); const L = V.length(); V.divideScalar(L || 1); return bells.every(o => { if (o === B) return true; const u = N.subVectors(o.mid, from).dot(V); return u < 0 || u > L + 1 || W.copy(from).addScaledVector(V, u).distanceTo(o.mid) > o.target.radius + .45; }) && G.world.clear(from, B.mid, .3, true); }
  function post(B) { if (B.post) return B.post; if (open(stand, B)) return B.post = stand; const p = new THREE.Vector3(); for (const r of [3, 5, 8, 11]) for (let j = 0; j < 12; j++) { const a = j / 12 * 6.283; p.copy(stand).add(V.set(Math.cos(a) * r, (j % 3 - 1) * r * .5, Math.sin(a) * r)); if (G.world.sd(p.x, p.y, p.z) > 2.6 && G.world.clear(stand, p, 1.6, true) && open(p, B)) return B.post = p; } return B.post = stand; }
  function unhook() { for (const B of bells) { B.target.alive = false; const n = G.targets.indexOf(B.target); if (n >= 0) G.targets.splice(n, 1); } }
  function draw(dt, all) {
    const hot = state === 'hear' && c.state === 'asleep', kk = G.weapons.kit; let top = 0; for (const B of bells) top = Math.max(top, B.lit); quiet = damp(quiet, state === 'sing' ? .55 + .45 * top : top * .8, 10, dt); for (const B of bells) {
      B.hung = damp(B.hung, 1, 1.5, dt); B.rung += dt; B.lit = damp(B.lit, 0, 2.6, dt); B.wrong = damp(B.wrong, 0, 1.6, dt); const next = hot && seq[k] === B.b, want = next && misses >= 2 ? .55 + .45 * Math.sin(G.time * 7) : 0; B.hint = damp(B.hint, want, 9, dt);
      // it swings on its thread like any bell
      B.sv.addScaledVector(B.sw, -26 * dt).multiplyScalar(Math.exp(-1.1 * dt)); B.sw.addScaledVector(B.sv, dt).clampLength(0, .5); Q.setFromEuler(E.set(B.sw.z + Math.sin(G.time * .8 + B.b) * .03, B.b * 1.1 + G.time * .12, -B.sw.x + Math.cos(G.time * .7 + B.b * 2) * .03)); const s = B.size * all, busy = c.state === 'waking' ? .35 + .3 * G.gfx.U.uBeat.value : 0, lit = B.lit * 1.25 + B.hint * .8 + busy, dim = 1 - .62 * quiet * clamp(1 - lit * 2);
      if (lit > .06) kk.glow.put(kk.GLOW.soft, B.mid, B.mid, s * (2.6 + 2.6 * Math.min(1, lit)), B.color, Math.min(1.2, lit) * 1.5);
      K.bell(B.pos, Q, s, C.copy(B.color).multiplyScalar(dim), lit / dim, B.rung, B.hint, B.wrong, B.seed); K.bellBrass(B.pos, Q, s, C.copy(B.color).lerp(BAD, B.wrong), 1.2 + lit * 5 + (hot ? .5 : 0));
      // a thread to the head of the chime. A note runs out along it when the chime sings, and home again when you answer
      if (B.pk >= 0) { B.pk += dt * 2.6; if (B.pk > 1.2) B.pk = -1; } V.copy(B.pos); V.y += .2 * s; K.string(head, V, .022, B.color, (.35 + lit * 1.6) * show * all, { sag: 1.1, swing: .02 + .30 * B.lit, waves: 2 + B.b, at: B.pk < 0 ? -1 : B.back ? 1 - B.pk : B.pk, pk: 1.4 });
      const n = B.mid.distanceTo(G.gfx.camera.position); if (n < 120) G.gfx.addLight(B.mid, C.copy(B.color).lerp(BAD, B.wrong), (16 + 260 * lit) * show, 13 + 14 * Math.min(1, lit)); if (next && misses >= 2) K.hoop(B.mid, V.subVectors(G.gfx.camera.position, B.mid).normalize(), 2.1 * B.size, .05, B.color, 1.2 + 2 * B.hint, { ticks: 16, turn: G.time });
    }
    // round the chime: as many beads as the phrase has notes, and how many you have given back
    if (c.state === 'asleep' && state !== 'hush') { const n = STAGES[Math.min(stage, 2)], w = V.subVectors(G.gfx.camera.position, c.pos).setY(0).normalize(), sd = W.crossVectors(UP, w); for (let q = 0; q < n; q++) { N.copy(c.pos).addScaledVector(w, 4.4).addScaledVector(sd, (q - (n - 1) / 2) * 1.8); N.y -= 7.6; const on = state === 'sweet' || (hot ? q < k : state === 'sing' && q < at), col = on && seq[q] !== undefined ? bells[seq[q]].color : GOLD; if (hot && !on || state === 'sour') C.copy(GOLD); else C.copy(col); kk.glow.put(kk.GLOW.soft, N, N, on ? 1.5 : .6, C, on ? 2.4 : .9); K.hoop(N, w, .62, .05, C, on ? 2.6 : .8); } }
  }
  // The bells are let go: they rise, ringing, and burst into light one after another
  function bye() { unhook(); const done = bells.map(() => false); K.after(S, 2.4, (f, dt) => { bells.forEach((B, n) => { const g = clamp((f * 2.4 - n * .22) / .7); if (g >= 1) { if (!done[n]) { done[n] = true; G.fx.shards(B.mid, 16, B.color, 9); G.fx.burst(B.mid, B.color, 20, 10); G.audio.play('echo-right', { pos: B.mid, rate: B.note * 2, gain: .5 }); } return; } B.rung += dt; V.copy(B.pos); V.y += g * g * 5; B.mid.copy(V).y -= .85 * B.size; Q.setFromAxisAngle(UP, g * 5 + B.b); K.bell(V, Q, B.size, B.color, .4 + g * 1.4, B.rung, 0, 0, B.seed); K.bellBrass(V, Q, B.size, B.color, 3); G.gfx.addLight(B.mid, B.color, 90 + 160 * g, 20); }); }); }
  return S;
}
