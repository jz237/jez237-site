// Second natures of the burning glass (FROM GLASS TO GLASS) and of the silhouette (SHADOW PLAY), the last part of tempers.js.
// From glass to glass: a second lens hung within 14 m of the point where the first one burns takes that light, and throws it to where you looked when you hung it. The first burns nothing meanwhile: it is one heat, moved.
// Shadow play: look at a shadow you have nailed and hold the heavy fire. It goes along the wall to where you look, and its owner goes with it: 4 seconds in all for each nail. Led into another machine, both take a blow.
// They work from outside: kit.ext.burningglass and kit.ext.silhouette are the weapons (arms-night-glass.js, arms-night-shade.js), T.on(id) is true while the pilot has the second nature and has not put it to sleep.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../core/noise.js';
import { fair, FIRE as OPEN, spare } from './signs.js';
import { strands, ST } from './arms-far.js';
const TAU = Math.PI * 2, rnd = Math.random, v3 = () => new THREE.Vector3(), col = (r, g, b) => new THREE.Color(r, g, b), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const A = v3(), B = v3(), C = v3(), D = v3(), M = v3(), N = v3(), S = v3(), U = v3(), V = v3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), WARM = col(1, .90, .66), FIRE = col(1, .46, .12), HALO = col(1, .30, .05), INK = col(.10, .10, .16);
const NEAR = 14, FAR = 30, LIFE = 20, R = 1.5, HEAT = [0, 60, 34, 28], FULL = 2.5, HALF = 4, NUDGE = 9 * Math.PI / 180; // HEAT, FULL and HALF are those of the first glass
const LEAD = 12, SPAN = 4, REACH = 110, CRASH = 40, WIDE = 1.15;
const foe = t => t.alive && !t.friend && !t.ghost && (t.boss || t.T);

