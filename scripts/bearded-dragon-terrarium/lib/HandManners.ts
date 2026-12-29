import * as THREE from 'three';
import type {LizardBrain} from './LizardBrain';

/** Where the two hands lie: the middle between them, the wrists, and the finger tips of each hand (left, right). */
export interface Offer {x: number; wrist: number; tips: readonly [THREE.Vector3[], THREE.Vector3[]]}
/** How well it knows the visitor: 0 wary, 1 curious, 2 at ease, 3 trusting. */
export type Mood = 0 | 1 | 2 | 3;
export const mood = (trust: number): Mood => trust < .25 ? 0 : trust < .55 ? 1 : trust < .85 ? 2 : 3;

/** It crosses the palms this far in front of the wrists (m), and lines up this far beside the middle. */
export const LANE = -.040, BESIDE = .245;
const STILL = {speed: 0, turn: 0};
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
type Phase = 'notice' | 'keep' | 'face' | 'reach' | 'taste' | 'gaze' | 'chin' | 'back' | 'smell' | 'mount' | 'rest' | 'off';

/**
 * What the dragon makes of two hands lying in the sand. It looks at them first.
 * Wary, it keeps off and watches; curious, it comes to the finger tips and tastes
 * them; at ease, it lays its chin on them; trusting, it climbs across the palms
 * and settles there until it is time to go. Everything that matters more to it
 * (night, prey, a meal, warmth) comes first, and it soon has seen enough.
 * It steers through the brain's own means and never touches the pose.
 */
export class HandManners {
  phase: Phase | null = null;
  /** Lying quietly across the palms, ready to be lifted. */
  settled = false;
  /** Asked to go: the hands are down again. */
  release = false;
  /** Something worth telling the visitor. */
  onEvent?: (what: 'tastes' | 'licks' | 'chin' | 'mounts' | 'off') => void;
  /** Lets it over the hands, or closes the way again. */
  onWay?: (open: boolean) => void;
  private offer: Offer | null = null;
  private t = 0;
  private wait = 0;
  /** Seconds until the hands interest it again. */
  private had = 0;
  private hand: 0 | 1 = 1;
  private way: 1 | -1 = 1;
  private lane = LANE;
  private best = 0;
  private stuck = 0;
  private slips = 0;
  private rounds = 0;
  /** How often it has looked at them since they came. */
  private looks = 0;
  private flick = 0;
  private lids = 0;
  private stroked = 0;
  /** Seconds until it licks the palm it lies on, and into that. */
  private thirst = 0; private lapping = 0;
  /** How often it has tried to get down from them. */
  private tries = 0;
  /** Going back the way it came. */
  backing = false;
  private open = false;
  private at = new THREE.Vector3();
  private was = new THREE.Vector3();

  constructor(private brain: LizardBrain, private trust: () => number, private rnd: () => number = Math.random) {}

  private get I() {return this.brain.rig.inputs;}
  /** On its way to the hands, or busy with them. */
  get engaged() {return this.phase !== null;}
  /** Any paw, or the trunk, on or over the hands. */
  get aboard() {
    const o = this.offer; if (!o) return false;
    const I = this.I, over = (x: number, z: number, by: number) => Math.abs(x - o.x) < .135 + by && z > o.wrist - .20 - by;
    return over(I.x, I.z, .035) || this.brain.rig.standing().some(p => over(p.x, p.z, 0));
  }

  /** The hands lie still. */
  begin(offer: Offer) {this.offer = offer; this.had = .6 + this.rnd() * 1.4; this.release = false; this.brain.guide = this;}
  /** The hands are being taken away: whatever it was about to do with them is off. */
  end(gone = true) {
    if (gone) this.looks = 0;
    if (this.phase && (this.brain.mode === 'hand' || this.brain.mode === 'held' || this.brain.mode === 'travel')) {this.brain['path'] = []; this.brain['setMode']('idle', 'Watching'); this.brain['faceHeading'] = null;}
    this.leave(0); this.offer = null; this.brain.guide = null;
  }

