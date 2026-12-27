// Creatures and machines with a mind of their own. Each has p, q, mode, param, scale (all drawn from frames),
// danger (keep respawn points away) and step(dt).
import { clamp, lerp, add, sub, mul, dot, norm, len, dist, qAxis, qMul, smooth, TAU } from './math.mjs';
import { R } from './builder.mjs';
import { MODE } from './sim.mjs';

const V = (v) => ({ x: v[0], y: v[1], z: v[2] }), A = (v) => [v.x, v.y, v.z];
const alive = (m) => m.mode === MODE.rolling || m.mode === MODE.dizzy;
const yawQ = (dx, dz) => qAxis([0, 1, 0], Math.atan2(dx, dz)); // +z of the model faces travel
/** The death that was just told gets the name of its true cause, for the words and the picture; the physics and the voice go by `cause`. */
const told = (sim, as, more) => { const e = sim.events.at(-1); if (e?.type === 'death') Object.assign(e, { as }, more); };

class Actor { constructor(sim, def, i) { this.sim = sim; this.def = def; this.i = i; this.p = (def.pos || def.path?.[0] || [0, 0, 0]).slice(); this.q = [0, 0, 0, 1]; this.mode = 1; this.param = 0; this.scale = 1; this.danger = false; }
  /** Does this one pass over p (a marble centre) on its rounds? Creatures that kill keep to def.path. */
  haunts(p) { const P = this.def.path || []; return P.some((a, k) => { const b = P[k + 1] || (this.def.loop ? P[0] : a), d = sub(b, a), t = clamp(dot(sub(p, a), d) / (dot(d, d) || 1)), q = add(a, mul(d, t)); return Math.hypot(q[0] - p[0], q[2] - p[2]) < (this.r || 0.95) + 0.8 && Math.abs(q[1] + R - p[1]) < 2.5; }); }
  step() {} near(r) { return this.sim.marbles.filter((m) => alive(m) && !(m.shield > this.sim.t) && dist(m.p, this.p) < r); } }

// Position along a looped (or there-and-back) polyline at a given distance.
function track(path, loop) { const P = loop ? [...path, path[0]] : [...path, ...path.slice(0, -1).reverse()], L = [0]; for (let k = 1; k < P.length; k++) L.push(L[k - 1] + dist(P[k], P[k - 1])); const T = L[L.length - 1]; return { T, at: (s) => { s = ((s % T) + T) % T; let k = 1; while (L[k] < s) k++; const t = (s - L[k - 1]) / (L[k] - L[k - 1] || 1), a = P[k - 1], b = P[k]; return { p: [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], d: norm(sub(b, a)) }; } }; }

/** Rival black marble. {kind:'steelie', pos, area:{x,z,w,d}, speed} hunts any marble inside its area, bumps it, never leaves on purpose.
 *  patrol: [[x,y,z], ...] = its round while there is nobody to hunt (else it waits at pos); mercy: seconds it leaves a marble alone after a bump;
 *  sure: it holds its own on slopes instead of rolling down them; gone: once knocked off the board it stays away for the rest of the race. */
