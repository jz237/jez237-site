import type {Weather} from './Weather';
import {FOOT, REACH} from './StormSky';

/** One flash. `near` 0: it only lights the clouds far off, 1: it strikes just behind the glass. */
export interface Strike {near: number; fork: boolean; /** Along the picture (m), and how high the cloud is that it comes from. */ x: number; y: number; seed: number; /** So long (s) after the light its thunder is there. */ late: number}
/** How the dragon is, as far as the storm waits for it. */
export interface Animal {/** It cannot run just now: it is on the visitor's hands, or in its bath. */ busy: boolean; /** It has stopped before its hide to look back. */ atDoor: boolean; sheltered: boolean}

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x: number, a: number, b: number) => {const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t);};
/** Seconds the cloud takes to come over, to go, and until the last of its light is gone. */
const COME = 10.5, GO = 15, AFTER = 17;
/** How far beyond the sheet's ends the cloud's edge starts and stops, so that nothing of it is seen (m). */
const OUT = REACH + 1;
/** Light and dark again is one flash; a second never sees more than two of them (three are held to be the most that is safe for everybody). */
const APART = 1.5;

/**
 * The weather of one storm, from the first wind to the last evening light. It
 * waits for the animal: the near strikes come when it can run, when it looks
 * back from the door, and when it lies inside, and never later than so many
 * seconds after the last one.
 */
export class StormCourse {
  phase: 'coming' | 'near' | 'going' | 'after' | 'over' = 'coming';
  /** In this phase (s), and since the last flash. */
  t = 0; private since = 9;
  private next = 3.0; private beat = 0; private waited = 0;
  private flash: Strike | null = null; private lit = 0; private again = 0;
  /** How dark it was when it began to go, and how long it may take. */
  private left = 1; private pace = 1; private came = 0; private rained = 0;
  /** Lightning, and its thunder when it is heard. */
  onFlash?: (s: Strike) => void;
  onThunder?: (s: Strike) => void;
  private rolling: {s: Strike; in: number}[] = [];

  /** `soft`: nothing flickers; the clouds glow slowly instead. `where`: what of the picture can be seen just now (m along it). */
  constructor(private weather: Weather, private rnd: () => number, public soft = false, private where: () => [number, number] = () => [-.8, .8]) {}

  private between(a: number, b: number) {return a + (b - a) * this.rnd();}
  get over() {return this.phase === 'over';}
  /** The worst is over, or was called off. */
  get leaving() {return this.phase === 'going' || this.phase === 'after' || this.over;}

  /** Calms down within some seconds. */
  calm() {if (!this.leaving) this.go(2.1);}
  private go(pace: number) {this.phase = 'going'; this.t = 0; this.pace = pace; this.left = this.weather.cloud; this.rained = this.weather.rain; this.next = 2.6;}

  private strike(near: number, fork: boolean) {
    const [a, b] = this.where(), mid = (a + b) / 2, half = (b - a) / 2;
    // Never twice at one place.
    let x = mid + half * .8 * this.between(-1, 1); if (this.flash && Math.abs(x - this.flash.x) < half * .4) x = mid - (this.flash.x - mid || .2) * this.between(.6, 1);
    const s: Strike = {near, fork, x: clamp(x, -.98, .98), y: this.between(.165, .215), seed: Math.floor(this.rnd() * 61) + .37, late: near > .9 ? this.between(.40, .6) : near > .6 ? this.between(.7, 1.0) : near > .3 ? this.between(1.6, 2.3) : this.between(2.5, 3.8)};
    this.flash = s; this.lit = 0; this.again = this.rnd() < .7 && !this.soft ? this.between(.24, .36) : 0; this.since = 0; this.rolling.push({s, in: s.late});
    this.onFlash?.(s);
  }