  /** Stroked while it lies there: the lids sink. */
  stroke() {this.stroked = 4;}

  /** Why it does not come just now. */
  get hindrance(): 'asleep' | 'cold' | 'busy' | null {
    const b = this.brain;
    if (b.night || b.mode === 'sleep') return 'asleep';
    if (b.mode === 'hunt' || b.mode === 'graze' || b.mode === 'drink' || b.mode === 'startle' || b.mode === 'dig' || b['meal']?.served) return 'busy';
    return b.bodyTemp < .36 && b.heat > .5 ? 'cold' : null;
  }

  /** Once per step while the hands lie in the sand, before the brain decides. */
  update(dt: number) {
    const b = this.brain, o = this.offer;
    if (!o) return;
    this.had -= dt;
    if (this.phase) {
      // Something else has taken its mind off the hands.
      const coming = b.mode === 'travel' && b['after'] === 'hand', failed = b.mode === 'idle' && b['modeT'] < .1;
      if (b.mode !== 'hand' && b.mode !== 'held' && !coming) this.leave(failed ? 5 : 12);
      return;
    }
    const aboard = this.aboard, at = b.mode;
    if (aboard && (['idle', 'bask'].includes(at) || this.release && ['sleep', 'shelter', 'soak', 'petted'].includes(at)) && b['modeT'] > .4) {this.stepOff(); return;}
    if (!aboard) {this.tries = 0; if (this.open && at !== 'travel') this.through(false);}
    if (this.had > 0 || this.release || this.hindrance || b.sheltering || b['inDen'] && this.rnd() < .99) return;
    const strolling = b.mode === 'travel' && ['idle', 'bask'].includes(b['after']) && !b['caveExit'] && !b['bowlExit'] && !b['foodExit'] && !b['caveEntering'] && !b.rig.traversing && b.rig.canRedirect;
    if (!strolling && !(['idle', 'bask'].includes(b.mode) && b['modeT'] > 1 && !b.rig.motion.transferring)) return;
    b['path'] = []; b['faceHeading'] = null; this.look(); this.enter('notice', 'Looking at your hands'); this.wait = 1.1 + this.rnd() * 1.6; this.rounds = 0;
  }

  private through(open: boolean) {this.open = open; this.onWay?.(open);}
  private enter(phase: Phase, status: string, mode: 'hand' | 'held' = 'hand') {
    this.phase = phase; this.t = 0; this.stuck = 0; this.settled = false;
    if (this.brain.mode !== mode) this.brain['setMode'](mode, status); else this.brain.status = status;
  }
  private leave(rest: number) {
    if (this.phase === 'mount' || this.phase === 'rest' || this.phase === 'off') this.through(false);
    this.phase = null; this.settled = this.backing = false; this.had = Math.max(this.had, rest);
  }
  /** It has seen enough for a while; every time it takes longer until it looks again. */
  private enough() {this.leave(35 + this.rnd() * 40); this.brain['faceHeading'] = null; return null;}

  /** The hand nearest to it: where it looks. */
  private look() {
    const o = this.offer!, I = this.I; this.hand = I.x > o.x ? 1 : 0;
    return this.at.copy(o.tips[this.hand][1]);
  }
  private regard(p: THREE.Vector3 | null) {const b = this.brain; if (p) b['lookPoint'].copy(p); b['looking'] = !!p; this.I.look = p ? b['lookPoint'] : null;}

