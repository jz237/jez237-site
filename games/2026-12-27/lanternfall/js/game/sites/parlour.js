// Three gramophones will not let the chime sleep: each plays one phrase of the same tune at it, for ever, and the rings can be seen. Dust sheets lie over three chairs, each with a gold tassel at one corner.
// Fly past a tassel and the sheet comes along; fly over a horn and it falls there, by its own weight. The phrase is muffled, winds down, and its colour goes. Too fast, and the sheet slips off.
// Nobody has to do anything: a draught goes through the room and takes the nearest sheet to the nearest horn. Shots do nothing at all.
import { clamp, damp, lerp, smooth } from '../../core/noise.js';
import { siteKit, GOLD, UP } from './kit.js';
import { Body, perch, v3 } from './parlour-stand.js';
import { hornsGeometry, DYE, PER, CHAIR, TASSEL, PARTS, THROAT, MOUTH, WAYOUT, RIM, HIGH } from './parlour-horns.js';
import { Sheets, N } from './parlour-sheets.js';
import * as THREE from '../../../vendor/three.module.min.js'; import { none, SHUT, STAY, PLAIN } from './say.js';
const V = v3(), W = v3(), A = v3(), H = v3(), S3 = v3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler(), C = new THREE.Color(), { sin, cos, PI, min, max, abs, floor, hypot } = Math, X = v3(1, 0, 0), Y = v3(0, 1, 0), Z = v3(0, 0, 1);
const COVER = none('Cover it'), HORNS = none('Cover the horns');
const BEAT = 2.4, NAMES = ['red', 'blue', 'yellow'], NOTE = [0, 5, -2], FAST = 34, FIRST = 12, NEXT = 10, SPAN = Math.hypot(MOUTH.x - THROAT.x, MOUTH.y - THROAT.y, MOUTH.z - THROAT.z), FALL = .95;
let draped = null; // how a sheet lies on a chair, found out once
// out of a box, up or sideways, never down
function outOf(p, x0, x1, y0, y1, z0, z1) { if (p.x <= x0 || p.x >= x1 || p.y <= y0 || p.y >= y1 || p.z <= z0 || p.z >= z1) return false; const a = p.x - x0, b = x1 - p.x, c = y1 - p.y, d = p.z - z0, e = z1 - p.z, m = min(a, b, c, d, e); if (m === c) p.y = y1; else if (m === a) p.x = x0; else if (m === b) p.x = x1; else if (m === d) p.z = z0; else p.z = z1; return true; }
const offChair = p => { const a = outOf(p, -1.95, 1.95, -.8, .62, -1.9, 1.85), b = outOf(p, -1.75, 1.75, -.6, 4.25, -2.35, -1.35), c = p.z < 1.1 && (outOf(p, 1.45, 2.0, 0, 1.95, -1.8, 1.1) || outOf(p, -2.0, -1.45, 0, 1.95, -1.8, 1.1)), e = p.y > 4 && outOf(p, -.3, .3, 3.9, 4.85, -2.25, -1.7); return a || b || c || e; };
// out of the horn: a cone that flares, shut at its mouth; and the box under it
function offHorn(p) { const x = p.x - THROAT.x, y = p.y - THROAT.y, z = p.z - THROAT.z, h = x * WAYOUT.x + y * WAYOUT.y + z * WAYOUT.z; let hit = outOf(p, -1.8, 1.8, -.4, 1.6, -1.8, 1.8); const f = h / SPAN; if (f < -.25 || f > 1.10) return hit; const r = .45 + 2.4 * clamp(f) ** 2.6, a = x - WAYOUT.x * h, b = y - WAYOUT.y * h, c = z - WAYOUT.z * h, d = hypot(a, b, c) || 1e-4; if (d > r) return hit; const side = r - d, front = (1.10 - f) * SPAN; if (front < side) p.addScaledVector(WAYOUT, front); else { const k = side / d; p.x += a * k; p.y += b * k; p.z += c * k; } return true; }

