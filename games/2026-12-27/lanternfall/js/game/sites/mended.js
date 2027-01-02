// THE MENDED SIDE (second chime). The bell stands in the dark of the great hall. Behind the south wall is the sun, and in that wall is a patch of thin new wood, held by three pegs that glow at the edge because the light presses on them. Any weapon knocks a peg out, and a bar of sunlight as thick as an arm stands across the hall. When the third is gone the patch falls in, and the sun with it.
// Nothing asks how: whatever hole puts the sun on a third of the bell will do. Six seconds of that, and the frost is off it and it sings. Who slept in that corner is dazzled, and is worth half until the eyes are used to it.
// Until the pegs are out the hall is dark, and until the bell has sung nothing stands in the way of the light: who strays into it is blown aside like dust.
// The slow help: after forty-five seconds the wood itself lets go of a peg, and of the next fifteen seconds later. Until somebody has touched a peg that clock goes slower.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, damp, smooth } from '../../core/noise.js';
import { PATCH } from '../../world/land/string-nodes.js';
import { siteKit, GOLD } from './kit.js';
import { hallLight, inWall } from './mended-light.js';
import { boards } from './mended-boards.js';
import { bellSun } from './mended-sun.js'; import { none, task, STAY, PLAIN } from './say.js';
const KNOCK = task('Shoot it out'), PEGS3 = none('Shoot the three pegs'), SUNLIGHT = none('Let the sun in');
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), HARD = 90, PART = .3, HOLD = 6, FIRST = 45, NEXT = 15, IDLY = .6, MOUTH = new THREE.Vector3(-52, -10, 182) /* in the crack, from above */, DAZED = 3, PEGS = [[-4.3, 4], [4.3, 4], [0, -4.3]], SUN = new THREE.Color(1, .74, .36);
export function createMended(G, D, c, i) {
  const K = siteKit(G), P = G.player, light = hallLight(G), wood = boards(G), kk = G.weapons.kit, A = v3(), B = v3(), n = v3(...PATCH.n); K.warm(); wood.heat.value = 1;
  const pegs = PEGS.map(([u, v], k) => ({ k, hp: HARD, out: false, jolt: 0, at: G.places?.mended?.peg?.(k, v3()) || v3(...PATCH.pegs[k]), wood: inWall(u, v, 0, v3()), t: null })), open = [0, 0, 0], mid = inWall(0, 0, 0, v3()), stand = v3(), front = v3() /* before the next peg: the mark */, sun = bellSun(G, c), sleepers = [], plan = { goal: null, target: null, look: mid, first: true, hold: false };
  let time = 0, near = 0, fell = -1, age = 0, warm = 0, frac = 0, help = FIRST, creak = 0, gone = false, loop = null, look = .4, sung = false, dripT = 0;
  // the place to shoot from: in the hall, off the line of the light, thirty metres before the patch
  inWall(9, 1.5, 31, stand); for (const w of [31, 27, 35, 23, 40]) for (const u of [9, 4, -4, 0]) { inWall(u, 1.5, w, A); if (G.world.sd(A.x, A.y, A.z) > 6 && G.world.clear(A, B.copy(mid).addScaledVector(n, 4), 1.5)) { stand.copy(A); inWall(0, 0, 0, A); break; } if (w === 40 && u === 0) stand.copy(c.pos).addScaledVector(n, -16); }
  for (const p of pegs) { p.t = { pos: p.at, radius: 2.1, alive: true, kind: 'peg', site: null, says: () => p.out ? PLAIN : KNOCK, weak: true, hit(amount, point) { return strike(p, amount, point); } }; G.targets.push(p.t); }
  let rest = 3; const under = () => P.pos.y < -4 && P.pos.distanceTo(c.pos) < 165 && G.open.skyAt(P.pos) < .55; /* in the hall, or in the crack on the way down */ const next = () => { for (const p of pegs) if (!p.out) return p; return null; };
  function strike(p, amount, point) {
    if (p.out || !(amount > 0)) return 'absorb'; p.hp -= amount; p.jolt = Math.min(1, p.jolt + .35 + amount * .01); G.audio.play('wood-ring', { pos: p.at, gain: .7, rate: 1.3 - .5 * p.hp / HARD + .1 * p.k }); G.fx.debris?.(point || p.at, 2, 7, false, n); if (p.hp <= 0) out(p, 1); return 'worked';
  }
  function out(p, k = .5) {
    if (p.out) return; p.out = true; rest--; p.t.alive = false; open[p.k] = 1; G.places?.mended?.out?.(p.k); wood.peg(p.k, k); const L = rest; help = Math.max(help, time + NEXT); creak = 0; G.audio.play('peg-out', { pos: p.at, gain: 1, rate: 1 - .08 * L }); G.fx.sparks?.(p.at, n, 26, { color: [1, .76, .40], speed: 15, spread: .4, life: 1.1 }); G.fx.dust?.(p.at, n, 2.4, 4); G.gfx.shock(p.at, 14, .03, .5);
    if (L) G.world.carve(p.wood, 1.9, { heat: 0, rough: .04 }); G.words?.done?.('mended'); D.addScore(250, p.at, 'Peg'); state(); if (!L) fell = .55; // it stands a moment longer than it can
  }
  // the light that comes back from where it falls: off the bell and the wood of the floor behind it, for the rest of the hall
  function bounce(dt) { if (fell !== 0 || gone) return; age += dt; const k = smooth(0, .6, age) * (1 - G.open.night) * clamp(G.open.hour / 9 + .15); if (k < .02) return; A.copy(mid).addScaledVector(G.open.sun, -66); A.y = Math.max(A.y, -50); G.gfx.addLight(A, SUN, 34 * k, 60); A.copy(c.pos).addScaledVector(G.open.sun, 7); G.gfx.addLight(A, SUN, 16 * k, 22); }
  const state = () => { c.charge = clamp((3 - rest) / 3 * .5 + .5 * warm / HOLD); G.props.setChime?.(i, { charge: c.charge }); };
  function fall() {
    G.world.carve(mid, 9.4, { heat: 0, rough: .03 }); G.places?.mended?.fall?.(); wood.fall(); G.audio.play('patch-break', { pos: mid, gain: 1.2 }); G.gfx.shock(mid, 60, .06, 1.3); P.shake?.(.25 * clamp(1.4 - P.pos.distanceTo(mid) / 70)); B.copy(mid).addScaledVector(n, 2); G.fx.dust?.(B, n, 6, 10); G.fx.debris?.(B, 26, 13, false, n); G.fx.sparks?.(B, n, 60, { color: [1, .78, .42], speed: 13, spread: .8, life: 2.2, grav: .25 }); G.fx.flash?.(B, SUN, G.save.settings.reducedFlash ? 260 : 1200, 60, 1.1); D.addScore(500, mid, 'Let in');
    dripT = DAZED;
  }
  // who slept in that corner is awake now, and sees nothing yet: it was the bell that woke them, and the sun is in their eyes
  function wakeThem() {
    if (!sleepers.length) for (const e of D.muster(c.pos, 17, [3, 5, 6][G.save.settings.difficulty] ?? 5, true) || []) { e.cool = Math.max(e.cool || 0, DAZED + .5); G.enemies.rest?.(e); e.cool = Math.max(e.cool, DAZED); e.T = Object.assign(Object.create(e.T), { score: e.T.score * .5 }); sleepers.push(e); }
  }
  // Nothing of theirs stands in the light, nor close about the bell, before it has sung
  function clearWay(dt) {
    for (const e of G.enemies.list) {
      if (!e.awake || e.fixed || e.friend || e.T.part || e.T.open) continue; const s = fell === 0; A.subVectors(c.pos, mid); const L = A.length(); A.multiplyScalar(1 / L); B.subVectors(e.pos, mid); const t = clamp(B.dot(A), 0, L + 16); B.addScaledVector(A, -t); let d = B.length(), r = s ? 13 : 7; const h = e.pos.distanceTo(c.pos); if (h < 17) { B.subVectors(e.pos, c.pos); d = h; r = 17; } if (d >= r) continue; if (d < .5) B.set(n.z, .4, -n.x); B.y *= .5; e.vel.addScaledVector(B.normalize(), 90 * (1 - d / r + .25) * dt); }
  }
  const dark = () => { G.open.gloom = Math.max(G.open.gloom || 0, near * (fell === 0 ? .62 : 1 - .10 * (3 - rest))); };
  function show(dt) {
    const L = rest, whole = fell < 0 || fell > 0; light.set(open, whole ? 0 : 1, near * (whole ? (L < 3 ? .7 + .3 * (3 - L) : .14) + creak * .5 : 0), dt, whole ? .8 : 2.3); G.places?.mended?.glow?.(whole ? near * (.12 + .2 * (3 - L) + .4 * creak) : 0);
    if (near && whole) for (const p of pegs) { p.jolt = Math.max(0, p.jolt - dt * 2.2); if (p.out) continue; const k = near * (.60 + .20 * Math.sin(G.time * 2.1 + p.k * 2) + p.jolt * .9 + (1 - p.hp / HARD) * .5 + (creak && p === next() ? creak * (.6 + .4 * Math.sin(G.time * 23)) : 0)); A.copy(p.at).addScaledVector(n, .25 + p.jolt * .2); kk.glow.put(kk.GLOW.soft, A, A, 4.6, SUN, k * .55); K.hoop(A, n, 1.62 + p.jolt * .15, .07, GOLD, k * 1.3, { fill: clamp(p.hp / HARD), empty: .10, turn: 1.57 }); }
  }
  function sing() { if (sung) return; sung = true; loop?.stop?.(.8); loop = null; state(); D.sing(i); if (c.state !== 'singing') { sung = false; return; } for (const p of pegs) p.t.alive = false; near = 1; wakeThem(); K.after(site, 1e9, (f, dt) => { if (gone) return; if (wood.live) wood.update(dt, thud); light.set(open, fell === 0 ? 1 : 0, 0, dt, 1.25); bounce(dt); }); }
  const thud = (b, v) => { G.audio.play(b.peg ? 'wood-ring' : 'wood-hollow', { pos: b.p, gain: clamp(v / 14, .2, .9), rate: b.peg ? 1.3 : .8 + .3 * b.r(9) }); A.copy(b.p); A.y = b.floor + .4; G.fx.dust?.(A, B.set(0, 1, 0), 1.6, 3); };
  const site = {
    kind: 'mended', get busy() { return near > .3 && (rest < 3 || fell >= 0 || frac > .1); }, get progress() { return c.charge; }, pegs, get lit() { return frac; }, get warm() { return warm; }, get time() { return time; }, set time(v) { time = v; }, get open() { return fell === 0; }, sleepers,
    goal() { if (!under()) return MOUTH; const p = next(); return !p ? c.pos : P.pos.distanceTo(stand) < 25 || P.pos.distanceTo(p.at) < 45 ? front.copy(p.at).addScaledVector(n, 4) : stand; }, text() { return !under() ? 'Go back down through the crack' : rest === 3 ? 'Shoot the three pegs out of the wood' : rest === 2 ? 'Shoot the last two pegs out of the wood' : rest ? 'Shoot the last peg out of the wood' : 'Let the sun lie on the bell'; },
    shot: () => c.state !== 'asleep' ? STAY : rest ? PEGS3 : SUNLIGHT, instead: () => c.state === 'asleep' ? next()?.t || null : null, hit() { return 'nothing'; },
    bot() { const p = next(), by = !!p && P.pos.distanceTo(p.at) < 90; plan.goal = p ? stand : B.copy(c.pos).addScaledVector(n, 14); plan.look = !p ? c.pos : by ? p.at : null; plan.target = by ? p.t : null; plan.first = plan.hold = by; /* from afar it only flies there */ return plan; },
    update(dt) {
      if (dt <= 0) return; const d = P.pos.distanceTo(c.pos), here = d < 85 && P.pos.y < -4; near = damp(near, here ? 1 : 0, 2.5, dt); if (near < .02) near = 0; if (here && fell !== 0) time += dt * (rest < 3 || pegs.some(p => p.hp < HARD) ? 1 : IDLY); if (here && rest === 3 && under()) G.words?.say?.('mended', { while: () => rest === 3 && P.pos.y < -4 && P.pos.distanceTo(c.pos) < 85 });
      // a weapon that eats the wood away needs no peg: what has nothing round it falls
      if ((look -= dt) <= 0) { look = .4; if (fell < 0) for (const p of pegs) if (!p.out && G.world.sd(p.wood.x, p.wood.y, p.wood.z) > .7) { out(p, .4); break; } }
      if (fell < 0 && rest) { creak = clamp(1 - (help - time) / 3); if (time > help) out(next(), .5); else if (creak > 0 && here && (dripT -= dt) <= 0) { dripT = .7; G.audio.play('wood-hollow', { pos: next().at, gain: .5, rate: .7 + creak * .3 }); } }
      if (fell > 0 && (fell -= dt) <= 0) { fell = 0; fall(); } if (wood.live) wood.update(dt, thud); frac = sun.update();
      if (frac >= PART) { if (!loop && here) { loop = G.audio.loop?.('heart-hum', { pos: c.pos, gain: .01 }); } warm = Math.min(HOLD, warm + dt); loop?.set?.({ pos: c.pos, gain: .15 + .5 * warm / HOLD, rate: .8 + .5 * warm / HOLD }); sun.thaw(dt, warm / HOLD); } else if (fell === 0 && here && age > 1.5) { /* the patch is down and the sun does not reach the bell: a cloud goes by, or the edge of evening is over the hall already. The sky behind the hole is bright enough, it takes twice as long */ warm = Math.min(HOLD, warm + dt * .45); sun.thaw(dt * .4, warm / HOLD); } else { warm = Math.max(0, warm - dt * .4); loop?.set?.({ gain: 0 }); }
      state(); if (sleepers.length && dripT > -9) for (const e of sleepers) if (e.alive && e.cool > .5 && e.state === 'rest') { kk.glow.put(kk.GLOW.star, e.pos, e.pos, e.r * 1.6, SUN, .5); } show(dt); bounce(dt); if (near) { dark(); clearWay(dt); } if (warm >= HOLD) sing();
    },
    // A relight keeps the holes, the pegs that are out and the time that has gone by
    retry() { near = 0; loop?.stop?.(); loop = null; for (const p of pegs) if (!p.out) p.hp = Math.min(HARD, p.hp + 20); warm = Math.min(warm, HOLD * .5); help = Math.min(help, time + NEXT); },
    dispose() { gone = true; loop?.stop?.(); loop = null; for (const p of pegs) { p.t.alive = false; const k = G.targets.indexOf(p.t); if (k >= 0) G.targets.splice(k, 1); } K.drop(site); light.dispose(); wood.dispose(); }
  };
  return site;
}
