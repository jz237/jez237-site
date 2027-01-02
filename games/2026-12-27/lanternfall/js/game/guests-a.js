// Two rules a guest brings into a night. Ringing glass: whatever falls leaves a crystal, and one blow rings it and all that hang near. Embers: broken rock stays hot, for machines more than for the ship.
// Each: { load(level), update(dt), reset(), idle: seconds since somebody made use of it }. guests.js calls them.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, rng } from '../core/noise.js'; import { say } from './signs-say.js';
const RINGS = say('fire', 'Cuts machines near it', { who: 'task' });
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), V = v3(), W = v3(), N = v3(), D = v3(), Q = new THREE.Quaternion(), Y = v3(0, 1, 0), col = (r, g, b) => new THREE.Color(r, g, b);
const live = G => G.state === 'play' && ['chimes', 'gate', 'warden', 'fall'].includes(G.director.phase);
// The room behind the first way, and which way one comes into it
export function firstRoom(G) { const l = G.level, e = l.nodes.start.links?.[0]; if (!e) return null; const n = l.nodes[e.a === 'start' ? e.b : e.a], at = v3(...n.pos), dir = at.clone().sub(V.set(...l.start.pos)).setY(0).normalize(); return { n, at, dir, side: v3(-dir.z, 0, dir.x) }; }
export const lanes = (G, p, q = 1e9) => { for (const e of G.level.edges) for (let i = 1; i < e.pts.length; i++) { const a = e.pts[i - 1], b = e.pts[i], x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], t = clamp(((p.x - a[0]) * x + (p.y - a[1]) * y + (p.z - a[2]) * z) / (x * x + y * y + z * z + 1e-6)); q = Math.min(q, Math.hypot(a[0] + x * t - p.x, a[1] + y * t - p.y, a[2] + z * t - p.z)); } return q; };

