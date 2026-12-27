import * as THREE from 'three';
import type {LizardBrain} from './LizardBrain';

/** A mirror as the dragon meets it: the middle of its foot, the way its face looks (0: at the front glass), and the pane (m). */
export interface Glass {x: number; z: number; yaw: number; width: number; bottom: number; top: number}

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const damp = (at: number, goal: number, rate: number, dt: number) => at + (goal - at) * (1 - Math.exp(-rate * dt));
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const between = (a: number, b: number) => a + Math.random() * (b - a);

/** How far (m) before the glass the body stands to look, and to threaten; a small-feeling animal keeps farther off. */
const LOOK = .29, NEAR = .20, SHY = .33;
/** Rows (m) before the glass where it may stand, the best first, and how far beside the middle; the nearest row that will do for either answer is ROOMY. */
const ROWS = [0, .04, -.04, -.08], SIDES = [0, .03, .06, .09, -.03, -.06, -.09];
export const ROOMY = LOOK - .04;
/** How far (m) beside the middle it stands for that. */
const ASIDE = .055;
/** One bout tires it by about this much; above WEARY it has had enough, and below FRESH it is taken in again. */
const TIRES = .30, WEARY = .8, FRESH = .32;
/** How long (s) the memory of it takes to fade to a third. */
const FORGETS = 190;

type Phase = 'off' | 'glance' | 'come' | 'size' | 'place' | 'bob' | 'hold' | 'close' | 'touch' | 'back' | 'cower' | 'done';
interface Bob {time: number; height: number}

/**
 * A run of head bobs: quick ones at first, each a push-up of the forelegs, that
 * grow slower and shallower to the end. `strength` 0..1. No two runs are alike.
 */
export function bobRun(strength: number, rnd = Math.random): Bob[] {
  const quick = 4 + Math.floor(rnd() * 3 + strength * 2), slow = 2 + Math.floor(rnd() * 2.4), run: Bob[] = [];
  let time = .30 + .05 * rnd(), height = .78 + .34 * strength;
  for (let i = 0; i < quick; i++) {
    // The first is a start from rest, the next ones the fullest.
    run.push({time: time * (.93 + .14 * rnd()), height: height * (i ? .88 + .24 * rnd() : .6)});
    time *= 1.02;
  }
  for (let i = 0; i < slow; i++) {
    time *= 1.22 + .10 * rnd(); height *= .84;
    run.push({time, height: height * (.9 + .2 * rnd())});
  }
  return run;
}
/** Chest height (cm of the sculpt) at a moment of such a run, or null when it is over. It pushes up faster than it sinks. */
export function bobAt(run: Bob[], t: number): number | null {
  for (const b of run) {
    if (t < b.time) {
      const s = t / b.time, up = .42;
      return b.height * (1 - Math.cos(Math.PI * (s < up ? s / up : 1 + (s - up) / (1 - up)))) / 2;
    }
    t -= b.time;
  }
  return null;
}

/**
 * What a bearded dragon makes of its own image: another dragon. It looks, comes
 * near, and either threatens (tall, broadside, the beard out and black, bobbing)
 * or, feeling small, crouches and waves an arm. After two or three bouts without
 * any other answer than its own it loses interest, for some minutes.
 */
