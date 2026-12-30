// A part of likeness.js: what you do to the small hollow. A shot into a small room throws a comet into the great one; going in is in likeness-play-in.js.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp } from '../../core/noise.js';
import { knife } from '../../world/likeness-mesh.js'; import { outside } from '../../world/zones.js'; import { siteKit } from '../sites/kit.js'; import { createIn } from './likeness-play-in.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), A = V(), B = V(), D = V(), N = V(), W = V(), UP = V(0, 1, 0), DOWN = V(0, -1, 0), COMET = new THREE.Color(1, .84, .52), HOT = new THREE.Color(1, .62, .26), PAPER = [.42, .36, .28];
const FALL = .8, FALL_YOU = 1.1, GAP = .5, BACK = 6, SHEET = 27;
export function createPlay(G, L) {
  const K = siteKit(G), kit = G.weapons.kit, gfx = G.gfx, inside = createIn(G, L, K), comets = [], targets = [], o = { cut: 0, room: 0, w: 0 }; let level = null, at = null, gapT = 0, dryT = 0, rouse = 0, first = true, greeted = false, saidStrike = false, cupT = 0;
  const heavy = kind => kind !== 'lamp' && G.weapons.alts.some(a => a.id === kind || a.id === kind + 's'), soft = () => kit.calm();
  // ---- where a shot into the small hollow comes to rest: first the air under the knife, then the first rock behind it. All in great metres. False when it only grazes the air over it
  function land(p, dir, room, out) {
    const F = G.world.field; let air = false; L.toGreat(p, A); for (let i = 0; i < 260; i++) {
      const d = F.sample(A.x, A.y, A.z); if (!air) { if (d > .3) { at(A.x, A.y, A.z, o); if (A.y < o.cut) air = true; } } if (air && d < .35) { at(A.x, A.y, A.z, o); if (o.room !== room.i) return false; out.copy(A).addScaledVector(dir, -1); return true; }
      A.addScaledVector(dir, air ? Math.max(.5, d * .8) : 1); if (!air && i > 170) return false;
    } return false;
  }
  // The floor of a room under a place, somewhere inside it
  function floor(room, near, out) { const n = room.node; out.copy(near); let k = 1; for (let i = 0; i < 12; i++) { if (G.world.field.sample(out.x, out.y, out.z) > 3 && outside(zone(n), out.x, out.y, out.z) < -2) break; k = 1 - (i + 1) / 12; out.set(n.pos[0] + (near.x - n.pos[0]) * k, n.pos[1] + (Math.min(near.y, n.pos[1]) - n.pos[1]) * k, n.pos[2] + (near.z - n.pos[2]) * k); } const h = G.world.raycast(out, DOWN, 120); if (h > 0) out.y -= h - .6; return out; }
  const zones = new Map(), zone = n => { let z = zones.get(n.id); if (!z) zones.set(n.id, z = level.zones.find(q => q.id === n.id) || { pos: n.pos, rad: n.rad, r: n.r }); return z; }, isIn = (n, p, pad = 3) => outside(zone(n), p.x, p.y, p.z) < pad;
  // ---- of what sleeps in a room nobody has entered, two in five are out of reach. Settled before a comet falls, not after
  function cups() {
    for (const e of L.cups) if (!e.alive || e.awake || L.rooms[e._cup]?.been) { L.cups.delete(e); if (e.alive) L.pop.set(L.toSmall(e.pos, V()), 0); e._cup = -1; }
    for (const r of L.rooms) { if (r.been) continue; let all = 0, has = 0; for (const e of G.enemies.list) { if (!e.alive || e.awake || e.friend || !isIn(r.node, e.pos)) continue; all++; if (L.cups.has(e)) has++; } const need = Math.ceil((all + r.gone) * .4); if (has < need) for (const e of G.enemies.list) { if (has >= need) break; if (!e.alive || e.awake || e.friend || L.cups.has(e) || !isIn(r.node, e.pos)) continue; e._cup = r.i; L.cups.add(e); has++; } }
  }
  function strike(point, dir, power = 1, room = null) {
    if (!level || L.turn) return false; if (!room) { let b = 1e9; for (const r of L.rooms) { const d = r.pos.distanceTo(point) - r.r; if (d < b) { b = d; room = r; } } if (!room || b > 4) return false; } if (gapT > 0) return true;
    if (L.pins < 1) { dry(point); return false; } const big = power > 1 && L.pins >= 2; L.pins -= big ? 2 : 1; gapT = GAP; const p = V(); N.copy(dir).normalize(); if (!land(point, N, room, p)) floor(room, L.toGreat(point, B), p);
    // it leans to a machine that is close to where it would fall
    let best = 8, who = null; for (const e of G.enemies.list) { if (!e.alive || e.friend || e.ghost || L.cups.has(e)) continue; const d = Math.hypot(e.pos.x - p.x, e.pos.z - p.z); if (d < best && Math.abs(e.pos.y - p.y) < 40 && isIn(room.node, e.pos)) { best = d; who = e; } } if (who) { floor(room, who.pos, B); if (isIn(room.node, B, 6)) p.copy(B); if (who.pos.y - p.y > 6) p.copy(who.pos).addScaledVector(UP, -(who.radius || 1)); /* most of them hang in the air: it bursts on the one it meets */ }
    cups(); const own = isIn(room.node, G.player.pos, 0) ? FALL_YOU : FALL; throwOne(p, room, own, big, 1); L.blow(p, 1); L.lit(room.i); const s = L.toSmall(p, V()); K.after(L, .5, (k, dt) => { if (dt > 0 && gfx.frame % 2 === 0) G.fx.smoke(A.copy(s).addScaledVector(UP, .2 + k), W.set(Math.sin(k * 9) * .5, 1.5, Math.cos(k * 9) * .5), .34 + .5 * k, 1.5, PAPER); }); G.fx.flash(s, COMET, 60 * soft(), 12, .35); kit.spark(kit.GLOW.star, s, COMET, 2.0, .22, 1); G.fx.sparks(s, UP, 14, { color: HOT, speed: 5, spread: .9, life: .6, size: .03 });
    if (first) { first = false; before(); } if (!saidStrike) { saidStrike = true; K.say('It fell in the great one', 'Shoot into a small room.', 'good', 5); } return true;
  }
  // The very first one also comes through the paper over your own head, so that nobody can miss what a shot does
  function before() { const P = G.player, p = P.pos; A.set(P.fwd.x, 0, P.fwd.z); if (A.lengthSq() < .01) A.set(0, 0, 1); A.normalize(); B.copy(p).addScaledVector(A, 25); const m = Math.hypot(B.x, B.z), most = 35; if (m > most) { B.x *= most / m; B.z *= most / m; } if (Math.hypot(B.x - p.x, B.z - p.z) < 14) { B.x = p.x + A.z * 18; B.z = p.z - A.x * 18; } L.hole(B.x, B.z, 2.1); B.y = -10; const t = G.world.raycast(B, DOWN, 90); const y = Math.abs(B.x) < 33 && Math.abs(B.z) < 33 ? -58.6 : B.y - (t > 0 ? t - .6 : 60); throwOne(V(B.x, y, B.z), null, .9, false, .55, V(B.x, SHEET, B.z)); }
  function throwOne(p, room, time, big, size, from = null) {
    if (!from) { from = p.clone(); const h = G.world.raycast(p, UP, 90, .2); from.y += h > 0 ? Math.max(14, h) : 60; from.x += (p.x > 0 ? -1 : 1) * 7; from.z += 5; } G.world.normal(p, N); const n = N.clone(); if (G.world.sd(p.x, p.y, p.z) > 4) n.copy(UP); if (n.y < .3) n.set(n.x, Math.max(n.y, .3), n.z).normalize(); const c = { p, n, from, room, t: 0, time, big, size, at: from.clone(), trail: null, R: big ? 15 : 12 }; comets.push(c);
    G.audio.play('comet-fall', { pos: ear(p, C1), gain: size < 1 ? .5 : .9, rate: FALL / time }); return c;
  }
  // From far away the great room is heard where it lies, but near enough to be heard at all
  const C1 = V(), ear = (p, out) => { const d = p.distanceTo(G.player.pos); return d < 42 ? out.copy(p) : out.copy(G.player.pos).addScaledVector(D.subVectors(p, G.player.pos).normalize(), 42); };
  function hit(c) {
    const { p, big, size, R } = c, P = G.player, mid = big ? 105 : 60, rim = big ? 45 : 26; rouse = .35; G.enemies.rouse = .15; const s = L.toSmall(p, V());
    if (c.room) for (const e of [...G.enemies.list]) { if (!e.alive || e.friend || e.ghost) continue; const d = e.pos.distanceTo(p) - (e.radius || 1); if (d > R) continue; D.subVectors(e.pos, p); const l = D.length() || 1; D.multiplyScalar(1 / l); A.copy(p).addScaledVector(c.n, 2.5); if (d > 4 && !G.world.clear(A, e.pos, .1)) continue;
      const small = L.toSmall(e.pos, V()); if (L.cups.has(e)) { L.pop.set(small, .55); K.after(L, .01, () => {}); continue; } const slept = !e.awake; let n = mid + (rim - mid) * clamp(d / R); if (G.demo) n *= .7; kit.strike(e, n, B.copy(e.pos).addScaledVector(D, -(e.radius || 1) * .8), D, 'comet'); e.push?.(D.multiplyScalar(14)); if (!e.alive) { L.pop.set(small, 0); if (slept && !c.room.been) c.room.gone++; } }
    // your own room is no place to stand under it, but it never takes the last of you
    const d = P.pos.distanceTo(p); if (c.room && d < R && P.alive) { const n = Math.min(8 * (1 - .6 * d / R) / ([.55, 1, 1.5][G.save.settings.difficulty] ?? 1), P.hull - 1); if (n > 0) P.hurt(n, p, 'comet'); }
    // three times over: here ...
    const far = d > 150; A.copy(p).addScaledVector(c.n, 1.4); if (!far) { G.fx.explode(A, { size: (big ? 13 : 9) * size, color: [1, .72, .34], heat: .8, smoke: .8, light: (big ? 1.5 : 1.1) * soft(), shake: true, debris: 10 }); G.fx.ring(A, c.n, COMET, R * .9 * size, .7); kit.scorch(p, .9, .6); gfx.shock(p, R * 1.6 * size, .05 * soft(), .7); if (d < 60) P.shake(.35 * (1 - d / 60) * size); }
    gfx.wave(p, COMET, { speed: 34, life: 1.6, strength: .9 * size * soft(), wide: 6 });
    // ... in the small room ...
    if (c.room) { L.blow(p, .8); L.lit(c.room.i); G.fx.flash(s, HOT, 34 * soft(), 9, .4); G.fx.burst(s, HOT, 16, 3.2, { life: .8, size: .03 }); kit.spark(kit.GLOW.ring, s, COMET, 1.9, .5, 1.1); }
    // ... and in the ear
    G.audio.play('comet-land', { pos: ear(p, C1), gain: size < 1 ? .7 : 1, rate: big ? .84 : 1 }); G.noise?.make('comet', p, .12, 30);
  }
  function dry(point) { if (dryT > 0) return; dryT = .35; G.audio.play('empty', { pos: point, gain: .8 }); L.scorch?.(clamp(point.x, -30, 30), clamp(point.z, -30, 30), 1.1); G.fx.smoke(point, UP, .3, .9, PAPER); if ((L.waitT || 0) <= 0) { L.waitT = 14; K.say('Wait for a pin of light', '', 'info', 3); } }
  L.strike = (point, dir, power = 1) => strike(point, dir, power);
  return {
    load(l) {
      level = l; at = knife(l); zones.clear(); comets.length = 0; targets.length = 0; gapT = dryT = rouse = cupT = 0; L.waitT = 0; first = true; greeted = saidStrike = false; L.most = (G.save.settings.difficulty ?? 1) === 0 ? 4 : 3; L.pins = L.most; for (const r of L.rooms) r.gone = 0; K.warm();
      for (const r of L.rooms) { const t = { pos: r.pos, radius: r.r * .9, alive: true, kind: 'prop', hp: 1, hpMax: 1, room: r, hit(amount, point, dir, kind) { if (kind === 'comet' || L.turn) return 'absorb'; for (const c of G.director.chimes) if (c.site?.far && c.state === 'asleep' && point && dir && c.site.touch(point, dir, amount)) return 'hurt'; /* the small bell of the Fallen chime lies in there */ if (gapT > 0) return 'absorb'; return strike(point || r.pos, dir || DOWN, heavy(kind) ? 2 : 1, r) ? 'hurt' : 'armor'; } }; targets.push(t); G.targets.push(t); }
      inside.load(l);
    },
    update(dt) {
      if (!level || G.level !== level) return; const P = G.player; gapT -= dt; dryT -= dt; L.waitT -= dt; L.pins = Math.min(L.most, L.pins + dt / BACK); for (const r of L.rooms) if (!r.been && G.rooms.seen.has(r.id)) { r.been = true; if (P.alive && G.time > 1.5) G.audio.play('room-paint', { gain: .55 }); if (r.id === 'table') r.wash = 1; }
      if (!greeted && G.rooms.here?.id === 'table' && P.alive) { greeted = true; K.say('A small hollow stands in the hollow', 'The small light is you.', 'info', 6); } if ((cupT -= dt) < 0 && G.rooms.here?.id === 'table') { cupT = .7; cups(); }
      const live = !L.turn; for (const t of targets) t.alive = live;
      if (comets.length) rouse = Math.max(rouse, .1); if (rouse > 0) { rouse -= dt; G.enemies.rouse = rouse > 0 ? .15 : null; }
      for (let i = comets.length - 1; i >= 0; i--) { const c = comets[i]; c.t += dt; const k = clamp(c.t / c.time), e = k * k * (.55 + .45 * k), R = c.R * c.size; c.at.lerpVectors(c.from, c.p, e);
        // the ring stands on the floor from the first moment, and closes on the place
        A.copy(c.p).addScaledVector(c.n, .35); K.hoop(A, c.n, R, .34, HOT, 1.1 + 1.2 * k, { fill: 1, turn: G.time * .7, ticks: 24, empty: .3 }); K.hoop(A, c.n, R * (1.02 - .92 * k), .22, COMET, 2.4 * k + .5, { fill: 1 }); gfx.addLight(A, HOT, 40 + 420 * k * k, R * 1.7);
        const w = (c.big ? 1.5 : 1.1) * c.size; B.lerpVectors(c.from, c.p, Math.max(0, e - .16 - .1 * k)); kit.glow.put(kit.GLOW.wisp, B, c.at, 2.6 * w, HOT, 1.5); B.lerpVectors(B, c.at, .5); kit.glow.put(kit.GLOW.wisp, B, c.at, 1.7 * w, COMET, 2.4); kit.glow.put(kit.GLOW.soft, c.at, c.at, 6.5 * w, COMET, 1.3); gfx.addLight(c.at, COMET, 1500 * c.size, 46, false); if (dt > 0) G.fx.sparks(c.at, UP, 3, { color: HOT, speed: 7, spread: .8, life: .9, size: .05 });
        // the same star falls in the small room
        if (c.room) { const f = L.toSmall(c.at, D); kit.glow.put(kit.GLOW.soft, f, f, .85, COMET, 1.6); }
        if (k >= 1) { comets.splice(i, 1); hit(c); } }
      inside.update(dt);
    },
    reset() { if (rouse > 0 && G.enemies) G.enemies.rouse = null; level = null; comets.length = 0; for (const t of targets) { t.alive = false; const i = G.targets.indexOf(t); if (i >= 0) G.targets.splice(i, 1); } targets.length = 0; zones.clear(); K.drop(L); inside.reset(); L.waitT = 0; },
    get comets() { return comets; }, inside
  };
}
