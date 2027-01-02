// The Pendle (hollow X): three moons of black pearl hung round an empty middle with a flame in it. It draws them in, lets one go, and the moon flies a wide curve and comes home.
// The curve is laid down before the moon flies and can be seen, so it can be answered: slip inside it, shoot the moon off its thread, or strike the flame while the moon is away.
// `systems` moves the moons (a moon in the air does not care what its owner is doing) and what has come loose, which bursts among the choir.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../core/noise.js';
import { LOOSE } from './signs-choir.js'; import { FIRE } from './signs-say.js';
const vec = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), V = vec(), W = vec(), N = vec(), A = vec(), B = vec(), D = vec(), H = vec(), T0 = vec(), Q = new THREE.Quaternion(), UP = vec(0, 1, 0), TAU = Math.PI * 2;
const PALE = new THREE.Color(.80, .74, 1), GOLD = new THREE.Color(1, .72, .32), HOT = new THREE.Color(1, .30, .22), SPEED = [24, 31, 36], LEAD = [.35, .85, 1], N1 = 72, RAW = 168, SIZE = .58, HP = 15, HOME = 40 /* what a moon takes that hangs at home */, REGROW = 6.5;
const LINE = { seed: .8 };
const go = (e, s) => { e.state = s; e.t = 0; e.n = 0; };
const once = new Set(), teach = (C, id, text, sub) => { if (once.has(id) || C.G.demo || C.G.state !== 'play') return; once.add(id); C.G.events.emit('toast', { text, sub, tone: 'good', time: 5 }); };
const lost = (C, o) => { o.alive = false; const i = C.G.targets.indexOf(o); if (i >= 0) C.G.targets.splice(i, 1); };
const body = (col, scale, seed, elite) => ({ type: 'pendle-moon', col, scale, seed, elite, pos: vec(), quat: new THREE.Quaternion(), vel: vec(), pop: 1, a: { open: 0, charge: 0, spin: 0, clock: seed * 30, flash: 0, crack: 0, swx: 0, swz: 0, apart: 0, form: 1, dim: 0 } });

export const TYPES = {
  pendle: { size: 1.32, r: 1.7, hp: 64, speed: 17, acc: 26, turn: 3, mass: 1.5, wake: 92, score: 260, cost: 2.6, token: 1, cool: 2.3, color: [1, .74, .36], cap: 10, pitch: .9, lamp: 6, heat: .1, spawn: hangMoons, struck: hitPendle, pose: posePendle, glow: glowPendle },
  'pendle-moon': { size: 1, r: 1, hp: 1, score: 0, cost: 99, part: true, color: [1, .74, .36], cap: 34 }
};

