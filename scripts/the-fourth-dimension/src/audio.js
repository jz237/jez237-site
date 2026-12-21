import { V, Q, Y, X, Z, PI, cos, sin, seed, mix, smooth, clamp, cab } from './math.js';
import { score, stems, library, trim, motif } from './score.js';
import { EchoField, taps } from './acoustics.js';
import { rolling } from './experiments.js';
import { binary } from './assets.js';

function gain(ctx, n = 1) {
  const g = ctx.createGain();
  g.gain.value = n;
  return g;
}
function ramp(p, target, t, dur = 0.035) {
  if (!Number.isFinite(target)) return;
  if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(t);
  else {
    const v = p.value;
    p.cancelScheduledValues(t);
    p.setValueAtTime(v, t);
  }
  p.linearRampToValueAtTime(target, t + dur);
}
function impulse(ctx, seconds, room) {
  const rng = seed(164 + room),
    sr = ctx.sampleRate,
    b = ctx.createBuffer(2, Math.floor(sr * seconds), sr);
  for (let c = 0; c < 2; c++) {
    let a = b.getChannelData(c),
      tail = 0;
    for (let i = 0; i < a.length; i++) {
      const t = i / sr;
      tail = 0.63 * tail + (rng() - 0.5) * 0.71;
      a[i] = tail * Math.min(1, t * 21) * Math.exp((-7.8 * t) / seconds);
    }
    // Keep only the late diffuse tail. Geometric early arrivals are
    // routed independently through the measured delay taps below.
    for (let i = 0; i < sr * 0.063; i++) a[i] *= smooth(0.014, 0.063, i / sr);
  }
  return b;
}
function reverb(ctx, out, duration, room) {
  const con = ctx.createConvolver();
  con.buffer = impulse(ctx, duration, room);
  const high = ctx.createBiquadFilter();
  high.type = 'highpass';
  high.frequency.value = 103;
  const low = ctx.createBiquadFilter();
  low.type = 'lowpass';
  low.frequency.value = room ? 4850 : 6520;
  con.connect(high).connect(low).connect(out);
  return con;
}
// Inharmonic free modes for the brass carrier, its bearing, and the
// hammer felt. Each transient shares its sample's physical sound path.
function modes(stage, input, scope, at, amp, table, drift = 1) {
  const ctx = stage.ctx;
  for (const [frequency, level, length, attack = 0.002] of table) {
    const osc = ctx.createOscillator(),
      env = gain(ctx, 0);
    osc.frequency.setValueAtTime(frequency * drift, at);
    osc.frequency.exponentialRampToValueAtTime(frequency * drift * 0.994, at + length);
    env.gain.setValueAtTime(0.00001, at);
    env.gain.linearRampToValueAtTime(Math.max(0.00002, level * amp), at + attack);
    env.gain.exponentialRampToValueAtTime(0.00001, at + length);
    stage.register(osc, env, input, scope);
    osc.start(at);
    osc.stop(at + length + 0.012);
  }
}
const bell = [
  [187, 0.112, 0.158],
  [632, 0.089, 0.36],
  [1034, 0.045, 0.493],
  [1762, 0.036, 0.62],
  [2920, 0.019, 0.331],
];
const pivotModes = [
  [473, 0.021, 0.494, 0.027],
  [1403, 0.018, 0.78, 0.018],
  [2098, 0.008, 0.887, 0.024],
];
const stoneModes = [
  [91, 0.075, 0.27, 0.008],
  [275, 0.035, 0.104, 0.004],
  [1246, 0.018, 0.061],
];
const hammer = [
  [1, 0.37, 0.422, 0.006],
  [0.5, 0.19, 0.19, 0.012],
  [3.99, 0.083, 0.164, 0.004],
  [7.082, 0.039, 0.077],
];
// Unfold a path through at most three open doorways. Sound from a
// virtual image uses the inverse of precisely the same map as light.
export function heard(rooms, gates, pose, sound) {
  const origin = sound.p || pose.p;
  if (sound.via) {
    const g = gates[sound.via];
    if (g && g.room.id === pose.room) {
      const virtual = g.out.point(origin);
      const a = g.side(pose.p),
        b = g.side(virtual),
        t = a / (a - b);
      const exact = t > 0 && t < 1 && g.contains(pose.p.clone().lerp(virtual, t));
      return { p: exact ? virtual : g.center, passes: 1, amount: exact ? 1 : 0.54, open: g.open };
    }
  }
  if (!sound.room || pose.room === sound.room) {
    let best = origin.distanceToSquared(pose.p),
      point = null;
    // A room can touch itself. Prefer the shorter audible image only if
    // the straight segment really crosses the open aperture in both charts.
    if (sound.room && !sound.direct)
      for (const g of rooms[pose.room].gates) {
        if (
          !g.enabled ||
          g.optical ||
          !g.open ||
          g.out.room !== g.room ||
          g === g.out ||
          g.side(pose.p) <= 0 ||
          g.out.side(origin) <= 0
        )
          continue;
        const virtual = g.out.point(origin),
          d = virtual.distanceToSquared(pose.p);
        if (d < best * 0.91 && g.hit(pose.p, virtual, 0.018)) {
          point = virtual;
          best = d;
        }
      }
    if (point) return { p: point, passes: 1, amount: 0.92, open: true };
    return { p: origin, passes: 0, amount: 1, open: true };
  }
  const todo = [{ r: rooms[pose.room], path: [] }],
    seen = new Set([pose.room]);
  while (todo.length) {
    const { r, path } = todo.shift();
    for (const g of r.gates) {
      if (!g.enabled || g.optical) continue;
      const next = g.out.room,
        id = next.id;
      if (seen.has(id)) continue;
      const route = path.concat(g);
      if (id === sound.room) {
        let p = origin.clone();
        for (let i = route.length - 1; i >= 0; i--) p = route[i].out.point(p);
        const open = route.every((x) => x.open);
        const panel = route.some((x) => x.id === 'cabinet' || x.id === 'keyhole');
        const width = panel ? smooth(0.024, 1.489, rooms.C.u?.uHinge?.value ?? (open ? 1.59 : 0)) : 1;
        return {
          p: p.lerp(route[0].center, 0.39),
          passes: route.length,
          amount: panel ? 0.143 + 0.633 * width : open ? 0.71 : 0.34,
          open,
          transmission: panel ? width : undefined,
        };
      }
      if (route.length < 3) {
        seen.add(id);
        todo.push({ r: next, path: route });
      }
    }
  }
  return { p: pose.p, passes: 4, amount: 0.013, open: false };
}
// Felt, glass, bowed fundamental and a bass pulse. Waveforms are authored
// here, not samples from a general MIDI bank.
const tones = {
  felt: [
    [1, 0.944],
    [2.001, 0.38],
    [3.006, 0.143],
    [4.011, 0.11],
    [5.024, 0.046],
    [7.06, 0.019],
  ],
  glass: [
    [1, 1],
    [2.662, 0.176],
    [4.151, 0.076],
    [5.403, 0.052],
    [6.52, 0.03],
  ],
  bow: [
    [1, 0.66],
    [1.003, 0.443],
    [1.998, 0.17],
    [3.009, 0.082],
  ],
  pulse: [
    [1, 0.84],
    [2, 0.31],
    [3, 0.113],
    [4, 0.047],
  ],
};
export class Soundstage {
  constructor() {
    this.volume = 0.74;
    this.muted = true;
    this.music = true;
    this.bank = {};
    this.failed = [];
    this.active = new Set();
    this.cues = score();
    this.played = {};
    this.voices = 0;
    this.state = 'off';
    this.offset = 0;
    this.field = new EchoField();
    this.lastT = -1;
    this.nextFree = 0;
    this.freeIndex = 0;
  }
  async prepare() {
    try {
      const offline = new OfflineAudioContext(2, 1, 44100);
      const parts = library.filter((k) => !stems.some((s) => s[0] === k));
      const one = async (name) => {
        try {
          const b = await offline.decodeAudioData(await binary('audio/' + name + '.mp3'));
          if (b.duration < 0.2) throw Error('Truncated ' + name);
          this.bank[name] = b;
        } catch (e) {
          this.failed.push(name);
        }
      };
      await Promise.all(parts.map(one));
      this.effectsReady = true;
      for (const [k] of stems) await one(k);
    } catch (e) {
      this.failed.push('Web Audio decoder');
    }
    this.ready = true;
  }
  init(context) {
    if (this.ctx) {
      this.ctx.resume().catch(() => {});
      return;
    }
    // Tests can render this exact graph to PCM without using desktop output.
    const c = (this.ctx = context || new AudioContext({ latencyHint: 'interactive' }));
    const master = (this.master = gain(c, 0)),
      compress = c.createDynamicsCompressor();
    compress.threshold.value = -8;
    compress.knee.value = 5;
    compress.ratio.value = 4.5;
    compress.attack.value = 0.003;
    compress.release.value = 0.23;
    this.an = c.createAnalyser();
    this.an.fftSize = 1024;
    this.metrics = new Float32Array(1024);
    this.line = gain(c, 0);
    this.line.connect(master).connect(compress).connect(this.an).connect(c.destination);
    this.musicBus = gain(c, this.music ? 1 : 0);
    this.musicBus.connect(this.line);
    this.filmBus = gain(c, 1);
    this.filmBus.connect(this.musicBus);
    this.liveBus = gain(c, 0);
    this.liveBus.connect(this.musicBus);
    this.dry = gain(c, 0.912);
    this.dry.connect(this.line);
    this.room = gain(c, 0.982);
    this.room.connect(this.line);
    this.short = reverb(c, this.room, 1.87, 0);
    this.long = reverb(c, this.room, 5.73, 1);
    // A music mute must silence the reflected paths as well as the dry bus.
    this.musicShort = reverb(c, this.musicBus, 1.87, 0);
    this.musicLong = reverb(c, this.musicBus, 5.73, 1);
    this.airBus = gain(c, 0);
    this.airBus.connect(this.line);
    // Distant air through the cabinet retains a position in the current
    // room. It is almost inaudible behind the closed slabs.
    this.leak = gain(c, 0);
    this.aperture = c.createBiquadFilter();
    this.aperture.type = 'lowpass';
    this.aperture.Q.value = 0.422;
    this.leakPan = c.createPanner();
    this.leakPan.refDistance = 2.81;
    this.airBus.connect(this.aperture).connect(this.leak).connect(this.leakPan).connect(this.long);
    this.lastAir = 0;
    this.nextAir = c.currentTime;
    this.volumeTo(this.volume);
    if (!c.startRendering) c.resume().catch(() => {});
  }
  volumeTo(n) {
    this.volume = n;
    if (this.ctx) ramp(this.master.gain, this.muted ? 0 : n, this.ctx.currentTime);
  }
  setMute(m) {
    this.muted = m;
    if (!m) this.init();
    this.volumeTo(this.volume);
  }
  setMusic(m) {
    this.music = m;
    if (this.ctx) ramp(this.musicBus.gain, m ? 1 : 0, this.ctx.currentTime, 0.2);
  }
  register(src, level, bus, scope = 'film') {
    const v = { src, level, scope };
    this.active.add(v);
    src.onended = () => {
      src.disconnect();
      this.active.delete(v);
    };
    src.connect(level).connect(bus);
    return v;
  }
  stop(scope, seconds = 0.037) {
    if (!this.ctx) return;
    let t = this.ctx.currentTime;
    for (const v of this.active)
      if (!scope || v.scope === scope) {
        ramp(v.level.gain, 0.00001, t, seconds);
        try {
          v.src.stop(t + seconds + 0.017);
        } catch {}
        v.scope = 'tail';
      }
  }
  bus(event, scope, t) {
    const c = this.ctx;
    let out = event.music ? (scope === 'free' ? this.liveBus : this.filmBus) : this.dry;
    const spatial = event.p || event.follow;
    const input = gain(c);
    let source = input;
    if (spatial) {
      const loc = heard(this.rooms, this.gates, this.pose, event);
      const panner = c.createPanner(),
        filter = c.createBiquadFilter();
      panner.panningModel =
        event.aloft || event.binaural || (event.follow === 'ball' && event.name === 'roll')
          ? 'HRTF'
          : 'equalpower';
      panner.distanceModel = 'inverse';
      panner.refDistance = 2.36;
      panner.rolloffFactor = 0.447;
      filter.type = 'lowpass';
      const damp = clamp(event.damp || 0);
      const base =
        loc.transmission == null
          ? !loc.open
            ? 918
            : loc.passes
              ? 4240
              : 16400
          : 586 + 8131 * loc.transmission;
      filter.frequency.value = event.filter || base * (1 - 0.686 * damp);
      filter.Q.value = 0.39;
      input.gain.value = loc.amount;
      const place = (p, when) => {
        panner.positionX.setValueAtTime(p.x, when);
        panner.positionY.setValueAtTime(p.y, when);
        panner.positionZ.setValueAtTime(p.z, when);
      };
      place(loc.p, c.currentTime);
      if (event.follow === 'ball') input.follow = panner;
      if (!event.music && !event.bed && loc.passes < 3 && this.rooms[this.pose.room]?.scene) {
        const moving = event.follow === 'ball' && event.name === 'roll';
        const paths = this.field.solve(this.rooms[this.pose.room], this.pose, loc, event, c.currentTime);
        // Use the filtered mono source before direct-path panning. The
        // virtual source has its own arrival angle and wall absorption.
        const aim = taps(c, filter, this.dry, paths, moving);
        if (moving) input.returnPath = { aim, next: c.currentTime + 0.204, filter };
        this.onEcho?.(this.field.state());
      }
      this.onSpatial?.({
        name: event.name,
        passes: loc.passes,
        amount: loc.amount,
        room: event.room,
        from: this.pose.room,
        p: loc.p.toArray(),
        listener: this.pose.p.toArray(),
        hz: filter.frequency.value,
        model: panner.panningModel,
        cat: !!event.cat,
      });
      input.connect(filter).connect(panner);
      source = panner;
    }
    source.connect(out);
    if (!event.bed) {
      const inNave = event.cat || event.room === 'N' || this.pose.room === 'N';
      const size = event.wet ?? (event.music ? 0.263 : inNave ? 0.49 : 0.284);
      const relay = gain(c, size * (1 - 0.19 * (event.damp || 0)));
      source
        .connect(relay)
        .connect(event.music ? (inNave ? this.musicLong : this.musicShort) : inNave ? this.long : this.short);
      // The long volume is heard before it can be seen. Its send depends
      // on the true hinge gap rather than an open/closed switch.
      if (!event.music && !inNave && this.pose.room === 'C') {
        const d = (event.p || this.pose.p).distanceTo(cab);
        const coupling = (1 - smooth(1.38, 9.27, d)) * smooth(0.02, 1.53, this.rooms.C.u.uHinge.value);
        if (coupling > 0.001) source.connect(gain(c, coupling * 0.371)).connect(this.long);
      }
    }
    return input;
  }
  note(event, at, offset = 0, scope = 'film') {
    const c = this.ctx,
      voice = event.name,
      parts = tones[voice],
      duration = event.dur;
    if (offset >= duration - 0.05) return;
    const pitch = 440 * 2 ** ((event.n - 69) / 12);
    const input = this.bus(event, scope, at);
    if (voice === 'felt' && offset < 0.05) {
      modes(this, input, scope, at, event.gain, hammer, pitch * 0.9994);
      modes(
        this,
        input,
        scope,
        at + 0.005,
        event.gain,
        [[pitch, 0.229, Math.min(duration, 4.96), 0.015]],
        1.0058
      );
    }
    for (const [i, [f, w]] of parts.entries()) {
      const osc = c.createOscillator();
      osc.frequency.value = f * pitch;
      const scale = Math.max(0.00002, w * event.gain),
        env = gain(c, 0);
      const attack =
        voice === 'bow'
          ? Math.min(duration * 0.38, 2.87)
          : voice === 'pulse'
            ? 0.04
            : voice === 'felt'
              ? 0.007
              : 0.044;
      let len = duration * (i ? clamp(1 - i * 0.103, 0.29, 1) : 1);
      if (len < offset + 0.04) continue;
      let t = at,
        st = offset;
      if (voice === 'bow') {
        const amp = (p) => Math.max(0.000001, scale * Math.sin(Math.PI * clamp(p / len)) ** 1.46);
        env.gain.setValueAtTime(0, t);
        for (let j = 0; j <= 18; j++) {
          const k = st + ((len - st) * j) / 18;
          env.gain.linearRampToValueAtTime(amp(k), t + 0.02 + k - st);
        }
      } else {
        const remaining = Math.max(0.04, len - st),
          a = Math.min(attack, remaining * 0.13);
        env.gain.setValueAtTime(0, t);
        env.gain.linearRampToValueAtTime(scale * Math.exp((-st / len) * 5.6), t + a);
        env.gain.exponentialRampToValueAtTime(0.000009, t + remaining);
        if (voice === 'pulse') {
          osc.frequency.setValueAtTime(f * pitch * 1.036, t);
          osc.frequency.exponentialRampToValueAtTime(f * pitch, t + 0.23);
        }
      }
      this.register(osc, env, input, scope);
      osc.start(at);
      osc.stop(t + len - st + 0.035);
    }
  }
  play(event, at, offset = 0, scope = 'film') {
    const c = this.ctx;
    if (!c) return;
    this.played[event.name] = (this.played[event.name] || 0) + 1;
    this.onCue?.({
      name: event.name,
      t: event.t,
      at,
      offset,
      scope,
      now: c.currentTime,
      location: event.room,
      via: event.via,
      n: event.n,
      bed: !!event.bed,
      cat: !!event.cat,
    });
    if (tones[event.name]) {
      this.note(event, at, offset, scope);
      return;
    }
    const b = this.bank[event.name];
    if (!b) return;
    const rate = event.rate || 1,
      start = (trim[event.name] || 0) + offset * rate;
    const duration = Math.min((b.duration - start) / rate, (event.duration || b.duration / rate) - offset);
    if (duration < 0.022) return;
    const src = c.createBufferSource();
    src.buffer = b;
    src.playbackRate.value = rate;
    const v = gain(c, 0),
      input = this.bus(event, scope, at);
    if (offset < 0.04) {
      const drift = (rate - 1) * 0.27 + 1;
      if (event.name === 'strike') modes(this, input, scope, at + 0.013, event.gain, bell, drift);
      if (event.name === 'pivot') modes(this, input, scope, at + 0.014, event.gain, pivotModes, drift);
      if (event.name === 'heel') {
        const damp = event.damp || 0;
        modes(this, input, scope, at + 0.004, event.gain * (1 - 0.37 * damp), stoneModes, drift - 0.077 * damp);
        if (damp > 0.035) {
          // Two brief releases of a water film at the ball of the foot.
          // A fast downward bubble chirp, not a repeated splash sample.
          for (const [t, f] of [
            [0.083, 913],
            [0.121, 1386],
          ]) {
            const osc = c.createOscillator(),
              env = gain(c, 0),
              when = at + t;
            osc.frequency.setValueAtTime(f * rate, when);
            osc.frequency.exponentialRampToValueAtTime(f * 0.361, when + 0.069);
            env.gain.setValueAtTime(0.00001, when);
            env.gain.linearRampToValueAtTime(0.073 * event.gain * damp, when + 0.0038);
            env.gain.exponentialRampToValueAtTime(0.00001, when + 0.063);
            this.register(osc, env, input, scope);
            osc.start(when);
            osc.stop(when + 0.078);
          }
        }
      }
    }
    let a = Math.min(
      duration * 0.23,
      event.bed ? 1.18 : offset ? 0.155 : event.name === 'roll' ? 0.229 : 0.005
    );
    const tail = Math.min(duration * 0.4, event.bed ? 3.7 : event.name === 'roll' ? 0.34 : 0.062);
    v.gain.setValueAtTime(0, at);
    v.gain.linearRampToValueAtTime(event.gain, at + a);
    if (event.name === 'heel') {
      // The same shoe lands on its heel or on the flat. Let a few of
      // the steps keep the scuff, but don't drag the sole every time.
      const t = event.t ?? at,
        b = 0.58 + 0.41 * cos(9.341 * t);
      v.gain.setValueAtTime(event.gain, at + 0.059 / rate);
      v.gain.linearRampToValueAtTime(event.gain * b, at + 0.147 / rate);
      v.gain.linearRampToValueAtTime(0, at + 0.42 / rate);
    } else if (event.name === 'pivot') {
      v.gain.setValueAtTime(event.gain * 0.72, at + 0.239 / rate);
      v.gain.exponentialRampToValueAtTime(0.00001, at + 1.157 / rate);
    } else {
      v.gain.setValueAtTime(event.gain, at + duration - tail);
      v.gain.linearRampToValueAtTime(0, at + duration);
    }
    const entry = this.register(src, v, input, scope);
    entry.panner = input.follow;
    entry.echo = input.returnPath;
    entry.name = event.name;
    entry.time = event.t;
    src.start(at, start);
    src.stop(at + duration + 0.01);
  }
  fx(name, room, p, gain = 1, args = {}) {
    if (!this.ctx || this.muted || !this.pose) return;
    this.play({ name, room, p: posClone(p), gain, ...args }, this.ctx.currentTime + 0.006, 0, 'interaction');
    if (
      name === 'water' &&
      room === 'C' &&
      this.pose.room === 'C' &&
      this.gates.threshold.side(this.pose.p) > 0
    )
      this.play(
        { name, room, p: posClone(p), gain: gain * 0.386, via: 'threshold', filter: 3270 },
        this.ctx.currentTime + 0.041,
        0,
        'interaction'
      );
  }
  // Interactive rolling is a continuous, speed-dependent source. Keep a
  // single panner and update its image through whichever door is audible.
  carriage(ball) {
    if (!this.ctx) return;
    const c = this.ctx,
      now = c.currentTime,
      b = this.bank.roll;
    if (!b) return;
    const live = ball && !ball.freeze && !ball.wet && !ball.rests && this.state === 'free' && ball.contact;
    let sound = this.carrier;
    if (!live) {
      if (sound && (!ball || ball.wet || ball.rests || now - sound.last > 0.11 || this.state !== 'free')) {
        ramp(sound.level.gain, 0, now, 0.08);
        try {
          sound.src.stop(now + 0.115);
        } catch {}
        this.carrier = null;
      }
      return;
    }
    const speed = ball.v.length();
    if (!sound && speed > 0.119) {
      const src = c.createBufferSource(),
        level = gain(c, 0);
      if (!this.rollCycle) {
        const sr = b.sampleRate,
          n = Math.round(sr * 4.153),
          seam = Math.round(sr * 0.24),
          start = Math.round(sr * 0.516);
        const wave = (this.rollCycle = c.createBuffer(b.numberOfChannels, n, sr));
        for (let j = 0; j < b.numberOfChannels; j++) {
          const from = b.getChannelData(j),
            data = wave.getChannelData(j);
          data.set(from.subarray(start, start + n));
          for (let i = 0; i < seam; i++) {
            const t = (Math.PI * 0.5 * i) / seam;
            data[i] = data[i] * sin(t) + from[start + n + i] * cos(t);
          }
        }
      }
      src.buffer = this.rollCycle;
      src.loop = true;
      const input = this.bus({ name: 'roll', room: ball.room, p: ball.p, follow: 'ball' }, 'interaction', now);
      sound = this.carrier = this.register(src, level, input, 'interaction');
      sound.pan = input.follow;
      sound.echo = input.returnPath;
      src.start(now, 0.394);
    }
    if (!sound) return;
    const loc = heard(this.rooms, this.gates, this.pose, ball);
    this.moveEcho(sound, loc, ball, now);
    const pan = sound.pan;
    for (const k of ['X', 'Y', 'Z']) pan['position' + k].setTargetAtTime(loc.p[k.toLowerCase()], now, 0.017);
    sound.level.gain.setTargetAtTime(Math.min(0.513, speed * 0.221) * loc.amount, now, 0.065);
    sound.src.playbackRate.setTargetAtTime(0.59 + 0.71 * clamp(speed * 0.32), now, 0.047);
    sound.last = now;
  }
  moveEcho(v, loc, ball, now) {
    const e = v.echo;
    if (!e || e.next > now) return;
    e.next = now + 0.216;
    const r = this.rooms[this.pose.room];
    const paths = this.field.solve(r, this.pose, loc, { name: 'roll', damp: (ball.damp || 0) * 0.473 }, now);
    e.aim(paths, now);
    e.filter.frequency.setTargetAtTime(
      (loc.passes ? 5490 : 14900) * (1 - 0.397 * (ball.damp || 0)),
      now,
      0.044
    );
  }
  listen(pose) {
    const c = this.ctx,
      l = c.listener,
      p = pose.p,
      dir = V(0, 0, -1).applyQuaternion(pose.q),
      up = Y.clone().applyQuaternion(pose.q);
    if (l.positionX) {
      for (const [prefix, v] of [
        ['position', p],
        ['forward', dir],
        ['up', up],
      ]) {
        for (const axis of ['X', 'Y', 'Z']) l[prefix + axis].value = v[axis.toLowerCase()];
      }
    } else {
      l.setPosition(p.x, p.y, p.z);
      l.setOrientation(dir.x, dir.y, dir.z, up.x, up.y, up.z);
    }
  }
  // Overlap unequal takes of the air loop. A wrap never resets the noise.
  air(t) {
    const c = this.ctx,
      b = this.bank.air,
      now = c.currentTime;
    if (!b) return;
    if (now >= this.nextAir - 0.11) {
      const s = c.createBufferSource();
      s.buffer = b;
      const a = Math.max(now, this.nextAir),
        g = gain(c, 0);
      s.playbackRate.value = this.lastAir % 2 ? 0.929 : 1.043;
      this.lastAir++;
      const end = a + (b.duration - 1.55) / s.playbackRate.value;
      g.gain.setValueAtTime(0, a);
      g.gain.linearRampToValueAtTime(1, a + 3.48);
      g.gain.setValueAtTime(1, end - 3.48);
      g.gain.linearRampToValueAtTime(0, end);
      this.register(s, g, this.airBus, 'air');
      s.start(a, 0.24);
      s.stop(end + 0.01);
      this.nextAir = end - 3.48;
      this.played.air = (this.played.air || 0) + 1;
    }
    const amount =
      this.state === 'film'
        ? t < 3.4
          ? 0.094 + 0.906 * smooth(0, 3.4, t)
          : 1 - smooth(582.5, 595, t) + smooth(598.6, 600, t) * 0.094
        : 1;
    this.airBus.gain.setTargetAtTime((this.pose.room === 'N' ? 0.37 : 0.255) * amount, now, 0.13);
    if (now >= (this.nextLeak ?? 0)) {
      this.nextLeak = now + 0.091;
      const g =
        this.pose.room === 'C' ? this.gates.cabinet : this.pose.room === 'N' ? this.gates.keyhole : null;
      const mix = g ? smooth(0, 1.54, this.rooms.C.u.uHinge.value) : 0;
      this.aperture.frequency.setTargetAtTime(394 + mix * 5750, now, 0.116);
      this.leak.gain.setTargetAtTime(g ? 0.012 + 0.537 * mix : 0, now, 0.137);
      if (g)
        for (const k of ['X', 'Y', 'Z'])
          this.leakPan['position' + k].setTargetAtTime(g.center[k.toLowerCase()], now, 0.08);
    }
  }
  cue(e) {
    const a = { ...e };
    if (e.follow === 'step') {
      const p = this.director.pose(e.t),
        down = Y.clone().applyQuaternion(p.q);
      a.room = p.room;
      a.p = p.p
        .clone()
        .addScaledVector(down, -1.34)
        .addScaledVector(X, ((e.t % 1) - 0.5) * 0.27);
      if (e.t > 230 && e.t < 250) a.cat = true;
    } else if (e.follow === 'ball') {
      const b = rolling(e.t);
      if (b) {
        a.p = b.p;
        a.room = b.room;
      }
    }
    return a;
  }
  locate(t) {
    const c = this.ctx;
    const ball = rolling(t);
    if (!ball) return;
    for (const v of this.active)
      if (v.panner) {
        const loc = heard(this.rooms, this.gates, this.pose, ball);
        const p = loc.p;
        this.moveEcho(v, loc, ball, c.currentTime);
        const pan = v.panner;
        pan.positionX.setTargetAtTime(p.x, c.currentTime, 0.014);
        pan.positionY.setTargetAtTime(p.y, c.currentTime, 0.014);
        pan.positionZ.setTargetAtTime(p.z, c.currentTime, 0.014);
      }
  }
  arm(t) {
    const now = this.ctx.currentTime;
    this.stop('film', 0.059);
    this.index = this.cues.findIndex((e) => e.t >= t - 0.025);
    if (this.index < 0) this.index = this.cues.length;
    for (const e of this.cues) {
      if (e.t >= t - 0.025) break;
      const len = e.dur || e.duration || this.bank[e.name]?.duration || 0;
      if (t < e.t + len - 0.05 && (e.bed || tones[e.name] || e.name === 'roll' || e.name === 'masonry'))
        this.play(this.cue(e), now + 0.009, t - e.t);
    }
  }
  sync(pose, t, mode, reset = false) {
    this.pose = pose;
    if (!this.ctx) return;
    const c = this.ctx,
      now = c.currentTime;
    this.listen(pose);
    const changed = this.state !== mode;
    if (changed) {
      ramp(this.line.gain, mode === 'paused' || mode === 'off' ? 0 : 1, now, mode === 'paused' ? 0.036 : 0.123);
      ramp(this.filmBus.gain, mode === 'film' ? 1 : 0, now, 0.61);
      ramp(this.liveBus.gain, mode === 'free' ? 1 : 0, now, 0.82);
      if (mode !== 'film') this.stop('film', mode === 'free' ? 0.91 : 0.052);
      if (mode !== 'free') this.stop('free', 0.68);
      this.state = mode;
      if (mode === 'free') this.nextFree = now;
    }
    if (mode === 'paused' || mode === 'off') return;
    if (!this.muted && this.rooms[pose.room]?.scene) this.field.measure(this.rooms[pose.room], pose.p, now);
    this.air(t);
    if (mode === 'film') {
      const wrapped = t < this.lastT - 500;
      if (changed || reset || (!wrapped && (t < this.lastT - 0.023 || t - this.lastT > 0.64))) this.arm(t);
      else if (wrapped) this.index = 0;
      while (this.index < this.cues.length && this.cues[this.index].t <= t + 0.16) {
        const e = this.cues[this.index++],
          a = this.cue(e);
        this.play(a, now + Math.max(0.001, e.t - t), Math.max(0, t - e.t));
      }
      this.locate(t);
    } else if (mode === 'free' && now >= this.nextFree) {
      const i = this.freeIndex++,
        h = pose.room === 'O' || pose.room === 'F';
      const n = [38, 45, 50, 52, 57, 64, 50, 47][i % 8];
      this.play(
        { name: 'bow', n: n + (h ? 7 : 0), dur: 12.42, music: true, gain: 0.054 },
        now + 0.022,
        0,
        'free'
      );
      if (i % 2 === 1) {
        const near = pose.room === 'C' && pose.p.distanceTo(this.gates.threshold.center) < 6.25;
        this.play(
          {
            name: 'glass',
            n: near ? 71 : motif[i % 3] + 12,
            dur: 5.5,
            music: true,
            gain: 0.034,
            ...(near ? { via: 'threshold', room: 'C', p: V(0, 7.13, 7.67) } : {}),
          },
          now + 0.87,
          0,
          'free'
        );
      }
      this.nextFree = now + (h ? 4.882 : 6.174) + 0.71 * sin(i * 1.37);
    }
    this.lastT = t;
  }
  meter() {
    if (!this.ctx) return 0;
    this.an.getFloatTimeDomainData(this.metrics);
    let q = 0;
    for (const x of this.metrics) q += x * x;
    return Math.sqrt(q / this.metrics.length);
  }
  status() {
    return {
      state: this.ctx?.state || 'silent',
      decoded: Object.keys(this.bank),
      failed: this.failed.slice(),
      playing: { ...this.played },
      muted: this.muted,
      volume: this.volume,
      music: this.music,
      rms: this.meter(),
      active: this.active.size,
      echoes: this.field.state(),
    };
  }
}
const posClone = (p) => p?.clone?.() || null;
