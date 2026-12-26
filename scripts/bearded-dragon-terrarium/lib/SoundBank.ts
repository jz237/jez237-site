import {mulberry32} from './Textures';

/**
 * The terrarium's sounds, worked out from what makes them: grains of sand
 * knocking together, claws on stone, a shell giving way, a wing's file. Plain
 * arithmetic on samples, so nothing has to be downloaded and each take can be
 * measured without a browser. Everything is made once and played many times.
 */
type Random = () => number;
type Samples = Float32Array;
/** The loudest 50 ms of every take have this level, whatever made it; how loud it is played is decided in one place, in Sound. */
export const TAKE_LEVEL = .1;

/** One damped mode, struck at `at` seconds: a grain, a claw, a cracking shell. */
function ring(out: Samples, sr: number, at: number, f: number, decay: number, amp: number, wrap = false) {
  const w = 2 * Math.PI * f / sr, k = Math.exp(-1 / (decay * sr)), b = 2 * k * Math.cos(w), c = k * k, i0 = Math.floor(at * sr);
  let y1 = 0, y2 = 0, x = amp * Math.sin(w);
  for (let n = Math.ceil(decay * sr * 7), i = i0; n > 0 && (wrap || i < out.length); n--, i++) {
    const y = b * y1 - c * y2 + x; x = 0; y2 = y1; y1 = y;
    out[wrap ? i % out.length : i] += y;
  }
}
/** Noise in a band about `f`, shaped by `env` over `seconds`: skin on sand, wet leaves, the air in a room. */
function rush(out: Samples, sr: number, r: Random, at: number, seconds: number, f: number, q: number, amp: number, env: (u: number) => number) {
  const w = 2 * Math.PI * f / sr, alpha = Math.sin(w) / (2 * q), a0 = 1 + alpha, a1 = -2 * Math.cos(w) / a0, a2 = (1 - alpha) / a0, g = alpha / a0;
  const from = Math.floor(at * sr), n = Math.min(out.length - from, Math.floor(seconds * sr));
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < n; i++) {
    const x = (r() * 2 - 1) * amp * env(i / n), y = g * (x - x2) - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x; y2 = y1; y1 = y; out[from + i] += y;
  }
}
const swell = (rise: number) => (u: number) => u < rise ? u / rise : ((1 - u) / (1 - rise)) ** 2;
const between = (r: Random, a: number, b: number) => a * (b / a) ** r();

/** Many small grains knocking together. A few hit hard and most hardly at all, which is what makes it gritty and not a hiss. */
function grit(out: Samples, sr: number, r: Random, count: number, when: () => number, low: number, high: number, amp: number) {
  for (let i = 0; i < count; i++) {
    const f = between(r, low, high);
    ring(out, sr, when(), f, between(r, .7, 2.2) / f, amp * (.08 + r() ** 4) * (f / low) ** .3);
  }
}
/** Seconds after the first touch, with most of it at once. */
const after = (r: Random, at: number, rise: number, tau: number) => () => at + rise * r() - tau * Math.log(1 - .985 * r());

function sand(sr: number, r: Random, seconds: number, hind: boolean) {
  const out = new Float32Array(sr * seconds), tau = hind ? .024 : .017;
  // The palm presses, the grains under it give, and then the toes settle.
  rush(out, sr, r, 0, hind ? .075 : .055, hind ? 210 : 280, .7, hind ? 1.5 : .9, swell(.18));
  grit(out, sr, r, hind ? 210 : 140, after(r, .001, .007, tau), 1350, 5600, .8);
  grit(out, sr, r, hind ? 60 : 40, after(r, between(r, .032, .055), .012, .012), 1700, 6000, .4);
  return out;
}

