// The race simulation: Rapier world, marble handling, hazards, rules. No drawing, no DOM, no wall clock.
// Runs identically in the browser and in Node (tests, autopilot course checks).
import { clamp, lerp, add, sub, mul, dot, norm, len, dist, qRot, rng } from './math.mjs';
import { shapeMesh } from './shapes.mjs';
import { R, SURFACES, moverPose, moverPeriod, blinkState } from './builder.mjs';
import { ACTORS } from './actors.mjs';

export const STEP = 1 / 120;
export const STRIDE = 10; // floats per entity in a frame: px py pz qx qy qz qw a b c
export const MODE = { hidden: 0, rolling: 1, dizzy: 2, broken: 3, finished: 4, flying: 5 };
export const MARBLES = [ // handling differences are deliberately gentle; every marble can win every course
  { id: 'glass', name: "Cat's eye", accel: 1, top: 1, density: 1, bounce: 1, grip: 1, tough: 1 },
  { id: 'steel', name: 'Ball bearing', accel: 0.86, top: 1.06, density: 2.6, bounce: 0.7, grip: 0.95, tough: 1.35 },
  { id: 'wood', name: 'Beechwood', accel: 1.1, top: 0.94, density: 0.6, bounce: 0.9, grip: 1.12, tough: 1.1 },
  { id: 'rubber', name: 'Super ball', accel: 1, top: 1, density: 0.8, bounce: 2.4, grip: 1.2, tough: 2 },
  { id: 'galaxy', name: 'Pocket galaxy', accel: 1.05, top: 1.08, density: 1.1, bounce: 1, grip: 0.92, tough: 0.9 },
  { id: 'opal', name: 'Fire opal', accel: 1.12, top: 1.02, density: 0.9, bounce: 1.1, grip: 0.98, tough: 0.8 },
];
const inBox = (b, p, m = 0) => p[0] > b.x - m && p[0] < b.x + b.w + m && p[1] > b.y - m && p[1] < b.y + b.h + m && p[2] > b.z - m && p[2] < b.z + b.d + m;
const V = (v) => ({ x: v[0], y: v[1], z: v[2] }), A = (v) => [v.x, v.y, v.z], Q = (q) => ({ x: q[0], y: q[1], z: q[2], w: q[3] });
/** What a marble has done and won so far: put aside while the toymaker shows a piece of the course with it, and given back afterwards. */
export const OWN = ['score', 'progress', 'check', 'safe', 'history', 'falls', 'won', 'haven', 'again', 'back', 'crystals', 'distance', 'top'];

