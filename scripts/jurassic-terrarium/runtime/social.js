// Family and social moments. A director looks every couple of seconds for a chance and starts a scene:
//   - play: two Triceratops calves square up and butt heads, backing off and charging, with little hops;
//   - nuzzle: the mother turns to a calf and bows her head to it, and it reaches up to her;
//   - spar: two Stegosaurus take turns swinging their spiked tails at each other, the other flinching back;
//   - lift: the Brachiosaurus raises its neck to let a calf (or any small animal) walk underneath.
// (Huddling to sleep is in Dino.update: the herd gathers side by side before lying down.)
// A scene's animals are in the 'social' state; anything else that claims them (a predator, a startle)
// ends the scene for all of them. Poses are layered on in Dino.performFrame through d.socialPose.
import { MathUtils, Quaternion, Vector3 } from 'three';
import { worldPoint } from './landmarks.js';
const { clamp, smoothstep } = MathUtils;

const angTo = (a, b) => Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// free to join a scene: standing about, or just ambling (a calf trotting after its mother, a wander)
const free = (d) =>
  !d.leaving &&
  !d._emerging &&
  d.root.visible &&
  !d.perf &&
  !d.rally &&
  !d.swimming &&
  d.inWater < 0.2 &&
  (d.state === 'idle' || (d.state === 'walk' && d.gait !== 'run' && !d._trailWalk && (!d.parent || d.parent.state !== 'flee')));
const _v = new Vector3();

// ease an animal's heading towards a target, at most rate rad/s; true once it is there
function face(d, h, dt, rate = 1.1) {
  const dh = wrap(h - d.heading);
  d.heading += Math.sign(dh) * Math.min(Math.abs(dh), dt * rate);
  d._socTurn = Math.abs(dh) > 0.04;
  return !d._socTurn;
}

class Scene {
  constructor(mod, kind, cast, len) {
    this.mod = mod;
    this.kind = kind;
    this.cast = cast;
    this.t = 0;
    this.len = len;
    for (const d of cast) {
      d.state = 'social';
      d.soc = this;
      d.speed = 0;
      d.path = null;
      d.play('idle', 0.4);
    }
  }
  alive() {
    return this.t < this.len && this.cast.every((d) => d.state === 'social' && d.soc === this);
  }
  end() {
    for (const d of this.cast) {
      d.socialPose = null;
      d._socTurn = false;
      if (d.soc === this) {
        d.soc = null;
        d._socTurn = false;
        if (d.state === 'social') d.rest(0.6);
      }
    }
  }
}

// Only advance while facing the partner. A backwards step uses the same
// measured stride in reverse and passes through the normal foot solver.
function step(d, ux, uz, distance, dt, turning = false) {
  const speed = Math.max(0.022, d.clipSpeed('walk'));
  const stride = clamp(distance, -1.6 * speed * dt, 1.6 * speed * dt);
  const x = d.pos.x + stride * ux,
    z = d.pos.z + stride * uz;
  const valid = d.layer.walkable(x, z) && d.clearOfGlass(x, z) && d.mod.waterSurface(x, z) == null;
  const walking = valid && Math.abs(stride) > 1e-5;
  if (walking) {
    d.pos.x = x;
    d.pos.z = z;
  }
  d.speed = walking ? Math.abs(stride) / dt : 0;
  d._socTurn = turning || walking;
  if (d._socTurn) d.play('walk', 0.23, walking ? Math.sign(stride) * clamp(d.speed / speed, 0.48, 1.6) : 0.54);
  else if (d.currentName === 'walk') d.play('idle', 0.31);
  return walking;
}

const pivot = new Vector3(),
  source = new Vector3(),
  goal = new Vector3(),
  tip = new Vector3();
const inv = new Quaternion(),
  adjust = new Quaternion(),
  identity = new Quaternion();