function claws(sr: number, r: Random, seconds: number, wood: boolean) {
  const out = new Float32Array(sr * seconds), several = 3 + Math.floor(r() * 3), size = between(r, .9, 1.12);
  // Horn on stone rings hardly at all; dry wood answers lower and a little longer.
  const modes = wood ? [[720, .0050, .5], [1380, .0036, .75], [2300, .0020, .7], [3700, .0009, .5]] : [[2250, .0021, .55], [3350, .0016, .75], [4700, .0010, .5], [6900, .0004, .22]];
  for (let c = 0, at = .0012; c < several; c++, at += between(r, .002, .011)) {
    const amp = (c ? between(r, .15, .7) : 1) * .8, own = size * between(r, .94, 1.07);
    for (const [f, decay, a] of modes) ring(out, sr, at, f * own, decay, amp * a * between(r, .6, 1));
  }
  // The pad, and now and then a claw that slips a little before it holds.
  rush(out, sr, r, 0, .03, wood ? 240 : 330, .8, wood ? .7 : .55, swell(.15));
  const slip = r(), scrape = between(r, .014, .035), from = between(r, .006, .02);
  if (slip > .4) grit(out, sr, r, Math.round(scrape * 2600), () => from + scrape * Math.sqrt(r()), wood ? 1100 : 2100, wood ? 3400 : 5600, .22 * slip);
  return out;
}

/** Claws raking through sand; a hind foot also throws it, and it patters down behind. */
function rake(sr: number, r: Random, seconds: number, kick: boolean) {
  const out = new Float32Array(sr * seconds), length = kick ? .11 : between(r, .15, .19);
  rush(out, sr, r, 0, length, kick ? 420 : 360, .6, kick ? 1.5 : .9, swell(.3));
  for (let c = 0; c < 4; c++) {
    const from = .002 + c * between(r, .004, .012), peak = between(r, .3, .55);
    // Each claw catches and lets go as it is drawn along.
    const beat = between(r, 45, 80), at = () => {for (;;) {const u = r(), t = from + u * length; if (r() < swell(peak)(u) * (.45 + .55 * Math.sin(t * beat * 2 * Math.PI) ** 2)) return t;}};
    grit(out, sr, r, kick ? 170 : 150, at, 1050 + c * 90, 5200, kick ? .75 : .6);
  }
  if (kick) grit(out, sr, r, 55, () => .12 + .22 * Math.sqrt(r()) * between(r, .6, 1), 1900, 5600, .34);
  return out;
}

/** Something thin gives way: a burst of noise that is gone at once. It has no note of its own, or a bite sounds like ticking glass. */
const snap = (out: Samples, sr: number, r: Random, at: number, f: number, decay: number, amp: number) =>
  rush(out, sr, r, at, decay * 6, f, .75, amp / Math.sqrt(decay * f), u => Math.min(1, u * 40) * Math.exp(-u * 6));
/** Flesh and lips lie over what breaks inside a closed mouth: from `from` to `to` (Hz) as the jaws press together. */
function muffle(x: Samples, sr: number, from: number, to: number, seconds: number) {
  let a = 0, b = 0;
  for (let i = 0; i < x.length; i++) {const f = from * (to / from) ** Math.min(1, i / sr / seconds), k = 1 - Math.exp(-2 * Math.PI * f / sr); a += (x[i] - a) * k; b += (a - b) * k; x[i] = b;}
}
/** What is wet is pressed out and lets go again and again, never evenly. */
function squelch(out: Samples, sr: number, r: Random, at: number, seconds: number, amp: number) {
  for (let t = 0; t < seconds; t += between(r, .006, .02)) {
    const u = t / seconds;
    rush(out, sr, r, at + t, between(r, .012, .034), between(r, 420, 1500), 1.6, amp * (.25 + r()) * Math.sin(Math.PI * (.12 + .88 * u)), swell(between(r, .15, .6)));
  }
}

