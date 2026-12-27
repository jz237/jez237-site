/** A piece of what was heard: both sides in turn, 16 bits, from this sample of the audio clock on. */
export interface Heard {from: number; data: Int16Array}
/** At the moment `t` (ms, the pictures' clock) the audio clock stood at `c` (s). */
export interface Mark {t: number; c: number}
/** Where the audio clock stood still for longer than this (ms), a new stretch begins: the sound was off, or the page hidden. */
const HALT = 90;

/**
 * Lays what was heard beside the pictures from `start` to `end` (ms). The audio
 * clock moves in jumps of its own and stands still while the sound is off, so
 * each stretch in which it ran is placed as a whole, by the middle of all that
 * was read off it: nothing is stretched, cut or doubled inside one. Where nothing was
 * heard it is silent; null if that is everywhere.
 */
export function layOut(heard: readonly Heard[], marks: readonly Mark[], rate: number, start: number, end: number): Float32Array[] | null {
  interface Stretch {from: number; to: number; lags: number[]}
  const stretches: Stretch[] = [];
  let now: Stretch | undefined, high = 0;
  for (const {t, c} of marks) {
    const lag = t - c * 1000;
    // (A reading is at most one jump behind; against the first few, not the last one, or a slow halt would creep in.)
    if (!now || Math.abs(lag - high) > HALT) {stretches.push(now = {from: c, to: c, lags: []}); high = lag;}
    now.to = c; now.lags.push(lag);
  }
  const length = Math.round((end - start) * rate / 1000), out = [new Float32Array(length), new Float32Array(length)];
  let any = false;
  // A stretch of a few readings is the clock standing still.
  const sure = stretches.filter(s => s.lags.length > 5 && s.to > s.from);
  const places = sure.map(s => {const l = s.lags.sort((a, b) => a - b); return Math.round((l[l.length >> 1] - start) * rate / 1000);});
  for (const {from, data} of heard) {
    const c = from / rate;
    // Its own stretch: the last one that had begun by then.
    let i = sure.length - 1; while (i > 0 && sure[i].from > c + .02) i--;
    if (i < 0 || c > sure[i].to + .25) continue;
    const at = from + places[i];
    for (let k = Math.max(0, -at), n = Math.min(data.length / 2, length - at); k < n; k++) {out[0][at + k] = data[2 * k] / 32768; out[1][at + k] = data[2 * k + 1] / 32768; any = true;}
  }
  return any ? out : null;
}
