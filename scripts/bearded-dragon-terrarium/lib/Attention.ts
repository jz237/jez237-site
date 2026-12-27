import * as THREE from 'three';
import type {LizardBrain} from './LizardBrain';

const between = (a: number, b: number) => a + (b - a) * Math.random();
const {clamp, smoothstep} = THREE.MathUtils;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** Where an eye looks at rest: so far round from straight ahead, and up (rad); and how far it turns from there by itself. */
const EYE = {side: 1.39, up: .287, turn: .33, tip: .22};
/** The neck turns the head this far to either side in comfort (rad). */
const NECK = 1.0;

/**
 * The visitor as the dragon sees them: something that moves outside the glass,
 * comes near, knocks or strokes. It notices late, looks in jumps with one eye,
 * tires of what brings nothing new, and takes fright, takes offence or takes an
 * interest by how far it trusts whoever is there. `LizardBrain` asks it twice a
 * step while somebody is about, and does the moving itself.
 */
export class Attention {
  /** The thing that is seen, in the scene; null while there is none. */
  at: THREE.Vector3 | null = null;
  private was = new THREE.Vector3();
  private pace = 0;
  private nearing = 0;
  /** The same, as the dragon makes it out. */
  private speed = 0;
  private closing = 0;
  private t = 0;
  /** When it was last seen to move, and last there at all. */
  private movedAt = -99;
  private goneAt = -99;
  /** How much there is to look at (0..1+), and how used to it the dragon has become (0..1). */
  private interest = 0;
  private used = 0;
  private noticeAt = Infinity;
  private attending = false;
  /** What it looks at: the visitor's hand, the place of a knock, or the visitor. */
  private focus: 'hand' | 'knock' | 'face' = 'hand';
  private focusUntil = 0;
  private knockAt = new THREE.Vector3();
  private gaze = new THREE.Vector3();
  private look = new THREE.Vector3();
  private eyeAt = 0;
  private headAt = 0;
  private side: 1 | -1 = 1;
  private cocked = false;
  private facing = false;
  private tilt = 0;
  private tiltGoal = 0;
  private sightAt = 0;
  private seen = false;
  /** Lying low and quite still until then (s). */
  private frozen = 0;
  private fleeAt = 0;
  private waveAt = 25;
  private visitAt = 12;
  private visiting = 0;
  /** Knocks still remembered, how used to them it is, and one that has not been answered yet. */
  anger = 0;
  private knocksHeard = 0;
  private answerAt = Infinity;
  private warnUntil = 0;
  private stirUntil = 0;
  /** 0..1 how black the beard is, and how far the ribs are spread. */
  black = 0;
  flat = 0;
  /** What it felt, for the trust between them. */
  onFeel?: (what: 'tapped' | 'pestered' | 'startled' | 'stroked') => void;

  constructor(private brain: LizardBrain) {}

  /** 1 for an animal that has no reason to trust anybody, 0 for one that has none to fear. */
  private get wary() {return 1 - smoothstep(this.brain.trust, .15, .75);}
  /** Nothing has happened for so long that it has forgotten all about it. */
  get over() {return !this.at && this.t - Math.max(this.goneAt, this.movedAt) > 60 && this.anger < .02 && this.black < .01 && !this.visiting && !this.attending && this.frozen < this.t && this.used < .1;}

  /** The hand is there now, or gone; `moved` if the visitor moved it, not the view. */
  sees(p: THREE.Vector3 | null, moved = false, gentle = false) {
    if (!p) {if (this.at) this.goneAt = this.t; this.at = null; this.speed = this.closing = 0; return;}
    if (!this.at) {
      this.at = p.clone(); this.was.copy(p); this.interest += this.t - this.goneAt > 8 ? .45 : .1; this.speed = this.closing = 0;
      return;
    }
    this.gentle = gentle; this.at.copy(p);
    if (!moved) return;
    // Pointers report in jumps, some seldom: a jump took as long as it has been since the last.
    const took = clamp(this.t - this.movedAt, 1 / 60, .12), {snout} = this.brain.rig;
    this.pace = this.was.distanceTo(p) / took; this.nearing = (this.was.distanceTo(snout) - p.distanceTo(snout)) / took;
    this.was.copy(p); this.movedAt = this.t;
  }
  private gentle = false;

