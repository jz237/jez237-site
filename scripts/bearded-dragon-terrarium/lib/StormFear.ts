import * as THREE from 'three';
import type {LizardBrain} from './LizardBrain';
import type {Animal, Strike} from './StormCourse';
import {HIDE, LEDGE} from './Layout';
import {DEN, DEN_GATE} from './LizardBrain';

const {clamp} = THREE.MathUtils;
/** How it says what it does. */
const SAYS = {look: 'Watching the sky', far: 'Listening to the thunder', run: 'Running for its hide', door: 'Looking back at the storm', in: 'Hiding from the storm', flinch: 'Flinching at the thunder', flat: 'Pressing itself flat',
  calm: 'Lying low until it has passed', woken: 'Woken by the thunder', out: 'Coming out to see', after: 'Looking about after the storm'};

/**
 * What a thunderstorm does to the dragon. It sees a flash a moment after it is
 * there and hears the thunder when that arrives. At the first far light it
 * freezes, head high, with one eye on the sky; when a fork strikes it runs for
 * its hide, stops once before the door to look back, and is in at the next
 * blow. Inside it lies low and flinches. Afterwards it backs out, looks about
 * for a while and goes back to its warm place. Who has just been through a storm
 * or trusts the visitor takes it more calmly.
 *
 * It only says what is wanted; the brain walks, in its own way, and what it
 * cannot leave off at once (a mouthful, a climb) is finished first.
 */
export class StormFear {
  /** 0..1: how much it minds. */
  readonly mind: number;
  /** The storm is going: it may come out as soon as it dares to. */
  private clear = false; private clearT = 0; private dares: number;
  private stage: 'aware' | 'flee' | 'hide' | 'out' | 'look' | null = null;
  private t = 0; private waits = 0; private vain = 0; private lookUntil = 0; private frozen = 0;
  private cower = 0; private cowerAt = Infinity; private cowerBy = 0;
  private door: 'ahead' | 'there' | 'done' = 'ahead'; private doorT = 0;
  private due: {in: number; near: number; heard: boolean}[] = [];
  private at = new THREE.Vector3(0, .5, -.6);
  private gaze = new THREE.Vector3(); private gazeAt = 0;
  private said = '';

  /** `used`: 0 it has never known one, 1 it has just been through the last. */
  constructor(private brain: LizardBrain, used: number, private rnd: () => number = Math.random) {
    this.mind = clamp(1.06 - .30 * brain.trust - .45 * used, .35, 1); this.dares = this.between(2.5, 4.5) * (.5 + this.mind);
  }

  private between(a: number, b: number) {return a + (b - a) * this.rnd();}

  /** It is in the sky now, at `p`. */
  sees(p: THREE.Vector3, s: Strike) {this.at.copy(p); this.due.push({in: this.between(.14, .30) + (this.stage ? 0 : .15), near: s.near, heard: false});}
  hears(s: Strike) {this.due.push({in: this.between(.06, .12), near: s.near, heard: true});}
  passes() {this.clear = true;}
  /** Nothing of it is left. */
  get over() {return this.clear && !this.stage;}
  /** It is taken up with the storm: neither the visitor nor an itch counts now. */
  get rules() {return this.stage === 'flee' || this.stage === 'hide' || this.stage === 'out' || this.t < this.frozen;}
  get dread() {return this.clear ? 0 : this.stage === 'flee' || this.stage === 'hide' ? .9 * this.mind : this.stage ? .38 : 0;}
  get animal(): Animal {const {mode} = this.brain as unknown as {mode: string}; return {busy: ['held', 'hand', 'water'].includes(mode), atDoor: this.door === 'there' && this.doorT > .5, sheltered: this.stage === 'hide' && mode === 'shelter' && this.brain['modeT'] > .6};}

  private say(text: string) {this.brain.status = this.said = text;}
  /** Nothing holds it: it can leave off what it does and go. */
  private get free() {
    const b = this.brain, {rig} = b, mode: string = b['mode'];
    if (['held', 'hand', 'water'].includes(mode) || b['prey']?.caught || b.dish?.inJaws || b.act === 'hunt:strike' || rig.needsRecovery) return false;
    return !rig.traversing || rig.canRedirect || this.waits > 5;
  }