export class Rival {
  phase: Phase = 'off';
  /** 0 .. 1 how weary it is of the other one. */
  weary = 0;
  bouts = 0;
  /** The kind of answer it gives this time. */
  answer: 'threat' | 'yield' = 'threat';
  private t = 0;
  private wait = 1;
  private look = 0;
  /** It has been up to the glass since that was put in or moved. Until then it is a new thing in its case, and wants looking at. */
  met = false;
  private tries = 0;
  /** How often it has been moved in the last minutes. */
  private moves = 0;
  private moved = false;
  private side: -1 | 1 = 1;
  private angle = 0;
  private run: Bob[] = [];
  private more = 0;
  private lick = 0;
  /** For how long all four paws have been planted. */
  private firm = 0;
  private pushes = 0;
  private waves = 0;
  private left = 0;
  /** The other one was there a moment ago and is not where it looks now: what it put on for it comes down at once. */
  private lost = false;
  /** For how long it has been standing about before the glass, a step short of where it meant to stand. */
  private near = 0;
  /** Its arm is up, or about to be. */
  private waving = false;
  /** It stands broadside: now it can be filmed. */
  turned = false;
  /** Beard out, beard dark, body flattened, back turned to the other (rad): each in its own time. */
  private flare = 0; private dark = 0; private flat = 0; private lean = 0;
  private want = {flare: 0, dark: 0, flat: 0, lean: 0};
  private eye = new THREE.Vector3(); private spot = new THREE.Vector3(); private image = new THREE.Vector3();

  constructor(public glass: Glass | null) {}

  /** It stands somewhere else now, or (null) nowhere. */
  move(glass: Glass | null) {
    // (However tired of the old place: a new one is worth another look, if a shorter one; and a mirror that wanders about all the time soon only a glance.)
    this.moves++; this.glass = glass; this.met = false; this.weary = Math.max(Math.min(this.weary * .75, .5), Math.min(.75, (this.moves - 3) * .12)); this.tries = this.bouts = 0; this.moved = true;
    if (this.phase === 'off') {this.t = 0; this.wait = .5;}
  }
  /** Between two bouts, once it has answered, something to eat may call it away. */
  get pauses() {return this.phase === 'cower' ? !this.waving && (this.left > 0 || this.bouts > 0) : this.bouts > 0 && (this.phase === 'size' || this.phase === 'place' || this.phase === 'hold' || this.phase === 'close' || this.phase === 'back');}
  /** Nothing of it is left to be seen. */
  get over() {return !this.glass && this.phase === 'off' && this.flare + this.dark + this.flat + Math.abs(this.lean) < .004;}

  /** Metres in front of the glass, and along it to the right of its middle as one faces it from the front. */
  private place(x: number, z: number): [number, number] {
    const g = this.glass!, s = Math.sin(g.yaw), c = Math.cos(g.yaw), dx = x - g.x, dz = z - g.z;
    return [dx * s + dz * c, dx * c - dz * s];
  }
  /** The heading that faces the glass squarely. */
  private get facing() {const g = this.glass!; return Math.atan2(Math.cos(g.yaw), -Math.sin(g.yaw));}
  /** Where something at `p` is seen to be behind the glass. */
  private mirrored(p: THREE.Vector3, out: THREE.Vector3) {
    const [ahead] = this.place(p.x, p.z), g = this.glass!;
    return out.set(p.x - 2 * ahead * Math.sin(g.yaw), p.y, p.z - 2 * ahead * Math.cos(g.yaw));
  }

  /** What it can see from where it stands: itself, or at least the face of the pane, or neither. */
  sees(brain: LizardBrain): 'itself' | 'pane' | null {
    const g = this.glass, {rig} = brain;
    if (!g) return null;
    const eye = this.eye.copy(rig.snout), spine = rig.spinePoints(), [ahead, along] = this.place(eye.x, eye.z);
    eye.y += .006;
    if (ahead < .012 || ahead > 1.3) return null;
    const at = (side: number, y: number) => this.spot.set(g.x + Math.cos(g.yaw) * side + Math.sin(g.yaw) * .004, y, g.z - Math.sin(g.yaw) * side + Math.cos(g.yaw) * .004);
    // Its eyes stand at the sides of its head: only what lies right behind it is lost on it.
    const inView = (p: THREE.Vector3) => (p.x - eye.x) * rig.headForward.x + (p.z - eye.z) * rig.headForward.z > -.8 * Math.hypot(p.x - eye.x, p.z - eye.z);
    for (const p of [eye, spine[2], spine[4]]) {
      const [far, side] = this.place(p.x, p.z);
      if (far <= 0) continue;
      const k = ahead / (ahead + far), s = along + (side - along) * k, y = eye.y + (p.y - eye.y) * k;
      if (Math.abs(s) < g.width / 2 - .012 && y > g.bottom + .012 && y < g.top && inView(at(s, y)) && brain.surface.visibleFrom(eye, this.spot)) return 'itself';
    }
    return [0, -.36, .36].some(s => inView(at(s * g.width, (g.bottom * .4 + g.top * .6))) && brain.surface.visibleFrom(eye, this.spot)) ? 'pane' : null;
  }