// ---- ringing glass ----
const HANG = 14, MOST = 12, REACH = 13, NEXT = 16, WAIT = .22, HARM = 26, VIOLET = col(.70, .42, 1), HONEY = col(1, .72, .32), NOTE = [0, 2, 4, 7, 9, 12, 14, 16];
export function createGlass(G) {
  const K = G.weapons.kit, { build, flat, MIX } = K, prism = (r, h) => flat(new THREE.CylinderGeometry(r * .42, r, h, 6)), tip = (r, h) => flat(new THREE.ConeGeometry(r * .42, h, 6)), P = [], put = (r, h, x, z, lean, turn) => { const e = new THREE.Euler(lean * Math.cos(turn), 0, lean * Math.sin(turn)), q = new THREE.Quaternion().setFromEuler(e); for (const s of [1, -1]) { const o = v3(0, s * h * .5, 0).applyQuaternion(q), t = v3(0, s * h * 1.12, 0).applyQuaternion(q), rot = new THREE.Euler().setFromQuaternion(q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), s < 0 ? Math.PI : 0))); P.push([prism(r, h), MIX.glass, [o.x + x, o.y, o.z + z], [rot.x, rot.y, rot.z]], [tip(r, h * .24), MIX.glint, [t.x + x, t.y, t.z + z], [rot.x, rot.y, rot.z]]); } };
  put(.42, 1.15, 0, 0, 0, 0); put(.27, .74, .34, .10, .38, .3); put(.23, .60, -.24, .28, .42, 2.3); put(.21, .52, -.12, -.36, .46, 4.4); P.push([new THREE.TorusGeometry(.86, .028, 5, 30), MIX.glow, [0, 0, 0], [Math.PI / 2, 0, 0]]);
  const model = K.model(build(P), MOST + 2), list = [], R = { list, idle: 0, rung: 0 }; let n = 0, tidy = false;
  const drop = c => { c.t.alive = false; const i = G.targets.indexOf(c.t); if (i >= 0) G.targets.splice(i, 1); const j = list.indexOf(c); if (j >= 0) list.splice(j, 1); };
  R.leave = pos => {
    while (list.length >= MOST) drop(list[0]); const c = { pos: v3().copy(pos), age: 0, wait: -1, hot: false, k: n++, flash: 0 }; if (G.world.sd(c.pos.x, c.pos.y, c.pos.z) < 1.6) { G.world.normal(c.pos, N); c.pos.addScaledVector(N, 1.8); }
    c.t = { pos: c.pos, radius: 1.7, alive: true, kind: 'crystal', minor: true, byHand: true, says: RINGS, hit: () => { if (!c.t.alive) return 'absorb'; ring(c); R.idle = 0; return 'dead'; } }; list.push(c); G.targets.push(c.t); G.audio.play('chime-hit', { pos: c.pos, gain: .45, rate: Math.pow(2, (NOTE[c.k % 8] + 7) / 12) }); G.fx.burst(c.pos, c.k & 1 ? HONEY : VIOLET, 8, 5, { life: .7 }); return c;
  };
  function ring(c, theirs) {
    if (!c.t.alive) return; const a = c.k & 1 ? HONEY : VIOLET, soft = G.save.settings.reducedFlash; drop(c); if (!R.rung++) G.events.emit('guest-rule', { id: 'geode', what: 'ring' }); G.audio.play('glass-crack', { pos: c.pos, gain: .8, rate: 1.2 }); G.audio.play('sunder-bell', { pos: c.pos, gain: .55, rate: Math.pow(2, NOTE[c.k % 8] / 12) });
    G.fx.ring(c.pos, null, a, REACH * 2, .5); G.fx.ring(c.pos, Y, a, REACH * 1.5, .7); G.fx.shards(c.pos, 14, a, 16); G.fx.flash(c.pos, a, soft ? 60 : 260, 24, .3); G.gfx.shock(c.pos, REACH * 1.6, soft ? .008 : .03, .5);
    for (const e of [...(G.enemies.list || [])]) if (e.alive && !e.friend && e.pos.distanceTo(c.pos) < REACH + e.radius) { D.copy(e.pos).sub(c.pos).normalize(); G.fx.beam(c.pos, e.pos, a, .07, .16); e.push?.(D.clone().multiplyScalar(10)); e.hit(HARM, e.pos.clone(), D.clone(), 'glass'); }
    if (theirs) { const P = G.player, d = P.pos.distanceTo(c.pos); if (P.alive && d < REACH) { P.vel.addScaledVector(D.copy(P.pos).sub(c.pos).normalize(), 9); P.shake(.2); } }
    for (const o of list) if (o.wait < 0 && o.pos.distanceTo(c.pos) < NEXT) o.wait = WAIT;
  }
  G.events.on('enemy-dead', e => { if (R.on && live(G) && e.score > 0 && !G.director.atDoors) R.leave(e.pos); });
  R.load = () => { tidy = true; n = 0; R.idle = R.rung = 0; }; R.reset = () => { while (list.length) drop(list[0]); };
  // The first three that stand in the first room are set in a row, 8 m apart: one shot, and everybody has seen how it goes
  function row() { const f = firstRoom(G); if (!f) return; const L = (G.enemies.list || []).filter(e => !e.awake && e.home.distanceTo(f.at) < f.n.r * .4).slice(0, 3); L.forEach((e, i) => { V.copy(f.at).addScaledVector(f.side, (i - (L.length - 1) / 2) * 8); V.y += 1; if (G.world.air(V.x, V.y, V.z) > e.r + 1.5) { e.pos.copy(V); e.home.copy(V); e.wp.copy(V); e.wpT = 12; e.vel.set(0, 0, 0); } }); }
  R.update = dt => {
    if (tidy && G.state === 'play') { tidy = false; row(); } R.idle += list.length ? dt : 0; const K = G.weapons.kit; if (list.length && dt > 0) K.eachShot(s => { if (s.friend) return false; for (const c of list) if (c.pos.distanceToSquared(s.pos) < (1.7 + s.size) ** 2) { ring(c, true); return true; } return false; });
    for (let i = list.length - 1; i >= 0; i--) { const c = list[i]; if (!c) continue; c.age += dt; if (c.wait >= 0 && (c.wait -= dt) <= 0) { c.wait = 0; ring(c); i = Math.min(i, list.length); continue; } if (c.age > HANG) { G.fx.burst(c.pos, c.k & 1 ? HONEY : VIOLET, 6, 3, { life: .8 }); drop(c); } }
    const t = G.gfx.time, eye = G.gfx.camera.position; for (const c of list) { const a = c.k & 1 ? HONEY : VIOLET, k = clamp(c.age * 3), out = clamp((HANG - c.age) * .5), s = 1.5 * k * (.35 + .65 * out), blink = c.age > HANG - 4 ? .75 + .25 * Math.sin(t * 9) : 1; V.copy(c.pos); V.y += Math.sin(t * 1.3 + c.k) * .22; model.put(V, Q.setFromAxisAngle(Y, t * .5 + c.k * 1.7), s, a, (.40 + .16 * Math.sin(t * 2.4 + c.k * 2)) * blink); if (c.pos.distanceToSquared(eye) < 6400) G.gfx.addLight(W.copy(V).setY(V.y + 4), a, 16 * k * out * blink, 17); /* above it, so that its faces differ */ }
  }; return R;
}

