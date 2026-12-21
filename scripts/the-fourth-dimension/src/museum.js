import * as T from 'three';
import {
  X,
  Y,
  Q,
  PI,
  sin,
  cos,
  mix,
  fade,
  clamp,
  smooth,
  mod,
  arc,
  chapter,
  drip,
  spire,
  cab,
} from './math.js';
import { surfaces } from './assets.js';
import { nearby, Loupe, instrumentView } from './inspect.js';
import { prepareContact } from './contact.js';
import { Gallery } from './renderer.js';
import { lighting } from './lightfield.js';
import { connect } from './gates.js';
import { court, register, leaves, wingStop } from './court.js';
import { nave, fall } from './nave.js';
import { observatory, Orrery } from './observatory.js';
import { exhibit } from './polytope.js';
import { unfold, fold, actRotation } from './fold.js';
import { sway } from './relics.js';
import { WaterClock, Experiment, impact, second } from './experiments.js';
import { Director, poster } from './director.js';
import { DriveTrain, Spring } from './inertia.js';
import { lantern } from './daylight.js';
import { Moisture } from './moisture.js';
import { Walk, clonePose } from './walk.js';
import { Soundstage } from './audio.js';
import { Controls } from './controls.js';
import { Cadence } from './cadence.js';
// A frame is a yielding point during preparation, not a hard dependency.
// Some embedded WebKit views suppress the first vsync until explicitly
// mapped. A stalled compositor must not strand the visitor on the title.
const frame = () =>
  new Promise((ok) => {
    const id = requestAnimationFrame(() => {
      clearTimeout(timer);
      ok();
    });
    const timer = setTimeout(() => {
      cancelAnimationFrame(id);
      ok();
    }, 92);
  });