  private enter(phase: Phase, wait = 0) {this.phase = phase; this.t = 0; this.wait = wait;}

  /** Once a step, whatever else it is doing: notices, tires, forgets, and carries the colours of its mood. */
  heed(brain: LizardBrain, dt: number) {
    const I = brain.rig.inputs;
    this.t += dt;
    this.weary *= Math.exp(-dt / FORGETS); this.moves *= Math.exp(-dt / FORGETS);
    const busy = brain.mode === 'display' && brain.displayKind === 'rival' || brain.mode === 'travel' && brain.after === 'display';
    if (this.phase === 'come' && this.moved) {
      // It is no longer where the dragon is going: it finishes its walk for nothing, or sees it anew on the way.
      brain.after = 'idle'; this.enter('off', between(.6, 1.5));
    } else if (this.phase !== 'off' && !busy) {
      // Called away: by prey, by a fright, by the night; or the way there was no good.
      if (this.phase === 'come') this.weary = Math.max(this.weary, ++this.tries > 3 ? 1 : .2);
      this.enter('off', this.met ? between(4, 9) : between(2, 4));
    }
    if (this.phase === 'come') {
      // Somewhere just short of its place it gets no farther (up against the case's own glass, say): it is well placed there too.
      const [ahead, along] = this.place(brain.rig.inputs.x, brain.rig.inputs.z);
      this.near = ahead > .15 && ahead < (this.answer === 'yield' ? SHY : LOOK) + .06 && Math.abs(along) < .12 ? this.near + dt : 0;
      // (With its back to the glass it only has to turn round.)
      if (this.near > 3 && brain.rig.canRedirect && !brain.rig.motion.transferring && (this.sees(brain) === 'itself' || Math.abs(wrap(this.facing - brain.rig.inputs.heading)) > 1.6)) {this.near = 0; brain.attend('Eyeing its own image');}
    } else this.near = 0;
    if (this.phase === 'off') {
      if (this.moved) this.lost = true;
      this.moved = false;
      Object.assign(this.want, {flare: 0, dark: 0, flat: 0, lean: 0});
      if (this.glass && (this.look -= dt) <= 0) {
        this.look = .25;
        if (this.t > this.wait && this.weary < (this.bouts ? FRESH : WEARY) && (this.met ? brain.attentive : brain.stirrable)) {
          const seen = this.sees(brain);
          // It takes a moment. Something as large as itself that comes down into the case is seen from anywhere,
          // whichever way its face looks; later an empty pane is only part of the furniture.
          if ((seen || !this.met) && Math.random() < (seen === 'itself' || !this.met ? .45 : .012)) {
            this.bouts = 0; this.answer = this.shy(brain) ? 'yield' : 'threat';
            brain.attend('Noticing something'); this.enter('glance', this.met ? between(1.1, 2.6) : between(.8, 1.7));
          }
        }
      }
    }
    const w = this.want;
    // On its way there it has already caught sight of the other one.
    if (this.phase === 'come' && this.answer === 'threat' && w.dark < .75 && (this.look -= dt) <= 0) {this.look = .25; if (this.sees(brain) === 'itself') {w.flare = .45; w.dark = .75;}}
    if (w.flare > 0 || this.flare + this.dark < .02) this.lost = false;
    this.flare = damp(this.flare, w.flare, w.flare > this.flare ? 2.6 : this.lost ? 4 : .55, dt);
    // The black comes within some seconds and takes longer to go.
    this.dark = damp(this.dark, w.dark, w.dark > this.dark ? .42 : this.lost ? 1.6 : .20, dt);
    this.flat = damp(this.flat, w.flat, 1.6, dt); this.lean = damp(this.lean, w.lean, 1.8, dt);
    if (this.phase === 'off' && Math.abs(this.lean) < .001) this.lean = 0;
    I.display = Math.max(I.display, this.flare); I.beardDark = Math.max(I.beardDark, this.dark); I.flatten = Math.max(I.flatten, this.flat);
    if (!brain.warning) I.sideLean = this.lean;
  }