  /** What it does in this step; null once it is done with the hands. */
  act(dt: number): {speed: number; turn: number} | null {
    const b = this.brain, I = this.I, o = this.offer;
    if (!o || !this.phase) return null;
    this.t += dt;
    if (this.phase === 'notice' || this.phase === 'keep') {if (b.night) return this.enough();}
    switch (this.phase) {
      case 'notice': {
        b['posePreset']('alert'); this.regard(this.at);
        if (this.t < this.wait) return STILL;
        return this.decide();
      }
      case 'keep': return this.keepOff(dt);
      case 'face': {
        const goal = b['faceHeading'] ?? I.heading, e = wrap(goal - I.heading);
        b['posePreset']('alert'); this.regard(this.at);
        if (Math.abs(e) > .09 && this.t < 5) return {speed: 0, turn: b['turnToward'](goal)};
        if (mood(this.trust()) === 3 && Math.abs(Math.cos(goal)) > .5) {this.enter('smell', 'Smelling your hands'); return STILL;}
        this.enter('reach', 'Coming closer to your hands'); return STILL;
      }
      case 'reach': case 'taste': case 'gaze': case 'chin': case 'back': return this.atFingers(dt);
      default: return this.across(dt);
    }
  }

  /** Has it made up its mind to come? */
  private decide() {
    const b = this.brain, I = this.I, o = this.offer!, m = mood(this.trust());
    if (m === 0) {
      const dx = I.x - o.x, dz = I.z - (o.wrist - .06), far = Math.hypot(dx, dz);
      if (far < .46) {
        // Off to where it can keep an eye on them, much the way it already leans.
        let best: [number, number] | null = null, least = Infinity;
        for (let k = 0; k < 24; k++) {
          const a = k * Math.PI / 12, r = .52 + .08 * (k % 3), x = o.x + Math.cos(a) * r, z = o.wrist - .06 - Math.sin(a) * r;
          if (!b.nav.reachable(x, z) || b.nav.costAt(x, z) > 4) continue;
          const cost = Math.hypot(x - I.x, z - I.z) + .5 * Math.abs(wrap(Math.atan2(-(z - I.z), x - I.x) - Math.atan2(-dz, dx)));
          if (cost < least) {least = cost; best = [x, z];}
        }
        if (best && b['goTo'](best[0], best[1], 'hand', .19)) {this.phase = 'keep'; this.t = 0; this.wait = 14 + this.rnd() * 14; b.status = 'Keeping its distance'; b['tailUp'] = .8; return STILL;}
      }
      this.enter('keep', 'Watching your hands from afar'); this.wait = 10 + this.rnd() * 12; return STILL;
    }
    // Later on even a tame one cannot always be bothered.
    if (this.rounds++ > 0 || this.looks++ > 0 && this.rnd() > [0, .7, .8, .9][m]) return this.enough();
    if (m === 3 && this.approachSide()) return STILL;
    const h = this.hand, tip = o.tips[h][1], x = tip.x, z = tip.z - b.rig.reach * 1.35 - .012;
    if (b.nav.reachable(x, z) && this.come(x, z, -Math.PI / 2, 'Coming to look at your hands')) return STILL;
    return this.enough();
  }
  /** Beside the hands on the side it comes from, if there is room to walk on beyond them. */
  private approachSide() {
    const b = this.brain, I = this.I, o = this.offer!, z = o.wrist + LANE;
    const sides = ([1, -1] as const).map(way => ({way, path: b.nav.path(I.x, I.z, o.x - way * BESIDE, z)}))
      .filter(s => s.path && b.nav.reachable(o.x - s.way * BESIDE, z) && b.nav.reachable(o.x + s.way * (BESIDE + .02), z))
      .map(s => ({way: s.way, far: s.path!.reduce((d, p, i, all) => i ? d + Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) : 0, 0)})).sort((p, q) => p.far - q.far);
    if (!sides.length) return false;
    this.way = sides[0].way; this.hand = this.way > 0 ? 0 : 1;
    return this.come(o.x - this.way * BESIDE, z, this.way > 0 ? 0 : Math.PI, 'Coming to your hands');
  }
  private come(x: number, z: number, heading: number, status: string) {
    const b = this.brain;
    if (Math.hypot(x - this.I.x, z - this.I.z) < .035) b['faceHeading'] = heading;
    else {if (!b['goTo'](x, z, 'hand', .15)) return false; b['faceHeading'] = heading; b.status = status;}
    if (b.mode === 'travel') {this.phase = 'face'; this.t = 0;} else this.enter('face', status);
    return true;
  }

  /** Far enough away, head up, it does not let the hands out of its sight. */
  private keepOff(dt: number) {
    const b = this.brain, I = this.I, o = this.offer!, to = Math.atan2(-(o.wrist - .1 - I.z), o.x - I.x), e = wrap(to - I.heading);
    b['posePreset'](this.t < 9 ? 'lookout' : 'alert'); b.status = 'Watching your hands from afar';
    b.stress = Math.max(b.stress, .22);
    this.regard(this.look()); void dt;
    if (this.t > this.wait) return this.enough();
    // (Sideways on it sees them well enough with one eye.)
    return {speed: 0, turn: Math.abs(e) > 1.2 && this.t < 4 && b.surface.heightAt(I.x, I.z) < .12 ? b['turnToward'](to) : 0};
  }

  /** A tongue put out for a moment, a few times. */
  private taste(dt: number) {
    const was = this.flick; this.flick += dt;
    if (this.flick < .34) this.I.tongue = Math.max(this.I.tongue, Math.sin(this.flick / .34 * Math.PI) * .85);
    if (was < .34 && this.flick >= .34) this.onEvent?.('tastes');
    if (this.flick > this.lids) {this.flick = 0; this.lids = .7 + this.rnd() * .9; this.rounds++;}
  }

  private atFingers(dt: number): {speed: number; turn: number} | null {
    const b = this.brain, I = this.I, tip = this.offer!.tips[this.hand][1], mouth = b.rig.mouth;
    const c = Math.cos(I.heading), s = Math.sin(I.heading), ahead = (tip.x - mouth.x) * c - (tip.z - mouth.z) * s, e = wrap(Math.atan2(-(tip.z - I.z), tip.x - I.x) - I.heading);
    const steer = clamp(e * 2, -.5, .5);
    if (this.phase === 'reach') {
      b['posePreset']('alert'); b['poseGoal'].headPitch = -.12; this.regard(tip);
      if (ahead > .014 && this.t < 9) return {speed: Math.abs(e) < .5 ? clamp(ahead * 1.6, .016, .045) : 0, turn: steer};
      if (ahead > .05) return this.enough();
      this.enter('taste', 'Tasting your finger tips'); this.rounds = 0; this.flick = 0; this.lids = .9; return STILL;
    }
    if (this.phase === 'taste') {
      b['posePreset']('alert'); b['poseGoal'].headPitch = -.2; b['poseGoal'].clearance = .3; this.regard(tip); this.taste(dt);
      if (this.rounds < 3) return STILL;
      this.enter('gaze', 'Looking at you'); this.wait = 2 + this.rnd() * 2.5; return STILL;
    }
    if (this.phase === 'gaze') {
      b['posePreset']('alert'); this.regard(b.cameraPos);
      if (this.t < this.wait) return STILL;
      if (mood(this.trust()) >= 2 && !this.release) {this.enter('chin', 'Resting its chin on your fingers'); this.wait = 10 + this.rnd() * 8; this.best = 0; this.onEvent?.('chin'); return STILL;}
      this.enter('back', 'Turning away'); return STILL;
    }
    if (this.phase === 'chin') {
      // A little closer with the head up, then the throat comes down on the fingers and the lids sink.
      const near = ahead + .034, up = this.t < 2.4;
      b['posePreset']('rest'); b['poseGoal'].chestLift = up ? 1.5 : .55; b['poseGoal'].headPitch = up ? .15 : clamp(-.02 - (this.t - 2.4) * .1, -.16, 0); b['poseGoal'].clearance = up ? .5 : .15;
      b['poseGoal'].lid = this.t < 3.5 ? .9 : this.t % 7 < 4.6 ? .5 : .12; this.regard(up ? tip : null);
      if (this.t > this.wait || this.release) {this.enter('back', 'Watching'); return STILL;}
      return {speed: near > .003 && this.t < 3.6 ? clamp(near * 1.5, .012, .03) : 0, turn: up ? steer * .5 : 0};
    }
    // Backs off with its head up before it turns to anything else.
    b['posePreset']('alert'); this.regard(this.t < 1 ? tip : null);
    if (this.t < .7) return STILL;
    const gone = ahead > .055 || this.t > 4.5;
    return gone ? this.enough() : {speed: -.035, turn: 0};
  }

  /** Over the edge of one hand, across both palms, and off over the other. */
  private across(dt: number): {speed: number; turn: number} | null {
    const b = this.brain, I = this.I, o = this.offer!, facing = this.way > 0 ? 0 : Math.PI, u = (I.x - o.x) * this.way;
    if (this.phase === 'smell') {
      b['posePreset']('alert'); b['poseGoal'].headPitch = -.25; this.regard(this.at.set(o.x - this.way * .10, o.tips[0][1].y, o.wrist + LANE));
      if (this.t < dt * 1.5) {this.rounds = 0; this.flick = 0; this.lids = .8;}
      this.taste(dt); if (this.rounds < 2) return STILL;
      if (this.release) {this.enter('back', 'Watching'); return this.enough();}
      this.lane = LANE; this.best = u; this.slips = 0; this.through(true); this.onEvent?.('mounts');
      this.enter('mount', 'Climbing onto your hands'); return STILL;
    }
    if (this.phase === 'rest') return this.lie(dt);
    const e = wrap(facing - I.heading), end = this.phase === 'mount' ? -.004 : BESIDE + .02;
    b['posePreset']('walk'); this.regard(null);
    if (this.phase === 'mount') {
      if (u > end || u > -.04 && this.stuck > 1.2) {this.enter('rest', 'Settling on your hands', 'held'); this.wait = 0; this.thirst = 5 + this.rnd() * 3; this.lapping = 0; return STILL;}
      // Asked to go it does not lie down first: hardly on them it backs down again, else it walks on and off.
      if (this.release) {
        if (u > -.09 && !this.backing) {this.enter('off', 'Stepping off your hands'); this.best = -1; return STILL;}
        if (!this.backing) {this.backing = true; this.best = u; this.stuck = 0; b.status = 'Stepping off your hands';}
        if (u < -.30) return this.enough();
        if (u < this.best - .004) {this.best = u; this.stuck = 0;} else this.stuck += dt;
        if (this.stuck < 2) return {speed: -.045, turn: clamp(e * 2, -.4, .4)};
        this.leave(20); this.getDown(-this.way as 1 | -1); return b.mode === 'travel' ? STILL : null;
      }
    } else if (u > end) {
      // On over the sand until its tail has come off as well.
      this.onEvent?.('off'); this.leave(50 + this.rnd() * 50); b['faceHeading'] = null;
      const z = clamp(I.z, .12, .40), far = [.30, .22, .15].map(d => o.x + this.way * (BESIDE + d)).find(x => b.nav.reachable(x, z));
      if (far !== undefined && b['goTo'](far, z, 'idle', .14)) return STILL;
      return null;
    }
    // A paw that finds no hold: a little back, then on again a few millimetres to one side.
    if (u > this.best + .004) {this.best = u; this.stuck = 0;} else this.stuck += dt;
    // It finds no way down like this: another way then.
    if (this.phase === 'off' && (this.slips > 3 || this.t > 13)) {this.leave(20); this.getDown(u > 0 ? this.way : -this.way as 1 | -1); return b.mode === 'travel' ? STILL : null;}
    if (this.stuck > 2.4) {this.stuck = -1.3; this.slips++; this.lane = LANE + [.014, -.016, .022, -.026][this.slips % 4]; this.best = u - .012;}
    // No way on at all: from the first hand it backs down again; in the middle it lies down where it is.
    if (this.slips > 5 && this.phase === 'mount') {
      this.slips = 0;
      if (u < -.11) return this.enough();
      this.enter('rest', 'Settling on your hands', 'held'); this.thirst = 5 + this.rnd() * 3; this.lapping = 0; return STILL;
    }
    const back = this.stuck < 0;
    b['lateralRequest'] = clamp((o.wrist + this.lane - I.z) * 2 * this.way, -.02, .02);
    return {speed: back ? -.03 : this.phase === 'off' && this.release ? .062 : .05, turn: clamp(e * 2, -.5, .5)};
  }

  /** At rest across the palms: low, unhurried, its eyes half closing when it looks at the visitor. */
  private lie(dt: number) {
    const b = this.brain;
    b['posePreset']('rest'); b['poseGoal'].chestLift = .75; b['poseGoal'].clearance = .06; b['poseGoal'].headPitch = .1;
    b.status = this.t < 3 ? 'Settling on your hands' : 'Resting on your hands';
    b.stress = Math.max(0, b.stress - dt * .1);
    b['idleLook'](dt, .62);
    const seesYou = b['looking'] && b['lookPoint'].distanceTo(b.cameraPos) < .12;
    this.lids = seesYou ? this.lids + dt : 0;
    this.stroked -= dt;
    b['poseGoal'].lid = this.stroked > 0 ? .04 : this.t < 4 ? 1 : seesYou && this.lids > 1.2 && this.lids < 4 ? .18 : .62;
    // Now and then it bows its head and licks the hand it lies on.
    if (!this.release && (this.thirst -= dt) < 0) {
      const t = this.lapping += dt, every = .95, k = (t - .9) % every;
      b.status = 'Licking your hand'; b['poseGoal'].headPitch = -.92; b['poseGoal'].chestLift = .7; b['poseGoal'].lid = .8; this.regard(null);
      if (t > .9 && k < .46) {this.I.tongue = Math.max(this.I.tongue, Math.sin(k / .46 * Math.PI) * .95); this.I.jaw = Math.max(this.I.jaw, this.I.tongue * .15);}
      if (t > 1.1 && t - dt <= 1.1) this.onEvent?.('licks');
      if (t > .9 + every * 4) {this.thirst = 16 + this.rnd() * 14; this.lapping = 0;}
    }
    this.settled = this.t > 1.6 && !b.rig.motion.transferring && Math.abs(b.rig.motion.speed) < .002;
    if (this.release && this.t > .8) {this.enter('off', 'Stepping off your hands'); this.best = -1; this.slips = 0;}
    return STILL;
  }

  /** Found standing on the hands, for whatever reason, it walks off them. */
  private stepOff() {
    const b = this.brain, I = this.I, o = this.offer!, way = Math.cos(I.heading) > 0 ? 1 : -1;
    if (!this.tries && Math.abs(Math.cos(I.heading)) > .82 && Math.abs(I.z - o.wrist - LANE) < .05) {
      this.tries++; this.through(true); this.way = way; this.best = -1; this.slips = 0; this.lane = LANE; this.enter('off', 'Stepping off your hands'); return;
    }
    this.getDown(I.x > o.x ? 1 : -1);
  }
  /** Down from them by any way it knows, this side first. If all else fails a start gets it going. */
  private getDown(side: 1 | -1) {
    const b = this.brain, I = this.I, o = this.offer!;
    this.through(true);
    if (++this.tries < 6) {
      const first = this.tries % 2 ? side : -side;
      for (const s of [first, -first]) for (const [far, z] of [[.34, clamp(I.z, .1, o.wrist + LANE)], [.27, o.wrist + LANE], [.30, .20]]) if (b.nav.reachable(o.x + s * far, z) && b['goTo'](o.x + s * far, z, 'idle', .13)) {b.status = 'Stepping off your hands'; return;}
      if (b['goTo'](I.x, o.wrist - .42, 'idle', .13)) {b.status = 'Stepping off your hands'; return;}
    }
    this.tries = 0; b['startle'](this.was.set(o.x, b.rig.snout.y, o.wrist + .1));
  }
}
