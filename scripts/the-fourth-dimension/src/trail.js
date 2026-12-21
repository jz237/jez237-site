// The Wet Trail. There is exactly one Experiment.body. The fork is a
// four-bar linkage and the channel a one-dimensional rolling constraint.
// Release at the spout removes that constraint: the regular court solver
// is responsible for *all* of the ensuing flight, immersion and rebound.
import * as T from 'three';
import { V, X, Q, PI, mix, smooth, cos, sin, facing, seed, poolY } from './math.js';
import { fabricate, put, finish, track, plumbAt, bankAt, onStrip, stations } from './course.js';
import { build, BRASS, TURNED, GOLD, BRONZE, ONYX } from './craft.js';
import { prepareContact } from './contact.js';
import { radius } from './experiments.js';
const cradle = V(0, -0.273, -4.345);
const seat = onStrip(put, 0, radius + 0.003);
const pivot = cradle.clone().lerp(seat, 0.5);
const arm = cradle.clone().sub(pivot);
const home = (t) => pivot.clone().add(arm.clone().applyQuaternion(Q(X, -PI * t)));
const sides = [-1, 1];
function mechanism(r) {
  const mount = build(
    r,
    'Twin beds • the well of the pawl',
    (c) => {
      for (const sign of sides) {
        const x = sign * 0.271;
        c.box(x, -0.066, -5.213, 0.126, 0.164, 0.19, BRONZE, 0.007);
        c.box(x, 0.014, -5.206, 0.131, 0.021, 0.196, BRASS, 0.004);
        for (const z of [-5.27, -5.164]) {
          c.drum(x, 0.027, z, 0.018, 0.008, TURNED, 0.002, 18);
          c.box(x, 0.0314, z, 0.025, 0.001, 0.0024, ONYX);
        }
        c.rod([x, -0.059, -5.205], [x, pivot.y, pivot.z + 0.096], 0.034, BRONZE, 14);
        for (const j of [0, 0.079]) {
          const z = pivot.z + j;
          c.rod([x - sign * 0.117, pivot.y, z], [x + sign * 0.046, pivot.y, z], 0.0326, BRASS, 20);
          c.rod([x - sign * 0.119, pivot.y, z], [x + sign * 0.051, pivot.y, z], 0.0191, ONYX, 16);
        }
      }
    },
    { cast: false }
  );
  const arms = [0, 0.079].map((z, i) => {
    const o = build(
      r,
      'Counterarm ' + (i + 1),
      (c) => {
        for (const j of sides) {
          const x = j * (0.185 + 0.033 * i);
          c.rod([x, 0, 0], [x, arm.y, arm.z], 0.0127, BRONZE, 12);
          c.rod([x, 0, 0], [x, -arm.y * 0.305, -arm.z * 0.305], 0.0171, BRASS, 12);
          c.rod([x, -arm.y * 0.205, -arm.z * 0.205], [x, -arm.y * 0.311, -arm.z * 0.311], 0.033, TURNED, 16);
          for (const p of [V(), arm]) {
            c.rod([x - 0.018, p.y, p.z], [x + 0.018, p.y, p.z], 0.0275, BRASS, 18);
            c.rod([x - 0.019, p.y, p.z], [x + 0.019, p.y, p.z], 0.0113, ONYX, 14);
            c.rod([x - 0.02, p.y, p.z], [x + 0.02, p.y, p.z], 0.0056, GOLD, 10);
          }
        }
      },
      { cast: false }
    );
    o.position.copy(pivot);
    o.position.z += z;
    return o;
  });
  const fork = build(
    r,
    'Fork • floating parallelogram',
    (c) => {
      for (const sign of sides) {
        const x = sign * 0.157;
        c.rod([x, 0, -0.026], [x, 0, 0.107], 0.013, BRONZE, 10);
        for (const z of [0, 0.079])
          c.rod([x, 0, z], [sign * (z === 0 ? 0.19 : 0.222), 0, z], 0.012, TURNED, 12);
        c.rod([x, 0, 0.04], [sign * 0.071, -0.098, 0.043], 0.011, BRASS, 10);
        c.rod([sign * 0.071, -0.098, -0.088], [sign * 0.071, -0.098, 0.1], 0.008, TURNED, 12);
        c.ball(sign * 0.071, -0.098, -0.089, 0.009, 0.01, 0.009, GOLD, 10);
      }
      c.rod([-0.157, 0, 0.125], [0.157, 0, 0.125], 0.012, BRASS, 14);
      c.rod([-0.158, 0, 0.104], [-0.158, 0, 0.125], 0.011, BRONZE, 10);
      c.rod([0.158, 0, 0.104], [0.158, 0, 0.125], 0.011, BRONZE, 10);
    },
    { cast: false }
  );
  const runoff = Array.from({ length: 7 }, (_, i) => {
    const o = build(r, 'Water shed by the fork ' + i, (c) => c.ball(0, 0, 0, 0.006, 0.011, 0.006, 64, 9, 6), {
      cast: false,
    });
    o.visible = false;
    return o;
  });
  return { mount, arms, fork, runoff };
}
export class Trail {
  constructor(host) {
    this.host = host;
    this.a = host.app;
    this.r = this.a.rooms.C;
    this.g = this.a.gates.threshold;
    this.channel = fabricate(this.r);
    Object.assign(this, mechanism(this.r));
    this.fixed = [this.channel, this.fork, this.mount, ...this.arms];
    prepareContact(this.r);
    this.power(false);
  }
  power(on) {
    if (this.on === on) return;
    this.on = on;
    this.r.course = on ? this : null;
    for (const o of this.fixed) o.visible = on;
    this.r.redrawSun = true;
    if (on) this.reset();
    else {
      this.follow = false;
      if (this.body && this.a.ball.body === this.body) this.a.ball.reset();
      this.body = null;
      this.a.memory.prints.course?.clear();
      for (const o of this.runoff) o.visible = false;
      this.a.memory.ribbon?.clear();
      this.a.memory.spray?.clear();
      if (this.a.pose?.ribbon != null) delete this.a.pose.ribbon;
    }
  }
  frontispiece() {
    const a = this.a,
      aspect = a.canvas.clientWidth / a.canvas.clientHeight;
    this.setFork(1);
    this.body.p.copy(seat);
    // Portrait: keep the sphere above the buttons. Widescreen: put
    // the enamel stud in the open side of the title's negative space.
    const tall = smooth(1.16, 0.63, aspect);
    const off = V(0.233, 0.186, 0.369).lerp(V(0.319, 0.293, 0.526), tall);
    const p = seat.clone().add(off);
    const aim = seat.clone().addScaledVector(V(-0.85, 0, 0.53), 0.093 * Math.min(2.38, aspect) * (1 - tall));
    const up = V()
      .crossVectors(off, V(0.85, 0, -0.53))
      .normalize();
    aim.addScaledVector(up, -0.247 * tall);
    return { p, room: 'C', q: facing(p, aim), sheet: 0, fov: 45 + 24 * tall, focus: off.length() };
  }
  setFork(t) {
    this.fork.position.copy(home(t));
    for (const o of this.arms) o.quaternion.setFromAxisAngle(X, -PI * t);
  }
  reset() {
    const a = this.a;
    this.phase = 'ready';
    this.follow = false;
    this.hold = false;
    this.nextRoll = false;
    this.age = 0;
    this.s = put;
    this.speed = 0;
    this.elapsed = 0;
    this.spun = 0;
    this.drained = 0;
    this.exited = false;
    this.step = 0;
    this.copy = seed(914);
    this.written = put;
    a.memory.ribbon?.clear();
    a.memory.spray?.clear();
    a.ball.fallAt(cradle, V());
    this.body = a.ball.body;
    Object.assign(this.body, { journey: this, wet: true, damp: 1, rests: false, contact: false });
    a.resetExperiment = false;
    this.setFork(0);
    for (const o of this.runoff) o.visible = false;
    a.ball.present(this.body);
  }
  splash(p, strength = 0.64, amount = 0.22) {
    this.a.water.strike(p, this.a.clock, strength);
    this.a.audio.fx('water', 'C', p, amount, { rate: 1.083 });
  }
  mechanical(p, amount = 0.31, rate = 0.81) {
    this.a.audio.fx('pivot', 'C', p, amount, { rate });
  }
  action(roll = true) {
    if (this.hold) {
      this.pause();
      return;
    }
    if (this.phase === 'home') {
      this.follow = false;
      this.phase = 'returning';
      this.age = 0;
      this.submerged = this.body.p.clone();
      this.nextRoll = roll;
      Object.assign(this.body, { journey: this, rests: false, contact: false });
      this.splash(this.body.p);
      return;
    }
    if (this.phase === 'ready') {
      this.phase = 'lifting';
      this.age = 0;
      this.nextRoll = roll;
      this.mechanical(cradle, 0.34, 0.687);
      return;
    }
    if (this.phase === 'perched') {
      this.roll();
      return;
    }
    this.pause();
  }
  pause() {
    if (['ready', 'perched', 'home'].includes(this.phase)) return;
    this.hold = !this.hold;
    this.body.freeze = this.hold;
  }
  roll() {
    this.age = 0;
    this.speed = 0.148;
    this.phase = 'running';
    this.body.contact = true;
    this.mechanical(seat, 0.22, 1.087);
    this.a.audio.fx('strike', 'C', seat, 0.19, { rate: 1.291 });
  }
  // Optional guided take. The visitor may leave it with any input. In
  // gentle mode the visitor gets a fixed poolside seat, not a barrel roll.
  play() {
    this.reset();
    this.host.position(this.a.gentle ? 'bank' : 'trail');
    this.follow = !this.a.gentle;
    this.eyeS = null;
    if (this.follow) this.guide(0, true);
    this.action(true);
    this.a.ui.field?.expand(false);
  }
  look() {
    if (this.follow) {
      this.follow = false;
      this.a.ui.field?.expand(true);
      return;
    }
    if (this.a.gentle || this.phase === 'returning') {
      this.host.position('bank');
      return;
    }
    this.anchor();
    this.follow = true;
    this.a.ui.field?.expand(false);
  }
  anchor() {
    // Explicit 'Find' works like the other bookmarks, never clone or
    // restart the body. Start in the correct lifted chart on re-attachment.
    const a = this.a;
    this.host.position('trail');
    this.eyeS = null;
    this.follow = true;
    this.guide(0, true);
    a.walk.data.length = 0;
    a.walk.record(true);
  }
  guide(dt, first = false) {
    const a = this.a,
      w = a.walk,
      k = w.pose;
    const dir = this.phase,
      b = this.body;
    const airborne = dir === 'falling' || dir === 'home' || dir === 'returning';
    const pull = dir === 'lifting' ? smooth(0.11, 2.35, this.age) : dir === 'ready' ? 0 : 1;
    const deposit = airborne ? smooth(0, 1.85, this.drained) : 0;
    const lead =
      mix(2.054, 1.48, smooth(stations.mouth - 2, stations.mouth + 1, this.s)) +
      0.174 * smooth(stations.crown - 1, stations.crown + 0.37, this.s);
    let s = this.s - lead - 0.429 * (1 - pull) + deposit * 0.56;
    const end = smooth(finish - 4, finish, this.s);
    const x = 0.476 + 0.281 * end + 0.154 * deposit;
    const h = 1.302 - 0.056 * pull + 0.158 * smooth(1, 4, s) - 0.364 * end;
    const p = onStrip(s, x, h);
    const up = plumbAt(s);
    let target = b.p.clone();
    // Develop the ball into the eye's current chart. The ray sees the
    // correct portal image even during the interval between their sweeps.
    if (s < 0 && this.exited) target = this.g.out.point(target);
    target.addScaledVector(up, 0.166 + 0.193 * pull - 0.202 * end);
    if (dir === 'ready' || dir === 'lifting') target.y += 0.111 * (1 - pull);
    if (dir === 'ready' || dir === 'lifting') target.z -= 0.568 * (1 - pull);
    if (!airborne) target.addScaledVector(V(0, sin(bankAt(this.s)), -cos(bankAt(this.s))), 0.127 * pull);
    const q = facing(p, target, up);
    if (!first && s >= 0 && this.eyeS < 0) {
      const through = this.g.out.point(p);
      if (!this.g.hit(k.p, through, 0.031)) {
        this.follow = false;
        return k;
      }
      w.atlas = w.atlas.clone().multiply(this.g.out.map);
      w.gates.push(this.g.id);
      k.q.premultiply(this.g.rot);
      w.listener.cross(this.g);
    }
    k.p.copy(p);
    if (first) k.q.copy(q);
    else k.q.slerp(q, 1 - Math.exp(-dt * (airborne ? 9.46 : 6.67)));
    if (s >= 0) k.ribbon = s;
    else delete k.ribbon;
    this.eyeS = s;
    k.focus = p.distanceTo(target);
    const portrait = smooth(1.1, 0.47, a.canvas.clientWidth / a.canvas.clientHeight);
    k.fov = 55 + 18 * portrait + 5.5 * smooth(2, 8, s) + 5 * deposit;
    w.y = h;
    w.walking = true;
    w.snap = false;
    w.vel.set(0, 0, 0);
    w.record();
    return k;
  }
  runoffAt(t) {
    for (const [i, o] of this.runoff.entries()) {
      const release = 0.529 + i * 0.114;
      const p = home(smooth(0, 2.23, release));
      const age = t - release;
      p.x = (i % 2 ? -1 : 1) * (0.044 + 0.01 * (i % 4));
      p.z -= age * 0.175;
      p.y -= 0.079 + 3.8 * age * age;
      const live = age >= 0 && age < 0.51 && p.y > poolY && p.z > -5.062;
      if (o.visible && !live && age > 0 && age < 0.6 && p.z > -5.055) {
        this.a.water.strike(p, this.a.clock, 0.218);
      }
      o.visible = live;
      if (live) o.position.copy(p);
    }
  }
  move(b, dt, now) {
    const a = this.a;
    this.age += dt;
    this.elapsed += dt;
    if (this.phase === 'ready' || this.phase === 'perched') return;
    if (this.phase === 'returning') {
      const k = smooth(0, 5.34, this.age);
      const target = this.submerged.clone().lerp(cradle, k);
      target.y = mix(this.submerged.y, -0.272, smooth(0, 0.13, k)) + 0.06 * sin(PI * k);
      b.v.copy(target).sub(b.p).divideScalar(dt);
      b.p.copy(target);
      b.q.premultiply(Q(X, -dt * 1.708 * sin(PI * k)));
      if (this.age > this.nextWake && k < 0.95) {
        this.a.water.strike(b.p, now, 0.34);
        this.nextWake = this.age + 0.693;
      }
      if (k === 1) {
        const roll = this.nextRoll;
        // Drain the existing sphere back into its seat without replacing
        // it. Retain the orientation of the lapis mark from the last fall.
        this.age = 0;
        this.s = put;
        this.speed = 0;
        this.spun = 0;
        this.drained = 0;
        this.a.memory.ribbon?.clear();
        this.a.memory.spray?.clear();
        this.written = put;
        this.exited = false;
        this.phase = 'ready';
        this.step = 0;
        b.v.set(0, 0, 0);
        b.p.copy(cradle);
        if (this.follow) this.host.position('trail');
        this.action(roll);
      }
      return;
    }
    if (this.phase === 'lifting') {
      this.setFork(smooth(0, 2.23, this.age));
      const p = this.fork.position;
      b.v.copy(p).sub(b.p).divideScalar(dt);
      if (b.p.y < poolY && p.y >= poolY) this.splash(p, 1.29, 0.497);
      b.p.copy(p);
      b.wet = p.y < poolY;
      this.runoffAt(this.age);
      if (this.age >= 2.23) {
        b.v.set(0, 0, 0);
        b.wet = false;
        this.phase = 'perched';
        this.age = 0;
        this.mechanical(seat, 0.228, 1.107);
        if (this.nextRoll) this.roll();
      }
      return;
    }
    if (this.phase !== 'running') return;
    if (this.age < 3.91) this.setFork(1 - smooth(1.162, 3.88, this.age));
    const s0 = this.s,
      f = track(s0);
    // A weak tangential pull along the local gravity field. The rolling
    // inertia of a uniform sphere gives the factor 5/7. Viscous losses
    // keep the climb slow enough to walk beside.
    const drive =
      1.535 -
      0.19 * smooth(0.78, 1.85, s0) +
      0.381 * smooth(4, 5.72, s0) -
      0.378 * smooth(8.38, 10.48, s0) +
      0.489 * smooth(14.9, 17.34, s0) +
      0.184 * smooth(19.12, 20.92, s0);
    const acceleration = (5 / 7) * (drive - 0.111 - this.speed * (0.521 + 0.635 * this.speed));
    this.speed = Math.max(0.149, this.speed + dt * acceleration);
    const s = (this.s = Math.min(finish, s0 + (this.speed * dt) / f.scale));
    const k = track(s);
    const to = k.p.clone().addScaledVector(k.normal, radius);
    if (s0 < 0 && s >= 0) {
      const end = this.g.out.point(to);
      if (!this.g.hit(b.p, end, 0.01)) {
        this.s = s0;
        this.speed = 0;
        return;
      }
      b.p = this.g.point(b.p);
      b.v = this.g.direction(b.v);
      b.q = this.g.orientation(b.q);
      b.sheet ^= this.g.flip;
      b.room = this.g.out.room.id;
      a.ball.crossings.push(this.g.id);
      this.exited = true;
    }
    const d = to.clone().sub(b.p);
    const axis = V().crossVectors(k.normal, d);
    if (axis.lengthSq() > 1e-14) {
      const turn = axis.length() / radius;
      b.q.premultiply(Q(axis.normalize(), turn)).normalize();
      this.spun += turn;
    }
    b.v.copy(d).divideScalar(dt);
    b.p.copy(to);
    b.damp = mix(0.994, 0.263, smooth(put, finish, s));
    while (this.written <= s) {
      a.memory.line(this.written, 0.853 + 0.147 * this.copy());
      this.written += 0.051;
    }
    if (s >= stations.start + 0.33 * this.step && this.step < 9) {
      this.step++;
      a.audio.fx('strike', 'C', b.p, 0.046 + 0.031 * this.copy(), { rate: 0.854 + 0.47 * this.copy() });
    }
    if (s >= finish) {
      this.phase = 'falling';
      this.age = 0;
      this.nextWake = 0.48;
      b.journey = null;
      b.contact = false;
      b.v.copy(k.tangent).multiplyScalar(this.speed);
      b.freeSpin = V().crossVectors(k.normal, b.v).divideScalar(radius);
      this.mechanical(b.p, 0.226, 0.632);
    }
  }
  tick(dt) {
    if (!this.on || this.hold) return;
    if (this.phase === 'falling' || this.phase === 'home') {
      this.drained += dt;
      if (this.phase === 'falling' && this.body.wet) {
        this.phase = 'home';
        this.landing = this.body.p.clone();
        this.body.damp = 1;
        this.body.freeSpin = null;
      }
      if (this.follow && this.drained > 3.3) {
        this.follow = false;
        this.a.ui.wake();
        this.a.ui.field?.expand(true);
      }
    }
  }
  get state() {
    return {
      phase: this.phase,
      paused: this.hold,
      following: this.follow,
      s: this.s,
      finish,
      eye: this.a.pose.ribbon,
      spin: this.spun,
      speed: this.speed,
      wet: this.body?.damp,
      marks: this.a.memory.ribbon?.mesh.count ?? 0,
      prints: this.a.memory.count,
      landing: this.phase === 'home' ? this.landing?.toArray() : null,
    };
  }
}