  /** Before it decides what to do next. */
  before(dt: number) {
    const b = this.brain, mode: string = b['mode'];
    this.t += dt;
    for (const d of this.due) if ((d.in -= dt) <= 0) this.feels(d.near, d.heard);
    this.due = this.due.filter(d => d.in > 0);
    if (this.clear) {this.clearT += dt; if (this.stage === 'aware' && this.t > this.frozen) this.stage = null; if (this.stage === 'flee' && mode !== 'shelter' && mode !== 'travel') {this.stage = null; b.lull();}}
    if (this.stage === 'flee') this.flee(dt, mode);
    else if (this.stage === 'hide') {
      if (mode !== 'shelter') {this.stage = 'flee'; this.waits = 0;} // (something took it out again)
      else if (this.clear && this.clearT > this.dares && b['modeT'] > 2.5) this.comeOut();
    } else if (this.stage === 'out' || this.stage === 'look') this.venture(mode);
  }

  private feels(near: number, heard: boolean) {
    const b = this.brain, {mind} = this, mode: string = b['mode'], much = near * mind;
    b.stress = Math.min(1, b.stress + (heard ? .12 + .32 * near : .10 + .25 * near) * mind);
    if (mode === 'held') return;
    if (this.stage === 'hide' || mode === 'sleep' || b['inDen']) {
      // In its refuge it presses itself down and shuts its eyes; asleep it is only woken by a near one.
      if (much > .25) {this.cowerAt = 0; this.cowerBy = Math.max(this.cowerBy * (this.cower > .1 ? 1 : 0), clamp(much * (heard ? 1.15 : .8), 0, 1)); if (heard) this.say(SAYS.flinch);}
      // (Where it has no roof over it, it gets up and runs for one.)
      if (mode === 'sleep' && near > .6 && heard) {if (b['inDen']) {b.takeCover(); this.stage = 'hide';} else {b.lull(); this.stage = 'flee'; this.waits = this.vain = 0;} this.say(SAYS.woken); return;}
      // (Awake in there it has only listened to the far ones: from the first fork on it stays in.)
      if ((!this.stage || this.stage === 'aware') && !this.clear && mode !== 'sleep') this.stage = near > .3 ? 'flee' : 'aware';
      return;
    }
    if (mode === 'sleep') return;
    if (this.door === 'there' && near > .5) {this.door = 'done'; this.cowerAt = 0; this.cowerBy = .5; return;}
    if (this.stage === 'flee') {if (near > .6) {this.cowerAt = 0; this.cowerBy = .35;} return;}
    if (this.clear) return;
    if (near > .3) {this.stage = 'flee'; this.waits = this.vain = 0; if (this.t > this.frozen) this.freeze(.3); else this.frozen = Math.min(this.frozen, this.t + .3); return;}
    // Far off yet: it stops in the middle of what it was doing and looks.
    this.stage ??= 'aware'; this.freeze(this.between(3.2, 5) * (.6 + .5 * mind));
  }
  private freeze(seconds: number) {
    const b = this.brain;
    this.frozen = this.t + seconds; this.lookUntil = this.t + seconds; this.gazeAt = 0;
    if (b['mode'] === 'travel') b.halt(seconds); else if (this.free && ['idle', 'bask', 'dig', 'petted', 'display', 'soak', 'drink'].includes(b['mode'])) b.lull(SAYS.look, seconds + this.between(3, 6));
  }

  private flee(dt: number, mode: string) {
    const b = this.brain, I = b.rig.inputs;
    if (mode === 'shelter') {this.stage = 'hide'; this.door = 'done'; return;}
    if (!b.sheltering) {
      if (this.t < this.frozen && this.waits === 0) return;
      this.waits += dt;
      if (!this.free || (this.vain -= dt) > 0) return;
      if (b['inDen']) {b.takeCover(); return;}
      // (If there is no way in just now it lies flat where it is, and tries again.)
      if (b.seekShelter(this.mind > .55)) {this.say(SAYS.run); this.waits = 0; this.door = this.door === 'done' ? 'done' : 'ahead';} else {this.vain = 1.2; this.say(SAYS.flat);}
      return;
    }
    // Before the door it stops and looks back, as they do: the next blow sends it in.
    const far = Math.hypot(I.x - DEN_GATE.x, I.z - DEN_GATE.z), open = b['caveApproach'] && !b['caveEntering'] && !b.rig.traversing && b['retreatT'] <= 0 && !b['pivotRecovery'];
    if (this.door === 'ahead' && open && far < .13 && far > .05 && !this.clear) {this.door = 'there'; this.doorT = 0;}
    if (this.door === 'there') {
      this.doorT += dt; if (this.doorT > 5 || !open) this.door = 'done';
      b['pauseT'] = this.door === 'there' ? .2 : Math.min(b['pauseT'], .01);
    } else if (this.door === 'done' && b['pauseT'] > .01) b['pauseT'] = .01;
  }