  /** Somebody is there again after a long while: it looks up, and out at them. */
  greet(delay: number, seconds: number) {
    this.goneAt = this.t; this.focus = 'face'; this.focusUntil = this.t + delay + seconds; this.cocked = false; this.startLooking(delay);
  }
  /** A knock on the glass at `p`. */
  knock(p: THREE.Vector3) {
    const b = this.brain, far = p.distanceTo(b.rig.snout), felt = clamp(1.25 - far * .55, .25, 1);
    this.knockAt.copy(p); this.anger += felt; this.knocksHeard = Math.min(1, this.knocksHeard + .16);
    this.movedAt = this.t;
    if (b.mode === 'sleep') {this.stirUntil = this.anger > 1.6 ? this.t + 4 : this.stirUntil; return;}
    if (far < 1.1) this.onFeel?.('tapped');
    if (b.warning) {b.warning.again(); return;}
    if (this.anger > 2.35 + 5.4 * smoothstep(b.trust, .1, 1)) this.warnUntil = this.t + 4;
    if (this.answerAt === Infinity) this.answerAt = this.t + between(.09, .26) + (Math.random() < this.knocksHeard * .4 ? between(.3, .9) : 0);
  }

  /** A hand on its back. Says how it is taken. */
  stroked(): 'calm' | 'ducks' | 'no' {
    const b = this.brain;
    if (b.warning || this.black > .5) {this.anger += 1; if (b.warning) b.warning.again(); return 'no';}
    const how = b.pet(this.wary > .8);
    if (how === 'calm') {this.onFeel?.('stroked'); this.interest = 0;}
    if (how === 'ducks') {this.flinch(); this.attending = false; this.anger += .4;}
    return how;
  }

  private flinch() {this.brain.stress = Math.min(1, this.brain.stress + .18); this.brain.blink();}

  /** Before it decides what to do next. */
  before(dt: number) {
    this.t += dt;
    const b = this.brain, {snout} = b.rig, {wary} = this;
    this.anger *= Math.exp(-dt / 9); this.knocksHeard = Math.max(0, this.knocksHeard - dt / 45);
    this.used = Math.max(0, this.used - dt / 75); this.interest *= Math.exp(-dt / 2.6);
    // The black goes out of the beard within half a minute.
    if (!b.warning) this.black = Math.max(0, this.black - dt / 24);
    const calm = b.calm;
    this.watchHand(dt, snout, wary);
    if (this.t >= this.answerAt) {this.answerAt = Infinity; this.answer(snout, wary);}
    if (this.t < this.warnUntil && !b.warning && b.warn(this.knockAt)) {this.warnUntil = 0; this.attending = false; this.frozen = this.visiting = 0; this.onFeel?.('pestered');}
    // Something big stays near a wary animal that has lain still for a while: now
    // and then it lifts a forepaw and waves it slowly, as to a stronger dragon.
    if (calm && wary > .75 && this.frozen && this.t > this.frozen) {
      this.frozen = 0;
      if (this.at && this.at.distanceTo(snout) < .40) {
        if (this.t > this.waveAt && Math.random() < .5 && b.wave()) this.waveAt = this.t + between(80, 180);
        else if (Math.random() < .4) b.withdraw(this.at);
      }
    }
    if (calm && b.trust >= .5) this.maybeVisit(dt);
    if (this.visiting && !(b.mode === 'travel' || b.mode === 'idle')) this.visiting = 0;
  }

  /** What the moving hand does to it. */
  private watchHand(dt: number, snout: THREE.Vector3, wary: number) {
    const p = this.at, b = this.brain;
    if (!p) return;
    const moving = this.t - this.movedAt < .12, far = Math.max(.03, p.distanceTo(snout));
    this.speed += ((moving ? Math.min(this.pace, 6) : 0) - this.speed) * (1 - Math.exp(-dt * 11)); this.closing += ((moving ? clamp(this.nearing, -6, 6) : 0) - this.closing) * (1 - Math.exp(-dt * 11));
    if (this.t >= this.sightAt) {this.sightAt = this.t + .16; this.seen = b.sees(p);}
    if (!this.seen) return;
    // What counts is how far it moves across the eye, and that it is not always the same.
    const across = Math.min(2.5, this.speed / Math.max(.15, far));
    this.interest = Math.min(1.4, this.interest + across * dt * (1.6 + .8 * wary) * (1 - this.used) * (far > 1.5 ? .5 : 1));
    if (this.attending) this.used = Math.min(1, this.used + dt * (.012 + .075 * Math.min(1, across)) * (1 - .3 * wary));
    if (this.gentle || !b.calm || far > .42) {this.alarm = 0; return;}
    // Coming at it: how soon it would be there. A fraction of a second passes
    // before it does something, and by then it has seen the worst.
    const loom = this.closing / far, fright = loom < 1.8 || this.t < this.fleeAt ? 0 : wary * clamp(loom / 4.5, 0, 1) * smoothstep(.46 - far, 0, .22);
    if (fright > .3 && !this.alarm) this.alarmAt = this.t + between(.09, .19);
    else if (loom > 3) this.startLooking(.12);
    if (fright > .3) this.alarm = Math.max(this.alarm, fright);
    if (!this.alarm || this.t < this.alarmAt) return;
    const {alarm} = this; this.alarm = 0;
    this.fleeAt = this.t + between(5, 9); this.startLooking(.1); this.flinch();
    if (alarm > .6 && far < .22 && Math.random() < .5 && b.shyAway(p)) {this.attending = false; this.frozen = 0; this.onFeel?.('startled');} else this.freeze(between(3, 7));
  }
  private alarm = 0;
  private alarmAt = 0;

