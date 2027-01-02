// Storm: lightning still lives in this place. Brass rods stand in the rooms; charge gathers between two of them, a thread of beads shows the line, and then a bolt falls down it.
// It harms whatever is in the line: machines too. A rod that is shot calls the next bolt to itself. Fly through the hot air it leaves and the lamp drinks what is left.
// One bolt at a time, never in the first seconds of a room, never in the warden's chamber, and always with the thread first.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, damp, rng, smooth } from '../../core/noise.js';
import { shape } from '../../world/props-geo.js';
import { artifactMaterial } from '../../world/props-mats.js';
import { Batch, inView } from '../../world/props-batch.js';
import { reducedMotion } from '../../ui/dom.js'; import { say, SHUT, PLAIN } from '../signs-say.js';
const ROD = say('fire', 'Calls the lightning', { who: 'task' }), PANE = say('fire', 'Splinters cut machines', { who: 'task' });
const V = new THREE.Vector3(), W = new THREE.Vector3(), H = new THREE.Vector3(), N = new THREE.Vector3(), D = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), S3 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), DOWN = new THREE.Vector3(0, -1, 0);
const AMBER = new THREE.Color(1, .66, .24), HOT = new THREE.Color(1, .86, .60), TEAL = new THREE.Color(.24, .95, 1), PALE = new THREE.Color(.72, .96, 1);
const REACH = 3.7, HARM = 24, GATHER = 1.75, AFTER = 1.7, CHARGED = 7, REST = [6.5, 10.5], QUIET = 4.5, BRIDGES = 4;
const vec = a => new THREE.Vector3(a[0], a[1], a[2]);
// How far p is from the line a-b; t says where along it the nearest point lies
let segT = 0; const toLine = (p, a, b) => { const x = b.x - a.x, y = b.y - a.y, z = b.z - a.z; segT = clamp(((p.x - a.x) * x + (p.y - a.y) * y + (p.z - a.z) * z) / (x * x + y * y + z * z + 1e-6)); return Math.hypot(p.x - a.x - x * segT, p.y - a.y - y * segT, p.z - a.z - z * segT); };
export function createStorm(G) {
  const gfx = G.gfx, soft = () => G.save.settings.reducedFlash || reducedMotion.matches, dim = v => soft() ? v * .25 : v, snd = (n, pos, gain = 1, rate = 1) => G.audio.play(n, { pos, gain, rate });
  // ---- what it is made of: rods, panes, cloud, and one thread ----
  const rodMat = artifactMaterial(gfx, { name: 'rod', base: [.86, .55, .20], patina: [.06, .27, .25], age: .45, stone: [.07, .15, .16] });
  const rodDraw = new Batch(gfx.gScene, shape('stormrod'), rodMat, 24, 210), paneDraw = new Batch(gfx.fScene, paneGeo(), paneMat(gfx), 28, 150), cloudDraw = new Batch(gfx.fScene, cloudGeo(), cloudMat(gfx), 40, 200), thread = threadMesh(gfx); paneDraw.mesh.renderOrder = 1; cloudDraw.mesh.renderOrder = 0; const TU = thread.material.uniforms;
  let level = null, rooms = [], rods = [], panes = [], clouds = [], room = null, rnd = Math.random, state = 'rest', t = 0, rest = 9, last = 99, pair = null, called = null, wasIn = false, charged = 0, leapT = 0, tickT = 0, idleT = 2, hairs = [], queue = [], bridges = 0, hum = null, fresh = false, lanes = [], keep = [], glare = 0, sheet = null, sheetT = 1.6; const floors = new Map();
  const seen = () => G.save.progress.seen, teach = (k, text, sub) => { const s = seen(); if (!s || G.demo || (s[k] || 0) >= 2 || (teach[k] ?? -99) > G.time) return; teach[k] = G.time + 60; s[k] = (s[k] || 0) + 1; G.events.emit('toast', { text, sub, tone: 'info', time: 6 }); };
  const lane = p => { let b = 1e9; for (const [q, w] of lanes) { const d = toLine(p, q, w); if (d < b) b = d; } return b; };
  // Is there room for something solid here? Never near a way through, a chime, a well, a cache or a gate
  const clearOf = (p, r) => { if (lane(p) < r + 6) return false; for (const [q, d] of keep) if (p.distanceTo(q) < d + r) return false; return true; };
  // ---- setting out ----
  function plantRod(n, high) {
    const c = vec(n.pos); for (let i = 0; i < 70; i++) {
      const a = rnd() * 6.283, y = high ? .45 + rnd() * .5 : -.45 - rnd() * .5, h = Math.sqrt(1 - y * y); D.set(Math.cos(a) * h * n.rad[0], y * n.rad[1], Math.sin(a) * h * n.rad[2]).normalize(); const d = G.world.raycast(c, D, 95); if (d < 11) continue; H.copy(c).addScaledVector(D, d); G.world.normal(H, N); if (high ? N.y > -.25 : N.y < .35) continue;
      const dir = new THREE.Vector3().copy(N).lerp(high ? DOWN : UP, .75).normalize(), len = clamp(d * .30, 6.5, 10.5) * (high ? .85 : 1), tip = H.clone().addScaledVector(dir, len * .9); if (G.world.sd(tip.x, tip.y, tip.z) < 3) continue; const mid = V.copy(H).addScaledVector(dir, len * .5); if (!clearOf(tip, 1.5) || !clearOf(mid, 1.5)) continue; if (rods.some(r => r.tip.distanceTo(tip) < 13)) continue;
      const r = { high, len, foot: H.clone(), tip, dir, dead: false, called: 0, lit: .3, m: new THREE.Matrix4(), i: [0, .3, 1, 0], x: H.x + dir.x * len * .5, y: H.y + dir.y * len * .5, z: H.z + dir.z * len * .5, rad: len * .8, room: null, ping: 0 };
      Q.setFromUnitVectors(UP, dir).multiply(Q2.setFromAxisAngle(UP, rnd() * 6.283)); r.m.compose(V.copy(H).addScaledVector(dir, -.3), Q, S3.set(len, len, len)); r.t = { pos: tip.clone().addScaledVector(dir, -len * .08), radius: Math.max(1.5, len * .2), alive: true, kind: 'prop', rod: r, byHand: true, says: () => rodSign(r), hit: () => call(r) }; rods.push(r); rodDraw.add(r); G.targets.push(r.t); return r;
    } return null;
  }
  function plantPane(n, L) { // L: lines a bolt may take. Some panes stand close enough to one to be broken by it
    const c = vec(n.pos), P = G.world.points; let F = floors.get(n.id); if (!F) { floors.set(n.id, F = []); for (let q = 0; q < P.length; q += 8) if (P[q + 4] >= .45 && Math.hypot((P[q] - c.x) / n.rad[0], (P[q + 1] - c.y) / n.rad[1], (P[q + 2] - c.z) / n.rad[2]) <= 1.35) F.push(q); } if (!F.length) return;
    for (let i = 0; i < 420; i++) {
      const q = F[Math.floor(rnd() * F.length)]; H.set(P[q], P[q + 1], P[q + 2]); if (level.liquid && H.y < level.liquid.y + .5) continue; /* none stands in a pond */ const near = L && i < 300; if (near && !L.some(l => toLine(H, l.a.tip, l.b.tip) < 13)) continue; const dir = new THREE.Vector3(rnd() - .5, 2.1, rnd() - .5).normalize(), up = G.world.raycast(V.copy(H).addScaledVector(UP, 1.5), dir, 60), high = Math.min(n.r > 34 ? 17 : 13, (up < 0 ? 60 : up) * .6) * (.7 + .3 * rnd()); if (high < 6) continue; const wide = high * (.42 + .3 * rnd());
      const mid = H.clone().addScaledVector(dir, high * .45); if (G.world.sd(mid.x, mid.y, mid.z) < wide * .30 || !clearOf(mid, wide * .30) || panes.some(p => p.mid.distanceTo(mid) < 9.5) || rods.some(r => toLine(mid, r.foot, r.tip) < wide * .5 + 1.5) || near && !L.some(l => toLine(mid, l.a.tip, l.b.tip) < wide * .5 + 4.5)) continue;
      const nor = new THREE.Vector3(rnd() - .5, 0, rnd() - .5); nor.addScaledVector(dir, -nor.dot(dir)).normalize(); const side = new THREE.Vector3().crossVectors(dir, nor), M = new THREE.Matrix4().makeBasis(V.copy(side).multiplyScalar(wide), W.copy(dir).multiplyScalar(high), N.copy(nor).multiplyScalar(high)); M.setPosition(S3.copy(H).addScaledVector(dir, -high * .13));
      const p = { mid, nor, side, dir, wide, high, m: M, x: mid.x, y: mid.y, z: mid.z, rad: high * .8, i: [0, 0, rnd(), 0], ring: 0, hp: 13, gone: false, snap: 0 }; p.t = { pos: mid, radius: wide * .5, alive: true, kind: 'crystal', prop: true, byHand: true, says: PANE, hit: (a, at) => strikePane(p, a, at) }; panes.push(p); paneDraw.add(p); return;
    }
  }
  // A second verse has weather from its first breath: lightning without a bolt, somewhere ahead, seen on the clouds and through the ways between the rooms, and its thunder a little later. It harms nobody
  function sheets(dt, on) {
    gfx.flare = 0; if (!sheet) { if (!on || (sheetT -= dt) > 0) return; const p = G.player.pos, L = level.nodeList.filter(n => (n.role === 'hub' || n.role === 'chime') && Math.hypot(n.pos[0] - p.x, n.pos[1] - p.y, n.pos[2] - p.z) > n.r * .8).sort((a, b) => A.set(...a.pos).distanceToSquared(p) - A.set(...b.pos).distanceToSquared(p)), n = L[Math.random() < .7 ? 0 : 1] || L[0]; if (!n) return;
      const C = clouds.filter(c => c.room === n.id), at = vec(n.pos); at.y += n.rad[1] * .35; sheet = { t: 0, at, own: null, C, d: at.distanceTo(p), ph: Math.random() * 6, long: .55 + Math.random() * .5, boom: false }; const h = G.world.raycast(p, UP, 60); sheet.own = p.clone(); sheet.own.y += Math.max(1, (h < 0 ? 40 : h) * .6);
      if (C.length > 1 && !soft()) { const a = C[0], b = C[C.length - 1]; G.fx.arc(A.set(a.x, a.y - a.rad * .2, a.z), B.set(b.x, b.y - b.rad * .2, b.z), PALE, .30, .4, true); } }
    const s = sheet; s.t += dt; const u = s.t / s.long, k = soft() ? .22 * Math.sin(Math.PI * clamp(u)) : Math.max(0, 1 - u) ** 1.1 * (.25 + .75 * Math.abs(Math.cos(s.t * 8.5 + s.ph * .15))); /* two or three beats, never more in a second */
    if (u < 1) { gfx.flare = k * clamp(1.35 - s.d / 200, .7, 1); gfx.addLight(s.at, PALE, 1500 * k, 105); gfx.addLight(s.own, PALE, 300 * k, 60); for (const c of clouds) c.lit = Math.max(c.lit, (s.C.includes(c) ? 2.2 : .9) * k); }
    if (!s.boom && s.t > s.d / 130) { s.boom = true; snd('explode-l', s.at, .5, .55); } if (s.boom && u >= 1) { sheet = null; sheetT = 1.2 + Math.random() * 3.6; }
  }
  function plantCloud(n) {
    const big = n.r > 34, c = vec(n.pos); for (let i = 0, k = big ? 8 : 4; i < k; i++) { const a = i / k * 6.283 + rnd(), q = i ? .30 + rnd() * .45 : 0; V.set(c.x + Math.cos(a) * n.rad[0] * q, c.y, c.z + Math.sin(a) * n.rad[2] * q); const h = G.world.raycast(V, UP, 80); if (h < 12) continue; const s = Math.min(big ? 21 : 14, h * .55) * (.8 + rnd() * .4); V.y += h - s * .30; const o = { x: V.x, y: V.y, z: V.z, rad: s * 1.2, m: new THREE.Matrix4().makeScale(s, s, s).setPosition(V.x, V.y, V.z), i: [rnd(), 0, rnd(), 0], lit: 0, room: n.id }; clouds.push(o); cloudDraw.add(o); }
  }
  // Growth is set out after us: on the first step, take away what stands in a rod or a pane, and let every frozen breaker keep the colour of the sea
  function tidy() {
    fresh = false; const X = G.props.scatter; for (const i of X.items) {
      if (i.dead) continue; const w = i.size * (i.size > 5 ? .30 : .2); A.set(i.bx + i.dx * i.size * .1, i.by + i.dy * i.size * .1, i.bz + i.dz * i.size * .1); B.set(i.bx + i.dx * i.size * .9, i.by + i.dy * i.size * .9, i.bz + i.dz * i.size * .9);
      if (i.size > 1.8 && (rods.some(r => toLine(r.tip, A, B) < w + 1.5 || toLine(V.lerpVectors(r.foot, r.tip, .4), A, B) < w + 1) || panes.some(p => toLine(p.mid, A, B) < w + p.wide * .22))) { X.shatter(i, true); continue; }
      if (i.k === 'breaker') { i.hue = 0; i.i[2] = .04; if (i.lamp) i.col = X.hueOf(i); }
    }
  }
  // ---- a pane: it sings when it is touched, and it does not take much ----
  function strikePane(p, amount, at) {
    if (p.gone) return 'absorb'; p.hp -= amount; p.ring = 1; if (at) { p.i[3] = clamp(V.copy(at).sub(p.mid).dot(p.dir) / p.high + .45); } if (p.hp <= 0) { breakPane(p); return 'dead'; } snd('chime-hit', p.mid, .5, 1.9 - p.high * .05); snd('glass-crack', p.mid, .35, 1.5); if (at) G.fx.shards(at, 4, PALE, 7); return 'hurt';
  }
  function breakPane(p, dir) {
    if (p.gone) return; p.gone = p.hide = true; p.t.alive = false; const n = p.high > 11 ? 7 : 5; for (let i = 0; i < n; i++) { V.copy(p.mid).addScaledVector(p.side, (rnd() - .5) * p.wide * .8).addScaledVector(p.dir, (rnd() - .5) * p.high * .8); G.fx.shards(V, 6, i % 2 ? TEAL : PALE, 9 + rnd() * 5, dir); }
    G.fx.flash(p.mid, TEAL, 120, 20, .35); G.fx.burst(p.mid, PALE, 14, 10, { radius: p.wide * .4, life: .9 }); gfx.shock(p.mid, p.high * 1.6, soft() ? .006 : .02, .4); snd('glass-crack', p.mid, 1, 1.25 - p.high * .025); snd('shatter', p.mid, .7, 1.3 - p.high * .035);
    for (const e of G.enemies.list || []) if (e.alive && e.pos.distanceTo(p.mid) < p.high * .5 + 5 + e.radius) { G.fx.beam(V.copy(p.mid), e.pos, TEAL, .10, .12); e.hit(34, e.pos.clone(), V.copy(e.pos).sub(p.mid).normalize().clone(), 'glass'); } // the splinters cut what stands near
    if (rnd() < .4) G.pickups.drop?.('light', p.mid.clone());
  }
  // ---- a rod that is struck by light asks for the next bolt ----
  const storming = () => G.director.phase !== 'warden' && G.director.phase !== 'fall', rodSign = r => r.dead || !r.room || !storming() ? PLAIN : called === r || state !== 'rest' ? SHUT : ROD;
  function call(r) {
    if (r.dead) return 'absorb'; r.ping = 1; if (rodSign(r) !== ROD) return 'absorb';
    if (called) called.called = 0; called = r; r.called = 1; snd('lock', r.tip, .9, .7); snd('bolt-warn', r.tip, .4, 1.4); G.fx.ring(r.tip, null, HOT, 5, .5); G.fx.sparks(r.tip, null, 14, { color: HOT, speed: 9, life: .5 }); teach('stormrod', 'The rod is marked', 'The next bolt comes to it. Lead the machines beneath, and keep clear of the line.'); return 'worked';
  }
  const open = p => !p.a.dead && !p.b.dead && G.world.clear(p.a.tip, p.b.tip, .3);
  // The line to use. For a marked rod: whichever way harms most. Otherwise by chance, leaning toward where things are happening
  function choose() {
    const L = room.pairs.filter(p => (!called || p.a === called || p.b === called) && open(p)); if (!L.length) return null; let best = null, bs = -1; for (const p of L) { let n = 0; for (const e of G.enemies.list || []) if (e.alive && toLine(e.pos, p.a.tip, p.b.tip) < 6 + e.radius) n++; const s = called ? n + rnd() * .5 : rnd() * (1 + (toLine(G.player.pos, p.a.tip, p.b.tip) < 22 ? .8 : 0) + Math.min(2, n) * .5) * (p.a.tip.distanceTo(p.b.tip) > 80 ? .6 : 1); if (s > bs) { bs = s; best = p; } } return best;
  }
  function gather() {
    pair = choose(); if (!pair) { if (called) called.called = 0; called = null; rest = 3; return; } state = 'gather'; t = 0; wasIn = false; tickT = 0; snd('bolt-warn', pair.a.tip); snd('bolt-warn', pair.b.tip, .8, 1.06); snd('enemy-charge', pair.b.tip, .35, .6); hairs = G.props.scatter.items.filter(q => !q.dead && /^(fulgur|static|breaker)/.test(q.k) && Math.min(Math.hypot(q.x - pair.a.tip.x, q.y - pair.a.tip.y, q.z - pair.a.tip.z), Math.hypot(q.x - pair.b.tip.x, q.y - pair.b.tip.y, q.z - pair.b.tip.z)) < 30).sort((a, b) => b.size - a.size).slice(0, 9);
    teach('storm', 'The storm has chosen a line', 'Leave the thread of light before the bolt falls down it. Shoot a rod to call the bolt there.');
  }
  const settle = () => { for (const q of hairs) q.i[1] = q.base; hairs.length = 0; };
  function strike() {
    const a = pair.a.tip, b = pair.b.tip, P = G.player, s = soft(); state = 'after'; t = 0; last = 0; settle(); if (called) called.called = 0; called = null; glare = 1; pair.a.lit = pair.b.lit = 8;
    G.fx.arc(a, b, HOT, s ? .5 : 1.0, s ? .5 : .42); G.fx.arc(a, b, TEAL, .45, .30, false); if (!s) G.fx.arc(a, b, PALE, .30, .55, false); for (const e of [a, b]) G.fx.flash(e, HOT, 420, 34, .4); V.lerpVectors(a, b, .5); G.fx.flash(V, PALE, 900, 78, s ? .7 : .34, true);
    const low = pair.b, f = low.foot; G.fx.arc(b, f, HOT, .5, .35, false); G.fx.explode(V.copy(f).addScaledVector(low.dir, 1.2), { size: 6.5, color: AMBER, heat: .6, smoke: .3, debris: 6, light: dim(1), shock: s ? .2 : .9 }); G.fx.dust(f, low.dir, 3.2, 4); for (let i = 0; i < 3; i++) { V.copy(f); V.x += (rnd() - .5) * 14; V.z += (rnd() - .5) * 14; V.y += 1; G.fx.arc(f, V, AMBER, .10, .3, false); }
    gfx.wave(b, PALE, { speed: 66, life: 1.5, strength: dim(1.0), wide: 5 }); snd('bolt-strike', b); snd('explode-l', b, .55, 1.25); snd('arc', a, 1, .6); const near = toLine(P.pos, a, b); P.shake(.55 * clamp(1.2 - near / 60)); G.world.scars.push({ x: f.x, y: f.y, z: f.z, r: 1.6, t: gfx.time, heat: .9 }); if (G.world.scars.length > 24) G.world.scars.shift();
    // whatever is in the line
    if (P.alive && near < REACH + P.radius * .3) { wasIn = true; V.lerpVectors(a, b, segT); P.hurt(HARM, V.clone(), 'storm'); W.copy(P.pos).sub(V); if (W.lengthSq() < .1) W.set(1, 0, 0); P.vel.addScaledVector(W.normalize(), 20); }
    let leaps = 3; const list = [...(G.enemies.list || [])]; for (const e of list) { if (!e.alive || toLine(e.pos, a, b) > REACH + e.radius) continue; V.lerpVectors(a, b, segT); G.fx.impact(e.pos, W.copy(V).sub(e.pos), 'metal', 1); e.push?.(W.copy(e.pos).sub(V).normalize().multiplyScalar(18).clone()); e.hit(95, e.pos.clone(), W.normalize().clone(), 'storm'); }
    for (const e of list) { if (!e.alive || leaps <= 0) continue; const d = toLine(e.pos, a, b); if (d < REACH + e.radius || d > 14) continue; V.lerpVectors(a, b, segT); if (!G.world.clear(V, e.pos, 0)) continue; leaps--; G.fx.arc(V, e.pos, TEAL, .22, .3); e.hit(32, e.pos.clone(), W.copy(e.pos).sub(V).normalize().clone(), 'storm'); }
    for (const p of panes) if (!p.gone) { const d = toLine(p.mid, a, b); if (d < p.wide * .5 + 5) { V.lerpVectors(a, b, segT); breakPane(p, W.copy(p.mid).sub(V).normalize().clone()); } else if (d < 45) p.ring = 1; }
    let cracks = 3; for (const q of G.props.scatter.items) if (cracks && !q.dead && q.hp0 && toLine(V.set(q.x, q.y, q.z), a, b) < 2 + q.size * .25) { G.props.scatter.hit(q, 40, V.clone()); cracks--; }
    fuse(f); rest = REST[0] + rnd() * (REST[1] - REST[0]) + (G.enemies.count?.(P.pos, 60) ? 0 : 3);
  }
  // Sand beside the foot runs together into a bridge of new glass. Sparingly, and only where nobody needs to fly
  function fuse(f) {
    if (bridges >= BRIDGES || rnd() < .35 || queue.length) return; const P = G.player.pos, goal = G.director.objective?.pos, cp = G.director.checkpoint?.pos;
    for (let i = 0; i < 14; i++) { const a = rnd() * 6.283; D.set(Math.cos(a), .10 + rnd() * .35, Math.sin(a)).normalize(); A.copy(f).addScaledVector(UP, 1.2).addScaledVector(D, 4.5); if (G.world.sd(A.x, A.y, A.z) < .2) continue; const d = G.world.raycast(A, D, 24, 0); if (d < 8) continue; B.copy(A).addScaledVector(D, d + .8); A.y -= 1.6; const n = Math.ceil(d / 2.3), L = []; let ok = true;
      for (let k = 0; k <= n && ok; k++) { const u = k / n, p = new THREE.Vector3().lerpVectors(A, B, u); p.y += Math.sin(u * Math.PI) * d * .20; const r = 2.0 + .7 * Math.abs(u - .5) * 2; ok = clearOf(p, r + 2.2) && p.distanceTo(P) > r + 9 && (!goal || p.distanceTo(goal) > 13) && (!cp || p.distanceTo(cp) > 12) && !(G.enemies.list || []).some(e => e.pos.distanceTo(p) < r + e.radius + 2) && !rooms.some(q => q.pairs.some(l => toLine(p, l.a.tip, l.b.tip) < r + 3.5)) && !panes.some(q => !q.gone && q.mid.distanceTo(p) < q.high * .55 + r); L.push([p, r]); }
      if (!ok) continue; bridges++; queue = L.map(([p, r], k) => ({ p, r, at: .12 + k * .09 })); return; }
  }
  function grow(dt) { if (!queue.length) return; queue[0].at -= dt; for (let i = 1; i < queue.length; i++) queue[i].at -= dt; if (queue[0].at > 0) return; const q = queue.shift(); if (q.p.distanceTo(G.player.pos) < q.r + 5) { queue.length = 0; return; } G.world.fill(q.p, q.r, { heat: .55, rough: .22 }); G.fx.burst(q.p, AMBER, 8, 7, { radius: q.r }); G.fx.flash(q.p, AMBER, 70, 13, .4); if (!queue.length || queue.length % 3 === 0) snd('chime-hit', q.p, .35, 1.4 + rnd() * .5); }
  // ---- what the lamp drinks ----
  function charge() { charged = CHARGED; const P = G.player; P.refuel(35); snd('refill', null, .8, 1.3); snd('arc', null, .7, 1.2); G.fx.burst(P.pos, HOT, 40, 16, { life: .8 }); gfx.wave(P.pos, AMBER, { speed: 38, life: 1.2, strength: dim(.9), wide: 4 }); P.shake(.2); teach('stormlight', 'The storm is in your lamp', 'For a few breaths light costs you nothing, and sparks leap from the hull to whatever is near.'); G.events.emit('overcharge', { time: CHARGED }); }
  function carry(dt) {
    const P = G.player; charged -= dt; P.refuel(55 * dt); const k = Math.min(1, charged * .8); gfx.addLight(V.copy(P.pos).addScaledVector(P.fwd, 3), AMBER, 95 * k * (soft() ? 1 : .8 + .4 * Math.random()), 26); leapT -= dt; if (leapT > 0) return; leapT = .42; let best = null, bd = 27; for (const e of G.enemies.list || []) { if (!e.alive) continue; const d = e.pos.distanceTo(P.pos) - e.radius; if (d < bd && G.world.clear(P.pos, e.pos, 0)) { bd = d; best = e; } }
    A.copy(P.pos).addScaledVector(P.fwd, 2.2).addScaledVector(P.right, (Math.random() - .5) * 3).addScaledVector(P.up, -1.5); if (best) { G.fx.arc(A, best.pos, TEAL, .20, .22); best.hit(13, best.pos.clone(), V.copy(best.pos).sub(P.pos).normalize().clone(), 'storm'); snd('arc', A, .4, 1.5); } else { B.copy(A).addScaledVector(P.fwd, 5 + Math.random() * 4).addScaledVector(P.right, (Math.random() - .5) * 9).addScaledVector(P.up, (Math.random() - .5) * 5); G.fx.arc(A, B, AMBER, .06, .16, false); }
  }
  // ---- solid things ----
  function collide(p, r, vel) {
    const me = p === G.player.pos; if (!me && p.distanceToSquared(G.player.pos) > 6400) return;
    for (const q of rods) { if (q.dead) continue; const d = toLine(p, q.foot, q.tip), R = r + q.len * .055; if (d >= R || d < 1e-4) continue; V.lerpVectors(q.foot, q.tip, segT); N.copy(p).sub(V).multiplyScalar(1 / d); p.addScaledVector(N, R - d); const into = vel ? -vel.dot(N) : 0; if (into > 0) vel.addScaledVector(N, into * 1.2); }
    for (const q of panes) { if (q.gone) continue; V.copy(p).sub(q.mid); const h = V.dot(q.nor); if (Math.abs(h) > r + .25 || Math.abs(V.dot(q.side)) > q.wide * .5 + r * .5 || Math.abs(V.dot(q.dir)) > q.high * .52 + r * .5) continue; const v = vel ? Math.abs(vel.dot(q.nor)) : 0; if (v > 12) { q.snap = Math.sign(vel.dot(q.nor)) * v; q.by = me; if (vel) vel.multiplyScalar(me ? .86 : .7); continue; } const s = h < 0 ? -1 : 1; p.addScaledVector(q.nor, s * (r + .25) - h); if (vel) { const into = -vel.dot(q.nor) * s; if (into > 0) { vel.addScaledVector(q.nor, into * 1.15 * s); if (into > 3) q.touch = into; } } }
  }
  G.events.on('carve', ({ op }) => { if (!level || G.level !== level) return; for (const r of rods) if (!r.dead) { const d = Math.hypot(r.foot.x - op.x, r.foot.y - op.y, r.foot.z - op.z); if (op.fill ? G.world.sd(r.tip.x, r.tip.y, r.tip.z) < -.5 : d < op.r * .85) topple(r); } for (const p of panes) if (!p.gone && !op.fill && Math.hypot(p.mid.x - op.x, p.mid.y - op.y, p.mid.z - op.z) < op.r + p.high * .5) breakPane(p); });
  function topple(r) { r.dead = r.hide = true; r.t.alive = false; if (called === r) called = null; G.fx.explode(r.tip, { size: 4, color: AMBER, heat: .3, smoke: .2, light: .6 }); G.fx.sparks(r.foot, r.dir, 30, { color: AMBER, speed: 18, spread: .8, life: .9 }); snd('kill', r.tip, .7, .8); if (state === 'gather' && (pair.a === r || pair.b === r)) { state = 'rest'; rest = 5; settle(); } }
  // ---- every drawn frame ----
  gfx.preRender.push(() => {
    if (!level) return; if (G.level !== level) { api.reset(); return; } const E = gfx.camera.position; rodDraw.cull(E); paneDraw.cull(E); cloudDraw.cull(E); let n = 0;
    for (const r of rods) { if (r.dead || n > 5) continue; const d = r.tip.distanceTo(E); if (d > 95 || !inView(r.tip, 10)) continue; n++; gfx.addLight(V.copy(r.tip).addScaledVector(r.dir, 1.5), r.called ? HOT : AMBER, (14 + 26 * Math.min(6, r.lit)) * clamp((95 - d) / 30), 13 + Math.min(6, r.lit) * 1.5); }
  });
  const api = {
    get state() { return state; }, get rods() { return rods; }, get panes() { return panes; }, get pair() { return pair; }, get charged() { return charged; }, get room() { return room; }, get rooms() { return rooms; }, get bridges() { return bridges; }, call: r => call(r), now: () => { rest = Math.min(rest, .01); last = 99; },
    load(l) {
      api.reset(); floors.clear(); level = l; rnd = rng((l.seed ^ 0x570A11) >>> 0); lanes = []; for (const e of l.edges) for (let i = 1; i < e.pts.length; i++) lanes.push([vec(e.pts[i - 1]), vec(e.pts[i])]); keep = [...l.chimes.map(c => [vec(c.pos), 12]), ...l.wells.map(c => [vec(c.pos), 10]), ...l.caches.map(c => [vec(c.pos), 7]), [vec(l.start.pos), 14], [vec(l.warden.pos), Math.max(...l.warden.rad) + 6]]; for (const g of [l.gate, l.exitGate]) if (g) keep.push([vec(g.pos), 17]);
      const few = gfx.q.particles <= 64, dens = clamp(gfx.q.props ?? 1, .5, 1.2);
      for (const n of l.nodeList) { if (n.role !== 'hub' && n.role !== 'chime' && n.role !== 'well') continue; const k = Math.round((n.r > 34 ? 8 : n.role === 'well' ? 1 : 4) * dens); if (n.role !== 'well') { const R = { id: n.id, pos: vec(n.pos), rad: Math.max(...n.rad), rods: [], pairs: [] }; for (let i = 0; i < (n.r > 34 ? 2 : 1); i++) { const r = plantRod(n, true); if (r) R.rods.push(r); } for (let i = 0; i < (n.r > 34 ? 4 : 2); i++) { const r = plantRod(n, false); if (r) R.rods.push(r); }
          for (const a of R.rods) { a.room = R; for (const b of R.rods) if (a !== b && a.high && !b.high && a.tip.distanceTo(b.tip) > 13) { const p = { a, b }; if (open(p)) R.pairs.push(p); } } if (R.pairs.length < 2) for (const a of R.rods) for (const b of R.rods) if (a.tip.y > b.tip.y && a.high === b.high && a.tip.distanceTo(b.tip) > 15) { const p = { a, b }; if (open(p)) R.pairs.push(p); } if (R.pairs.length) rooms.push(R); if (!few || n.r > 34) plantCloud(n); }
        for (let i = 0; i < k; i++) plantPane(n, i % 2 ? null : rooms.find(r => r.id === n.id)?.pairs); }
      if (l.spec.evening) plantCloud(l.nodes.start); for (const r of rods) if (!rooms.includes(r.room)) r.room = null; for (const p of panes) G.targets.push(p.t); G.colliders.push(collide); fresh = true; rest = 7; hum = G.audio.loop('storm-loop', { gain: 0 });
    },
    update(dt) {
      if (!level) return; if (fresh) tidy(); if (dt <= 0) return; const P = G.player, ph = G.director.phase, live = P.alive && G.state === 'play' && (ph === 'chimes' || ph === 'gate'); last += dt; t += dt; glare = Math.max(0, glare - dt * 2.4); grow(dt); if (level.spec.evening) sheets(dt, live && state !== 'gather');
      // which room are we in? Coming into one, the storm holds its breath
      let now = null, bd = 1e9; for (const r of rooms) { const d = r.pos.distanceTo(P.pos) - r.rad * 1.12; if (d < 0 && d < bd) { bd = d; now = r; } } if (now !== room) { room = now; if (state === 'rest') { rest = Math.max(rest, QUIET); if (called && called.room !== room) { called.called = 0; called = null; } } }
      if (state === 'rest') { if (room && live) { rest -= dt; if (called && last > 3.4) rest = Math.min(rest, .35); if (rest <= 0) gather(); } }
      else if (state === 'gather') {
        const k = clamp(t / GATHER), a = pair.a, b = pair.b; a.lit = b.lit = .6 + k * k * 6; for (const q of hairs) if (!q.dead) q.i[1] = q.base * (1 + 2.4 * k * (soft() ? .7 : .55 + .45 * Math.random())); tickT -= dt;
        if (tickT <= 0) { tickT = (.20 - .13 * k) * (soft() ? 1.6 : 1); for (const e of [a, b]) { V.set(Math.random() - .5, Math.random() - .5, Math.random() - .5).multiplyScalar(3 + 3.5 * k).add(e.tip); G.fx.arc(e.tip, V, k > .6 ? HOT : AMBER, .05 + .05 * k, .12, false); } const q = hairs.length ? hairs[Math.floor(Math.random() * hairs.length)] : null; if (q && !q.dead && Math.random() < .7) { const e = Math.hypot(q.x - a.tip.x, q.y - a.tip.y, q.z - a.tip.z) < Math.hypot(q.x - b.tip.x, q.y - b.tip.y, q.z - b.tip.z) ? a : b; G.fx.arc(W.set(q.bx + q.dx * q.size * .8, q.by + q.dy * q.size * .8, q.bz + q.dz * q.size * .8), e.tip, TEAL, .05 + .05 * k, .14, false); } V.lerpVectors(a.tip, b.tip, Math.random()); G.fx.sparks(V, null, 3, { kind: 'glint', color: HOT, speed: 3, life: .5, size: .04 }); }
        gfx.addLight(V.lerpVectors(a.tip, b.tip, .5), PALE, 30 + 230 * k * k * k, 40 + 25 * k); if (G.demo && P.alive) { const d = toLine(P.pos, a.tip, b.tip); if (d < 8) { V.lerpVectors(a.tip, b.tip, segT); P.vel.addScaledVector(W.copy(P.pos).sub(V).normalize(), 55 * dt); } } // the autopilot has eyes for this too
        if (!live && ph !== 'chimes' && ph !== 'gate') { state = 'rest'; rest = 5; settle(); } else if (t >= GATHER) strike();
      } else { const k = 1 - t / AFTER; gfx.addLight(V.lerpVectors(pair.a.tip, pair.b.tip, .5), AMBER, 90 * k, 34); if (!wasIn && P.alive && charged < CHARGED - 2 && t > .12 && toLine(P.pos, pair.a.tip, pair.b.tip) < 5.2) charge(); if (t >= AFTER) { state = 'rest'; pair = null; } }
      if (charged > 0 && P.alive) carry(dt); else charged = 0;
      // rods glow by what they hold; clouds flicker with it
      const beat = G.gfx.time; for (const r of rods) { if (r.dead) continue; r.ping = Math.max(0, r.ping - dt * 3); const busy = state === 'gather' && (pair.a === r || pair.b === r); if (!busy) r.lit = damp(r.lit, r.called ? 2.2 + .9 * Math.sin(beat * 9) : .30, 2.6, dt); r.i[1] = r.lit + r.ping * 1.5; r.i[2] = 1; }
      const here = state === 'gather' ? clamp(t / GATHER) : 0; for (const c of clouds) { const mine = room && c.room === room.id; if (!soft() && Math.random() < dt * (mine ? .35 + here * 3 : .22)) c.lit = Math.max(c.lit, .35 + Math.random() * .5 + here * .5); if (mine && glare > .9) c.lit = soft() ? .9 : 2.6; c.lit = damp(c.lit, soft() ? .16 + here * .4 : .06 + here * .25, 4.5, dt); c.i[1] = c.lit; }
      for (const p of panes) { if (p.gone) continue; if (p.snap) { const s = p.snap; p.snap = 0; breakPane(p, V.copy(p.nor).multiplyScalar(Math.sign(s)).clone()); if (p.by) P.shake(.2); continue; } if (p.touch) { p.ring = Math.max(p.ring, .7); p.touch = 0; if (!(p.hush > G.time)) { p.hush = G.time + .5; snd('chime-hit', p.mid, .35, 1.9 - p.high * .05); } } p.ring = Math.max(0, p.ring - dt * .55); p.i[0] = p.ring; p.i[1] = 1 - clamp(p.hp / 13); }
      // idle static: small sparks climb the glass between bolts
      idleT -= dt; if (idleT <= 0) { idleT = 1.0 + Math.random() * 1.8; const L = G.props.scatter.items, q = L.length ? L[Math.floor(Math.random() * L.length)] : null, near = L.filter(i => !i.dead && /^fulgur(tree|arch|root)/.test(i.k) && (i.x - P.pos.x) ** 2 + (i.y - P.pos.y) ** 2 + (i.z - P.pos.z) ** 2 < 3000); if (near.length && q) { const g = near[Math.floor(Math.random() * near.length)]; W.set(g.bx + g.dx * g.size * .9, g.by + g.dy * g.size * .9, g.bz + g.dz * g.size * .9); V.set(Math.random() - .5, Math.random() - .3, Math.random() - .5).multiplyScalar(g.size * .55).add(W); G.fx.arc(W, V, g.hue > .5 ? AMBER : TEAL, .05, .22, false); snd('arc', W, .12, 1.8); } }
      const v = state === 'gather' ? 1 : state === 'after' ? 2 : 0; thread.visible = v > 0; if (v) { TU.uA.value.copy(pair.a.tip); TU.uB.value.copy(pair.b.tip); TU.uK.value = v === 1 ? clamp(t / GATHER) : 0; TU.uAfter.value = v === 2 ? 1 - t / AFTER : 0; TU.uSoft.value = soft() ? 1 : 0; }
      hum?.set({ gain: room ? .5 + here * .5 : .18 });
    },
    // Stops the storm where it stands (after a death, or for a photograph)
    calm() { settle(); state = 'rest'; rest = QUIET; pair = null; thread.visible = false; },
    reset() { settle(); for (const r of rods) { r.t.alive = false; drop(r.t); } for (const p of panes) { p.t.alive = false; drop(p.t); } const c = G.colliders.indexOf(collide); if (c >= 0) G.colliders.splice(c, 1); rodDraw.clear(); paneDraw.clear(); cloudDraw.clear(); thread.visible = false; rooms = []; rods = []; panes = []; clouds = []; queue = []; room = pair = called = null; state = 'rest'; t = 0; last = 99; rest = 9; charged = 0; glare = 0; sheet = null; gfx.flare = 0; sheetT = 1.6; bridges = 0; wasIn = false; hum?.stop?.(.5); hum = null; level = null; }
  };
  const drop = q => { const i = G.targets.indexOf(q); if (i >= 0) G.targets.splice(i, 1); }; G.events.on('player-dead', () => { if (level) api.calm(); }); return api;
}
// ---- the thread: beads of light that march from rod to rod while the charge gathers, and the hot channel the bolt leaves ----
function threadMesh(gfx) {
  const n = 60, p = [], ix = []; for (let i = 0; i <= n; i++) { p.push(-1, i / n, 0, 1, i / n, 0); if (i < n) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => i % 3 === 2 ? 1 : 0), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(ix);
  const m = new THREE.Mesh(g, gfx.fxMaterial({ name: 'storm-thread', uniformsGLSL: 'uniform vec3 uA,uB; uniform float uK,uAfter,uSoft;', uniforms: { uA: new THREE.Vector3(), uB: new THREE.Vector3(0, 1, 0), uK: 0, uAfter: 0, uSoft: 0 }, varyings: 'vec2 vQ; float vL;',
    vertex: /* glsl */`float u=position.y,L=distance(uA,uB);vec3 d=(uB-uA)/max(L,.01),x=normalize(cross(d,abs(d.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),y=cross(d,x);float pin=smoothstep(0.,.12,u)*smoothstep(1.,.88,u);vec3 c=mix(uA,uB,u)+(x*(vnoise(vec3(u*L*.10,uTime*.9,3.))-.5)+y*(vnoise(vec3(u*L*.10,uTime*.9,17.))-.5))*pin*(2.2-1.3*uK+uAfter*(1.-uAfter)*5.);vec3 to=normalize(uEye-c),s=normalize(cross(d,to)+1e-4);float wd=uAfter>0.?4.6:2.2;pos=c+s*position.x*wd;vQ=vec2(position.x*wd,u);vL=L;`,
    fragment: /* glsl */`float x=vQ.x,al=vQ.y*vL,ends=smoothstep(0.,1.5,al)*smoothstep(0.,1.5,vL-al);vec3 amber=vec3(1.,.62,.20),teal=vec3(.30,.95,1.);
if(uAfter>0.){float n=vfbm(vec3(x*.45,al*.20-uTime*.3,uTime*.5));float b=al*.42+uTime*.35,f=fract(b)-.5,id=floor(b);float r=.42*(.4+.8*h11(id))*uAfter;float bead=exp(-(x*x+f*f*5.6)/(r*r+.004));float tube=exp(-x*x*.16)*smoothstep(.30,.72,n);c.rgb=(mix(amber,vec3(1.),.35)*bead*7.*uAfter+mix(teal,amber,smoothstep(.2,.9,uAfter))*tube*.75*uAfter)*ends;}
else{float k=uK;float pace=al*.55-uTime*(3.+9.*k),f=fract(pace)-.5;float r=.15+.20*k;float bead=exp(-(x*x+f*f*3.3)/(r*r));float line=exp(-x*x*(130.-70.*k))*(.10+.9*k*k);float haze=exp(-x*x*1.1)*(.09+.24*k*k)*(.5+vnoise(vec3(al*.5-uTime*7.,x,uTime*3.)));float flick=uSoft>.5?1.:.75+.5*h11(floor(uTime*24.));c.rgb=(mix(amber,vec3(1.,.95,.85),k*k*.5)*(bead*(1.6+5.*k)+line*3.2*flick)+mix(amber,teal,.6)*haze*2.)*smoothstep(0.,.12,k)*ends;}
c.rgb*=soft(.6)*smoothstep(.8,3.,vDepth);` }));
  m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; m.renderOrder = 6; gfx.fScene.add(m); return m;
}
// ---- a pane of thin glass: the room bends in it, strain shows as colour, and it draws figures when it rings. aI = (ringing, cracked, seed, where it was struck) ----
function paneGeo() { const g = new THREE.PlaneGeometry(1, 1, 8, 10); g.translate(0, .5, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, .05 * Math.sin(x * 3.4 + y * 2.2) + .10 * y * y * x); } g.computeVertexNormals(); return g; }
function paneMat(gfx) {
  return gfx.fxMaterial({ name: 'storm-pane', attributes: 'in vec4 aI;', varyings: 'vec4 vI;', vertex: 'vI=aI;pos.z+=.012*aI.x*sin(position.y*19.-uTime*46.)*position.y;', uniformsGLSL: 'uniform vec4 uLampPos,uLampDir;uniform vec3 uLampCol;', uniforms: { uLampPos: gfx.U.uLampPos, uLampDir: gfx.U.uLampDir, uLampCol: gfx.U.uLampCol },
    head: 'float cell2(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),r=g+vec2(h12(i+g),h12(i+g+31.7))-f;float d=dot(r,r);if(d<a){b=a;a=d;}else b=min(b,d);}return sqrt(b)-sqrt(a);}',
    fragment: /* glsl */`float sd=vI.z*40.;vec2 q=vec2(vUv.x-.5,vUv.y);float ea=vnoise(vec3(q.y*4.,sd,1.)),eb=vnoise(vec3(q.y*4.,sd,9.)),et=vnoise(vec3(q.x*5.,sd,5.))+.35*abs(fract(q.x*3.+sd)-.5);float e=min(min(q.x+.5-.20*ea*(.4+q.y),.5-q.x-.20*eb*(.4+q.y))*1.,(1.-q.y-.26*et)*1.1);if(e<0.)discard;
vec3 n=normalize(vNrm);if(dot(n,V)<0.)n=-n;float wob=vnoise(vPos*vec3(.55,.20,.55)+sd);n=normalize(n+(vec3(vnoise(vPos*.5+sd),vnoise(vPos*.5+sd+7.),vnoise(vPos*.5+sd+13.))-.5)*.22);float nv=sat(dot(n,V)),fr=pow(1.-nv,3.);
vec2 of=(viewMatrix*vec4(n,0.)).xy*.045/(1.+vDepth*.035);vec2 u=suv+of;if(sceneDist(u)<vDepth)u=suv;vec3 bg=vec3(sceneAt(u+of*.18).r,sceneAt(u).g,sceneAt(u-of*.18).b);vec3 gi=giAt(vPos);
float rim=smoothstep(.030,.0,e),in1=smoothstep(.16,.0,e);float lay=vUv.y*vnoise(vec3(sd,2.,3.))*9.+wob*3.;vec3 strain=.5+.5*cos(6.2832*(lay+e*5.+nv*1.4)+vec3(0.,2.1,4.2));float band=smoothstep(.06,.0,abs(fract(lay)-.5))*.5;
vec3 l=uLampPos.xyz-vPos;float ld=length(l);l/=ld;float li=smoothstep(uLampDir.w,1.,dot(-l,uLampDir.xyz))/(ld*ld+60.);vec3 h=normalize(l+V);float sp=pow(sat(abs(dot(n,h))),90.)*li;
vec2 z=(q-vec2(0.,vI.w))*vec2(9.,15.);float fig=abs(sin(length(z)*2.2-uTime*9.*vI.x)*cos(atan(z.y,z.x)*3.+length(z)*.7));fig=smoothstep(.16,.0,fig)*vI.x;float ck=vI.y>.01?smoothstep(.05,.0,cell2(z*.55+sd))*vI.y:0.;
float a=.80;c.rgb=bg*mix(vec3(1.),vec3(.62,.93,.93),.55+.35*in1)*a+(gi*vec3(.55,1.,.98)*(.10+.75*fr+1.4*rim+.35*band)+strain*(dot(gi,vec3(.33))+.01)*(.12+.45*fr+.30*in1)+mix(uGlow,vec3(1.),.3)*(rim*.55+fig*1.7+ck*1.2)+uLampCol*sp*1.6);c.a=a;c*=smoothstep(.4,2.,vDepth);` });
}
// ---- the cloud under the roof, lit from inside. aI = (seed, light within, hue, -) ----
function cloudGeo() { const g = new THREE.PlaneGeometry(2, 2); return g; }
function cloudMat(gfx) {
  return gfx.fxMaterial({ name: 'storm-cloud', attributes: 'in vec4 aI;', varyings: 'vec4 vI; vec2 vQ;', vertex: 'vI=aI;vQ=position.xy;', world: 'vec3 o=M[3].xyz;float R=length(M[0].xyz);vec3 f=normalize(uEye-o),sx=normalize(cross(vec3(.01,1.,0.),f)),sy=cross(f,sx);w.xyz=o+(sx*position.x*1.35+sy*position.y*.72)*R;',
    fragment: /* glsl */`float r=length(vQ);if(r>1.)discard;vec3 q=vPos*.075+vec3(uTime*.05+vI.x*9.,0.,uTime*.03);float n=vnoise(q)*.55+vnoise(q*2.3+4.)*.30+vnoise(q*5.1-uTime*.05)*.15;float d=smoothstep(.30,.75,n+.34*(1.-r*r)-.16)*smoothstep(1.,.45,r)*soft(7.)*smoothstep(5.,16.,vDepth);float in1=vnoise(q*1.7+vI.x*31.+floor(uTime*9.)*.0);vec3 hot=mix(vec3(.45,.95,1.),vec3(1.,.72,.34),step(.55,vI.z));
vec3 gi=giAt(vPos);float a=d*.50;c.rgb=(gi*.55*vec3(.55,.62,.70)*(.5+.7*n))*a*1.6+hot*vI.y*d*(.10+1.1*pow(in1,3.))*.75;c.a=a;` });
}