// Aim the live beak using the cervical joints. Work in the parent's frame
// because the imported axes are different for the neck and the skull.
function pointAt(d, bone, target, weight, limit) {
  if (!bone || weight <= 0) return;
  bone.getWorldPosition(pivot);
  bone.parent.getWorldQuaternion(inv).invert();
  source.subVectors(tip, pivot).applyQuaternion(inv).normalize();
  goal.subVectors(target, pivot).applyQuaternion(inv).normalize();
  adjust.setFromUnitVectors(source, goal);
  const angle = identity.angleTo(adjust);
  if (angle < 0.0001) return;
  adjust.slerp(identity, 1 - weight * Math.min(1, limit / angle));
  bone.quaternion.premultiply(adjust);
  tip.sub(pivot).applyQuaternion(inv).applyQuaternion(adjust).applyQuaternion(inv.invert()).add(pivot);
}

const size = (d) => d.length * d.grow;
const height = (d) => d.height * d.grow;
const ease = (x) => smoothstep(x, 0, 1);
const shortest = (a, b) => Math.min(size(a), size(b));

function roomToMeet(a, b, play) {
  const gap = Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z);
  const reach = play ? a.front + b.front : a.front * 0.944 + b.front * 1.02;
  if (gap > reach * (play ? 1.6 : 1.35) || gap < reach * (play ? 0.81 : 0.78)) return false;
  if (a._eating || b._eating || (a.guarding && !a.guarding.done)) return false;
  const ux = (b.pos.x - a.pos.x) / gap,
    uz = (b.pos.z - a.pos.z) / gap;
  const legal = (d, sign) => {
    const shift = sign * (gap - reach) * 0.52;
    const x = d.pos.x + shift * ux,
      z = d.pos.z + shift * uz;
    return (
      d.layer.walkable(d.pos.x, d.pos.z) &&
      d.layer.walkable(x, z) &&
      d.layer.lineClear(d.pos.x, d.pos.z, x, z) &&
      d.clearOfGlass(x, z) &&
      d.mod.waterSurface(x, z) == null
    );
  };
  if (!legal(a, 1) || !legal(b, -1)) return false;
  const x = a.pos.x + ux * (a.front + 0.5 * (gap - reach)),
    z = a.pos.z + uz * (a.front + 0.5 * (gap - reach));
  const h = a.mod.footing.height(x, z);
  return (
    a.mod.waterSurface(x, z) == null &&
    Math.abs(a.root.position.y - h) < height(a) * 0.57 &&
    Math.abs(b.root.position.y - h) < height(b) * 0.57
  );
}

