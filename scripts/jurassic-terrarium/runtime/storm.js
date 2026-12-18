import { recordings } from './recordings.js';

const unit = (x) => Math.max(0, Math.min(1, x));

// Preserve the world engine's lightning timing, strength and direction.
// A single bolt can produce both a crack and a rumble event. Give it one
// recording with a real attack and a long tail, leaving space for echoes.
export class Storm {
  constructor(voices, library) {
    this.voices = voices;
    this.library = library;
    this.next = 0;
    this.last = {};
    this.drops = 0;
    this.spray = 0;
    const e = library.engine;
    const native = e.play.bind(e);
    e.play = (name, opts = {}) => {
      if (name === 'squish' || name === 'splash') {
        this.sprinkle(opts);
        return true;
      }
      if (name === 'crack') {
        library.request('storm');
        return true;
      }
      if (name === 'thunder' || name === 'rumble') {
        this.bolt(opts);
        return true;
      }
      // Keep the interface confirmation below the foreground wildlife.
      if (name === 'chime' || name === 'pop' || name === 'merge')
        return native(name, { ...opts, volume: (opts.volume ?? 1) * 0.31 });
      return native(name, opts);
    };
  }

  // A whole group of clouds can be squeezed on the same frame. Play
  // one scattering of water from the first cloud that starts to rain.
  sprinkle(opts) {
    const now = this.library.engine.ac.currentTime;
    if (this.voices.engine !== this.library.engine || !this.voices.levels.habitat || this.spray > now) return;
    this.spray = now + 0.82;
    const pan = Math.max(-0.72, Math.min(0.72, opts.pan || 0));
    this.play('water', now + 0.018, 0.046 + unit(opts.volume ?? 0.5) * 0.062, pan, 'foley');
  }

  bolt(opts) {
    const lib = this.library;
    const now = lib.engine.ac.currentTime;
    if (!this.voices.levels.habitat || now < this.next) return;
    const strength = unit((opts.strength ?? 1) * 0.83);
    const delay = Math.max(0, Math.min(2.5, opts.delay || 0));
    const distant = strength < 0.48 || delay > 1.1;
    this.next = now + 3.75 + delay;
    const send = () => {
      if (this.voices.engine !== lib.engine) return;
      const current = lib.engine.ac.currentTime;
      if (current > now + delay + 1.5) return;
      const level = (0.215 + 0.193 * strength) * (distant ? 0.87 : 1);
      const pan = Math.max(-0.71, Math.min(0.71, opts.pan || 0));
      this.play(distant ? 'distant' : 'roll', Math.max(current + 0.026, now + delay), level, pan);
    };
    if (lib.get('storm')) send();
    else {
      lib.request('storm');
      lib.pending.get('storm')?.then(send);
    }
  }

  play(name, when, level, pan, pack = 'storm') {
    const bank = this.library,
      buffer = bank.get(pack);
    if (!buffer) return;
    const { ac } = bank.engine,
      v = this.voices;
    const list = recordings[pack].clips[name];
    let index = Math.floor(v.random() * list.length);
    if (index === this.last[name]) index = (index + 1) % list.length;
    this.last[name] = index;
    const [at, duration] = list[index];
    const node = ac.createBufferSource();
    node.buffer = buffer;
    node.playbackRate.value = 0.915 + v.random() * 0.151;
    const len = (duration * 0.001) / node.playbackRate.value;
    const chain = v.out(bank.engine, when, level, pan, 'habitat', 4.2, len, node);
    node.onended = () => {
      for (const n of chain) n.disconnect();
      node.onended = null;
    };
    node.start(when, at * 0.001, duration * 0.001);
    node.stop(when + len + 0.018);
  }

  update(env, now) {
    const { ctx } = this.voices;
    const weather = ctx.audio?.scape?.out;
    const heavy = unit(Math.max(env.storm, ctx.world.storminess || 0));
    const wet = unit(Math.max(env.rain * 0.72, (ctx.world.rainfall || 0) * 0.52));
    if (heavy > 0.035 || wet > 0.015) {
      this.library.request('storm');
      this.library.request('rain');
    }
    if (weather) {
      const wind = unit((ctx.world.windEnergy || 0) * 0.7);
      const level = 0.7 * (1 - 0.72 * heavy) * (1 - 0.41 * wind) * (1 - 0.31 * wet);
      weather.gain.setTargetAtTime(level * this.library.buses.habitat.gain.value, now, heavy > 0.45 ? 0.13 : 0.68);
    }
    if (
      this.voices.levels.habitat &&
      wet > 0.024 &&
      wet < 0.48 &&
      heavy < 0.47 &&
      now > this.drops &&
      this.library.get('rain')
    ) {
      this.drops = now + 4.1 + this.voices.random() * 7.3;
      this.play('drops', now + 0.02, 0.058, 0.62 - this.voices.random() * 1.24);
    }
    return wet;
  }
}
