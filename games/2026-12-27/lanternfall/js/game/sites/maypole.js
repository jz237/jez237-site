// Unwound chime: the bell stands on a pole, and its three ribbons have come loose. Touch the end of one and it follows the ship. Fly round the pole, the way the ribbon leans, and it winds itself up: three turns each.
// The ribbons are real: a chain of points with weight and wind, laid round the pole by the angle at which you fly. Fly the wrong way and it comes off again.
// A hit knows how to make you drop it, but never for ever: after two drops, or a minute, nothing takes it out of your hand, and late in the day the pole begins to turn by itself. No shot is ever needed.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../../core/noise.js';
import { siteKit, GOLD, WHITE, UP } from './kit.js';
import { threads } from './constellation.js';
import { paint } from './kit2.js'; import { none, SHUT, STAY } from './say.js';
import { Ribbons, LINK, POLE, WIDE } from './maypole-ribbons.js';
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), V = v3(), W = v3(), A = v3(), B = v3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), C = new THREE.Color(), { sin, cos, PI, min, max, abs, floor, sign, hypot, atan2 } = Math, TAU = PI * 2;
const TOUCH = none('Touch a ribbon'), ROUND = none('Fly round the pole');
const TURNS = 3, LONG = 11, SLIP = 36, LEAVE = 1.5; // turns each, metres of loose ribbon, how far it reaches, the angle between the ship and the place where a taut ribbon leaves the pole