// Find the meeting point from the two actual bodies. The first stage is
// taking position. Only after both animals are facing and within reach do
// they bow or push. A calf growing out of a clutch changes both distances.
class Greeting extends Scene {
  constructor(mod, kind, a, b) {
    const play = kind === 'play';
    super(mod, kind, [a, b], play ? 6.1 + Math.random() * 2.4 : 5.2 + Math.random() * 1.65);
    this.play = play;
    this.active = 0;
    this.cycle = 1.65 + Math.random() * 0.48;
    this.targets = [new Vector3(), new Vector3()];
    this.touch = 0;
    this.ready = false;
    this.lean = 0;
    this.last = -1;
    for (const [i, d] of this.cast.entries()) {
      d.socialPose = (dt, turn, B, fx) => this.pose(d, i, turn, B, fx);
    }
  }
  pose(d, i, turn, B, fx) {
    const target = this.targets[i],
      s = this.touch;
    if (!s) return;
    const L = size(d),
      t = this.active;
    const mesh = d.skinMesh,
      idx = mesh?.geometry.userData.jtSkin?.snoutIdx;
    if (!(idx >= 0)) return;
    const playful = this.play,
      adult = !playful && i === 0;
    const pressure = this.lean;
    const neck = fx.neck;
    const release = 1 - pressure;
    // Put the weight over the forefeet, then let one calf yield. A small
    // roll and a different recovery for each animal break the symmetry.
    const effort = playful ? 0.11 * pressure : 0.046 * Math.sin(t * 2.3 + i);
    turn(B.head, 'z', s * (i ? -1 : 1) * (0.039 * Math.sin(t * 4.2 + i) + effort));
    turn(B.head, 'x', s * (playful ? -0.085 * release : adult ? 0.19 : -0.17));
    if (neck[0]) turn(neck[0], 'x', s * (playful ? 0.06 : adult ? 0.17 : -0.04));
    if (fx.spine[0]) turn(fx.spine[0], 'x', s * (adult ? 0.065 : 0.032 * effort));
    worldPoint(mesh, idx, tip);
    const focus = s * (playful ? 0.88 + 0.12 * pressure : 0.96);
    pointAt(d, neck[0], target, focus * 0.64, 0.31);
    pointAt(d, neck[1], target, focus * 0.69, 0.26);
    pointAt(d, B.head, target, focus, 0.5);
    // Correct only the last fraction of one head length. Feet stay planted,
    // and both animals are free to pull back between touches.
    const ux = Math.sin(d.heading),
      uz = Math.cos(d.heading);
    const along = (target.x - tip.x) * ux + (target.z - tip.z) * uz;
    const shift = clamp(along, -L * 0.046, L * 0.032) * s;
    d.root.position.x += ux * shift;
    d.root.position.z += uz * shift;
  }
  update(dt) {
    const [a, b] = this.cast,
      play = this.play;
    const dx = b.pos.x - a.pos.x,
      dz = b.pos.z - a.pos.z;
    const gap = Math.max(0.0001, Math.hypot(dx, dz)),
      ux = dx / gap,
      uz = dz / gap;
    const reachA = a.front * (play ? 1 : 0.944),
      reachB = b.front * (play ? 1 : 1.02);
    const short = shortest(a, b);
    const meet = reachA + reachB;
    const desired = meet + short * (play ? 0.036 : 0.012);
    const error = gap - desired;
    const yaw = angTo(a, b),
      diffA = wrap(yaw - a.heading),
      diffB = wrap(yaw + Math.PI - b.heading);
    const settled = Math.abs(error) < short * 0.042;
    const aligned = Math.abs(diffA) < 0.16 && Math.abs(diffB) < 0.16;
    const end = this.len - this.t;
    const turnA = !face(a, yaw, dt, play ? 2.04 : 1.06);
    const turnB = !face(b, yaw + Math.PI, dt, 1.91);
    const totalStep = (a.clipSpeed('walk') + b.clipSpeed('walk')) * dt * 1.45;
    const close = Math.abs(error) < short * 0.012;
    if (!aligned || !settled) {
      // A closing pair must not plough through a tree, into a ford or
      // away from a parent whose position was taken by another animal.
      if ((this.t > 4.2 && !this.ready) || (this.ready && (Math.abs(error) > short * 0.26 || !aligned)) || a.swimming || b.swimming) {
        this.len = 0;
        return;
      }
    }
    const delta = close ? 0 : clamp(error * Math.min(0.78, dt * 5.5), -totalStep, totalStep);
    const share = play ? 0.5 : 0.42;
    const goA = error < 0 || Math.abs(diffA) < 0.4;
    const goB = error < 0 || Math.abs(diffB) < 0.4;
    const aSteps = step(a, ux, uz, goA ? delta * share : 0, dt, turnA);
    step(b, -ux, -uz, goB ? delta * (aSteps ? 1 - share : 1) : 0, dt, turnB);
    if (!this.ready && (!settled || !aligned)) {
      this.len += dt;
      this.touch = 0;
      return;
    }
    if (!this.ready) {
      this.ready = true;
      if (!play) this.mod.voice.play('grunt', a.root.position, 0.29);
    }
    this.active += dt;
    this.touch = ease(this.active / (play ? 0.62 : 1)) * ease(end / 0.91);
    const f = this.active / this.cycle;
    const phase = f - Math.floor(f);
    this.lean = play
      ? ease((phase - 0.19) / 0.26) * ease((0.87 - phase) / 0.28)
      : ease(this.active / 1.1) * (0.78 + 0.22 * Math.sin(this.active * 3));
    const retreat = short * (play ? 0.063 : 0.021) * (1 - this.lean);
    const press = short * (play ? 0.023 : 0.021);
    const x = a.pos.x + ux * (reachA + error * share),
      z = a.pos.z + uz * (reachA + error * share);
    const ground = this.mod.footing.height(x, z);
    const bob = Math.sin(this.active * 2.8);
    const high = Math.min(height(a), height(b));
    const y = ground + high * (play ? 0.39 - 0.13 * this.lean : 0.52 + 0.06 * bob);
    const drift = short * (play ? 0.016 : 0.041) * Math.sin(this.active * 2.9);
    for (let i = 0; i < 2; i++) {
      const distance = (i ? 1 : -1) * (press * 0.5 + retreat * (i ? 0.89 : 1.11));
      this.targets[i].set(x + ux * distance + uz * drift, y + (i ? -1 : 1) * retreat * 0.31, z + uz * distance - ux * drift);
    }
    if (play && phase > 0.46 && this.last < Math.floor(f) && this.touch > 0.84 && Math.abs(error) < short * 0.047) {
      this.last = Math.floor(f);
      this.mod.voice.play('grunt', this.cast[this.last % 2].root.position, 0.23);
      _v.set(x, ground, z);
      this.mod.effects.dust(_v, short * 0.045);
    }
  }
}

