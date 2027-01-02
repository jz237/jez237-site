// A chime that wakes only to daylight. A lens in the rock lets a shaft of it in; great mirrors on brass forks must hand it on.
// Shoot a mirror and it turns to its next rest. Whatever stands in the shaft burns, and the ship drinks from it.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, damp } from '../../core/noise.js';
import { createChime } from './chime.js'; import { none, shut, task, SHUT, STAY, PLAIN } from './say.js';
import { Rig, artOf, segDist, paint, v3, UP, WHITE } from './kit2.js';
const A = v3(), B = v3(), C = v3(), N = v3(), D0 = v3(), H = v3(), Y = v3(), Z = v3(), Q = new THREE.Quaternion(), M4 = new THREE.Matrix4(), SEGS = 8, REACH = 95;
const TURN = .8, REST = .5, HOLD = 2, BURN = 46; // seconds to turn, seconds before it can be turned again, seconds on the chime, damage a second
const TURN_IT = none('Turn the mirrors'), REST_IT = shut('Let the light rest'), RIGHT = none('Done'), TURN_ME = task('Turn it');

// ---------------------------------------------------------------- finding places to stand, with a way through that is proved by casting it
function layout(G, c, r, want) {
  const W = G.world, node = G.level.nodes[c.node], rad = node?.rad || [c.r, c.r, c.r], lines = []; for (const e of G.level.edges) for (let i = 1; i < e.pts.length; i++) { const a = v3(...e.pts[i - 1]), b = v3(...e.pts[i]); if (Math.min(a.distanceTo(c.pos), b.distanceTo(c.pos)) < 70) lines.push([a, b]); }
  const rdir = (out, up = 0) => { const q = r.dir(); return out.set(q[0], q[1] + up, q[2]).normalize(); }, inWay = p => lines.some(([a, b]) => segDist(p, a, b) < 6.6 && p.distanceTo(c.pos) > 9);
  const spot = near => { for (let i = 0; i < 30; i++) { const p = v3(), q = rdir(A), k = near ? 1 : .45 + .5 * r(); p.set(c.pos.x + q.x * rad[0] * k, c.pos.y + q.y * rad[1] * k * .85, c.pos.z + q.z * rad[2] * k); if (W.air(p.x, p.y, p.z) < 4.7 || p.distanceTo(c.pos) < 13 || inWay(p) || G.level.liquid && p.y < G.level.liquid.y + 5) continue; return p; } return null; };
  const kink = (a, m, b) => { const d = A.subVectors(a, m).normalize().dot(B.subVectors(b, m).normalize()); return d > -.72 && d < .90; }, far = (a, b, skip, L, gap) => L.every(m => m === skip || m === a || m === b || segDist(m, a, b) > gap);
  for (let tries = 0; tries < 700; tries++) {
    const n = tries < 420 ? want : tries < 600 ? Math.max(2, want - 1) : 1, L = []; let ok = true;
    // built backwards: the last mirror must see the chime, each one before it must see the next
    for (let i = 0; i < n && ok; i++) { const p = spot(), next = L[0] || c.pos; if (!p || L.some(m => m.distanceTo(p) < 13)) { ok = false; break; } const d = A.subVectors(next, p).normalize(); B.copy(p).addScaledVector(d, .1); if (!W.clear(p, next, L[0] ? 1.5 : .9, true) || (L[0] && !kink(p, L[0], L[1] || c.pos)) || (L[0] && segDist(c.pos, p, next) < 8.5) || !far(p, next, null, L, 6)) { ok = false; break; } L.unshift(p); }
    if (!ok) continue; const first = L[0], next = L[1] || c.pos; let lens = null;
    for (let k = 0; k < 26 && !lens; k++) { rdir(D0, .5); const h = W.raycast(first, D0, 62, 0); if (h < 15) continue; const at = first.clone().addScaledVector(D0, h); W.normal(at, N); if (-N.dot(D0) < .45) continue; const o = at.clone().addScaledVector(N, 1.3); if (!kink(o, first, next) || !W.clear(o.clone().addScaledVector(D0, -3), first, 1.3, true) || segDist(c.pos, o, first) < 8.5 || !far(o, first, null, L, 6) || inWay(o)) continue; lens = { pos: o, n: N.clone() }; }
    if (!lens) continue; const M = L.map((pos, i) => { const inn = (i ? L[i - 1] : lens.pos).clone().sub(pos).normalize(), out = (L[i + 1] || c.pos).clone().sub(pos).normalize(); return { pos, inn, out }; });
    // the other rests of each mirror: some look at a wrong mirror, the rest at far walls, none at the chime
    for (const [i, m] of M.entries()) {
      const count = Math.min(5, (n < 3 ? 4 : 3) + (r() < .35 ? 1 : 0)), outs = [m.out]; for (let t = 0; t < 160 && outs.length < count; t++) { const o = M[Math.floor(r() * n)], d = v3(); if (t < 30 && o !== m && o !== M[i + 1] && o !== M[i - 1]) d.subVectors(o.pos, m.pos).normalize(); else rdir(d); const dt = d.dot(m.inn); if (dt < -.72 || dt > .93 || outs.some(q => q.dot(d) > .84)) continue; A.copy(m.pos).addScaledVector(d, 120); if (segDist(c.pos, m.pos, A) < 7.5) continue; const h = W.raycast(m.pos, d, REACH, .2); if (h >= 0 && h < 10) continue; outs.push(d); }
      if (outs.length < 2) { ok = false; break; } const rests = outs.map(o => o.clone().add(m.inn).normalize());
      // the post goes to near rock, down if it can, and never through the light
      let post = null, bs = 1e9; for (let k = 0; k < 40; k++) { const d = k ? rdir(v3(), -.6) : v3(0, -1, 0); if (d.dot(m.inn) > .55 || outs.some(o => o.dot(d) > .62) || rests.some(o => Math.abs(o.dot(d)) > .93)) continue; const h = W.raycast(m.pos, d, 60, 0); if (h < 5.2 || W.raycast(m.pos, d, h - 1, .3, true) >= 0) continue; const s = h * (1.25 - .45 * -d.y); if (s < bs) { bs = s; post = { d, h }; } } if (!post) { ok = false; break; } m.post = post;
      const e1 = v3().crossVectors(post.d, Math.abs(post.d.y) < .9 ? UP : v3(1, 0, 0)).normalize(), e2 = v3().crossVectors(post.d, e1), sol = rests[0]; rests.sort((a, b) => Math.atan2(a.dot(e2), a.dot(e1)) - Math.atan2(b.dot(e2), b.dot(e1))); m.rests = rests; m.sol = rests.indexOf(sol); m.k = (m.sol + 1 + Math.floor(r() * (rests.length - 1))) % rests.length;
    }
    if (ok) return { lens, M, n };
  } return null;
}

