import type {LizardBrain} from './LizardBrain';
import {walkClear} from './Stage';
import {TUB, offRim, onRim} from './Tub';

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** How far outside the rim its middle is when it stops to look the dish over, and with its forefeet in to taste the water. */
const STAND = .115, DIP = .02;
export type BathPhase = 'come' | 'look' | 'dip' | 'taste' | 'wade' | 'lie' | 'out' | 'done';

/**
 * A bearded dragon's bath, as its owner sees it: it walks up, puts its tongue to
 * the water, climbs in, sinks onto its belly and lies there with its eyes half
 * shut. Now and then it laps, stirs a forepaw or draws a deep breath that lifts
 * it a little; after a minute or so it has had enough and climbs out the far
 * side. All of it goes through the same walking and resting as everywhere else.
 */
export class Bathing {
  phase: BathPhase = 'come';
  still = false;
  /** Seconds it has lain in the water. */
  soaked = 0;
  /** It has been off its feet in the water at all. */
  went = false;
  private t = 0;
  private tasting: number;
  private stay: number;
  private turning = 0;
  private square = false;
  private act: 'rest' | 'lap' | 'paddle' | 'breathe' = 'rest';
  private actT = 0;
  private next = 7;
  private gate: [number, number, number] | null = null;

  /** The dish is to be taken out: it goes at the next opportunity. */
  private hurried = false;
  private stroked = 0;

  /** After looking or tasting it thinks better of it. */
  private doubts: 'look' | 'taste' | null;

  /** `keen` 0..1: how readily it goes in; `random` is this visit's own. */
  constructor(private brain: LizardBrain, private at: {x: number; z: number}, private random: () => number, keen: number) {
    this.tasting = 3 + random() * 4;
    const r = random(); this.doubts = r > keen + .55 ? 'look' : r > keen + .35 ? 'taste' : null;
    this.stay = 35 + 25 * keen + random() * 20;
  }

  private get I() {return this.brain.rig.inputs;}

  /** Sets out for the dish; false if there is no way there just now. */
  begin() {
    const {brain, I, at} = this, nav = brain.nav;
    const spots = Array.from({length: 32}, (_, k) => {
      const t = k / 32 * Math.PI * 2, [x, z] = onRim(t, STAND), px = at.x + x, pz = at.z + z;
      // Mostly it goes in at an end, where there is room to lie with its head up the dish.
      const inward = Math.atan2(z, -x * .8), far = Math.hypot(px - I.x, pz - I.z);
      return {x: px, z: pz, heading: inward, cost: far + .16 * Math.abs(Math.sin(t)) + .05 * Math.abs(wrap(inward - Math.atan2(-(pz - I.z), px - I.x)))};
    }).filter(s => nav.reachable(s.x, s.z) && nav.reachable(...this.beyond(s.x, s.z, s.heading))).sort((a, b) => a.cost - b.cost);
    for (const s of spots.slice(0, 6)) if (brain['goTo'](s.x, s.z, 'water', .13)) {
      this.gate = [s.x, s.z, s.heading]; brain['faceHeading'] = s.heading; brain['status'] = 'Going to see the bath';
      this.phase = 'come'; this.t = 0; return true;
    }
    return false;
  }

  /** Where it comes out if it goes straight on. */
  private beyond(x: number, z: number, heading: number): [number, number] {
    const c = Math.cos(heading), s = -Math.sin(heading);
    for (let d = .1; d < .9; d += .02) if (offRim(x + c * d - this.at.x, z + s * d - this.at.z) > .15) return [x + c * d, z + s * d];
    return [x, z];
  }

  private enter(phase: BathPhase) {this.phase = phase; this.t = 0; this.still = false;}

