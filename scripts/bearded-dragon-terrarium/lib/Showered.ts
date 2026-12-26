import type {LizardBrain} from './LizardBrain';

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/**
 * A bearded dragon in fine spray: a moment late it shuts its eyes and lifts its
 * head into it, keeps still while it lasts, then licks what has gathered on its
 * snout and drinks that. One that is not used to it, or has had enough, walks out.
 */
export class Showered {
  still = true;
  phase: 'wait' | 'under' | 'lick' | 'done' = 'wait';
  /** How much it has caught lately; it forgets within a minute. */
  had: number;
  private t = 0;
  private dry = 0;
  private late: number;
  private licks: number;
  private lapsed = 0;

  /** `patience`: how much it puts up with; `where` is what is being sprayed. */
  constructor(private brain: LizardBrain, random: () => number, private patience: number, had: number, readonly onLeave: (enough: boolean) => void) {
    this.had = had; this.late = .25 + .4 * random(); this.licks = 4 + Math.floor(random() * 5);
  }
  caught(share: number) {this.had += share; this.dry = 0; if (this.phase === 'lick') {this.phase = 'under'; this.t = .5;}}

  step(dt: number): {speed: number; turn: number} {
    const {brain} = this, I = brain.rig.inputs, stop = {speed: 0, turn: 0};
    this.t += dt; this.dry += dt;
    brain['posePreset']('rest'); const pose = brain['poseGoal']; brain['status'] = 'In the spray';
    if (this.phase === 'wait') {if (this.t > this.late) {this.phase = 'under'; this.t = 0;} return stop;}
    if (this.phase === 'under') {
      I.look = null;
      // Eyes shut at once, the head up more slowly; now and then it opens one side a crack.
      const up = clamp((this.t - .25) / 1.1, 0, 1); pose.lid = this.t % 3.7 > 3.3 ? .45 : 0; const lift = up * up * (3 - 2 * up); pose.headPitch = .02 + .38 * lift; pose.chestLift = .45 + .95 * lift;
      if (this.had > this.patience) {this.onLeave(true); this.phase = 'done'; return stop;}
      if (this.dry > .9 + .5 * this.late) {this.phase = 'lick'; this.t = 0;}
      return stop;
    }
    if (this.phase === 'lick') {
      brain['status'] = 'Licking the drops off its snout'; I.look = null;
      const u = this.t / .72, k = Math.floor(u), ph = u - k;
      pose.lid = clamp(.25 + this.t * .3, 0, .85); pose.chestLift = 1.1; pose.headPitch = .26 - .14 * clamp(this.t / 3, 0, 1);
      // The tongue comes out and round the lips, and the jaws close on what it brings in.
      if (ph < .5) {I.tongue = Math.max(I.tongue, Math.sin(ph / .5 * Math.PI) * (.55 + .3 * (k % 2))); I.jaw = Math.max(I.jaw, I.tongue * .2);}
      if (k > this.lapsed) {this.lapsed = k; brain.needs.drink(.012); brain.onSip?.(brain.rig.mouth);}
      if (k >= this.licks) {this.phase = 'done'; this.onLeave(false);}
      return stop;
    }
    if (brain.act === 'water') brain['setMode']('idle', 'Watching');
    return stop;
  }
}
