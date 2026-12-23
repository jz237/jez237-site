/** Reptile breathing: short breaths with a motionless, filled hold between them.
 *
 * Bearded dragon rates follow Pogona measurements: at rest breaths per minute
 * grow with body temperature as 1.548 e^(0.06 T); a disturbed or exerted animal
 * breathes at 6.594 e^(0.034 T). The depth of a hold varies, so the flanks never
 * move as a metronome. Small throat pumps come only between breaths, and mostly
 * after exertion. */
export class Breathing {
  /** Lung filling, 0 (breathed out) .. 1 (held full). */
  air = 1;
  /** Throat pump, 0..1. */
  throat = 0;
  /** 0 rested .. 1 winded; recovers over about half a minute. */
  effort = 0;
  private clock = 0;
  private cycle = 5;
  private active = 1.6;
  private depth = 1;
  private pumps = 0;
  private pumpClock = 0;

  /** Breaths per minute at a body temperature in degrees Celsius. */
  rate(celsius: number) {
    const rest = 1.548 * Math.exp(.06 * celsius), disturbed = 6.594 * Math.exp(.034 * celsius);
    return rest + (Math.max(rest, disturbed) - rest) * this.effort;
  }

  update(dt: number, celsius: number, speed: number, alarm: number, random = Math.random) {
    const work = Math.max(Math.min(1, speed / .16), alarm);
    this.effort += (work - this.effort) * (1 - Math.exp(-dt / (work > this.effort ? 5 : 26)));
    this.clock += dt;
    if (this.clock >= this.cycle) {
      this.clock -= this.cycle;
      this.cycle = 60 / this.rate(celsius) * (.78 + .44 * random());
      this.active = Math.min(this.cycle * .72, 1.7 - .5 * this.effort);
      // Between steps the trunk muscles are busy bending: breaths are faint
      // and uneven on the move, and deepen once the animal stops.
      this.depth = (.72 + .28 * random()) * (speed > .03 ? .45 : 1) * (.85 + .15 * this.effort);
      // only as many as finish before the next breath begins
      const room = Math.max(0, Math.floor((this.cycle - 1.1 * this.active) * 1.9 - .15));
      this.pumps = random() < .25 + .6 * this.effort ? Math.min(room, 1 + Math.floor(random() * 4)) : 0;
      this.pumpClock = 0;
    }
    const k = this.clock / this.active;
    // Out over the first part, in again a little faster, then hold.
    this.air = k < .55 ? 1 - this.depth * ease(k / .55) : k < 1 ? 1 - this.depth * (1 - ease((k - .55) / .45)) : 1;
    this.throat = 0;
    if (k > 1.1 && this.pumps > 0) {
      this.pumpClock += dt * 1.9;
      this.throat = Math.sin(Math.min(1, this.pumpClock) * Math.PI) ** 2;
      if (this.pumpClock >= 1) {this.pumpClock = 0; this.pumps--;}
    }
  }
}

function ease(k: number) {return k * k * (3 - 2 * k);}
