/** The arithmetic of an unhurried walk: how long each planted leg can still
 * carry the body along, how fast the body may therefore go, and how it changes
 * speed. No limb or terrain is touched here. */

/** Seconds until a shoulder at (x,y,z) from its planted wrist, moving level at
 * (u,w), stretches the limb to `longest` or folds it to `shortest`. A limb
 * already past a limit counts as spent only while it is getting worse. */
export function timeToLimit(x: number, y: number, z: number, u: number, w: number, longest: number, shortest: number) {
  const speed = u * u + w * w, closing = x * u + z * w, d = x * x + y * y + z * z;
  if (speed < 1e-10) return Infinity;
  const out = d - longest * longest;
  if (out >= 0) return closing >= 0 ? 0 : -2 * closing / speed;
  const stretched = (-closing + Math.sqrt(closing * closing - speed * out)) / speed;
  const inside = d - shortest * shortest;
  if (closing >= 0) return stretched;
  if (inside <= 0) return 0;
  const bite = closing * closing - speed * inside;
  return bite > 0 ? (-closing - Math.sqrt(bite)) / speed : stretched;
}

/** The share of the wanted speed at which every leg lasts until its turn to
 * step. `time` is how long the leg bears full speed and `wait` how long it has
 * to stand. Held to, the share stays the same to the end of the wait: the body
 * eases off once and glides, instead of running on into a straight leg. */
export function bearableShare(legs: readonly {time: number; wait: number}[], margin = .025) {
  let share = 1;
  for (const {time, wait} of legs) share = Math.min(share, time / (wait + margin));
  return share;
}

/** Follows a wanted velocity with a bounded and gradually applied acceleration. */
export class Glide {
  readonly rate: number[];
  readonly push: number[];
  constructor(size: number) {this.rate = Array(size).fill(0); this.push = Array(size).fill(0);}
  stop() {this.rate.fill(0); this.push.fill(0);}
  /** What the body really did, where a contact held it back. */
  settle(actual: readonly number[]) {
    actual.forEach((v, i) => {
      if (Math.abs(v - this.rate[i]) > 1e-6) this.push[i] = 0;
      this.rate[i] = v;
    });
  }
  /** `ease` (s) is both the time constant near the goal and the time in which the push builds up. */
  follow(wanted: readonly number[], limit: number, ease: number, dt: number) {
    const need = wanted.map((v, i) => (v - this.rate[i]) / Math.max(ease, dt)), size = Math.hypot(...need);
    const share = size > limit ? limit / size : 1;
    if (size > 1e-9) {
      // A push built up under a higher limit, or for another goal, must not
      // carry it past the wanted velocity or go on leading away from it.
      const along = need.reduce((t, v, i) => t + v * this.push[i], 0) / size;
      const excess = along > size * share ? along - size * share : Math.min(along, 0);
      need.forEach((v, i) => {this.push[i] -= v / size * excess;});
    }
    const change = need.map((v, i) => v * share - this.push[i]), step = Math.hypot(...change), most = limit / ease * dt;
    const part = step > most ? most / step : 1;
    for (let i = 0; i < need.length; i++) {this.push[i] += change[i] * part; this.rate[i] += this.push[i] * dt;}
    return this.rate;
  }
}