  step(dt: number): {speed: number; turn: number} {
    const {brain, I} = this, stop = {speed: 0, turn: 0}; this.t += dt;
    if (this.phase === 'come') this.enter('look');
    else if (this.phase === 'dip') this.enter('taste');
    else if (this.phase === 'wade') this.enter('lie');
    if (this.hurried && this.phase !== 'out' && (this.phase !== 'lie' || !this.soaked)) {
      brain['posePreset']('alert'); if (!brain.rig.motion.transferring || this.t > 1.2) this.leave();
      return stop;
    }
    switch (this.phase) {
      case 'look': {
        const heading = this.gate![2], aside = wrap(heading - I.heading);
        if (Math.abs(aside) > (this.square ? .3 : .08)) {
          // (Where it cannot come round, it lets it be.)
          this.turning += dt; this.t = 0; this.square = false;
          if (this.turning > 9) {this.leave(); return stop;}
          brain['posePreset']('alert'); return {speed: 0, turn: brain['turnToward'](heading)};
        }
        this.square = true;
        // Head up, then down over the rim, the tongue put out once or twice.
        brain['posePreset']('alert'); brain['status'] = 'Looking the bath over';
        const near = clamp((this.t - .8) / .7, 0, 1), c = Math.cos(I.heading), s = Math.sin(I.heading);
        brain['poseGoal'].headPitch = .12 - .45 * near;
        I.look = brain['lookPoint'].set(I.x + c * .26, TUB.level, I.z - s * .26);
        const lick = (this.t - 1.5) % .9;
        if (this.t > 1.5 && this.t < 3.2 && lick < .26) {I.tongue = Math.max(I.tongue, Math.sin(lick / .26 * Math.PI) * .7); I.jaw = Math.max(I.jaw, I.tongue * .15);}
        if (this.t < 3.6) return stop;
        if (this.doubts === 'look') this.leave(); else this.walk(DIP, 'dip', 'Stepping into the bath');
        return stop;
      }
      case 'taste':
        brain['posePreset']('drink'); brain['status'] = 'Tasting the bath water'; I.look = null;
        brain['lapAt'](TUB.level, this.t > .9, dt);
        if (this.t < .9 + this.tasting) return stop;
        brain['drinkPitch'] = -.3;
        // (Its trunk is longer before its middle than behind: it lies a little back of the centre.)
        if (this.doubts) this.leave(); else this.walk(null, 'wade', 'Wading in');
        return stop;
      case 'lie': this.lie(dt); return stop;
      default: return stop;
    }
  }

  /** A few steps on: `off` metres outward of the rim, or to the middle. */
  private walk(off: number | null, phase: BathPhase, status: string) {
    const {brain, I, at} = this, c = Math.cos(I.heading), s = -Math.sin(I.heading);
    let far = 0;
    if (off !== null) while (far < .3 && offRim(I.x + c * far - at.x, I.z + s * far - at.z) > off) far += .003;
    const x = off === null ? at.x - c * .012 : I.x + c * far, z = off === null ? at.z - s * .012 : I.z + s * far;
    if (brain['goTo'](x, z, 'water', .10)) {brain['faceHeading'] = null; brain['status'] = status; this.phase = phase; this.t = 0;}
    else this.leave();
  }

