import * as T from 'three';
import { V, X, Y, H, PI, clamp, smooth, at, mix, cos, sin, facing, drip } from './math.js';
import { Trail } from './trail.js';
import { Walk } from './walk.js';
import { prepareContact } from './contact.js';
import { studies } from './relics.js';
import { cell, ports, turn, dialOrigin } from './slices.js';
import { Tides, overPool } from './tide.js';
import { Meridian } from './annex.js';
import { Quarry, chip } from './inclusion.js';
import { plant } from './orchard.js';
import { bench } from './lathe.js';
import { lectern } from './bindery.js';
import { clavier } from './harmonics.js';
const rooms = ['lift', 'screw', 'library', 'music'];
const byPlinth = ['lift', 'tide', 'stone'];
// The seven entries are chapter-like bookmarks, never forced checkpoints.
// Once here, every spatial transition (including guided walking) uses
// the same Walk, gate sweeps and contact solver as the visitor.
const views = {
  trail: ['C', [0.476, 1.302, -2.91], [0, 0.004, -4.913], 56],
  bank: ['C', [-8.732, 8.12, 2.631], [0.166, 7.513, 0.932], 84],
  stone: ['C', [-7.253, 1.521, -8.395], [-7.26, 1.238, -8.602], 55],
  lift: ['C', [-4.163, 1.891, 3.67], [-4.402, 1.362, 0.964], 54],
  tide: ['C', [3.197, 1.829, 6.051], [3.617, 1.409, 4.082], 51],
  screw: ['E', [-3.281, 2.204, 6.289], [-3.52, 1.73, 1.394], 50],
  library: ['E', [2.061, 1.817, 5.413], [2.404, 1.611, 2.191], 49],
  music: ['E', [3.54, 1.798, 6.388], [3.54, 1.93, 1.589], 48],
  surface: ['C', [0.421, 1.691, 4.372], [0.062, 1.497, -3.662], 69],
  pool: ['C', [-1.133, 2.099, 2.508], [0.087, 0.04, -0.018], 56],
  reader: ['E', [2.473, 1.636, 3.562], [2.613, 1.535, 2.183], 46],
  chamber: ['E', [0, 1.703, 12.275], [0, 2.621, -2.866], 62],
};
function viewPose(key, aspect) {
  const [room, eye, look, field] = views[key],
    p = V(...eye),
    t = V(...look);
  const k = smooth(1.18, 0.47, aspect);
  // The stationary western loggia has an unbroken line of sight to
  // all 29 surveyed stations, including the splash. Fit the other
  // axis on a tall screen. Do not bank or pan in Gentle motion.
  if (key === 'bank') {
    p.lerp(V(-10.096, 8.12, 3.505), k);
    t.lerp(V(0.166, 7.478, 0.932), k);
  }
  const factor =
    key === 'stone'
      ? 0.227
      : key === 'tide'
        ? 0.213
        : key === 'screw'
          ? 0.441
          : key === 'music'
            ? 0.368
            : key === 'library'
              ? 0.19
              : 0;
  if (factor) p.lerp(t, -k * factor);
  return {
    room,
    p,
    q: facing(p, t),
    // The renderer compensates the angle of every film lens on tall
    // screens. The loggia is already fitted in both axes; undo it once.
    fov:
      key === 'bank'
        ? (2 *
            Math.atan(
              Math.max(Math.tan(((84 - 8 * k) * PI) / 360), (0.91 - 0.085 * k) / Math.max(aspect, 0.25)) /
                clamp(Math.pow(1.68 / aspect, 0.59), 0.95, 1.84)
            ) *
            180) /
          PI
        : field + k * (key === 'surface' ? 9 : 17),
    sheet: 0,
    focus: t.distanceTo(p),
    bearing: -PI,
  };
}
const sphere = (ray, p, r, action) => {
  const hit = ray.intersectSphere(new T.Sphere(p, r), V());
  return hit ? { d: ray.origin.distanceTo(hit), action } : null;
};
export class Curator {
  constructor(app) {
    this.app = app;
    this.ports = ports(app.rooms);
    this.on = false;
    this.name = '';
    this.bookmark = false;
    this.changed = false;
  }
  dirty() {
    this.changed = true;
    this.app.rooms.E.redrawSun = true;
  }
  prepareWing() {
    // Only prepare on explicit interest. With the index closed and film
    // playing, not even an idle callback competes with the film. Prebuild
    // one chamber at a time, out of sight; never change the current cut.
    if (this.preparing || this.prepared) return;
    const a = this.app;
    this.preparing = true;
    const schedule = (fn) => {
      requestAnimationFrame(() =>
        'requestIdleCallback' in window ? window.requestIdleCallback(fn, { timeout: 130 }) : setTimeout(fn, 19)
      );
    };
    const pump = () => {
      const index = a.ui.panelId === 'discoveries';
      if (a.lost || (!index && (!this.on || a.mode !== 'free' || this.pilot || !this.lift?.on))) {
        this.preparing = false;
        return;
      }
      if (!this.lift) {
        this.lift = new Meridian(this);
        this.lift.power(false);
      } else {
        const m = this.lift,
          missing = [0, 1, 2, 3].find((i) => !m.loaded.has(i));
        if (missing !== undefined) {
          m.expand(missing);
          m.parts[missing].window(m.h);
          m.sync();
        } else if (!this.garden) this.orchard();
        else if (!a.rooms.E.shell) prepareContact(a.rooms.E);
        else if (!a.rooms.G.shell) prepareContact(a.rooms.G);
        else {
          // compileAsync traverses dormant meshes too, including the glass
          // at the far end of the dial. This never draws a hidden chamber.
          a.view
            .prepareOptics()
            .then(
              () => {
                this.prepared = !a.lost;
              },
              () => {
                this.prepared = false;
              }
            )
            .finally(() => {
              this.preparing = false;
            });
          return;
        }
      }
      schedule(pump);
    };
    schedule(pump);
  }
  say(label, ms = 2360) {
    this.app.ui.notify(label, ms);
  }
  fx(id, p, k, args = {}, room = 'E') {
    this.app.audio.fx(id, room, p, k, args);
  }
  orchard() {
    if (!this.garden) this.garden = plant(this);
  }
  get tap() {
    return this.lift?.tap;
  }
  get books() {
    return this.lift?.books;
  }
  get organ() {
    return this.lift?.organ;
  }
  get nearest() {
    if (this.app.mode !== 'free' || this.app.pose.room !== 'C') return '';
    const part = this.app.byStudy();
    return byPlinth[studies.findIndex((s) => part?.id === s.id)] || '';
  }
  atGate(gates, pad = 0.71) {
    const pose = this.app.pose;
    return gates.some(
      (g) =>
        g &&
        g.enabled &&
        pose.room === g.room.id &&
        Math.abs(g.side(pose.p)) < pad &&
        g.contains(pose.p, -0.311)
    );
  }
  load(key, h, bookmark) {
    this.on = true;
    this.name = key;
    if (bookmark) this.bookmark = true;
    if (key === 'trail') {
      this.tide?.power(false);
      this.trail ??= new Trail(this);
      this.trail.power(true);
    } else if (this.trail?.on) this.trail.power(false);
    if (key === 'stone') {
      if (!this.quarry) this.quarry = new Quarry(this);
      this.quarry.power(true);
    }
    if (key === 'tide') {
      if (!this.tide) this.tide = new Tides(this);
      if (!this.tide.on) this.tide.power(true);
    }
    if (rooms.includes(key)) {
      if (!this.lift) this.lift = new Meridian(this);
      if (!this.lift.on) this.lift.power(true);
      if (h != null) this.lift.set(h, true);
      this.prepareWing();
    }
    this.app.ui.release();
    this.app.ui.field?.expand(true);
  }
  visit(key, sound) {
    if (!views[key]) return;
    const a = this.app;
    if (!a.ready) return;
    a.ui.panel();
    a.ui.setHidden(false);
    const first = a.mode === 'cover';
    if (first) {
      try {
        a.audio.setMute(!sound);
      } catch {
        a.audio.muted = true;
      }
      a.seek(0, false);
    }
    if (a.mode !== 'free') a.explore();
    if (first) a.resumePlaying = true;
    this.stop();
    const h = rooms.indexOf(key);
    this.load(key, h >= 0 ? h : null, true);
    this.position(key);
    a.freeDrop = -100;
    a.heardFall = true;
    a.lastRipple = a.clock;
    a.ui.notify('', 1);
    a.ui.sync(true);
  }
  // A bookmark is an explicit jump, just like a chapter button. It never
  // changes the saved director time or launches the ball a second time.
  position(place) {
    const a = this.app;
    this.bookmark = true;
    this.stop();
    const aspect = a.canvas.clientWidth / a.canvas.clientHeight;
    const pose = viewPose(place, aspect);
    a.walk = new Walk(a.rooms, pose, a.walk.listener);
    a.pose = a.walk.pose;
    a.ui.release();
    this.lastPlace = place;
    a.audio.sync(a.pose, a.t, 'free');
    a.dirty = true;
  }
  operate(key) {
    if (!key) return;
    const a = this.app;
    if (a.mode !== 'free') return;
    this.stop();
    a.walk.inspect = null;
    this.load(key, null, false);
    if (key === 'stone' && a.pose.p.distanceTo(chip) < 1.995) this.look(chip);
    if (key === 'lift') this.look(dialOrigin.clone().add(V(0, 1.381, 0)));
    a.ui.sync(true);
  }
  leave() {
    if (!this.on) return;
    this.stop();
    this.on = false;
    this.bookmark = false;
    this.name = '';
    this.tide?.power(false);
    this.trail?.power(false);
    this.quarry?.power(false);
    this.app.rooms.E.prism?.free();
    if (this.lift) {
      this.tap?.reset();
      this.books?.reset();
      this.organ?.reset();
      this.lift.power(false);
    }
    this.app.ui.field?.expand(true);
  }
  get place() {
    const a = this.app;
    if (!this.on || a.mode !== 'free') return '';
    if (a.pose.room === 'G') return 'garden';
    if (a.pose.room === 'E') {
      if (this.name === 'lift') return 'lift';
      return rooms[cell(a.pose.p.x, this.lift.h)] || 'lift';
    }
    if (a.pose.room === 'C') {
      if (this.trail?.on) return 'trail';
      if (this.name === 'stone' && this.quarry?.on) return 'stone';
      if (this.name === 'tide' && this.tide?.on) return 'tide';
      if (this.name === 'lift' && this.lift?.on) return 'lift';
    }
    return '';
  }
  cross(g) {
    if (!this.on) return;
    if (g.id === 'folio' || g.id === 'frontispiece') {
      const into = g.id === 'folio';
      this.books.depth += into ? 1 : -1;
      this.books.paper.impulse(into ? 1.13 : -1.22);
      this.fx('leaf', g.out.center, 0.228, { cat: true, rate: into ? 0.701 : 1.134 });
      this.name = 'library';
    }
    if (g.id === 'meridian' || g.id === 'dialReturn') this.name = 'lift';
    if (g.id === 'chord' || g.id === 'echo') this.name = 'music';
    if (g.id === 'chord') {
      this.fx('water', V(0, 1.66, 0), 0.442, { rate: 0.813 }, 'G');
      this.lastSpring = this.app.clock;
    }
    if (this.pilot && g.id === this.pilot.gate) {
      this.pilot.leg++;
      this.pilot.crossed = true;
    }
    this.app.ui.field?.expand(!this.pilot && !this.trail?.follow);
  }
  // Each assisted walk supplies *input*, not poses. Walking into an
  // obstacle stalls it. WASD, a look, a pinch or either thumb cancels it.
  stop() {
    if (this.trail) this.trail.follow = false;
    this.pilot = null;
    this.turn = null;
  }
  look(target, done) {
    this.stop();
    const a = this.app;
    this.turn = {
      t: 0,
      duration: a.gentle ? 1.82 : 1.13,
      from: a.pose.q.clone(),
      to: facing(a.pose.p, target),
      done,
    };
  }
  // These are walks from the entrance plinths, not forced camera
  // tracks. A visitor who strays can always steer around a real obstacle.
  stroll(target) {
    const a = this.app,
      p = a.pose.p;
    const endpoints = {
      surface: [V(0.421, 1.691, 4.372), V(0.062, 1.507, -3.662), 1.171, 69],
      tide: [V(3.197, 1.829, 6.051), V(3.617, 1.409, 4.082), 1.829, 51],
      screw: [V(-3.281, 1.835, 6.289), V(-3.52, 1.715, 1.394), 1.835, 50],
      library: [V(2.061, 1.817, 5.413), V(2.404, 1.611, 2.191), 1.817, 49],
      music: [V(3.54, 1.798, 6.388), V(3.54, 1.93, 1.589), 1.798, 48],
    };
    const [end, look, stand, fov] = endpoints[target];
    this.stop();
    a.walk.floor();
    const legs = [];
    if (target === 'tide' && p.z < 5.72) legs.push(V(1.803, 1.769, 5.991));
    if (target === 'surface' && p.z < 4.968 && p.x > 3.63) legs.push(V(3.118, 1.786, 5.371));
    legs.push(end);
    this.pilot = { gate: target, legs, leg: 0, crossing: -1, crossed: false, idle: 0, look, stand, fov };
    a.ui.field?.expand(false);
  }
  walk(gate) {
    const a = this.app,
      p = a.pose.p,
      g = this.ports[gate];
    if (!g?.enabled || g.passable === false || a.pose.room !== g.room.id || g.side(p) <= 0) {
      this.say('Stand in front of the open doorway first.');
      return;
    }
    this.stop();
    a.walk.floor();
    const legs = [];
    if (gate === 'meridian' && p.z > 1.372) {
      if (p.z > 2.92) legs.push(V(-3.669, 1.575, 2.998));
      legs.push(V(-3.669, 1.575, 1.393));
    }
    if (gate === 'chord' && p.z > 1.304) {
      const x = p.x > 3.54 ? 5.74 : 1.337;
      if (p.z > 2.968) legs.push(V(x, 1.575, 3.16));
      legs.push(V(x, 1.575, 1.218));
    }
    if (gate === 'echo' && p.z < 2.97 && Math.abs(p.x) < 2.963) legs.push(V(3.221, 1.575, 3.163));
    if (gate === 'dialReturn' && p.z < 3.33 && Math.abs(p.x - 2.72) < 1.347) legs.push(V(-0.711, 1.575, 3.97));
    const offset = gate === 'frontispiece' ? 4.715 : 1.575;
    const step = (z, y) => g.base.clone().addScaledVector(g.n, z).addScaledVector(Y, y);
    legs.push(step(Math.min(g.side(p), 1.267), offset));
    const crossing = legs.length;
    legs.push(step(-0.64, offset));
    const after = g.out.base
      .clone()
      .addScaledVector(g.out.n, gate === 'folio' ? 11.694 : gate === 'frontispiece' ? 4.577 : 2.706)
      .addScaledVector(Y, 1.575);
    if (gate === 'folio') after.x = 0.851;
    legs.push(after);
    this.pilot = { gate, legs, leg: 0, crossing, crossed: false, idle: 0 };
    this.app.ui.field?.expand(false);
  }
  // For a 3:1 page the reverse path approaches at triple eye level. Move
  // vertically under normal control instead of shrinking after an early jump.
  guide(dt, input) {
    const a = this.app,
      w = a.walk,
      route = this.pilot;
    if (!route && !this.turn && !this.trail?.follow) return w.frame(dt, input, a.gentle);
    if (input.forward || input.side || input.lift || input.pan || input.tilt || w.pointer.some(Boolean)) {
      this.stop();
      this.app.ui.field?.expand(true);
      return w.frame(dt, input, a.gentle);
    }
    if (this.trail?.follow) return this.trail.guide(dt);
    const p = w.pose.p,
      q = w.pose.q;
    if (this.turn) {
      const d = this.turn;
      d.t += dt;
      q.slerpQuaternions(d.from, d.to, smooth(0, d.duration, d.t));
      if (d.t >= d.duration) {
        this.turn = null;
        d.done?.();
      }
      w.vel.set(0, 0, 0);
      w.record();
      return w.pose;
    }
    if (route.stand) {
      w.y = mix(w.y, route.stand, 1 - Math.exp(-dt * 3.82));
      w.snap = true;
      w.pose.fov = mix(w.pose.fov, route.fov, 1 - Math.exp(-dt * 2.381));
    }
    const t = route.legs[route.leg];
    const target = t.clone().sub(p),
      dy = target.y;
    target.y = 0;
    const len = target.length();
    if (
      route.leg !== route.crossing &&
      len < 0.136 &&
      (Math.abs(dy) < 0.127 || route.gate !== 'frontispiece' || route.crossed)
    ) {
      route.leg++;
      route.idle = 0;
      if (route.leg === route.legs.length) {
        const g = this.ports[route.gate],
          was = route.gate;
        this.stop();
        w.vel.set(0, 0, 0);
        w.floor();
        if (route.look) {
          w.y = route.stand;
          w.snap = true;
          this.lastPlace = was;
          if (a.pose.room === 'E') this.name = was;
          this.look(route.look);
        }
        if (was === 'folio' || was === 'frontispiece')
          this.look(g.out.center.clone().add(V(was === 'folio' ? -3.497 : -0.779, 0, 0)));
        if (was === 'meridian') this.name = 'lift';
        if (was === 'chord') this.look(V(0, 1.311, 0));
        if (was === 'echo') this.look(V(3.54, 2, 2.213));
        this.app.ui.field?.expand(true);
      }
      w.record();
      return w.pose;
    }
    if (len > 0.03) {
      const look =
        route.look && route.leg === route.legs.length - 1 && len < 6.25
          ? facing(p, route.look)
          : facing(p, t.clone().setY(p.y + (route.crossed ? 0.071 : 0)));
      q.slerp(look, 1 - Math.exp(-(a.gentle ? 3.04 : 6.671) * dt));
    }
    const right = X.clone().applyQuaternion(q);
    right.y = 0;
    right.normalize();
    const front = V().crossVectors(Y, right).normalize();
    const want = target
      .clone()
      .normalize()
      .multiplyScalar(clamp(len * 1.759));
    const above = route.gate === 'frontispiece' && !route.crossed;
    if (above && Math.abs(dy) > 0.053) want.multiplyScalar(0.26);
    if (above && route.leg === route.crossing - 1 && len < 0.29 && Math.abs(dy) > 0.129) want.setScalar(0);
    const step = {
      side: want.dot(right),
      forward: want.dot(front),
      lift: above ? clamp(dy * 2, -1, 1) : 0,
      fast: len > 4.631 && !a.gentle,
    };
    const before = p.clone(),
      pose = w.frame(dt, step, a.gentle);
    if (before.distanceTo(p) < dt * 0.045) route.idle += dt;
    else route.idle = 0;
    if (route.idle > 1.14) {
      this.stop();
      this.say('Path blocked. Take a step sideways and try again.');
      this.app.ui.field?.expand(true);
    }
    return pose;
  }
  snapshot() {
    if (!this.on || this.bookmark) return;
    return [
      this.lift?.h || 0,
      this.tide?.h || 0,
      this.books?.open || 0,
      this.books?.width || 0,
      ...(this.organ?.turn || [0, 0, 0, 0]),
      this.tap?.angle || 0,
      this.tap?.x || 0,
      this.tap?.sink ?? -0.383,
      this.quarry?.open || 0,
    ];
  }
  restore(s) {
    if (!s) return;
    const m = this.lift,
      t = this.tide;
    if (this.quarry?.on && this.quarry.open !== s[11]) this.quarry.paint(s[11]);
    if (t?.on && t.h !== s[1]) {
      t.h = t.want = s[1];
      t.paint();
    }
    if (m?.on) {
      if (m.h !== s[0]) m.set(s[0], true);
      const { books: b, organ: o, tap: v } = m;
      if (b && (b.open !== s[2] || b.width !== s[3])) {
        b.open = b.wantOpen = s[2];
        b.width = b.wantWidth = s[3];
        b.paint();
      }
      if (o && o.turn.some((v, i) => v !== s[4 + i])) {
        o.turn = s.slice(4, 8);
        o.register = o.turn.every((x) => x > 0.998) ? 15 : 0;
        o.paint();
      }
      if (v && (v.angle !== s[8] || v.x !== s[9] || v.sink !== s[10])) {
        v.angle = s[8];
        v.x = s[9];
        v.sink = s[10];
        v.paint();
      }
      if (this.changed) m.sync();
    }
  }
  update(dt) {
    if (!this.on) return;
    const a = this.app;
    if (a.mode === 'return') {
      this.restore(a.pose.mechanisms);
      return;
    }
    this.lift?.tick(dt);
    this.tide?.tick(dt);
    this.trail?.tick(dt);
    this.quarry?.tick(dt);
    if (a.pose.room === 'G' && a.clock - (this.lastSpring || 0) > 8.28) {
      const j = Math.floor(a.clock / 8.28) % 4;
      this.fx(
        'water',
        V(1.963 * sin(j * H), 0.456, 1.963 * cos(j * H)),
        0.191,
        { rate: 0.781 + 0.093 * j },
        'G'
      );
      this.lastSpring = a.clock;
    }
  }
  ray(e) {
    const a = this.app,
      b = a.canvas.getBoundingClientRect();
    const x = e ? (2 * (e.clientX - b.left)) / b.width - 1 : 0,
      y = e ? 1 - (2 * (e.clientY - b.top)) / b.height : 0;
    // Use the rendered projection (including the portrait expansion and
    // sub-pixel jitter), not the uncorrected director's vertical angle.
    const projection = a.view.cam.projectionMatrix.elements;
    return new T.Ray(
      a.pose.p.clone(),
      V((x + projection[8]) / projection[0], (y + projection[9]) / projection[5], -1)
        .normalize()
        .applyQuaternion(a.pose.q)
    );
  }
  grab(e) {
    if (!this.on || this.app.mode !== 'free') return;
    const ray = this.ray(e),
      k = this.place;
    const held = (p, r) => {
      const hit = sphere(ray, p, r);
      return hit && hit.d < 5.68;
    };
    const fine = this.app.touch ? Math.min(255, this.app.canvas.clientWidth * 0.55) : 293;
    if (k === 'tide' && held(V(4.106, 1.417, 4.34), 0.539)) {
      const old = this.tide.want;
      return (dx, dy) => this.tide.set(old + (dx - dy) / fine);
    }
    if (k === 'lift' && this.app.pose.room === 'C' && held(V(-4.46, 1.139, 2.21), 0.459)) {
      const old = this.lift.want;
      return (dx, dy) => this.lift.set(old + (3 * (dx - dy)) / fine);
    }
    if (k === 'screw') {
      const t = this.tap;
      if (held(bench.clone().add(V(t.x, 0.648 - t.sink, 0)), 0.693)) {
        const old = t.want;
        return (dx, dy) => t.angleTo(old + (PI * (dx - dy)) / fine);
      }
    }
  }
  pick(ray) {
    const a = this.app,
      place = a.pose.room,
      all = [];
    const add = (t) => {
      if (t && t.d > 0) all.push(t);
    };
    if (place === 'C') {
      if (this.trail?.on && this.trail.body.p.distanceTo(a.pose.p) < 6)
        add(sphere(ray, this.trail.body.p, 0.186, () => this.trail.action()));
      for (const [i, plinth] of studies.entries()) {
        const k = byPlinth[i];
        if (k === 'stone' && this.quarry?.on) {
          add(this.quarry.pick(ray));
          continue;
        }
        const q = V(...plinth.p);
        q.y = i === 1 ? 1.334 : 1.122;
        if (q.distanceTo(a.pose.p) > 5.4) continue;
        add(
          sphere(ray, q, i === 1 ? 0.476 : 0.424, () => {
            if (this.name !== k) this.operate(k);
            else if (k === 'lift') this.lift.set((Math.round(this.lift.want) + 1) % 4);
            else if (k === 'tide') this.tide.set(this.tide.want > 0.5 ? 0 : 1);
          })
        );
      }
      add(this.tide?.pick(ray));
    } else if (place === 'E') {
      const { tap, books, organ } = this;
      if (tap?.c.active) {
        add(sphere(ray, bench.clone().add(V(tap.x, 0.681 - tap.sink, 0)), 0.622, () => tap.flip()));
        for (let s of [-1, 1])
          add(sphere(ray, bench.clone().add(V(s * 1.02, -0.477, 0)), 0.596, () => tap.try(s)));
      }
      if (books?.c.active) {
        add(books.pick(ray));
        add(
          sphere(ray, lectern.clone().add(V(0, 1.554, 0)), books.width > 0.9 ? 0.993 : 0.544, () => {
            if (books.width > 0.94) this.walk('folio');
            else if (books.open > 0.89) books.unfold();
            else books.toggle();
          })
        );
      }
      if (organ?.c.active && Math.abs(ray.direction.z) > 0.03) {
        const d = (clavier.z - ray.origin.z) / ray.direction.z,
          p = ray.at(d, V());
        const i = Math.round((p.x - clavier.x) / 0.443) + 3;
        if (d < 9 && i >= 0 && i < 7 && p.y > 0.912 && p.y <= 2.154 && organ.c.contains(p.x))
          add({ d, action: () => organ.press(i) });
      }
    } else if (place === 'G') {
      for (let s = 0; s < 4; s++)
        add(
          sphere(ray, V(1.341 * sin(s * H), 2.02 - 0.23 * s, 1.341 * cos(s * H)), 0.301, () => {
            this.fx(
              'glass',
              V(1.341 * sin(s * H), 2 - 0.23 * s, 1.341 * cos(s * H)),
              0.17,
              { n: 50 + s * 7, dur: 6.9, cat: true },
              'G'
            );
          })
        );
    }
    return all.sort((u, v) => u.d - v.d)[0];
  }
  tapAt(e) {
    const hit = this.pick(this.ray(e));
    if (!hit) return false;
    hit.action();
    this.app.ui.sync(true);
    return true;
  }
  use() {
    if (!this.on || !this.place) return false;
    if (this.tapAt()) return true;
    if (this.place === 'trail') this.trail.action();
    else if (this.place === 'stone') this.quarry.drop();
    else if (this.place === 'lift') this.lift.set(this.lift.want >= 3 ? 0.999 : Math.round(this.lift.want) + 1);
    else if (this.place === 'tide') this.tide.strike(drip);
    else if (this.place === 'screw') this.tap.flip();
    else if (this.place === 'library') this.books.toggle();
    else if (this.place === 'music') this.organ.listen();
    else return false;
    return true;
  }
  get atSea() {
    return this.app.pose.room === 'C' && overPool(this.app.pose.p);
  }
  get state() {
    if (!this.on) return null;
    return {
      name: this.name,
      place: this.place,
      bookmark: this.bookmark,
      auto: this.pilot?.gate || null,
      step: this.pilot?.leg,
      inclusion: this.quarry?.open,
      h: this.lift?.h,
      selected: this.lift?.want,
      tide: this.tide?.h,
      winch: this.tide?.on
        ? { shaft: this.tide.shaft, lash: this.tide.shaft - this.tide.h, reversals: this.tide.lost }
        : undefined,
      trail: this.trail?.on ? this.trail.state : undefined,
      high: this.tide?.r.upper?.position.y,
      low: this.app.rooms.C.flat,
      screw: this.tap?.state,
      library: this.books?.state,
      music: this.organ?.state,
      ports: Object.entries(this.ports)
        .filter(([k, g]) => g.enabled)
        .map(([k, g]) => [k, g.width, g.ratio, g.passable !== false]),
    };
  }
}