// ================================================================ its moons
// q.state: home (on its thread) | out (on the curve) | back (straight home, after a knock) | gone (growing again)
function hangMoons(e, C) {
  C.pendles ||= []; e.moons = [0, 1, 2].map(i => { const q = { e, i, b: body(e.col, SIZE * e.scale, (e.seed * 7 + i * .31) % 1, e.elite), state: 'home', hp: HP, sat: HOME * (e.elite ? 1.8 : 1), t0: 0, s: 0, len: 0, path: new Float32Array(N1 * 3), from: vec(), off: vec(), kick: vec(), was: vec(), swing: vec(), hit: false, trail: null };
    q.b.pos.copy(e.pos); q.t = { pos: q.b.pos, vel: q.b.vel, radius: SIZE * e.scale * 1.3, alive: true, kind: 'prop', prop: true, name: 'pendle-moon', says: FIRE, hit: (n, pt, dir, kind) => hitMoon(q, C, n, pt, dir, kind), push: v => { if (q.state === 'out' || q.state === 'back') { q.kick.addScaledVector(v, .5); if (v.length() > 20) loosen(q, C, V.copy(v).normalize()); } } }; C.G.targets.push(q.t); return q; });
  e.reel = 1; e.whirl = 0; e.thrown = null; e.sent = 0; C.pendles.push(e);
}
const tip = (e, i, out) => { const a = -(e.a.spin + i * TAU / 3); return out.set(Math.cos(a) * 1.12, .66, Math.sin(a) * 1.12).multiplyScalar(e.scale).applyQuaternion(e.quat).add(e.pos); };
// Where a moon hangs: under the end of its arm when it is still, flung out when it turns, close about the flame when it is reeled in
const seat = (e, i, out) => { const a = -(e.a.spin + i * TAU / 3 - .10), fling = clamp(e.whirl / 5), r = lerp(1.45, lerp(1.75, 2.75, fling), e.reel), y = lerp(.02, lerp(-1.25, -.05, fling), e.reel) + .10 * Math.sin(e.a.clock * 1.1 + i * 2.1); return out.set(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(e.scale).applyQuaternion(e.quat).add(e.pos); };
const abroad = e => { for (const q of e.moons) if (q.state === 'out' || q.state === 'back') return true; return false; };
function setOut(q, on) { q.t.kind = on ? 'pendle-moon' : 'prop'; q.t.prop = !on; }
function endTrail(q) { q.trail?.end(); q.trail = null; }

// ---- laying the curve ---- control points in P, then even steps along a smooth line through them
const pts = Array.from({ length: 9 }, () => vec()), raw = new Float32Array(RAW * 3), dist = new Float32Array(RAW), best = new Float32Array(N1 * 3); let np = 0;
const put = v => pts[np++].copy(v);
function weave(q, C) { // returns how many places on it are blocked, or 99 when the way out to the ship is
  const w = C.G.world, n = np - 1; for (let k = 0; k < RAW; k++) { const t = k / (RAW - 1) * n, i = Math.min(n - 1, Math.floor(t)), f = t - i, a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(n, i + 2)]; for (const [o, x] of XYZ) raw[k * 3 + o] = .5 * (2 * b[x] + (c[x] - a[x]) * f + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * f * f + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * f * f * f); dist[k] = k ? dist[k - 1] + Math.hypot(raw[k * 3] - raw[k * 3 - 3], raw[k * 3 + 1] - raw[k * 3 - 2], raw[k * 3 + 2] - raw[k * 3 - 1]) : 0; }
  const L = dist[RAW - 1]; let j = 0, bad = 0, near = 1e9, at = 0; for (let k = 0; k < N1; k++) { const s = k / (N1 - 1) * L; while (j < RAW - 2 && dist[j + 1] < s) j++; const f = clamp((s - dist[j]) / Math.max(1e-4, dist[j + 1] - dist[j])); for (let o = 0; o < 3; o++) q.path[k * 3 + o] = lerp(raw[j * 3 + o], raw[j * 3 + 3 + o], f); }
  for (let k = 0; k < N1; k++) { const d = Math.hypot(q.path[k * 3] - T0.x, q.path[k * 3 + 1] - T0.y, q.path[k * 3 + 2] - T0.z); if (d < near) { near = d; at = k; } } for (let k = 3; k < N1 - 2; k++) if (w.air(q.path[k * 3], q.path[k * 3 + 1], q.path[k * 3 + 2]) < .95) { if (k <= at) return 99; bad++; } q.len = L; return bad;
}
const XYZ = [[0, 'x'], [1, 'y'], [2, 'z']];
// The twist's moons, when this hollow has any awake, bend the way home round themselves; anywhere else the pendle throws in a loop round its own flame
function lay(q, C) {
  const e = q.e, P = C.P, h = q.b.pos, sp = SPEED[C.diff]; T0.copy(P.pos); let d = T0.distanceTo(h); if (d < 6 || d > 74) return false; T0.addScaledVector(P.vel, Math.min(1.6, d / sp) * LEAD[C.diff]); D.subVectors(T0, h); d = D.length(); if (d < 4) { T0.copy(P.pos); D.subVectors(T0, h); d = D.length(); } D.divideScalar(d); let least = 99, len = 0; const keep = b => { if (b < least) { least = b; len = q.len; best.set(q.path); q.anchor = null; return true; } return false; };
  const tw = C.G.twists?.current; if (tw?.moons && (tw.awake ?? 1) > .5) for (const m of tw.moons) {
    const a = A.subVectors(T0, m.pos), da = a.length(); if (da > m.R + 34 || da < m.R + 2 || m.pos.distanceTo(e.pos) > 96) continue; a.divideScalar(da); B.subVectors(h, m.pos).normalize(); N.crossVectors(a, B); if (N.lengthSq() < .02) N.set(0, 1, 0); N.normalize(); const all = a.angleTo(B) - TAU; np = 0; put(h); put(T0); for (const f of [.26, .5, .74]) { V.copy(a).applyAxisAngle(N, all * f).multiplyScalar(m.R + 4.2).add(m.pos); put(V); } put(h); if (keep(weave(q, C))) q.anchor = m; if (least === 0) break; }
  const s0 = C.rnd() * TAU; A.crossVectors(D, UP); if (A.lengthSq() < .04) A.set(1, 0, 0); A.normalize(); B.crossVectors(A, D).normalize(); for (let i = 0; i < 9 && least > 0; i++) { // round itself: try leaning the loop every way, then make it narrower
    const w = clamp(d * .46, 8, 17) * [1, .7, .45][Math.floor(i / 3)], t = s0 + i * 2.2; N.copy(A).multiplyScalar(Math.cos(t)).addScaledVector(B, Math.sin(t) * .8).normalize(); np = 0; put(h); put(V.lerpVectors(h, T0, .5).addScaledVector(N, -w * .22)); put(T0); put(V.copy(T0).addScaledVector(D, w * .60).addScaledVector(N, w * .62)); put(V.lerpVectors(T0, h, .30).addScaledVector(N, w * 1.22)); put(V.lerpVectors(T0, h, .74).addScaledVector(N, w * .80)); put(h); keep(weave(q, C)); }
  if (least > 5) return false; q.path.set(best); q.len = len; q.from.copy(h); return true;
}
const place = (q, s, out) => { const x = clamp(s / q.len) * (N1 - 1), i = Math.min(N1 - 2, Math.floor(x)), f = x - i, a = q.path; return out.set(lerp(a[i * 3], a[i * 3 + 3], f), lerp(a[i * 3 + 1], a[i * 3 + 4], f), lerp(a[i * 3 + 2], a[i * 3 + 5], f)); };
function send(q, C) {
  const e = q.e, G = C.G; q.state = 'out'; q.s = 0; q.hit = false; q.hp = HP * (e.elite ? 1.8 : 1); q.off.set(0, 0, 0); q.kick.set(0, 0, 0); q.b.a.crack = 0; setOut(q, true); q.t.alive = true; endTrail(q); q.trail = G.fx.trail(e.col, .62, 24, .8); e.flare = 1; e.sent++; C.snd('pendle-throw', q.b, 1, 1 / Math.sqrt(e.scale)); G.fx.ring(q.b.pos, D.subVectors(C.P.pos, q.b.pos).normalize(), e.col, 4, .35); e.vel.addScaledVector(D, -6);
}
function hitMoon(q, C, n, pt, dir, kind) {
  const G = C.G; if (!q.t.alive || !(n > 0)) return 'absorb'; q.b.a.flash = G.save.settings.reducedFlash ? .3 : 1; if (dir) q.swing.addScaledVector(V.copy(dir).normalize(), 3.5); C.wake(q.e, true);
  if (q.state !== 'out' && q.state !== 'back') { // at home it can be shot off as well, it only takes longer
    q.sat -= n; q.b.a.crack = clamp(1 - q.sat / (HOME * (q.e.elite ? 1.8 : 1))); if (q.sat <= 0) { loosen(q, C, V.copy(dir || UP).normalize()); G.director.addScore?.(30, q.b.pos, 'Off its thread'); return 'dead'; } if (C.time > (q.snd || 0)) { q.snd = C.time + .1; C.snd('hit', q.b, .6, .7); if (pt) G.fx.sparks(pt, N.copy(dir || UP).negate(), 5, { color: GOLD, speed: 12, spread: .7, life: .4, size: .05 }); } return 'hurt'; }
  q.hp -= kind === 'tether' ? 999 : n; q.b.a.crack = clamp(1 - q.hp / HP); if (q.hp > 0) { if (C.time > (q.snd || 0)) { q.snd = C.time + .08; C.snd('hit', q.b, .8, .8); } return 'hurt'; }
  if (kind === 'tether') V.subVectors(C.P.pos, q.b.pos).normalize().multiplyScalar(1.6); else V.copy(dir || UP).normalize(); loosen(q, C, V, true); return 'dead';
}
// Off its thread: it falls, rolls, and goes off among whatever it meets
function loosen(q, C, dir, scored) {
  if (q.state === 'gone') return; const e = q.e, G = C.G, away = q.state !== 'home'; lost(C, q.t); setOut(q, false); endTrail(q); q.state = 'gone'; q.t0 = 0; const b = body(q.b.col, q.b.scale, q.b.seed, q.b.elite), L = { b, vel: b.vel, t: 0, fuse: 3.3, ax: vec(C.rnd() - .5, C.rnd() - .5, C.rnd() - .5).normalize(), sp: 7, owner: e, hits: 0 }; b.pos.copy(q.b.pos); b.quat.copy(q.b.quat); b.vel.copy(q.b.vel).multiplyScalar(.30).addScaledVector(dir, 11); b.vel.y += 3; b.a.crack = .5;
  L.t0 = { pos: b.pos, vel: b.vel, radius: b.scale * 1.4, alive: true, kind: 'prop', prop: true, name: 'pendle-moon', says: LOOSE, push: v => b.vel.addScaledVector(v, .8), hit: (n, pt, d) => { if (!L.t0.alive) return 'absorb'; b.a.flash = .8; if (d) b.vel.addScaledVector(V.copy(d).normalize(), Math.min(24, 7 + n * .7)); C.snd('armor', b, .6, 1.1); if (++L.hits > 8 || n > 24) L.fuse = Math.min(L.fuse, .08); return 'worked'; } }; G.targets.push(L.t0); C.fallenMoons.push(L);
  G.fx.sparks(b.pos, UP, 18, { color: GOLD, speed: 15, spread: 1, life: .7, size: .05 }); C.snd('pendle-cut', b, 1); if (away && e.alive && scored) { e.a.flash = 1; if (e.state === 'act' && !abroad(e)) { C.rest(e); e.cool += .8; } G.director.addScore?.(60, b.pos, 'Off its thread'); teach(C, 'loose', 'The moon is loose', 'It bursts among the choir. Shoot it to send it rolling.'); }
}
function goOff(L, C, i) {
  const G = C.G, p = L.b.pos, R = 9.5; lost(C, L.t0); C.fallenMoons.splice(i, 1); G.fx.explode(p, { size: 4.6, color: PALE, heat: .35, smoke: .35, debris: 5, light: .9, shock: .8, shake: false }); G.fx.shards(p, 16, PALE, 14); G.fx.ring(p, null, GOLD, 9, .5); C.snd('explode-s', L.b, 1, .85); const d0 = p.distanceTo(C.P.pos); if (d0 < 22) C.P.shake((1 - d0 / 22) * .35);
  for (const o of [...C.list]) { if (!o.alive || o.ghost) continue; const d = o.pos.distanceTo(p) - o.r; if (d > R) continue; const k = 1 - clamp(d / R) * .7; N.subVectors(o.pos, p).normalize(); o.hit(66 * k, B.copy(o.pos).addScaledVector(N, -o.r * .8), D.copy(N), 'moonfall'); if (o.alive) o.push?.(D.copy(N).multiplyScalar(20 * k)); }
}