// Alternating warning sweeps. The tail passes the other animal at a little
// over half of the imported clip. The responder needs to brace just before
// that pass, not during the wind-up.
class Spar extends Scene {
  constructor(mod, a, b) {
    super(mod, 'spar', [a, b], 32);
    this.round = 0;
    this.rounds = Math.random() < 0.5 ? 2 : 4;
    this.phase = 'turn';
    this.pt = 0;
    this.swinger = a;
    this.arc = 0;
    for (const d of [a, b])
      d.socialPose = (dt, turn, B, fx) => {
        if (d !== this.target || this.phase !== 'swing') return;
        const u = this.arc;
        const lean = ease((u - 0.24) / 0.26) * ease((0.93 - u) / 0.25);
        const back = lean * d.length * 0.056;
        d.root.position.x -= Math.sin(d.heading) * back;
        d.root.position.z -= Math.cos(d.heading) * back;
        turn(fx.spine[0], 'x', -0.055 * lean);
        turn(fx.neck[0], 'x', -0.09 * lean);
        turn(B.head, 'x', -0.17 * lean);
        turn(B.head, 'y', 0.22 * lean * (this.round % 2 ? -1 : 1));
      };
  }
  get target() {
    return this.cast[0] === this.swinger ? this.cast[1] : this.cast[0];
  }
  update(dt) {
    const s = this.swinger,
      o = this.target;
    const dx = o.pos.x - s.pos.x,
      dz = o.pos.z - s.pos.z;
    const gap = Math.hypot(dx, dz) || 0.001;
    const want = s.back + o.front + 0.016;
    const error = gap - want;
    this.pt += dt;
    if (this.phase === 'turn') {
      // The observer walks into range as the other turns. If a log or
      // a passing animal has closed the lane, yield and end the display.
      const yaw = angTo(s, o);
      const done = face(s, yaw + Math.PI, dt, 1.04);
      const watching = face(o, yaw + Math.PI, dt, 1.13);
      const close = error > -0.016 && error < 0.066;
      s.play(done ? 'idle' : 'walk', 0.3, done ? 1 : 0.62);
      const walking = watching && !close;
      const stepped = step(o, -dx / gap, -dz / gap, walking ? error : 0, dt, !watching);
      if (!done || !watching || !close) {
        if (this.pt > 6.7 || (walking && !stepped && this.pt > 1.85)) this.len = 0;
        return;
      }
      this.phase = 'swing';
      this.pt = this.arc = 0;
      this.warned = false;
      s.play('tailswing', 0.25);
      this.mod.voice.play(s.sp.sounds?.tailswing || 'hiss', s.root.position, s.stepSize);
    } else if (this.phase === 'swing') {
      const dur = s.actions.tailswing.getClip().duration;
      this.arc = clamp((s.actions.tailswing.time + dt) / dur, 0, 1);
      if (this.arc > 0.22 && !this.warned) {
        this.warned = true;
        if (o.actions.alert) o.play('alert', 0.28);
      }
      if (this.pt > dur || Math.abs(error) > 0.23) {
        this.phase = 'pause';
        this.pt = 0;
        this.wait = 0.79 + Math.random() * 0.71;
        s.play('idle', 0.4);
        o.play('idle', 0.4);
      }
    } else if (this.pt > this.wait) {
      if (++this.round >= this.rounds) {
        this.len = 0;
        return;
      }
      this.swinger = o;
      this.phase = 'turn';
      this.pt = 0;
    }
  }
}