  /** Whether it feels the smaller of the two: the likelier the warier it is. */
  private shy(brain: LizardBrain) {return Math.random() < clamp(.40 - brain.trust * .45, .10, .40) + brain.stress * .3;}

  /** Eyes on the head of the other one; false while there is none to be seen. */
  private watch(brain: LizardBrain): boolean {
    const {snout} = brain.rig, g = this.glass!;
    // (From behind or from high up there is no other one yet, only the thing itself.)
    const there = this.phase !== 'glance' || this.met || this.sees(brain) === 'itself';
    if (!there) this.image.set(g.x, (g.bottom + g.top) / 2, g.z);
    else {this.mirrored(snout, this.image); this.image.y += .012;}
    brain.lookPoint.copy(this.image); brain.looking = true; brain.rig.inputs.look = brain.lookPoint; return there;
  }
  private turnTo(brain: LizardBrain, heading: number, within = .12) {
    const e = wrap(heading - brain.rig.inputs.heading);
    return Math.abs(e) > within ? brain.turnToward(heading) : 0;
  }
  private give(brain: LizardBrain, status: string) {
    this.enter('off', between(5, 12)); brain.dismiss(status);
  }

  /** Where to stand in front of the glass: near, with room to turn, and with a way there. Broadside, its head comes
   * to lie well to one side of its feet: it keeps to the other side, and so has its image before it all the time. */
  private stand(brain: LizardBrain, far: number): [number, number] | null {
    const g = this.glass!, I = brain.rig.inputs, s = Math.sin(g.yaw), c = Math.cos(g.yaw);
    let best: [number, number] | null = null, least = Infinity;
    for (const row of ROWS) for (const side of SIDES) {
      const out = far + row, x = g.x + s * out + c * side, z = g.z + c * out - s * side;
      if (!brain.nav.reachable(x, z)) continue;
      const cost = Math.hypot(x - I.x, z - I.z) * .5 + Math.abs(out - far) * 2 + Math.abs(side - this.side * ASIDE) * 2.5 + Math.min(brain.nav.costAt(x, z), 12) * .02;
      if (cost < least) {least = cost; best = [x, z];}
    }
    return best;
  }