  private freeze(seconds: number) {this.frozen = this.t + seconds; this.brain.halt(seconds + .5);}

  /** The answer to a knock: the head flicks round to it, and tilts. */
  private answer(snout: THREE.Vector3, wary: number) {
    const b = this.brain, far = this.knockAt.distanceTo(snout);
    if (!b.heeds || Math.random() < this.knocksHeard * (.75 - .6 * wary) - .1) return;
    this.focus = 'knock'; this.focusUntil = this.t + between(2.4, 5) * (1 - .4 * this.knocksHeard); this.cocked = false;
    this.startLooking(0); this.eyeAt = this.headAt = this.t;
    b.halt(between(1.4, 3));
    if (far < .55 && wary > .5) {this.flinch(); if (wary > .75) this.freeze(between(2, 4.5));}
    else if (b.trust > .55 && this.anger < 1.9 && Math.random() < .5) this.visitAt = Math.min(this.visitAt, this.t + between(1.5, 3));
  }

  private startLooking(delay: number) {this.noticeAt = Math.min(this.noticeAt, this.t + delay); this.interest = Math.max(this.interest, .6);}

  /** An animal at ease comes to the glass where the hand rests, and looks out. */
  private maybeVisit(dt: number) {
    const b = this.brain, to = this.focus === 'knock' && this.t < this.focusUntil ? this.knockAt : this.at;
    if (!to || this.visiting || this.t < this.visitAt || this.t - this.movedAt < 2 && to === this.at) return;
    // From its warm place it does not get up so easily.
    const eager = (b.trust - .4) * (b.mode === 'bask' ? .035 : .11) * (to === this.knockAt ? 14 : 1);
    if (Math.random() > eager * dt) return;
    this.visitAt = this.t + between(8, 14);
    if (b.comeTo(to.x)) {this.visiting = this.t + 40; this.visitAt = this.t + between(75, 170);}
  }

  /** After it has decided: where head and eyes go meanwhile. */
  after(dt: number) {
    const b = this.brain;
    // What was said of its watching holds only for as long as it does.
    if (this.said && b.status === this.said) b.status = this.otherwise;
    const status = b.status; this.said = '';
    this.regard(dt);
    if (b.status !== status) {this.otherwise = status; this.said = b.status;}
  }
  private said = '';
  private otherwise = '';
  private regard(dt: number) {
    const b = this.brain, I = b.rig.inputs;
    if (!b.warning) this.flat = 0;
    I.gaze = null;
    if (b.mode === 'sleep') {
      this.attending = false;
      if (this.t < this.stirUntil) {b.hold({lid: .45}); b.status = 'Stirring in its sleep';}
      return;
    }
    const heeds = b.heeds, live = this.interest * (1 - .9 * this.used);
    // Arrived at the glass, it looks out at whoever stands there.
    const here = this.visiting && b.mode === 'idle';
    if (here && this.focus !== 'face') {this.focus = 'face'; this.visiting = this.focusUntil = this.t + between(9, 20); this.attending = true; this.cocked = false; this.eyeAt = this.headAt = this.t + .4;}
    if (this.focus !== 'hand' && this.t > this.focusUntil) {this.focus = 'hand'; if (here) this.visiting = 0;}
    if (!heeds) {this.attending = false; this.noticeAt = Infinity; this.settle(dt, 0); return;}
    if (!this.attending) {
      if (this.noticeAt === Infinity && live > .38 && this.at && this.seen) this.noticeAt = this.t + between(.3, 1.2) * (b.mode === 'bask' ? 1.1 : 1) * (1 - .35 * this.wary);
      if (this.t < this.noticeAt) {this.settle(dt, 0); return;}
      this.noticeAt = Infinity; this.attending = true; this.eyeAt = this.headAt = this.t; this.cocked = Math.random() < .35;
      b.halt(between(1.2, 3.2));
    }
    const target = this.focus === 'face' ? b.cameraPos : this.focus === 'knock' ? this.knockAt : this.at, frozen = this.t < this.frozen;
    if (!target || this.focus === 'hand' && (live < .22 && !frozen || !this.seen)) {this.attending = false; this.settle(dt, 0); return;}
    this.watch(target, frozen);
    I.look = this.look; I.gaze = this.gaze;
    this.settle(dt, this.tiltGoal);
    b.stay(1.5);
    if (frozen) {
      this.flat = .62; b.hold({clearance: -.02, chestLift: .12, headPitch: .06, lid: 1, breath: 1.3});
      b.status = 'Lying low, watching you';
    } else if (b.mode === 'bask') b.status = 'Basking, one eye on you';
    else if (b.mode === 'idle' || b.mode === 'shelter') b.status = this.focus === 'face' ? 'Looking out at you' : this.focus === 'knock' ? 'Listening' : 'Watching you';
    if (this.focus === 'face') b.hold({chestLift: 1.35, clearance: .4, headPitch: .16});
  }