export function createMirror(G, D, c, i, { level, rnd, threat }) {
  const want = threat > 3.2 ? 4 : threat > 1.7 ? 3 : 2, plan = layout(G, c, rnd, want); if (!plan) { c.kind = 'chime'; return createChime(G, D, c, i); }
  const art = artOf(G), W = G.world, P = G.player, { lens, M } = plan, { a: glow, day } = paint(G, i), seg = Array.from({ length: SEGS }, () => ({ a: v3(), b: v3(), k: 1, r: 1 })); let nSeg = 0, end = { kind: '', pos: v3(), n: v3() }, dirty = true, traceT = 0, t = 0, busy = false, on = 0, hum = null, burnT = 0, best = 0, stuck = 0, taught = false, told = false, off = null, gone = false, waking = false, chain = [], meltT = 0, melt = null, wokeT = 0, sparkT = 0, power = 1, drinkT = 0, refuse = 0, need = 0, checkT = 0;
  const eye = Rig.take(G, 'lens'); { const d = v3().subVectors(M[0].pos, lens.pos).normalize(); lens.dir = d; Q.setFromUnitVectors(Z.set(0, 0, 1), d); eye.set(0, lens.pos, Q); eye.ca.copy(day); eye.cb.copy(day); G.gfx.addGlow(A.copy(lens.pos).addScaledVector(d, 4), day, .9); }
  const site = { kind: 'mirror', lines: M.map((m, j) => [(j ? M[j - 1].pos : lens.pos).toArray(), m.pos.toArray()]).concat([[M[M.length - 1].pos.toArray(), c.pos.toArray()]]) }; // nothing may grow across the light
  for (const [j, m] of M.entries()) {
    m.i = j; m.n = m.rests[m.k].clone(); m.from = m.n.clone(); m.turn = 0; m.wait = 0; m.hurt = 0; m.lit = 0; m.beam = 0; m.flash = 0; m.h = v3(1, 0, 0); m.spin = 0; m.rig = Rig.take(G, 'mirror'); m.rig.ca.copy(glow); m.rig.cb.copy(day); m.mid = m.pos.clone().addScaledVector(m.post.d, m.post.h * .45); m.foot = m.pos.clone().addScaledVector(m.post.d, m.post.h);
    const serves = () => m.k === m.sol; // it stands as it should, whether the light has reached it or not: no shot undoes that
    m.target = { pos: m.pos, radius: 3.9, alive: true, kind: 'prop', name: 'Mirror', get byHand() { return due() !== m; }, says: () => waking ? PLAIN : m.turn > 0 || m.wait > 0 ? SHUT : end.kind === 'chime' ? REST_IT : serves() ? RIGHT : TURN_ME, get weak() { return due() === m; }, get instead() { return serves() && end.kind !== 'chime' ? due()?.target || null : null; },
      hit: n => { if (waking || m.turn > 0 || m.wait > 0 || end.kind === 'chime') { m.flash = Math.max(m.flash, .15); return 'absorb'; } if (serves()) return 'nothing'; m.hurt += n; m.flash = Math.max(m.flash, .3); m.at = t; if (m.hurt >= 14) turn(m); return 'worked'; } }; G.targets.push(m.target);
    // the fork never turns; work out its frame, and the frame of the claw, once
    m.pq = new THREE.Quaternion().setFromUnitVectors(UP, A.copy(m.post.d).negate()); W.normal(m.foot, N); m.cq = new THREE.Quaternion().setFromUnitVectors(UP, N.addScaledVector(m.post.d, -1).normalize()); m.stem = m.pos.clone().addScaledVector(m.post.d, 5.0); m.len = v3(1, Math.max(.2, m.post.h - 5.0), 1);
  }
  function turn(m) { busy = true; m.hurt = 0; m.from.copy(m.n); m.k = (m.k + 1) % m.rests.length; m.turn = 1; m.lit = 1; stuck = Math.min(stuck, 16); G.audio.play('mirror-turn', { pos: m.pos, gain: 1, rate: .92 + m.k * .06 }); G.fx.ring?.(m.pos, m.n, glow, 7, .5); G.fx.sparks(A.copy(m.pos).addScaledVector(m.post.d, 4.4), A.copy(m.post.d).negate(), 10, { color: glow, speed: 9, spread: 1, life: .7, size: .05 }); }
  // How many of the first mirrors already hand the light the right way
  const right = () => { let n = 0; while (n < M.length && M[n].k === M[n].sol && !(M[n].turn > 0)) n++; return n; };

  // Follows the light. Mirrors catch it when it passes near their middle, so a true angle is always a true hit
  function trace() {
    nSeg = 0; chain.length = 0; melt = null; A.copy(lens.pos).addScaledVector(lens.dir, .9); D0.copy(lens.dir); let last = null, faint = false; for (const m of M) m.on = 0; end.kind = 'air';
    for (let s = 0; s < SEGS - 1; s++) {
      let d = REACH, hit = null, kind = 'air'; for (const m of M) { if (m === last) continue; B.subVectors(m.pos, A); const q = B.dot(D0); if (q < 1 || q > d) continue; if (B.lengthSq() - q * q < 2.7 * 2.7) { d = q; hit = m; kind = 'mirror'; } } { B.subVectors(c.pos, A); const q = B.dot(D0), x = B.lengthSq() - q * q; if (q > 1 && x < 4.6 * 4.6) { const h = q - Math.sqrt(4.6 * 4.6 - x) * .6; if (h < d) { d = h; hit = null; kind = 'chime'; } } }
      const h = W.raycast(A, D0, d, .15), S = seg[nSeg++]; S.a.copy(A); S.k = 1; S.r = 1.25;
      // rock that grew across the true path is burned away again; a hole is never needed twice
      const due = last ? last.k === last.sol && last.turn <= 0 && right() > last.i && (M[last.i + 1] === hit && hit || last.i === M.length - 1 && kind === 'chime') : hit === M[0]; if (h >= 0 && h < d - 3.6) { if (due) { melt = v3().copy(A).addScaledVector(D0, h + 1); } d = h; kind = 'rock'; hit = null; }
      if (kind === 'mirror') { S.b.copy(hit.pos); chain.push(hit); hit.on = 1; const f = D0.dot(hit.n); if (f > -.12) { end.kind = 'back'; end.pos.copy(hit.pos).addScaledVector(D0, -.6); S.b.copy(end.pos); end.n.copy(D0).negate(); hit.on = .25; return; } D0.addScaledVector(hit.n, -2 * f).normalize(); A.copy(hit.pos); last = hit; continue; }
      S.b.copy(A).addScaledVector(D0, d); end.kind = kind; end.pos.copy(S.b); if (kind === 'rock') { W.normal(S.b, end.n); if (nSeg < SEGS && !faint) { // bare rock gives a little of it back
        const f = D0.dot(end.n); D0.addScaledVector(end.n, -2 * f).normalize(); const F = seg[nSeg++]; F.a.copy(S.b).addScaledVector(end.n, .3); const q = W.raycast(F.a, D0, 24, 0); F.b.copy(F.a).addScaledVector(D0, q < 0 ? 24 : q); F.k = .16; F.r = 1.5; } } else end.n.copy(D0).negate(); return;
    }
  }
  function pose(m, form) {
    // the glass tips between the arms of the fork, and the fork turns on its post: a true mount, so every rest can be reached
    H.crossVectors(m.post.d, m.n); if (H.lengthSq() > .004) { H.normalize(); if (H.dot(m.h) < 0 && m.placed) H.negate(); m.h.copy(H); } m.placed = true; Y.crossVectors(m.n, m.h).normalize(); Q.setFromRotationMatrix(M4.makeBasis(m.h, Y, m.n)); const g = m.rig, wob = m.wob || 0; if (wob > .001) { Q.multiply(TQ.setFromAxisAngle(Z.set(1, 0, 0), wob * Math.sin(t * 46) * .02)); } g.set(0, m.pos, Q); Y.copy(m.post.d).negate(); Z.crossVectors(m.h, Y).normalize(); Q.setFromRotationMatrix(M4.makeBasis(m.h, Y, Z)); g.set(1, m.pos, Q); g.set(2, m.foot, m.pq, m.len); g.set(3, m.foot, m.cq);
    g.fx.set(m.lit * .8 + .12, m.flash, 0, form); let k = m.k; if (m.turn > 0) k = m.turn > .5 ? (m.k + m.rests.length - 1) % m.rests.length : m.k; g.pip.set(k, m.rests.length, m.beam * (m.on > .5 ? 1 : 0), 0); g.show(m.mid, 6 + m.post.h * .55);
  }
  const TQ = new THREE.Quaternion();
  function lights(k) {
    const cam = G.gfx.camera.position; let nL = 0; G.gfx.addLight(A.copy(lens.pos).addScaledVector(lens.dir, 2.6), day, 170 * k, 26, true);
    for (let s = 0; s < nSeg; s++) { const S = seg[s]; art.shaft(S.a, S.b, S.r, day, S.k * k, s * .37); if (S.k < .5) continue; const L = S.a.distanceTo(S.b), n = Math.min(4, Math.max(1, Math.round(L / 13))); for (let q = 0; q < n && nL < 14; q++) { A.lerpVectors(S.a, S.b, (q + .5) / n); if (A.distanceToSquared(cam) < 12000) { nL++; G.gfx.addLight(A, day, 38 * k, 17); } } }
    if (end.kind === 'rock' || end.kind === 'back') G.gfx.addLight(A.copy(end.pos).addScaledVector(end.n, 1.6), day, 260 * k, 30, true); else if (end.kind === 'chime') G.gfx.addLight(A.copy(end.pos).addScaledVector(end.n, 2.5), day, (200 + 320 * on / HOLD) * k, 34, true);
    for (const m of M) if (m.on > .5) G.gfx.addLight(A.copy(m.pos).addScaledVector(m.n, 1.6), day, 90 * m.beam * k, 20);
  }
  function glints(k) {
    const g = G.weapons.draw?.glow; if (!g) return; g.put(3, lens.pos, lens.pos, 7.5 * k, day, .8, 0, t * .01 % 1); g.put(4, lens.pos, lens.pos, 9, day, .7 * k); if (end.kind === 'rock' || end.kind === 'back') { A.copy(end.pos).addScaledVector(end.n, .4); g.put(6, A, A, 4.4, day, .9 * k, 0, t * .01); g.put(4, A, A, 6.5, day, .9 * k); } else if (end.kind === 'chime') { g.put(6, end.pos, end.pos, 5 + 3 * on / HOLD, day, 1.3 * k, 0, t * .01); g.put(4, end.pos, end.pos, 11, day, 1.1 * k); }
    for (const m of M) if (m.beam > .05 && m.on > .5) { A.copy(m.pos).addScaledVector(m.n, .5); g.put(6, A, A, 3.4 * m.beam, day, 1.1 * k, 0, .3 + m.i); g.put(4, A, A, 6, day, .8 * m.beam * k); }
  }
  // Which mirror to shoot now: the last one the light has reached, or, once the pilot has been lost a while, the first that is wrong
  const lost = () => stuck > 18, due = () => { const n = right(); if (n >= M.length) return null; if (lost()) return M[n]; for (let k = chain.length - 1; k >= 0; k--) if (chain[k].k !== chain[k].sol) return chain[k]; return M[n]; };
  function mark(dt) {
    const m = due(), g = G.weapons.draw?.glow; for (const q of M) { q.lit = damp(q.lit, q === m && !waking ? .75 + .25 * Math.sin(t * 5) : q.on > .5 ? .55 : .05, 5, dt); q.beam = damp(q.beam, q.on, 14, dt); q.flash *= Math.exp(-7 * dt); q.wob = Math.max(0, (q.wob || 0) - dt * 1.4); }
    if (!m || !g || waking) return; const p = (t * .6) % 1; g.put(7, m.pos, m.pos, 8.5, glow, .75 * (busy ? 1 : .6), p); if (p > .5) g.put(7, m.pos, m.pos, 8.5, glow, .5, p - .5);
    // lost for a while: a line of small lights shows where the shaft ought to go from here
    if (lost()) { const to = M[m.i + 1]?.pos || c.pos, L = m.pos.distanceTo(to), k = clamp((stuck - 18) / 2); for (let s = 5; s < L - 3; s += 3) { A.lerpVectors(m.pos, to, ((s + t * 5) % L) / L); g.put(4, A, A, .55, WHITE, (.8 + .4 * Math.sin(s + t * 4)) * k); } A.copy(to); g.put(7, A, A, 7, WHITE, .8 * k, (t * .8) % 1); }
  }
  function burn(dt) {
    burnT += dt; if (burnT > .1) { const n = BURN * burnT; burnT = 0; for (const e of [...(G.enemies.list || [])]) { if (e.pos.distanceToSquared(c.pos) > 9000) continue; for (let s = 0; s < nSeg; s++) { const S = seg[s]; if (S.k > .5 && segDist(e.pos, S.a, S.b) < e.radius + .9) { D0.subVectors(S.b, S.a).normalize(); e.hit(n, e.pos, D0, 'sun'); G.fx.sparks(e.pos, UP, 4, { color: day, speed: 13, spread: 1, life: .5, size: .06 }); if (Math.random() < .3) G.fx.smoke(e.pos, UP, 1.2, 1); break; } } } }
    // the ship may bathe in it
    let bath = false; if (P.alive) for (let s = 0; s < nSeg && !bath; s++) if (seg[s].k > .5 && segDist(P.pos, seg[s].a, seg[s].b) < 2.6) bath = true; if (bath) { P.refuel(22 * dt); if ((drinkT -= dt) <= 0) { drinkT = 1.6; if (P.light < P.lightMax - 4) G.audio.play('refill', { gain: .35, rate: 1.3 }); } }
  }
  Object.assign(site, {
    get busy() { return busy; }, goal() { const m = P.pos.distanceTo(c.pos) < c.r + 34 && !waking ? due() : null; return m ? m.pos : c.pos; },
    text: () => waking ? 'Hold until the note settles' : end.kind === 'chime' ? 'Let the light rest on it' : busy || P.pos.distanceTo(c.pos) < c.r + 30 ? lost() ? 'Shoot the marked mirror until the light follows the sparks' : 'Shoot the marked mirror to turn the light' : 'Bring daylight to the sleeping chime',
    // A shot at the chime itself does nothing, and it says so once
    shot: () => c.state !== 'asleep' ? STAY : end.kind === 'chime' ? REST_IT : TURN_IT, instead() { return c.state === 'asleep' && end.kind !== 'chime' ? due()?.target || null : null; },
    hit() { if (c.state === 'asleep' && refuse <= 0) { refuse = 14; if (told || !G.demo) G.events.emit('toast', { text: 'It does not stir', sub: 'Only daylight will wake this one. Turn the mirrors.', tone: 'info' }); told = true; } return 'nothing'; },
    update(dt) {
      t += dt; refuse -= dt; const near = P.pos.distanceTo(c.pos); if (!taught && near < c.r + 22) { taught = true; G.events.emit('toast', { text: 'This chime wakes to daylight', sub: 'Shoot a mirror and it turns to its next rest. Lead the shaft to the chime.', tone: 'info', time: 6.5 }); }
      let moving = false; for (const m of M) {
        if (m.hurt > 0 && t - (m.at || 0) > .7) m.hurt = 0; if (m.wait > 0) m.wait -= dt; if (m.turn > 0) { moving = true; m.turn -= dt / TURN; const k = clamp(1 - m.turn), e = k < .82 ? (k / .82) ** 2 * (3 - 2 * k / .82) : 1, to = m.rests[m.k]; A.copy(m.from); const dot = clamp(A.dot(to), -1, 1), an = Math.acos(dot); if (an > .001) { const sn = Math.sin(an); m.n.copy(A).multiplyScalar(Math.sin((1 - e) * an) / sn).addScaledVector(to, Math.sin(e * an) / sn).normalize(); } if (m.turn <= 0) { m.turn = 0; m.n.copy(to); m.wait = REST; m.wob = 1; dirty = true; settle(m); } }
      }
      // spires may grow where a mirror stands, or across the light
      if ((checkT -= dt) <= 0) { checkT = 1.1; for (const m of M) if (W.sd(m.pos.x, m.pos.y, m.pos.z) < 2.6) W.carve(m.pos, 6, { heat: .6 }); if (W.sd(lens.pos.x + lens.dir.x * 3, lens.pos.y + lens.dir.y * 3, lens.pos.z + lens.dir.z * 3) < 1) W.carve(A.copy(lens.pos).addScaledVector(lens.dir, 3), 4, { heat: .6 }); }
      if (moving || dirty || (traceT -= dt) <= 0) { traceT = .25; dirty = false; trace(); } if (melt && (meltT -= dt) <= 0) { meltT = .28; W.carve(melt, 3.4, { heat: 1, rough: .15 }); G.fx.explode(melt, { size: 3, color: day, heat: .8, smoke: .6, debris: 5, light: .4, shock: false }); dirty = true; }
      const hot = end.kind === 'chime', close = near < 150 || busy; const n = right(); if (n > best) { best = n; stuck = 0; } else if (busy && near < 90 && !hot && !waking) stuck += dt; best = Math.min(best, n + 1);
      if (close) { power = 1; lights(.94 + .06 * Math.sin(t * 2.3)); glints(1); burn(dt); if ((sparkT -= dt) <= 0 && near < 110) { sparkT = .09; if (end.kind === 'rock') { G.fx.sparks(end.pos, end.n, 2, { color: day, speed: 8, spread: .9, life: .7, size: .045 }); if (Math.random() < .12) G.fx.smoke(end.pos, end.n, 1.1, 1.6); } else if (hot) G.fx.burst(end.pos, day, 3, 10, { life: .8, size: .5 }); } }
      if (busy || near < 80) { if (!hum) hum = G.audio.loop('beam-loop', { pos: end.pos, gain: .01 }); hum?.set?.({ pos: end.pos, gain: hot ? .9 : .5, rate: 1 + .5 * on / HOLD }); } else if (hum) { hum.stop?.(.6); hum = null; }
      mark(dt); if (close) for (const m of M) pose(m, 1); else for (const m of M) m.rig.show(m.mid, 0, false); eye.fx.x = 1.1; eye.show(lens.pos, 7, close);
      if (c.state === 'asleep') {
        if (hot) { if (on === 0) { G.audio.play('beam-lock', { pos: c.pos }); G.gfx.shock(end.pos, 26, .04, .7); G.fx.flash(end.pos, day, 500, 40, .5); } on += dt; if (on >= HOLD) { waking = true; busy = true; for (const m of M) m.target.alive = false; G.weapons.bloom?.(c.pos, day, 16, .7, 2.2); G.fx.burst(c.pos, day, 50, 24, { life: 1.2 }); D.addScore(600, c.pos, 'Daylight'); D.wake(c, i, { budget: .7 }); } } else on = Math.max(0, on - dt * 2);
        if (c.state === 'asleep') { c.charge = clamp(on / HOLD); G.props.setChime?.(i, { charge: c.charge, state: 'asleep' }); }
      } else if (c.state === 'waking') D.outlast(c, i);
    },
    retry() { on = 0; stuck = Math.max(stuck, 0); dirty = true; },
    bot() { const m = due(); if (waking || !m) return waking ? null : { goal: c.pos, peace: false }; const see = P.pos.distanceTo(m.pos) < 80 && W.clear(P.pos, A.copy(m.pos).addScaledVector(B.subVectors(P.pos, m.pos).normalize(), 4), .4), wait = m.turn > 0 || m.wait > 0; return { goal: m.pos, target: see && !wait ? m.target : null, first: G.enemies.count(P.pos, 45) < 1 }; },
    debug: { M, lens, seg, get n() { return nSeg; }, get end() { return end; }, right, turn, get chain() { return chain; }, get stuck() { return stuck; }, set stuck(v) { stuck = v; } },
    dispose() { if (gone) return; gone = true; off?.(); art.drop(tail); hum?.stop?.(.2); hum = null; for (const m of M) { m.target.alive = false; const k = G.targets.indexOf(m.target); if (k >= 0) G.targets.splice(k, 1); m.rig.give(); } eye.give(); }
  });
  // Each time a mirror comes to rest: did that help?
  function settle(m) { trace(); const good = m.k === m.sol && right() > m.i; G.fx.sparks(A.copy(m.pos).addScaledVector(m.post.d, 4.4), UP, 6, { color: glow, speed: 6, spread: 1, life: .5, size: .05 }); if (good) { const next = M[m.i + 1]; G.audio.play('mirror-lit', { pos: next?.pos || c.pos, rate: Math.pow(2, [0, 3, 7, 12][m.i] / 12) }); if (next) { next.flash = 1; G.fx.ring?.(next.pos, next.n, day, 12, .7); G.fx.flash(next.pos, day, 260, 30, .5); } D.addScore(100 * (m.i + 1), m.pos, 'True'); G.weapons.pop?.(m.pos, day, 9, 1); } }
  // Glass discs are solid; the light is not
  G.colliders.push((p, r, vel) => { if (gone || c.state === 'singing') return; for (const m of M) { const x = p.x - m.pos.x, y = p.y - m.pos.y, z = p.z - m.pos.z, d2 = x * x + y * y + z * z; if (d2 > 30) continue; const h = x * m.n.x + y * m.n.y + z * m.n.z, th = .55 + r; if (Math.abs(h) > th || d2 - h * h > (3.4 + r * .5) ** 2) continue; const s = h >= 0 ? 1 : -1, k = th * s - h; p.x += m.n.x * k; p.y += m.n.y * k; p.z += m.n.z * k; const v = (vel.x * m.n.x + vel.y * m.n.y + vel.z * m.n.z) * s; if (v < 0) { vel.x -= m.n.x * v * s * 1.3; vel.y -= m.n.y * v * s * 1.3; vel.z -= m.n.z * v * s * 1.3; } } });
  // Once it sings, the shaft flares, thins to nothing, and the mirrors go back to dust
  const tail = dt => { wokeT += dt; t += dt; const f = clamp(1 - wokeT / 2.4), k = f * f * (1 + 1.6 * Math.exp(-wokeT * 3)); if (nSeg && k > .01) lights(k); for (const m of M) { m.lit = f; m.beam = f; pose(m, clamp(1.25 - wokeT / 2.2)); } eye.fx.x = f; eye.fx.w = clamp(1.25 - wokeT / 2.2); eye.show(lens.pos, 7); if (wokeT > 2.8) { site.dispose(); return true; } return false; };
  off = G.events.on('chime-singing', e => { if (e.i !== i || gone) return; hum?.stop?.(1.5); hum = null; G.gfx.addGlow(A.copy(lens.pos).addScaledVector(lens.dir, 4), day, -.9); for (const m of M) { m.target.alive = false; const k = G.targets.indexOf(m.target); if (k >= 0) G.targets.splice(k, 1); } art.tail(tail); });
  trace(); return site;
}