  /** One step of the display itself; the brain asks for it while its mode is 'display'. */
  act(brain: LizardBrain, dt: number): {speed: number; turn: number} {
    this.firm = brain.rig.canRedirect && !brain.rig.motion.transferring && Math.abs(brain.rig.inputs.turnRate) < .02 ? this.firm + dt : 0;
    const still = {speed: 0, turn: 0}, {rig} = brain, I = rig.inputs, w = this.want;
    if (!this.glass) {
      // Gone. It goes on staring at the place for a moment.
      if (this.phase !== 'done') {this.enter('done', between(1.4, 3)); Object.assign(w, {flare: 0, dark: 0, flat: 0, lean: 0}); brain.status = 'Looking for the other dragon';}
      brain.posePreset('alert');
      if (this.t > this.wait) this.give(brain, 'Watching');
      return still;
    }
    const [ahead, along] = this.place(I.x, I.z), h0 = this.facing;
    if (this.moved) {this.enter('glance', between(.8, 1.8)); Object.assign(w, {flare: 0, dark: 0, flat: 0, lean: 0}); this.lost = true; brain.status = 'Looking for the other dragon';}
    this.moved = false;
    if (this.phase === 'off') this.enter('size', between(.8, 1.8));
    if (this.phase === 'come') this.enter('size', between(1, 2.4));
    const there = this.watch(brain);
    /** Back and forth along the line to the glass, in small steps. */
    const shift = (goal: number, pace: number) => {
      const gap = ahead - goal, e = wrap(h0 - I.heading), v = clamp(gap * 3, -pace, pace);
      return {speed: Math.abs(e) < .5 ? v : 0, turn: clamp(e * 2, -.6, .6)};
    };
    const stance = (kind: 'alert' | 'rest' | 'walk', more: Partial<LizardBrain['poseGoal']>) => {brain.posePreset(kind); Object.assign(brain.poseGoal, more);};
    const tall = () => stance('alert', {clearance: .62, chestLift: .75, headPitch: .10, breath: 1.3});
    switch (this.phase) {
      case 'glance': {
        stance('alert', {chestLift: 1.2});
        // Another one, so suddenly: the beard darkens a little before it knows more. The back of the thing is only a board.
        if (!this.met && this.answer === 'threat') {w.flare = there ? .35 : 0; w.dark = there ? .5 : 0;}
        if (this.t < this.wait) return still;
        const far = this.answer === 'yield' ? SHY : LOOK;
        if (there && ahead > .15 && ahead < far + .03 && Math.abs(along) < .12) {this.enter('size', between(1, 2)); return still;}
        this.side = this.place(I.x, I.z)[1] > 0 ? 1 : -1;
        const to = this.stand(brain, far);
        if (to && brain.goTo(to[0], to[1], 'display', this.answer === 'yield' ? .14 : .20)) {
          this.enter('come'); brain.status = this.answer === 'yield' ? 'Creeping nearer' : 'Going to see the other dragon';
          return still;
        }
        // No way there from where it is: from somewhere else there may be one.
        if (++this.tries > 3) this.weary = 1;
        this.give(brain, 'Watching');
        return still;
      }
      case 'size': {
        // Square on, chest up, quite still: what is that?
        brain.status = 'Eyeing its own image'; this.met = true;
        stance('alert', {chestLift: this.answer === 'yield' ? .5 : 1.25});
        const off = Math.abs(wrap(h0 - I.heading)), turn = this.t < (off > 1.2 ? 9 : 4) ? this.turnTo(brain, h0, .3) : 0;
        if (turn) {this.wait = Math.max(this.wait, this.t + .7); return {speed: 0, turn};}
        // It cannot get round to the glass here: nothing to threaten where it looks.
        if (off > 1.2) {this.met = false; if (++this.tries > 3) this.weary = 1; this.give(brain, 'Watching'); return still;}
        if (this.answer === 'threat') {w.flare = .35; w.dark = .3;}
        if (this.t < this.wait) return still;
        if (this.answer === 'yield') {this.side = this.freeSide(brain, h0); this.waves = 1 + Math.floor(Math.random() * 2.6); this.left = 0; this.enter('cower', between(.8, 1.6)); return still;}
        this.aim(brain, h0);
        return still;
      }
      case 'place': {
        // Round to show it a flank. Drawn up as it turns, the beard on its way out.
        tall(); brain.status = 'Showing its side'; w.flare = 1; w.dark = 1; w.flat = .75;
        const turn = this.t < 5 ? this.turnTo(brain, h0 + this.side * this.angle, .10) : 0; this.turned = !turn;
        // Too near to turn, it makes way at the same time.
        const out = clamp((NEAR - .015 - ahead) * 3, 0, .035), e = wrap(h0 - I.heading);
        brain.lateralRequest = turn ? out * Math.sin(e) : 0;
        if (turn) {this.wait = this.t + .35; return {speed: -out * Math.cos(e), turn};}
        w.lean = this.side * .13 * Math.sin(Math.min(this.angle, Math.PI / 2));
        // It bobs on four planted paws, or not at all.
        if (this.t < this.wait || this.firm < .3 && this.t < 8) return still;
        if (this.firm < .3) {this.enter('hold', 1); return still;}
        this.run = bobRun(clamp(.35 + .65 * (1 - this.weary) * between(.6, 1), 0, 1)); this.enter('bob');
        return still;
      }
      case 'bob': {
        tall(); brain.status = 'Bobbing at its own image'; w.flare = 1; w.dark = 1; w.flat = .9;
        const up = bobAt(this.run, this.t);
        if (up !== null) {I.bob = up; return still;}
        I.bob = 0;
        this.enter('hold', between(1.6, 4.2));
        return still;
      }
      case 'hold': {
        // Stands there swollen, waiting for the other to give in. It never does.
        tall(); brain.status = 'Facing down its own image';
        if (this.t < this.wait) return still;
        if (this.more > 0 && this.firm < .3 && this.t < this.wait + 3) return still;
        if (this.more-- > 0 && this.firm >= .3) {this.run = bobRun(clamp(.8 - this.weary * .6, .1, 1)); this.enter('bob'); return still;}
        this.bouts++; this.weary = Math.min(1.2, this.weary + TIRES * between(.85, 1.2));
        if (this.weary > WEARY) {this.enter('done', between(1.5, 3.5)); return still;}
        // Now and then it has to know: up to the glass, a push or a lick.
        if (Math.random() < .55 && Math.abs(along) < this.glass.width / 2 - .02) {this.enter('close'); w.lean = 0; w.flat = .3;}
        else this.aim(brain, h0);
        return still;
      }
      case 'close': {
        brain.status = 'Going up to the glass'; stance('alert', {chestLift: 1}); w.lean = 0; w.flare = .7;
        const turn = this.t < 5 ? this.turnTo(brain, h0, .22) : 0;
        if (turn) return {speed: 0, turn};
        const [snout] = this.place(rig.snout.x, rig.snout.z);
        // The nose does not get there where there is no footing: it leaves it at that.
        if (snout < .010 || this.t > 9) {
          this.lick = 1 + Math.floor(Math.random() * 3); this.pushes = Math.random() < .55 ? 1 + Math.floor(Math.random() * 2) : 0;
          if (snout > .03) this.enter('back'); else this.enter('touch', .35);
          return still;
        }
        return {speed: clamp((snout - .004) * 2.5, .012, .06), turn: clamp(wrap(h0 - I.heading) * 2, -.5, .5)};
      }
      case 'touch': {
        stance('alert', {chestLift: 1});
        const t = this.t - this.wait;
        if (t < 0) return still;
        if (this.pushes > 0) {
          // A short shove with the snout: the glass does not give.
          brain.status = 'Pushing at the glass';
          const s = Math.min(1, t / .55); I.lunge = Math.max(I.lunge, .5 * Math.sin(Math.PI * s));
          if (s >= 1) {this.pushes--; this.enter('touch', between(.3, .8));}
        } else if (this.lick > 0) {
          brain.status = 'Tasting the glass';
          const s = Math.min(1, t / .42); I.tongue = Math.max(I.tongue, Math.sin(Math.PI * s) * .75); I.jaw = Math.max(I.jaw, I.tongue * .15);
          if (s >= 1) {this.lick--; this.enter('touch', between(.35, 1.1));}
        } else this.enter('back');
        return still;
      }
      case 'back': {
        brain.status = 'Backing off a little'; brain.posePreset('walk'); w.flare = .8;
        if (ahead > NEAR || this.t > 5) {if (this.bouts > 1 && Math.random() < .35) this.enter('done', between(1.5, 3)); else this.aim(brain, h0); return still;}
        return shift(NEAR + .02, .05);
      }
      case 'cower': {
        // Low, half turned away, one arm going slowly round: I am small, let me be.
        brain.status = rig.digging?.kind === 'wave' ? 'Waving at its own image' : 'Making itself small before its own image'; w.flare = w.dark = 0; w.flat = .25; w.lean = 0;
        stance('rest', {clearance: .16, chestLift: .55, headPitch: -.03});
        const turn = this.t < 3.5 ? this.turnTo(brain, h0 + this.side * .55, .15) : 0;
        if (turn) {this.wait = this.t + .5; return {speed: 0, turn};}
        const d = rig.digging; this.waving = d?.kind === 'wave';
        if (d?.kind === 'wave') {
          // The arm on the far side would be hidden from the other: it is the near one that waves.
          I.wave = d.stroke > this.waves || d.stroke === this.waves && d.phase > .5 ? 0 : 1; 
          // It has waved once the hand has really been up.
          if (d.stroke > 1 || d.phase > .4 && d.phase < 1) this.left = 1;
          this.wait = this.t + (this.left ? between(3, 5.5) : .6);
          return still;
        }
        if (this.t < this.wait) return still;
        if (this.left && this.more-- <= 0 || this.t > 24) {
          this.left = 0; this.bouts++; this.weary = Math.min(1.2, this.weary + TIRES * 1.15);
          if (this.weary > WEARY || this.bouts > 1 && Math.random() < .3) this.enter('done', between(1, 2.5));
          // The other one has only waved back: perhaps it is not so big after all.
          else if (Math.random() < .5) {this.answer = 'threat'; this.enter('size', between(.8, 1.6));}
          else {this.waves = 1 + Math.floor(Math.random() * 2); this.enter('cower', between(1.5, 4));}
          return still;
        }
        I.waveSide = this.side > 0 ? 1 : -1; I.wave = 1; this.waving = true;
        return still;
      }
      default: {
        // It has lost interest: looks elsewhere, sinks down, walks off.
        brain.status = 'Losing interest'; brain.posePreset('alert'); Object.assign(w, {flare: 0, dark: 0, flat: 0, lean: 0});
        const away = I.heading - Math.sign(wrap(h0 - I.heading) || 1) * .7;
        brain.lookPoint.set(I.x + Math.cos(away), rig.snout.y, I.z - Math.sin(away));
        if (this.t < this.wait) return still;
        this.weary = Math.max(this.weary, 1); this.bouts = Math.max(this.bouts, 1); this.give(brain, 'Watching'); if (brain.stroll()) brain.status = 'Walking off';
        return still;
      }
    }
  }

  /** The next bout: which flank, how far round, and how many runs of bobs. */
  private aim(brain: LizardBrain, h0: number) {
    this.side = this.freeSide(brain, h0); this.angle = this.bouts ? between(.95, 1.3) : between(.75, 1.15);
    this.more = Math.random() < .45 ? 1 : 0; this.enter('place', .3);
  }
  /** The way round that is shorter, unless its body and tail would not lie clear there. */
  private freeSide(brain: LizardBrain, h0: number): -1 | 1 {
    const I = brain.rig.inputs, e = wrap(I.heading - h0), [, along] = this.place(I.x, I.z);
    const cost = (side: -1 | 1) => {
      const h = h0 + side * 1.2, c = Math.cos(h), s = Math.sin(h);
      let bad = Math.abs(wrap(h - I.heading)) * .3 + (Math.sign(e) === side ? 0 : .1) + Math.abs(along - side * ASIDE) * 9;
      for (const a of [.12, .06, -.06, -.12]) if (!brain.nav.walkable(I.x + c * a, I.z - s * a)) bad += 1;
      return bad;
    };
    return cost(1) <= cost(-1) ? 1 : -1;
  }
}