  private comeOut() {
    const b = this.brain;
    if (b.night) {this.stage = null; b.lull(); return;}
    for (const [dx, dz] of [[-.17, .36], [.02, .40], [-.10, .44], [.10, .36]]) {
      const p = b.nav.nearestWalkable(HIDE.x + dx * Math.sign(HIDE.x - LEDGE.x || 1), HIDE.z + dz, b.nav.mainRegion);
      if (p && b.goTo(p[0], p[1], 'idle', .10)) {b['faceHeading'] = Math.atan2(-(HIDE.z + .9 - p[1]), LEDGE.x - p[0]); this.stage = 'out'; this.t = this.frozen = 0; this.say(SAYS.out); return;}
    }
    this.stage = null; b.lull();
  }
  /** Out on the sand: head high, long looks to all sides, the tongue out now and then. Then back to the warm place, if it is not called to something else. */
  private venture(mode: string) {
    const b = this.brain;
    if (this.stage === 'out') {
      if (mode === 'idle') {this.stage = 'look'; this.t = 0; b.lull(SAYS.after, 12); b.lookFor(9); this.lookUntil = 0; this.gazeAt = 1.2; return;}
      if (mode !== 'travel' || b.night) this.stage = null;
      return;
    }
    if (mode !== 'idle' || b.night) {this.stage = null; return;}
    if (this.t > 7.5 + 2 * this.mind) {this.stage = null; if (!b['meal'] && !b.needs.wantsGreens) b.goToBask();}
  }

  /** After it has decided: where it looks, and how it holds itself. */
  after(dt: number) {
    const b = this.brain, I = b.rig.inputs, mode: string = b['mode'];
    // What was said of it holds until the brain has something else to say.
    if (this.stage === 'hide' && mode === 'shelter') this.say(this.cower > .25 && this.said === SAYS.flinch ? SAYS.flinch : this.clear ? SAYS.calm : SAYS.in);
    else if (this.stage === 'flee' && b.sheltering) this.say(this.door === 'there' ? SAYS.door : SAYS.run);
    else if (this.stage === 'look' && mode === 'idle') this.say(SAYS.after);
    else if (this.stage === 'out' && mode === 'travel') this.say(SAYS.out);
    else if (this.t < this.frozen && mode === 'idle') this.say(SAYS.look);
    const looks = (this.t < this.lookUntil && (mode === 'idle' || mode === 'travel' && b['pauseT'] > .05)) || this.door === 'there';
    if (looks) {
      // Straight at it, then with one eye, in small jumps.
      if ((this.gazeAt -= dt) <= 0) {this.gaze.copy(this.at).add(new THREE.Vector3(this.between(-.16, .16), this.between(-.06, .03), 0)); this.gazeAt = this.between(.7, 1.9);}
      I.look = this.gaze;
      b.hold({clearance: .55, chestLift: 1.75, headPitch: .30, lid: 1, breath: 1.5});
    }
    if (this.stage === 'hide') b.hold({clearance: .02, chestLift: .15, headPitch: .02, lid: .92, breath: 1.5});
    if (this.stage === 'look' && mode === 'idle') {const beat = this.t % 2.9; if (this.t > 1.4 && beat < .34) I.tongue = Math.max(I.tongue, Math.sin(beat / .34 * Math.PI) * .6);}
    // Down in a tenth of a second, and up again slowly.
    if (this.cowerAt < .16) {this.cowerAt += dt; this.cower += (this.cowerBy - this.cower) * (1 - Math.exp(-dt / .045));} else this.cower *= Math.exp(-dt / .75);
    if (this.cower > .01 && mode !== 'held') {
      const k = this.cower, still = mode !== 'travel';
      if (still) {b.press(k); I.flatten = Math.max(I.flatten, .8 * k);}
      b.squint(k);
    }
  }
}
