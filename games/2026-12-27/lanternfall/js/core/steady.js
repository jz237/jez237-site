// An even flight: how often the screen can show a picture, on which of its beats we draw, how long a step of the game is, and how sharp the picture may be while that holds.
// Nothing here knows of three.js or of the page, so it can be run against made-up machines (scripts/lanternfall/steady-sim.mjs).
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ORDER = ['low', 'medium', 'high', 'ultra'], mid = a => a.sort((x, y) => x - y)[a.length >> 1];
export const whole = d => d > .965 ? 1 : d; // two points in a hundred off the side are nothing to the card, but the picture is no longer one point for one: so on the way up the last step goes all the way
// What a frame costs against the same frame on high at full size (its own size counted in): from pictures drawn in software, so only a first guess, put right by what is measured
export const WEIGHT = { low: .30, medium: .50, high: 1, ultra: 1.5 };
export class Beat {
  constructor() { this.T = 1 / 60; this.debt = this.lean = 0; this.ring = []; this.anew = this.known = false; } // known: it has been heard, and is not only a guess
  // It may be another screen from here on: what is heard next is believed, slower or not, but slower only down to 60. True when a slower beat was taken on
  forget() { this.ring.length = 0; this.anew = true; }
  // Every call of requestAnimationFrame, drawn or not. A quicker beat is believed at once. A slower one is not: it may be our own doing, so it is only taken on when a look at the card has shown that it is the screen's (Steady: a laptop on its battery goes to 30)
  hear(raw) {
    if (!(raw >= .002 && raw <= .2)) return; const R = this.ring; R.push(raw); if (R.length < 48) return; const s = R.splice(0).sort((a, b) => a - b), q = s[4], near = s.filter(v => v < q * 1.12 + .0011) /* a clock of whole milliseconds says 8, 8, 9 */, t = near.reduce((a, b) => a + b, 0) / near.length;
    if (near.length < 8) return; this.known = true; const slow = this.anew && t > this.T * 1.07 && this.T < 1 / 61; this.anew = false; if (slow) { this.T = Math.min(t, 1 / 60); return true; } if (t < this.T * .93) this.T = t; else if (t < this.T * 1.07) this.T += (t - this.T) * .25;
  }
  // The clock says 15.9, 17.4, 16.8; the screen shows a picture every 16.67. So a step is a whole number of beats, and what was left out is owed (debt) and paid back in crumbs, always, a tenth of it at a time: the two clocks never drift apart, whatever the beat was taken for. A screen that waits for us (variable refresh) has no beat of its own: there the clock leans to one side, and it is taken at its word
  even(raw) {
    const T = this.T, k = Math.max(1, Math.round(raw / T)), e = raw - k * T; if (!(k < 5)) return raw; this.lean += (e - this.lean) * .05; if (Math.abs(this.lean) > T * .06 || Math.abs(e) > Math.min(.0042, T * .32)) return raw;
    this.debt += e; const pay = clamp(this.debt * .1, -.08 * T, .08 * T); this.debt -= pay; return k * T + pay;
  }
}
// host: { quality, dyn, set(quality, dyn), weight(quality) cost of a frame there against high at full size }
// limit: pictures a second at most (0: as the screen). full: every beat of the screen, if need be with a poorer picture. most: the best quality it may climb to
// ask: true while the page should say when the card was done with a picture: done(ms). Where a picture is late, that tells a slow card from a slow screen
export class Steady {
  constructor(beat, host) { this.beat = beat; this.host = host; this.every = 1; this.limit = 0; this.auto = true; this.full = false; this.most = 'high'; this.kind = ''; this.wait = 10; this.rare = 20; this.want = 0; this.hold = 4; this.wall = this.walls = 0; this.home = null; this.held = this.passed = 0; this.shy = this.top = 0; this.back = 20; this.heat = 1; this.cool = null; this.begin(); this.perch = null; }
  // From here on it is judged afresh, and not before s seconds have gone by
  rest(s = 1) { this.n = this.late = this.sum = this.poor = this.slow = this.lag = 0; this.gpu = []; this.D = []; this.W = []; this.ask = false; this.still = s; }
  // Beats between two pictures: never faster than the limit asks, but a limit of 60 on a screen of 75 leaves it alone (one in two would be 37)
  get least() { return this.limit ? Math.max(1, Math.floor(1.12 / (this.beat.T * this.limit))) : 1; }
  get few() { return this.least > 1 && this.goal > .024; } // the player wants about thirty
  get goal() { return Math.max(this.every, this.least) * this.beat.T; }
  // Seconds for a picture where beats are left out because it is too much otherwise, else 0. This is what is kept, and not the count of beats: every second one is 60 pictures a second on one screen and 30 on the next
  get pic() { return this.every > this.least ? this.goal : 0; }
  beats(s) { const T = this.beat.T; return Math.max(this.least, Math.min(Math.round(s / T), Math.floor(.036 / T))); }
  // Every call of the screen. Has its beat become another: as many pictures a second as before, not half
  hear(raw) { const B = this.beat, T = B.T, s = this.want || this.pic; B.hear(raw); if (Math.abs(B.T / T - 1) > .07) this.every = this.beats(s); }
  // A visit begins with what the last one had come to. How fast this screen is will only be known in a moment, so until something is decided here (mark) that time is what counts (want)
  recall(s) { this.every = this.beats(s); this.begin(); this.perch = { ...this.perch, pic: s }; this.want = s; }
  // Is this beat one to draw on? since: seconds since the last picture. Whatever is not a no is a yes: nobody knows how long it was (NaN: the first one, or the page was away), or the clock went backwards. And however wrong the clock is, after so many beats left out there is one again
  // (In the first half second of a visit that has something to go on with, a picture waits that time out: a busy card holds up the calls of a quick screen, and then it would never be known for one)
  due(since) { const B = this.beat; if (since >= 0 && since <= Math.max(this.goal - B.T * .4, B.known ? 0 : this.want * .9) && ++this.passed < 4 * Math.max(this.every, this.least)) return false; this.passed = 0; return true; }
  get flying() { return !!this.kind && this.kind !== 'title' && this.kind !== 'show'; }
  get floor() { return this.host.quality === 'low' ? .75 : .7; }
  done(ms) { if (this.D.length < 60) this.D.push(ms / 1000); }
  // A flight begins
  begin() { this.leap = this.trial = this.tries = null; this.ceil = 1; this.hold = 4; this.good = this.calm = this.wall = this.easy = 0; this.cool = null; this.mute = false; this.rest(1.5); this.mark(); this.perch = this.home; }
  // What it has settled on, trials left out, and for how long. sharp: the sharpness of the last half minute. perch: the same for flights alone, for the title may be another weight
  mark() { const h = this.host, l = this.leap || this.home && this.trial && { quality: this.home.quality, dyn: this.trial.from }, now = { quality: l?.quality || h.quality, dyn: l?.dyn ?? h.dyn, pic: l?.pic ?? this.pic }, b = this.base; this.home = now; this.want = 0; if (this.kind === 'fight') return; if (this.flying) this.perch = now; if (!b || b.quality !== now.quality || Math.abs(b.pic - now.pic) > .004) { this.base = now; this.held = 0; this.sharp = now.dyn; } }
  // One step up. The last goes all the way, but where the whole picture has just been too much, not again for a while (shy, seconds; three times as long each time): so long .96 is as far as it goes
  up(d) { this.put(d > .965 && this.shy > 0 ? .96 : whole(d)); }
  put(d) { this.host.set(this.host.quality, clamp(d, this.floor, 1)); this.rest(.25); this.mark(); }
  // Behind the loading screen: the last flight is where the next one goes on, whatever the title has done since
  resume() { const p = this.perch, h = this.host; if (!p) return; this.every = this.beats(p.pic); if (p.quality !== h.quality || p.dyn !== h.dyn) h.set(p.quality, p.dyn); }
  // No machine for this picture at all: to the simplest at once, and no counting
  sink() { this.leap = this.trial = this.tries = null; this.every = this.least; this.host.set('low', .75); this.ceil = .75; this.hold = 12; this.rest(1); this.mark(); this.perch = this.home; }
  // From a frame (ms on high at full size) to what may hold. High down to four fifths of its size shows more than medium whole
  choose(ms) { const t = this.goal * 1000; for (const [q, least] of [['high', .8], ['medium', .78]]) { const L = ms * this.host.weight(q), F = L * .2, d = Math.sqrt(clamp((t * .8 - F) / (L - F), 0, 1)); if (d >= least) return [q, whole(d)]; } return ['low', whole(clamp(t * .8 / (ms * this.host.weight('low')), .75, 1))]; }
  // Once for every picture. kind: 'free' flight, 'near' something awake close by, 'fight' with a warden (nothing is made anew there), 'title', 'show' the end; '' is not judged
  // real: seconds since the last one, ms: what the card says it needed for one (0: it says nothing), work: ms the page was busy with it
  frame(kind, real, ms = 0, work = 0) {
    if (kind !== this.kind) { const was = this.kind; this.kind = kind; if (kind === 'fight') this.steal(); else { if (this.cool && this.flying) { const c = this.cool; this.cool = null; this.every = this.beats(c.pic); if (c.dyn !== this.host.dyn) this.put(c.dyn); } if (!kind || !was || was === 'fight') this.rest(); } } if (!this.auto || !kind) return;
    const T = this.goal, h = this.host, B = this.beat, flying = this.flying; if (this.every > this.least && B.T * this.every > .036) this.every = this.least;
    // Seconds for one picture. One of them is a hitch (or somebody was away). Two or three on end are a machine that cannot do this, if the card or the page was busy all that time
    if (real > .25 && real > T * 4) { this.slow++; this.ask = true; this.n = this.late = this.sum = 0; if (flying) this.held += real; const D = this.D.at(-1); if (this.slow < (real > .9 ? 2 : 3) || kind === 'fight' || h.quality === 'low' && h.dyn < .76 || D && D < real * .5 && work < real * 500) return; return this.sink(); } this.slow = 0;
    if (this.still > 0) { this.still -= real; return; }
    this.n++; this.sum += real; if (real > T + B.T * .5) this.late++; if (ms > 0 && !this.mute) this.gpu.push(ms / 1000); this.W.push(work / 1000); if (this.sum < .5 || this.n < 12 && this.sum < 1.2) return;
    const n = this.n, late = this.late, r = late / n, span = this.sum, d = h.dyn, D = this.D.length > 3 ? mid(this.D) : 0, W = mid(this.W), mean = span / n, few = this.few, tight = few && D > T * .98 && D - W > T * .88, took = tight ? Math.max(D, mean) : mean, at = ORDER.indexOf(h.quality), up = ORDER[at + 1], can = !!up && at < ORDER.indexOf(this.most), fast = B.T < .0111; let g = this.gpu.length > 5 ? this.gpu.sort((a, b) => a - b)[this.gpu.length * .8 | 0] : 0;
    this.n = this.late = this.sum = 0; this.gpu = []; this.D = []; this.W = []; this.wall = Math.max(0, this.wall - span); this.shy -= span; if (d === 1) this.top += span; if (flying && !this.leap) { this.held += span; this.sharp += (this.home.dyn - this.sharp) * Math.min(1, span / 15); }
    this.lag += (r - this.lag) * Math.min(1, span / 3); const bad = late > 2 && r > .07 || late > 1 && this.lag > .05 || tight; // one or two late pictures are a hitch and not a slow machine: something was made or cleared away. tight: where the player wants only thirty, the page is on time even when the card is not, so there the card is always asked
    if (this.leap) { const l = this.leap; l.t -= span; if (bad) { this.leap = null; this.calm = 0; this[l.by] = Math.min(600, this[l.by] * 3); this.every = this.beats(l.pic); h.set(l.quality, l.dyn); this.rest(); } else if (l.t < 0) { this.leap = null; this.calm = 0; this[l.by] = Math.max(10, this[l.by] * .5); this.ceil = 1; this.mark(); } return; }
    if (this.trial) { const t = this.trial; t.t -= span; if (bad) { this.trial = null; this.easy = 0; this.ceil = t.from; this.hold = Math.min(120, this.hold * 2); return this.put(t.from); } if (t.t < 0) { this.trial = null; this.easy++; this.ceil = Math.max(this.ceil, d); this.hold = Math.max(4, this.hold * .7); this.mark(); } }
    if (bad) {
      this.calm = this.good = this.easy = 0; this.poor++; this.ask = true; if (!D) { if (this.poor < 3) return; } // first the card is asked how long it takes
      else if (r > .9 && mean < .042 && (D < T * .95 || W < T * .7 && D - W < T * .8)) { B.T = mean; this.every = this.least; return this.rest(.5); } // all of it done in good time, and yet every picture late: this screen has slowed down by itself, and there is nothing to mend
      else if (D < T * .75 && W < T * .75) { this.poor = 0; return; } // late now and then, but not for our picture
      if (kind === 'fight') { this.heat = clamp(mean / T * 1.05, this.heat, 1.5); return this.slower(r, mean); } if (g && g < T * .72) { this.mute = true; g = 0; } /* it says that it has time to spare, but it is not done: it is not listened to any more */ this.poor = 0; const L = tight ? Math.min(g || took, took) : g || Math.min(took, T * 3) * (r > .9 ? 1 : 1.03), F = L * .2, to = d * Math.sqrt(clamp((T * (g && !tight ? .80 : .88) - F) / (L - F), .3, .97)), q = this.tries;
      if (q && took > q.took * .97) { if (++q.n >= (W > T * .85 ? 1 : 2)) { /* cuts, and nothing gained: it is not the picture. Give it back */ h.set(q.quality, q.dyn); this.tries = null; this.wall = 60 * 3 ** Math.min(3, this.walls++); if (r > .9 && mean < .042 && Math.abs(mean / B.T - Math.round(mean / B.T)) < .04) B.T = mean; else this.slower(r, mean); this.rest(); return this.mark(); } } else if (!q) this.tries = { took, quality: h.quality, dyn: d, n: 0 };
      if (this.wall > 0) return this.slower(r, mean); this.ceil = Math.min(this.ceil, d);
      if (mean > T * 3.5 && kind !== 'show') { const [k, e] = this.choose(mean * 1000 / (h.weight(h.quality) * (.2 + .8 * d * d))), i = Math.max(kind === 'title' ? 1 : 0, ORDER.indexOf(k)); if (i < at) { h.set(ORDER[i], i === ORDER.indexOf(k) ? e : .7); this.ceil = 1; this.rest(.5); return this.mark(); } }
      if (d > this.floor + .01) { if (d === 1 && !few) { this.shy = this.back = this.top < 60 ? Math.min(600, this.back * 3) : 20; this.top = 0; } return this.put(Math.min(to, .96)); } if (kind === 'show') return;
      if (B.T * this.every < .0125 && !this.full && h.quality === 'high') { this.every *= 2; this.ceil = 1; return this.put(1); } // on a fast screen every second beat with the whole picture is better than every beat with a poor one, unless the player asks for all of them
      if (at > (kind === 'title' ? 1 : 0)) { const low = ORDER[at - 1]; h.set(low, whole(clamp(to * Math.sqrt(h.weight(h.quality) / h.weight(low)), .8, 1))); this.ceil = 1; this.rest(.5); return this.mark(); } return this.slower(r, mean);
    }
    this.poor = 0; this.ask = few; if (r > .03) return; this.tries = null;
    // The title is another weight than a flight, so it finds out for itself (rare, seconds) whether every beat will do again. The picture stays as it is
    if (kind === 'title' && this.every > this.least && (this.calm += span) > this.rare) { this.calm = 0; this.leap = { by: 'rare', pic: this.pic, quality: h.quality, dyn: d, t: 3 }; this.every = this.least; return this.rest(.5); }
    if (kind !== 'free' && kind !== 'near') return;
    // It holds, and with the whole picture: after a while the next better quality is tried for three seconds, or every beat instead of every second one. If that fails, the next try waits three times as long
    if (d > .97) {
      const half = this.every > this.least; if (g && !(half && fast) && g > T * .6 || !half && !can) return; if ((this.calm += span) < this.wait || kind !== 'free') return;
      this.calm = 0; this.leap = { by: 'wait', pic: this.pic, quality: h.quality, dyn: d, t: 3 }; if (half) { this.every = this.least; h.set(h.quality, h.quality === 'high' ? .78 : d); } else h.set(up, .8); return this.rest(.5);
    }
    // It holds with a smaller one: a little more, and each time it goes well (easy) in a larger step. Where the card says how much it has left, quickly; else a try, and it is remembered where it broke. (A card with time to spare slows itself down and then looks busier than it is, so now and then it is tried all the same)
    this.calm = 0; this.good += span; if (kind !== 'free' || this.trial || this.shy > 0 && d > .955 || few && D - W > T * .8 && D > T * .9) return; if (g && g < T * .7 && this.good > 1) { this.good = 0; return this.up(Math.min(d + .05, d * Math.sqrt(T * .8 / g))); }
    if (this.good > (g ? Math.max(20, this.hold) : d < this.ceil - .01 ? 2 : this.hold)) { this.good = 0; this.trial = { from: d, t: 3 }; this.up(d + .03 * Math.min(3, 1 + this.easy)); }
  }
  // A fight begins: whatever was only being tried is taken back, for from its second picture on nothing is changed any more. If the last fight was too much for the card, this one begins a little smaller (heat), and cool is what to go back to
  steal() { const l = this.leap, t = this.trial, h = this.host; this.leap = this.trial = null; if (!this.auto || this.cool) return this.rest(); /* the same fight, after a fall or a pause */ if (l) this.every = this.beats(l.pic); const q = l?.quality || h.quality, was = l?.dyn ?? t?.from ?? h.dyn; let d = was; if (this.heat > 1.03) d = Math.max(this.floor, Math.min(.96, was) * Math.sqrt(Math.max(.3, (1 / this.heat - .2) / .8))); if (q !== h.quality || d !== h.dyn) h.set(q, d); this.cool = { pic: this.pic, dyn: was }; this.rest(); this.mark(); this.perch = { ...this.home, dyn: was }; }
  // Nothing in the picture helps: rather every second beat, evenly, than three out of four
  slower(r, mean) { this.poor = 0; if (r > .3 && this.goal < .024 && mean < this.goal * 2.2) { this.every = Math.max(this.every, this.least) * 2; this.rest(2); this.mark(); } }
}
