// The autopilot: flies the Watch demo, and the automated playtests. It looks, steers and shoots through the same controls as a person.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp } from '../core/noise.js';
const V = new THREE.Vector3(), W = new THREE.Vector3(), A = new THREE.Vector3(), Q = new THREE.Quaternion(), N = new THREE.Vector3();
export function createBot(G) {
  const B = { fire: false, alt: false, pick: null, pickAlt: null, skill: 1, target: null }; let path = [], pathT = 0, goal = new THREE.Vector3(), strafe = 1, strafeT = 0, stuck = 0, last = new THREE.Vector3(), yawV = 0, pitchV = 0, scanT = 0, altT = 3, wellT = 0, deadT = 0, cometT = 8, crumbs = [], back = 0, watchT = 0, slowT = 0, loose = 0, blind = 0; const watch = new THREE.Vector3(), slow = new THREE.Vector3(), free = new THREE.Vector3();
  const spot = new THREE.Vector3(), aimed = new THREE.Vector3(); let nearest = 1e9, lostT = 0;
  const want = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, boost: false };
  B.reset = () => { nearest = 1e9; lostT = 0; crumbs = []; back = 0; watchT = slowT = loose = blind = 0; path = []; B.target = null; B.fire = B.alt = false; stuck = 0; pathT = 0; altT = 3; yawV = pitchV = 0; };
  const passable = e => e.kind === 'way' || (e.kind === 'gate' && G.director.phase !== 'chimes') || (e.kind === 'exit' && G.director.phase === 'fall');
  function scan() {
    let best = null, bs = 1e9; const P = G.player, ph = G.director.phase; if (ph === 'fall') { B.target = null; return; }
    for (const t of G.targets) { if (!t.alive || t.kind === 'crystal' || t.kind === 'prop' || t.kind === 'lamp' || t.friend) continue; const chime = t.kind === 'chime'; const c = chime && G.director.chimes[t.i ?? t.index ?? 0]; if (chime && (ph !== 'chimes' || c?.state !== 'asleep' || !/^(chime|siege)$/.test(c.site?.kind))) continue; /* the others cannot be woken by shooting: it would circle one for ever */ const d = t.pos.distanceTo(P.pos); if (d > (t.boss ? 160 : chime ? 48 : 85)) continue; let s = d + (chime ? 60 : 0) + (t === B.target ? -14 : 0) + (t.armor ? 25 : 0); V.copy(t.pos).sub(P.pos).normalize(); s += (1 - V.dot(P.fwd)) * 18; if (s > bs) continue; W.copy(t.pos).addScaledVector(V, -t.radius * .9); if (!G.world.clear(P.pos, W, .3)) continue; bs = s; best = t; } B.target = best;
  }
  function goalPoint() {
    const D = G.director, P = G.player; if (wellT > 0 || (P.hull < 34 && D.phase === 'chimes') || (P.light < 14 && D.phase === 'chimes')) { let b = null, bd = 1e9; for (const w of G.level.wells) { const d = V.set(...w.pos).distanceTo(P.pos); if (d < bd) { bd = d; b = w; } } if (b && P.hull < P.hullMax * .92) { if (bd < b.r) wellT = 1; return goal.set(...b.pos); } wellT = 0; }
    const plan = B.plan = D.phase === 'chimes' ? D.focus?.site?.bot?.() || null : null; if (plan?.goal && (plan.only || G.player.hull > 40)) return goal.copy(plan.goal);
    // a find it cannot get at (wedged behind something) is given up after some seconds, or it would be called back to it for ever
    if (D.phase === 'chimes') for (const p of G.pickups.list || []) if (p.pos && !(p.sought > 7) && p.pos.distanceTo(P.pos) < 38 && G.world.clear(P.pos, p.pos, 1.6)) { p.sought = (p.sought || 0) + G.dt; return goal.copy(p.pos); }
    if (D.phase === 'warden') return goal.set(...G.level.warden.pos); return D.objective.pos ? goal.copy(D.objective.pos) : goal.copy(P.pos).add(P.fwd);
  }
  // What to throw at this one. Changes its mind only every few seconds, so a watcher can see each weapon work
  // A weapon of its own file says itself when it is worth taking: bot(t, d, near, P) on its def gives how many lots it puts in the hat (0: not now)
  let pickT = 0; function choose(dt, t, d) {
    pickT -= dt; const P = G.player, W1 = G.weapons, own = id => W1.list.some(w => w.id === id && w.unlocked), near = G.enemies.count?.(P.pos, 40) || 0; if (P.light < 24 || /^(chime|mirror|bell|prop)$/.test(t.kind) || B.plan?.target === t) { B.pick = 'pulse'; pickT = .5; return; } if (pickT > 0 && !(B.pick === 'auger' && d > (G.tempers?.on('auger') ? 62 : 14)) && !(B.pick === 'kindle' && d > 32) && !(B.pick === 'arc' && d > 34)) return; pickT = 3.5 + Math.random() * 3;
    const o = ['pulse'], add = (id, n = 1) => { if (own(id)) for (let i = 0; i < n; i++) o.push(id); };
    if (t.armor && d < 13 || G.tempers?.on('auger') && d < 60 && P.light > 40) add('auger', t.armor ? 4 : 2); if (d < 28) add('kindle', t.armor ? 4 : 1); if (near > 2) { add('arc', d < 30 ? 3 : 0); add('chorus', 3); add('halo', 2); } if (P.light > 45) add('prism', 3); if (d > 24) add('tidebow', 2); add('halo'); for (const w of W1.list) if (w.bot) add(w.id, w.bot(t, d, near, P)); B.pick = o[Math.floor(Math.random() * o.length)];
    const heavy = (W1.alts || []).filter(a => a.unlocked && a.ammo > 0 && a.id !== 'lamp' && a.id !== 'tether' && (!a.bot || a.bot(t, d, near, P) > 0)); if (heavy.length) B.pickAlt = heavy[Math.floor(Math.random() * heavy.length)].id;
  }
  // Called instead of the player's hands. Returns the same shape Input.read does.
  B.think = dt => {
    want.x = want.y = want.z = want.yaw = want.pitch = want.roll = 0; want.boost = false; B.fire = B.alt = false; const P = G.player; if (G.state === 'dead' || !P.alive) { if (G.state === 'dead' && (deadT += G.rawDt) > 2) { deadT = 0; G.director.retry?.(); } return want; } if (G.state !== 'play' || dt <= 0) return want; deadT = 0;
    scanT -= dt; if (scanT <= 0) { scanT = .22; scan(); } if (B.plan?.target?.alive && (B.plan.first || !B.target || B.target.kind === 'chime')) B.target = B.plan.target; if (B.plan?.peace) B.target = null; if (B.target && !B.target.alive) B.target = null; wellT -= dt; const t = B.target, D = G.director; const g = goalPoint(); pathT -= dt; if (pathT <= 0) { pathT = 1.1; path = G.world.clear(P.pos, g, 1.9, true) ? [g.clone()] : G.world.route(P.pos, g, passable); }
    // Breadcrumbs, so it can always back out of a hole it burned for itself
    if (!back && (!crumbs.length || crumbs[crumbs.length - 1].distanceTo(P.pos) > 3.5)) { crumbs.push(P.pos.clone()); if (crumbs.length > 60) crumbs.shift(); }
    watchT += dt; if (watchT > 5) { watchT = 0; if (!t && D.phase !== 'warden' && watch.distanceTo(P.pos) < 6) back = Math.min(crumbs.length, 16); watch.copy(P.pos); }
    if (back > 0) { while (back > 0 && crumbs.length && crumbs[crumbs.length - 1].distanceTo(P.pos) < 3) { crumbs.pop(); back--; } if (back > 0 && crumbs.length) { path = [crumbs[crumbs.length - 1]]; pathT = 0; } else { back = 0; pathT = 0; } }
    // Forty seconds in one corner and no nearer to where it wants to be: it has burned itself into a pocket it cannot find out of. It is put back into the middle of the nearest room
    { const d = P.pos.distanceTo(g); if (t && (t.boss || t.pos.distanceTo(P.pos) < 46) || d < 10 || D.phase !== 'chimes' && D.phase !== 'gate' || aimed.distanceTo(g) > 12 || spot.distanceTo(P.pos) > 35) { if (aimed.distanceTo(g) > 12 || spot.distanceTo(P.pos) > 35) { aimed.copy(g); spot.copy(P.pos); nearest = d; } lostT = 0; } else if (d < nearest - 2) { nearest = d; lostT = 0; } else if ((lostT += dt) > 40) { lostT = 0; nearest = 1e9; const n = G.world.nearestNode(P.pos); W.set(...n.pos); P.place(G.world.freeSpot(W, n.r * .5, 5), V.subVectors(g, W).normalize().clone()); G.gfx.cut?.(); crumbs = []; back = 0; path = []; pathT = 0; B.lost = (B.lost || 0) + 1; return want; } }
    // now and then, take the short way: straight through the wall
    cometT -= dt; if (cometT <= 0) { cometT = 2; if (D.phase === 'chimes' && !B.target && P.light > 60 && G.powers?.cometCool <= 0 && path.length) { V.copy(path[0]).sub(P.pos).normalize(); const straight = V.copy(g).sub(P.pos), L = straight.length(); straight.normalize(); if (L > 45 && P.fwd.dot(straight) > .5 && Math.random() < .5) { const h = G.world.raycast(P.pos, P.fwd, 24); if (h > 0) { B.comet = true; cometT = 14; } } } }
    // furthest visible waypoint
    let k = 0; for (let i = Math.min(path.length - 1, 9); i > 0; i--) if (G.world.clear(P.pos, path[i], 1.9, true)) { k = i; break; } if (k > 0) path.splice(0, k); while (path.length > 1 && path[0].distanceTo(P.pos) < 5) path.shift(); const way = path[0] || g;
    const fighting = t && (t.boss || t.kind !== 'chime' || t.pos.distanceTo(P.pos) < 46); strafeT -= dt; if (B.pick === 'drawstring') strafeT = Math.max(strafeT, .5); /* a loop only closes if one goes on round */ if (strafeT <= 0) { strafeT = .9 + Math.random() * 1.4; strafe = Math.random() < .5 ? -1 : 1; }
    A.copy(way).sub(P.pos); const dw = A.length(); A.normalize(); let aimAt = A;
    // Rock between it and the next step for a good while (it burned itself into a pocket): burn on through, as a person would
    blind = !fighting && !back && dw > 4 && !G.world.clear(P.pos, way, .4) ? blind + dt : Math.max(0, blind - dt * 2); if (blind > 4 && P.fwd.dot(A) > .95 && P.light > 45 && G.powers?.cometCool <= 0) { B.comet = true; blind = 0; }
    if (fighting) { const d = t.pos.distanceTo(P.pos); W.copy(t.pos); if (t.vel) W.addScaledVector(t.vel, d / 170); aimAt = W.sub(P.pos).normalize(); }
    // turn like a hand on a mouse: quick, but eased
    V.copy(aimAt).applyQuaternion(Q.copy(P.quat).invert()); const ey = Math.atan2(-V.x, -V.z), ep = Math.asin(clamp(V.y, -1, 1)); const rate = 5.5 * B.skill, mx = 3.6; yawV = damp(yawV, clamp(ey * rate, -mx, mx), 14, dt); pitchV = damp(pitchV, clamp(ep * rate, -mx, mx), 14, dt); want.yaw = yawV * dt; want.pitch = pitchV * dt; const roll = Math.atan2(P.right.y, P.up.y); if (Math.abs(P.fwd.y) < .85) want.roll = clamp(-roll * .9 - yawV * .1, -1, 1);
    // where to go: along the path, or circling what we are fighting
    const mv = N.set(0, 0, 0); if (fighting) { const d = t.pos.distanceTo(P.pos), ideal = t.boss ? t.radius + 24 : t.kind === 'chime' ? 24 : 21; mv.addScaledVector(aimAt, clamp((d - ideal) / 9, -1, 1)).addScaledVector(P.right, strafe * .85).addScaledVector(P.up, Math.sin(G.time * 1.3) * .5); if (D.phase === 'warden' || t.kind !== 'chime') B.dodge?.(mv); } else { mv.copy(A); if (dw < 3 && path.length < 2) mv.multiplyScalar(dw / 3); want.boost = (dw > 26 && V.z < -.93) && (D.phase === 'fall' || P.boost > .5); }
    if (fighting && B.plan?.hold && B.plan.target === t) { mv.copy(B.plan.goal).sub(P.pos).divideScalar(4); if (mv.lengthSq() > 1) mv.normalize(); } // a knot lies deep in its hole: stand in front of it, circling loses it
    if (D.phase === 'warden' && G.wardens.current?.kind === 'unlit') { W.set(...G.level.warden.pos).sub(P.pos).negate(); const d = W.length(); if (d < 26) mv.addScaledVector(W.normalize(), (26 - d) / 6); }
    // keep off the rock
    const s = G.world.sd(P.pos.x, P.pos.y, P.pos.z); if (s < 5.5) { G.world.normal(P.pos, W); mv.addScaledVector(W, (5.5 - s) / 5.5 * 1.1); } const Lq = G.level.liquid; if (Lq?.kind === 'melt' && P.pos.y < Lq.y + 8) mv.y += 1.2;
    if (last.distanceTo(P.pos) < 1.2 * dt) stuck += dt; else stuck = Math.max(0, stuck - dt * 2); last.copy(P.pos); if (stuck > .7) { mv.set(Math.random() - .5, Math.random() - .5, Math.random() - .5).multiplyScalar(3); if (stuck > 1.6 && P.light > 40) B.comet = true; if (stuck > 2.4) { stuck = 0; pathT = 0; B.alt = true; } }
    // No headway for a while: fly for the most open direction
    slowT += dt; if (slowT > 1.6) { slowT = 0; if (!t && D.phase !== 'warden' && slow.distanceTo(P.pos) < 2.5) { loose = 1.1; let far = 0; for (let i = 0; i < 16; i++) { V.set(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize(); const h = G.world.raycast(P.pos, V, 60, 1.2), q = h < 0 ? 60 : h; if (q > far) { far = q; free.copy(V); } } } slow.copy(P.pos); }
    if (loose > 0) { loose -= dt; mv.copy(free); }
    if (mv.lengthSq() > 1) mv.normalize(); if (B.plan?.gentle) { want.boost = false; B.alt = B.comet = false; mv.clampLength(0, clamp(12 / (P.cruise || 31 * G.pace.cruise), .2, 1)); } /* a site that sleeps: under 12 m/s */ want.x = mv.dot(P.right); want.y = mv.dot(P.up); want.z = mv.dot(P.fwd);
    if (t) { W.copy(t.pos).sub(P.pos); const d = W.length(), off = Math.acos(clamp(W.normalize().dot(P.fwd), -1, 1)); B.fire = off < Math.atan2(t.radius * 1.15, d) + .035; altT -= dt; if (altT <= 0 && off < .25 && t.kind !== 'chime') { B.alt = true; altT = t.boss ? 1.6 : 4.5 + Math.random() * 3; } if (G.powers?.dawn >= 1 && ((t.boss && P.pos.distanceTo(t.pos) < 60) || G.enemies.count?.(P.pos, 45) > 3) && !B.plan?.gentle) B.dawn = true; choose(dt, t, d); } else { B.pick = 'pulse'; if (!t && stuck > 1) B.fire = true; }
    return want;
  };
  return B;
}