const moons = {
  load(C) { C.pendles ||= []; C.fallenMoons ||= []; },
  clear(C) { for (const e of C.pendles || []) for (const q of e.moons) { lost(C, q.t); endTrail(q); } if (C.pendles) C.pendles.length = 0; for (const L of C.fallenMoons || []) lost(C, L.t0); if (C.fallenMoons) C.fallenMoons.length = 0; },
  update(C, dt) {
    const G = C.G, w = G.world, P = C.P, art = C.art; for (let k = C.pendles.length - 1; k >= 0; k--) {
      const e = C.pendles[k]; if (!e) continue; if (!e.alive) { for (const q of e.moons) if (q.state !== 'gone') { V.set(C.rnd() - .5, .4, C.rnd() - .5).normalize(); loosen(q, C, V); C.fallenMoons[C.fallenMoons.length - 1].fuse = 1.1 + q.i * .35 + C.rnd() * .5; } C.pendles.splice(k, 1); continue; }
      for (const q of e.moons) {
        const b = q.b, a = b.a, r = b.scale; a.clock += dt; a.flash *= Math.exp(-8 * dt); q.was.copy(b.pos); if (q.state === 'gone') { q.t0 += dt * (e.pace ?? 1); if (q.t0 > REGROW * [1.2, 1, .85][C.diff] && e.state !== 'wind') { q.state = 'home'; a.form = 0; a.crack = 0; q.t.alive = true; q.hp = HP; q.sat = HOME * (e.elite ? 1.8 : 1); G.targets.push(q.t); seat(e, q.i, b.pos); q.was.copy(b.pos); C.snd('pendle-home', b, .6, 1.4); } else continue; }
        a.form = Math.min(1, a.form + dt * .9); seat(e, q.i, H); const own = dt * (q.t.pace ?? 1);
        if (q.state === 'home') { q.swing.multiplyScalar(Math.exp(-3.4 * dt)); q.off.addScaledVector(q.swing, dt * 3).multiplyScalar(Math.exp(-5 * dt)); b.pos.copy(H).add(q.off); a.charge = e.thrown === q ? damp(a.charge, 1, 6, dt) : damp(a.charge, .10 + .25 * e.a.charge, 5, dt); }
        else if (own > 0) {
          for (const h of G.weapons.singularities || []) if (h.t > 0 && h.pos.distanceTo(b.pos) < 17) { loosen(q, C, V.subVectors(h.pos, b.pos).normalize(), true); break; } if (q.state === 'gone') continue; a.charge = damp(a.charge, .75, 6, dt); if (q.state === 'out') {
            q.kick.multiplyScalar(Math.exp(-2.5 * own)); q.off.addScaledVector(q.kick, own).multiplyScalar(Math.exp(-.8 * own)); q.s += SPEED[C.diff] * lerp(.62, 1.06, smooth(0, .16, q.s / q.len)) * own; const u = q.s / q.len; place(q, q.s, b.pos).addScaledVector(V.subVectors(H, q.from), smooth(.5, 1, u)).add(q.off); if (q.anchor) { const m = q.anchor; if (m.flash < .12 && b.pos.distanceTo(m.pos) < m.R + 6) m.flash = .3; }
            if (u >= 1) home(q, C); else if (u > .06 && w.sd(b.pos.x, b.pos.y, b.pos.z) < r * .5) { w.normal(b.pos, N); b.pos.addScaledVector(N, r); G.fx.impact(b.pos, N, 'rock', .7); C.snd('pendle-cut', b, .6, .7); q.state = 'back'; q.t0 = 0; b.vel.reflect(N).multiplyScalar(.4); } }
          else { V.subVectors(H, b.pos); const d = V.length(); b.vel.addScaledVector(V, 60 * own / Math.max(d, 1)).multiplyScalar(Math.exp(-1.6 * own)); b.pos.addScaledVector(b.vel, own); q.t0 += own; if (q.t0 < 1.8 && w.collide(b.pos, r, N) > 0) b.vel.reflect(N).multiplyScalar(.6); /* a thread that has gone tight pulls it through */ if (d < 2.5 || (q.s += own * 10) > q.len + 90) home(q, C); }
          if (!q.hit && P.alive && G.state === 'play') { D.subVectors(b.pos, q.was); const L2 = D.lengthSq(), t = L2 > 1e-6 ? clamp(V.subVectors(P.pos, q.was).dot(D) / L2) : 0; if (V.copy(q.was).addScaledVector(D, t).distanceTo(P.pos) < r + P.radius * .85) { q.hit = true; D.normalize(); P.hurt(13 * e.dmg, b.pos, 'pendle'); P.vel.addScaledVector(D, 13); G.fx.impact(b.pos, D, 'metal', .7); C.snd('armor', b, 1, .6); q.state = 'back'; q.t0 = 0; b.vel.copy(D).multiplyScalar(-9).addScaledVector(N.subVectors(b.pos, P.pos).normalize(), 10); /* it glances off, and the thread takes it home */ } }
          q.trail?.push(b.pos);
        }
        if (dt > 0 && q.state !== 'back' && q.state !== 'gone') b.vel.subVectors(b.pos, q.was).divideScalar(dt).clampLength(0, 60); // it hangs from its thread, nose to the flame, and spins when it flies
        if (q.state === 'home') { D.subVectors(tip(e, q.i, A), b.pos).normalize(); Q.setFromUnitVectors(UP, D); b.quat.slerp(Q, 1 - Math.exp(-9 * dt)); } else b.quat.premultiply(Q.setFromAxisAngle(V.set(.3, 1, .2).normalize(), 9 * own));
        art.body(b); const taut = q.state === 'home', k2 = a.form * (e.a.form ?? 1); tip(e, q.i, A); if (taut) art.thread(A, B.copy(b.pos).addScaledVector(D.subVectors(A, b.pos).normalize(), r * 1.2), .030 * e.scale, GOLD, .9 * k2, 0, { sag: lerp(.35, 0, clamp(e.whirl / 3)), seed: q.i }); // the thread itself only glimmers while the moon is away
        else { art.thread(e.pos, b.pos, .016, GOLD, .22, 0, { sag: 3.5, seed: q.i, sway: 1.2 }); art.glint(b.pos, r * 7, e.col, 2.2, 0, 0, r, b.seed); G.gfx.addLight(b.pos, e.col, 90, 20); }
      }
      foresee(e, C);
    }
    for (let i = C.fallenMoons.length - 1; i >= 0; i--) {
      const L = C.fallenMoons[i]; if (!L) continue; /* one that goes off may set off another */ const b = L.b, r = b.scale; L.t += dt; L.fuse -= dt; b.a.clock += dt; b.a.flash *= Math.exp(-8 * dt); if (dt > 0) { b.vel.y -= 15 * dt; const tw = G.twists?.current; if (tw?.pullAt) b.vel.addScaledVector(tw.pullAt(b.pos, V), dt); let near = null, nd = 19; for (const o of C.list) if (o.alive && !o.ghost && (o !== L.owner || L.t > .9)) { const d = o.pos.distanceTo(b.pos); if (d < nd) { nd = d; near = o; } } if (near) b.vel.addScaledVector(V.subVectors(near.pos, b.pos).normalize(), 27 * dt); /* it leans towards its own kind */ b.vel.multiplyScalar(Math.exp(-.35 * dt)); const n = Math.min(4, Math.ceil(b.vel.length() * dt / .5)) || 1; for (let j = 0; j < n; j++) { b.pos.addScaledVector(b.vel, dt / n); if (w.collide(b.pos, r, N) > 0) { const v = b.vel.dot(N); if (v < 0) { if (v < -7) { C.snd('armor', b, Math.min(.9, -v / 26), .55); G.fx.sparks(b.pos, N, 5, { color: GOLD, speed: 9, spread: .8, life: .4 }); } b.vel.addScaledVector(N, -v * 1.42); } b.vel.multiplyScalar(Math.exp(-.8 * dt)); } G.solid(b.pos, r, b.vel); } L.ax.crossVectors(UP, b.vel); if (L.ax.lengthSq() > .01) b.quat.premultiply(Q.setFromAxisAngle(L.ax.normalize(), b.vel.length() / r * dt * .8)); }
      const calm = G.save.settings.reducedFlash, beat = Math.max(0, Math.sin(L.t * L.t * 3.2 + L.t * 6)); b.a.charge = calm ? .5 + .4 * clamp(1 - L.fuse / 3) : .25 + .75 * beat; let boom = L.fuse <= 0; if (!boom && L.t > .3) for (const o of C.list) if (o.alive && !o.ghost && (o !== L.owner || L.t > .9) && o.pos.distanceTo(b.pos) < o.r + r + .5) { boom = true; break; } if (boom) { goOff(L, C, i); continue; }
      const near2 = clamp(1 - L.fuse / 3.3); art.body(b); art.glint(b.pos, r * 5, GOLD, .9 + .9 * b.a.charge, 0, 0, r, b.seed); G.gfx.addLight(b.pos, GOLD, 60 + 110 * b.a.charge, 18);
      const gl = G.weapons.draw.glow; gl.put(4, b.pos, b.pos, r * 4.5, GOLD, .35 + .4 * b.a.charge); gl.put(7, b.pos, b.pos, lerp(9.5, r * 1.8, near2) * 1.13, GOLD, (22 + 60 * near2) * clamp(L.t * 4), .92); // a gold ring closes on it as its time runs out (4 is a soft glow, 7 a ring that at age .92 is thin, faint and .88 of its width)
    }
  }
};
function home(q, C) { endTrail(q); q.state = 'home'; q.b.a.crack = clamp(1 - q.sat / (HOME * (q.e.elite ? 1.8 : 1))); q.off.subVectors(q.b.pos, H).clampLength(0, 4); q.swing.copy(q.b.vel).clampLength(0, 6); setOut(q, false); C.snd('pendle-home', q.b, .9); q.e.a.flash = Math.max(q.e.a.flash, .3); C.G.fx.ring(q.b.pos, null, GOLD, 2.6, .3); }
// The way it will take, drawn in the air from the moment it reels in until the moon has gone by: short strokes that run along the curve, cold on the way out and gold on the way home
function foresee(e, C) {
  const q = e.thrown; if (!q || !q.len || q.state === 'gone' || (q.state !== 'out' && e.state !== 'wind')) return; const wind = q.state === 'home', n = Math.min(34, Math.round(q.len / 3)), k = wind ? smooth(0, .55, e.a.charge) : 1, gone = wind ? 0 : q.s / q.len, run = (C.time * 2.2) % 1, glow = C.G.weapons.draw.glow; // 0 is a plain bolt of light (GLOW in weapons.js)
  for (let i = 0; i < n; i++) { const u = (i + run) / n; if (u < gone + .02 || u > k || u > .985) continue; place(q, u * q.len, V); place(q, Math.min(1, u + .42 / n) * q.len, W); const d = V.distanceTo(C.P.pos), f = smooth(3, 13, d) * smooth(0, .06, u) * smooth(1, .9, u); if (f > .02) glow.put(0, V, W, .30 + d * .011, u < .52 ? e.col : GOLD, (wind ? 2.6 : 1.7) * f, 0, 0); }
  // under the strokes a fine line, which a bright wall does not swallow
  for (let i = 0; i < 10; i++) { const u0 = Math.max(gone, i / 10), u1 = Math.min(k, (i + 1) / 10); if (u1 - u0 < .01) continue; place(q, u0 * q.len, V); place(q, u1 * q.len, W); if (V.distanceTo(C.P.pos) > 4) C.art.thread(V, W, .075, u0 < .5 ? e.col : GOLD, wind ? 2.2 : 1.5, 1, LINE); }
  // and a ring where it will pass nearest to you, closing as it comes: be inside the curve, or out of the ring
  const P = C.P.pos, a = q.path; let at = -1, bd = 26 * 26; for (let i = 2; i < N1 - 3; i++) { const x = a[i * 3] - P.x, y = a[i * 3 + 1] - P.y, z = a[i * 3 + 2] - P.z, d = x * x + y * y + z * z; if (d < bd) { bd = d; at = i; } } if (at < 0) return; const s = at / (N1 - 1) * q.len; if (!wind && q.s > s) return;
  const left = wind ? 1 : clamp((s - q.s) / Math.max(s, 1)), near = Math.sqrt(bd), kk = (wind ? smooth(.2, .7, e.a.charge) : 1) * smooth(26, 12, near); V.set(a[at * 3], a[at * 3 + 1], a[at * 3 + 2]); if (V.distanceTo(P) > 2.5) glow.put(7, V, V, lerp(2.2, 6.5, left) * 1.13, near < 4 ? HOT : GOLD, 30 * kk, .92);
}

