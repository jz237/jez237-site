import {Kept} from './Kept';

/** From this level on it is … */
export const STAGES = [[0, 'Wary'], [.25, 'Curious'], [.55, 'At ease'], [.85, 'Trusting']] as const;
/** What each kindness or fright is worth, and for how long (s) the same thing counts no more. */
const WORTH = {
  /** Something the visitor dropped in was eaten. (It is full after some six of them: greens and strokes do the rest, see README.) */
  fed: [.09, 0], berry: [.05, 0], greens: [.06, 60], stroked: [.03, 20], bath: [.05, 60], held: [.06, 45],
  tapped: [-.02, 0], pestered: [-.06, 4], startled: [-.03, 3], grabbed: [-.05, 5],
} as const satisfies Record<string, readonly [number, number]>;
/** Left alone it forgets a little (per day). */
const FADE = .02, DAY = 864e5;
const clamp = (x: number) => Math.min(1, Math.max(0, x));

/**
 * How far the dragon trusts this visitor, from 0 to 1. It starts out wary, grows
 * with every meal and falls with frights, and is remembered in this browser only.
 */
export class Trust {
  level = .1;
  /** It has just become more or less trusting by a whole stage. */
  onStage?: (stage: string, better: boolean) => void;
  private last = new Map<string, number>();
  private saving?: ReturnType<typeof setTimeout>;
  private kept: Kept<{level: number; at: number}>;
  /** When what it goes by was kept. */
  private at = NaN;

  /** `now` in ms; with a `store` of null nothing is remembered. */
  constructor(store?: Storage | null, private now = () => Date.now()) {
    this.kept = new Kept('trust', store); this.recall(); this.kept.elsewhere(() => this.recall());
  }
  /** What is remembered; also if it is another window that has just met the dragon. */
  private recall() {
    const kept = this.saving ? null : this.kept.read(k => Number.isFinite(k.level) && Number.isFinite(k.at));
    if (kept && kept.at !== this.at) {this.at = kept.at; this.level = clamp(clamp(kept.level) - Math.max(0, this.now() - kept.at) / DAY * FADE);}
  }

  get stage(): string {return this.stageAt(this.level);}
  private stageAt(level: number) {return STAGES.filter(([from]) => level >= from - 1e-9).at(-1)![1];}

  /** A wary one ducks from a hand; from here on it lets itself be stroked (see Attention.stroked). */
  get strokes() {return this.level > .33;}

  /** Something happened between them. */
  feel(what: keyof typeof WORTH) {
    const [worth, again] = WORTH[what], now = this.now();
    if (now - (this.last.get(what) ?? -Infinity) < again * 1000) return;
    this.last.set(what, now); this.recall();
    const was = this.stage; this.level = clamp(this.level + worth);
    if (this.stage !== was) this.onStage?.(this.stage, worth > 0);
    if (!this.saving) this.saving = setTimeout(() => {this.saving = undefined; this.save();}, 800);
  }
  save() {this.at = this.now(); this.kept.write({level: Math.round(this.level * 1e4) / 1e4, at: this.at});}
}