/** A bite through a cricket: the shell gives way in one or two places, crumbles while the jaws close on it, and what is inside is soft. */
function shell(sr: number, r: Random, seconds: number) {
  const out = new Float32Array(sr * seconds), length = between(r, .075, .115), breaks = r() < .55 ? 2 : 1;
  rush(out, sr, r, 0, .05, 270, .8, 1.1, swell(.2));
  for (let b = 0, at = .003; b < breaks; b++, at += between(r, .018, .045)) {
    const amp = b ? between(r, .5, .85) : 1;
    snap(out, sr, r, at, between(r, 750, 1150), .0075, 2.6 * amp); snap(out, sr, r, at, between(r, 1900, 2900), .0036, 3.4 * amp); snap(out, sr, r, at + .0006, between(r, 3900, 5200), .0014, 1.5 * amp);
  }
  // Mostly small pieces, close together at first.
  for (let i = 0, n = 34 + r() * 16; i < n; i++) {const u = r() ** 1.5, f = between(r, 900, 4600); snap(out, sr, r, .004 + u * length, f, between(r, 2.5, 7) / f, 2.4 * (.1 + r() ** 3) * (1 - .6 * u));}
  squelch(out, sr, r, .012, length, .55);
  muffle(out, sr, 7600, 3300, length);
  return out;
}

/** The same cricket some bites later: wet and dull, a few last bits of shell in it, and now and then a small smack as the jaws part again. */
function pulp(sr: number, r: Random, seconds: number) {
  const out = new Float32Array(sr * seconds), length = between(r, .085, .125);
  rush(out, sr, r, 0, .06, 230, .8, 1.2, swell(.3));
  squelch(out, sr, r, .002, length, 1.3);
  for (let i = 0; i < 6 + r() * 8; i++) {const f = between(r, 1100, 3400); snap(out, sr, r, .004 + length * r(), f, between(r, 3, 7) / f, 1.1 * (.12 + r() ** 2));}
  if (r() < .5) rush(out, sr, r, length + between(r, .02, .04), .034, between(r, 800, 1400), 1.2, between(r, .4, .8), swell(.4));
  muffle(out, sr, 5200, 3000, length);
  return out;
}

/** Something without a shell is bitten through: it gives, is pressed out, and the jaws come away from it with a smack. */
function squish(sr: number, r: Random, seconds: number) {
  const out = new Float32Array(sr * seconds), length = between(r, .11, .16);
  rush(out, sr, r, 0, .07, 210, .8, 1.5, swell(.35));
  squelch(out, sr, r, .004, length, 1.5);
  // What runs in between is heard as a few small bubbles closing.
  for (let i = 0; i < 3 + r() * 4; i++) {const f = between(r, 520, 1300); ring(out, sr, .015 + length * r(), f, 5 / f, .16 * r());}
  rush(out, sr, r, length + between(r, .015, .04), .04, between(r, 650, 1150), 1.3, between(r, .5, 1), swell(.45));
  muffle(out, sr, 3600, 2300, length);
  return out;
}

/** A cork ball against glass or stone: short, dull and round. */
function tock(sr: number, r: Random, seconds: number) {
  const out = new Float32Array(sr * seconds), size = between(r, .95, 1.06);
  for (const [f, decay, a] of [[640, .0085, .9], [1180, .0048, .55], [1960, .0024, .3], [3100, .0011, .16]]) ring(out, sr, .0012, f * size * between(r, .98, 1.02), decay, a * between(r, .75, 1));
  rush(out, sr, r, 0, .02, 380, .8, .5, swell(.1));
  return out;
}

/** Leaves between the jaws: wetter, lower and rounder than a shell, no single crack. */
function leaves(sr: number, r: Random, seconds: number) {
  const out = new Float32Array(sr * seconds), length = between(r, .09, .13);
  grit(out, sr, r, 95, () => .004 + length * (r() + r()) / 2, 750, 2900, .55);
  rush(out, sr, r, 0, length + .02, 520, .9, 1.5, swell(.4));
  rush(out, sr, r, .01, length, 1500, .8, .8, u => swell(.45)(u) * (.4 + .6 * Math.sin(u * length * 2 * Math.PI * 38) ** 2));
  return out;
}

