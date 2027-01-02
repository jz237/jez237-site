// HANDFUL (heavy, key 7): tear a piece out of the place you are in, and throw it. Every place throws differently.
// First press: a piece comes out of the rock you look at, to the nose of the ship, where two small brass hands hold it. There it stops one shot. Second press: it flies, falls a little, strikes, and then does what its hollow does (LAND below; names, shapes and matter in handful-table.js).
// Three in all; one comes back every ten seconds (regrow, weapons.js). A piece not thrown for twelve seconds is let go and given back.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../core/noise.js';
import { fair, spare } from './signs.js';
import { build, flat, MIX } from './weapons.js'; // only used inside functions: weapons.js is still loading while this file is read
import { HANDFUL, SEASONS, matter } from './handful-table.js';
import { standIn } from './friend.js';
import { fools } from './arms-night-voice-lure.js';
const TAU = Math.PI * 2, H = Math.PI / 2, rnd = Math.random, v3 = () => new THREE.Vector3(), col = (r, g, b) => new THREE.Color(r, g, b), Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3(0, 0, 1), FWD = new THREE.Vector3(0, 0, -1);
const A = v3(), B = v3(), C = v3(), D = v3(), E = v3(), F = v3(), M = v3(), N = v3(), U = v3(), W2 = v3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), WHITE = col(1, 1, 1);
const REACH = 60, HOLE = 2.2, COME = .35, KEEP = 12, SPEED = 95, FALL = 9, DIRECT = 40, REST = .3;
const SPLINTERS = 7, SPLINTER = 16, SURGE = 12, SOAK = 4, SLAM = 30, POOL = 3, HEAT = 16, POOLS = 8, CHILL = 3, THAW = 24, DARKR = 14, DARKT = 5, ROLLS = 4, ROLL = 55, VINE = 7, VINES = 4, BOLTS = 3, BOLT = 36, BOLTR = 9, PANE = 2.5, PANES = 8, STARS = 5, STAR = 35, NAIL = 3, STONE = 4.5, STONES = 6, CLOTH = 5, STUCK = 7 /* s a splinter stays in what it struck */, GOOFF = 8 /* and what each adds when the next blow lands on it */;

export const heavies = [{ id: 'handful', name: 'Handful', short: 'HND', color: col(1, .72, .42), start: 3, max: 3, wait: .45, regrow: 10, bot: (t, d, near, P) => d > 12 && d < 45 && (near > 1 || t.boss) && P.G.weapons.kit.def('handful').ammo >= 3 ? 1 : 0 }];
export const relics = {
  // a stone, and five brass fingers round it
  handful: () => build([[flat(new THREE.DodecahedronGeometry(.46, 0)), MIX.dark, [0, .12, 0], [.4, .3, 0], [1.1, .9, 1]], [flat(new THREE.TetrahedronGeometry(.16, 0)), MIX.glow, [.30, .42, .20], [.5, .2, 0]], ...[0, 1, 2, 3, 4].flatMap(i => { const a = (i - 2) * .62 + (i ? 0 : -.5), s = Math.sin(a), c = Math.cos(a), m = (y, r, w, h, t) => [new THREE.CylinderGeometry(w * .8, w, h, 7), MIX.brass, [s * r, y, c * r], [t * c, 0, -t * s]]; return [m(-.40, .40, .075, .42, .75), m(-.05, .60, .062, .44, .10), m(.30, .52, .050, .34, -.62)]; }), [new THREE.CylinderGeometry(.30, .20, .30, 9), MIX.steel, [0, -.66, 0]], [new THREE.TorusGeometry(.24, .04, 6, 22), MIX.glow, [0, -.84, 0], [TAU / 4, 0, 0]]])
};
// One hand, cupped round a ball of one metre from the right. Turned half round the vertical it is the other one
function hand() {
  const cyl = (a, b, h, n = 7) => new THREE.CylinderGeometry(a, b, h, n), ico = r => flat(new THREE.IcosahedronGeometry(r, 1)), list = [], bone = (p, q, r, mix = MIX.brass) => { const d = q.map((v, i) => v - p[i]), L = Math.hypot(...d), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, new THREE.Vector3(...d).normalize())); list.push([cyl(r * .84, r, L, 7), mix, p.map((v, i) => (v + q[i]) / 2), [e.x, e.y, e.z]]); }, joint = (p, r, mix = MIX.steel) => list.push([ico(r), mix, p]);
  list.push([flat(new THREE.IcosahedronGeometry(1, 1)), MIX.brass, [.98, -.36, 0], [0, 0, .45], [.17, .34, .38]], [new THREE.TorusGeometry(.13, .030, 6, 18), MIX.glow, [1.11, -.40, 0], [0, H, .45]]);
  for (const [z, L] of [[-.30, .92], [-.10, 1.04], [.10, 1.02], [.30, .88]]) { const at = a => [Math.cos(a) * 1.05, Math.sin(a) * 1.05, z * (1 + .25 * Math.sin(a))], p = [-.08, .30, .66, .98].map(a => at(a * L)); bone(p[0], p[1], .080); bone(p[1], p[2], .070); bone(p[2], p[3], .058); for (const q of p.slice(0, 3)) joint(q, .082); joint(p[3], .056, MIX.glint); }
  { const p = [[.92, -.56, .22], [.66, -.84, .30], [.30, -1.0, .22]]; bone(p[0], p[1], .085); bone(p[1], p[2], .066); joint(p[1], .088); joint(p[2], .062, MIX.glint); }
  bone([1.06, -.62, 0], [1.34, -1.30, .0], .11, MIX.steel); list.push([new THREE.TorusGeometry(.15, .045, 6, 18), MIX.brass, [1.14, -.80, 0], [H, .38, 0]], [new THREE.TorusGeometry(.13, .035, 6, 18), MIX.brass, [1.30, -1.18, 0], [H, .38, 0]]); bone([1.34, -1.30, 0], [1.42, -1.95, .1], .085, MIX.brass); return build(list);
}

