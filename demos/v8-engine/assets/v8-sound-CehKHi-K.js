// Running in the audio thread keeps individual exhaust pulses evenly timed
// even when an expensive frame is being rendered or the model is slowed down.
class V8Sound extends AudioWorkletProcessor {
  constructor({ processorOptions: { order } }) {
    super();
    this.order = order;
    this.state = { rpm: 750, throttle: 0, pan: 0, depth: 0, volume: 0, build: 'injection' };
    this.port.onmessage = ({ data }) => {
      if (data.start) {
        this.start = data.cranking ? 2 : 0;
        if (data.cranking) {
          this.rpm = 0;
          this.bass.fill(0);
          this.snap.fill(0);
          for (const m of this.modes) m.x = m.y = 0;
        }
        this.phase = 0;
        this.event = -1;
      }
      if (data.step) this.state = data.step;
    };
    this.phase = 0;
    this.event = -1;
    this.start = 2;
    this.rpm = 750;
    this.gain = this.load = this.pan = this.depth = 0;
    this.bass = [0, 0];
    this.snap = [0, 0];
    this.tick = this.inhale = this.burble = this.whine = 0;
    this.seed = 827;
    this.modes = [];
    // Two unequal exhaust paths. Each pulse excites damped pipe resonances.
    for (const f of [62, 112, 224, 425, 77, 125, 246, 468]) {
      const damp = Math.exp((-Math.PI * f) / (sampleRate * (f < 100 ? 3 : 5)));
      this.modes.push({
        a: 2 * damp * Math.cos((2 * Math.PI * f) / sampleRate),
        b: damp * damp,
        c: (1 - damp) * Math.sin((2 * Math.PI * f) / sampleRate),
        x: 0,
        y: 0,
      });
    }
  }
  random() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0;
    return this.seed / 2147483648 - 1;
  }
  bank(k, noise) {
    const input = this.bass[k] + this.snap[k] * (0.52 + 0.38 * noise);
    this.bass[k] *= this.decay;
    this.snap[k] *= this.fast;
    let signal = 0;
    for (let i = 0; i < 4; ++i) {
      const m = this.modes[4 * k + i];
      const z = m.a * m.x - m.b * m.y + m.c * input;
      m.y = m.x;
      m.x = z;
      signal += z * (1.05 - i * 0.19);
    }
    return signal + input * 0.12;
  }
  process(inputs, outputs) {
    const [left, right] = outputs[0],
      s = this.state;
    const dt = 1 / sampleRate;
    this.decay = Math.exp(-dt * (285 + this.rpm * 0.055));
    this.fast = Math.exp(-dt * 1800);
    const coast = s.throttle < 0.07 && s.rpm > 1800;
    for (let i = 0; i < left.length; i++) {
      this.gain += (s.volume - this.gain) * dt * 32;
      this.pan += (s.pan - this.pan) * dt * 15;
      this.depth += (s.depth - this.depth) * dt * 15;
      this.load += (s.throttle - this.load) * dt * 24;
      const t = this.start;
      if (this.gain < 0.00001 && !s.volume) {
        left[i] = right[i] = 0;
        continue;
      }
      this.start += dt;
      const cranking = s.mode === 'starting';
      const starter = cranking
        ? s.pinion * Math.min(1, this.rpm / 90)
        : Math.min(1, Math.max(0, (0.73 - t) / 0.15));
      const target =
        t < 0.53 ? 172 + 31 * Math.sin(62 * t) : s.rpm + 290 * Math.max(0, 1 - (t - 0.53) * 2);
      this.rpm += (target - this.rpm) * dt * 45;
      this.phase = (this.phase + (this.rpm * dt) / 120) % 1;
      const event = Math.floor(this.phase * 8);
      if (event !== this.event) {
        this.event = event;
        const n = this.order[event],
          k = n & 1;
        const kick = 0.91 + this.random() * 0.066 + (n % 3) * 0.05;
        this.tick = 0.11;
        if (t > 0.51 && (s.ignition ?? 1) > 0) {
          this.bass[k] += kick * (coast ? 0.24 : 0.57 + 0.42 * this.load);
          this.snap[k] += (0.46 + this.load * 0.95) * kick;
          if (coast && this.random() > 0.77) {
            this.bass[1 - k] += 0.79;
            this.burble = 0.32;
          }
        }
      }
      const noise = this.random();
      this.inhale += (noise - this.inhale) * (0.08 + 0.12 * this.load);
      const a = this.bank(0, noise),
        b = this.bank(1, this.random());
      const crank = 4 * Math.PI * this.phase;
      const gear =
        starter * (Math.sin(crank * 60) * 0.068 + Math.sin(crank * 4) * 0.09 + 0.08 * noise);
      const air = (this.load * 0.4 + 0.045) * this.inhale * (0.75 + 0.25 * Math.sin(crank * 4));
      this.whine = (this.whine + dt * (210 + this.rpm * (s.build === 'roots' ? 0.112 : 0.23))) % 1;
      const compressor =
        s.build === 'roots' || s.build === 'turbo'
          ? 0.05 * this.load * Math.sin(2 * Math.PI * this.whine) +
            (s.build === 'turbo' ? air * 0.32 : 0)
          : 0;
      const solenoid = cranking ? noise * 0.28 * Math.exp(-Math.abs(s.seconds - 0.33) * 46) : 0;
      const center =
        gear +
        solenoid +
        (air + compressor) * (1 + 0.55 * this.depth) +
        (this.tick + this.burble) * noise +
        0.05 * Math.sin(crank * 2) * Math.min(1, this.rpm / 180);
      this.tick *= this.fast;
      this.burble *= this.decay;
      const spread = (a - b) * this.pan * 0.44;
      const exhaust = (a + b) * (0.92 - this.depth * 0.31);
      left[i] = this.gain * Math.tanh(center + exhaust + spread);
      right[i] = this.gain * Math.tanh(center + exhaust - spread);
    }
    return true;
  }
}
registerProcessor('v8-sound', V8Sound);