/** The tongue touches the water and draws up a little: a soft tap and a small bubble closing. */
function lap(sr: number, r: Random, seconds: number) {
  const out = new Float32Array(sr * seconds), at = between(r, .012, .022), f0 = between(r, 780, 1250), rise = between(r, 1.35, 1.8), length = between(r, .018, .030);
  rush(out, sr, r, 0, .016, 1700, .8, .75, swell(.25));
  let phase = 0;
  for (let i = 0, n = Math.floor(length * 3 * sr), from = Math.floor(at * sr); i < n && from + i < out.length; i++) {
    const t = i / sr, u = t / length;
    phase += 2 * Math.PI * f0 * (1 + (rise - 1) * Math.min(1, u)) / sr;
    out[from + i] += .3 * Math.sin(phase) * Math.exp(-u * 1.9) * (1 - Math.exp(-t / .0012));
  }
  grit(out, sr, r, 5, () => at + .012 + .03 * r(), 1800, 3600, .12);
  return out;
}

/** A bubble closing in shallow water: a short note that rises as it nears the surface. */
function bubble(out: Samples, sr: number, at: number, f: number, decay: number, amp: number) {
  let phase = 0;
  for (let i = 0, from = Math.floor(at * sr); i < decay * 6 * sr && from + i < out.length; i++) {const t = i / sr; phase += 2 * Math.PI * f * (1 + t * 6) / sr; out[from + i] += amp * Math.sin(phase) * Math.exp(-t / decay) * (1 - Math.exp(-t / .0009));}
}
/** One stroke of a pump sprayer: the lever, water torn to mist at the nozzle, and the lever coming back. */
function spray(sr: number, r: Random, seconds: number) {
  const out = new Float32Array(sr * seconds), length = between(r, .19, .23), env = (u: number) => Math.min(1, u * 9) * (1 - u ** 3) * (.8 + .2 * Math.sin(u * 23));
  snap(out, sr, r, .004, between(r, 900, 1300), .003, .5);
  rush(out, sr, r, .018, length, 3300, .55, .8, env); rush(out, sr, r, .018, length, 6200, .7, .9, env); rush(out, sr, r, .022, length * .9, 1100, .9, .28, env);
  snap(out, sr, r, length + .06, between(r, 650, 900), .004, .35); rush(out, sr, r, length + .05, .05, 800, 1.2, .12, swell(.5));
  return out;
}
/** A paw or a belly going into water a finger deep. */
function splash(sr: number, r: Random, seconds: number) {
  const out = new Float32Array(sr * seconds), length = between(r, .10, .16);
  rush(out, sr, r, 0, length, between(r, 520, 800), .8, 1.1, swell(.2)); rush(out, sr, r, .006, length * 1.3, between(r, 1700, 2500), .8, .5, swell(.3));
  for (let i = 0, n = 7 + r() * 7; i < n; i++) {const u = r() ** 1.4; bubble(out, sr, .008 + .17 * u, between(r, 520, 2100), between(r, .005, .016), .24 * (1 - .5 * u) * (.3 + r()));}
  return out;
}
/** A single drop. */
function drip(sr: number, r: Random, seconds: number) {
  const out = new Float32Array(sr * seconds);
  rush(out, sr, r, 0, .008, 2400, .9, .3, swell(.2)); bubble(out, sr, between(r, .008, .016), between(r, 1000, 1900), between(r, .007, .013), .4);
  return out;
}

/** A small camera: its blades open, and close again a twentieth of a second later. */
function shutter(sr: number, r: Random, seconds: number) {
  const out = new Float32Array(sr * seconds);
  for (const [at, amp] of [[.002, 1], [.056, .72]]) {
    snap(out, sr, r, at, 1500, .0040, 1.5 * amp); snap(out, sr, r, at + .0012, 3300, .0022, 1.7 * amp); snap(out, sr, r, at + .006, 620, .009, 1.2 * amp);
  }
  muffle(out, sr, 6500, 5200, seconds); return out;
}

/** Six light feet leaving or meeting the ground. */
function patter(sr: number, r: Random, seconds: number) {
  const out = new Float32Array(sr * seconds);
  for (let i = 0; i < 6; i++) grit(out, sr, r, 3, after(r, .001 + .011 * r(), .001, .0012), 2400, 6200, .5);
  return out;
}

/** Middle of the note (Hz) and length (s) of one closing stroke of the wings. */
export const PULSE = {hz: 4750, seconds: .018, room: .034};
/** One pulse of a house cricket's chirp, nearly a pure tone: quickly there, a little lower at its end.
 * Every take is another male's: played at any other speed, so pure a tone would bring faint false ones with it. */
