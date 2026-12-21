// Do not penalise a 24/25/30/50 Hz screen for not drawing 60 frames a second.
// Only idle callbacks after *no* rendering may lower the reference cadence.
// Missed frames during the film remain evidence for adaptive quality, not
// evidence that the user moved the window to a slower monitor.
export class Cadence {
  constructor() {
    this.hz = 60;
    this.last = 0;
    this.free = false;
    this.quick = 0;
    this.quiet = [];
  }
  tick(ms, visible, idle) {
    const dt = ms - this.last;
    this.last = ms;
    if (!visible || dt < 4 || dt > 63) {
      this.quiet.length = 0;
      this.free = false;
      this.quick = 0;
      return;
    }
    if (dt < (0.91 * 1000) / this.hz) {
      this.quick++;
      if (this.quick >= 5) {
        this.hz = 60;
        this.quiet.length = 0;
        this.quick = 0;
      }
    } else this.quick = 0;
    if (!idle) {
      this.quiet.length = 0;
      return;
    }
    if (!this.free) return;
    this.quiet.push(dt);
    if (this.quiet.length < 12) return;
    const times = this.quiet.sort((a, b) => a - b),
      mid = (times[5] + times[6]) / 2;
    if (times[1] > mid * 0.96 && times[9] < mid * 1.04) {
      const hz = Math.round(1000 / mid);
      if (hz >= 23) this.hz = Math.min(60, hz);
    }
    this.quiet.length = 0;
  }
  limits(rescue = false) {
    const target = rescue ? 30 : this.hz;
    return {
      low: rescue ? 21 : target * (target <= 32 ? 0.9 : 5 / 6),
      high: rescue ? 27.6 : target * (target <= 32 ? 0.97 : 58.4 / 60),
    };
  }
}
