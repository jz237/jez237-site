// Creatures and machines with a mind of their own. Each has p, q, mode, param, scale (all drawn from frames),
// danger (keep respawn points away) and step(dt).
import { clamp, lerp, add, sub, mul, dot, norm, len, dist, qAxis, qMul, smooth, TAU } from './math.mjs';
import { R } from './builder.mjs';
import { MODE } from './sim.mjs';

const V = (v) => ({ x: v[0], y: v[1], z: v[2] }), A = (v) => [v.x, v.y, v.z];
const alive = (m) => m.mode === MODE.rolling || m.mode === MODE.dizzy;
const yawQ = (dx, dz) => qAxis([0, 1, 0], Math.atan2(dx, dz)); // +z of the model faces travel

class Actor { constructor(sim, def, i) { this.sim = sim; this.def = def; this.i = i; this.p = (def.pos || def.path?.[0] || [0, 0, 0]).slice(); this.q = [0, 0, 0, 1]; this.mode = 1; this.param = 0; this.scale = 1; this.danger = false; }
  /** Does this one pass over p (a marble centre) on its rounds? Creatures that kill keep to def.path. */
  haunts(p) { const P = this.def.path || []; return P.some((a, k) => { const b = P[k + 1] || (this.def.loop ? P[0] : a), d = sub(b, a), t = clamp(dot(sub(p, a), d) / (dot(d, d) || 1)), q = add(a, mul(d, t)); return Math.hypot(q[0] - p[0], q[2] - p[2]) < (this.r || 0.95) + 0.8 && Math.abs(q[1] + R - p[1]) < 2.5; }); }
  step() {} near(r) { return this.sim.marbles.filter((m) => alive(m) && !(m.shield > this.sim.t) && dist(m.p, this.p) < r); } }

// Position along a looped (or there-and-back) polyline at a given distance.
function track(path, loop) { const P = loop ? [...path, path[0]] : [...path, ...path.slice(0, -1).reverse()], L = [0]; for (let k = 1; k < P.length; k++) L.push(L[k - 1] + dist(P[k], P[k - 1])); const T = L[L.length - 1]; return { T, at: (s) => { s = ((s % T) + T) % T; let k = 1; while (L[k] < s) k++; const t = (s - L[k - 1]) / (L[k] - L[k - 1] || 1), a = P[k - 1], b = P[k]; return { p: [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], d: norm(sub(b, a)) }; } }; }