export function createParlour(G, D, c, i, { level, rnd, threat }) {
  const K = siteKit(G), P = G.player, kk = G.weapons.kit, house = level.id === 'covered' && !level.spec.fathom, room = level.nodes[c.node], big = house ? 1.3 : room && min(room.rad[0], room.rad[2]) < 26 ? .86 : 1; K.warm();
  const body = Body.take(G, 'gramophones', hornsGeometry, PARTS, [1, .8, .5]), sheets = Sheets.take(G); sheets.size = big;
  // ---- where they stand
  const full = house ? [[-8, -22, 9], [4, -22, 9], [16, -22, 9], [20, -12, 6], [21, 22, 10], [-22, -21, 10], [-27, 27, 5], [17, 13, 5]].map(([x, z, r]) => ({ pos: v3(c.pos.x + x, c.pos.y - 24, c.pos.z + z), r })) : []; // the sofa, the records, the armchair, the tea table and the plant (../../world/landmarks/covered-sites-parlour.js)
  const at = perch(G, level, c.pos, 3, { not: full, r: RIM * big, near: house ? [15, 21] : [9.5 * max(1, big), 14 * max(1, big)], ys: [-9, -4, 0].map(y => y * big), tall: HIGH * big + 3, each: true }), chairs = perch(G, level, c.pos, 3, { r: 2.2 * big, near: house ? [14, 27] : [9, 20], ys: [-8, -5, -2, 2].map(y => y * big), tall: 5.5 * big, not: [...at.map(o => ({ pos: o.pos, r: RIM * big + 1 })), ...full], reach: 46, spread: 1.4 });
  const local = (o, p, out) => { const s = sin(o.yaw), k = cos(o.yaw); return out.set(o.pos.x + (p.x * k + p.z * s) * big, o.pos.y + p.y * big, o.pos.z + (p.z * k - p.x * s) * big); }, within = (o, p, out) => { const s = sin(o.yaw), k = cos(o.yaw), x = (p.x - o.pos.x) / big, z = (p.z - o.pos.z) / big; return out.set(x * k - z * s, (p.y - o.pos.y) / big, z * k + x * s); };
  const L = v3(), rub = (o, f) => p => { within(o, p, L); if (!f(L)) return false; local(o, L, p); return true; };
  let t = 0, helpT = FIRST, inT = 0, told = 0, gone = false, sung = false, over = -1, cursor = 0, slipT = 0, crackT = 0, loop = null, lit = 0, n = 0;
  const horns = at.map((o, k) => ({ ...o, k, mouth: local(o, MOUTH, v3()), top: local(o, v3(0, HIGH, .7), v3()), by: null, covered: false, q: 0, t: k * BEAT / 3 + .4, spin: rnd() * 6, w: 1, gone: 0, puff: 0, off: rub(o, offHorn), quat: new THREE.Quaternion().setFromAxisAngle(UP, o.yaw), right: v3(cos(o.yaw), 0, -sin(o.yaw)), ahead: v3(sin(o.yaw), 0, cos(o.yaw)) }));
  if (!draped) { sheets.size = 1; sheets.lay(0, V.set(0, 5.2, -.35), X, Z); for (let q = 0; q < 210; q++) sheets.step(0, .02, { pushOut: offChair, air: q < 150 ? 1.4 : 6, turns: 7 }); draped = sheets.P.slice(0, N * N * 3); sheets.size = big; }
  const S = chairs.map((o, k) => { const s = { ...o, k, st: 'chair', horn: null, ft: 0, t: 0, still: 0, end: v3(), hand: v3(), from: v3(), to: v3(), way: null, q: 0, off: rub(o, offChair), quat: new THREE.Quaternion().setFromAxisAngle(UP, o.yaw), right: v3(cos(o.yaw), 0, -sin(o.yaw)), ahead: v3(sin(o.yaw), 0, cos(o.yaw)) }; for (let q = 0; q < draped.length; q += 3) { local(o, L.set(draped[q], draped[q + 1], draped[q + 2]), V); const p = q + k * draped.length; sheets.P[p] = sheets.O[p] = V.x; sheets.P[p + 1] = sheets.O[p + 1] = V.y; sheets.P[p + 2] = sheets.O[p + 2] = V.z; } sheets.wake[k] = 1; sheets.glow(k, 0); sheets.corner(k, s.end); return s; });
  // things that never move are set down once
  for (const h of horns) { const b = h.k * PER; for (const j of [0, 4]) body.put(b + j, h.pos, h.quat, big); if (h.up) { V.set(0, .3, -1.95).applyQuaternion(h.quat).multiplyScalar(big).add(h.pos); body.put(b + 2, V, Q.setFromAxisAngle(X, PI).premultiply(h.quat), S3.set(big, h.len, big)); body.put(b + 3, W.copy(V).setY(V.y + h.len), Q, big); } else { body.put(b + 2, V.copy(h.pos).setY(h.pos.y - 1.4 * big), h.quat, S3.set(big, max(1, h.len - 1.6 * big), big)); body.put(b + 3, W.copy(h.pos).setY(h.pos.y - h.len), h.quat, big); if (h.none) body.hide(b + 3); } }
  for (const s of S) { body.put(CHAIR + s.k * 2, s.pos, s.quat, big); body.put(CHAIR + s.k * 2 + 1, V.copy(s.pos).setY(s.pos.y - .45 * big), s.up ? Q.setFromAxisAngle(X, PI).premultiply(s.quat) : s.quat, S3.set(big, max(1, s.len - (s.up ? 0 : .45) * big), big)); }
  // ---- what one can bump into and shoot at
  const rod = (p, r, x, z, y0, y1, R) => { if (p.y < y0 || p.y > y1) return; const a = p.x - x, b = p.z - z, d = hypot(a, b), m = R + r; if (d < m && d > 1e-4) { p.x = x + a / d * m; p.z = z + b / d * m; } }, solid = (p, r) => { if (gone || p.distanceToSquared(c.pos) > 3600) return; for (const h of horns) { if (h.leg > 5.5 && !h.up) rod(p, r, h.pos.x, h.pos.z, h.pos.y - h.len, h.pos.y, .42 * big); if (h.clear < 4) continue; const m = 1.5 * big + r; A.copy(h.pos).setY(h.pos.y + .8 * big); let d = p.distanceTo(A); if (d < m && d > 1e-4) p.sub(A).multiplyScalar(m / d).add(A); for (const [f, q] of [[.35, .5], [.7, 1.0], [.95, 1.9]]) { A.copy(THROAT).lerp(MOUTH, f); local(h, A, A); const g = q * big + r; d = p.distanceTo(A); if (d < g && d > 1e-4) p.sub(A).multiplyScalar(g / d).add(A); } } }; G.colliders.push(solid);
  const marks = horns.map(h => ({ pos: h.mouth, radius: 2.3 * big, alive: true, kind: 'prop', site: null, says: () => h.covered || sung ? PLAIN : COVER, get instead() { return h.covered || held() ? null : free(h.mouth)?.end || null; }, hit: () => h.covered ? 'absorb' : 'nothing' })); G.targets.push(...marks);
  const crown = (h, o) => o.copy(h.top).setY(h.top.y + 2.2), held = () => S.find(s => s.st === 'held'), open = p => { let b = null, bd = 1e9; for (const h of horns) if (!h.by) { const d = h.top.distanceTo(p); if (d < bd) { bd = d; b = h; } } return b; }, free = p => { let b = null, bd = 1e9; for (const s of S) if (s.st === 'chair' || s.st === 'loose') { const d = s.end.distanceTo(p); if (d < bd) { bd = d; b = s; } } return b; };
  const hand = o => o.copy(P.pos).addScaledVector(P.fwd, 5.2).addScaledVector(P.up, -2.5).addScaledVector(P.right, 1.9);
  function take(s) { s.st = 'held'; s.t = 0; slipT = 0; helpT = max(helpT, 8); G.audio.play('sheet-take', { pos: s.end, gain: 1 }); G.fx.burst(s.end, GOLD, 12, 5, { life: .8 }); kk.spark(kk.GLOW.star, s.end, GOLD, 3, .3, 1); loop ||= G.audio.loop('sheet-tow', { pos: s.end, gain: .01 }); }
  function hush() { loop?.stop?.(); loop = null; }
  function let_(s, h) { hush(); s.st = 'fall'; s.horn = h; h.by = s; s.ft = 0; helpT = max(helpT, NEXT); G.audio.play('sheet-fall', { pos: h.top, gain: .7 }); }
  function slip(s) { hush(); s.st = 'loose'; s.t = 0; s.hand.copy(s.end); G.audio.play('sheet-fall', { pos: s.end, gain: .8, rate: 1.1 }); }
  function send(s, h) { if (s.st === 'held') hush(); s.st = 'drift'; s.way = h; s.t = 0; if (h) h.by = s; s.from.copy(s.end); if (h) crown(h, s.to); else local(s, V.set(0, 6.4, 0), s.to); G.audio.play('sheet-stir', { pos: s.end, gain: 1 }); }
  function cover(h) { h.covered = true; n++; helpT = max(helpT, NEXT - 2); G.audio.play('sheet-drape', { pos: h.mouth, gain: 1 }); G.audio.play('horn-hush', { pos: h.mouth, gain: .8, rate: 2 ** (NOTE[h.k] / 12) }); C.setRGB(.8, .74, .62); G.fx.burst(h.top, C, 16, 4, { life: 1.6 }); D.addScore(400, h.top); P.refuel(12); marks[h.k].alive = false; if (n === 1 && !level.spec.hush) D.muster(c.pos, c.r * .7, .9 * threat, true); if (n === 3) over = 0; }

  function cloth(s, dt) {
    const m = min(4, max(1, Math.ceil(dt / .018))), q = dt / m; s.off.ship ||= p => { /* it streams under the ship and never before the pilot's eyes */ A.subVectors(p, P.pos); const f = A.dot(P.fwd), u = A.dot(P.up), lo = -2.1 - .18 * max(0, f); if (f < -9 || u < lo || A.lengthSq() > 400) return false; p.addScaledVector(P.up, lo - u); return true; };
    if (s.st === 'held') { hand(H); const v = clamp(P.speed / FAST); for (let k = 0; k < m; k++) sheets.step(s.k, q, { hand: V.lerpVectors(s.end, H, (k + 1) / m), pushOut: s.off.ship, air: 2.6, g: 6, flap: 5 + 26 * v + 40 * slipT, turns: 5 }); }
    else if (s.st === 'drift') { for (let k = 0; k < m; k++) sheets.step(s.k, q, { hand: s.hand, air: 2.2, g: 4, flap: 16, turns: 5 }); }
    else if (s.st === 'loose') for (let k = 0; k < m; k++) sheets.step(s.k, q, { hand: s.t > .6 ? s.hand : null, air: 3.4, g: 5, flap: 9, turns: 5 });
    else if (s.st === 'fall' || s.st === 'on') { const h = s.horn, o = h || s; GUIDE.right = o.right; GUIDE.ahead = o.ahead; if (h) local(h, V.set(0, HIGH + 1.0, -.1), GUIDE.at); else local(s, V.set(0, 5.6, -.35), GUIDE.at); GUIDE.k = 42 * smooth(FALL + .25, FALL * .6, s.ft); for (let k = 0; k < m; k++) sheets.step(s.k, q, { pushOut: s.st === 'fall' && s.ft < FALL * .55 ? null : o.off, guide: s.ft < FALL + .25 ? GUIDE : null, air: s.ft < FALL ? 4 : s.ft > 2.6 ? 6 : 1.5, g: s.ft < FALL ? 1 : 10, turns: 7 }); }
    else for (let k = 0; k < m; k++) sheets.step(s.k, q, { pushOut: s.off, air: 5, g: 9, flap: 5, turns: 6 });
    if (s.st !== 'held') sheets.corner(s.k, s.end); else s.end.copy(H);
  }
  const GUIDE = { at: v3(), right: X, ahead: Z, k: 0 };
  function move(s, dt) {
    s.t += dt; const near = s.end.distanceToSquared(P.pos) < 90;
    if (s.st === 'held') { if (!P.alive) { slip(s); return; } cloth(s, dt); const lim = FAST * G.pace.cruise * G.mods.get('speed'), v = P.speed / lim; if (loop) loop.set?.({ pos: s.end, gain: .25 + .6 * clamp(v), rate: .8 + .4 * clamp(v) }); crackT -= dt; if (v > .92 && crackT < 0) { crackT = .16; G.audio.play('sheet-take', { pos: s.end, gain: .35 + .3 * clamp(v - .9), rate: 1.3 + rnd() * .3 }); } slipT = v > 1 ? slipT + dt : max(0, slipT - dt * 2); if (slipT > .5) { slip(s); return; } const reach = (G.input.touch?.active ? 6.5 : 5) + (big - 1) * 5; for (const h of horns) if (!h.by && s.t > .3 && crown(h, V).distanceTo(P.pos) < reach) { let_(s, h); return; } return; }
    if (s.st === 'drift') { const l = s.from.distanceTo(s.to), T = clamp(l / 11, 1.6, 4), f = clamp(s.t / T), u = smooth(0, 1, f); s.hand.lerpVectors(s.from, s.to, u); s.hand.y += sin(u * PI) * min(6, l * .18) + .5 * sin(t * 2.2 + s.k); cloth(s, dt); if (f >= 1) { s.st = 'fall'; s.horn = s.way; s.ft = 0; } return; }
    if (s.st === 'loose') { s.hand.y -= 1.1 * dt; if (s.t < .6) sheets.corner(s.k, s.hand); cloth(s, dt); if (s.t > 5) send(s, null); return; }
    if (s.st === 'fall') { s.ft += dt; cloth(s, dt); if (s.horn && !s.horn.covered && s.ft > FALL + .55) cover(s.horn); if (s.ft > 4.2) { s.st = s.horn ? 'on' : 'chair'; s.still = 0; } return; }
    s.still += dt; if (near && P.speed > 4 || s.st === 'on' && s.still < 1) cloth(s, dt); // it stirs when one goes by
  }
  function draw(dt) {
    const g = kk.glow, time = G.gfx.time, seen = body.show(c.pos, 44); sheets.show(c.pos, 46); sheets.dress(); sheets.flushed(); const near = c.pos.distanceTo(P.pos) < c.r + 40, h0 = held();
    for (const h of horns) { h.gone = damp(h.gone, h.covered ? 1 : 0, 1.4, dt); h.w = damp(h.w, h.covered ? 0 : 1, h.covered ? 1.1 : 9, dt); h.spin += dt * 3.4 * h.w; h.puff = damp(h.puff, 0, 2.6, dt); const b = h.k * PER, d = 1 + .035 * h.puff * kk.calm(); body.put(b + 1, local(h, V.set(0, 1.42, 0), V), Q.setFromAxisAngle(UP, h.yaw + h.spin), big); body.put(b + 4, h.pos, h.quat, S3.set(big * d, big, big * d)); for (const j of [0, 1, 2, 3, 4]) body.s[b + j].z = h.gone * .85; body.s[b + 4].y = .10 * (1 - h.gone) + .55 * h.puff; if (seen && h.gone < .97) { C.setRGB(...DYE[h.k]).lerp(GOLD, .25); G.gfx.addLight(V.copy(h.mouth).addScaledVector(h.ahead, 1.5), C, (46 + 150 * h.puff) * (1 - h.gone) * big, 24); } }
    for (const s of S) { const st = s.st, tk = TASSEL + s.k; V.copy(s.end); let sw = .22 * sin(time * 2 + s.k); if (st === 'held') sw += .4 * sin(time * 9); body.put(tk, V, Q.setFromEuler(E.set(sw, s.yaw, sw * .6)), big * (st === 'on' || st === 'fall' ? .9 : 1.05)); const callIt = !h0 && !sung && (st === 'chair' || st === 'loose'); body.s[tk].y = callIt ? .55 + .35 * sin(time * 3 + s.k) : .15; if (callIt && near) { V.y -= .7 * big; A.subVectors(G.gfx.camera.position, V).normalize(); const pu = (time * .7 + s.k * .33) % 1; K.hoop(V, A, 1.2 + 1.7 * pu, .035, GOLD, 1.5 * (1 - pu) * min(1, pu * 6)); K.hoop(V, A, 1.15, .035, GOLD, 1); g.put(kk.GLOW.soft, V, V, 1.5, GOLD, .25); G.gfx.addLight(V, GOLD, 24, 12); } }
    // over an open horn stands a ring, as wide as a sheet is, once there is a sheet to bring
    if (h0 && !sung) for (const h of horns) if (!h.by) { const o = open(P.pos) === h, y = (time * .8) % 1; crown(h, V); K.hoop(V, UP, 3.7 * big, .05, GOLD, o ? 1.9 : .8, { ticks: 28, turn: time * .3, empty: .3 }); V.y -= y * 2.6; K.hoop(V, UP, lerp(3.7, 2.6, y) * big, .04, GOLD, (o ? 1.4 : .6) * sin(y * PI)); }
  }
  const site = {
    kind: 'parlour', busy: false, progress: 0, horns, sheets: S, get held() { return held(); }, big,
    goal() { const s = held(); if (s) return crown(open(P.pos) || horns[0], AIM); const f = free(P.pos); if (f) return AIM.copy(f.end).setY(f.end.y - .6); return AIM.copy(c.pos); },
    text: () => held() ? 'Fly over a horn with the dust sheet' : 'Carry a dust sheet to a horn', shot: () => c.state !== 'asleep' ? STAY : over >= 0 ? SHUT : HORNS, instead: () => over >= 0 || c.state !== 'asleep' || held() ? null : free(P.pos)?.end || null,
    hit() { tell(); return 'nothing'; },
    update(dt) {
      if (dt <= 0) return; const d = P.pos.distanceTo(c.pos); if (d > 230) { body.mesh.visible = sheets.mesh.visible = false; return; } t += dt; const here = d < c.r + 16 && P.alive; if (here) { inT += dt; if (d < c.r + 5 && inT > .6) tell(); } site.busy = here && (n > 0 || !!held());
      // each says its phrase, one after the other
      if (d < 110) for (const h of horns) { if (h.covered) continue; h.t -= dt; if (h.t <= 0) { h.t += BEAT; h.puff = 1; G.audio.play('horn-song', { pos: h.mouth, gain: .85, rate: 2 ** (NOTE[h.k] / 12) }); G.hear.ring(h.mouth, house ? 34 : 12, NAMES[h.k], 40, 'horn'); const o = G.props.sets?.chimes?.[i]; if (o) o.jolt = max(o.jolt, .25); } }
      if (here && over < 0) { helpT -= dt; if (helpT <= 0) { helpT = NEXT; const s = free(c.pos), late = held(); if (s) { const h = open(s.end); if (h) send(s, h); } else if (late && late.t > 8) { const h = open(late.end); if (h) send(late, h); } } }
      if (!held() && P.alive && over < 0) { const reach = (G.input.touch?.active ? 6.5 : 4) + P.radius; for (const s of S) if ((s.st === 'chair' || s.st === 'loose' && s.t > .8) && s.end.distanceTo(P.pos) < reach + .8) { take(s); break; } }
      for (const s of S) move(s, dt); draw(dt); site.progress = n / 3; c.charge = n / 3 * .9; G.props.setChime?.(i, { charge: c.charge, state: 'asleep' });
      if (over >= 0 && (over += dt) > 2.3 && !sung) sing();
    },
    retry() { const s = held(); if (s) slip(s); },
    bot() { const f = K.foe(30), s = held(), g = site.goal(), far = g.distanceTo(P.pos); return { goal: g, peace: !f || !!s, only: !!s || !f, gentle: !!s && far < 14 }; },
    dispose() { if (gone) return; gone = true; hush(); K.drop(site); for (const m of marks) { m.alive = false; const k = G.targets.indexOf(m); if (k >= 0) G.targets.splice(k, 1); } body.give(); sheets.give(); }
  }, AIM = v3();
  function tell() { if (told) return; told = 1; K.say('They will not stop playing', 'Take a dust sheet by its corner and fly over a horn.', 'info', 6.5); }
  function sing() { sung = true; site.progress = undefined; c.charge = 1; K.after(site, 3600, (f, dt) => { if (gone || dt <= 0) return; if (c.pos.distanceTo(G.gfx.camera.position) > 200) { body.mesh.visible = sheets.mesh.visible = false; return; } for (const s of S) move(s, dt); draw(dt); }); D.sing(i, { still: true }); }
  draw(.016); return site;
}
