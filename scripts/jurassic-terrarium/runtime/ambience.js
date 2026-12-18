import { Vector3 } from 'three';
import { recordings } from './recordings.js';

// The stream follows the loudest visible reach of the river. Air and
// canopy are stereo, while the little replies come from distinct banks.
const falls = [new Vector3(-0.95, 0.72, -0.78), new Vector3(-0.28, 0.44, 0), new Vector3(0.62, 0.2, 0.78)];
const groves = [
  new Vector3(-6.4, 1.24, -0.73),
  new Vector3(-3.24, 1.49, 1.24),
  new Vector3(-1.4, 1.71, -1.85),
  new Vector3(2.16, 1.45, -1.62),
  new Vector3(4.12, 1.16, 1.6),
  new Vector3(6.84, 1.34, 0.32),
];
const at = new Vector3();
const unit = (x) => Math.min(1, Math.max(0, x));

export class Ambience {
  constructor(ctx, voices) {
    this.ctx = ctx;
    this.breeze = {};
    this.voices = voices;
    this.loops = {};
    this.next = 0;
    this.frog = 8;
    this.bird = 4.2 + voices.random() * 4.5;
  }

  retire(names) {
    const native = this.ctx.audio?.scape;
    if (!native?.beds) return;
    // Only retire the synth layer when its recording has decoded.
    // The underlying wind, snow and room remain responsive.
    for (const name of names) {
      const old = native[name],
        idx = native.beds.indexOf(old);
      if (!old || idx < 0) continue;
      native.beds.splice(idx, 1);
      old.dispose?.();
    }
  }

  layer(name, level, pan, now) {
    const bank = this.library,
      file = name === 'leaves' ? 'canopy' : name,
      buffer = bank.get(file);
    if (!buffer) return;
    let l = this.loops[name];
    if (!l) {
      if (level < 0.001) return;
      const { ac } = bank.engine,
        src = ac.createBufferSource(),
        g = ac.createGain();
      src.buffer = buffer;
      src.loop = true;
      g.gain.value = 0;
      src.connect(g);
      const p = pan != null && ac.createStereoPanner ? ac.createStereoPanner() : null;
      if (p) g.connect(p).connect(bank.buses.habitat);
      else g.connect(bank.buses.habitat);
      const span = recordings[file].clips?.[name]?.[0];
      if (span) {
        src.loopStart = span[0] * 0.001;
        src.loopEnd = (span[0] + span[1]) * 0.001;
      }
      src.start(now, src.loopStart + this.voices.random() * ((src.loopEnd || buffer.duration) - src.loopStart));
      l = this.loops[name] = { src, g, p, last: now };
      this.retire(name === 'stream' ? ['water'] : name === 'rain' ? ['rain'] : ['birds', 'insects', 'frogs']);
    }
    if (level > 0.001) l.last = now;
    if (now - l.last > 9) {
      l.src.stop();
      l.src.disconnect();
      l.g.disconnect();
      l.p?.disconnect();
      delete this.loops[name];
      return;
    }
    if (name === 'stream')
      l.src.playbackRate.setTargetAtTime(
        0.928 + 0.043 * Math.sin(now * 0.226) + 0.025 * Math.sin(now * 0.093),
        now,
        0.55,
      );
    if (l.p) l.p.pan.setTargetAtTime(pan, now, 0.21);
    l.g.gain.setTargetAtTime(level, now, pan == null ? 0.86 : 0.43);
  }

  // Sample the same breeze that bends the crowns. A gust crossing a
  // single bank should move the rustle without moving the whole forest.
  rustle(now, strength) {
    if (!this.library.get('canopy')) return;
    let drive = 0, side = 0, sum = 0;
    for (const grove of groves) {
      const { x, z } = this.ctx.wind.sample(grove.x, grove.z, this.breeze, 0.4);
      const air = unit((Math.hypot(x, z) - 0.09) / 0.69);
      const { pan, gain } = this.voices.place(grove);
      const power = air * air * gain;
      drive = Math.max(drive, air * Math.sqrt(gain));
      sum += power;
      side += pan * power;
    }
    const level = strength * (0.008 + 0.154 * drive);
    this.layer('leaves', level, 0.81 * side / (sum + 0.028), now);
    this.loops.leaves?.src.playbackRate.setTargetAtTime(0.84 + 0.23 * drive, now, 0.69);
  }

  update(dt, env) {
    const night = unit(env?.night || 0);
    const v = this.voices;
    const lib = v.prepare(night);
    if (!lib) return;
    const now = lib.engine.ac.currentTime;
    if (this.library !== lib) {
      this.library = lib;
      this.next = 0;
      this.loops = {};
    }
    if (now < this.next) return;
    this.next = now + 0.095;
    const rain = Math.max(unit(env.rain || 0), unit(env.storm || 0));
    const ice = unit(this.ctx.modules.water?.riverFreeze || 0);
    const temp = this.ctx.modules.life?.env?.temp ?? 20;
    const mild = unit((temp + 7) / 22);
    const shade = 0.84 + 0.16 * Math.sin(now * 0.118) * Math.sin(now * 0.19 + 0.5);
    const focus = now < v.callUntil ? 0.74 : 1;
    const wet = v.storm.update(env, now);
    this.layer('rain', Math.sqrt(wet) * 0.274, null, now);
    const wildlife = (1 - rain * 0.79) * (0.4 + 0.6 * mild);
    // Fade between habitats by energy, not by adding two full beds.
    let sunset = night;
    if (!lib.get('marsh')) sunset = 0;
    else if (!lib.get('canopy')) sunset = 1;
    const forest = focus * Math.sqrt(1 - sunset) * wildlife;
    this.layer('canopy', 0.113 * forest * shade, null, now);
    this.rustle(now, forest);
    this.layer('marsh', 0.155 * focus * Math.sqrt(sunset) * wildlife, null, now);

    let loudest = 0,
      pan = 0,
      sum = 0;
    for (const point of falls) {
      const f = v.place(point);
      const weight = 1 / (1 + 0.12 * f.dist * f.dist);
      pan += f.pan * weight;
      sum += weight;
      loudest = Math.max(loudest, weight);
    }
    const flow = (1 - 0.91 * ice) * (0.037 + 0.109 * Math.sqrt(loudest)) * focus * (1 - 0.51 * rain);
    this.layer('stream', flow, pan / Math.max(1e-5, sum), now);
    if (dt <= 0 || rain > 0.47 || mild < 0.65 || !lib.get('calls') || now < v.callUntil) return;
    if (night > 0.62 && now >= this.frog) {
      v.play('frog', at.set(1.1 + v.random() * 3.2, 0.06, 1.73 + v.random() * 1.5));
      this.frog = now + 7.2 + 15 * v.random();
    }
    if (night < 0.24 && now >= this.bird) {
      v.play('grove', at.set((v.random() - 0.5) * 14, 2.1, -2.4));
      this.bird = now + 7.1 + 13 * v.random();
    }
  }
}