function pulse(sr: number, r: Random, seconds: number) {
  const out = new Float32Array(sr * seconds), n = Math.floor(PULSE.seconds * sr); let phase = 0; const teeth = between(r, .7, 1.3), hz = PULSE.hz * (.95 + .1 * r());
  for (let i = 0; i < n; i++) {
    const u = i / n, t = u * PULSE.seconds;
    phase += 2 * Math.PI * hz * (1.035 - .07 * u) / sr;
    const env = Math.sin(Math.min(1, t / .0035) * Math.PI / 2) ** 2 * (1 - .28 * u) * (u < .68 ? 1 : Math.cos((u - .68) / .32 * Math.PI / 2) ** 2);
    out[i] = env * (Math.sin(phase) + .036 * teeth * Math.sin(2 * phase + .6) + .017 * Math.sin(3 * phase + 1.1)) * .3;
  }
  return out;
}

/** The pad of a finger on a big pane held in a frame: it gives, and the glass
 * answers low and short, with hardly any ring because the finger stays on it. */
function knock(sr: number, r: Random, seconds: number) {
  const out = new Float32Array(sr * seconds), low = between(r, 128, 150);
  for (const [k, decay, amp] of [[1, .030, 1], [1.62, .024, .62], [2.45, .016, .40], [3.9, .010, .20], [6.3, .006, .10]]) ring(out, sr, .001 + .0012 * r(), low * k * between(r, .97, 1.03), decay * between(r, .85, 1.15), amp * between(r, .8, 1.2));
  rush(out, sr, r, 0, .022, 420, .7, .5, swell(.2));
  rush(out, sr, r, 0, .007, 1900, .8, .16, swell(.3));
  // The second bounce of a loosely held finger, now and then.
  if (r() < .4) ring(out, sr, between(r, .045, .07), low * 1.05, .02, .22);
  return out;
}
/** Breath pressed through the narrowed throat and the open mouth: a soft, low hiss that swells, holds and dies away. */
function hiss(sr: number, r: Random, seconds: number) {
  const out = new Float32Array(sr * seconds), length = seconds * between(r, .82, .97), rough = between(r, 21, 27), rise = between(r, .16, .24);
  const env = (u: number) => Math.min(1, u / rise) ** 1.4 * (u < .55 ? 1 : ((1 - u) / .45) ** 1.6) * (1 + .13 * Math.sin(2 * Math.PI * rough * u * length) + .09 * Math.sin(2 * Math.PI * 7.3 * u * length + 1));
  rush(out, sr, r, 0, length, between(r, 1250, 1500), .55, 1, env);
  rush(out, sr, r, 0, length, between(r, 2900, 3500), .8, .62, u => env(u) * (.6 + .4 * Math.sin(Math.PI * u)));
  rush(out, sr, r, 0, length, 5600, .7, .22, env);
  rush(out, sr, r, 0, length, 380, .6, .28, env);
  return out;
}