class Steelie extends Actor {
  constructor(sim, def, i) {
    super(sim, def, i); const r = sim.R; this.r = def.r || 0.52;
    this.body = sim.world.createRigidBody(r.RigidBodyDesc.dynamic().setTranslation(...this.p).setCcdEnabled(true).setLinearDamping(0.1).setAngularDamping(0.3).setCanSleep(false));
    this.c = sim.collider(r.ColliderDesc.ball(this.r).setDensity(1.5), this.body, 'metal', { kind: 'actor', actor: i }); this.dead = 0; this.angry = false;
  }
  step(dt) {
    if (this.dead > 0) { this.dead -= dt; this.mode = 0; if (this.dead <= 0) { this.body.setEnabled(true); this.body.setTranslation(V(this.def.pos), true); this.body.setLinvel(V([0, 0, 0]), true); this.mode = 1; } return; }
    this.p = A(this.body.translation()); const rq = this.body.rotation(); this.q = [rq.x, rq.y, rq.z, rq.w]; const v = A(this.body.linvel()), a = this.def.area, inA = (p, m = 0) => p[0] > a.x + m && p[0] < a.x + a.w - m && p[2] > a.z + m && p[2] < a.z + a.d - m;
    if (this.p[1] < this.def.pos[1] - 7 || this.p[1] < this.sim.course.killY) { this.dead = this.def.gone ? 1e9 : 5; this.body.setEnabled(false); const paid = []; for (const m of this.sim.marbles) if (alive(m) && dist(m.p, this.p) < 14) { m.score += 1000; paid.push(m.i); } this.sim.emit('steelieFall', { pos: this.p, points: 1000, paid }); return; }
    const rest = this.sim.t < (this.calm || 0), prey = rest ? null : this.sim.marbles.filter((m) => alive(m) && inA(m.p, -0.5) && Math.abs(m.p[1] - this.p[1]) < 3).sort((x, y) => dist(x.p, this.p) - dist(y.p, this.p))[0];
    if (prey && !this.angry) this.sim.emit('steelie', { pos: this.p }); this.angry = !!prey; this.param = prey ? 1 : 0;
    // A marble that lies still against it has been bullied enough: go home for a moment and let it get away.
    this.pin = prey && dist(prey.p, this.p) < this.r + R + 0.3 && len(prey.v) < 1.2 ? (this.pin || 0) + dt : Math.max(0, (this.pin || 0) - dt); if (this.pin > 1.6) { this.pin = 0; this.calm = this.sim.t + 1.8; }
    const W = this.def.patrol; if (W && !prey && Math.hypot(W[this.w || 0][0] - this.p[0], W[this.w || 0][2] - this.p[2]) < 0.8) this.w = ((this.w || 0) + 1) % W.length;
    const target = prey ? add(prey.p, mul(prey.v, 0.25)) : W ? W[this.w || 0] : this.def.pos, d = sub(target, this.p); d[1] = 0; const l = len(d), sp = (this.def.speed || 7) * (prey ? 1 : 0.5), want = l > 0.3 ? mul(d, Math.min(sp, l * 2.5) / l) : [0, 0, 0];
    // stay home: strong pull back inside the area
    if (!inA(this.p, 1)) { const cx = a.x + a.w / 2, cz = a.z + a.d / 2, h = norm([cx - this.p[0], 0, cz - this.p[2]]); want[0] = h[0] * sp; want[2] = h[2] * sp; }
    const F = [(want[0] - v[0]) * 3.2, 0, (want[2] - v[2]) * 3.2], m = this.body.mass(); if (this.def.sure) { const h = this.sim.world.castRayAndGetNormal(new this.sim.R.Ray(V(this.p), { x: 0, y: -1, z: 0 }), this.r + 0.25, true, undefined, undefined, undefined, this.body), g = this.sim.course.gravity; if (h && h.normal.y > 0.7) { F[0] -= g * h.normal.y * h.normal.x; F[2] -= g * h.normal.y * h.normal.z; } }
    this.body.applyImpulse(V(mul(F, m * dt)), true);
    for (const pm of this.sim.marbles) if (alive(pm) && dist(pm.p, this.p) < this.r + R + 0.04 && this.sim.t - (this.bump || -1) > 0.4) { this.bump = this.sim.t; this.sim.emit('clash', { i: pm.i, pos: pm.p }); const o = norm(sub(pm.p, this.p)), k = pm.body.mass() * (this.def.shove ?? 5); pm.body.applyImpulse(V([o[0] * k, 0.12 * k, o[2] * k]), true); if (this.def.mercy) this.calm = this.sim.t + this.def.mercy; }
  }
}
/** Crawling pool that dissolves marbles. {kind:'ink', path:[[x,y,z]..], speed, r, loop, back: share of the speed it has toward -x and -z} */
class Ink extends Actor {
  constructor(sim, def, i) { super(sim, def, i); this.tr = track(def.path, def.loop); this.r = def.r || 1; this.danger = true; this.s = (def.phase || 0) * this.tr.T; }
  step(dt) { this.s += (this.def.speed || 2) * (this.def.back && this.up ? this.def.back : 1) * dt; const o = this.tr.at(this.s); this.p = o.p; this.up = o.d[0] + o.d[2] < 0; this.q = yawQ(o.d[0], o.d[2]); this.param = this.s; for (const m of this.sim.marbles) if (alive(m) && !(m.shield > this.sim.t) && Math.hypot(m.p[0] - this.p[0], m.p[2] - this.p[2]) < this.r * 0.8 && Math.abs(m.p[1] - R - this.p[1]) < 0.7) { this.sim.kill(m, 'ink'); if (this.def.look === 'acid') told(this.sim, 'acid', { by: this.i }); this.param = -1; } }
}
/** Jack-in-the-box / spring that hops along a path and swallows a marble it lands on. {kind:'hopper', path, hop (s per hop), height}
 *  hunt: {near, far, time, height, track, rest}: from the end of a hop it leaps at a marble that rolls between near and far away on the same floor, following it a little
 *  (track, units/s); it swallows what it lands on and goes back to its path, where it makes `rest` hops before it looks for prey again. */