/** Rival black marble. {kind:'steelie', pos, area:{x,z,w,d}, speed} hunts any marble inside its area, bumps it, never leaves on purpose. */
class Steelie extends Actor {
  constructor(sim, def, i) {
    super(sim, def, i); const r = sim.R; this.r = def.r || 0.52;
    this.body = sim.world.createRigidBody(r.RigidBodyDesc.dynamic().setTranslation(...this.p).setCcdEnabled(true).setLinearDamping(0.1).setAngularDamping(0.3).setCanSleep(false));
    this.c = sim.collider(r.ColliderDesc.ball(this.r).setDensity(1.5), this.body, 'metal', { kind: 'actor', actor: i }); this.dead = 0; this.angry = false;
  }
  step(dt) {
    if (this.dead > 0) { this.dead -= dt; this.mode = 0; if (this.dead <= 0) { this.body.setEnabled(true); this.body.setTranslation(V(this.def.pos), true); this.body.setLinvel(V([0, 0, 0]), true); this.mode = 1; } return; }
    this.p = A(this.body.translation()); const rq = this.body.rotation(); this.q = [rq.x, rq.y, rq.z, rq.w]; const v = A(this.body.linvel()), a = this.def.area, inA = (p, m = 0) => p[0] > a.x + m && p[0] < a.x + a.w - m && p[2] > a.z + m && p[2] < a.z + a.d - m;
    if (this.p[1] < this.def.pos[1] - 7 || this.p[1] < this.sim.course.killY) { this.dead = 5; this.body.setEnabled(false); this.sim.emit('steelieFall', { pos: this.p }); for (const m of this.sim.marbles) if (alive(m) && dist(m.p, this.p) < 14) { m.score += 1000; } return; }
    const rest = this.sim.t < (this.calm || 0), prey = rest ? null : this.sim.marbles.filter((m) => alive(m) && inA(m.p, -0.5) && Math.abs(m.p[1] - this.p[1]) < 3).sort((x, y) => dist(x.p, this.p) - dist(y.p, this.p))[0];
    if (prey && !this.angry) this.sim.emit('steelie', { pos: this.p }); this.angry = !!prey; this.param = prey ? 1 : 0;
    // A marble that lies still against it has been bullied enough: go home for a moment and let it get away.
    this.pin = prey && dist(prey.p, this.p) < this.r + R + 0.3 && len(prey.v) < 1.2 ? (this.pin || 0) + dt : Math.max(0, (this.pin || 0) - dt); if (this.pin > 1.6) { this.pin = 0; this.calm = this.sim.t + 1.8; }
    const target = prey ? add(prey.p, mul(prey.v, 0.25)) : this.def.pos, d = sub(target, this.p); d[1] = 0; const l = len(d), sp = (this.def.speed || 7) * (prey ? 1 : 0.5), want = l > 0.3 ? mul(d, Math.min(sp, l * 2.5) / l) : [0, 0, 0];
    // stay home: strong pull back inside the area
    if (!inA(this.p, 1)) { const cx = a.x + a.w / 2, cz = a.z + a.d / 2, h = norm([cx - this.p[0], 0, cz - this.p[2]]); want[0] = h[0] * sp; want[2] = h[2] * sp; }
    const F = [(want[0] - v[0]) * 3.2, 0, (want[2] - v[2]) * 3.2], m = this.body.mass(); this.body.applyImpulse(V(mul(F, m * dt)), true);
    for (const pm of this.sim.marbles) if (alive(pm) && dist(pm.p, this.p) < this.r + R + 0.04 && this.sim.t - (this.bump || -1) > 0.4) { this.bump = this.sim.t; this.sim.emit('clash', { i: pm.i, pos: pm.p }); const o = norm(sub(pm.p, this.p)), k = pm.body.mass() * (this.def.shove ?? 5); pm.body.applyImpulse(V([o[0] * k, 0.12 * k, o[2] * k]), true); }
  }
}
/** Crawling pool that dissolves marbles. {kind:'ink', path:[[x,y,z]..], speed, r, loop} */
class Ink extends Actor {
  constructor(sim, def, i) { super(sim, def, i); this.tr = track(def.path, def.loop); this.r = def.r || 1; this.danger = true; this.s = (def.phase || 0) * this.tr.T; }
  step(dt) { this.s += (this.def.speed || 2) * dt; const o = this.tr.at(this.s); this.p = o.p; this.q = yawQ(o.d[0], o.d[2]); this.param = this.s; for (const m of this.sim.marbles) if (alive(m) && !(m.shield > this.sim.t) && Math.hypot(m.p[0] - this.p[0], m.p[2] - this.p[2]) < this.r * 0.8 && Math.abs(m.p[1] - R - this.p[1]) < 0.7) { this.sim.kill(m, 'ink'); this.param = -1; } }
}
/** Jack-in-the-box / spring that hops along a path and swallows a marble it lands on. {kind:'hopper', path, hop (s per hop), height} */
class Hopper extends Actor {
  constructor(sim, def, i) { super(sim, def, i); this.danger = true; this.k = 0; this.x = def.phase || 0; this.P = def.loop ? def.path : [...def.path, ...def.path.slice(1, -1).reverse()]; }
  step(dt) {
    this.x += dt / (this.def.hop || 0.9); if (this.x >= 1) { this.x -= 1; this.k = (this.k + 1) % this.P.length; this.sim.emit('hop', { pos: this.p }); }
    const a = this.P[this.k], b = this.P[(this.k + 1) % this.P.length], rest = 0.3, t = clamp((this.x - rest) / (1 - rest)); this.p = [lerp(a[0], b[0], t), lerp(a[1], b[1], t) + 4 * t * (1 - t) * (this.def.height || 1.6), lerp(a[2], b[2], t)]; this.q = yawQ(b[0] - a[0], b[2] - a[2]); this.param = this.x;
    for (const m of this.near(0.95)) if (m.p[1] - R < this.p[1] + 1.1) this.sim.kill(m, 'gulp');
  }
}
/** Tiny critter to squash for bonus time. {kind:'mini', pos, area:{x,z,w,d}, bonus} */
class Mini extends Actor {
  constructor(sim, def, i) { super(sim, def, i); this.dir = sim.rand() * TAU; this.turn = 0; }
  step(dt) {
    if (this.mode === 2) { this.param = Math.min(1, this.param + dt * 2); return; } const a = this.def.area; this.turn -= dt; if (this.turn <= 0) { this.turn = 0.5 + this.sim.rand() * 1.2; this.dir += (this.sim.rand() - 0.5) * 2.4; }
    const foe = this.near(4)[0]; let d = [Math.sin(this.dir), 0, Math.cos(this.dir)], s = this.def.speed || 1.6; if (foe) { d = norm([this.p[0] - foe.p[0], 0, this.p[2] - foe.p[2]]); s *= 1.8; this.dir = Math.atan2(d[0], d[2]); }
    const n = add(this.p, mul(d, s * dt)); if (n[0] < a.x || n[0] > a.x + a.w || n[2] < a.z || n[2] > a.z + a.d) this.dir += Math.PI * (0.6 + this.sim.rand() * 0.8); else this.p = n; this.p = [clamp(this.p[0], a.x, a.x + a.w), this.p[1], clamp(this.p[2], a.z, a.z + a.d)]; this.q = yawQ(Math.sin(this.dir), Math.cos(this.dir)); this.param = 0;
    for (const m of this.near(R + 0.35)) { this.mode = 2; this.sim.addTime(m, this.def.bonus ?? 1, 'squash'); m.score += 250; this.sim.emit('squash', { i: m.i, pos: this.p }); break; }
  }
}
/** Gliding bird / paper plane that shoves marbles. {kind:'glider', path, speed, loop, shove} */
class Glider extends Actor {
  constructor(sim, def, i) { super(sim, def, i); this.tr = track(def.path, def.loop ?? true); this.s = (def.phase || 0) * this.tr.T; this.cool = 0; }
  step(dt) { this.s += (this.def.speed || 6) * dt; this.cool -= dt; const o = this.tr.at(this.s); this.p = o.p; this.q = yawQ(o.d[0], o.d[2]); this.param = this.s; if (this.cool <= 0) for (const m of this.near(1.15)) { const k = m.body.mass() * (this.def.shove ?? 7); m.body.applyImpulse(V([o.d[0] * k, k * 0.35, o.d[2] * k]), true); this.cool = 1; this.sim.emit('gust', { i: m.i, pos: m.p }); } }
}
export const ACTORS = { steelie: Steelie, ink: Ink, hopper: Hopper, mini: Mini, glider: Glider };