  /** The head leans over slowly, and stays so while it looks. */
  private settle(dt: number, goal: number) {
    this.tilt += (goal - this.tilt) * (1 - Math.exp(-dt * 7));
    if (Math.abs(this.tilt) > .004) this.brain.rig.inputs.headTilt = this.tilt;
  }

  /** Eyes in small jumps with holds between them; the head, more seldom, when they cannot turn far enough. */
  private watch(target: THREE.Vector3, frozen: boolean) {
    const {rig, trust} = this.brain, I = rig.inputs, neck = rig.spinePoints()[1], eye = rig.snout;
    const flatFar = Math.max(.02, Math.hypot(target.x - neck.x, target.z - neck.z));
    const bearing = wrap(Math.atan2(-(target.z - neck.z), target.x - neck.x) - I.heading), up = Math.atan2(target.y - eye.y - .006, flatFar);
    // It has moved by some degrees since the eye last jumped.
    const off = this.gaze.distanceTo(target) / Math.max(.05, target.distanceTo(eye));
    if (this.t >= this.eyeAt && (off > .06 || this.t > this.eyeAt + 1)) {
      this.gaze.copy(target).add(new THREE.Vector3(between(-1, 1), between(-1, 1), between(-1, 1)).multiplyScalar(.012 * target.distanceTo(eye)));
      this.eyeAt = this.t + (this.speed > .1 ? between(.16, .42) : between(.7, 2.2));
    }
    // Out of this eye's reach the head has to follow, though not at once.
    const turned = rig.headForward, rel = (bearing - wrap(Math.atan2(-turned.z, turned.x) - I.heading)) * this.side - EYE.side;
    if (!this.facing && !frozen && Math.abs(rel) > EYE.turn + .16) this.headAt = Math.min(this.headAt, this.t + between(.25, .6));
    if (this.t < this.headAt) return;
    if (Math.abs(bearing) > .4) this.side = bearing > 0 ? 1 : -1;
    else if (Math.random() < .12) this.side = this.side > 0 ? -1 : 1;
    const s = this.side, about = bearing * s, {headForward: f} = rig, held = wrap(Math.atan2(-f.z, f.x) - I.heading);
    let yaw: number, pitch = .04;
    if (about < .95 && !this.cocked && !frozen) {
      // Straight at it first, as at anything new; then with one eye.
      yaw = bearing; pitch = up; this.facing = true; this.tiltGoal = 0; this.cocked = true; this.headAt = this.t + between(.9, 2.4);
    } else {
      this.facing = false;
      // Turned aside just so far that this eye can rest on it.
      const near = about - EYE.side - EYE.turn, far = about - EYE.side + EYE.turn, share = about < .95 ? between(.6, .95) : 1;
      yaw = s * clamp(clamp(held * s, near, far) * share, -NECK, NECK);
      if (frozen && Math.abs(yaw - held) < .5) yaw = held;
      // The eye tips a little by itself; the head leans for the rest, and a curious one leans farther.
      const lean = clamp(0, up - EYE.up - EYE.tip, up - EYE.up + EYE.tip), keen = (1 - this.wary * .8) * smoothstep(trust, .1, .5);
      this.tiltGoal = s * clamp(lean + (Math.random() < .6 * keen ? between(.12, .30) : 0), -.30, .42);
      this.headAt = this.t + (this.speed > .15 ? between(.45, 1.3) : between(1.6, 4.5)) * (frozen ? 1.8 : 1);
      if (Math.abs(bearing) < .95 && Math.random() < .2) this.cocked = false;
    }
    yaw = clamp(yaw, -1.05, 1.05);
    const c = Math.cos(pitch), h = I.heading + yaw;
    this.look.set(neck.x + Math.cos(h) * c * .5, neck.y + Math.sin(pitch) * .5, neck.z - Math.sin(h) * c * .5);
  }
}