class Hopper extends Actor {
  constructor(sim, def, i) { super(sim, def, i); this.danger = true; this.k = 0; this.x = def.phase || 0; this.P = def.loop ? def.path : [...def.path, ...def.path.slice(1, -1).reverse()]; }
  step(dt) {
    if (this.leap) return this.pounce(dt);
    this.x += dt / (this.def.hop || 0.9); if (this.x >= 1) { this.x -= 1; this.k = (this.k + 1) % this.P.length; this.sim.emit('hop', { pos: this.p }); if (this.def.hunt) { this.p = this.P[this.k].slice(); this.tired = Math.max(0, (this.tired || 0) - 1); const m = !this.tired && this.sight(); if (m) { this.leap = { m, from: this.p, aim: [m.p[0], this.p[1], m.p[2]], t: 0, T: this.def.hunt.time ?? 1.6, h: this.def.hunt.height ?? 3.4 }; return this.pounce(0); } } }
    const a = this.P[this.k], b = this.P[(this.k + 1) % this.P.length], rest = 0.3, t = clamp((this.x - rest) / (1 - rest)); this.p = [lerp(a[0], b[0], t), lerp(a[1], b[1], t) + 4 * t * (1 - t) * (this.def.height || 1.6), lerp(a[2], b[2], t)]; this.q = yawQ(b[0] - a[0], b[2] - a[2]); this.param = this.x;
    this.bite();
  }
  bite() { for (const m of this.near(0.95)) if (m.p[1] - R < this.p[1] + 1.1) this.sim.kill(m, 'gulp'); }
  /** Something round that rolls by, on this floor, neither too near nor too far, and nobody else's. */
  sight() { const h = this.def.hunt, a = h.near ?? 3, b = h.far ?? 5; return this.sim.marbles.find((m) => { const d = Math.hypot(m.p[0] - this.p[0], m.p[2] - this.p[2]); return alive(m) && m.grounded && !(m.shield > this.sim.t) && d > a && d < b && Math.abs(m.p[1] - R - this.p[1]) < 0.4 && Math.hypot(m.v[0], m.v[2]) > 1.9 && !this.sim.actors.some((o) => o !== this && o.leap?.m === m); }); }
  floorAt(x, z) { const w = this.sim.world, r = new this.sim.R.Ray({ x, y: this.def.path[0][1] + 0.3, z }, { x: 0, y: -1, z: 0 }), h = w.castRay(r, 0.6, true, undefined, undefined, undefined, undefined, (c) => this.sim.info.get(c.handle)?.kind === 'static'); return !!h; }
  pounce(dt) {
    const L = this.leap, rest = L.m ? 0.2 : 0.12; L.t = Math.min(1, L.t + dt / L.T); const u = clamp((L.t - rest) / (1 - rest));
    if (L.m && u < 0.75 && alive(L.m) && L.m.grounded) { const d = [L.m.p[0] - L.aim[0], L.m.p[2] - L.aim[2]], l = Math.hypot(...d), s = Math.min(l, (this.def.hunt.track ?? 2) * dt) / (l || 1), x = L.aim[0] + d[0] * s, z = L.aim[2] + d[1] * s; if (this.floorAt(x, z)) L.aim = [x, L.aim[1], z]; } // it never jumps off the floor
    this.p = [lerp(L.from[0], L.aim[0], u), lerp(L.from[1], L.aim[1], u) + 4 * u * (1 - u) * L.h, lerp(L.from[2], L.aim[2], u)]; if (dist(L.from, L.aim) > 0.1) this.q = yawQ(L.aim[0] - L.from[0], L.aim[2] - L.from[2]); this.param = L.t < rest ? (L.t / rest) * 0.3 : 0.3 + 0.7 * u; this.bite();
    if (L.t < 1) return; this.sim.emit('hop', { pos: this.p }); if (!L.m) { this.k = L.to; this.x = 0; this.leap = null; this.tired = this.def.hunt.rest ?? 3; return; }
    let to = 0; this.P.forEach((q, k) => { if (dist(q, this.p) < dist(this.P[to], this.p) - 1e-6) to = k; }); this.leap = { from: this.p.slice(), aim: this.P[to].slice(), to, t: 0, T: 0.5 + 0.12 * dist(this.P[to], this.p), h: 1 + 0.25 * dist(this.P[to], this.p) };
  }
}
/** Tiny critter to squash for bonus time. {kind:'mini', pos, area:{x,z,w,d}, bonus, points} */
class Mini extends Actor {
  constructor(sim, def, i) { super(sim, def, i); this.dir = sim.rand() * TAU; this.turn = 0; }
  step(dt) {
    if (this.mode === 2) { this.param = Math.min(1, this.param + dt * 2); return; } const a = this.def.area; this.turn -= dt; if (this.turn <= 0) { this.turn = 0.5 + this.sim.rand() * 1.2; this.dir += (this.sim.rand() - 0.5) * 2.4; }
    const foe = this.near(4)[0]; let d = [Math.sin(this.dir), 0, Math.cos(this.dir)], s = this.def.speed || 1.6; if (foe) { d = norm([this.p[0] - foe.p[0], 0, this.p[2] - foe.p[2]]); s *= 1.8; this.dir = Math.atan2(d[0], d[2]); }
    const n = add(this.p, mul(d, s * dt)); if (n[0] < a.x || n[0] > a.x + a.w || n[2] < a.z || n[2] > a.z + a.d) this.dir += Math.PI * (0.6 + this.sim.rand() * 0.8); else this.p = n; this.p = [clamp(this.p[0], a.x, a.x + a.w), this.p[1], clamp(this.p[2], a.z, a.z + a.d)]; this.q = yawQ(Math.sin(this.dir), Math.cos(this.dir)); this.param = 0;
    for (const m of this.near(R + 0.35)) { this.mode = 2; const s = this.def.bonus ?? 1, points = this.def.points ?? 250; this.sim.addTime(m, s, 'squash'); m.score += points; this.sim.emit('squash', { i: m.i, pos: this.p, s, points, look: this.def.look }); break; }
  }
}
/** Gliding bird / paper plane that shoves marbles. {kind:'glider', path, speed, loop, shove}
 *  once: {rise, sink, rest}: flies the path one way only: grows out of its start in `rise` s, vanishes at its end (or where it hit a marble) in `sink` s and
 *  stays away for `rest` s; phase 0..1 is its place in that round. fatal: true breaks a marble instead of shoving it. */
