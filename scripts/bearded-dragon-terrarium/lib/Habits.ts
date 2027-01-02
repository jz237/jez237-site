import * as THREE from 'three';
import type {LizardBrain} from './LizardBrain';
import type {HabitKind} from './LizardRig';

const {clamp} = THREE.MathUtils;
const ease = (x: number) => {const k = clamp(x, 0, 1); return k * k * (3 - 2 * k);};
/** 0 before `a`, 1 from `b` to `c`, 0 again after `d`. */
const swell = (t: number, a: number, b: number, c: number, d: number) => ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c)));

export type Habit = 'yawn' | 'sneeze' | HabitKind;
const SAYS: Record<Habit, string> = {yawn: 'Yawning', sneeze: 'Sneezing', stretch: 'Stretching a leg', scratch: 'Scratching its side', wipe: 'Rubbing its face'};

/** So long before it begins one it can be told (s): time for a camera to get there. */
export const LEAD = 1.3;
/** One of them, under way or about to begin: for how long already (s, below 0: not yet), on which side, and where the working paw will be (see Director). */
export interface Doing {what: Habit; t: number; side: -1 | 1; paw: THREE.Vector3 | null}
/** From where the foot stood to where it works: ahead, out from the body, and up (m). */
const WORKS: Record<HabitKind, [number, number, number]> = {stretch: [-.064, -.033, .020], scratch: [.034, -.021, .014], wipe: [.026, -.036, .038]};

/**
 * The small things an animal does while it does nothing: it yawns, stretches a
 * hind leg, scratches itself, rubs its face, and sneezes the sand out of its nose
 * after digging. They wait for a quiet moment and give way to everything else.
 * What it does next does not depend on them: they throw dice of their own.
 */
export class Habits {
  /** What it is at. */
  doing: Habit | null = null;
  on = true;
  /** A sneeze begins: from the nostrils, and which way. */
  onSneeze?: (at: THREE.Vector3, dir: THREE.Vector3, strength: number) => void;
  /** In every step in which it blows: for the grains that fly, which leave the nose while the head comes down. */
  onBlow?: (at: THREE.Vector3, dir: THREE.Vector3, strength: number) => void;
  /** A yawn, for whoever listens: the breath goes in, out again, and the lips have met. */
  onYawn?: (at: THREE.Vector3, part: 'in' | 'out' | 'shut') => void;
  /** A paw begins one stroke over its skin: claws over the side, or the palm over the face. Where, and how hard. */
  onStroke?: (what: 'scratch' | 'wipe', at: THREE.Vector3, strength: number) => void;
  private t = 0;
  private wait: number;
  private next: Habit | null = null;
  private bag: Habit[] = [];
  private side: -1 | 1 = 1;
  private worked = false;
  private otherwise = '';
  private dusty = false; private drowsy = false;
  /** Bursts of a sneeze, parts of a yawn, strokes of a paw that have been told of. */
  private bursts = 0;
  private look = new THREE.Vector3();

  constructor(private brain: LizardBrain, private seed = 20261229) {this.wait = 9 + this.rnd() * 7;}

  /** Another animal, another day. */
  shuffle(seed: number) {this.seed = seed >>> 0; this.bag = []; this.wait = 9 + this.rnd() * 7;}
  private rnd() {this.seed = Math.imul(this.seed, 1664525) + 1013904223 >>> 0; return this.seed / 4294967296;}

  /** A paw is busy with one, or about to be. */
  get busy() {return this.doing !== null && this.doing !== 'yawn' && this.doing !== 'sneeze';}

  /** What can be seen of it now, or in a moment. Asking changes nothing: the dice are put back. */
  get now(): Doing | null {
    const b = this.brain;
    if (this.doing) return {what: this.doing, t: this.t, side: this.side, paw: this.works};
    if (this.wait > LEAD || this.wait <= 0 || !this.free) return null;
    const {seed, bag, side} = this, {holdFor, baskFor} = b as unknown as {holdFor: number; baskFor: number}; this.bag = [...bag];
    const what = this.next ?? this.draw(), can = this.can(what), at: Doing = {what, t: -this.wait, side: this.side, paw: can ? this.place(what) : null}; b.stay(9); const time = b.rests >= 7;
    Object.assign(this, {seed, bag, side}); Object.assign(b, {holdFor, baskFor}); return can && time ? at : null;
  }
  private works: THREE.Vector3 | null = null;
  private place(what: Habit) {
    if (what === 'yawn' || what === 'sneeze') return null;
    const {rig} = this.brain, [ahead, out, up] = WORKS[what], leg = rig['legs'].find(l => l.front === (what === 'wipe') && l.side === this.side)!, p = leg.planted.clone().addScaledVector(rig['bodyFwd'], ahead).addScaledVector(rig['bodyRight'], out * this.side);
    p.y = leg.planted.y + up; return p;
  }