// ---- embers ----
const HOT = 9, SPOTS = 10, HEAT = 9, SELF = 5, FAR = 5, CLOSE = 2.2, GLOW = col(1, .36, .10), SPARK = col(1, .52, .16);
export function createEmbers(G) {
  const spots = Array.from({ length: SPOTS }, () => ({ on: false, pos: v3(), r: 0, t: 0, stay: false, tick: 0, scar: 0, seed: 0 })), R = { spots, idle: 0, burnt: 0 }; let P = null, sizzle = null, near = 0, own = 0;
  const heat = (x, y, z, r, stay = false) => {
    let s = spots.find(q => q.on && Math.hypot(q.pos.x - x, q.pos.y - y, q.pos.z - z) < Math.max(2.5, q.r * .5)); if (s) { if (r > s.r) { s.r = r; s.pos.set(x, y, z); } s.t = 0; return s; }
    s = spots.find(q => !q.on); if (!s) { let old = -1; for (const q of spots) if (!q.stay && q.t > old) { old = q.t; s = q; } } if (!s) return null; Object.assign(s, { on: true, r, t: 0, stay, tick: 0, scar: stay ? 0 : 2.2, seed: Math.random() * 9 }); s.pos.set(x, y, z); return s;
  };
  G.events.on('carve', ({ op }) => { if (R.on && live(G) && !op.fill && op.r >= 1.5) heat(op.x, op.y, op.z, Math.min(op.r, 11)); });
  R.reset = () => { for (const s of spots) s.on = s.stay = false; sizzle?.stop?.(.3); sizzle = null; near = 0; };
  // A gap in the first room that glows already: low on the wall one flies toward, away from the ways
  R.load = () => {
    R.idle = R.burnt = 0; P = G.player; const f = firstRoom(G); if (!f) return; const h = rng((G.level.seed ^ 0xE3BE) >>> 0); let best = null, bs = -1e9; const keep = G.level.chimes.map(c => c.pos);
    for (let i = 0; i < 40; i++) { const a = (h() - .5) * 2.6; D.copy(f.dir).multiplyScalar(Math.cos(a)).addScaledVector(f.side, Math.sin(a)); D.y = (h() - .55) * .7; D.normalize(); const d = G.world.raycast(f.at, D, 70, 0, true); if (d < 9) continue; V.copy(f.at).addScaledVector(D, d); const l = lanes(G, V); if (l < 9 || G.world.sd(V.x, V.y, V.z) > 1.5 || keep.some(k => Math.hypot(V.x - k[0], V.y - k[1], V.z - k[2]) < 14)) continue; const s = -Math.abs(a) * 6 - Math.abs(d - 22) * .3 + Math.min(l, 16) * .3; if (s > bs) { bs = s; best = V.clone(); } }
    if (!best) return; const was = G.enemies.quiet; G.enemies.quiet = true; G.world.carve(best, 4.4, { heat: 1, rough: .5 }); G.enemies.quiet = was; heat(best.x, best.y, best.z, 4.4, true); R.gap = best;
  };
  R.update = dt => {
    if (!P) return; let by = 0, at = null; const eye = G.gfx.camera.position, t = G.gfx.time; R.idle += dt;
    for (const s of spots) {
      if (!s.on) continue; s.t += dt; const k = s.stay ? .85 : clamp((HOT - s.t) / 3.5); if (!s.stay && s.t >= HOT) { s.on = false; continue; }
      if ((s.scar -= dt) <= 0) { s.scar = 2.4; const L = G.world.scars; L.push({ x: s.pos.x, y: s.pos.y, z: s.pos.z, r: s.r, t: G.gfx.time, heat: .75 * k }); if (L.length > 24) L.shift(); } // the rock itself goes on glowing
      const d = s.pos.distanceTo(eye); if (d < 130) { G.gfx.addLight(s.pos, GLOW, (30 + 12 * s.r) * k * (.86 + .14 * Math.sin(t * 7 + s.seed)), 7 + s.r * 2.4); if (d < 80 && Math.random() < dt * 9 * k) { V.set(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize().multiplyScalar(s.r * .8).add(s.pos); G.fx.sparks(V, Y, 3, { color: SPARK, speed: 5, spread: .6, life: 1.3 }); if (Math.random() < .25) G.fx.smoke(V, W.set(0, 2.4, 0), 1.1 + s.r * .12, 2); } }
      if ((s.tick -= dt) <= 0) { s.tick = .5; for (const e of [...(G.enemies.list || [])]) if (e.alive && !e.friend && !e.ghost && e.pos.distanceTo(s.pos) < Math.max(FAR, s.r + 2.5) + e.radius) { R.idle = 0; if (!R.burnt++) G.events.emit('guest-rule', { id: 'kiln', what: 'burn' }); e.hit(HEAT * .5 * (.5 + .5 * k), e.pos.clone(), V.copy(e.pos).sub(s.pos).normalize().clone(), 'ember'); G.fx.sparks(e.pos, Y, 5, { color: SPARK, speed: 7, spread: .9, life: .6 }); } }
      const m = P.pos.distanceTo(s.pos) - s.r; if (P.alive && m < CLOSE && G.world.sd(P.pos.x, P.pos.y, P.pos.z) < CLOSE + P.radius && k > by) { by = k; at = s.pos; }
    }
    near = Math.max(0, near - dt * 2); if (at && dt > 0) { near = 1; if ((own += dt) > .4) { own = 0; P.hurt(SELF * by * .4, at, 'ember', true); } if (!sizzle) sizzle = G.audio.loop('ember-loop', { gain: .5 }); } if (near <= 0 && sizzle) { sizzle.stop?.(.3); sizzle = null; }
  }; return R;
}