export function create(kit) {
  const { G, P, W, gfx, AIM, GLOW, glow, spark, strike, noise } = kit, world = G.world, def = kit.def('handful'), HC = def.color, mHand = kit.model(hand(), 2), lure = fools(G);
  kit.hint('handful', 'Handful', 'Press to tear a piece from the rock. Press again to throw it.');
  const snd = (n, o) => G.audio.play(n, o), stat = (s, h) => { const d = G.director.stats; if (d) { d.shots += s; d.hits += h; } }, foe = t => t.alive && !t.friend && !t.ghost && (t.boss || t.T) && !spare(t), soft = t => foe(t) && !t.boss && !!t.T && !!t.a;
  let row = HANDFUL.geode, id = '', tint = row.tint, season = 0;
  // ---- the pieces in one draw. The shapes of the hollow you are in, and no others, are on the card
  const mat = matter(kit), CAP = 44, pool = kit.pool(new kit.Pool(G, new THREE.BoxGeometry(.01, .01, .01), mat, CAP, [['iP', 4], ['iS', 4], ['iQ', 4], ['iK', 4]], gfx.gScene));
  function shapes(next) {
    if (id === next) return; id = next; row = HANDFUL[next] || HANDFUL.geode; const list = row.shapes().flatMap((parts, i) => parts.map(([g, k, p, r, s]) => [g, [k[0], i, k[2]], p, r, s])), src = build(list), g = new THREE.InstancedBufferGeometry(), old = pool.geo; for (const k in src.attributes) g.setAttribute(k, src.attributes[k]); ['iP', 'iS', 'iQ', 'iK'].forEach((k, i) => g.setAttribute(k, pool.a[i])); for (const [q] of list) q.dispose(); g.instanceCount = 0; pool.geo = pool.mesh.geometry = g; old.dispose(); pool.dirty = true;
  }
  const put = (shape, p, q, sx, sy, sz, seed, heat = 0, shown = 1, move = 0, age = 0) => { if (pool.n >= CAP || shown <= 0) return; const i = pool.n++ * 4, [a, b, c, d] = pool.d; a[i] = p.x; a[i + 1] = p.y; a[i + 2] = p.z; a[i + 3] = shape; b[i] = sx; b[i + 1] = sy; b[i + 2] = sz; b[i + 3] = seed; c[i] = q.x; c[i + 1] = q.y; c[i + 2] = q.z; c[i + 3] = q.w; d[i] = heat; d[i + 1] = shown; d[i + 2] = move; d[i + 3] = age; };
  const tilt = (n, turn, o) => o.setFromUnitVectors(Y, n).multiply(Q2.setFromAxisAngle(Y, turn)); // what stands on a wall
  // Which piece of the row this hollow gives now: only the Almanac has more than one
  const kindNow = () => { if (row.land !== 'season') return row.land; season = clamp(G.season?.of?.(G.rooms?.here)?.k ?? 0, 0, 3) | 0; return ['freeze', 'buds', 'pool', 'gust'][season]; };
  const FIRST = { season: [0, 1, 2, 3], next: { freeze: 4, pool: 5, gust: 6 } }, grown = land => row.land === 'season' ? FIRST.next[land] ?? 1 : 1;

  // The dark itself is the matter the Hush is made of (enemy-draw.js): lumps of it, added to that draw just before each picture
  gfx.preRender.unshift(() => { const art = G.enemies?.art; if (!art?.darkA) return; let i = art.nd; for (const a of acts) { if (!a.on || a.land !== 'dark' || !(a.k > .01)) continue; for (let j = 0; j < 7 && i < 40; j++, i++) { const w = j * TAU / 6 + a.age * (j & 1 ? .5 : -.35), r = j ? 5.6 : 0; art.darkA.setXYZW(i, a.pos.x + Math.cos(w) * r * a.k, a.pos.y + (j ? Math.sin(j * 2.6 + a.age * .7) * 2.6 : 0), a.pos.z + Math.sin(w) * r * a.k, (j ? 6 : 8.5) * (.25 + .75 * a.k)); art.darkB.setXY(i, a.seed + j * .13, (j ? .34 : .30) * a.k); } } if (i === art.nd) return; art.dark.count = i; art.dark.visible = true; art.darkA.needsUpdate = art.darkB.needsUpdate = true; });

  // ---------------------------------------------------------------- holding machines still, with a clock of its own
  const stills = Array.from({ length: 10 }, () => ({ t: null, left: 0, pace: 1 }));
  function still(t, secs, pace, stop = true) {
    if (!soft(t)) return false; const s = stills.find(q => q.t === t) || stills.find(q => !q.t); if (!s) return false; if (s.t !== t) { s.t = t; s.left = 0; s.pace = 1; } s.left = Math.max(s.left, secs); s.pace = Math.min(s.pace, pace); const h = kit.hold(t); h.slow = Math.max(h.slow, .02); /* that puts the brake on it which reads `pace` */ if (stop) quiet(t); return true;
  }
  const quiet = t => { G.enemies.release?.(t); t.charge = 0; if (t.a) t.a.charge = 0; if (/wind|act|notice|dash|charge/.test(t.state || '')) { t.state = 'rest'; t.t = 0; } t.cool = Math.max(t.cool || 0, .8); };
  function stepStills(dt) { const held = kit.ext.stillwater.holds; for (const s of stills) { const t = s.t; if (!t) continue; s.left -= dt; const other = held?.has(t) ? t.pace : 1; if (!t.alive || s.left <= 0) { t.pace = other; s.t = null; continue; } t.pace = Math.min(other, s.pace); } }
  const free = t => { const s = stills.find(q => q.t === t); if (s) s.left = 0; };

  // ---------------------------------------------------------------- the piece in hand
  const piece = { on: false, t: 0, from: v3(), pos: v3(), spin: 0, seed: 0, rest: 0, stop: 0, saved: false, land: '', shape: 0, open: 0 }, hold = v3(), wantP = v3(), wantN = v3(); let down = false, want = false, wantT = 0, sizeNow = .3;
  // Where the hands are: under the sights between the guns, from behind above the roof of the ship
  const nose = () => { const ck = P.chaseK || 0; sizeNow = lerp(.34, .62, ck); return hold.copy(P.pos).addScaledVector(P.fwd, lerp(2.15, 2.2, ck)).addScaledVector(P.up, lerp(-.80, 1.45, ck)); };
  // The rock in the sights; without any within 60 m the nearest there is
  function look() { const r = world.raycast(P.pos, P.fwd, REACH, .1); if (r >= 0) { wantP.copy(P.pos).addScaledVector(P.fwd, r); world.normal(wantP, wantN); return true; } wantN.copy(Y); const s = world.sd(P.pos.x, P.pos.y, P.pos.z); if (s < REACH) { world.normal(P.pos, wantN); wantP.copy(P.pos).addScaledVector(wantN, -s); } else wantP.copy(P.pos).addScaledVector(P.fwd, 14).addScaledVector(Y, -4); return false; }
  function tear() {
    look(); piece.on = true; piece.t = 0; piece.saved = false; piece.stop = 0; piece.seed = rnd(); piece.land = kindNow(); piece.shape = row.land === 'season' ? season : 0; tint = row.land === 'season' ? SEASONS[season] : row.tint; piece.from.copy(wantP); piece.pos.copy(wantP); piece.rest = REST; A.copy(wantP).addScaledVector(wantN, -.7); if (kit.mayCarve()) world.carve(A, HOLE, { heat: row === HANDFUL.kiln ? 1 : .25, rough: .3 }); else kit.hitRock(wantP, wantN, .5);
    G.fx.dust?.(wantP, wantN, 2.2, 2, 3); G.fx.debris?.(wantP, 9, 11, null, wantN); G.fx.ring?.(wantP, wantN, tint, 3.2, .4); G.fx.flash?.(wantP, tint, 50 * kit.calm(), 14, .3); snd('hand-tear', { pos: wantP, gain: .9 }); snd('hand-tear', { gain: .35, rate: 1.2 });
  }
  function giveBack() { piece.on = false; piece.open = 1; def.ammo = Math.min(kit.room(def), def.ammo + 1); snd('switch', { gain: .5, rate: .8 }); G.fx.dust?.(piece.pos, Y, .8, 1, 2); }
  function stepPiece(dt) {
    nose(); const mine = W.currentAlt() === def; piece.open = damp(piece.open, piece.on ? 0 : mine ? .5 : 1, piece.on ? 14 : 5, dt); piece.rest = Math.max(0, piece.rest - dt);
    if (piece.on) {
      piece.t += dt; piece.spin += dt * 1.1; const u = clamp(piece.t / COME), k = u * u * (3 - 2 * u); piece.pos.lerpVectors(piece.from, hold, k); if (u < 1) piece.pos.addScaledVector(P.up, Math.sin(k * Math.PI) * 1.6); const s = lerp(1.0, sizeNow, k), heat = .25 * Math.max(0, 1 - piece.t * 2) + piece.stop; piece.stop = damp(piece.stop, 0, 4, dt); Q.copy(P.quat).multiply(Q2.setFromAxisAngle(M.set(.25, 1, .1).normalize(), piece.spin + piece.seed * 6)); piles(piece.pos, Q, s, heat, 1, (1 - u) * 1);
      if (row.land === 'pool' || piece.land === 'pool' || row.land === 'stars') { if (rnd() < dt * 14) G.fx.sparks(piece.pos, P.up, 1, { color: tint, speed: 2.5, spread: .8, life: .6, size: .02 }); } gfx.addLight(piece.pos, tint, 9 + 6 * piece.stop, 9);
      if (u >= 1 && !piece.saved) kit.eachShot(q => { if (q.friend || q.kind > 1) return false; const d2 = q.pos.distanceToSquared(piece.pos), r = 2.4 + q.speed * dt; if (d2 > r * r || A.subVectors(q.pos, P.pos).dot(P.fwd) < 0 || q.dir.dot(P.fwd) > -.2 || piece.saved) return false; piece.saved = true; piece.stop = 1; snd(row.snd, { gain: .7, rate: 1.4 }); spark(GLOW.star, piece.pos, q.color, 1.2, .16, 1); G.fx.sparks(piece.pos, P.fwd, 10, { color: tint, speed: 9, spread: .8, life: .5, size: .03 }); return true; });
      if (piece.t > KEEP) giveBack(); else if (G.demo && piece.t > .5) hurl();
    }
    if (mine || piece.on) for (const s of [1, -1]) { M.copy(hold).addScaledVector(P.right, s * piece.open * sizeNow * .75).addScaledVector(P.up, -piece.open * sizeNow * .35); Q.copy(P.quat); if (s < 0) Q.multiply(Q2.setFromAxisAngle(Y, Math.PI)); Q.multiply(Q2.setFromAxisAngle(Z, -piece.open * .45 + .02 * Math.sin(gfx.time * 2 + s))); mHand.put(M, Q, sizeNow * .98, piece.on ? tint : HC, piece.on ? 1.1 : .6); }
  }
  // The piece, wherever it is. Five stars are five stars
  function piles(p, q, s, heat, shown, move) {
    if (row.land !== 'stars') { const f = piece.land === 'roll' ? .92 : 1; put(piece.shape, p, q, s * f, s * f, s * f, piece.seed, heat, shown, move, 0); return; } for (let i = 0; i < STARS; i++) { const a = i * TAU / STARS + gfx.time * 1.6, y = .30 * Math.sin(gfx.time * 2.3 + i * 2); E.set(Math.cos(a) * .62, y, Math.sin(a) * .62).multiplyScalar(s).applyQuaternion(Q.copy(P.quat)).add(p); Q.setFromAxisAngle(M.set(Math.sin(i), 1, Math.cos(i)).normalize(), gfx.time * 2 + i); put(0, E, Q, s * .52, s * .52, s * .52, i * .17, heat, shown); glow.put(GLOW.soft, E, E, s * .8, row.tint, .35); }
  }
  // ---------------------------------------------------------------- in flight
  const flown = Array.from({ length: 4 }, () => ({ on: false, pos: v3(), vel: v3(), dir: v3(), age: 0, land: '', shape: 0, seed: 0, tint: HC, hit: [], q: new THREE.Quaternion(), row: null }));
  function hurl() {
    const f = flown.find(q => !q.on) || flown[0]; f.on = true; f.row = row; f.land = piece.land; f.shape = piece.shape; f.seed = piece.seed; f.tint = tint; f.age = 0; f.hit.length = 0; f.pos.copy(P.pos).addScaledVector(P.fwd, 2.4).addScaledVector(P.up, -.5); if (world.sd(f.pos.x, f.pos.y, f.pos.z) < .5) f.pos.copy(P.pos); f.dir.subVectors(AIM, f.pos).normalize(); if (f.dir.dot(P.fwd) < .9) f.dir.copy(P.fwd); f.vel.copy(f.dir).multiplyScalar(SPEED); if (row.land !== 'rail') f.vel.y += 1.2; piece.on = false; piece.open = 1.3; stat(1, 0);
    noise.make('heavy', P.pos); snd('sling-throw', { gain: .9, rate: .85 }); snd(row.snd, { gain: .22, rate: 1.5 }); P.recoil = Math.min(1, P.recoil + .7); P.kick.addScaledVector(P.fwd, -.09); P.vel.addScaledVector(P.fwd, -1.5); P.shake(.05); spark(GLOW.ring, A.copy(f.pos).addScaledVector(f.dir, 1.5), tint, 1.4, .18, .7);
  }
  // The first machine on a short way that is not on the list: kit.sweep can only leave out one
  const seen = { t: null, d: 0 }; function past(o, d, len, r, skip) { seen.t = null; seen.d = len; for (const t of G.targets) { if (!t.alive || skip.includes(t)) continue; C.subVectors(o, t.pos); const R = t.radius + r, b = C.dot(d), c = C.lengthSq() - R * R; if (c > 0 && b > 0) continue; const q = b * b - c; if (q < 0) continue; const s = c <= 0 ? 0 : -b - Math.sqrt(q); if (s < seen.d) { seen.d = s; seen.t = t; } } return seen; }
  function fly(f, dt) {
    f.age += dt; if (dt > 0) {
      f.vel.y -= (f.land === 'rail' ? 1.5 : FALL) * dt; const sp = f.vel.length(), step = sp * dt; f.dir.copy(f.vel).divideScalar(sp || 1); let left = step; for (let g = 0; g < 4 && left > 0; g++) {
        const { t, d } = past(f.pos, f.dir, left, .75, f.hit), r = world.raycast(f.pos, f.dir, t ? d : left, .1), q = kit.props(f.pos, f.dir, r >= 0 ? r : t ? d : left, .4, 1.6);
        if (q.d >= 0) { f.pos.addScaledVector(f.dir, q.d); N.copy(q.n); touch(f, null, N); return; } if (r >= 0) { f.pos.addScaledVector(f.dir, r); world.normal(f.pos, N); touch(f, null, N); return; }
        if (t) { f.pos.addScaledVector(f.dir, d); N.copy(f.dir).negate(); if (f.land === 'rail' && !t.boss) { f.hit.push(t); left -= d; if (f.hit.length === 1) stat(0, 1); strike(t, ROW(f), f.pos, f.dir, 'handful'); snd('armor', { pos: f.pos, gain: .7, rate: .7 }); G.fx.sparks(f.pos, f.dir, 14, { color: f.tint, speed: 26, spread: .5, life: .6, size: .06 }); spark(GLOW.star, f.pos, f.tint, 3, .16, 1); continue; } touch(f, t, N); return; } f.pos.addScaledVector(f.dir, left); break;
      }
      const L = G.level.liquid; if (L && f.pos.y < L.y - .5 && f.pos.y + f.vel.y * -dt >= L.y - .5) { A.set(f.pos.x, L.y, f.pos.z); G.fx.impact(A, Y, 'liquid', .8); } if (f.age > 4) { f.on = false; return; }
    }
    if (f.land === 'rail') Q.setFromUnitVectors(FWD, f.dir).multiply(Q2.setFromAxisAngle(Z, f.age * 3)); else if (f.land === 'roll') Q.setFromAxisAngle(Y, Math.atan2(-f.dir.x, -f.dir.z)).multiply(Q2.setFromAxisAngle(X, -f.age * 16)); else Q.setFromAxisAngle(M.set(.8, .5, .3).normalize(), f.age * 9 + f.seed * 6); const s = lerp(.45, .95, clamp(f.age * 7)) * (f.land === 'roll' ? 1.15 : 1); f.q.copy(Q); if (f.row.land === 'stars') { const k = piece.land; piece.land = f.land; piles(f.pos, Q, s, .5, 1, 1); piece.land = k; } else put(f.shape, f.pos, Q, s, s, s, f.seed, .2, 1, 1); A.copy(f.pos).addScaledVector(f.dir, -Math.min(6, f.age * 60)); glow.put(GLOW.flame, A, f.pos, .8, f.tint, .5); gfx.addLight(f.pos, f.tint, 26, 13); if (rnd() < dt * 40) G.fx.sparks(f.pos, A.copy(f.dir).negate(), 1, { color: f.tint, speed: 4, spread: .6, life: .5, size: .035 });
  }
  const ROW = f => f.row.dmg || DIRECT;
  function touch(f, t, n) {
    f.on = false; const p = f.pos; if (t) { stat(0, 1); if (f.land !== 'roll') strike(t, ROW(f), p, f.dir, 'handful'); if (f.land === 'roll' || !kit.refused(p, n, f.dir)) G.fx.impact(p, n, 'metal', .7); } else { G.fx.impact(p, n, 'rock', .7); G.fx.dust?.(p, n, 1.6, 1.5, 3); } spark(GLOW.star, p, f.tint, 3.4, .16, 1); G.fx.ring?.(p, n, f.tint, 4, .35); noise.make('blast', p, .2, 60); const a = acts.find(q => !q.on) || acts.reduce((x, y) => x.age > y.age ? x : y); if (a.on) end(a); a.on = true; a.age = 0; a.t = t; a.row = f.row; a.land = f.land; a.tint = f.tint; a.seed = f.seed; a.pos.copy(p); a.n.copy(n); a.dir.copy(f.dir); a.ts.length = a.slam.length = 0; a.k = 0; a.next = 0; a.lit = 0; a.hp = 0; a.life = 1; a.solid = null; LAND[f.land].go(a, t, f); snd(f.row.snd, { pos: p, gain: 1 });
  }

  // ---------------------------------------------------------------- what each piece does where it breaks
  const acts = Array.from({ length: 8 }, () => ({ on: false, age: 0, life: 1, pos: v3(), n: v3(), dir: v3(), vel: v3(), at: v3(), t: null, ts: [], slam: [], land: '', row: null, tint: HC, seed: 0, k: 0, next: 0, lit: 0, hp: 0, solid: null, blind: null, q: new THREE.Quaternion() }));
  const end = a => { if (!a.on) return; a.on = false; if (a.blind) lure.off(a.blind); a.blind = null; if (a.solid) { const i = G.colliders.indexOf(a.solid); if (i >= 0) G.colliders.splice(i, 1); a.solid = null; } a.t = null; a.ts.length = a.slam.length = 0; };
  const near = (p, R, skip = null, only = foe) => { let b = R, best = null; for (const t of G.targets) { if (!only(t) || skip && (skip === t || skip.includes?.(t))) continue; const d = t.pos.distanceTo(p) - t.radius; if (d < b && fair(t)) { b = d; best = t; } } return best; };
  const NOBODY = standIn({ alive: false, hurt() { } }), blow = (t, n, d, kind = 'handful') => { C.copy(t.pos).addScaledVector(d, -t.radius * .8); return strike(t, n, C, d, kind); };
  const bits = Array.from({ length: 24 }, () => ({ on: false, star: false, pos: v3(), dir: v3(), age: 0, turned: false, skip: null, t: null, seed: 0, tint: HC }));
  const shell = (t, k = 1.22) => t.radius * k + .35;
  const toLine = p => { let b = 1e9; for (const e of G.level.edges || []) for (let i = 1; i < e.pts.length; i++) { const u = e.pts[i - 1], w = e.pts[i], ax = w[0] - u[0], ay = w[1] - u[1], az = w[2] - u[2], t = clamp(((p.x - u[0]) * ax + (p.y - u[1]) * ay + (p.z - u[2]) * az) / (ax * ax + ay * ay + az * az || 1)); b = Math.min(b, Math.hypot(p.x - u[0] - ax * t, p.y - u[1] - ay * t, p.z - u[2] - az * t)); } return b; };

  const LAND = {
    // GEODE: seven splinters, that glance off the rock once and stay in what they strike, until the next blow sets them off. The throw has heated them, and amethyst in heat turns to citrine: yellow, against all that violet. Two at most begin towards each machine in sight
    splinters: {
      go(a, t) {
        let k = 0; U.crossVectors(a.n, Math.abs(a.n.y) < .9 ? Y : X).normalize(); W2.crossVectors(a.n, U); for (const b of bits) { if (b.on || k >= SPLINTERS) continue; b.on = true; b.star = false; b.age = 0; b.turned = false; b.skip = t; b.t = null; b.tint = CITRINE; b.seed = rnd(); b.pos.copy(a.pos).addScaledVector(a.n, .5); const w = k * TAU / SPLINTERS + a.seed * 6, s = k ? .95 : .1; b.dir.copy(t ? a.dir : a.n).multiplyScalar(.55).addScaledVector(U, Math.cos(w) * s).addScaledVector(W2, Math.sin(w) * s).normalize(); let c = .2, best = null; for (const o of G.targets) { if (!foe(o) || o === t || a.ts.indexOf(o) !== a.ts.lastIndexOf(o)) continue; A.subVectors(o.pos, b.pos); const L = A.length(); if (L > 26 || !world.clear(b.pos, o.pos, .1)) continue; const q = A.dot(b.dir) / L; if (q > c && fair(o)) { c = q; best = o; } } if (best) { a.ts.push(best); b.dir.subVectors(best.pos, b.pos).normalize(); } k++; }
        G.fx.shards?.(a.pos, 14, [.62, .32, 1], 15); G.fx.shards?.(a.pos, 14, [1, .66, .20], 13); if (t) for (let i = 0; i < 2; i++) stick(t, A.copy(a.pos).addScaledVector(U, i ? .9 : -.9).addScaledVector(W2, i ? -.5 : .6), a.dir); G.fx.explode(a.pos, { size: 1.6, color: CITRINE, heat: .4, smoke: .1, debris: 0, light: .5, shock: .5, shake: false }); a.life = .05;
      }, step() { }
    },
    // NAVE: a ring of water that throws everything to the walls, and soaks it
    wave: {
      go(a, t) { a.life = 1.25; if (t) a.n.copy(Y).multiplyScalar(.8).addScaledVector(a.dir, -.6).normalize(); /* leant towards you: level with the eye it would be a line */ a.pos.addScaledVector(a.n, t ? 0 : .35); G.fx.splash?.(a.pos, 1, false); G.fx.bubbles?.(a.pos, 26, 2.2, .16, 4); gfx.shock?.(a.pos, 5, .10, .3) /* faint: a strong one bends the picture of the very thing it struck */; snd('hand-water', { gain: .4 }); },
      step(a, dt) { surge(a, dt, SURGE, true); const u = clamp(a.age / .75), r = SURGE * (1 - (1 - u) * (1 - u)), fade = 1 - smooth(.55, 1.2, a.age); if (r > .4) { tilt(a.n, a.seed * 6, Q); const h = (3.0 + 5 * u) * (1 - .6 * smooth(.35, 1.2, a.age)); put(grown(a.land), a.pos, Q, r, h, r, a.seed, 0, fade, 0, u); if (rnd() < dt * 60) { const w = rnd() * TAU; A.set(Math.cos(w) * r, h * .3, Math.sin(w) * r).applyQuaternion(Q).add(a.pos); G.fx.sparks(A, a.n, 3, { color: a.tint, speed: 8, spread: .8, life: .7, size: .05 }); } } gfx.addLight(M.copy(a.pos).addScaledVector(a.n, 2), a.tint, 50 * fade, 18); }
    },
    // ALMANAC, autumn: the same as a gust full of leaves, and dry
    gust: {
      go(a, t) { a.life = 1.4; if (t) a.n.copy(Y).multiplyScalar(.8).addScaledVector(a.dir, -.6).normalize(); a.pos.addScaledVector(a.n, .5); gfx.shock?.(a.pos, 8, .5, .4); snd('hand-water', { pos: a.pos, gain: .5, rate: 1.7 }); G.fx.dust?.(a.pos, a.n, 3, 1.4, 5); },
      step(a, dt) { surge(a, dt, 11, false); const u = clamp(a.age / .8), r = 11 * (1 - (1 - u) * (1 - u)); if (r > .4) for (let i = 0; i < 2; i++) { tilt(a.n, a.seed * 6 + i * 2 + a.age * (3 + i * 2), Q); const s = r * (1 - .32 * i); put(6, a.pos, Q, s, 3 + 4 * u + i, s, a.seed + i, 0, 1 - smooth(.8, 1.4, a.age)); } gfx.addLight(a.pos, a.tint, 30 * (1 - u), 16); }
    },
    // KILN: it runs down to the floor and lies there, and what it met wears some of it for a while
    pool: {
      go(a, t) {
        a.k = row.land === 'season' ? .72 : 1; a.life = (a.k < 1 ? 6 : POOLS) + .8; a.hp = 0; a.ts.length = 0; if (t && soft(t) || t?.boss) a.ts.push(t); a.vel.set(0, 0, 0); a.at.copy(a.pos); if (t) { const r = world.raycast(a.pos, A.set(0, -1, 0), 30, .1); if (r >= 0) { a.at.addScaledVector(A, r); world.normal(a.at, a.n); a.hp = Math.sqrt(2 * r / 22); } else a.hp = 99; }
        G.fx.explode(a.pos, { size: 1.8, color: a.tint, heat: 1, smoke: .3, debris: 0, light: .6, shock: .3, shake: false }); G.fx.sparks(a.pos, a.n, 34, { color: a.tint, speed: 15, spread: 1, life: 1.1, size: .08 }); snd('lava-bubble', { pos: a.pos, gain: 1, rate: .7 });
      },
      step(a, dt) {
        const end = a.life - .8, live = a.age < end, wet = a.age - a.hp; a.next -= dt; const tick = a.next <= 0 && dt > 0; if (tick) a.next += .25; const worn = a.ts[0]; if (worn?.alive && a.age < 4 && a.age < end) { if (tick) { D.copy(a.dir); blow(worn, HEAT * .25, D); } const r = worn.radius; for (let i = 0; i < 6; i++) { const w = i * 2.4 + a.seed * 6, run = Math.min(1, a.age / 3.4); A.set(Math.cos(w) * r * .80, r * (.62 - i * .17 - run * .35), Math.sin(w) * r * .80).add(worn.pos); Q.setFromAxisAngle(Y, w); put(piece2(a), A, Q, (.62 - .05 * i) * r, (.50 + .25 * run) * r, (.62 - .05 * i) * r, a.seed + i, .35, 1 - smooth(3.2, 4, a.age)); } gfx.addLight(worn.pos, a.tint, 40, 12 + r); if (rnd() < dt * 16) G.fx.sparks(A.copy(worn.pos), Y, 2, { color: a.tint, speed: 5, spread: 1, life: .7, size: .05 }); }
        if (a.hp > 90) return; if (wet < 0) { for (let i = 0; i < 4; i++) { const u = clamp((a.age - i * .05) / a.hp); A.lerpVectors(a.pos, a.at, u * u); Q.setFromAxisAngle(X, a.age * 5 + i); const s = .5 - i * .08; put(piece2(a), A, Q, s * .8, s * 1.5, s * .8, i * .2, .3, 1); } gfx.addLight(A, a.tint, 30, 12); return; }
        const g = smooth(0, .45, wet), dry = smooth(end - 1.6, end + .3, a.age), R = POOL * a.k * g; tilt(a.n, a.seed * 6, Q); put(grown('pool'), a.at, Q, R, 1.5 * g, R, a.seed, .25 * (1 - g), 1 - smooth(end + .2, end + .8, a.age), 0, dry); const lit = (1 - dry) * g; gfx.addLight(M.copy(a.at).addScaledVector(a.n, 1.1), a.tint, 75 * lit * (.9 + .1 * Math.sin(gfx.time * 9)), 15, true); if (rnd() < dt * 9 * lit) { const w = rnd() * TAU, r = R * Math.sqrt(rnd()) * .8; A.set(Math.cos(w) * r, .1, Math.sin(w) * r).applyQuaternion(Q).add(a.at); G.fx.sparks(A, a.n, 3, { color: a.tint, speed: 6, spread: .5, life: .9, size: .05 }); if (rnd() < .4) G.fx.smoke(A, B.set(0, 1.4, 0), 1, 1.6, null); } if (rnd() < dt * .9 * lit) snd('lava-bubble', { pos: a.at, gain: .4, rate: .9 + rnd() * .4 });
        if (tick && live) for (const t of G.targets) { if (!foe(t) || t === worn && a.age < 4) continue; A.subVectors(t.pos, a.at); const h = A.dot(a.n); if (h < -t.radius || h > 4 + t.radius) continue; if (A.addScaledVector(a.n, -h).length() > POOL * a.k + t.radius) continue; blow(t, HEAT * .25, a.n); G.fx.sparks(C, a.n, 2, { color: a.tint, speed: 7, spread: 1, life: .5, size: .05 }); }
      }
    },
    // RIME: three seconds in a block. The first real blow doubles, and breaks it
    freeze: {
      go(a, t) {
        a.k = row.land === 'season' ? .5 : 1; if (!t || !soft(t)) t = t?.boss ? null : near(a.pos, 5, null, soft); a.t = t; a.life = t ? CHILL * a.k + .35 : 2.4; if (t) { still(t, CHILL * a.k, .02); t.vel?.multiplyScalar(.1); const h = kit.hold(t); h.mul = 2; h.mulT = CHILL * a.k; a.hp = t.hp; a.ts.push(h); } G.fx.shards?.(a.pos, 20, [.6, .85, 1], 10); G.fx.dust?.(a.pos, a.n, 2.4, 2.2, 5, col(.6, .8, 1)); gfx.shock?.(a.pos, 4, .06, .25); a.lit = 1;
      },
      step(a, dt) {
        a.lit = damp(a.lit, 0, 3, dt); const t = a.t; if (!t) { tilt(a.n, a.seed * 6, Q); const s = 1.9 * smooth(0, .15, a.age); put(grown('freeze'), a.pos, Q, s, s * .7, s, a.seed, a.lit, 1 - smooth(1.6, 2.4, a.age)); gfx.addLight(M.copy(a.pos).addScaledVector(a.n, 1.5), a.tint, 24 * (1 - smooth(1.6, 2.4, a.age)), 11); return; }
        const stop = CHILL * a.k; if (!a.next && (!t.alive || a.hp - t.hp > THAW || a.age > stop)) { a.next = 1; a.at.copy(t.pos); const h = a.ts[0]; if (h && t.alive) { h.mulT = 0; h.mul = 1; } const hit = a.age < stop; free(t); G.fx.shards?.(t.pos, hit ? 34 : 14, [.62, .86, 1], hit ? 17 : 7); G.fx.dust?.(t.pos, Y, t.radius * 1.6, 2, 4, col(.6, .8, 1)); snd('glass-crack', { pos: t.pos, gain: hit ? 1 : .6, rate: hit ? .8 : 1.2 }); if (hit) spark(GLOW.star, t.pos, a.tint, 3 + t.radius, .2, 1); a.life = a.age + .02; return; } if (a.next) return;
        const s = shell(t) * smooth(0, .16, a.age) * (1 + .06 * Math.exp(-a.age * 8) * Math.sin(a.age * 60)), left = stop - a.age, sh = left < .7 ? .03 * Math.sin(gfx.time * 70) : 0; tilt(Y, a.seed * 6, Q); A.copy(t.pos).addScaledVector(P.right, sh * t.radius); put(grown('freeze'), A, Q, s, s, s, a.seed, a.lit + (left < .7 ? .25 : 0), 1); gfx.addLight(A, a.tint, 26 + 30 * a.lit, 9 + t.radius * 2); if (rnd() < dt * 8) G.fx.smoke(A, B.set(0, -.8, 0), .9, 1.2, [.5, .62, .7]);
      }
    },
    // HEART: whoever is in it loses you
    dark: {
      go(a) { a.life = DARKT + .6; const p = a.pos; a.pos.addScaledVector(a.n, 1.5); a.blind = e => a.age < DARKT && e.pos.distanceToSquared(p) < DARKR * DARKR ? (NOBODY.pos.copy(p), NOBODY) : null; for (const t of G.targets) if (soft(t) && t.pos.distanceToSquared(p) < DARKR * DARKR) quiet(t); for (let i = 0; i < 12; i++) G.fx.smoke(A.copy(p).addScaledVector(B.randomDirection(), 2), B.multiplyScalar(7), 4.5, 3.2, [.006, .004, .014]); gfx.shock?.(p, 8, -.5, .6); snd('dark-fall', { pos: p, gain: 1 }); },
      step(a, dt) {
        const g = smooth(0, .5, a.age), out = 1 - smooth(DARKT - .4, DARKT + .6, a.age); if (a.age < DARKT) lure.on(a.blind); else if (a.blind) { lure.off(a.blind); a.blind = null; } a.k = g * out; if (rnd() < dt * 10 * out) { B.randomDirection(); G.fx.smoke(A.copy(a.pos).addScaledVector(B, 6 * g * Math.sqrt(rnd())), B.multiplyScalar(.8), 4, 2.4, [.006, .004, .014]); } for (let i = 0; i < 9; i++) { const w = i * TAU / 9 + a.age * .5, y = Math.sin(i * 2.4 + a.age) * 4; M.set(a.pos.x + Math.cos(w) * 11 * g, a.pos.y + y, a.pos.z + Math.sin(w) * 11 * g); glow.put(GLOW.soft, M, M, .16, a.tint, .8 * out); }
        if (a.age < DARKT) for (const t of G.targets) if (soft(t) && t.pos.distanceToSquared(a.pos) < DARKR * DARKR) { A.copy(t.pos).addScaledVector(P.up, t.radius + .8); for (let i = 0; i < 3; i++) { const w = gfx.time * 2.4 + i * 2.1; B.copy(A).addScaledVector(P.right, Math.cos(w) * .5).addScaledVector(P.fwd, Math.sin(w) * .5); glow.put(GLOW.soft, B, B, .20, a.tint, .9 * out); } }
      }
    },
    // THE OPEN STRING: a ball of rosin dust, and whoever is in it is in the shade
    dust: {
      go(a) { a.life = 8; if (a.t) a.pos.addScaledVector(a.dir, -1); else a.pos.addScaledVector(a.n, 2); G.open?.dust?.(a.pos, 9, 8); for (let i = 0; i < 10; i++) G.fx.smoke(A.copy(a.pos).addScaledVector(B.randomDirection(), 2.5), B.multiplyScalar(6), 4, 2.2, [.62, .40, .18]); },
      step() { }
    },
    // ORRERY: up on its rim and away, from one to the next
    roll: {
      go(a, t) { a.life = 6; a.vel.copy(a.dir).multiplyScalar(34); a.k = 0; a.next = 0; a.lit = 0; a.hp = a.seed * 6; if (t) ram(a, t); else { const d = a.vel.dot(a.n); a.vel.addScaledVector(a.n, -d * 1.1 + 4); a.pos.addScaledVector(a.n, 1.2); } snd('hand-wheel', { pos: a.pos, gain: 1 }); },
      step(a, dt) {
        a.lit = damp(a.lit, 0, 4, dt); const R = 1.35; if (dt > 0 && a.life > a.age + .5) {
          a.next -= dt; if (a.next <= 0) { a.next = .12; a.t = a.k < ROLLS ? near(a.pos, 24, a.ts) : null; if (a.t && !world.clear(a.pos, a.t.pos, .4)) a.t = null; if (a.k >= ROLLS && a.life > a.age + 1.4) a.life = a.age + 1.4; }
          if (a.t?.alive) { A.subVectors(a.t.pos, a.pos).normalize(); a.vel.lerp(A.multiplyScalar(46), 1 - Math.exp(-9 * dt)); } else a.vel.y -= 26 * dt; const step = a.vel.length() * dt; D.copy(a.vel).normalize(); const { t, d } = past(a.pos, D, step, R, a.ts); if (t && a.k < ROLLS) { a.pos.addScaledVector(D, d); a.dir.copy(D); ram(a, t); } else a.pos.addScaledVector(a.vel, dt); if (world.collide(a.pos, R, N) > 0) { const v = a.vel.dot(N); if (v < 0) a.vel.addScaledVector(N, -v * 1.12); a.vel.multiplyScalar(Math.exp(-.45 * dt)); if (rnd() < .5) G.fx.sparks(A.copy(a.pos).addScaledVector(N, -R), N, 4, { color: a.tint, speed: 12, spread: .7, life: .5, size: .05 }); if (v < -9) snd('hand-wheel', { pos: a.pos, gain: .4, rate: 1.4 }); }
        } const sp = a.vel.length(); a.hp += sp * dt / R; if (sp > 1) a.dir.copy(a.vel).divideScalar(sp); Q.setFromAxisAngle(Y, Math.atan2(-a.dir.x, -a.dir.z)).multiply(Q2.setFromAxisAngle(X, -a.hp)); const out = 1 - smooth(a.life - .5, a.life, a.age); put(0, a.pos, Q, R * 1.2, R * 1.2, R * 1.2, a.seed, Math.max(a.lit, .35 * clamp(sp / 30)), out, 1); if (sp > 9) { A.copy(a.pos).addScaledVector(a.dir, -Math.min(6, sp * .16)); glow.put(GLOW.flame, A, a.pos, 1.5, a.tint, .75 * out); } gfx.addLight(a.pos, a.tint, 22 + 50 * a.lit, 12);
      }
    },
    // GARDEN: vines take up to three and do not let go
    vines: {
      go(a, t) { a.life = VINES + .5; for (let i = 0; i < 3; i++) { const o = i === 0 && t && soft(t) ? t : near(a.pos, VINE, a.ts, soft); if (!o) break; a.ts.push(o); still(o, VINES, .03); o.vel?.multiplyScalar(.1); } if (t) { const r = world.raycast(a.pos, A.set(0, -1, 0), 12, .1); if (r >= 0) a.at.copy(a.pos).addScaledVector(A, r); else a.at.copy(a.pos); } else a.at.copy(a.pos); G.fx.burst(a.pos, a.tint, 26, 9, { life: 1.4, grav: .4 }); snd('gard-seed', { pos: a.pos, gain: 1 }); },
      step(a, dt) {
        const out = 1 - smooth(VINES - .1, VINES + .5, a.age); if (a.next < 1 && a.age > .12) { a.next = 1; for (const t of a.ts) if (t.alive) snd('gard-lash', { pos: t.pos, gain: .7, rate: 1.1 }); } a.ts.forEach((t, i) => { if (!t.alive) return; const g = smooth(.05 + i * .08, .40 + i * .08, a.age), s = shell(t, 1.12), j = 1 + .04 * Math.sin(gfx.time * 9 + i * 2) * (a.age > 1 ? 1 : 0); Q.setFromAxisAngle(Y, i * 2 + a.seed * 6 - (1 - g) * 3); put(1, t.pos, Q, s * j, s * g, s * j, a.seed + i, 0, out * g); A.subVectors(t.pos, a.at); const L = A.length(); if (L > t.radius) { A.divideScalar(L); Q.setFromUnitVectors(Y, A); put(2, a.at, Q, .20, (L - t.radius * .8) * clamp(a.age * 6), .20, a.seed + i, 0, out); } gfx.addLight(t.pos, a.tint, 14 * out * g, 8); });
        if (!a.ts.length) { tilt(a.n, a.seed * 6, Q); const s = 1.6 * smooth(0, .4, a.age); put(1, A.copy(a.at).addScaledVector(a.n, .3), Q, s, s * .5, s, a.seed, 0, out); } gfx.addLight(a.pos, a.tint, 18 * out, 10);
      }
    },
    // SHATTER: the root stands where it struck, and the lightning knows it
    storm: {
      go(a, t) { a.life = 4.6; a.t = t && !t.boss ? t : null; if (t) a.at.subVectors(a.pos, t.pos); if (t) a.n.lerp(Y, .6).normalize(); a.next = .75; snd('bolt-warn', { pos: a.pos, gain: .7 }); G.fx.shards?.(a.pos, 12, [.3, .95, 1], 9); },
      step(a, dt) {
        if (a.t) { if (a.t.alive) a.pos.copy(a.t.pos).add(a.at); else a.t = null; } a.lit = damp(a.lit, a.k < BOLTS && a.next - a.age < .35 ? .9 : .34, 6, dt); const out = 1 - smooth(4, 4.6, a.age), s = (a.t ? 2.0 + .35 * a.t.radius : 2.1) * smooth(0, .25, a.age); tilt(a.n, a.seed * 6, Q); put(1, a.pos, Q, s, s, s, a.seed, a.lit, out); M.copy(a.pos).addScaledVector(a.n, s * .85); glow.put(GLOW.soft, M, M, 1.6 + 1.6 * a.lit, a.tint, (.35 + .9 * a.lit) * out); gfx.addLight(M, a.tint, (14 + 60 * a.lit) * out, 12);
        if (a.k < BOLTS && a.lit > .3 && rnd() < dt * 22) { A.copy(M).addScaledVector(B.randomDirection(), 2.4); G.fx.arc(M, A, a.tint, .05, .12, false); } if (dt > 0 && a.k < BOLTS && a.age >= a.next) { a.k++; a.next = a.age + 1.4; a.lit = 1.4 * kit.calm(); let h = world.raycast(M, Y, 34, .2); if (h < 0) h = 34; A.copy(M).addScaledVector(Y, h); const calm = kit.calm(); G.fx.arc(A, M, a.tint, .46 * (.5 + .5 * calm), .28, true); G.fx.arc(A, M, WHITE, .16 * calm, .20, false); for (const t of G.targets) if (foe(t) && t.pos.distanceTo(a.pos) - t.radius < BOLTR && t !== a.t) G.fx.arc(M, t.pos, a.tint, .12, .24, false); kit.splash(a.pos, BOLTR, BOLT, 'handful', 4); G.fx.explode(M, { size: 2, color: a.tint, heat: .6, smoke: .1, debris: 0, light: .7 * calm, shock: .5, shake: false }); snd('bolt-strike', { pos: a.pos, gain: 1 }); P.shake(.08); if (a.k < BOLTS) snd('bolt-warn', { pos: a.pos, gain: .45, rate: 1.1 }); }
      }
    },
    // STAIR: a pane that sends back whatever comes through it
    pane: {
      go(a, t) { a.life = PANES + .4; a.n.copy(a.dir).negate(); if (t) a.pos.copy(t.pos).addScaledVector(a.n, t.radius + 2.6); else a.pos.addScaledVector(a.n, 2.4); a.q.setFromUnitVectors(Z, a.n); const up = A.copy(Y).applyQuaternion(a.q), y = B.copy(Y).addScaledVector(a.n, -a.n.y).normalize(); if (y.lengthSq() > .5) a.q.premultiply(Q.setFromUnitVectors(up, y)); a.k = 0; G.fx.shards?.(a.pos, 18, [.6, .65, 1], 9); snd('glass-turn', { pos: a.pos, gain: .8, rate: .7 }); },
      step(a, dt) {
        const g = smooth(0, .22, a.age), out = 1 - smooth(PANES, PANES + .4, a.age); a.lit = damp(a.lit, 0, 5, dt); put(1, a.pos, a.q, PANE * g, PANE * g, PANE, a.seed, a.lit + .25 * (1 - g), out); gfx.addLight(M.copy(a.pos).addScaledVector(a.n, 1.2), a.tint, 14 + 50 * a.lit, 11); if (dt <= 0 || a.age > PANES) return;
        kit.eachShot(s => { if (s.friend || s.kind > 1) return false; A.subVectors(s.pos, a.pos); const z = A.dot(a.n), w = s.dir.dot(a.n), step = s.speed * dt * 1.2 + .3; if (Math.abs(z) > step || z * w > 0) return false; if (A.addScaledVector(a.n, -z).lengthSq() > PANE * PANE * 1.05) return false; const o = s.from; s.friend = true; s.as = 'handful'; if (o?.alive && o.pos) D.subVectors(o.pos, s.pos).normalize(); else D.copy(s.dir).addScaledVector(a.n, -2 * w); s.from = null; s.homing = 0; s.gravity = 0; s.lean = [.5, 3]; s.dir.copy(D); s.vel.copy(D).multiplyScalar(s.speed = Math.max(s.speed, 45)); s.life = Math.max(s.life, 3); s.age = Math.max(s.age, .2); s.dmg *= 2; s.color.copy(a.tint); a.lit = 1; spark(GLOW.ring, s.pos, a.tint, 1.8, .25, 1); snd('parasol-catch', { pos: s.pos, gain: .6, rate: 1.3 }); return false; });
      }
    },
    // FIRST BELL: five stars, each for a machine of its own; at a warden they all go to it
    stars: {
      go(a, t) { let k = 0; for (const b of bits) { if (b.on || k >= STARS) continue; b.on = b.star = true; b.age = 0; b.turned = false; b.tint = a.tint; b.seed = k * .21; b.skip = t?.boss ? null : t; b.pos.copy(a.pos).addScaledVector(a.n, .6); const o = t?.boss && t.alive && k < 3 ? t : near(a.pos, 42, a.ts.concat(t && !t.boss ? [t] : [])); b.t = o || null; if (o && !o.boss) a.ts.push(o); const w = k * TAU / STARS + a.seed * 6; U.crossVectors(a.n, Math.abs(a.n.y) < .9 ? Y : X).normalize(); W2.crossVectors(a.n, U); b.dir.copy(a.n).multiplyScalar(.7).addScaledVector(U, Math.cos(w)).addScaledVector(W2, Math.sin(w)).normalize(); k++; } G.fx.burst(a.pos, a.tint, 30, 13, { life: 1.1 }); G.fx.flash?.(a.pos, a.tint, 90 * kit.calm(), 20, .3); snd('glass-turn', { pos: a.pos, gain: 1, rate: 1.6 }); a.life = .05; }, step() { }
    },
    // ALMANAC, spring: three buds of light, that come to you
    buds: {
      go(a) { a.life = 5; a.k = 0; a.pos.addScaledVector(a.n, .5); for (let i = 0; i < 3; i++) a.ts.push({ pos: a.pos.clone(), got: false }); G.fx.burst(a.pos, a.tint, 24, 8, { life: 1.4 }); snd('gard-seed', { pos: a.pos, gain: .9, rate: 1.3 }); },
      step(a, dt) { let left = 0; a.ts.forEach((b, i) => { if (b.got) return; left++; const w = i * TAU / 3 + a.seed * 6 + a.age * 1.2; if (a.age < .9) { U.crossVectors(a.n, Math.abs(a.n.y) < .9 ? Y : X).normalize(); W2.crossVectors(a.n, U); const r = 1.7 * smooth(0, .8, a.age); b.pos.copy(a.pos).addScaledVector(a.n, r * .7).addScaledVector(U, Math.cos(w) * r).addScaledVector(W2, Math.sin(w) * r); } else if (P.alive) { A.subVectors(P.pos, b.pos); const L = A.length(), v = (22 + (a.age - .9) * 40 - i * 5) * dt; if (L < 2.2 + v) { b.got = true; P.refuel(7); P.heal?.(3); snd('refill', { gain: .5, rate: 1.2 + i * .12 }); spark(GLOW.ring, A.copy(P.pos).addScaledVector(P.fwd, 3), a.tint, 1.6, .3, .8); return; } b.pos.addScaledVector(A.divideScalar(L), v); } Q.setFromAxisAngle(M.set(.3, 1, .2).normalize(), a.age * 2 + i); const s = .75 * smooth(0, .5, a.age - i * .08); put(1, b.pos, Q, s, s, s, i * .3, .3 + .2 * Math.sin(a.age * 5 + i), 1); glow.put(GLOW.soft, b.pos, b.pos, 1.5, a.tint, .5); gfx.addLight(b.pos, a.tint, 22, 11); }); if (!left) a.life = 0; }
    },
    // NIGHT LINE: it has gone through all of them already. The last one is on the wall now
    rail: {
      go(a, t, f) { a.life = 4.4; a.q.setFromUnitVectors(FWD, a.dir); a.at.copy(a.pos); const last = f.hit.length ? f.hit[f.hit.length - 1] : null; a.t = null; if (!t && last?.alive && soft(last) && !last.fixed && last.pos.distanceTo(a.pos) < 45) { a.t = last; still(last, NAIL + .2, .02); a.vel.copy(last.pos); } if (!t) { G.fx.debris?.(a.pos, 8, 12, null, a.n); snd('shade-nail', { pos: a.pos, gain: 1, rate: .55 }); } P.shake(.1); },
      step(a, dt) {
        const out = 1 - smooth(3.8, 4.4, a.age); A.copy(a.at).addScaledVector(a.dir, -.9); Q.copy(a.q); put(0, A, Q, 1.15, 1.15, 1.35, a.seed, 1.2 * Math.exp(-a.age * 2), out); gfx.addLight(A.addScaledVector(a.dir, -1), a.tint, 40 * Math.exp(-a.age * 2) + 8 * out, 11); const t = a.t; if (!t) return; if (!t.alive || a.age > NAIL) { a.t = null; return; } A.copy(a.at).addScaledVector(a.dir, -t.radius * .9 - .6); const u = smooth(0, .22, a.age); if (dt > 0 && a.age < .4) { t.pos.lerpVectors(a.vel, A, u); t.vel?.set(0, 0, 0); if (u > .98 && !a.k) { a.k = 1; snd('armor', { pos: t.pos, gain: 1, rate: .6 }); G.fx.dust?.(a.at, a.n, 2, 2, 4); G.fx.sparks(a.at, a.n, 16, { color: a.tint, speed: 14, spread: 1, life: .6, size: .06 }); } } for (let i = 0; i < 3; i++) { const w = i * TAU / 3 + .5; U.crossVectors(a.dir, Y).normalize(); W2.crossVectors(U, a.dir); B.copy(t.pos).addScaledVector(U, Math.cos(w) * t.radius * .8).addScaledVector(W2, Math.sin(w) * t.radius * .8).addScaledVector(a.dir, -t.radius * .2); Q.setFromUnitVectors(M.set(0, -1, 0), a.dir); put(1, B, Q, .9, .9, .9, i * .3, .8 * Math.exp(-a.age * 2), smooth(.1, .2, a.age)); }
      }
    },
    // THE TABLE: it is a hill of the model, and now it is as big as the hill
    boulder: {
      go(a, t) {
        a.pos.addScaledVector(t ? a.dir : a.n, t ? -.5 : 2.0); for (const o of [...G.targets]) { if (!foe(o) || o === t) continue; const d = o.pos.distanceTo(a.pos) - o.radius; if (d < 5.5) { E.subVectors(o.pos, a.pos).normalize(); blow(o, 70, E); o.push?.(E.multiplyScalar(26)); } } t?.push?.(E.copy(a.dir).multiplyScalar(40));
        if (t) { const r = world.raycast(a.pos, A.set(0, -1, 0), 40, .1); a.hp = r >= 0 ? Math.max(0, r - STONE * .8) : 0; if (r < 0) a.k = 2; } else a.hp = 0; const c = A.copy(a.pos); c.y -= a.hp; const inRoom = !!G.rooms?.here || G.level.id === 'table', ok = a.k !== 2 && inRoom && toLine(c) - STONE >= 7 && c.distanceTo(P.pos) > STONE + 4; a.life = ok ? STONES + .5 : .75; a.k = ok ? 1 : 0; a.vel.set(0, 0, 0); a.at.copy(a.pos); snd('hand-grow', { pos: a.pos, gain: 1 }); gfx.shock?.(a.pos, 9, .8, .4); P.shake(.14); a.next = 0;
      },
      step(a, dt) {
        const g = smooth(0, .30, a.age), over = 1 + .13 * Math.sin(clamp(a.age / .5) * Math.PI), out = a.life - .5, fade = 1 - smooth(out, a.life, a.age), R = STONE * g * over * (.6 + .4 * fade); if (dt > 0 && a.k && a.hp > 0 && a.age > .15) { a.vel.y += 30 * dt; const s = Math.min(a.hp, a.vel.y * dt); a.hp -= s; a.pos.y -= s; if (a.hp <= 0) { snd('explode-s', { pos: a.pos, gain: .9, rate: .6 }); G.fx.dust?.(A.copy(a.pos).addScaledVector(Y, -STONE), Y, 5, 2, 7); P.shake(.12); } }
        if (a.k && a.age > .2 && a.age < out && !a.solid) { const p = a.pos; a.solid = (q, r, v) => { const x = q.x - p.x, y = q.y - p.y, z = q.z - p.z, d2 = x * x + y * y + z * z, m = STONE * .94 + r; if (d2 >= m * m || d2 < 1e-6) return; const d = Math.sqrt(d2), k = (m - d) / d, vn = v ? (v.x * x + v.y * y + v.z * z) / d : 0; q.x += x * k; q.y += y * k; q.z += z * k; if (v && vn < 0) { v.x -= x / d * vn; v.y -= y / d * vn; v.z -= z / d * vn; } }; G.colliders.push(a.solid); }
        if (a.age >= out && !a.next) { a.next = 1; if (a.solid) { const i = G.colliders.indexOf(a.solid); if (i >= 0) G.colliders.splice(i, 1); a.solid = null; } G.fx.debris?.(a.pos, 26, 15); G.fx.dust?.(a.pos, Y, 6, 2, 8); snd('carve', { pos: a.pos, gain: 1, rate: .7 }); } Q.setFromAxisAngle(Y, a.seed * 6); put(1, a.pos, Q, R, R, R, a.seed, 0, fade); gfx.addLight(M.copy(a.pos).addScaledVector(Y, STONE + 2), a.tint, 30 * fade, 16);
      }
    },
    // THE HOUSE: it comes down over one of them, and under it there is only a shape
    sheet: {
      go(a, t) { if (!t || !soft(t)) t = t?.boss ? null : near(a.pos, 5, null, soft); a.t = t; a.life = CLOTH + .9; a.k = 0; a.at.copy(t ? t.pos : a.pos); a.hp = t ? shell(t, 1.12) : 1.7; if (t) { still(t, CLOTH, .22); a.blind = e => e === a.t && a.age < CLOTH ? (NOBODY.pos.copy(e.pos).addScaledVector(Y, -30), NOBODY) : null; } snd('sheet-drape', { pos: a.at, gain: 1 }); G.fx.dust?.(a.at, Y, 2.4, 1.4, 4); },
      step(a, dt) {
        const t = a.t; if (t && !t.alive) { a.t = null; a.age = Math.max(a.age, CLOTH); } if (a.blind && a.age < CLOTH) lure.on(a.blind); if (a.t) a.at.copy(a.t.pos); if (a.age >= CLOTH && !a.k) { a.k = 1; a.vel.set(0, 0, 0); if (a.blind) { lure.off(a.blind); a.blind = null; } a.t = null; snd('sheet-fall', { pos: a.at, gain: .9 }); } const fall = Math.max(0, a.age - CLOTH); if (fall > 0) { a.vel.y -= 9 * dt; a.at.addScaledVector(a.vel, dt); } const g = smooth(0, .28, a.age), s = a.hp, y = s * lerp(.25, 1, g) * (1 - .55 * smooth(0, .7, fall)), w = s * lerp(1.7, 1, g) * (1 + .5 * smooth(0, .8, fall)); if (!t && a.k === 0) tilt(a.n, a.seed * 6, Q); else Q.setFromAxisAngle(Y, a.seed * 6 + gfx.time * .12); A.copy(a.at).addScaledVector(Y, (1 - g) * s * 1.6); put(1, A, Q, w, y, w, a.seed, 0, 1 - smooth(.45, .9, fall), clamp(1 - g + fall)); if (a.t) { gfx.addLight(M.copy(a.at).addScaledVector(Y, s + 1.2), a.tint, 10, 8); }
      }
    }
  };
  // A piece of the same matter, for drops and drips
  const piece2 = () => row.land === 'season' ? 2 : 0;
  // The front of a wave: each machine once, thrown outwards; what then meets a wall is hurt by it
  function surge(a, dt, R, wet) {
    const r = R * (1 - (1 - clamp(a.age / .75)) ** 2); if (dt > 0) for (const t of G.targets) { if (!foe(t) || a.ts.includes(t)) continue; const d = t.pos.distanceTo(a.pos); if (d - t.radius > r) continue; a.ts.push(t); D.subVectors(t.pos, a.pos).normalize().addScaledVector(a.n, .25).normalize(); t.push?.(D.multiplyScalar(58 * (1 - .4 * d / R))); if (wet) { still(t, SOAK, .6); if (soft(t)) t.wetT = SOAK; } G.fx.splash?.(t.pos, wet ? .5 : 0, false); }
    if (dt > 0) for (let i = 0; i < a.ts.length; i++) { const t = a.ts[i]; if (!t?.alive || !soft(t) || a.slam.includes(t)) continue; const s = world.sd(t.pos.x, t.pos.y, t.pos.z); if (a.age > .1 && s < t.radius + .5 && (t.vel?.length() || 0) > 9) { world.normal(t.pos, N); blow(t, SLAM, N); G.fx.dust?.(A.copy(t.pos).addScaledVector(N, -t.radius), N, 1.8, 2, 3); snd('armor', { pos: t.pos, gain: .7, rate: .7 }); a.slam.push(t); } }
  }
  function ram(a, t) { a.k++; a.ts.push(t); a.lit = 1; a.t = null; a.next = .1; blow(t, ROLL, a.dir); t.push?.(D.copy(a.dir).multiplyScalar(30)); G.fx.sparks(a.pos, a.dir, 20, { color: a.tint, speed: 22, spread: .9, life: .6, size: .06 }); spark(GLOW.star, a.pos, a.tint, 3.6, .18, 1); G.fx.ring?.(a.pos, a.dir, a.tint, 3.5, .3); snd('armor', { pos: a.pos, gain: .9, rate: .8 }); snd('hand-wheel', { pos: a.pos, gain: .5, rate: 1.2 }); a.vel.multiplyScalar(.75); a.vel.y += 5; }
  // Splinters that stay: they stand in it like quills, and the next blow from anything sets them all off
  const CITRINE = col(1, .66, .20), stuck = Array.from({ length: 21 }, () => ({ t: null, off: v3(), dir: v3(), age: 0, seed: 0, hp: 0 }));
  function stick(t, p, d) { if (!foe(t) || !t.alive || !t.quat) return; const s = stuck.find(q => !q.t) || stuck.reduce((x, y) => x.age > y.age ? x : y); s.t = t; s.age = 0; s.seed = rnd(); s.hp = t.hp; Q.copy(t.quat).invert(); s.off.subVectors(p, t.pos).setLength(t.radius * .98).applyQuaternion(Q); s.dir.copy(d).multiplyScalar(-.55).addScaledVector(C.subVectors(p, t.pos).normalize(), 1).normalize().applyQuaternion(Q); }
  function stepStuck(dt) {
    for (const s of stuck) { const t = s.t; if (!t) continue; s.age += dt; if (!t.alive || s.age > STUCK) { s.t = null; continue; } if (s.age > .25 && s.hp - t.hp > 5) { let n = 0; for (const q of stuck) if (q.t === t) { n++; M.copy(q.off).applyQuaternion(t.quat).add(t.pos); spark(GLOW.star, M, CITRINE, 2.4, .2, 1.2); G.fx.shards?.(M, 6, [1, .66, .20], 12); q.t = null; } A.subVectors(t.pos, P.pos).normalize(); blow(t, GOOFF * n, A); snd('glass-crack', { pos: t.pos, gain: .9, rate: .9 }); G.fx.flash?.(t.pos, CITRINE, 60 * kit.calm(), 14, .2); continue; } s.hp = Math.max(s.hp - dt * 4, t.hp);
      M.copy(s.off).applyQuaternion(t.quat).add(t.pos); D.copy(s.dir).applyQuaternion(t.quat); Q.setFromUnitVectors(Y, D); const k = clamp(t.radius * .7, 1.3, 2.4) * smooth(0, .08, s.age), left = STUCK - s.age; glow.put(GLOW.soft, M, M, k * 1.3, CITRINE, .55); put(1, M, Q, k, k, k, s.seed, 1 + .5 * Math.max(0, Math.sin(s.age * 5)), left < .6 ? left / .6 : 1); if (rnd() < dt * 2) G.fx.sparks(M, A.copy(D).negate(), 1, { color: CITRINE, speed: 3, spread: .6, life: .5, size: .04 }); }
  }
  // Splinters and stars
  function stepBit(b, dt) {
    b.age += dt; const v = b.star ? 24 + 60 * smooth(.15, .7, b.age) : 88; if (b.age > (b.star ? 3 : 1.3)) { b.on = false; if (b.star) G.fx.burst(b.pos, b.tint, 6, 4, { life: .6 }); return; }
    if (dt > 0) {
      if (b.star && b.t) { if (!b.t.alive) b.t = near(b.pos, 30); if (b.t && b.age > .15) { A.subVectors(b.t.pos, b.pos).normalize(); b.dir.lerp(A, 1 - Math.exp(-(6 + b.age * 12) * dt)).normalize(); } } const step = v * dt, { t, d } = kit.sweep(b.pos, b.dir, step, b.star ? .5 : .35, b.skip), r = world.raycast(b.pos, b.dir, t ? d : step, .08);
      if (r >= 0) { b.pos.addScaledVector(b.dir, r); world.normal(b.pos, N); if (b.star || b.turned) { b.on = false; G.fx.impact(b.pos, N, 'glass', .3); return; } b.turned = true; b.skip = null; b.dir.addScaledVector(N, -2 * b.dir.dot(N)).normalize(); b.pos.addScaledVector(N, .15); const o = near(b.pos, 22); if (o && A.subVectors(o.pos, b.pos).normalize().dot(b.dir) > .55 && world.clear(b.pos, o.pos, .1)) b.dir.copy(A); G.fx.impact(b.pos, N, 'glass', .25); spark(GLOW.star, b.pos, b.tint, 1.4, .12, 1); snd('glass-crack', { pos: b.pos, gain: .3, rate: 1.6 + rnd() * .3 }); }
      else if (t) { b.pos.addScaledVector(b.dir, d); strike(t, b.star ? STAR : SPLINTER, b.pos, b.dir, 'handful'); b.on = false; if (b.star) { G.fx.explode(b.pos, { size: 1.3, color: b.tint, heat: .5, smoke: 0, debris: 0, light: .5, shock: .3, shake: false }); snd('explode-s', { pos: b.pos, gain: .4, rate: 1.7 }); } else { stick(t, b.pos, b.dir); G.fx.shards?.(b.pos, 7, [1, .66, .20], 9); snd('glass-crack', { pos: b.pos, gain: .3, rate: 1.4 }); } spark(GLOW.star, b.pos, b.tint, b.star ? 3.4 : 2, .16, 1); return; } else b.pos.addScaledVector(b.dir, step);
    }
    Q.setFromUnitVectors(Y, b.dir).multiply(Q2.setFromAxisAngle(b.star ? X : Y, b.age * (b.star ? 9 : 14))); const s = b.star ? .75 : 1.05; put(b.star ? 0 : 1, b.pos, Q, s, s, s, b.seed, b.star ? .6 : 1, 1, 1); A.copy(b.pos).addScaledVector(b.dir, -Math.min(b.star ? 5 : 3.5, b.age * v)); glow.put(b.star ? GLOW.flame : GLOW.needle, A, b.pos, b.star ? .8 : .42, b.tint, b.star ? .8 : 1.3); gfx.addLight(b.pos, b.tint, b.star ? 22 : 9, b.star ? 12 : 7);
  }

  return { handful: {
    // Asked in every frame in which the key is down: with a piece in hand the key throws, and only a new press does
    ready() { if (!piece.on) return piece.rest <= 0 || G.demo; if (!G.demo && !down && piece.t > COME * .6) { hurl(); piece.rest = REST; } return false; },
    fire() { tear(); return true; },
    step(dt) { down = !G.demo && G.input.held('alt'); stepStills(dt); stepPiece(dt); for (const f of flown) if (f.on) fly(f, dt); for (const b of bits) if (b.on) stepBit(b, dt); stepStuck(dt); for (const a of acts) if (a.on) { a.age += dt; if (a.age > a.life) { end(a); continue; } LAND[a.land].step(a, dt); } if (W.currentAlt() === def && !piece.on && (wantT -= dt) <= 0) { wantT = .1; want = look(); } },
    reticle(pen) { // empty hands: a ring on the rock that would come out. Full: a dotted line of its fall, and its name
      const { x, y, K, c } = pen, g = pen.gap; if (piece.on) {
        let px = 0, py = 0; for (let i = 1; i <= 8; i++) { const t = i * .085, o = pen.toScreen(M.copy(P.pos).addScaledVector(P.fwd, 2.4 + SPEED * t).addScaledVector(P.up, -.5 * (1 - i / 8)).addScaledVector(Y, piece.land === 'rail' ? 0 : 1.2 * t - FALL * .5 * t * t), pen.lp ||= {}); if (o.z < 1) continue; px = o.x; py = o.y; pen.arc(px, py, (2.6 - i * .20) * K, 0, TAU); c.globalAlpha = .95 - i * .06; c.fillStyle = pen.color; c.fill(); c.globalAlpha = 1; } const r = g + 9 * K; for (const s of [-1, 1]) { pen.arc(x, y, r, s > 0 ? -.75 : Math.PI - .75, s > 0 ? .75 : Math.PI + .75); pen.stroke(pen.color, 2, .9); for (const a of [-.75, .75]) { const w = s > 0 ? a : Math.PI + a; pen.seg(x + Math.cos(w) * r, y + Math.sin(w) * r, x + Math.cos(w) * (r - 5 * K), y + Math.sin(w) * (r - 5 * K)); pen.stroke(pen.color, 2, .9); } } pen.word(row.name, x, y + g + 56 * K, 15 * K, pen.color, 'center', .95); return;
      }
      if (def.ammo < 1) return; const o = pen.toScreen(wantP, pen.lp ||= {}); if (o.z < 1) return; const e = pen.toScreen(M.copy(wantP).addScaledVector(P.right, HOLE * .8), pen.lq ||= {}), r = clamp(Math.hypot(e.x - o.x, e.y - o.y), 7 * K, 70 * K), n = 9; if (want) for (let i = 0; i < n; i++) { const a = i / n * TAU + .2; pen.arc(o.x, o.y, r * (i & 1 ? 1 : .93), a, a + TAU / n * .62); pen.stroke(pen.color, 1.7, .75); } else { pen.arc(x, y, g + 12 * K, .3, Math.PI - .3); pen.stroke(pen.color, 1.4, .4); }
    },
    clear() { piece.on = false; piece.open = 1; piece.rest = 0; for (const f of flown) f.on = false; for (const b of bits) { b.on = false; b.t = b.skip = null; } for (const a of acts) end(a); for (const s of stills) s.t = null; for (const s of stuck) s.t = null; const p = G.level?.palette; shapes(HANDFUL[G.level?.id] ? G.level.id : 'geode'); if (p) { mat.uniforms.uRock.value.set((p.rockA[0] + p.rockB[0]) * .5, (p.rockA[1] + p.rockB[1]) * .5, (p.rockA[2] + p.rockB[2]) * .5); mat.uniforms.uGem.value.set(...p.glow); } tint = row.tint; want = false; },
    get tell() { return { piece: row.name, held: piece.on, t: piece.t, acts: acts.filter(a => a.on).map(a => a.land), flown: flown.filter(f => f.on).length, bits: bits.filter(b => b.on).length, season }; }
  } };
}