/** `space`: silence after it (s), for what is repeated by going round. */
export interface Recipe {seconds: number; takes: number; space?: number; /** Not made until something comes in that needs it. */ late?: boolean; make(sr: number, r: Random, seconds: number): Samples}
export const TAKES = {
  sandFore: {seconds: .15, takes: 7, make: (sr, r, s) => sand(sr, r, s, false)},
  sandHind: {seconds: .19, takes: 7, make: (sr, r, s) => sand(sr, r, s, true)},
  stone: {seconds: .09, takes: 7, make: (sr, r, s) => claws(sr, r, s, false)},
  wood: {seconds: .11, takes: 7, make: (sr, r, s) => claws(sr, r, s, true)},
  scoop: {seconds: .26, takes: 5, make: (sr, r, s) => rake(sr, r, s, false)},
  kick: {seconds: .40, takes: 5, make: (sr, r, s) => rake(sr, r, s, true)},
  shell: {seconds: .18, takes: 8, make: shell},
  pulp: {seconds: .24, takes: 8, make: pulp},
  squish: {seconds: .26, takes: 7, late: true, make: squish},
  tock: {seconds: .08, takes: 5, late: true, make: tock},
  leaves: {seconds: .20, takes: 6, make: leaves},
  lap: {seconds: .13, takes: 6, make: lap},
  patter: {seconds: .05, takes: 5, make: patter},
  knock: {seconds: .20, takes: 5, make: knock},
  hiss: {seconds: 1.15, takes: 4, make: hiss},
  spray: {seconds: .36, takes: 4, make: spray},
  splash: {seconds: .32, takes: 6, make: splash},
  drip: {seconds: .10, takes: 4, make: drip},
  shutter: {seconds: .13, takes: 2, make: shutter},
  // Shorter than the shortest pause between two pulses, so that one can follow the other.
  pulse: {seconds: PULSE.room, takes: 6, space: .19, make: pulse},
} satisfies Record<string, Recipe>;
export type TakeKind = keyof typeof TAKES;

/** Gone below what a small body or a phone's speaker gives anyway, and with it every constant offset. */
function settle(x: Samples, sr: number, low: number) {
  const k = Math.exp(-2 * Math.PI * low / sr);
  for (let pass = 0; pass < 2; pass++) {let was = 0, y = 0; for (let i = 0; i < x.length; i++) {y = k * (y + x[i] - was); was = x[i]; x[i] = y;}}
}
export function loudest(x: Samples, sr: number, window = .05) {
  const n = Math.min(x.length, Math.floor(window * sr)); let sum = 0, most = 0;
  for (let i = 0; i < x.length; i++) {sum += x[i] * x[i] - (i >= n ? x[i - n] * x[i - n] : 0); most = Math.max(most, sum);}
  return Math.sqrt(most / Math.floor(window * sr));
}
/** The panes answer within a few milliseconds, not quite the same on either side: that is the room and the width of each sound. */
const PANES = [[[.0019, .19], [.0037, .13], [.0063, .09], [.0098, .05]], [[.0024, .17], [.0043, .14], [.0071, .08], [.0112, .05]]];
/** One take, left and right, starting and ending in silence. */
export function take(kind: TakeKind, n: number, sr: number): [Samples, Samples] {
  const {seconds, make} = TAKES[kind] as Recipe, dry = make(sr, mulberry32(7919 * (n + 1) + kind.length * 104729 + kind.charCodeAt(0) * 31), seconds);
  settle(dry, sr, 90);
  const fadeIn = Math.floor(.0004 * sr), fadeOut = Math.floor(Math.min(.025, seconds * .22) * sr), end = dry.length - 1;
  const both = PANES.map(panes => {
    const out = dry.slice();
    for (const [delay, share] of panes) {
      const d = Math.floor(delay * sr); let soft = 0;
      for (let i = d; i < out.length; i++) {soft += (dry[i - d] - soft) * .55; out[i] += soft * share;}
    }
    for (let i = 0; i < fadeIn; i++) out[i] *= i / fadeIn;
    for (let i = 0; i <= fadeOut; i++) out[end - i] *= Math.sin(i / fadeOut * Math.PI / 2) ** 2;
    return out;
  }) as [Samples, Samples];
  const g = TAKE_LEVEL / Math.max(1e-9, (loudest(both[0], sr) + loudest(both[1], sr)) / 2);
  for (const x of both) for (let i = 0; i < x.length; i++) x[i] *= g;
  return both;
}