class Glider extends Actor {
  constructor(sim, def, i) { super(sim, def, i); this.tr = track(def.path, def.once ? false : def.loop ?? true); this.s = (def.phase || 0) * this.tr.T; this.cool = 0; this.r = 0.65; if (def.once) { const o = def.once, L = this.tr.T / 2; this.cut = [o.rise ?? 0.8, L / (def.speed || 6), o.sink ?? 1.2, o.rest ?? 0]; this.x = (def.phase || 0) * this.cut.reduce((p, q) => p + q); this.danger = !!def.fatal; this.flown = 0; this.fly(0); } }
  fly(dt) { // one way: out of the wall, along the lane, gone
    const [a, b, c, d] = this.cut; this.x += dt; if (this.x >= a + b + c + d) { this.x -= a + b + c + d; this.flown = 0; } const x = this.x; if (x < a + b) this.flown = Math.max(0, x - a) * (this.def.speed || 6); const o = this.tr.at(Math.min(this.flown, this.tr.T / 2 - 1e-3)); this.p = o.p; this.q = yawQ(o.d[0], o.d[2]); this.param = this.flown; this.scale = x < a ? smooth(x / a) : x < a + b ? 1 : x < a + b + c ? 1 - smooth((x - a - b) / c) : 0; this.danger = !!this.def.fatal && x < a + b;
    if (x < a || x >= a + b) return; for (const m of this.near(1.05)) { this.x = a + b; if (this.def.fatal) { this.sim.kill(m, 'shatter'); told(this.sim, 'bird', { tint: this.def.tint }); } else { const k = m.body.mass() * (this.def.shove ?? 7); m.body.applyImpulse(V([o.d[0] * k, k * 0.35, o.d[2] * k]), true); } this.sim.emit('gust', { i: m.i, pos: m.p }); break; }
  }
  step(dt) { if (this.cut) return this.fly(dt); this.s += (this.def.speed || 6) * dt; this.cool -= dt; const o = this.tr.at(this.s); this.p = o.p; this.q = yawQ(o.d[0], o.d[2]); this.param = this.s; if (this.cool <= 0) for (const m of this.near(1.15)) { const k = m.body.mass() * (this.def.shove ?? 7); m.body.applyImpulse(V([o.d[0] * k, k * 0.35, o.d[2] * k]), true); this.cool = 1; this.sim.emit('gust', { i: m.i, pos: m.p }); } }
}
export const ACTORS = { steelie: Steelie, ink: Ink, hopper: Hopper, mini: Mini, glider: Glider };