// ================================================================ the pendle
function hitPendle(e, C, { kind }) { if (abroad(e)) { if (!(e.bared > C.time)) { C.G.director.addScore?.(40, e.pos, 'Bare flame'); } e.bared = C.time + 3; } if (e.state === 'wind') return e.moons.filter(q => q.state === 'home').length > 1 ? { mul: kind === 'nova' || kind === 'singularity' ? .7 : .5, armour: true } : { mul: 1 }; return { mul: abroad(e) ? 1.6 : e.state === 'rest' ? 1.25 : 1 }; }
function pendleMind(e, C, dt) {
  const P = C.P, sp = e.T.speed; if (e.state === 'cover') go(e, 'hunt'); V.set(e.dir.x, e.dir.y * .22, e.dir.z).normalize(); C.look(e, V, 1.6, .25); if (e.state !== 'wind' && e.state !== 'act') e.thrown = abroad(e) ? e.thrown : null;
  if (e.state === 'wind') { // the moons come in close, faster and faster, and one of them lights up
    const L = 1.15 * C.windK, k = clamp(e.t / L), q = e.thrown; e.charge = k; e.open = 0; e.want.copy(e.vel).multiplyScalar(.4); if (!q || q.state !== 'home') { C.rest(e); return; } if (k < 1) return; send(q, C); go(e, 'act'); return; }
  if (e.state === 'act') {
    e.open = 1; e.charge = .3; drift(e, C, 6); const more = [1, e.hp < e.hpMax * .5 ? 2 : 1, 2][C.diff] + (e.elite ? 1 : 0); if (e.sent < more && e.t > .75 && P.alive) { const q = e.moons.find(m => m.state === 'home' && m.b.a.form > .95); if (q && e.see && lay(q, C)) { e.thrown = q; q.b.a.charge = 1; send(q, C); go(e, 'act'); C.snd('pendle-wind', e, .6, 1.5); } else e.sent = more; }
    if (!abroad(e) || e.t > 9) { e.thrown = null; C.rest(e); } return; }
  if (e.state === 'rest') { e.open = .7; e.want.multiplyScalar(0); if (e.t > 1.1) go(e, 'hunt'); return; }
  e.open = 0; e.charge = 0; if (!e.see && e.lost > 1.2) { C.go(e, P.pos, sp); return; } e.turnT -= dt; if (e.turnT <= 0) { e.turnT = 2.2 + C.rnd() * 2.6; e.lat = C.rnd() < .5 ? -1 : 1; e.lift = (C.rnd() - .3) * 1.1; }
  V.copy(e.dir).cross(UP); if (V.lengthSq() < .05) V.set(1, 0, 0); V.normalize().multiplyScalar(e.lat * .7); V.y += e.lift * .6; const none = !e.moons.some(q => q.state === 'home'), mid = none ? 46 : 31, k = clamp((e.d - mid) / 8, -1.3, 1.3); V.addScaledVector(e.dir, Math.abs(k) < .3 ? 0 : k); e.want.copy(V).clampLength(0, 1).multiplyScalar(sp); // with no moon left it keeps away and waits for one to grow
  if (none || !e.see || e.d > 66 || e.cool > 0 || abroad(e)) return; const q = pick(e, C); if (!q) return; if (!lay(q, C)) { e.cool = .6; return; } if (!C.mayStrike(e)) return; e.thrown = q; e.sent = 0; go(e, 'wind'); C.snd('pendle-wind', e, 1, 1 / C.windK); if (e.d < 60) teach(C, 'throw', 'A moon is coming round', 'It flies the curve that is drawn. Slip inside it, and shoot the bare flame.');
}
// The moon nearest the ship goes
function pick(e, C) { let b = null, w = 1e9; for (const q of e.moons) { if (q.state !== 'home' || q.b.a.form < .95) continue; const d = q.b.pos.distanceToSquared(C.P.pos); if (d < w) { w = d; b = q; } } return b; }
function drift(e, C, sp) { V.copy(e.dir).cross(UP); if (V.lengthSq() < .05) V.set(1, 0, 0); e.want.copy(V.normalize()).multiplyScalar((e.lat || 1) * sp); if (e.d < 16) e.want.addScaledVector(e.dir, -8); }
function posePendle(e, C, dt) { const act = e.state === 'act', wind = e.state === 'wind', rest = e.state === 'rest', to = wind ? 2 + 9 * e.a.charge : act ? 3.2 : rest ? .5 : e.awake ? 2.1 : 1.0; e.whirl = damp(e.whirl, to, wind ? 4 : 2, dt); e.reel = damp(e.reel, wind ? 0 : 1, wind ? 3.6 : 5, dt); e.a.spin += e.whirl * dt; }
function glowPendle(e, C, dt, far) { const k = .55 + .15 * Math.sin(e.a.clock * 5 + e.seed * 20) + .8 * e.a.charge + (abroad(e) ? .35 : 0); C.art.glint(V.copy(e.pos).addScaledVector(UP, .1 * e.scale), (2.3 + (e.state === 'wind' || abroad(e) ? 2.6 : 1.5) * smooth(24, 80, far)) * e.scale * (e.pop || 1), /* far off it is the flame you see, and most when it matters */ e.col, k * (1 + smooth(24, 70, far)) * e.a.form, e.state === 'wind' ? 2 : 0, e.a.charge, .3, e.seed); C.G.gfx.addLight(e.pos, e.col, (e.T.lamp * 5 + 60 * e.a.charge) * e.a.form, 16 + 6 * e.a.charge); return false; }

export const MINDS = { pendle: pendleMind };
export const systems = [moons];