export function createMaypole(G, D, c, i, { level, rnd, threat }) {
  const K = siteKit(G), R = threads(G), P = G.player, world = G.world, kk = G.weapons.kit, ease = clamp(G.save.settings.difficulty ?? 1, 0, 2), hue = paint(G, i), Lq = level.liquid && c.pos.y > level.liquid.y ? level.liquid : null; K.warm(); R.warm();
  const body = Ribbons.take(G); let topY = c.pos.y - 8.7; W.set(c.pos.x, topY, c.pos.z); let h = world.raycast(W, V.set(0, -1, 0), 40, 0, false); if (h < 0) h = 40; if (Lq) h = min(h, topY - Lq.y); let long = clamp(h - 4.4, 8, 19), over = false; if (h < 16.5) { /* the floor is close: then the pole stands on the bell and not under it */ let q = world.raycast(W.setY(c.pos.y + 8.2), V.set(0, 1, 0), 40, 0, false); if (q < 0) q = 40; if (q - 2.6 > h - 4.4) { over = true; long = clamp(q - 2.6, 8, 19); topY = c.pos.y + 8 + long; } } body.u.uFin.value = over ? 0 : 1; body.top.set(c.pos.x, topY, c.pos.z, long);
  // ---- where to fly: the widest clear round, at the height that leaves most room
  let ring = 14, orbitY = topY - long * .5, bs = -1e9; for (const r of [12, 14, 16, 18]) for (let k = 0; k < 6; k++) { const y = topY - 1 - (long - 1) * k / 5; if (Lq && y < Lq.y + 5) continue; let w = 9; for (let j = 0; j < 20; j++) { const a = j / 20 * TAU; w = min(w, world.air(c.pos.x + sin(a) * r, y, c.pos.z + cos(a) * r)); } const s = min(w, 5) * 3 - abs(r - 15) * .5 - abs(k - 2) * .4; if (s > bs) { bs = s; ring = r; orbitY = y; } }
  for (let j = 0; j < 24; j++) { const a = j / 24 * TAU; V.set(c.pos.x + sin(a) * ring, orbitY, c.pos.z + cos(a) * ring); if (world.sd(V.x, V.y, V.z) < 3) world.carve(V, 5, { heat: 0, rough: .2 }); } // a pillar in the way of the dance gives way
  const gap = (long - 1.2) / 3, pitch = (gap - .5) / TURNS, wide = min(WIDE, pitch * .94) / 2; body.u.uWide.value = wide;
  // three colours that nobody can mix up: two of the hollow's own, if they differ enough, and the one of these that is farthest from them
  const unlike = (p, q) => abs(p.r - q.r) + abs(p.g - q.g) + abs(p.b - q.b), dyes = [[1, .30, .26], [1, .74, .22], [.16, .82, .62], [.62, .36, 1], [.96, .90, .80]].map(q => new THREE.Color(...q)), apart = (...have) => dyes.reduce((b, q) => { const s = min(...have.map(p => unlike(p, q))); return s > b[1] ? [q, s] : b; }, [dyes[0], -1])[0].clone();
  const hues = [new THREE.Color().copy(hue.a).lerp(WHITE, .08), null, new THREE.Color().copy(hue.b).lerp(WHITE, .08)]; if (unlike(hues[0], hues[2]) < .7) hues[2] = apart(hues[0]); hues[1] = apart(hues[0], hues[2]);
  let held = null, t = 0, theta = 0, thetaU = 0, spin = 0, spinV = 0, drops = 0, slips = 0, grace = 0, helpT = 0, told = 0, here = false, gone = false, called = false, sung = false, finale = -1, finished = 0, wrongT = 0, show = 0, away = 0, glowK = 0;
  const lines = hues.map((q, k) => { body.hue[k].copy(q); const a0 = rnd() * .6 + k * TAU / 3, L = { k, dir: k % 2 ? -1 : 1, a0, y0: .8 + k * gap, wound: 0, shown: 0, base: 0, done: false, lit: 0, held: false, len: LONG, tail: LONG, end: v3(), p: Array.from({ length: LINK }, () => v3()), o: Array.from({ length: LINK }, () => v3()), seed: rnd() * 9, turn: 0, quarter: 0 }; for (let j = 0; j < LINK; j++) { hang(L, j, L.p[j], 0); L.o[j].copy(L.p[j]); } L.end.copy(L.p[LINK - 1]); return L; });
  // where the loose end wants to float: out from the pole in a long curve that leans the way it wants to go
  function hang(L, j, o, time) { const s = j / (LINK - 1), a = rootA(L) + L.dir * (.35 + 1.05 * s * s) + .10 * sin(time * .8 + L.seed + s * 2), r = POLE + .1 + LONG * .86 * s, y = rootY(L) - 1.7 * s * s + (.5 * sin(time * 1.3 + L.seed + s * 4)) * s; return o.set(c.pos.x + sin(a) * r, y, c.pos.z + cos(a) * r); }
  function rootA(L) { return L.a0 + L.dir * L.shown * TAU + spin; } function rootY(L) { return topY - L.y0 - pitch * abs(L.shown); }
  const root = (L, o) => { const a = rootA(L), r = POLE + .07 + .03 * L.k; return o.set(c.pos.x + sin(a) * r, rootY(L), c.pos.z + cos(a) * r); };
  const angle = p => atan2(p.x - c.pos.x, p.z - c.pos.z), wrap = a => ((a + PI) % TAU + TAU) % TAU - PI, hand = o => { V9.set(c.pos.x - P.pos.x, 0, c.pos.z - P.pos.z).normalize(); return o.copy(P.pos).addScaledVector(P.fwd, 2.1).addScaledVector(P.up, -.95).addScaledVector(V9, .7); } /* off the nose, on the side of the pole: there you see it stream */, V9 = v3();
  const winds = () => lines.filter(L => L.done).length, loose = () => { let b = null, bd = 1e9; for (const L of lines) if (!L.done) { const d = L.end.distanceTo(P.pos); if (d < bd) { bd = d; b = L; } } return b; };

  function take(L) { held = L; L.held = true; grace = 1.2; away = 0; theta = angle(P.pos); /* it goes on from where it lies: the nearest whole number of turns */ const now = L.dir * L.wound * TAU, want = theta - L.dir * LEAVE - L.a0 - spin; L.base = now + wrap(want - now); let w = L.base * L.dir / TAU; if (w < -.35) { w += 1; } L.wound = w; thetaU = 0; L.start = w; L.quarter = floor(w * 4); L.turn = floor(max(0, w)); G.audio.play('ribbon-take', { pos: L.end, gain: .9 }); G.fx.burst(L.end, body.hue[L.k], 18, 6, { life: .9 }); kk.spark(kk.GLOW.star, L.end, GOLD, 3.5, .35, 1); if (!(told & 4)) { told |= 4; K.say('You have it', 'Fly round the pole, the way the lights run. Three times, and it is wound.', 'info', 5.5); } }
  function drop(L, hit) { slips++; held = null; L.held = false; grace = 1; if (hit) { drops++; const lost = ease ? 1 : 0; L.wound = max(0, L.wound - lost); L.turn = floor(L.wound); G.audio.play('echo-wrong', { pos: P.pos, gain: .7 }); K.say('It slipped from your hand', lost ? 'One turn came undone. Take the end again.' : 'Take the end again.', 'warn', 3.5); } else G.audio.play('echo-wrong', { pos: L.end, gain: .35, rate: 1.2 }); }
  function wound(L) { held = null; L.held = false; L.done = true; L.wound = TURNS; L.lit = 1.6; const n = winds(); G.audio.play('echo-right', { pos: c.pos, gain: 1, rate: 2 ** ([0, 4, 7][n - 1] / 12) }); G.audio.play('chime-hit', { pos: c.pos, gain: .7, rate: .9 + n * .12 }); G.gfx.wave(W.set(c.pos.x, rootY(L), c.pos.z), C.copy(body.hue[L.k]), { speed: 30, life: 1.6, strength: .7 }); G.fx.ring(W, UP, body.hue[L.k], 13, .9); spinV += L.dir * 3; D.addScore(500, c.pos, 'Wound'); P.refuel(14); if (n < 3) K.say(n === 1 ? 'Two ribbons left' : 'One ribbon left', lines.find(q => !q.done).dir !== L.dir ? 'The next one goes the other way round.' : 'It leans the way it wants to go.', 'good', 3.5); if (!called) { called = true; D.muster(c.pos, c.r * .7, 1.1 * threat, true); } if (n === 3) { finale = 0; G.audio.play('ribbon-turn', { pos: c.pos, gain: 1, rate: 1.5 }); } }
  const off = G.events.on('player-hit', ({ amount } = {}) => { if (held && !gone && grace <= 0 && drops < 2 && helpT < 60 && (amount ?? 9) > 3) drop(held, true); });

  // The dance itself
  function dance(dt) {
    const L = held, now = angle(P.pos), rho = hypot(P.pos.x - c.pos.x, P.pos.z - c.pos.z), d = wrap(now - theta); theta = now; const grip = smooth(3.2, 6, rho); L.wound += L.dir * d / TAU * grip; if (helpT > 90 && rho < 28) L.wound += dt * .06 * smooth(90, 120, helpT); L.wound = clamp(L.wound, -.4, TURNS);
    wrongT = L.dir * d < -1e-4 && grip > .5 ? wrongT + dt : max(0, wrongT - dt * 2); if (wrongT > 1.6) { wrongT = -3; K.say('The other way round', 'Follow the lights that run along the ring.', 'info', 3); }
    const q = floor(L.wound * 4); if (q > L.quarter && L.wound > 0) { G.audio.play('echo-right', { pos: L.p[4], gain: .22 + .02 * (q % 4), rate: 2 ** (([0, 2, 4, 7][((q % 4) + 4) % 4] + 12 * floor(q / 4) - 12) / 12) }); L.lit = max(L.lit, .6); } if (q > L.quarter || q < L.quarter - 1) L.quarter = q;
    const n = floor(L.wound + 1e-6); if (n > L.turn && n < TURNS) { L.turn = n; L.lit = 1.2; G.audio.play('ribbon-turn', { pos: c.pos, gain: .9, rate: 1 + .16 * (n - 1) + .05 * winds() }); G.fx.ring(W.set(c.pos.x, rootY(L), c.pos.z), UP, body.hue[L.k], 7, .6); } if (L.wound >= TURNS - 1e-3) { wound(L); return; }
    hand(V); const far = root(L, W).distanceTo(V); away = far > SLIP || rho < 2.2 ? away + dt : 0; if (away > .6) drop(L, false);
  }
  // A chain of points for each ribbon. Pinned at the pole, and at the ship when it is held
  function cloth(L, dt) {
    const time = G.gfx.time, N = LINK; L.shown = L.held || finale >= 0 ? L.wound : damp(L.shown, L.wound, 5, dt); if (abs(L.shown - L.wound) < .002) L.shown = L.wound; root(L, L.p[0]); L.o[0].copy(L.p[0]); const drag = Math.exp(-(L.held ? 4.5 : 2.6) * dt); if (L.held) hand(L.end); const want = L.held ? L.p[0].distanceTo(L.end) * 1.035 : L.done && finale < 0 ? 1.9 : L.tail; L.len = L.held ? want : damp(L.len, want, 2.4, dt); const seg = L.len / (N - 1);
    for (let j = 1; j < N; j++) { const p = L.p[j], o = L.o[j]; V.subVectors(p, o).multiplyScalar(drag); o.copy(p); const s = j / (N - 1); if (L.held) { V.y -= 5 * dt * dt * 6; V.addScaledVector(A.set(cos(rootA(L)), 0, -sin(rootA(L))), -L.dir * .9 * sin(time * 2.1 + s * 5) * dt * dt * 8); } else if (finale >= 0 || sung) { const a = angle(p), rr = sung ? .75 : 1; hang(L, j, W, time); const k9 = 1 + .42 * smooth(0, 1.4, finale); W.x = c.pos.x + (W.x - c.pos.x) * k9; W.z = c.pos.z + (W.z - c.pos.z) * k9; W.y += (sung ? 2.2 : 4.5 * smooth(0, 1.5, finale)) * s; V.addScaledVector(W.sub(p), min(1, dt * dt * 60 * rr)); } else if (L.done) V.y -= 9 * dt * dt; else { hang(L, j, W, time); V.addScaledVector(W.sub(p), min(1, dt * dt * 26)); V.y += .6 * sin(time * 2.6 + j * .8 + L.seed) * dt * dt * 4; } if (V.lengthSq() > 9) V.setLength(3); p.add(V); }
    if (L.held) { L.p[N - 1].copy(L.end); L.o[N - 1].copy(L.end); }
    for (let n = 0; n < 6; n++) { for (let j = 0; j < N - 1; j++) { const a = L.p[j], b = L.p[j + 1]; V.subVectors(b, a); const d = V.length() || 1e-4, e = (d - seg) / d, wa = j === 0 ? 0 : L.held && j + 1 === N - 1 ? 1 : .5, wb = L.held && j + 1 === N - 1 ? 0 : j === 0 ? 1 : .5; a.addScaledVector(V, e * wa); b.addScaledVector(V, -e * wb); } }
    // it goes round the pole and not through it
    for (let j = 2; j < N; j++) { const p = L.p[j], x = p.x - c.pos.x, z = p.z - c.pos.z, r = hypot(x, z); if (r < POLE + .25 && p.y < topY && p.y > topY - long) { const q = (POLE + .25) / max(r, .01); p.x = c.pos.x + x * q; p.z = c.pos.z + z * q; } }
    if (!L.held) L.end.copy(L.p[N - 1]);
  }
  function draw(dt) {
    const time = G.gfx.time, cam = G.gfx.camera.position, mid = W.set(c.pos.x, topY - long * .5, c.pos.z), seen = body.show(mid, 25); body.u.uSpin.value = spin; body.u.uGlowK.value = glowK;
    for (const L of lines) { L.lit = damp(L.lit, L.held ? .34 : L.done ? .20 : .10 + .10 * sin(time * 2.2 + L.seed), 1.8, dt); body.lit[L.k] = L.lit; body.held[L.k] = damp(body.held[L.k], L.held ? 1 : 0, 4, dt); body.w[L.k].set(L.dir * L.shown, L.y0, pitch, L.a0 + spin); for (let j = 0; j < LINK; j++) { const p = L.p[j], q = body.l[L.k * LINK + j], s = j / (LINK - 1); q.set(p.x, p.y, p.z, s * (L.held ? .9 * sin(time * 1.3 + s * 3) : 1.1 * sin(time * .9 + L.seed + s * 3.5))); } }
    if (!seen) return; G.gfx.addLight(V.set(c.pos.x, topY - .8, c.pos.z), GOLD, 26 + 44 * glowK, 18); if (sung) return;
    const near = c.pos.distanceTo(P.pos) < 75, next = held ? null : loose();
    for (const L of lines) {
      if (L.done || finale >= 0) continue; const col = C.copy(body.hue[L.k]).lerp(WHITE, .25);
      if (!L.held) { // the loose end carries a small bell, and a ring that says: here
        const k = held ? .35 : L === next ? 1 : .6; V.subVectors(cam, L.end).normalize(); E.set(.3 * sin(time * 1.7 + L.seed), 0, .3 * cos(time * 1.4)); A.copy(L.end); A.y += .1; K.bell(A, Q.setFromEuler(E), .62, col, .35 + .25 * sin(time * 3), 9, held ? 0 : .5, 0, L.seed); G.gfx.addLight(L.end, col, 26 * k, 12); if (near) { const pu = (time * .7 + L.k * .33) % 1; K.hoop(L.end, V, 1.5 + 1.5 * pu, .035, col, 1.5 * k * (1 - pu) * min(1, pu * 6)); K.hoop(L.end, V, 1.35, .030, col, .9 * k); }
        // which way it wants to go: three marks running along the lean
        for (let j = 0; j < 3 && !held; j++) { const f = (time * .55 + j / 3) % 1, a = angle(L.end) + L.dir * (.10 + f * .55), r = LONG * .9, y = L.end.y; arrow(a, r, y, L.dir, .8, col, 1.6 * k * sin(f * PI)); }
      } else {
        const wantY = clamp(orbitY, topY - long, topY + 2), k = .8; V.set(c.pos.x, wantY, c.pos.z); K.hoop(V, UP, ring, .035, col, .55, { ticks: 48, turn: time * .25 * L.dir, empty: .4 });
        // lights run ahead of the ship, and a small wreath round the pole fills up turn by turn
        const my = angle(P.pos), rr = lerp(ring, clamp(hypot(P.pos.x - c.pos.x, P.pos.z - c.pos.z), 9, 24), .6), y = lerp(wantY, P.pos.y, .55); for (let j = 0; j < 7; j++) { const f = (time * .5 + j / 7) % 1; arrow(my + L.dir * (.38 + f * 1.5), rr, y + .4 * sin(f * 6), L.dir, 1.35, col, 2.6 * k * sin(f * PI) ** .7); }
        A.set(c.pos.x, rootY(L), c.pos.z); K.hoop(A, UP, 2.0, .05, col, 1.8, { fill: clamp(L.wound / TURNS), empty: .14, turn: L.a0 }); for (let q = 0; q < TURNS; q++) { V.subVectors(cam, A).setY(0).normalize(); A.set(c.pos.x + V.x * 1.2 + (q - 1) * V.z * 1.1, topY + 1.35, c.pos.z + V.z * 1.2 - (q - 1) * V.x * 1.1); K.hoop(A, V, .40, .05, col, 1.7, { fill: clamp(L.wound - q), empty: .22 }); }
        kk.glow.put(kk.GLOW.soft, L.end, L.end, 1.1, col, .4); G.gfx.addLight(L.p[7], col, 30, 14);
      }
    }
  }
  // a small mark, like the head of an arrow, on a ring round the pole
  function arrow(a, r, y, dir, s, col, k) { if (k < .02) return; const f = q => cos(q) * r + c.pos.z, g = q => sin(q) * r + c.pos.x, w = s / r; V.set(g(a), y, f(a)); A.set(g(a - dir * w), y + s * .62, f(a - dir * w)); B.set(g(a - dir * w), y - s * .62, f(a - dir * w)); R.p(A.x, A.y, A.z, .06 * s, col, k * .5); R.p(V.x, V.y, V.z, .10 * s, col, k); R.p(B.x, B.y, B.z, .06 * s, col, k * .5); R.end(); }
  const solid = (p, r) => { if (gone) return; const x = p.x - c.pos.x, z = p.z - c.pos.z, d = hypot(x, z), y = topY - p.y; if (y < -.7 - r || y > long + (over ? 0 : 3.2) + r) return; const R0 = (y < .7 + r * .3 && y > -.6 - r * .3 ? 2.3 : POLE + .1) + r; if (d < R0 && d > 1e-4) { const q = R0 / d; p.x = c.pos.x + x * q; p.z = c.pos.z + z * q; } }; G.colliders.push(solid);
  const site = {
    kind: 'maypole', busy: false, progress: 0, ribbons: lines, body, get ring() { return ring; }, get orbitY() { return orbitY; }, debug: { get held() { return held; }, take, drop, get theta() { return theta; }, set help(v) { helpT = v; }, get drops() { return drops; }, get long() { return long; }, topY },
    goal() { if (held) { const a = angle(P.pos) + held.dir * 1.05; return AIM.set(c.pos.x + sin(a) * ring, orbitY, c.pos.z + cos(a) * ring); } return (loose() || lines[0]).end; },
    text() { if (finale >= 0) return 'All three are wound'; if (held) { const n = TURNS - floor(max(0, held.wound)); return n === 3 ? 'Fly round the pole, the way the lights run' : n === 1 ? 'Once more round' : 'Twice more round'; } const n = 3 - winds(); return n === 3 ? 'Touch a ribbon and fly round the pole' : n === 2 ? 'Touch one of the two ribbons left and fly round the pole' : 'Touch the last ribbon and fly round the pole'; },
    shot: () => c.state !== 'asleep' ? STAY : finale >= 0 ? SHUT : held ? ROUND : TOUCH, instead: () => held || finale >= 0 || c.state !== 'asleep' ? null : loose()?.end || null,
    hit() { if (!(told & 2) && finale < 0) { told |= 2; K.say('It has come unwound', 'Shots do nothing for it. Touch a loose ribbon and fly round the pole.', 'info', 5); } return 'nothing'; },
    update(dt) {
      if (dt <= 0) return; t += dt; const d = P.pos.distanceTo(c.pos), here1 = d < c.r + 16 && P.alive; grace -= dt; if (here1) { helpT += dt; if (!(told & 1) && d < c.r + 5 && t > .6) { told |= 1; K.say('Its ribbons have come loose', 'Touch the end of one, then fly round the pole the way it leans.', 'info', 6.5); } } site.busy = here1 && (!!held || winds() > 0);
      if (d > 200) { body.mesh.visible = false; return; } spin += spinV * dt; spinV *= Math.exp(-1.1 * dt); glowK = damp(glowK, winds() / 3 * .5, 2, dt);
      if (finale < 0) { if (held && !P.alive) drop(held, false); if (held) dance(dt); if (!held && P.alive && grace <= 0 && finale < 0) { const reach = 3.2 + (G.input.touch?.active ? 1.6 : 0) + 2.5 * smooth(30, 90, helpT); for (const L of lines) if (!L.done && L.end.distanceTo(P.pos) < reach + P.radius) { take(L); break; } } } else last(dt);
      if (gone) return; const n = min(5, max(1, Math.ceil(dt / .02))); for (const L of lines) for (let q = 0; q < n; q++) cloth(L, dt / n); draw(dt); if (sung) return; const w = lines.reduce((q, L) => q + (L.done ? 1 : clamp(L.wound / TURNS)), 0) / 3; c.charge = w * .9; site.progress = w; G.props.setChime?.(i, { charge: c.charge, state: 'asleep' }); if (finale > 2.1) sing();
    },
    retry() { if (held) drop(held, false); },
    bot() { const foe = K.foe(36), a = held ? angle(P.pos) + held.dir * 1.15 : 0; if (finale >= 0) return { goal: P.pos }; if (held) { BOT.set(c.pos.x + sin(a) * ring, orbitY, c.pos.z + cos(a) * ring); return { goal: BOT, run: true, only: P.hull > 25 }; } const L = loose(); return { goal: L ? L.end : c.pos, peace: !foe, only: !foe }; },
    dispose() { if (gone) return; gone = true; off?.(); K.drop(site); R.clear(); body.give(); }
  }, AIM = v3(), BOT = v3();
  // Everything wound: the pole takes a run, and the ribbons fly out from it like a carousel
  function last(dt) { finale += dt; spinV = damp(spinV, 7.5 * smooth(0, 1.2, finale), 2.5, dt); glowK = damp(glowK, 2, 2, dt); for (const L of lines) { L.tail = LONG * 1.5; L.wound = lerp(TURNS, 1.6, smooth(.35, 1.9, finale)); L.lit = max(L.lit, 1.1); } if (Math.random() < dt * 30) { const L = lines[floor(Math.random() * 3)]; G.fx.burst(L.p[LINK - 1], body.hue[L.k], 2, 3, { life: 1.1 }); } }
  function sing() {
    sung = true; site.progress = undefined; c.charge = 1; D.addScore(900, c.pos, slips ? 'Wound up again' : 'Never let go'); G.gfx.shock(c.pos, 34, .05 * kk.calm(), 1); let age = 0;
    // it goes on turning for as long as anyone is there to see it
    K.after(site, 3600, (f, dt) => { if (gone) return; age += dt; if (c.pos.distanceTo(G.gfx.camera.position) > 160) { body.mesh.visible = false; return; } spinV = damp(spinV, .55, .8, dt); spin += spinV * dt; glowK = damp(glowK, .7, 1, dt); const n = min(4, max(1, Math.ceil(dt / .025))); for (const L of lines) { L.lit = max(L.lit, .35); for (let q = 0; q < n; q++) cloth(L, dt / n); } draw(dt); }); D.sing(i);
  }
  for (const L of lines) for (let q = 0; q < 40; q++) cloth(L, .03); draw(.016); return site;
}
