// Boons: after each fathom the dark offers three, and you keep one until the fall ends. Most of them change what the ship does, not only how hard it does it.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, rng } from '../core/noise.js';
import { spare } from './signs.js';
// max: how often one may be taken. mods: numbers it feeds through mods.js (raised to the count). say(n): what it does with n of them. door: the line in fewer words, for the sign at a door of the night
export const BOONS = [
  { id: 'tenth', name: 'The tenth note', hue: 'gold', max: 3, door: 'Every tenth pulse bursts like a small nova', line: 'Every tenth pulse that lands bursts like a small nova.', say: n => `${[40, 65, 90][n - 1]} harm to all within 8 m` },
  { id: 'kindling', name: 'Kindling', hue: 'gold', max: 3, line: 'Whatever you silence burns, and its light is yours.', say: n => `${4 * n} light for a small one, ${10 * n} for a large one` },
  { id: 'thinskin', name: 'Thin skin', hue: 'rose', max: 2, door: 'Slipping through a shot mends the hull', line: 'Slipping through a shot mends the hull, and slipping costs less.', say: n => `${4 * n} hull a shot, 1 for a near miss` },
  { id: 'watchlamps', name: 'Watch-lamps', hue: 'gold', max: 3, door: 'Your glow-lamps shoot at what comes near them', line: 'Your glow-lamps shoot at anything that comes near them.', say: n => `${[12, 20, 30][n - 1]} harm, just over once a second, 34 m` },
  { id: 'fireroad', name: 'The burning road', hue: 'ember', max: 2, line: 'Comet leaves fire hanging where it passed.', say: n => `Burns for ${3 + 2 * n} seconds, ${26 * n} harm a second` },
  { id: 'secondwind', name: 'Second wind', hue: 'rose', max: 3, door: 'The next blow that would put you out does not', line: 'The next blow that would put you out does not. The light flares instead.', say: n => n > 1 ? `Works ${n} times this fall` : 'Works once this fall' },
  { id: 'echo', name: 'Echoing hand', hue: 'blue', max: 2, door: 'A heavy weapon you throw is sometimes still there', line: 'Heavy weapons are sometimes still there after you throw them.', say: n => `${[35, 60][n - 1]} in 100 cost nothing` },
  { id: 'crescendo', name: 'Crescendo', hue: 'gold', max: 2, door: 'The longer your chain, the harder you hit', line: 'The longer your chain, the harder everything hits.', say: n => `+${8 * n}% for each step of the chain` },
  { id: 'glass', name: 'Glass heart', hue: 'ember', max: 2, mods: { damage: 1.45, guard: 1.3 }, line: 'You burn far brighter, and you break more easily.', say: n => `+${Math.round((1.45 ** n - 1) * 100)}% harm dealt, +${Math.round((1.3 ** n - 1) * 100)}% taken` },
  { id: 'heldbreath', name: 'Held breath', hue: 'blue', max: 1, door: 'Slip through a shot, and the whole cave slows', line: 'Slip through a shot and the whole cave slows around you.', say: () => 'Nearly a second of slow time' },
  { id: 'magpie', name: 'Magpie', hue: 'blue', max: 2, mods: { shards: 1.5, magnet: 2.5 }, line: 'Shards fly to you from across the room, and each one mends you a little.', say: n => `+${Math.round((1.5 ** n - 1) * 100)}% shards, ${n} hull each` },
  { id: 'stormcoat', name: 'Stormcoat', hue: 'violet', max: 3, line: 'Whatever hurts you is answered with lightning.', say: n => `${[35, 60, 90][n - 1]} harm to the four nearest` },
  { id: 'contagion', name: 'Falling stars', hue: 'ember', max: 3, door: 'What falls bursts, and takes its neighbours along', line: 'The choir bursts when it dies, and takes its neighbours along.', say: n => `${[22, 36, 52][n - 1]} harm within 10 m` },
  { id: 'ram', name: 'Battering light', hue: 'ember', max: 2, mods: { boost: 1.5 }, door: 'Boost lasts longer, and hurts what you fly into', line: 'Boost lasts half as long again, and what you fly into is what gets hurt.', say: n => `${60 * n} harm at full boost, none to you` },
  { id: 'overbright', name: 'Overbright', hue: 'gold', max: 2, door: 'While your light is nearly full, you hit harder', line: 'While your light is nearly full, everything you throw hits harder.', say: n => `+${35 * n}% above four fifths light` },
  { id: 'morning', name: 'Early riser', hue: 'gold', max: 2, mods: { dawn: 1.6 }, line: 'Daybreak gathers faster, and each fathom begins with some of it.', say: n => `Begin with ${35 * n}% of it` },
  { id: 'relight', name: 'A spare flame', hue: 'rose', max: 9, once: true, line: 'One more relight, for later.', say: () => 'One more relight, and the hull made whole' },
  { id: 'patient', name: 'Patient flame', hue: 'blue', max: 2, mods: { regen: 1.8 }, door: 'Light fills by itself, and so does a rested hull', line: 'Light returns all the way to full by itself, and the hull closes when nothing has struck it for a while.', say: n => `${n * 2} hull a second after five quiet seconds` }
];
export const BOON = Object.fromEntries(BOONS.map(b => [b.id, b]));
const V = new THREE.Vector3(), A = new THREE.Vector3(), GOLD = new THREE.Color(1, .74, .36), EMBER = new THREE.Color(1, .42, .12), STORM = new THREE.Color(.55, .56, 1), ROSE = new THREE.Color(1, .55, .42);
export function createBoons(G) {
  const P = G.player, B = { pick: null }, queue = [], road = [], lampT = new WeakMap(), rammed = new WeakMap(); let pulses = 0, nova = false, ammoWas = null, roadT = 0, burnT = 0, ramT = 0, luck = Math.random;
  const mine = () => G.mode === 'fathoms' || G.mode === 'night' ? G.run?.carry?.boons : null, n = id => mine()?.[id] || 0; B.count = n; const kit = () => G.weapons.kit;
  // What is carried, in the order it was taken: [{boon, n}]
  B.held = () => Object.entries(mine() || {}).filter(([id]) => BOON[id] && !BOON[id].once).map(([id, k]) => ({ boon: BOON[id], n: k }));
  // Three to choose from. The seed and the depth decide, so the same way down always offers the same three to the same ship
  B.offer = (seed, depth, have = {}) => { const r = rng((seed ^ Math.imul(depth + 7, 0x51D7348D)) >>> 0), pool = BOONS.filter(b => (have[b.id] || 0) < b.max), out = []; while (out.length < 3 && pool.length) { const w = pool.map(b => (have[b.id] ? 1.35 : 1) * (b.id === 'relight' ? .7 : 1)); let t = r() * w.reduce((a, b) => a + b, 0), i = 0; while (i < w.length - 1 && (t -= w[i]) > 0) i++; const b = pool.splice(i, 1)[0]; if (out.some(q => q.hue === b.hue) && r() < .6 && pool.length > 3) { pool.push(b); continue; } out.push(b); } return out; };
  // Adds one to what will be carried into the next fathom
  B.take = (carry, id) => { const c = { ...carry, boons: { ...(carry?.boons || {}) } }; if (id === 'relight') { c.lives = (c.lives ?? 3) + 1; c.hull = 999; } else if (BOON[id]) c.boons[id] = (c.boons[id] || 0) + 1; if (!G.demo) { G.save.progress.boonsMet ||= {}; G.save.progress.boonsMet[id] = 1; } return c; };
  // The last word on damage: read by mods.dmg for each strike
  B.dmg = kind => { if (!mine()) return 1; let v = 1; const c = n('crescendo'), o = n('overbright'); if (c) v *= 1 + .08 * c * ((G.director.combo || 1) - 1); if (o && P.light > P.lightMax * .8) v *= 1 + .35 * o; if (kind === 'pulse' && n('tenth') && ++pulses >= 10) { pulses = 0; nova = true; } return v; };
  // Called as the hull reaches nothing. True if there is a breath left
  B.secondWind = () => {
    const k = n('secondwind'), c = G.run?.carry; if (!k || !c || (c.winds || 0) >= k) return false; c.winds = (c.winds || 0) + 1; P.hull = P.hullMax * .5; P.refuel(60); P.invuln = 2.2; P.alive = true; G.slowmo = Math.max(G.slowmo, .7); const p = P.pos; G.weapons.clearShots(); G.fx.explode?.(p, { size: 11, color: ROSE, heat: .8, smoke: 0, light: .8 }); G.gfx.wave(p, ROSE, { speed: 60, life: 1.6, strength: G.save.settings.reducedFlash ? .5 : 2 }); G.gfx.shock(p, 60, .08, .9); kit().splash(p, 22, 70, 'secondwind', 6); G.audio.play('boon'); G.audio.play('explode-m', { gain: .6 }); G.events.emit('toast', { text: 'Second wind', sub: k - c.winds > 0 ? `${k - c.winds} left` : 'It will not come again.', tone: 'good' }); return true;
  };
  const E = G.events;
  E.on('enemy-dead', e => { if (!mine() || !(e.score > 0)) return; const small = e.type === 'mote' || e.enemy?.T?.small, k = n('kindling'), s = n('contagion'); if (k) P.refuel((small ? 4 : 10) * k); if (s && queue.length < 24) queue.push({ p: e.pos.clone(), t: .12, a: [22, 36, 52][s - 1] * (small ? .6 : 1) }); });
  E.on('graze', e => { const k = n('thinskin'); if (k) P.heal(e.near ? 1 : 4 * k); if (n('heldbreath') && !e.near) G.slowmo = Math.max(G.slowmo, .85); });
  E.on('pickup', e => { if (e.kind === 'shard' && n('magpie')) P.heal(n('magpie')); });
  E.on('player-hit', e => { const k = n('stormcoat'); if (!k || e.kind === 'rock' || e.kind === 'melt' || e.kind === 'tide' || G.time < (B.stormT || 0)) return; B.stormT = G.time + .5; const L = near(P.pos, 42, 4); for (const t of L) { G.fx.arc?.(P.pos, t.pos, STORM, .5, .28); kit().strike(t, [35, 60, 90][k - 1], t.pos.clone(), V.subVectors(t.pos, P.pos).normalize(), 'stormcoat'); } if (L.length) { G.fx.flash?.(P.pos, STORM, 240, 26, .25); G.audio.play('arc', { gain: .9 }); } });
  const near = (p, R, most) => G.targets.filter(t => t.alive && !/chime|crystal|prop|lamp|mine/.test(t.kind || '') && t.pos.distanceTo(p) - t.radius < R).sort((a, b) => a.pos.distanceToSquared(p) - b.pos.distanceToSquared(p)).slice(0, most).filter(t => G.world.clear(p, t.pos, 0));
  const pop = (p, R, dmg, c, kind) => { G.fx.explode?.(p, { size: R * .42, color: c, heat: .8, smoke: .1, debris: 0, light: .5, shock: .4, shake: false }); G.weapons.bloom?.(p, c, R, .4, 1.5); G.audio.play('explode-s', { pos: p, gain: .7, rate: 1.1 + luck() * .2 }); kit().splash(p, R, dmg, kind, 2); };
  B.update = dt => {
    if (!mine() || dt <= 0) return; const live = G.state === 'play' && P.alive, K = kit(), W = G.weapons;
    if (nova) { nova = false; const k = n('tenth'); if (k) pop(W.lastHit.pos.clone(), 8, [40, 65, 90][k - 1], GOLD, 'tenth'); }
    for (let i = queue.length - 1, m = 0; i >= 0; i--) { const q = queue[i]; if ((q.t -= dt) > 0 || m > 2) continue; m++; queue.splice(i, 1); pop(q.p, 10, q.a, EMBER, 'contagion'); }
    // a heavy weapon came back
    const e = n('echo'), alts = W.alts; if (e) { if (ammoWas) alts.forEach((w, i) => { if (w.id !== 'lamp' && w.ammo === ammoWas[i] - 1 && luck() < [.35, .6][e - 1]) { w.ammo++; G.audio.play('refill', { gain: .5, rate: 1.4 }); } }); ammoWas ||= []; alts.forEach((w, i) => { ammoWas[i] = w.ammo; }); }
    const wl = n('watchlamps'); if (wl) for (const l of W.lamps) { if (!l.stuck || l.dying) continue; const t = (lampT.get(l) ?? luck()) - dt; lampT.set(l, t); if (t > 0) continue; A.copy(l.pos).addScaledVector(l.n, .9); const foe = near(A, 34, 1)[0]; if (!foe) { lampT.set(l, .3); continue; } lampT.set(l, .85); l.flash = 1; V.subVectors(foe.pos, A).normalize(); G.fx.beam?.(A, foe.pos, l.color, .22, .16); K.strike(foe, [12, 20, 30][wl - 1], foe.pos.clone().addScaledVector(V, -foe.radius * .8), V.clone(), 'watchlamp'); G.audio.play('pulse', { pos: l.pos, gain: .5, rate: 1.5 }); }
    const fr = n('fireroad'); if (fr) {
      if (G.powers.cometT > 0 && (roadT -= dt) <= 0) { roadT = .05; if (road.length < 40) road.push({ p: P.pos.clone().addScaledVector(P.fwd, -4), t: 3 + 2 * fr, s: luck() * 9 }); } burnT -= dt; const hot = burnT <= 0; if (hot) burnT = .25; let lit = 0;
      for (let i = road.length - 1; i >= 0; i--) { const r = road[i]; r.t -= dt; if (r.t <= 0) { road.splice(i, 1); continue; } const k = Math.min(1, r.t) * (.85 + .15 * Math.sin(G.time * 17 + r.s)); if (r.p.distanceToSquared(P.pos) < 26000) { for (let j = 0; j < 2; j++) { const a = r.s + j * 2.6; A.set(r.p.x + Math.sin(a) * 1.5, r.p.y - 1.6, r.p.z + Math.cos(a) * 1.5); V.set(A.x + Math.sin(G.time * 5 + a) * .5, r.p.y + 2.4 + Math.sin(G.time * 7 + a), A.z); K.glow.put(K.GLOW.flame, A, V, 1.7, j ? EMBER : GOLD, 1.1 * k, 0, r.s % 1); } if (i % 5 === 0 && lit++ < 6) G.gfx.addLight(r.p, EMBER, 130 * k, 22); } }
      if (hot && road.length) for (const t of [...G.targets]) { if (!t.alive || t.kind === 'chime' || spare(t)) continue; if (road.some(r => r.p.distanceTo(t.pos) < t.radius + 4.5)) K.strike(t, 26 * fr * .25, t.pos.clone(), V.set(0, 1, 0).clone(), 'fireroad'); }
    }
    const rm = n('ram'); if (rm && live && P.boosting && P.speed > 40) for (const t of [...G.targets]) { if (!t.alive || t.kind === 'chime' || spare(t) || t.pos.distanceTo(P.pos) > t.radius + 4.2 || G.time < (rammed.get(t) || 0)) continue; V.subVectors(t.pos, P.pos); if (V.dot(P.vel) < 0) continue; rammed.set(t, G.time + .7); P.invuln = Math.max(P.invuln, .35); V.normalize(); K.strike(t, 60 * rm, t.pos.clone().addScaledVector(V, -t.radius), V.clone(), 'ram'); t.push?.(V.clone().multiplyScalar(30)); G.fx.impact?.(A.copy(t.pos).addScaledVector(V, -t.radius), V.clone().negate(), 'metal', .8); P.shake(.25); G.audio.play('explode-s', { pos: t.pos, gain: .7 }); }
    const pa = n('patient'); if (pa && live && P.sinceHit > 5) P.heal(2 * pa * dt);
  };
  B.load = () => { ammoWas = null; pulses = 0; nova = false; B.stormT = 0; const m = n('morning'); if (m) G.powers.dawn = Math.max(G.powers.dawn, Math.min(1, .35 * m)); };
  B.reset = () => { queue.length = road.length = 0; };
  return B;
}