const time = () => performance.now() / 1000;
const profiles = ['Economy', 'Balanced', 'High', 'Ultra'];
const qround = (n) => Math.max(2, Math.round(n * 0.5) * 2);
import { Curator } from './curator.js';
export class Museum {
  constructor() {
    this.input = {};
    this.audio = new Soundstage();
    this.hingeDrive = new DriveTrain();
    this.flexure = new Spring();
    this.mode = 'cover';
    this.t = 0;
    this.anchor = 0;
    this.frame = 0;
    this.clock = 0;
    this.exploreAge = 0;
    this.fps = 0;
    this.frametimes = [];
    this.gentle = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.touch = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0;
    this.level = this.touch ? 1 : 2;
    this.quality = 'auto';
    this.bad = 0;
    this.good = 0;
    this.adaptTime = time() + 5;
    this.cycle = 0;
    this.dirty = true;
    this.still = 0;
    this.autoScale = 1;
    this.recovery = 0;
    this.lost = false;
    this.manual = null;
    this.snapshot = null;
    this.visibility = false;
    this.debug = false;
    this.canvas = document.getElementById('scene');
    this.ui = new Controls(this);
    this.pose = clonePose(poster);
    this.last = time();
    this.cadence = new Cadence();
    this.ui.mode();
  }
  async prepare() {
    const begin = time();
    const audioReady = this.audio.prepare();
    const data = await surfaces();
    const gallery = (this.view = new Gallery(this.canvas, data));
    this.rooms = gallery.rooms;
    const { C, N, O, F, R1, R2, R3 } = this.rooms;
    this.gates = connect(this.rooms);
    this.director = new Director(this.gates);
    this.audio.rooms = this.rooms;
    this.audio.gates = this.gates;
    this.audio.director = this.director;
    const light = Promise.all([C, N, O].map(lighting));
    this.resize();
    const steps = [
      () => court(C, this.gates),
      () => nave(N, this.gates),
      () => observatory(O, this.gates),
      () => fold(F, this.gates),
      () => [R1, R2, R3].forEach((r, i) => register(r, i + 1)),
    ];
    for (const fn of steps) {
      fn();
      await frame();
    }
    lantern(this.rooms, this.gates);
    this.water = new WaterClock(this.rooms);
    this.memory = new Moisture(this);
    this.ball = new Experiment(this.rooms, this.water, this.audio);
    this.instrument = new Orrery(O);
    gallery.instrumentShadow = this.instrument.target;
    this.wing = new Curator(this);
    gallery.init();
    await light;
    this.updateWorld(0);
    await frame();
    // The first screen is not a poster image. Prime each material family and
    // capture the actual environment before showing the Start buttons.
    const beginWarm = time();
    const gl = gallery.gl;
    for (const r of Object.values(this.rooms)) {
      prepareContact(r);
      gallery.shade(r);
      gallery.surroundings(r);
      await frame();
    }
    const dim = gallery.size;
    gallery.resize(352, 198);
    const save = this.pose;
    this.mode = 'paused';
    for (const t of [0, 0.45, 74.3, 149, 253, 320, 352, 364, 416, 466, 578]) {
      this.t = t;
      this.pose = this.director.pose(t);
      this.updateWorld(0);
      gallery.draw(this.pose);
      await frame();
    }
    this.t = 0;
    this.mode = 'cover';
    this.pose = save;
    this.ball.reset();
    gallery.resize(dim.w, dim.h);
    // A direct invitation starts with its own live still life. Only this
    // address prepares the ogee on the cover; the film never needs it.
    if (this.ui.field.entry) {
      this.wing.load('trail', null, true);
      this.pose = this.wing.trail.frontispiece();
      gallery.post.meterReset = true;
    }
    this.updateWorld(0);
    gallery.draw(this.pose);
    await frame();
    let deadline;
    const limited = new Promise((resolve) => (deadline = setTimeout(resolve, 14000)));
    await Promise.race([audioReady, limited]);
    clearTimeout(deadline);
    if (!this.audio.ready || this.audio.failed.length)
      this.ui.notify('Some audio could not be decoded. Visual playback remains available.', 9000);
    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.lost = true;
      // A graphics fault is a temporary interruption, not a user pause.
      // Keep the transport, experiment and return stack intact.
      this.visibilityChange();
      gallery.contextLost();
      this.ui.notify('Graphics paused · waiting for the context to return', 30000);
    });
    this.canvas.addEventListener('webglcontextrestored', () => {
      gallery.contextReady();
      this.lost = false;
      this.instrument.last = '';
      this.visibilityChange();
      this.ui.notify('Graphics restored');
      this.dirty = true;
    });
    document.body.classList.remove('loading');
    this.ready = true;
    this.ui.ready();
    this.ui.sync(true);
    this.last = time();
    this.startup = { seconds: this.last - begin, warm: this.last - beginWarm };
    this.adaptTime = this.last + 6;
    this.visibility = document.hidden;
    this.startClock();
  }
  startClock() {
    // The normal driver is always rAF. The watchdog only advances a
    // *visible* view after 400 ms without a single vsync. It leaves one
    // request outstanding and hands back at the first genuine callback.
    let pulse = time();
    const paint = (ms) => {
      if (this.broken) return;
      pulse = time();
      this.rescue = false;
      const idle = this.mode === 'cover' || this.mode === 'paused';
      this.cadence.tick(ms, !this.visibility && !this.lost, idle);
      const n = this.frame;
      requestAnimationFrame(paint);
      this.loop();
      this.cadence.free = idle && n === this.frame;
    };
    const check = () => {
      if (this.broken) return;
      const retry = !this.visibility && !document.hidden && !this.lost && time() - pulse > 0.4;
      if (retry) {
        this.rescue = true;
        this.cadence.free = false;
        this.loop();
      }
      setTimeout(check, retry ? 33 : 405);
    };
    requestAnimationFrame(paint);
    setTimeout(check, 435);
  }
  setQuality(value) {
    this.quality = value;
    this.level = value === 'auto' ? (this.touch ? 1 : 2) : +value;
    this.autoScale = 1;
    this.bad = this.good = this.recovery = 0;
    this.adaptTime = time() + 5;
    this.resize();
  }
  resize() {
    if (!this.view) return;
    const w = this.canvas.clientWidth || innerWidth,
      h = this.canvas.clientHeight || innerHeight,
      dpr = devicePixelRatio || 1;
    const caps = [768 * 493, 1280 * 800, 1920 * 1200, 4096 * 2304];
    const ratio =
      Math.min(this.level === 3 ? Math.max(1, dpr) : dpr, Math.sqrt(caps[this.level] / (w * h))) *
      this.autoScale;
    this.view.options.level = this.level;
    this.view.smallScreen = this.touch && this.level < 2;
    this.view.resize(qround(w * ratio), qround(h * ratio));
    if (this.mode === 'paused' && !this.forced) this.pose = this.guide(this.t);
    this.dirty = true;
    this.ui.sync(true);
  }
  adapt(now) {
    if (now < this.adaptTime || this.quality !== 'auto' || this.frametimes.length < 54) return;
    this.adaptTime = now + 1.65;
    const { low, high } = this.cadence.limits(this.rescue);
    this.bad = this.fps < low ? this.bad + 1 : 0;
    this.good = this.fps > high ? this.good + 1 : 0;
    if (this.bad >= 2) {
      if (this.autoScale > 0.82) this.autoScale = 0.81;
      else if (this.level > 0) {
        this.level--;
        this.autoScale = 1;
      } else return;
      this.bad = this.good = 0;
      this.recovery = Math.min(4, this.recovery + 1);
      this.resize();
      this.adaptTime = now + 3;
    } else if (this.good > 7 + this.recovery * 3 && (this.level < 2 || this.autoScale < 1)) {
      if (this.autoScale < 1) this.autoScale = 1;
      else if (!this.touch || this.level < 1) {
        this.level++;
        this.autoScale = 0.81;
      } else return;
      this.bad = this.good = 0;
      this.resize();
      this.adaptTime = now + 4;
    }
  }
  setMode(mode) {
    this.mode = mode;
    this.view?.post.temporal.forget();
    this.ui.mode();
    this.dirty = true;
    this.ui.wake();
    this.frametimes.length = 0;
    this.adaptTime = time() + 3;
    this.last = time();
  }
  start(sound) {
    if (!this.ready) return;
    if (this.ui.field.entry && this.mode === 'cover') {
      this.wing.visit('trail', sound);
      this.wing.trail.play();
      return;
    }
    try {
      this.audio.setMute(!sound);
    } catch {
      this.audio.muted = true;
      this.ui.notify('Sound unavailable · starting muted');
    }
    this.ui.panel();
    this.play(0);
  }
  guide(t) {
    const pose = this.gentle ? this.director.gentlePose(t) : this.director.pose(t);
    const { w, h } = this.view.size,
      ratio = w / h;
    // Portrait print: the two witnesses must still share one composition.
    // Move the lens (not the objects); takeover inherits the real quaternion.
    if (ratio < 1.08) {
      const beat =
        1 - smooth(1.81, 5.1, t) + fade(t, 546.75, 550.29, 553.63, 556.25) + smooth(595.76, 598.76, t);
      pose.q.premultiply(Q(Y, 0.18 * beat * smooth(1.06, 0.5, ratio)));
      pose.fov += beat * clamp((0.68 - ratio) * 39, 0, 15);
    }
    return pose;
  }
  setGentle(on) {
    this.gentle = on;
    if (on && this.mode === 'free' && this.wing?.trail?.follow) {
      // Keep the original body and clock; switch only the observer.
      this.wing.position('bank');
      this.ui.field?.expand(false);
    }
    this.dirty = true;
    if (this.mode === 'paused') this.pose = this.guide(this.t);
  }
  play(t = this.t) {
    if (!this.ready) return;
    if (Math.abs(this.t - t) > 0.176 || this.mode === 'cover') this.view.post.meterReset = true;
    this.t = mod(t, 600);
    this.anchor = time() - this.t;
    this.clearVisit();
    this.setMode('film');
    this.pose = this.guide(this.t);
    this.audio.sync(this.pose, this.t, 'film', true);
  }
  pause() {
    if (this.mode !== 'film') return;
    this.setMode('paused');
    this.audio.sync(this.pose, this.t, 'paused');
  }
  toggle() {
    if (this.mode === 'cover') this.start(true);
    else if (this.mode === 'free') this.resume();
    else if (this.mode === 'return') this.play();
    else if (this.mode === 'film') this.pause();
    else this.play();
  }
  home() {
    if (!this.ready) return;
    this.ui.panel();
    this.t = 0;
    this.clearVisit();
    this.setMode('cover');
    this.audio.sync(this.pose, this.t, 'off');
    this.pose = clonePose(poster);
    this.ui.setHidden(false);
  }
  seek(t, play = this.mode === 'film') {
    if (!this.ready) return;
    t = clamp(t, 0, 599.99999);
    this.view.post.meterReset = true;
    if (play) {
      this.play(t);
      return;
    }
    this.clearVisit();
    this.t = t;
    this.setMode('paused');
    this.pose = this.guide(t);
    this.audio.sync(this.pose, this.t, 'paused');
    this.dirty = true;
  }
  clearVisit() {
    this.ui.field.restore();
    this.wing?.leave();
    this.memory?.clear();
    this.walk = null;
    this.manual = null;
    this.forced = null;
    this.exploreAge = 0;
    this.water.rings.length = 0;
    this.ball.reset();
    this.ui.release();
  }
  explore() {
    if (!this.ready || this.mode === 'cover' || this.mode === 'free') return;
    this.ui.panel();
    if (this.mode === 'return') {
      // The visitor can leave the retrace itself, including between two
      // room maps. Keep the rest of the path and the original pause state.
      // Before the first reverse step, the original end pose still applies.
      if (this.pose.atlas) this.pose = this.walk.branch(this.pose);
      this.shutter = this.door > 0.5 ? 1 : 0;
      this.setMode('free');
      this.audio.sync(this.pose, this.t, 'free');
      return;
    }
    this.resumePlaying = this.mode !== 'paused';
    // A scrub and takeover may arrive in one event loop turn. Pose and
    // hinges must refer to the same instant before the visitor inherits them.
    this.updateWorld(0);
    this.exploreAge = 0;
    this.walk = new Walk(this.rooms, this.pose, {
      hinge: () => this.door,
      mechanisms: () => this.wing.snapshot(),
      cross: (g) => {
        this.wing.cross(g);
        if (g.id === 'cabinet' || g.id === 'keyhole') this.shutter = 1;
        this.audio.fx('pivot', g.out.room.id, g.out.center, 0.29, { rate: 0.884 });
        if (g.id === 'threshold')
          this.audio.play &&
            this.audio.ctx &&
            [50, 57, 64, 71].forEach((n, i) =>
              this.audio.play(
                { name: 'glass', n, gain: 0.039, dur: 6, music: true },
                this.audio.ctx.currentTime + i * 0.047,
                0,
                'free'
              )
            );
      },
      step: (k) => {
        const { p, water, wet } = this.memory.step(k, this.walk);
        this.audio.fx('heel', k.room, p, water ? 0.091 : 0.23 - 0.041 * wet, {
          rate: 0.8 + 0.22 * Math.random() - 0.052 * wet,
          cat: k.room === 'C' && k.p.distanceTo(cab) < 4.07,
          damp: wet,
        });
      },
    });
    this.pose = this.walk.pose;
    this.manual = { ...exhibit(this.t), spin: true, axis: 0 };
    this.manualDoor = false;
    this.hingeDrive.reset();
    this.flexure.reset();
    // A half-closed case can be on the other side of the museum.
    // Do not create a spurious 0.59 s return dolly while the visitor
    // stands still in the fold. Finish the swing only on approach.
    this.shutter = this.door > 0.01 && this.byCase(6.1) ? 1 : this.door;
    this.resetExperiment = false;
    this.freeFold = false;
    // If the visitor interrupts a fall, let that single bead complete it.
    this.freeDrop =
      this.t >= 554
        ? 600 + impact - this.t
        : this.t >= second - 3.1 && this.t <= second + 9
          ? second - this.t
          : this.t < impact + 9
            ? impact - this.t
            : -100;
    this.heardFall = this.freeDrop <= 0;
    this.foldElapsed = 0;
    this.exhibitTime = 0;
    this.visitLab = false;
    this.foldingTo = actRotation(this.t)[0] > 0.22 ? -1 : 1;
    this.lastRipple = this.clock;
    this.setMode('free');
    this.ui.notify(
      this.touch ? 'Left thumb to walk · drag to look' : 'WASD to walk · drag to look · Q / E height · B ball',
      3450
    );
    this.audio.sync(this.pose, this.t, 'free');
  }
  resume() {
    if (!this.walk) return;
    this.ui.panel();
    this.ui.release();
    this.forced = null;
    if (this.wing.bookmark) {
      this.finishReturn();
      return;
    }
    this.wing.stop();
    const altered =
      this.visitLab ||
      this.foldElapsed > 0.02 ||
      Math.abs(this.door - fade(this.t, 236.45, 241.87, 489, 518)) > 0.1;
    const duration = this.walk.returnToFilm(this.gentle, altered ? 1.48 : 0);
    if (duration < 0.04) {
      this.finishReturn();
      return;
    }
    this.setMode('return');
    this.ui.notify('Returning to ' + this.ui.timeText(this.t), Math.min(1980, duration * 960));
  }
  finishReturn() {
    if (this.resumePlaying) this.play();
    else this.seek(this.t, false);
  }
  release() {
    if (this.mode !== 'free') this.explore();
    if (this.mode !== 'free') return;
    if (this.wing?.trail?.on) {
      this.wing.trail.action();
      this.ui.sync(true);
      return;
    }
    if (!this.ball.launch(this.pose)) {
      this.ui.notify('Take a step clear before releasing the ball', 1800);
      return;
    }
    this.resetExperiment = false;
    this.audio.fx('pivot', this.pose.room, this.pose.p, 0.32, { rate: 1.18 });
    this.ui.notify('Ball released · R to reset', 1550);
    this.ui.sync(true);
  }
  resetBall() {
    if (this.wing?.trail?.on) {
      this.wing.trail.reset();
      this.ui.notify('Ball returned to the scoop');
      this.ui.sync(true);
      return;
    }
    this.resetExperiment = true;
    this.ball.reset();
    this.ui.notify('Ball reset');
    this.ui.sync(true);
  }
  byStudy() {
    return this.walk?.inspect?.study || nearby(this.rooms[this.pose.room], this.pose);
  }
  inspect(study) {
    const w = this.walk;
    if (w.inspect) {
      w.inspect.dir *= -1;
      return;
    }
    w.inspect = Loupe.start(w, study);
    this.ui.notify(
      w.inspect
        ? study.name + ' · ' + (this.touch ? 'drag to take control' : 'X to pull back')
        : 'Move a little clear of the plinth',
      1780
    );
    this.ui.sync(true);
  }
  byCase(dist, front = false) {
    const g =
      this.pose.room === 'C' ? this.gates?.cabinet : this.pose.room === 'N' ? this.gates?.keyhole : null;
    return !!g && g.center.distanceTo(this.pose.p) < dist && (!front || g.side(this.pose.p) > 0);
  }
  toggleCabinet(auto = false) {
    if (this.mode !== 'free') return;
    this.manualDoor = !auto;
    this.shutter = auto || this.shutter <= 0.5 ? 1 : 0;
    this.audio.fx('leaf', 'C', cab, 0.72, { rate: this.shutter ? 0.933 : 1.12, cat: true });
  }
  interact() {
    if (this.mode !== 'free') this.explore();
    if (this.wing?.use()) return;
    if (this.byStudy()) this.inspect(this.byStudy());
    else if (this.pose.room === 'O') this.ui.panel('lab');
    else if (this.byCase(5.9)) this.toggleCabinet();
    else if (this.pose.room === 'C' && this.pose.p.distanceTo(drip) < 7) {
      this.water.strike(drip, this.clock, 1.9);
      this.audio.fx('water', 'C', drip, 1);
    } else if (this.pose.room === 'F') {
      this.freeFold = !this.freeFold;
    }
  }
  frameLab() {
    if (this.pose.room !== 'O' || this.mode !== 'free') return;
    const panel = document.getElementById('lab'),
      v = this.canvas.getBoundingClientRect(),
      b = panel.getBoundingClientRect();
    const inset =
      panel.hidden || b.top >= v.bottom || b.left >= v.right ? 0 : clamp(1 - b.left / v.width, 0, 0.33);
    this.walk.inspect = instrumentView(this.walk, this.manual, inset);
    if (!this.walk.inspect) this.ui.notify('Move clear of the arcade to reframe', 1700);
  }
  labReset() {
    this.manual = {
      solid: 8,
      angle: [0.47, -0.36, 0.25],
      slice: 0,
      section: 0,
      mode: 'projection',
      scale: 1.51,
      axis: 0,
      spin: false,
      labels: false,
      plan: 0,
    };
    this.ui.labSync();
  }
  updateWorld(dt) {
    const free = this.mode === 'free' || this.mode === 'return',
      cover = this.mode === 'cover',
      t = this.t;
    this.view.options.gentle = this.gentle;
    this.view.options.lightDt = this.mode === 'paused' || this.mode === 'cover' ? 0 : dt;
    const R = this.rooms,
      dtw = free ? this.exploreAge : 0,
      playing = t + dtw;
    const restoring =
      this.mode === 'return'
        ? smooth(
            0,
            Math.min(2.4, this.walk.duration),
            this.walk.clock - this.walk.duration + Math.min(2.4, this.walk.duration)
          )
        : 0;
    const motion = cover ? 16 + this.clock * 0.64 : playing;
    for (const r of Object.values(R)) {
      r.u.uTime.value = mod(motion, 600);
      if (r.bob) sway(r, free ? this.t : motion, free ? dtw : 0);
    }
    let door = fade(t, 236.45, 241.87, 489, 518);
    if (free) {
      if (!this.byCase(6.1)) this.manualDoor = false;
      if (
        !this.manualDoor &&
        this.byCase(this.pose.room === 'N' ? 4.48 : 3.07, true) &&
        this.shutter < 0.9999 &&
        this.mode === 'free'
      )
        this.toggleCabinet(true);
      // On the receiving side the panels open *toward* the visitor.
      // Sense that approach sooner and reserve the swing until it clears.
      const rate =
        (this.shutter > 0 && this.pose.room === 'N' ? 1.163 : 0.839) * (1 - 0.188 * Math.sin(this.door * PI));
      let open = clamp(this.hingeDrive.advance(this.door, this.shutter, rate, dt, 8.71, 0.317));
      if (
        open !== this.door &&
        (wingStop(this.gates, this.pose, 0.123, this.door, open) ||
          wingStop(this.gates, this.ball.body, 0.119, this.door, open))
      ) {
        open = this.door;
        this.hingeDrive.reset();
      }
      if (
        open === this.shutter &&
        Math.abs(open - this.door) > 0.00001 &&
        this.mode === 'free' &&
        this.byCase(6.9)
      )
        this.audio.fx('pivot', 'C', cab, 0.192, { rate: open > 0.4 ? 0.74 : 1.086, cat: open > 0.5 });
      // Replay a real door movement on the way back, including time left
      // standing at the handle. Interpolating only toward the film value
      // could send a reverse crossing through a shut door.
      door = this.mode === 'return' && this.pose.hinge != null ? this.pose.hinge : mix(open, door, restoring);
    }
    this.gates.keyhole.swing = free && this.shutter > 0 && door < 0.752;
    this.door = door;
    R.N.u.uDoor.value = door;
    this.gates.cabinet.open = this.gates.keyhole.open = door > 0.025;
    // Sag is a property of the slab and its pivot, not a screen wobble.
    // The two clipped halves of a leaf get exactly the same local rotation.
    const flex =
      free && this.mode !== 'return'
        ? this.flexure.sample(dt, clamp(-0.000181 * this.hingeDrive.force, -0.00172, 0.00172), 24, 0.392)
        : 0;
    leaves(R.C, door, flex);
    R.N.u.uHinge.value = R.C.u.uHinge.value;
    const theta = this.pose.bearing ?? -PI;
    let shifted = false;
    for (const [i, row] of R.C.rows.entries()) {
      const show = free && this.pose.rowBits != null ? !!(this.pose.rowBits & (1 << i)) : theta > row.theta;
      if (row.part.visible !== show) shifted = true;
      row.part.visible = show;
    }
    // One movement in the stone, not a stack of eight-second recordings
    // as the view glances across several sectors or retraces a long walk.
    if (shifted && this.mode === 'free' && this.pose.room === 'C' && this.clock >= (this.nextOrderSound || 0)) {
      const d = this.pose.p.distanceTo(spire);
      const level = 0.21 * (1 - 0.77 * smooth(2.07, 4.7, d));
      this.nextOrderSound = this.clock + 1.84;
      this.audio.fx('masonry', 'C', spire, level, { duration: 1.77, rate: 0.704, filter: 813, wet: 0.47 });
    }
    fall(R.N, motion);
    if (!this.instrument.last || ['N', 'O', 'F'].includes(this.pose.room)) {
      if (this.mode === 'free' && this.manual && this.pose.room === 'O') {
        this.exhibitTime += dt;
        this.visitLab = true;
        const m = this.manual;
        if (m.spin) {
          const speed = smooth(0, 0.8, this.exhibitTime) * (this.gentle ? 0.55 : 1);
          for (let i = 0; i < 3; i++) m.angle[i] += speed * [0.141, 0.081, 0.079][i] * dt;
        }
        // A visitor can take the controls during the change of solid.
        // Re-grow it here rather than leave them with a point-sized exhibit.
        m.scale = mix(m.scale, 1.51 + 0.73 * m.plan, 1 - Math.exp(-dt * 3.11));
        if (m.section > 0 && m.section < 1)
          m.section = mix(m.section, m.section > 0.5 ? 1 : 0, 1 - Math.exp(-dt * 4));
      }
      let display = free ? this.manual : null;
      if (display && restoring > 0) {
        const k = exhibit(t),
          m = display;
        const eased = (key) => mix(m[key], k[key], restoring);
        const same = m.solid === k.solid,
          taper = same ? 1 : 1 - fade(restoring, 0.01, 0.488, 0.512, 0.99);
        display = {
          ...(same || restoring < 0.5 ? m : k),
          scale: taper * eased('scale'),
          plan: eased('plan'),
          angle: m.angle.map((a, i) => a + arc(k.angle[i] - a) * restoring),
          slice: eased('slice'),
          section: eased('section'),
        };
      }
      this.instrument.update(this.view, t, display);
    }
    if (['F', 'O', 'N'].includes(this.pose.room) || !R.F.fourthKey) {
      if (this.mode === 'free' && this.freeFold && this.pose.room === 'F')
        this.foldElapsed += dt * (this.gentle ? 0.55 : 1);
      const origin = actRotation(t);
      let angle = origin;
      if (free && this.foldElapsed > 0) {
        const phase = this.foldElapsed * 0.354,
          sign = this.foldingTo;
        const to = sign > 0 ? [0.532, 0.188, -0.243] : [-0.75, 0.484, 0.288];
        const other = sign < 0 ? [0.532, 0.188, -0.243] : [-0.75, 0.484, 0.288];
        const start = phase < PI ? origin : other;
        const amount = 0.5 - 0.5 * Math.cos(phase);
        angle = start.map((a, i) => mix(mix(a, to[i], amount), origin[i], restoring));
      }
      unfold(R.F, t, angle);
    }
    if (free) {
      this.wing?.update(dt);
      this.memory?.update(dt);
    }
    const activeFall = free && dtw <= this.freeDrop + 9;
    if (activeFall && !this.heardFall && dtw >= this.freeDrop) {
      this.audio.fx('water', 'C', drip, 0.93);
      this.lastRipple = this.clock;
      this.heardFall = true;
    }
    if (
      free &&
      !this.wing?.on &&
      !activeFall &&
      this.pose.room === 'C' &&
      this.clock - this.lastRipple > 16.8
    ) {
      this.water.strike(drip, this.clock, 1.56);
      this.lastRipple = this.clock;
      this.audio.fx('water', 'C', drip, 0.657);
    }
    this.water.update(cover ? 16 : playing, this.clock, free && !activeFall);
    if (cover && this.ui.field.entry && this.wing.trail?.on) this.ball.present(this.wing.trail.body);
    else if (free && this.ball.body) this.ball.step(dt, this.clock);
    else if (!free || !this.resetExperiment)
      this.ball.film(cover ? 0 : free && (t < 246 || t > 366) ? 0 : playing);
  }
  loop() {
    if (this.broken) return;
    if (this.visibility || this.lost) return;
    const now = time(),
      elapsed = now - this.last;
    const paused = this.mode === 'paused';
    const samples = this.level === 3 ? 16 : this.level >= 1 ? 8 : 1;
    if (this.dirty) {
      this.still = 0;
      this.view.post.temporal.forget();
    }
    if (
      !this.dirty &&
      ((paused && this.still >= samples) || (this.mode === 'cover' && elapsed < (this.gentle ? 1.1 : 0.0435)))
    )
      return;
    const dt = clamp(elapsed, 0, 0.122);
    this.last = now;
    this.clock += dt;
    if (this.mode === 'film') {
      let t = now - this.anchor;
      if (t >= 600) {
        const laps = Math.floor(t / 600);
        this.anchor += 600 * laps;
        this.cycle += laps;
        t -= 600 * laps;
      }
      this.t = t;
      this.pose = this.guide(this.t);
    } else if (this.mode === 'free') {
      this.exploreAge += dt;
      this.pose = this.forced || this.wing.guide(dt, this.ui.input());
    } else if (this.mode === 'return') {
      const k = this.walk.unwind(dt);
      if (k) this.pose = k;
      else {
        this.finishReturn();
        return;
      }
    } else if (this.mode === 'cover')
      this.pose = this.ui.field.entry ? this.wing.trail.frontispiece() : clonePose(poster);
    if (this.mode === 'paused' && this.forced) this.pose = this.forced;
    this.updateWorld(dt);
    const audioMode =
      this.mode === 'film' ? 'film' : this.mode === 'free' || this.mode === 'return' ? 'free' : 'paused';
    this.audio.sync(this.pose, this.t, audioMode);
    this.audio.carriage(this.ball.body);
    const started = time();
    const filter =
      paused && samples > 1 ? 'still' : this.level >= 2 && this.mode !== 'cover' ? 'live' : 'centre';
    this.view.draw(this.pose, filter);
    if (paused) this.still++;
    this.cpuMs = (time() - started) * 1000;
    this.frame++;
    this.dirty = false;
    if ((this.mode === 'film' || this.mode === 'free') && elapsed > 0 && elapsed < 0.361) {
      this.frametimes.push(elapsed);
      if (this.frametimes.length > 116) this.frametimes.shift();
      this.fps = this.frametimes.length / this.frametimes.reduce((a, b) => a + b, 0);
      this.adapt(now);
    }
    if (this.snapshot && (!paused || this.still >= samples)) this.saveFrame();
    this.ui.sync();
    this.sample?.(now);
  }
  visibilityChange() {
    if (!this.ready) return;
    this.visibility = document.hidden;
    if (this.visibility || this.lost) {
      this.ui.release();
      if (this.audio.ctx) this.audio.ctx.suspend().catch(() => {});
    } else {
      this.last = time();
      this.anchor = this.last - this.t;
      this.dirty = true;
      this.audio.ctx?.resume().catch(() => {});
      if (this.mode === 'film') this.audio.sync(this.pose, this.t, 'film', true);
    }
  }
  capture() {
    this.snapshot = true;
    this.dirty = true;
  }
  saveFrame() {
    this.snapshot = false;
    this.canvas.toBlob(
      (b) => {
        if (!b) {
          this.ui.notify('Frame unavailable');
          return;
        }
        const a = document.createElement('a');
        const url = URL.createObjectURL(b);
        a.href = url;
        a.download = 'Fourth-Dimension-' + this.pose.room + '-' + this.t.toFixed(2).replace('.', 's') + '.jpg';
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        this.ui.notify('Frame saved');
      },
      'image/jpeg',
      0.978
    );
  }
  state() {
    const r = this.view,
      pose = this.pose;
    return {
      ready: !!this.ready,
      time: this.t,
      act: chapter(this.t) + 1,
      cycle: this.cycle,
      mode: this.mode,
      room: pose.room,
      p: pose.p.toArray(),
      q: pose.q.toArray(),
      fov: pose.fov,
      door: this.door,
      theta: pose.bearing,
      chart: pose.chart,
      frames: this.frame,
      targetHz: this.cadence.hz,
      driver: this.rescue ? 'watchdog' : 'rAF',
      display: profiles[this.level],
      auto: this.quality === 'auto',
      fps: this.fps,
      cpuMs: this.cpuMs,
      ...r.size,
      ...r.stat,
      framebufferMiB: r.framebufferMiB(),
      probes: Object.values(this.rooms)
        .filter((a) => a.u.uBaked.value)
        .map((a) => a.id),
      audio: this.audio.status(),
      lab: this.instrument.info,
      gates: this.walk?.gates.slice(),
      ball: this.ball.body
        ? {
            id: this.ball.body.id,
            room: this.ball.body.room,
            p: this.ball.body.p.toArray(),
            v: this.ball.body.v.toArray(),
            gates: this.ball.crossings.slice(),
            scale: this.ball.body.scale,
            wet: this.ball.body.wet,
            rests: this.ball.body.rests,
          }
        : null,
      discoveries: this.wing?.state,
      surface: this.memory
        ? { prints: this.memory.count, shoes: this.memory.wet, shore: this.memory.shore }
        : null,
      inspecting: this.walk?.inspect?.study?.id || null,
      drops: this.water.count,
      options: { ...this.view.options, gentle: this.gentle },
      rowCount: this.rooms.C.rows.filter((x) => x.part.visible).length,
    };
  }
}