export function create(kit, T) {
  const { G, P, W, gfx, ext, GLOW, glow, spark, strike } = kit, world = G.world, snd = (n, o) => G.audio.play(n, o), strand = strands(kit, 150), pool = n => kit.pools.find(p => p.mesh?.material?.name === n);

  // ================================================================ FROM GLASS TO GLASS
  const lens = ext.burningglass, LC = kit.def('burningglass').color, rel = { on: false, pos: v3(), way: v3().set(0, 0, 1), look: v3().set(0, 0, 1), at: v3(), n: v3(), age: 0, fold: 0, hot: 0, foc: FAR, tick: 0, spin: 0, flash: 0, from: null, line: v3().set(9e3, 0, 0), lit: false, wall: false, front: 1 }; let loop = null;
  // What the first lens is told to look at while its light goes on: a target that is nobody's, there only while the weapon takes its step
  const eye = { pos: rel.pos, vel: v3(), radius: .3, alive: true, T: {}, says: OPEN, kind: 'lens', minor: true, hit: () => 'absorb' }, day = { a: v3(), dir: v3(), r0: 3, r1: 3, len: 60 };
  // Would a lens hung now take the light of the one that hangs? Its place, or null. A quick press sends it to the point by itself when the eye goes past it
  function catches() {
    if (G.demo || !T.on('burningglass')) return null; const s = lens.tell, L = s.hung; if (!L || !s.held || L.hot < .3 || L.go) return null; const p = A.copy(P.pos).addScaledVector(P.fwd, s.d); if (p.distanceTo(L.at) > NEAR) { const t = B.subVectors(L.at, P.pos).dot(P.fwd); if (t < 3 || t > 60) return null; p.copy(P.pos).addScaledVector(P.fwd, t); if (p.distanceTo(L.at) > 6) return null; }
    B.subVectors(p, L.pos); const d = B.length(); if (d < 2.6) return null; if (d > NEAR - .6) p.copy(L.pos).addScaledVector(B, (NEAR - .6) / d); const free = world.sd(p.x, p.y, p.z); if (free < R) { world.normal(p, N); p.addScaledVector(N, R + .3 - free); } return world.clear(L.pos, p, .1) ? p : null;
  }
  function relay(p) {
    const L = lens.tell.hung, pay = Math.min(P.light, 18 * G.mods.get('cost')); P.light = Math.max(0, P.light - pay); lens.cancel(); if (rel.on) spark(GLOW.ring, rel.pos, LC, 2.4, .35, .7); rel.on = true; rel.fold = 0; rel.age = 0; rel.hot = 0; rel.lit = false; rel.pos.copy(p); rel.look.copy(P.fwd); rel.way.copy(P.fwd); rel.n.copy(P.fwd); rel.foc = FAR; rel.from = L; rel.flash = 1; rel.line.set(9e3, 0, 0); L.age = Math.min(L.age, .3); const s = G.director.stats; if (s) s.shots++;
    snd('lens-hang', { pos: rel.pos, gain: 1, rate: 1.19 }); snd('glass-relay', { pos: rel.pos, gain: .9 }); spark(GLOW.ring, rel.pos, LC, 3.4, .4, 1); P.recoil = Math.min(1, P.recoil + .2);
  }
  const end = () => { if (rel.on && !rel.fold) { rel.fold = 1e-3; snd('glass-turn', { pos: rel.pos, gain: .6, rate: 1.25 }); } };
  const release0 = lens.release, step0 = lens.step; lens.release = function (dt) { const p = catches(); if (p) relay(p); else release0.call(this, dt); };
  lens.step = function (dt) {
    // The sun of the open is a shaft of day for whatever hangs in it
    const shafts = G.rooms?.shafts, L0 = lens.tell.hung, out = G.open?.on && Array.isArray(shafts); if (out) { const p = L0 ? L0.pos : A.copy(P.pos).addScaledVector(P.fwd, Math.max(4, lens.tell.d)); if (G.open.night < .5 && G.open.sunAt(p) > .5) { day.dir.copy(G.open.sun).negate(); day.a.copy(p).addScaledVector(day.dir, -30); shafts.push(day); } }
    const L = rel.on && !rel.fold && rel.from?.on && !rel.from.fold ? rel.from : null; if (L) { L.goal?.subVectors(rel.pos, L.pos).normalize(); L.way.subVectors(rel.pos, L.pos).normalize(); if (rel.lit) L.tick = 1; G.targets.push(eye); } step0.call(this, dt); if (L) { const i = G.targets.lastIndexOf(eye); if (i >= 0) G.targets.splice(i, 1); } if (out) { const i = shafts.indexOf(day); if (i >= 0) shafts.splice(i, 1); }
  };
  // The first thing along the way, 30 m at most
  function first() {
    let far = FAR, on = null; const w = world.raycast(rel.pos, rel.way, FAR, .05); if (w >= 0) far = w; const q = kit.props(rel.pos, rel.way, far, .2, 1.5); if (q.d >= 0) far = Math.min(far, q.d); const wall = w >= 0 || q.d >= 0; for (const t of G.targets) { if (!foe(t)) continue; C.subVectors(t.pos, rel.pos); const b = C.dot(rel.way); if (b < .5 || b - t.radius > far) continue; if (Math.sqrt(Math.max(0, C.lengthSq() - b * b)) < t.radius * .6 + 1.4) { far = Math.max(1.2, b - t.radius * .55); on = t; } } rel.wall = wall && !on; rel.front = on ? on.radius * .55 + 1.1 : 1; return far;
  }
  function burn(per, dt) {
    const p = rel.at; if (rnd() < dt * 16) G.fx.smoke(p, A.set(0, 1.6, 0), .55, 1.1, null); if ((rel.tick -= dt) > 0) return; rel.tick += 1 / 12; for (let i = G.targets.length - 1; i >= 0; i--) { const t = G.targets[i]; if (!t || !t.alive || t.friend || t.ghost) continue; const d = t.pos.distanceTo(p) - t.radius; if (d > HALF || spare(t)) continue; const k = (d <= FULL ? 1 : .5) * (t.type === 'gong' ? .12 : 1); if (t.fwd && !t.boss) D.crossVectors(t.fwd, Math.abs(t.fwd.y) < .9 ? Y : X).normalize().addScaledVector(t.fwd, .10).normalize(); else D.copy(rel.way); B.subVectors(p, t.pos).setLength(Math.min(t.radius * .9, B.length() || 1)).add(t.pos); strike(t, per / 12 * k, B, D, 'lens', true); if (foe(t) && rnd() < .6) G.fx.sparks(B, N.copy(rel.way).negate(), 3, { color: FIRE, speed: 9, spread: 1, life: .5, size: .045 }); }
    if (rel.wall) { if (p.distanceToSquared(rel.line) > .5) { rel.line.copy(p); kit.scorch(p, .8, .45); } if (rnd() < .5) { world.normal(p, N); G.fx.sparks(p, N, 2, { color: FIRE, speed: 6, spread: .9, life: .5, size: .04 }); } }
  }
  function stepRelay(dt) {
    if (rel.on && !rel.fold) {
      const L = rel.from; rel.age += dt; if (rel.age > LIFE || !T.on('burningglass')) end(); else if (!L?.on || L.fold) { const n = lens.tell.hung; /* the oldest is gone: is the new one near enough to feed it? */ if (n && n !== L && n.age < .5 && n.pos.distanceTo(rel.pos) < NEAR && world.clear(n.pos, rel.pos, .1)) rel.from = n; else if (!n || n.age > .1) end(); }
    }
    if (loop && !(rel.on && rel.hot > .3)) { loop.stop?.(.3); loop = null; } if (!rel.on) return; let k = smooth(0, .15, rel.age); const calm = kit.calm(); if (rel.fold) { rel.fold += dt; const u = rel.fold / .45; if (u >= 1) { rel.on = false; return; } k = 1 - u * u; }
    const L = rel.from; rel.lit = !rel.fold && L.on && !L.fold && L.kind > 0 && L.hot > .3 && L.at.distanceTo(rel.pos) < 2; rel.hot = damp(rel.hot, rel.lit ? 1 : 0, rel.lit ? 6 : 9, dt); rel.flash = damp(rel.flash, 0, 5, dt); rel.spin += dt * .1;
    if (rel.lit) { S.copy(rel.look); let b = NUDGE; for (const t of G.targets) { if (!foe(t) || !fair(t)) continue; C.subVectors(t.pos, rel.pos); const d = C.length(); if (d > FAR + t.radius || d < 1) continue; const an = Math.acos(clamp(C.dot(rel.look) / d, -1, 1)); if (an < b && world.clear(rel.pos, t.pos, .1)) { b = an; S.copy(C).divideScalar(d); } } rel.way.lerp(S, 1 - Math.exp(-6 * dt)).normalize(); rel.foc = damp(rel.foc, first(), 16, dt); }
    rel.at.copy(rel.pos).addScaledVector(rel.way, rel.foc); rel.n.lerp(rel.way, 1 - Math.exp(-7 * dt)).normalize(); if (dt > 0 && rel.lit) { burn(HEAT[L.kind] * rel.hot, dt); kit.eachBolt(b => { if (b.bent !== 1) return; A.subVectors(rel.pos, b.pos); const s = A.dot(b.dir), st = b.speed * dt; if (s > st || s < -st || A.lengthSq() - s * s > R * R) return; b.bent = 2; b.pos.addScaledVector(b.dir, s); b.dir.subVectors(rel.at, b.pos).normalize(); rel.flash = Math.min(1, rel.flash + .25); spark(GLOW.star, b.pos, LC, 1.5, .10, .8); }); }
    // drawn as the first one is: hoop, glass, the cone and the white point
    const pane = pool('burning-glass'); if (!pane) return; const left = LIFE - rel.age, r = R * (.25 + .75 * k), h = rel.hot; if (left < 4) k *= .72 + .28 * Math.cos(left * TAU * 2); Q.setFromUnitVectors(Z, rel.n).multiply(Q2.setFromAxisAngle(Z, rel.spin)); kit.pools[kit.pools.indexOf(pane) - 1]?.put(rel.pos, Q, r, LC, /* the hoop of the first glass: its pool stands before that of its panes */ (.5 + 1.1 * h + rel.flash * .8 * calm) * k); gfx.addLight(rel.pos, WARM, (10 + 16 * h) * k, 13); pane.put(3, rel.pos, rel.pos, r * 1.72, LC, k, h, 1); pane.put(0, rel.pos, rel.n, r, LC, k, h, rel.flash * calm); if (h < .02) return;
    pane.put(1, rel.pos, rel.at, r * .97, LC, h * k * 1.6); U.crossVectors(rel.way, Math.abs(rel.way.y) < .9 ? Y : X).normalize(); V.crossVectors(rel.way, U); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .5 + rel.spin; M.copy(rel.pos).addScaledVector(U, Math.cos(a) * r * .95).addScaledVector(V, Math.sin(a) * r * .95); pane.put(2, rel.at, M, .045, LC, 2.6 * h * k); }
    const f = .88 + .12 * Math.sin(gfx.time * 29 + 2); B.copy(rel.at).addScaledVector(rel.way, -rel.front); pane.put(3, B, B, Math.max(2.3, Math.min(4, B.distanceTo(gfx.camera.position) * .105)), LC, h * k * f); glow.put(GLOW.soft, B, B, 4, HALO, 1.6 * h * k * f); glow.put(GLOW.soft, B, B, 1, WARM, 6 * h * k * f); glow.put(GLOW.star, B, B, 4.6, FIRE, 3 * h * k * f * (calm < 1 ? .5 : 1), 0, .3); gfx.addLight(A.copy(rel.at).addScaledVector(rel.way, -.8), WARM, 62 * h * k * f, 17, true);
    if (h > .3 && !loop) loop = G.audio.loop?.('lens-burn', { pos: rel.at, gain: .01, rate: 1.12 }) || null; loop?.set?.({ pos: rel.at, gain: .75 * h });
  }

  // ================================================================ SHADOW PLAY
  const play = ext.silhouette, SC = kit.def('silhouette').color, spent = new Map() /* shadow -> { age, led, met } */, on = { s: null, wait: false, t: 0, tone: null }, held = () => !G.demo && G.input.held('alt'), NP = 34, pp = new Float32Array(NP * 3), pu = new Float32Array(NP), pk = new Float32Array(NP);
  const purse = s => { let q = spent.get(s); if (!q || s.age < q.age - .01) spent.set(s, q = { age: 0, led: 0, met: new Set(), swayed: false }); q.age = s.age; return q; };
  // The nailed shadow under the sights, with some time left on it
  function under() {
    let best = null, bd = REACH; for (const s of play.tell.shades) { if (purse(s).led >= SPAN) continue; const k = P.fwd.dot(s.n); let t = k < -.03 ? A.subVectors(s.c, P.pos).dot(s.n) / k : -1; if (t < 0) { t = A.subVectors(s.c, P.pos).dot(P.fwd); if (t < 1) continue; } if (t > bd) continue; B.copy(P.pos).addScaledVector(P.fwd, t); if (B.distanceTo(s.c) > s.R * WIDE + t * .012 || !world.clear(P.pos, M.copy(s.c).addScaledVector(s.n, 1), .1)) continue; bd = t; best = s; } if (!best) return null; const t = W.aimTarget; return t && t !== best.tg && t !== best.t && t.alive && !/^prop|crystal/.test(t.kind || '') && t.pos.distanceTo(P.pos) < bd - 2 ? null /* a machine stands before it: that one gets the nail */ : best;
  }
  play.ready = () => { if (G.demo || !T.on('silhouette')) return true; if (on.s || on.wait) return false; const s = under(); if (!s) return true; on.s = s; on.t = 0; snd('shade-nail', { pos: s.c, gain: .6, rate: .7 }); spark(GLOW.ring, s.c, SC, s.R * 1.2, .35, .7 * kit.calm()); return false; };
  const heavy = t => (t.T?.mass || 0) >= 4 || (t.max || t.T?.hp || 0) >= 130;
  function lead(dt) {
    if (on.wait && !held()) on.wait = false; const s = on.s; if (!s) { quiet(); return; } const q = purse(s), t = s.t; if (!s.on || s.end || !t?.alive || !held() || !P.alive || q.led >= SPAN || !T.on('silhouette')) { on.s = null; on.wait = held(); snd('shade-strike', { pos: s.c, gain: .5, rate: .7 }); quiet(); return; }
    if (!(dt > 0)) return; q.led += dt; on.t += dt; const hang = t.boss || t.fixed || t.T?.stands, sp = LEAD * (hang ? .5 : heavy(t) ? .5 : 1); if (t.boss) { if (!q.swayed && on.t > .25) { q.swayed = true; t.falter?.(1); snd('shade-strike', { pos: t.pos, gain: 1, rate: .6 }); } } else { const h = kit.hold(t); h.stun = Math.max(h.stun, .12); G.enemies.release?.(t); }
    // where the pilot looks, on the wall
    const h = world.raycast(P.pos, P.fwd, REACH + 20, 0); if (h > 0) C.copy(P.pos).addScaledVector(P.fwd, h); else C.copy(P.pos).addScaledVector(P.fwd, s.c.distanceTo(P.pos)); D.subVectors(C, s.c); D.addScaledVector(s.n, -D.dot(s.n)); const d = D.length(); U.set(0, 0, 0); if (d > .15) {
      D.multiplyScalar(Math.min(1, sp * dt / d)); A.copy(s.c).add(D).addScaledVector(s.n, 3.5); const back = V.copy(s.n).negate(), g = world.sd(A.x, A.y, A.z) > .05 ? world.raycast(A, back, 9, 0) : -1; if (g >= 0) { A.addScaledVector(back, g); U.subVectors(A, s.c); if (U.length() > sp * dt * 2.5 + .05) U.setLength(sp * dt * 2.5); s.c.add(U); world.normal(s.c, N); s.n.lerp(N, 1 - Math.exp(-7 * dt)).normalize(); } }
    if (s.d.dot(s.n) > -.35) s.d.addScaledVector(s.n, -1.6 * dt).normalize(); s.hit = Math.max(s.hit, .22); const S0 = s.tg.radius, h0 = Math.min(1.1, s.R * .35); s.tg.pos.copy(s.c).addScaledVector(s.n, h0 - S0);
    // and its owner goes the same way
    if (hang) { if (!t.boss && t.quat && t.fwd && !t.T?.stands && U.lengthSq() > 1e-6) { const a = V.crossVectors(t.fwd, U).y > 0 ? 1.1 : -1.1; t.quat.premultiply(Q.setFromAxisAngle(Y, a * dt)); t.fwd.applyQuaternion(Q); } }
    else if (U.lengthSq() > 1e-8) { const r = Math.max(.6, t.radius * .82); t.pos.add(U); if (world.sd(t.pos.x, t.pos.y, t.pos.z) < r) world.collide(t.pos, r, N); if (!t.T?.speed || t.vel) t.vel?.copy(U).multiplyScalar(.35 / dt); bump(t, q); }
    draw(s, t, 1 - q.led / SPAN); on.tone ||= G.audio.loop?.('string-pay', { pos: s.c, gain: 0, rate: .7 }) || null; on.tone?.set?.({ pos: s.c, gain: .5, rate: .62 + .5 * (q.led / SPAN) });
  }
  const quiet = () => { on.tone?.stop?.(.15); on.tone = null; };
  // One machine led into another: forty for each, once for each pair and nail
  function bump(t, q) {
    for (const o of G.targets) { if (o === t || !foe(o) || spare(o) || q.met.has(o)) continue; const d = o.pos.distanceTo(t.pos); if (d > (o.radius + t.radius) * 1.05 + .5) continue; q.met.add(o); D.subVectors(o.pos, t.pos).multiplyScalar(1 / Math.max(d, .01)); M.copy(t.pos).lerp(o.pos, .5); strike(o, CRASH * (o.boss ? .5 : 1), M, D, 'shade'); if (o.vel && !o.boss) o.vel.addScaledVector(D, 9); if (t.alive) { D.negate(); strike(t, CRASH, M, D, 'shade'); } snd('shade-strike', { pos: M, gain: 1, rate: .8 }); snd('hit', { pos: M, gain: .8, rate: .6 }); spark(GLOW.star, M, SC, 5, .2, 1.1 * kit.calm()); G.fx.sparks(M, null, 18, { color: SC, speed: 17, spread: 1, life: .6, size: .05 }); gfx.shock(M, 10, .02 * kit.calm(), .3); return; }
  }
  // A black thread from the nose to the shadow, another from the shadow to its owner, and round the shadow as much of a ring as there is time left
  function line(a, b, sag, w, c, heat) { const n = 20, L = a.distanceTo(b); for (let i = 0; i < n; i++) { const f = i / (n - 1); M.lerpVectors(a, b, f); M.y -= sag * 4 * f * (1 - f); M.toArray(pp, i * 3); pu[i] = f * L; pk[i] = 1; } strand.run(pp, pu, pk, n, false, w, c, ST.cord, heat, 3, .1); }
  function draw(s, t, left) {
    A.copy(P.pos).addScaledVector(P.right, -.92).addScaledVector(P.up, -.36).addScaledVector(P.fwd, 1.5); B.copy(s.c).addScaledVector(s.n, .25); line(A, B, .5 + .02 * A.distanceTo(B), .05, SC, .3); line(B, t.pos, 0, .035, SC, .1); U.crossVectors(s.n, Math.abs(s.n.y) < .9 ? Y : X).normalize(); V.crossVectors(s.n, U); const r = s.R * 1.06, n = Math.max(3, Math.round(NP * left)); for (let i = 0; i < n; i++) { const a = i / (n - 1) * TAU * left; M.copy(s.c).addScaledVector(U, Math.sin(a) * r).addScaledVector(V, Math.cos(a) * r).addScaledVector(s.n, .35).toArray(pp, i * 3); pu[i] = a * r; pk[i] = 1; } strand.run(pp, pu, pk, n, false, .09, SC, ST.thread, .6, 5, 0); gfx.addLight(M.copy(s.c).addScaledVector(s.n, 1.6), SC, 24, 12);
  }
  const ret0 = play.reticle; play.reticle = pen => { const r = ret0.call(play, pen); if (T.on('silhouette') && !G.demo && (on.s || under())) { const { x, y, K } = pen, g = pen.gap + 26 * K; for (const a of [-1, 1]) { pen.seg(x + a * g, y - 5 * K, x + a * (g + 6 * K), y); pen.stroke(pen.color, 1.6, on.s ? 1 : .7); pen.seg(x + a * (g + 6 * K), y, x + a * g, y + 5 * K); pen.stroke(pen.color, 1.6, on.s ? 1 : .7); } } return r; }; // two small arrows: it will go along

  const clear = () => { rel.on = false; rel.fold = 0; rel.from = null; rel.hot = 0; loop?.stop?.(.1); loop = null; on.s = null; on.wait = false; quiet(); spent.clear(); };
  void lerp; void INK; return { step(dt) { stepRelay(dt); lead(dt); }, clear, live: { relay: rel, lead: on, led: s => purse(s).led } };
}