  /** Nothing else going on: awake, settled, and nobody to keep an eye on. */
  private get free() {
    const b = this.brain, I = b.rig.inputs;
    return this.on && (b.mode === 'idle' || b.mode === 'bask') && b.calm && b['modeT'] > 2.2 && Math.abs(b['turn']) < .05 && !b['prey'] && !b['meal'] && !b['guide'] && !b.rubbing
      && !b.guest?.['attending'] && !b.warning && b['storm'] < .25 && b['bodyTemp'] > .34 && I.jaw < .06 && I.tongue < .03 && b['snoutLickT'] <= 0;
  }

  /** After the brain has decided how it holds itself in this step. */
  after(dt: number) {
    const b = this.brain;
    if (b.mode === 'dig') this.dusty = true;
    if (b.mode === 'sleep') this.drowsy = true;
    if (!this.doing) {
      if (!this.free) return;
      // Sand in its nose, or a night behind it, and it does not take long.
      if (this.dusty) {this.dusty = false; if (this.rnd() < .7) {this.next = 'sneeze'; this.wait = 1.2 + this.rnd() * 2.5;}}
      else if (this.drowsy) {this.drowsy = false; this.next = 'yawn'; this.wait = 1 + this.rnd() * 2.5;}
      if ((this.wait -= dt) > 0) return;
      const what = this.next ?? this.draw(); this.next = null;
      if (!this.begin(what)) this.wait = 2.5 + this.rnd() * 3;
      return;
    }
    if (b.mode !== 'idle' && b.mode !== 'bask' || !b.calm || b['prey'] || b.guest?.['attending'] && !this.worked) {this.end(); return;}
    this.t += dt; b.stay(1.5);
    const over = this.doing === 'yawn' ? this.yawn() : this.doing === 'sneeze' ? this.sneeze() : this.paw(this.doing);
    b.status = SAYS[this.doing];
    if (over) {
      // One often follows the other: a good yawn, and a leg stretched out behind.
      const more = this.doing === 'yawn' && this.rnd() < .4;
      this.end(); if (more) {this.next = 'stretch'; this.wait = .5 + this.rnd();}
    }
  }

  /** Begins one, if it can be done where it is. */
  begin(what: Habit): boolean {
    if (!this.can(what)) return false;
    this.brain.stay(9); if (this.brain.rests < 7) return false;
    this.doing = what; this.t = 0; this.worked = false; this.bursts = 0; this.otherwise = this.brain.status; this.works = this.place(what);
    return true;
  }
  /** Whether there is room for it, and with which foot. */
  private can(what: Habit): boolean {
    const {rig} = this.brain;
    if (what !== 'yawn' && what !== 'sneeze') {
      const first: -1 | 1 = this.rnd() < .5 ? -1 : 1, side = ([first, -first] as (-1 | 1)[]).find(s => rig.canDig(what, s));
      if (!side || this.brain['inDen']) return false;
      this.side = side;
    } else if (what === 'sneeze' && this.brain['inDen']) return false;
    return true;
  }

  private draw(): Habit {
    if (!this.bag.length) {
      this.bag = ['yawn', 'stretch', 'scratch', 'wipe', 'yawn', 'stretch', 'scratch'];
      for (let i = this.bag.length - 1; i > 0; i--) {const k = Math.floor(this.rnd() * (i + 1)); [this.bag[i], this.bag[k]] = [this.bag[k], this.bag[i]];}
    }
    return this.bag.pop()!;
  }

  private end() {
    const b = this.brain;
    if (this.busy && b.rig.digging) b.rig.endDig();
    if (this.doing && b.status === SAYS[this.doing]) b.status = this.otherwise;
    this.doing = null; this.wait = 26 + this.rnd() * 42;
  }