  step(dt: number, animal: Animal) {
    const w = this.weather; this.t += dt; this.since += dt;
    for (const r of this.rolling) if ((r.in -= dt) <= 0) this.onThunder?.(r.s);
    this.rolling = this.rolling.filter(r => r.in > 0);
    const ready = this.since > (this.soft ? 2.7 : APART);
    if (this.phase === 'coming') {
      this.came = clamp(this.t / COME); w.cloud = smooth(this.came, .05, 1); w.front.set(-OUT + 2 * OUT * this.came ** .8, -OUT);
      w.wind = .85 * smooth(this.t, 0, 6); w.rain = smooth(this.t, 7.5, 12);
      if (this.t > this.next && ready) {this.strike(this.between(.05, .22), false); this.next = this.t + this.between(2.6, 4);}
      // (It may have to be set down first, or to climb out of its bath.)
      if (this.t > COME + .8 && (!animal.busy || this.t > 75)) {this.phase = 'near'; this.t = 0; this.beat = 0; this.waited = 0; this.next = .4;}
    } else if (this.phase === 'near') {
      w.cloud = 1; w.front.x = OUT; w.wind = .85 + .15 * smooth(this.t, 0, 4); w.rain = Math.max(w.rain, smooth(this.t, -4, 3)); this.waited += dt;
      const {beat} = this, late = this.waited > (beat === 1 ? 15 : beat === 2 ? 11 : 6.5);
      const now = beat === 0 ? this.waited > this.next : beat === 1 ? animal.atDoor && this.waited > 2 || animal.sheltered && this.waited > 5 || late : beat === 2 ? animal.sheltered && this.waited > this.next || late : this.waited > this.next;
      if (now && ready) {
        // A first fork on the horizon; one as it looks back; the nearest when it lies inside; and two as it draws off.
        if (beat < 5) this.strike([.42, .8, 1, .7, .45][beat], true);
        this.beat++; this.waited = 0; this.next = [0, 3.4, 3.8, 4.6, 2.2, 0][this.beat] * this.between(.85, 1.15);
        if (this.beat > 5) this.go(1);
      }
    } else if (this.phase === 'going') {
      const k = clamp(this.t * this.pace / GO);
      w.front.y = -OUT + 2 * OUT * k; w.cloud = this.left * (1 - smooth(k, .15, 1)); w.rain = this.rained * (1 - smooth(k, .1, .95)); w.wind += (.25 * (1 - k) - w.wind) * (1 - Math.exp(-dt / 2.5)); w.glow = smooth(k, .2, .85) * this.left;
      if (this.t > this.next && ready && k < .7 && this.pace < 2) {this.strike(this.between(.03, .15), false); this.next = this.t + 4.5;}
      if (k >= 1) {this.phase = 'after'; this.t = 0; this.left = w.glow; w.cloud = w.rain = 0;}
    } else if (this.phase === 'after') {
      w.glow = this.left * (1 - smooth(this.t * Math.min(1.6, this.pace), 2, AFTER)); w.wind *= Math.exp(-dt / 2.2); if (w.wind < .004) w.wind = 0;
      if (w.glow <= 0 && w.wind === 0) {this.phase = 'over'; w.front.set(-9, -9);}
    }
    this.light(dt);
  }

  /** How bright the flash stands at this moment: there at once, gone slowly, and sometimes down the same channel once more. */
  private light(dt: number) {
    const w = this.weather, s = this.flash;
    w.flash = w.bolt = 0;
    if (!s) return;
    const t = this.lit; this.lit += dt;
    if (this.soft) {const k = smooth(t, 0, .7) * (1 - smooth(t, .9, 2.6)); w.flash = .38 * k; if (t > 2.6) this.flash = null;}
    else if (s.fork) {
      const blow = (u: number) => u < 0 ? 0 : u < .07 ? 1 : Math.exp(-(u - .07) / .13), after = .22 * Math.exp(-t / .5);
      const all = Math.max(blow(t), this.again ? .72 * blow(t - this.again) : 0); w.flash = Math.max(all, after) * (t > 1.4 ? 0 : 1); w.bolt = all > .02 ? all : 0;
      if (t > 1.4) this.flash = null;
    } else {
      const glow = (u: number) => u < 0 ? 0 : smooth(u, 0, .06) * Math.exp(-Math.max(0, u - .08) / .16);
      w.flash = (.55 + s.near) * Math.max(glow(t), this.again ? .7 * glow(t - this.again) : 0); if (t > 1.3) this.flash = null;
    }
    w.strike.set(s.x, FOOT + s.y, w.strike.z); w.fork = s.seed;
  }
  /** The one that is in the sky now. */
  get shown() {return this.flash;}
}