export class Sim {
  /** options: players 1|2, marbles [type ids], timed, seconds (clock override), carry (how many of those were saved on earlier courses), assist (gentler deaths) */
  constructor(RAPIER, course, options = {}) {
    this.R = RAPIER; this.course = course; this.opt = { players: 1, marbles: ['glass', 'steel'], timed: true, assist: false, carry: 0, ...options };
    this.t = 0; this.frame = 0; this.events = []; this.phase = 'ready'; this.rand = rng(course.seed || course.id);
    const w = this.world = new RAPIER.World({ x: 0, y: -course.gravity, z: 0 }); w.timestep = STEP;
    if ('numSolverIterations' in w.integrationParameters) w.integrationParameters.numSolverIterations = 6;
    this.info = new Map(); // collider handle -> {surf, mat, kind, mover, prop, actor, marble}
    this.fixed = w.createRigidBody(RAPIER.RigidBodyDesc.fixed());
    const flags = RAPIER.TriMeshFlags.FIX_INTERNAL_EDGES_TWO_SIDED ?? RAPIER.TriMeshFlags.FIX_INTERNAL_EDGES;
    for (const s of course.statics) {
      if (s.kind === 'ghost') continue; const pos = s.positions; let v = pos;
      if (s.kind === 'skirt') { v = pos.slice(); for (let k = 0; k < v.length; k += 12) { v[k + 1] -= 0.06; v[k + 4] -= 0.06; } }
      this.collider(RAPIER.ColliderDesc.trimesh(v, s.indices, flags), this.fixed, s.mat, { kind: 'static' });
    }
    this.movers = course.movers.map((m, i) => {
      const pose = moverPose(m, 0), body = w.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(...pose.p).setRotation(Q(pose.q)));
      const c = m.ghost ? null : this.collider(this.shapeDesc(m.shape, true), body, m.mat, { kind: 'mover', mover: i });
      for (const f of m.fence) this.collider(RAPIER.ColliderDesc.cuboid(f.size[0] / 2, f.size[1] / 2, f.size[2] / 2).setTranslation(...f.at), body, 'rail', { kind: 'mover', mover: i });
      const o = { m, body, c, pose, prev: { p: pose.p, q: pose.q }, solid: 1, shake: 0, touched: -1, fall: 0, open: 0 }; if (m.wake) { o.pose = this.asleep(o, pose); o.prev = { p: o.pose.p, q: o.pose.q }; body.setTranslation(V(o.pose.p), true); } return o;
    });
    this.props = course.props.map((p, i) => {
      const body = w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(...p.pos).setRotation(Q(p.quat)).setLinearDamping(0.05).setAngularDamping(0.15).setSleeping(true));
      this.collider(this.shapeDesc(p.shape, false).setDensity(p.density), body, p.mat, { kind: 'prop', prop: i }); if (p.friction !== undefined) body.collider(0).setFriction(p.friction); return { p, body };
    });
    this.marbles = []; for (let i = 0; i < this.opt.players; i++) this.addMarble(i);
    this.actors = course.actors.map((a, i) => { const Kind = ACTORS[a.kind]; if (!Kind) throw new Error('Unknown actor ' + a.kind); const o = new Kind(this, a, i); return o; });
    this.taken = course.crystals.map(() => 0); this.crystalCount = 0; this.checkpoint = -1; this.heldFor = 0; /* seconds the clock stood still for a showing */ this.quiet = 0; /* and until when it still does */
    this.path = course.path; this.queue = null;
    w.step(); // settles broad phase so the first frame has contacts
  }
  collider(desc, body, mat, info) {
    const surf = SURFACES[mat] || SURFACES.floor, r = this.R;
    desc.setFriction(surf.friction).setRestitution(surf.bounce).setFrictionCombineRule(r.CoefficientCombineRule.Multiply).setRestitutionCombineRule(r.CoefficientCombineRule.Max);
    const c = this.world.createCollider(desc, body); this.info.set(c.handle, { mat, surf, ...info }); return c;
  }
  shapeDesc(s, kinematic) {
    const D = this.R.ColliderDesc;
    if (s.type === 'box') return D.cuboid(s.size[0] / 2, s.size[1] / 2, s.size[2] / 2);
    if (s.type === 'bar') return D.cuboid(s.len / 2, s.h / 2, s.w / 2);
    if (s.type === 'ball') return D.ball(s.r); if (s.type === 'cone') return D.cone(s.h / 2, s.r); if (s.type === 'cyl') return D.cylinder(s.h / 2, s.r);
    const g = shapeMesh(s); return kinematic ? D.trimesh(g.positions, g.indices) : D.convexHull(g.positions);
  }
  addMarble(i) {
    const type = MARBLES.find((m) => m.id === this.opt.marbles[i]) || MARBLES[0], sp = i ? this.course.spawn2 || add(this.course.spawn, [1.4, 0, -1.4]) : this.course.spawn, r = this.R;
    const body = this.world.createRigidBody(r.RigidBodyDesc.dynamic().setTranslation(...sp).setCcdEnabled(true).setLinearDamping(0.05).setAngularDamping(0.25).setCanSleep(false));
    const c = this.collider(r.ColliderDesc.ball(R).setDensity(type.density), body, 'floor', { kind: 'marble', marble: i });
    c.setFriction(1.05); c.setRestitution(0); c.setRestitutionCombineRule(r.CoefficientCombineRule.Max);
    this.marbles.push({ i, type, body, c, mode: MODE.rolling, p: sp.slice(), v: [0, 0, 0], grounded: false, n: [0, 1, 0], air: 0, ground: null, support: [0, 0, 0], safe: { p: sp.slice(), t: 0 }, history: [], timer: 0, falls: 0, score: 0, crystals: 0, finishT: null, progress: 0, time: this.opt.seconds ?? this.course.time, out: false, flight: 0, top: 0, input: { x: 0, z: 0, turbo: false }, peakY: sp[1], lastImpact: -1, distance: 0, cooldown: {} });
  }
  emit(type, data = {}) { this.events.push({ type, t: this.t, ...data }); }
  drain() { const e = this.events; this.events = []; return e; }
  start() { this.phase = 'run'; this.emit('start'); }

  /** Advance one fixed step. inputs: one {x, z, turbo} per marble, x/z in world axes, length <= 1. */
  step(inputs = []) {
    const w = this.world, dt = STEP; this.t += dt; this.frame++;
    for (const [i, o] of this.movers.entries()) this.stepMover(o, i, dt);
    for (const a of this.actors) a.step(dt);
    for (const m of this.marbles) this.controlMarble(m, inputs[m.i] || { x: 0, z: 0 }, dt);
    w.step();
    for (const m of this.marbles) this.afterStep(m, dt);
    if (this.phase === 'run') this.rules(dt);
  }
  stepMover(o, i, dt) {
    const m = o.m; o.prev = { p: o.pose.p, q: o.pose.q }; o.pose = moverPose(m, this.t, { p: null, q: null });
    if (m.wake) { const w = m.wake, on = this.marbles.some((q) => (q.mode === MODE.rolling || q.mode === MODE.dizzy) && w.boxes.some((b) => inBox(b, q.p))); o.open = clamp(o.open + (on ? dt / w.rise : -dt / w.fall)); o.pose = this.asleep(o, o.pose); }
    if (m.blink) { const s = blinkState(m.blink, this.t); if (s < 0.5 && o.solid >= 0.5) { o.c?.setEnabled(false); this.emit('blink', { pos: o.pose.p, on: false }); } if (s >= 0.5 && o.solid < 0.5) { o.c?.setEnabled(true); this.emit('blink', { pos: o.pose.p, on: true }); } o.solid = s; }
    if (m.crumble && o.touched >= 0) {
      const age = this.t - o.touched, d = m.crumble.delay ?? 0.9, back = m.crumble.respawn ?? 5;
      o.shake = age < d ? age / d : 0;
      if (age > d) { if (!o.fall) { o.c.setEnabled(false); this.emit('crumble', { pos: o.pose.p }); } o.fall = age - d; o.pose = { p: add(o.pose.p, [0, -14 * o.fall ** 2, 0]), q: o.pose.q }; o.solid = clamp(1 - o.fall * 1.2); }
      if (age > d + back) { o.touched = -1; o.fall = 0; o.solid = 1; o.shake = 0; o.c.setEnabled(true); o.pose = moverPose(m, this.t, { p: null, q: null }); this.emit('blink', { pos: o.pose.p, on: true }); }
    }
    const q0 = o.prev.q, q1 = o.pose.q; if (q0[0] * q1[0] + q0[1] * q1[1] + q0[2] * q1[2] + q0[3] * q1[3] < 0) o.pose.q = q1.map((x) => -x); // the same attitude has two signs: a change of sign would be taken for a whole turn within one step, and fling whatever rides on the piece
    if (o.fall) o.body.setTranslation(V(o.pose.p), true); else { o.body.setNextKinematicTranslation(V(o.pose.p)); o.body.setNextKinematicRotation(Q(o.pose.q)); }
  }
  /** A piece with `wake: {boxes, rise, fall, sink}` lies `sink` units under its place until a marble enters one of the boxes, comes up within `rise` seconds and goes down again when all have left. */
  asleep(o, pose) { return { p: add(pose.p, [0, -o.m.wake.sink * (1 - o.open * o.open * (3 - 2 * o.open)), 0]), q: pose.q }; }
  // Which surface is underfoot, its normal, its velocity at the contact and what else is being touched.
  // The shoulder of a guard rail is not ground: if it were, the drive would push a marble straight up and over it.
  probe(m) {
    let best = null; m.touch = [];
    this.world.contactPairsWith(m.c, (other) => {
      const info = this.info.get(other.handle); if (!info) return;
      this.world.contactPair(m.c, other, (man, flipped) => {
        if (!man.numContacts()) return; let near = false; for (let k = 0; k < man.numContacts(); k++) if (man.contactDist(k) < 0.03) near = true; if (!near) return;
        const q = man.normal(), s = flipped ? 1 : -1, n = [q.x * s, q.y * s, q.z * s]; m.touch.push({ info, n, other });
        if (n[1] > (info.mat === 'rail' ? 0.75 : 0.35) && (!best || n[1] > best.n[1])) best = { info, n, other };
      });
    });
    return best;
  }
  controlMarble(m, input, dt) {
    if (m.mode === MODE.hidden || m.mode === MODE.broken) return;
    const b = m.body, c = this.course, ty = m.type; m.p = A(b.translation()); m.v = A(b.linvel());
    const g = this.probe(m), v = m.v; m.wasGrounded = m.grounded; m.grounded = !!g; if (g && !m.wasGrounded) m.hang = m.air; /* how long the jump was that ends here */ m.air = g ? 0 : m.air + dt;
    if (g) {
      m.n = g.n; m.ground = g.info;
      const body = g.other.parent(), was = m.support, on = g.info.mover ?? -1; m.support = [0, 0, 0];
      if (body && !body.isFixed()) { const s = body.velocityAtPoint(V(add(m.p, mul(g.n, -R)))); m.support = A(s); }
      // Moving pieces carry a marble with them, as if it were gripped, instead of sliding out from under it.
      if (on >= 0) { const d = m.on === on ? sub(m.support, was) : [0, 0, 0]; d[1] = 0; if (d[0] || d[2]) { v[0] += d[0]; v[2] += d[2]; b.setLinvel(V(v), true); } }
      m.on = on;
      if (g.info.mover !== undefined) { const o = this.movers[g.info.mover]; if (o.m.crumble && o.touched < 0) { o.touched = this.t; this.emit('crack', { pos: o.pose.p }); } }
    }
    let ix = input.x || 0, iz = input.z || 0; const il = Math.hypot(ix, iz); if (il > 1) { ix /= il; iz /= il; }
    if (m.mode === MODE.dizzy) { const a = Math.sin(this.t * 5) * 0.9, q = 0.45; [ix, iz] = [(ix * Math.cos(a) - iz * Math.sin(a)) * q, (ix * Math.sin(a) + iz * Math.cos(a)) * q]; }
    if (m.mode === MODE.finished || this.phase === 'ready') ix = iz = 0;
    m.input = { x: ix, z: iz, turbo: !!input.turbo };
    if (this.phase === 'run' && this.trapped(m, ix, iz, dt)) return;
    const n = m.grounded ? m.n : [0, 1, 0], mass = b.mass(); let F = [0, 0, 0];
    const rel = sub(v, m.support), vn = dot(rel, n), vt = sub(rel, mul(n, vn)), sp = len(vt), surf = m.ground?.surf || SURFACES.floor;
    const reversed = c.slope < 0 !== this.zoneOf('reverse', m.p);
    if (m.flight > 0) m.flight = Math.max(0, m.flight - dt);
    else if (il > 0.02 && (ix || iz)) {
      const d0 = [ix, 0, iz], mag = Math.hypot(ix, iz), t = norm(sub(d0, mul(n, dot(d0, n)))), turbo = m.input.turbo;
      const grip = (m.grounded ? (surf.grip ?? 1) : 0.3) * ty.grip, top = (turbo ? 15 : 10.5) * ty.top, acc = (turbo ? 34 : 25) * ty.accel * grip;
      const along = dot(vt, t), room = clamp(1 - along / top, along < 0 ? 0 : -0.15, 1.6);
      F = add(F, mul(t, acc * mag * room)); // drive
      // Steer: bleed off sideways slip. Much less of it in the air, and never the push of a pad that has only just fired: a nudge to one side must not spoil a jump.
      const side = sub(vt, mul(t, along)), push = m.push && this.t < m.push.until ? Math.max(0, dot(side, m.push.dir)) : 0; F = add(F, mul(push ? sub(side, mul(m.push.dir, push)) : side, (m.grounded ? -3.4 : -1.3) * grip * mag));
    } else if (m.grounded && m.mode !== MODE.finished) { // gentle natural braking when the player lets go
      F = add(F, mul(vt, -(1.15 + (sp < 1.5 ? 1.4 : 0)) * (surf.grip ?? 1)));
    }
    if (m.grounded) {
      if (reversed) { const gv = [0, -c.gravity, 0], h = c.slope < 0 && c.slope !== -1 && il > 0.02 ? m.touch.reduce((a, q) => (q.n[1] > 0.75 && q.info.mat !== 'rail' && q.n[0] * ix + q.n[2] * iz < a[0] * ix + a[2] * iz - 1e-3 ? q.n : a), n) : n /* in a crease between two hills the one it is pushed against pulls it up, or it would sit there for good */, gt = sub(gv, mul(h, dot(gv, h))); F = add(F, mul(gt, -1 - Math.abs(c.slope || 1))); } // everything you know is wrong. slope: -0.6 pulls uphill with six tenths of the weight
      if (surf.drag) F = add(F, mul(vt, -surf.drag));
      if (m.mode === MODE.finished) F = add(F, mul(vt, -4));
    }
    for (const z of c.zones) this.applyZone(z, m, F, dt);
    F = this.zoneF || F; this.zoneF = null;
    b.applyImpulse(V(mul(F, mass * dt)), true); m.vBefore = v;
  }
  zoneOf(kind, p) { for (const z of this.course.zones) if (z.kind === kind && inBox(z.box, p)) return true; return false; }
  zoneActive(z, t = this.t) { if (z.with) return this.movers.find((o) => o.m.id === z.with).open >= 1; /* works while the piece it belongs to is awake */ if (!z.period) return true; const x = ((((t / z.period + (z.phase || 0)) % 1) + 1) % 1); return x < (z.on ?? 1); }
  applyZone(z, m, F) {
    const cur = this.zoneF || F, p = m.p;
    if (z.kind === 'wind') { if (inBox(z.box, p) && this.zoneActive(z)) this.zoneF = add(cur, z.force); return; }
    if (z.kind === 'well') { const d = sub(z.pos, p), l = len(d); if (l < z.r && l > 0.2) { if (!(m.shield > this.t && len(m.v) < 4)) this.zoneF = add(cur, mul(d, (z.pull * (1 - l / z.r) ** 1.2) / l)); /* no tug on a marble that has only just come back */ if (z.core && l < z.core) this.kill(m, 'void'); } return; }
    if (z.kind === 'hazard') { if (inBox(z.box, p) && m.mode !== MODE.finished && (!z.with || this.zoneActive(z))) this.kill(m, z.cause); return; }
    if (z.kind === 'reverse' || !inBox(z.box, p)) return;
    if (z.kind === 'award') return this.award(z, m);
    const key = this.course.zones.indexOf(z); if ((m.cooldown[key] || 0) > this.t) return;
    if (z.kind === 'boost') { const s = dot(m.v, z.dir); if (s < z.speed) m.body.setLinvel(V(add(sub(m.v, mul(z.dir, s)), mul(z.dir, z.speed))), true); m.cooldown[key] = this.t + 0.35; m.push = { dir: z.dir, until: this.t + 0.3 }; if (z.free) m.flight = Math.max(m.flight, z.free); this.emit('boost', { i: m.i, pos: p, dir: z.dir }); }
    else if (z.kind === 'bounce') { m.body.setLinvel({ x: m.v[0], y: z.up, z: m.v[2] }, true); m.cooldown[key] = this.t + 0.4; m.peakY = p[1]; m.soft = this.t + 6; this.emit('bounce', { i: m.i, pos: p }); }
    else if (z.hold && !this.held(z, m)) return; // a catapult that first catches the marble
    else if (z.kind === 'launch') { const d = sub(z.to, p), t = z.t; m.body.setLinvel({ x: d[0] / t, y: d[1] / t + 0.5 * this.course.gravity * t, z: d[2] / t }, true); m.flight = Math.max(t * 0.96, z.free || 0); m.cooldown[key] = this.t + 1; m.soft = this.t + t + 0.6; this.emit('launch', { i: m.i, pos: p, to: z.to, dur: t }); }
  }
  /** Points for a feat, once per marble and `group`: for landing here out of a real jump, or with z.pass for coming through. points: one number, or one for every strip of z.step units along z.axis from z.from on. */
  award(z, m) {
    if (this.phase !== 'run' || m.shown || (m.mode !== MODE.rolling && m.mode !== MODE.dizzy) || (!z.pass && !(m.grounded && !m.wasGrounded && m.hang > 0.2)) || (m.won ||= {})[z.group]) return;
    const L = [z.points].flat(), k = L.length > 1 ? clamp(Math.floor((m.p[z.axis === 'x' ? 0 : 2] - z.from) / z.step), 0, L.length - 1) : 0; m.won[z.group] = true; m.score += L[k]; this.emit('award', { i: m.i, pos: m.p, points: L[k], group: z.group });
  }
  /** Keeps a marble in the middle of a catapult for z.hold seconds. True when it is time to let fly. */
  held(z, m) {
    const C = m.caught, b = z.box; if (!C || C.z !== z || this.t > C.until + 0.2) { m.caught = { z, until: this.t + z.hold }; this.emit('caught', { i: m.i, pos: m.p }); } else if (this.t >= C.until) { m.caught = null; return true; }
    m.flight = 0.05; m.body.setLinvel({ x: (b.x + b.w / 2 - m.p[0]) * 9, y: m.v[1], z: (b.z + b.d / 2 - m.p[2]) * 9 }, true); return false;
  }
  afterStep(m, dt) {
    if (m.mode === MODE.hidden) return;
    if (m.nest && m.shield < this.t + 0.1) { if (this.actors.some((a) => a.danger && a.haunts(m.p))) m.shield = this.t + 0.1; else m.nest = false; } // back on a creature's round: the shield holds until the marble has left it
    if (m.mode === MODE.broken) { m.timer -= dt; if (m.timer <= 0 && !m.out && !(m.timer > -1.6 && this.swept(add(m.safe.p, [0, -0.3, 0]), 1.6))) this.respawn(m); return; } // let a turning beam go by first
    const b = m.body, p = A(b.translation()), v = A(b.linvel()); m.distance += dist(p, m.p); m.p = p; m.top = Math.max(m.top, len(v));
    // impacts: how much velocity the solver removed this step
    const dv = len(sub(v, m.vBefore || v)), hit = dv - this.course.gravity * dt * 2;
    if (hit > 1.2 && this.t - m.lastImpact > 0.06 && m.flight <= 0) { const g = this.probe(m) , T = m.touch[0]; m.lastImpact = this.t; this.emit('impact', { i: m.i, pos: p, speed: hit, mat: T?.info.mat || m.ground?.mat || 'floor', kind: T?.info.kind || 'static', normal: T?.n || [0, 1, 0] }); }
    if (!m.grounded) m.peakY = Math.max(m.peakY, p[1]);
    else if (!m.wasGrounded) {
      const drop = m.peakY - p[1], soft = m.ground?.mat === 'bouncy' || (m.soft || 0) > this.t || this.course.softLandings, k = m.type.tough * (this.opt.assist ? 1.8 : 1);
      if (!soft && drop > 9 * k) this.kill(m, 'shatter'); else if (!soft && drop > 5.2 * k) { m.mode = MODE.dizzy; m.timer = 1.6; this.emit('dizzy', { i: m.i, pos: p }); }
      else if (drop > 0.8) this.emit('land', { i: m.i, pos: p, drop });
      m.peakY = p[1];
    } else m.peakY = p[1];
    if (m.mode === MODE.dizzy && (m.timer -= dt) <= 0) m.mode = MODE.rolling;
    if (p[1] < this.course.killY || (m.air > 0.9 && !m.flight && v[1] < -14 && p[1] < m.peakY - 6 && this.belowEverything(m))) this.kill(m, 'fall');
    if (this.frame % 30 === m.i) this.remember(m);
    this.trackProgress(m);
    if (m.mode === MODE.rolling || m.mode === MODE.dizzy) {
      if (!m.shown) this.course.crystals.forEach((c, k) => { if (!this.taken[k] && dist(c, p) < 1.05) { this.taken[k] = 1; this.crystalCount++; m.crystals++; m.score += 1000; this.emit('crystal', { i: m.i, pos: c, k }); } });
      if (!m.shown) this.course.checkpoints.forEach((c, k) => { const had = m.check ?? -1; if (k > had && inBox(c.box, p)) { m.check = k; m.safe = { p: c.spawn.slice(), t: this.t }; m.history = [m.safe]; m.score += 500 * (k - had); this.emit('checkpoint', { i: m.i, k, pos: c.spawn }); } });
      for (const c of this.course.havens || []) if (inBox(c.box, p)) { if (m.haven !== c) { m.haven = c; m.safe = { p: c.spawn.slice(), t: this.t }; m.history = [m.safe]; } } else if (m.haven === c) m.haven = null;
      if (inBox(this.course.goal.box, p) && this.phase === 'run' && !m.shown) this.finish(m);
    }
  }
  // A lost cause: nothing underneath, nor where the marble is heading, and no updraught to catch it.
  belowEverything(m) {
    const { p, v } = m, T = [0, 0.2, 0.4, 0.6]; for (const z of this.course.zones) if (z.kind === 'wind' && z.force[1] > 0 && T.some((t) => inBox(z.box, [p[0] + v[0] * t, p[1] + v[1] * t - 14 * t * t, p[2] + v[2] * t], 0.5))) return false;
    return T.every((t) => !this.world.castRay(new this.R.Ray({ x: p[0] + v[0] * t, y: p[1], z: p[2] + v[2] * t }, { x: 0, y: -1, z: 0 }), 60, true, undefined, undefined, undefined, m.body));
  }
  // Would a marble put down here be hit by a moving piece at some point of its round? The piece is tried in every pose it
  // takes against a ball a little bigger than a marble, held just clear of the floor, so lifts and ferries do not count.
  // A slow beam that turns over a whole floor leaves time to get out of its way: those are only looked at with `soon`, for the next so many seconds.
  swept(p, soon = 0) {
    const at = add(p, [0, 0.4, 0]), r = 0.8, r0 = this.R; this.big ||= new r0.Ball(r);
    for (const o of this.movers) {
      const m = o.m, s = m.shape; if (m.ghost || !m.motion.length) continue;
      const slow = m.motion.every((k) => k.type === 'spin') && ['bar', 'box', 'cross'].includes(s.type) && moverPeriod(m) / (s.type === 'cross' ? 4 : 2) > 2.2; if (slow !== soon > 0) continue;
      if (!o.sweep || slow) { const T = slow ? soon : moverPeriod(m), t0 = slow ? this.t : 0, n = Math.min(200, Math.max(24, Math.ceil(T / 0.05))), off = s.type === 'hammer' ? [0, -s.arm, 0] : [0, 0, 0]; let reach; if (s.type === 'box') reach = Math.hypot(...s.size) / 2; else if (s.type === 'bar') reach = Math.hypot(s.len, s.h, s.w) / 2; else if (s.type === 'wedge') reach = Math.hypot(...s.size) / 2; else if (s.type === 'ridge' || s.type === 'mallet') reach = Math.hypot(s.w, s.len, s.h); else reach = Math.hypot(s.r, (s.h || 0) / 2);
        o.sweep = { reach: reach + r, shape: ['hammer', 'ring', 'gear', 'cross'].includes(s.type) ? new r0.Cylinder(s.h / 2, s.r) : this.shapeDesc(s, false).shape, at: Array.from({ length: n }, (_, k) => { const q = moverPose(m, t0 + (k / n) * T, { p: null, q: null }); return { p: add(q.p, qRot(q.q, off)), q: q.q }; }) }; }
      for (const q of o.sweep.at) if (dist(q.p, at) < o.sweep.reach && o.sweep.shape.intersectsShape(V(q.p), Q(q.q), this.big, V(at), { x: 0, y: 0, z: 0, w: 1 })) return true;
    }
    return false;
  }
  /** Would a marble put down at p and left alone still be on the board after six seconds? Follows it down the slope with rays, on fixed terrain only: walls stop it, a bead or a guard rail does not count. */
  stays(p) {
    const c = this.course, w = this.world, dt = 1 / 20, still = (o) => this.info.get(o.handle)?.kind === 'static'; let [x, y, z] = p, vx = 0, vz = 0, idle = 0;
    for (let t = 0; t < 6; t += dt) {
      const h = w.castRayAndGetNormal(new this.R.Ray({ x, y: y + 0.3, z }, { x: 0, y: -1, z: 0 }), 5, true, undefined, undefined, undefined, undefined, still); if (!h) return false; y = y + 0.3 - h.timeOfImpact + R;
      const n = h.normal, s = c.slope < 0 !== this.zoneOf('reverse', [x, y, z]) ? -Math.abs(c.slope || 1) : 1, a = c.gravity * n.y * s * dt * 5 / 7, v = Math.hypot(vx, vz), slow = 1 - (1 + (v < 1.5 ? 1.2 : 0)) * dt; // a rolling ball, and a little less braking than controlMarble has
      vx = (vx + a * n.x) * slow; vz = (vz + a * n.z) * slow; const u = Math.hypot(vx, vz); if (u < 0.05) { if ((idle += dt) > 0.3) return true; continue; } idle = 0;
      const o = w.castRayAndGetNormal(new this.R.Ray({ x, y, z }, { x: vx / u, y: 0, z: vz / u }), R + u * dt, true, undefined, undefined, undefined, undefined, still); if (o && o.normal.y < 0.6) { const k = Math.hypot(o.normal.x, o.normal.z) || 1, i = o.normal.x / k, j = o.normal.z / k, d = Math.min(0, vx * i + vz * j); vx -= d * i; vz -= d * j; }
      x += vx * dt; z += vz * dt;
    }
    return true;
  }
  // Safe ground = still solid under a cross of points around the marble, on fixed terrain, away from danger.
  remember(m) {
    if (!m.grounded || m.ground?.kind !== 'static' || m.mode !== MODE.rolling || m.n[1] < 0.93 || m.ground.surf.grip) return;
    for (const z of this.course.zones) if ((z.kind === 'hazard' || z.kind === 'wind') && inBox(z.box, m.p, 1.5)) return;
    for (const z of this.course.zones) if (['boost', 'launch'].includes(z.kind) && inBox(z.box, m.p, 1)) return; // coming back on a pad fires it at once, from a standstill
    for (const z of this.course.zones) if (z.kind === 'well' && dist(z.pos, m.p) < z.r + 0.5) return;
    for (const a of this.actors) if (a.danger && dist(a.p, m.p) < 3.5) return;
    for (const [dx, dz] of [[1.1, 0], [-1.1, 0], [0, 1.1], [0, -1.1]]) { const h = this.world.castRay(new this.R.Ray({ x: m.p[0] + dx, y: m.p[1] + 0.3, z: m.p[2] + dz }, { x: 0, y: -1, z: 0 }), 1.6, true, undefined, undefined, undefined, m.body); if (!h || this.info.get(h.collider.handle)?.kind !== 'static') return; }
    if (this.swept(m.p) || (m.n[1] < 0.9999 && !this.stays(m.p))) return;
    m.history.push({ p: add(m.p, [0, 0.35, 0]), t: this.t }); if (m.history.length > 8) m.history.shift();
    m.safe = m.history[Math.max(0, m.history.length - 2)];
  }
  // How far along the route the marble is. Waypoints jumped over by a shortcut are paid for as well.
  advance(m, to) { if (to > m.progress) { if (!m.shown) m.score += 100 * (to - m.progress); m.progress = to; } }
  trackProgress(m) {
    const P = this.path; for (let k = m.progress; k < Math.min(P.length, m.progress + 3); k++) if (dist(P[k].p, m.p) < Math.max(2.6, P[k].r * 1.6)) this.advance(m, k + 1);
    // A shortcut rejoins the road further on: only counts with the marble standing on that very floor, right by the waypoint.
    if (this.frame % 6 || !m.grounded || (m.mode !== MODE.rolling && m.mode !== MODE.dizzy)) return;
    for (let k = P.length - 1; k > m.progress + 2; k--) if (!P[k].on && Math.abs(P[k].p[1] + R - m.p[1]) < 1.1 && Math.hypot(P[k].p[0] - m.p[0], P[k].p[2] - m.p[2]) < 1.8) { this.advance(m, k + 1); break; }
  }
  // Ways a marble can be stuck for good, none of which can happen to somebody who is simply waiting:
  // held from opposite sides by a moving piece for half a second (popped out beside it), or pushed in directions all round
  // for four seconds without getting anywhere (put back at the last safe place). None counts as a fall.
  trapped(m, ix, iz, dt) {
    if (m.mode !== MODE.rolling) { m.pinch = 0; m.held = null; return false; }
    m.jam = !m.grounded && m.touch.length && len(m.v) < 0.3 ? (m.jam || 0) + dt : 0; if (m.jam > 1.5) { m.jam = 0; if (!this.popOut(m)) this.rescue(m); return true; } // hanging in a slit, off the ground
    const T = m.touch, pinched = T.some((a) => a.info.kind === 'mover' && this.movers[a.info.mover].m.motion.length && T.some((b) => dot(a.n, b.n) < -0.5)); m.pinch = pinched ? (m.pinch || 0) + dt : Math.max(0, (m.pinch || 0) - dt);
    if (m.pinch > 0.5) { m.pinch = 0; if (!this.popOut(m)) this.rescue(m); return true; }
    // Wedged between two fixed things, say a rim and the end of a rail, or a ledge and the slab over it, and pushing in vain for more than a second.
    m.wedge = Math.hypot(ix, iz) > 0.5 && len(m.v) < 0.15 && T.some((a) => T.some((b) => a.n[0] * b.n[0] + a.n[2] * b.n[2] < -0.6 || a.n[1] * b.n[1] < -0.6)) ? (m.wedge || 0) + dt : 0; if (m.wedge > 1.2) { m.wedge = 0; if (!this.popOut(m)) this.rescue(m); return true; }
    const on = T.find((a) => a.info.kind === 'mover')?.info.mover ?? -1, o = on >= 0 ? this.movers[on].pose.p : [0, 0, 0], x = m.p[0] - o[0], z = m.p[2] - o[2], h = m.held;
    if (!h || h.on !== on || Math.hypot(x - h.x, z - h.z) > 0.6) { m.held = { on, x, z, t: 0, a: 0, run: 0, tried: [] }; return false; }
    h.t += dt; if (Math.hypot(ix, iz) < 0.5) { h.run = 0; return false; }
    const a = Math.atan2(iz, ix), turn = (p, q) => Math.abs(Math.atan2(Math.sin(p - q), Math.cos(p - q))); if (turn(a, h.a) > 0.5) { h.a = a; h.run = 0; } h.run += dt;
    if (h.run > 0.6 && !h.tried.some((q) => turn(q, h.a) < 0.3)) h.tried.push(h.a);
    if (h.t < 4 || h.tried.length < 3) return false; const s = [...h.tried].sort((p, q) => p - q), gap = Math.max(...s.map((p, k) => (k + 1 < s.length ? s[k + 1] : s[0] + 2 * Math.PI) - p));
    if (gap > 2.7) return false; this.rescue(m); return true;
  }
  /** Moves the marble to the nearest free spot on a floor close by. False when there is none. */
  popOut(m) {
    const w = this.world, still = { x: 0, y: 0, z: 0, w: 1 }, ball = (this.small ||= new this.R.Ball(R * 0.98)), fixed = (c) => this.info.get(c.handle)?.kind === 'static';
    for (const r of [0.6, 0.8, 1, 1.3, 1.6, 2, 2.5]) for (let k = 0; k < 16; k++) {
      const a = (k / 16) * 2 * Math.PI, d = { x: Math.cos(a), y: 0, z: Math.sin(a) }, x = m.p[0] + d.x * r, z = m.p[2] + d.z * r; if (w.castRay(new this.R.Ray(V(m.p), d), r + R, true, undefined, undefined, undefined, m.body, fixed)) continue;
      const h = w.castRayAndGetNormal(new this.R.Ray({ x, y: m.p[1] + 0.1, z }, { x: 0, y: -1, z: 0 }), 4, true, undefined, undefined, undefined, m.body); if (!h || h.normal.y < 0.85 || h.timeOfImpact < R - 0.2) continue;
      const q = [x, m.p[1] + 0.1 - h.timeOfImpact + R + 0.04, z]; if (w.intersectionWithShape(V(q), still, ball, undefined, undefined, undefined, m.body)) continue;
      m.body.setTranslation(V(q), true); m.body.setLinvel({ x: 0, y: 0, z: 0 }, true); m.body.setAngvel({ x: 0, y: 0, z: 0 }, true); m.p = q; m.v = [0, 0, 0]; m.vBefore = [0, 0, 0]; m.peakY = q[1]; m.held = null; m.lastImpact = this.t; this.emit('freed', { i: m.i, pos: q }); return true;
    }
    return false;
  }
  /** Puts a marble that cannot get out of somewhere back on the road, at the last safe place that is not right here. */
  rescue(m) {
    const c = this.course, far = (p) => dist(p, m.p) > 2.5, list = [...m.history.map((h) => h.p), m.check >= 0 ? c.checkpoints[m.check].spawn : c.spawn], p = list.slice(0, -1).reverse().find(far) || list.at(-1);
    m.safe = { p: p.slice(), t: this.t }; m.history = [m.safe]; m.pinch = 0; m.held = null; this.respawn(m);
  }
  kill(m, cause) {
    if (m.mode === MODE.broken || m.mode === MODE.hidden || m.mode === MODE.finished) return;
    m.mode = MODE.broken; m.timer = cause === 'fall' ? 1.0 : 1.5; m.falls++; this.emit('death', { i: m.i, pos: m.p, cause, vel: m.v, again: this.sameAgain(m) });
    m.body.setEnabled(false);
  }
  /** How many times in a row the marble will then have come back at this very place. */
  sameAgain(m) { return m.back && dist(m.back, m.safe.p) < 4 ? (m.again || 0) + 1 : 0; }
  respawn(m) {
    const p = m.safe.p; m.body.setEnabled(true); m.body.setTranslation(V(p), true); m.body.setLinvel({ x: 0, y: 0, z: 0 }, true); m.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
    m.mode = MODE.rolling; m.p = p.slice(); m.v = [0, 0, 0]; m.vBefore = [0, 0, 0]; m.air = 0; m.peakY = p[1]; m.grounded = false; m.flight = 0; m.lastImpact = this.t; m.again = this.sameAgain(m); m.back = p.slice(); m.shield = this.t + 1.5 + Math.min(3, m.again); /* back at the same place again: creatures leave it alone a little longer each time */ m.nest = true; this.emit('respawn', { i: m.i, pos: p, again: m.again });
  }
  /** The toymaker takes the marble to show how it is done (Guide in pilot.mjs drives it from its safe place). The machinery goes on, the clock stands
   *  still, and until unshow() the marble can neither win nor lose anything. False when there is no marble to take. */
  show(m) {
    if (m.shown || m.out || m.mode === MODE.finished || m.mode === MODE.hidden || this.phase !== 'run') return false;
    const kept = Object.fromEntries(OWN.map((k) => [k, m[k]])); kept.history = m.history.slice(); m.shown = { kept, minis: this.actors.map((a) => a.def.kind === 'mini' && a.mode === 1) }; this.placed(m); return true;
  }
  /** Gives the marble back as it was, at its own safe place, and the clock a moment later. What was squashed for show gets up again. */
  unshow(m) {
    const S = m.shown; if (!S) return; m.shown = null; Object.assign(m, S.kept); this.actors.forEach((a, k) => { if (S.minis[k] && a.mode === 2) { a.mode = 1; a.param = 0; } }); this.placed(m); m.again = S.kept.again; m.back = S.kept.back; this.quiet = this.t + 0.7;
  }
  /** Sets a marble down somewhere else for good: from now on that is its safe place. */
  setDown(m, p, progress = 0) { m.safe = { p: p.slice(), t: this.t }; m.history = [m.safe]; m.haven = null; m.progress = Math.max(m.progress, progress); this.placed(m); m.back = null; /* it has not fallen here yet */ }
  /** Coming back without having fallen: the event says so. */
  placed(m) { this.respawn(m); this.events.at(-1).shown = true; }
  finish(m) {
    this.advance(m, this.path.length); m.mode = MODE.finished; m.finishT = this.t; m.left = this.opt.timed ? Math.max(0, m.time - (this.course.grace || 0)) : 0; /* the clock's last `grace` seconds are there to get home in, not to be paid for: scores stay comparable */ m.paid = Math.max(0, m.left - this.opt.carry); /* seconds that were brought along have been paid for where they were saved */ m.score += 2500 + Math.round(m.paid * 100) + (m.falls === 0 ? 2000 : 0);
    this.emit('goal', { i: m.i, pos: m.p, time: this.t, left: m.time, first: this.marbles.every((o) => o === m || o.finishT === null) });
    if (this.marbles.every((o) => o.finishT !== null || o.out)) { this.phase = 'done'; this.emit('done'); }
  }
  addTime(m, s, why) { if (m.shown) return; m.time += s; this.emit('time', { i: m.i, s, why, pos: m.p }); }
  rules(dt) {
    if (this.t < this.quiet || this.marbles.some((m) => m.shown)) { this.heldFor += dt; return; }
    if (!this.opt.timed) return;
    for (const m of this.marbles) {
      if (m.finishT !== null || m.out) continue; const was = Math.ceil(m.time); m.time -= dt;
      if (Math.ceil(m.time) !== was && m.time > 0 && m.time <= 10) this.emit('tick', { i: m.i, left: Math.ceil(m.time) });
      if (m.time <= 0) { m.time = 0; m.out = true; this.emit('timeup', { i: m.i, pos: m.p }); if (m.mode !== MODE.broken) { m.mode = MODE.broken; m.timer = 1e9; m.body.setEnabled(false); } if (this.marbles.every((o) => o.finishT !== null || o.out)) { this.phase = this.marbles.some((o) => o.finishT !== null) ? 'done' : 'failed'; this.emit(this.phase); } }
    }
  }

  // ---------- frames: everything a renderer or a replay needs, as flat numbers ----------
  frameSize() { return 1 + STRIDE * (this.marbles.length + this.movers.length + this.props.length + this.actors.length); }
  writeFrame(out = new Float32Array(this.frameSize())) {
    out[0] = this.t; let k = 1; const put = (p, q, a = 0, b = 0, c = 0) => { out[k] = p[0]; out[k + 1] = p[1]; out[k + 2] = p[2]; out[k + 3] = q[0]; out[k + 4] = q[1]; out[k + 5] = q[2]; out[k + 6] = q[3]; out[k + 7] = a; out[k + 8] = b; out[k + 9] = c; k += STRIDE; };
    const body = (b) => { const p = b.translation(), q = b.rotation(); return [[p.x, p.y, p.z], [q.x, q.y, q.z, q.w]]; };
    for (const m of this.marbles) { const [p, q] = body(m.body); put(p, q, m.mode, m.grounded ? 1 : 0, len(m.v)); }
    for (const o of this.movers) put(o.pose.p, o.pose.q, o.solid, o.shake, o.m.wake ? o.open : o.touched >= 0 ? 1 : 0);
    for (const o of this.props) { const [p, q] = body(o.body); put(p, q); }
    for (const a of this.actors) put(a.p, a.q, a.mode, a.param || 0, a.scale ?? 1);
    return out;
  }
  dispose() { this.world.free(); }
}
