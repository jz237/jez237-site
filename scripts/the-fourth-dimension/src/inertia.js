// Finite acceleration and stopping distance. Advance in bounded steps
// even on a missed animation frame. End positions are exact because they
// also determine whether a transition is traversable.
import { clamp } from './math.js';
export class DriveTrain {
  constructor() {
    this.reset();
  }
  reset() {
    this.v = 0;
    this.force = 0;
    this.last = 0;
  }
  advance(x, to, speed, seconds, rate = 6.4, drag = 0.14) {
    if (!seconds) return x;
    if (x === to) {
      this.reset();
      return to;
    }
    const n = Math.max(1, Math.ceil(seconds * 130)),
      dt = seconds / n;
    const initial = this.v;
    for (let i = 0; i < n; i++) {
      const remaining = to - x,
        sign = Math.sign(remaining);
      const torque = speed * rate;
      const brake = torque * 1.14;
      const desired = sign * Math.min(speed, Math.sqrt(2 * brake * Math.abs(remaining)));
      const limit = Math.abs(desired) < Math.abs(this.v) ? brake : torque;
      const v0 = this.v;
      this.v += clamp(desired - this.v, -limit * dt, limit * dt);
      this.v *= Math.exp(-drag * dt);
      const dx = 0.5 * (v0 + this.v) * dt;
      if ((remaining - dx) * sign <= 0.00000001) {
        this.v = 0;
        x = to;
        break;
      }
      x += dx;
    }
    this.last = initial;
    this.force = (this.v - initial) / seconds;
    return x;
  }
}
// A damped compliant joint. Values are angular displacements, not
// absolute oscillators driven by wall clock.
export class Spring {
  constructor() {
    this.reset();
  }
  reset() {
    this.x = this.v = 0;
  }
  sample(dt, rest, w = 19, damp = 0.44) {
    const n = Math.max(1, Math.ceil(dt * 170)),
      h = dt / n;
    for (let j = 0; j < n; j++) {
      this.v += h * ((rest - this.x) * w * w - 2 * damp * w * this.v);
      this.x += h * this.v;
    }
    if (Math.abs(rest - this.x) < 0.000001 && Math.abs(this.v) < 0.00001) {
      this.v = 0;
      this.x = rest;
    }
    return this.x;
  }
}