export class Social {
  constructor(mod) {
    this.mod = mod;
    this.scenes = [];
    this.scanT = 4;
    this.cool = 15;
  }

  update(dt) {
    for (const S of this.scenes) {
      S.t += dt;
      if (S.alive()) S.update(dt);
    }
    this.scenes = this.scenes.filter((S) => (S.alive() ? true : (S.end(), false)));
    this.lift(dt);
    this.cool -= dt;
    if ((this.scanT -= dt) > 0) return;
    this.scanT = 2;
    const env = this.mod.env();
    if (env.night > 0.5 || env.rain > 0.3 || this.cool > 0 || this.scenes.length > 1) return;
    const W = this.mod.walkers || [],
      pred = this.mod.predator;
    const safe = (d) => !pred || pred.state === 'sleep' || Math.hypot(pred.pos.x - d.pos.x, pred.pos.z - d.pos.z) > 3.5;
    const dist = (a, b) => Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z);
    const start = (S) => {
      this.scenes.push(S);
      this.cool = 20 + Math.random() * 25;
    };
    const calves = W.filter((d) => d.parent && free(d) && safe(d));
    // calves at play
    const ok = (k) => !this.only || this.only === k; // (testing: one kind only)
    if (ok('play') && calves.length >= 2 && Math.random() < 0.18) {
      for (let i = 0; i < calves.length; i++)
        for (let j = i + 1; j < calves.length; j++)
          if (roomToMeet(calves[i], calves[j], true)) return start(new Greeting(this.mod, 'play', calves[i], calves[j]));
    }
    // mother and calf
    const mum = this.mod.mother;
    if (ok('nuzzle') && mum && free(mum) && safe(mum) && calves.length && Math.random() < 0.15) {
      const c = calves.filter((c) => c.parent === mum && roomToMeet(mum, c, false)).sort((a, b) => dist(a, mum) - dist(b, mum))[0];
      if (c) return start(new Greeting(this.mod, 'nuzzle', mum, c));
    }
    // Stegosaurus sparring
    const st = W.filter((d) => d.sp.id === 'stegosaurus' && !d.parent && free(d) && safe(d));
    if (ok('spar') && st.length >= 2 && st[0].actions.tailswing && Math.random() < 0.12) {
      const [a, b] = st,
        d = dist(a, b);
      const reach = a.back + b.front;
      if (
        d > reach * 0.79 &&
        d < reach * 1.9 &&
        a.layer.lineClear(a.pos.x, a.pos.z, b.pos.x, b.pos.z) &&
        a.layer.walkable(a.pos.x, a.pos.z) &&
        b.layer.walkable(b.pos.x, b.pos.z)
      )
        return start(new Spar(this.mod, a, b));
    }
  }

  // the Brachiosaurus lifts its neck clear while a small animal walks under its head
  lift(dt) {
    for (const g of this.mod.walkers || []) {
      if (!g.sp.tooBig || !g.headBone) continue;
      const h = g.headBone.getWorldPosition(_v);
      const under =
        g.state === 'idle' &&
        (this.mod.walkers || []).some(
          (o) =>
            o !== g &&
            (o.parent || o.length < g.length * 0.45) &&
            o.speed > 0.03 &&
            Math.hypot(o.pos.x - h.x, o.pos.z - h.z) < g.length * 0.3,
        );
      if (under && !(g._liftT > 0) && !(g._liftCool > 0)) ((g._liftT = 3.5), (g._liftCool = 45));
      g._liftCool = (g._liftCool || 0) - dt;
      if (g._liftT > 0) g._liftT -= dt;
    }
  }
}