  /** Slowly wide open with the eyes shut and the head going back, held, let go; then the jaws work once or twice. */
  private yawn() {
    const b = this.brain, I = b.rig.inputs, t = this.t, wide = swell(t, .1, 1.5, 2.3, 3.0);
    const settle = .10 * (swell(t, 3.15, 3.35, 3.35, 3.6) + .7 * swell(t, 3.75, 3.95, 3.95, 4.2));
    I.jaw = Math.max(I.jaw, 1.28 * wide, settle);
    b.hold({headPitch: Math.min(.6, b.poseGoal.headPitch + .34 * wide), lid: Math.min(b.poseGoal.lid, 1 - 1.02 * swell(t, .5, 1.2, 2.5, 3.2)), breath: 1 + .8 * wide});
    if (wide > .05) I.look = null;
    const next = ([['in', .16], ['out', 2.28], ['shut', 3.27], ['shut', 3.86]] as const)[this.bursts];
    if (next && t >= next[1]) {this.bursts++; this.onYawn?.(b.rig.snout.clone(), next[0]);}
    return t > 4.3;
  }

  /** A breath, and out with it, twice: the head jerks down and grains fly. */
  private sneeze() {
    const b = this.brain, I = b.rig.inputs, t = this.t; let nod = 0, shut = 0;
    [[.55, 1], [1.25, .75]].forEach(([at, force], k) => {
      nod += force * (.14 * swell(t, at - .42, at - .06, at - .05, at + .02) - .52 * swell(t, at - .02, at + .06, at + .08, at + .42));
      shut = Math.max(shut, swell(t, at - .3, at - .05, at + .25, at + .5)); I.jaw = Math.max(I.jaw, .34 * force * swell(t, at - .03, at + .04, at + .08, at + .24));
      const blows = swell(t, at, at + .04, at + .07, at + .17);
      if (blows > .1 && this.onBlow) {const dir = b.rig.headForward.clone(); dir.y -= .45; this.onBlow(b.rig.snout.clone(), dir.normalize(), force * blows);}
      if (this.bursts === k && t >= at + .03) {
        this.bursts++; const dir = b.rig.headForward.clone(); dir.y -= .35;
        this.onSneeze?.(b.rig.snout.clone(), dir.normalize(), force);
      }
    });
    b['chewNod'] += nod; b.hold({lid: 1 - shut}); if (shut > .5) b.blink(); I.look = null;
    if (t < 2.1) return false;
    if (this.rnd() < .6) b['wipeT'] = 0;
    return true;
  }

  /** It leans on three feet and has the fourth free. */
  private paw(what: HabitKind) {
    const b = this.brain, {rig} = b, I = rig.inputs, ready = ease(this.t / .7), g = b.poseGoal, up = Math.min(g.chestLift, .8), side = this.side;
    b.hold({clearance: Math.max(g.clearance, .32), chestLift: up});
    if (what === 'stretch') b.hold({headPitch: Math.min(g.headPitch, .15), lid: this.t > 1.2 && this.t < 4 ? .45 : .8});
    else if (what === 'scratch') {
      // It turns its head to where it itches.
      this.look.copy(rig.snout).addScaledVector(rig['bodyRight'], side * .07 * ready).addScaledVector(rig['bodyFwd'], -.03); this.look.y -= .015; I.look = this.look;
      b.hold({headPitch: -.05, lid: this.worked ? .45 : .8});
    } else {
      // The head goes down and over to the paw, that eye shut.
      this.look.copy(rig.snout).addScaledVector(rig['bodyFwd'], .10).addScaledVector(rig['bodyRight'], side * .035 * ready); this.look.y -= .01; I.look = this.look;
      I.headTilt = .25 * side * ready; b.hold({headPitch: -.34, lid: this.worked ? .12 : .8});
    }
    if (!this.worked) {
      if (this.t < .8) return false;
      this.worked = rig.beginDig(what, side, what === 'stretch' ? 1 : what === 'scratch' ? 8 + Math.floor(this.rnd() * 9) : 4 + Math.floor(this.rnd() * 3));
      return !this.worked && this.t > 2.2;
    }
    // (The first stroke brings the paw to the skin and the last takes it back to the ground.)
    const now = rig.digging;
    if (this.onStroke && now && what !== 'stretch' && now.stroke > 1 && now.stroke > this.bursts && now.phase < 1 && now.phase > (what === 'scratch' ? .32 : .38)) {
      this.bursts = now.stroke; const paw = rig['dig']; if (paw && now.stroke < paw.strokes) this.onStroke(what, paw.foot.clone(), .72 + .28 * Math.abs(Math.sin(now.stroke * 2.4)));
    }
    return !now;
  }
}
