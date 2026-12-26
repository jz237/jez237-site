// Picks a starting picture tier, then watches real frame times and trades resolution first, features second.
// Going up is slow and remembered; going down is quick. Tier changes need new shaders, so they wait until the race is over.
// Every reduction is a trial: if frames do not come faster it is taken back, and only what helped is remembered. Frames
// are judged against the display's own rhythm, so a 50 Hz television or a power saver at 30 a second is not called slow.
export function guess(gpu, info = {}) {
  const ua = navigator.userAgent, phone = /Android|iPhone|iPad|Mobile/i.test(ua) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform || '')) || (matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900);
  if (phone) return 1; const v = `${info.vendor || ''} ${info.architecture || ''} ${info.description || ''}`.toLowerCase(), cores = navigator.hardwareConcurrency || 4; if (!gpu) return 1; // WebGL2 builds the richer shaders several times slower, so high detail there is by choice only
  if (/swiftshader|basic render|llvmpipe/.test(v)) return 0; if (/intel/.test(v)) return /xe-?hpg|battlemage|xe2/.test(v) ? 2 : 1; if (/nvidia/.test(v)) return /maxwell|kepler|pascal/.test(v) ? 2 : 3; if (/amd/.test(v)) return /rdna-[234]/.test(v) && cores >= 12 ? 3 : 2; return 2;
}
const NORMAL = 1000 / 60, STEP = 1.07; // a step down has to win at least 7% to count
/** The display's own frame interval, from gaps between frames in which nothing was drawn. */
export function rhythm(gaps) { if (gaps.length < 8) return NORMAL; const g = [...gaps].sort((a, b) => a - b), low = g[Math.floor(g.length * 0.2)]; return g[Math.floor(g.length * 0.6)] < low * 1.12 && low >= 4 && low <= 50 ? low : NORMAL; }
/** The same from the frames of a busy page, which come one or more beats apart. Only a display slower than usual matters to
 *  the watching below, and it is one only if frames never came any faster. */
export function undertone(gaps) { const g = [...gaps].sort((a, b) => a - b), k = g.findIndex((x, i) => i + 4 < g.length && g[i + 4] < x * 1.06); return g.length >= 20 && k >= 0 && k < 2 && g[k] > NORMAL * 1.06 && g[k] <= 50 ? g[k + 2] : NORMAL; }
export class Adaptive {
  /** apply(level, scale) changes the stage; busy() is true while the tier must not change; pace is what rhythm() found */
  constructor({ level, scale = 1, max = 3, pace = NORMAL, apply, busy, save }) { Object.assign(this, { level, scale, max, pace, apply, busy, save }); this.auto = true; this.skip(3); this.good = 0; this.ceiling = max; this.trial = null; this.accept = 0; }
  skip(s = 1.5) { this.rest = s; this.sum = 0; this.gaps = []; }
  /** Forget anything under way: the player has chosen, or the stage is new. */
  reset() { this.trial = null; this.later = undefined; this.accept = this.good = 0; this.skip(3); }
  frame(ms) {
    if (!this.auto) return; if (this.rest > 0) { this.rest -= ms / 1000; return; } if (ms > 250) return; this.gaps.push(ms); this.sum += ms; if (this.sum < 2500) return;
    const g = this.gaps.sort((a, b) => a - b), n = g.length, avg = (this.avg = this.sum / n), low = g[Math.floor(n * 0.2)]; this.steady = g[Math.floor(n * 0.9)] < low * 1.12; this.sum = 0; this.gaps = [];
    if (low < this.pace * 0.92) { this.pace = Math.max(4, low); this.accept = 0; } // the display is quicker than thought, or quick again
    if (this.later !== undefined && !this.busy()) { this.take(); this.apply(this.level, this.scale); return; } const t = this.trial; if (t?.waiting) return;
    const aim = Math.max(NORMAL, this.pace), late = g.filter((x) => x > aim * 1.45).length / n, slow = avg > aim * 1.17 || late > 0.3;
    if (t) { if (!slow || t.last / avg >= STEP) this.keep(); else if (t.tier || ++t.misses >= 2) return this.undo(avg); }
    if (slow) { this.good = 0; if (avg > this.accept) this.down(avg); } else if (avg < aim * 1.055 && late < 0.04) { if (++this.good >= 6) { this.good = 0; this.up(); } } else this.good = 0;
  }
  go(level, scale) { this.level = level; this.scale = scale; this.skip(2); this.apply(level, scale); }
  /** The next step down. Pixels first; then a simpler tier, which has to wait while a race is on. */
  down(avg) {
    const t = (this.trial ||= { level: this.level, scale: this.scale, misses: 0 }), race = this.busy(), cut = this.scale > 0.72 ? Math.max(0.7, this.scale - 0.15) : (race || !this.level) && this.scale > 0.56 ? this.scale - 0.12 : 0; t.last = avg;
    if (cut && !(avg > 40 && this.level > 1 && !race)) { if (cut < 0.69 && this.level) { this.later = this.level - 1; this.sharp = 1; } return this.go(this.level, cut); }
    if (!this.level) { this.trial = null; return; } t.tier = true; if (race) { t.waiting = true; this.later = this.level - 1; this.sharp = 1; } else this.go(this.level - 1, 0.85);
  }
  /** The last step helped: remember it. */
  keep() { const t = this.trial; this.trial = null; if (t.tier) this.ceiling = this.level; if (this.later === undefined) this.save?.(this.level, this.scale); else this.save?.(this.later, 1); }
  /** It did not. Fewer pixels were no use, so give them back and try a simpler tier; if that fails too, or frames come like
   *  clockwork, it is the display that sets the pace: put everything back as it was and live with it. */
  undo(avg) {
    const t = this.trial, race = this.busy(); if (!t.tier && !this.steady && t.level) { Object.assign(t, { tier: true, flat: true, last: avg }); if (!race) return this.go(t.level - 1, t.scale); t.waiting = true; this.later = t.level - 1; this.sharp = t.scale; return this.go(t.level, t.scale); }
    this.trial = null; this.accept = avg * 1.25; if (this.steady) this.pace = avg; if (race && this.level !== t.level) { this.later = t.level; this.sharp = t.scale; } else this.go(t.level, t.scale);
  }
  /** Takes the tier that has been waiting; the caller then changes the picture to this.level and this.scale. */
  take() {
    const l = this.later, t = this.trial, drop = l < this.level; this.later = undefined; this.trial = t?.flat && drop ? { ...t, waiting: false } : null; this.level = l; this.scale = this.sharp; this.skip(3); if (drop && !this.trial) { this.ceiling = l; this.save?.(l, this.scale); }
  }
  up() { const at = this.level + '@' + this.scale; if (this.scale < 0.99) { if (this.lastUp === at) return; this.lastUp = at; this.go(this.level, Math.min(1, this.scale + 0.15)); this.save?.(this.level, this.scale); } else if (this.level < Math.min(this.max, this.ceiling) && !this.busy()) { this.go(this.level + 1, 0.85); this.save?.(this.level, this.scale); } }
}
