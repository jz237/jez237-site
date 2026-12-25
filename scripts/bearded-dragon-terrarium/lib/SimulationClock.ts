/** Stable simulation cadence; a suspended tab never tries to catch up in one jump. */
export class SimulationClock {
  private remainder = 0;
  /** Whole steps there was no time for yet, in seconds. */
  private owed = 0;
  private behind = false;
  readonly step = 1 / 60;
  constructor(readonly rate=1) {}
  /** How far the display is between the last two steps. */
  get alpha() {return Math.min(1,this.remainder/this.step);}
  advance(elapsed: number, update: (dt: number) => void, canContinue=()=>true) {
    if (!Number.isFinite(elapsed) || elapsed <= 0) return;
    // Keep elapsed time through ordinary rendering hitches. Limit the work per
    // frame and carry its remainder instead of silently slowing the animal.
    // A suspended tab starts fresh rather than replaying minutes in one jump.
    const due = (elapsed > .25 ? .05 : elapsed)*this.rate;
    // Late steps are made up a quarter faster than life, not in a rush, and
    // only once there is time for more than what is due anyway.
    const repaid = this.behind ? 0 : Math.min(this.owed, due*.25);
    this.owed -= repaid; this.remainder += due + repaid;
    let count = 0;
    while (this.remainder + 1e-10 >= this.step && (count===0 || canContinue())) {
      update(this.step); this.remainder -= this.step; count++;
    }
    // What is left over is owed. The display keeps its place between two steps
    // and so moves on evenly; a device that is always too slow stays in debt
    // for a moment only, instead of racing through it once the work gets easier.
    const late = Math.floor((this.remainder + 1e-10)/this.step)*this.step;
    this.behind = late > 0;
    this.owed = Math.min(.25*this.rate, this.owed + late);
    this.remainder = Math.max(0, this.remainder - late);
  }
}