  private lie(dt: number) {
    const {brain, I} = this;
    brain['posePreset']('rest'); const pose = brain['poseGoal'];
    pose.clearance = -.05; pose.lid = this.t < 4 ? .9 : .5; pose.headPitch = .10; pose.breath = 1.1;
    this.went = true; this.soaked += dt; this.still = true; this.actT += dt;
    brain['status'] = 'Soaking in the warm water';
    if ((this.stroked -= dt) > 0) {pose.lid = .04; if (this.act === 'rest') {I.look = null; return;}}
    if (this.act === 'rest') {
      brain['idleLook'](dt, .12);
      // It keeps its chin out of the water.
      if (I.look && I.look.y < brain.rig.snout.y + .012) {brain['lookPoint'].copy(I.look).setY(brain.rig.snout.y + .012); I.look = brain['lookPoint'];}
      if ((this.next -= dt) < 0 && this.t > 6) {
        const r = this.random(); this.actT = 0;
        this.act = r < .4 ? 'lap' : r < .7 ? 'paddle' : 'breathe';
        I.paddleSide = this.random() < .5 ? -1 : 1;
        if (this.act === 'lap') {brain['drinkPitch'] = pose.headPitch; brain['lap'] = {phase: 0, period: .56, reach: .9, left: 9, pause: 0};}
      }
    } else if (this.act === 'lap') {
      I.look = null; pose.lid = .8; brain['status'] = 'Lapping at the bath water';
      brain['lapAt'](TUB.level, this.actT > 1, dt);
      if (this.actT > 5) this.settle(9);
    } else if (this.act === 'paddle') {
      // A lazy stroke or two with one forepaw, the rest of it lying as it is.
      I.look = null; I.paddle = clamp(Math.min(this.actT / .7, (4.2 - this.actT) / .7), 0, 1);
      if (this.actT > 4.2) this.settle(10);
    } else {
      // Lungs full it floats a little, and sinks again as it lets the air go.
      const full = Math.sin(clamp(this.actT / 6, 0, 1) * Math.PI);
      I.look = null; pose.clearance = -.05 + .22 * full; I.flatten = Math.max(I.flatten, .25 + .35 * full); pose.lid = .35;
      if (this.actT > 6) this.settle(8);
    }
    if (this.soaked > this.stay && this.act === 'rest') this.leave();
  }
  private settle(wait: number) {this.act = 'rest'; this.actT = 0; this.next = wait * (.6 + this.random() * .9);}

  /** A hand strokes it: it stays as it is, and its lids sink. */
  stroke() {this.stroked = 3; if (this.phase !== 'lie') this.brain.blink();}

  /** The dish is wanted out: it leaves off whatever it is doing here. Asked in every step until it is on its way out. */
  hurry() {
    if (this.phase === 'out' || this.phase === 'done') return;
    this.hurried = true;
    const {brain, I} = this;
    if (this.phase === 'lie') {
      this.stay = Math.min(this.stay, this.soaked + 1.2); this.stroked = 0; this.next = 99;
      // (A stroke of the paw is ended, not broken off.)
      if (this.act === 'paddle') this.actT = Math.max(this.actT, 4.2 - .7 * (I.paddle ?? 0)); else if (this.act !== 'rest') this.settle(99);
    } else if (brain.act === 'travel' && brain['after'] === 'water' && brain.rig.canRedirect) this.leave();
  }

  /** Out over the rim, straight ahead if it can. */
  leave() {
    const {brain, I, at} = this; I.paddle = 0; this.act = 'rest'; this.still = false;
    if (offRim(I.x - at.x, I.z - at.z) < .02) this.went = true;
    // Asked to go it does not stop before its tail is out as well.
    if (this.hurried && walkClear(brain, (x, z) => offRim(x - at.x, z - at.z) < .05, this.went ? 'Climbing out of the bath' : 'Leaving the bath alone')) {this.phase = 'out'; this.t = 0; return;}
    // (One that has thought better of it turns away from the dish instead of crossing it.)
    for (const turn of this.went ? [0, .35, -.35, .7, -.7, 1.1, -1.1, 1.6, -1.6, 2.3, -2.3, Math.PI] : [2.2, -2.2, 1.7, -1.7, 2.7, -2.7, 1.2, -1.2, Math.PI, 0]) {
      const [x, z] = this.beyond(I.x, I.z, I.heading + turn);
      if (!brain.nav.reachable(x, z) || !brain['goTo'](x, z, 'idle', .11)) continue;
      brain['faceHeading'] = null; brain['status'] = this.went ? 'Climbing out of the bath' : 'Leaving the bath alone'; this.phase = 'out'; this.t = 0; return;
    }
    brain['setMode']('idle', 'Watching'); this.phase = 'done';
  }
}