/** Steady sounds go round in loops without a seam: whatever runs over the end carries on at the beginning. */
export const LOOPS = {
  /** Crickets outside the window, near and far, none in step with another. The two sides differ in length, so together they never repeat. */
  chorusLeft: {rate: 24000, seconds: 8.3, make: (sr, r, n) => chorus(sr, r, n)},
  chorusRight: {rate: 24000, seconds: 7.1, make: (sr, r, n) => chorus(sr, r, n)},
  /** The basking bulb's filament at twice the mains frequency; whole cycles in the loop. */
  hum: {rate: 12000, seconds: 1, make: (sr, _r, n) => Float32Array.from({length: n}, (_, i) => [[100, 1], [200, .62], [300, .24], [400, .20], [600, .08]].reduce((y, [f, a]) => y + a * Math.sin(2 * Math.PI * f * i / sr + f), 0))},
  /** A quiet room behind it. */
  room: {rate: 12000, seconds: 5.9, make: (sr, r, n) => air(sr, r, n)},
  /** The tail and the belly drawn over sand. */
  drag: {rate: 24000, seconds: 2.3, make: (sr, r, n) => {const out = new Float32Array(n); for (let i = 0; i < n / sr * 1900; i++) {const f = between(r, 1700, 5400); ring(out, sr, r() * n / sr, f, 1.4 / f, (.1 + r() ** 3) * (f / 1700) ** .2, true);} return out;}},
  /** A light ball rolling over sand: grains pressed aside, and the hollow ball humming faintly with it. */
  roll: {rate: 24000, seconds: 1.9, make: (sr, r, n) => {const out = new Float32Array(n); for (let i = 0; i < n / sr * 1300; i++) {const f = between(r, 700, 3600); ring(out, sr, r() * n / sr, f, 1.6 / f, (.1 + r() ** 3) * (f / 700) ** -.35, true);} return out;}},
} satisfies Record<string, {rate: number; seconds: number; make(sr: number, r: Random, n: number): Samples}>;
export type LoopKind = keyof typeof LOOPS;

function chorus(sr: number, r: Random, n: number) {
  const out = new Float32Array(n), m = Math.floor(.021 * sr), note = new Float32Array(m);
  for (let c = 0; c < 8; c++) {
    const hz = between(r, 4250, 4950), every = between(r, .48, .85), period = between(r, .042, .055), pulses = r() < .6 ? 3 : 2, far = .16 + .84 * r() ** 2, chirps = Math.round(n / sr / every);
    // Walls and leaves send each note back a few times over: far ones are little else.
    const ways = [[0, 1], ...Array.from({length: 4}, () => [between(r, .012, .11), between(r, .1, .42) * (1.25 - far)])];
    for (let i = 0; i < chirps; i++) {
      const start = (i + .22 * r()) / chirps * n / sr, strength = far * between(r, .75, 1);
      let phase = 0;
      for (let k = 0; k < m; k++) {const u = k / m; phase += 2 * Math.PI * hz * (1.03 - .06 * u) / sr; note[k] = Math.sin(phase) * Math.sin(Math.PI * u ** .75) ** 2 * strength;}
      for (let p = 0; p < pulses; p++) for (const [late, share] of ways) {
        const at = Math.floor((start + p * period + late) * sr), amp = share * (.75 + .25 * p / pulses);
        for (let k = 0; k < m; k++) out[(at + k) % n] += note[k] * amp;
      }
    }
  }
  return out;
}
function air(sr: number, r: Random, n: number) {
  // The end is faded into what came before the beginning.
  const over = Math.floor(.4 * sr), x = new Float32Array(n + over); let a = 0, b = 0;
  for (let i = -sr; i < x.length; i++) {a += (r() * 2 - 1 - a) * .10; b += (a - b) * .16; if (i >= 0) x[i] = b;}
  settle(x, sr, 45);
  const out = x.slice(over);
  for (let i = 0; i < over; i++) {const u = i / over * Math.PI / 2; out[n - over + i] = out[n - over + i] * Math.cos(u) + x[i] * Math.sin(u);}
  return out;
}
export function loop(kind: LoopKind): Samples {
  const {rate, seconds, make} = LOOPS[kind], out = make(rate, mulberry32(kind.length * 6151 + kind.charCodeAt(6 % kind.length)), Math.round(rate * seconds));
  let sum = 0, mean = 0; for (const x of out) mean += x / out.length;
  for (let i = 0; i < out.length; i++) {out[i] -= mean; sum += out[i] * out[i];}
  const g = TAKE_LEVEL / Math.sqrt(sum / out.length);
  for (let i = 0; i < out.length; i++) out[i] *= g;
  return out;
}
