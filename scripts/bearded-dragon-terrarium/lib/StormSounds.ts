import {mulberry32} from './Textures';
import {circle, ring, settle, type Random, type Samples} from './SoundBank';

/**
 * Thunder, worked out from the lightning that makes it. A flash heats a crooked
 * channel some kilometres long at one stroke, and every piece of it sends out a
 * short pressure wave. The nearest piece is heard first and the farthest many
 * seconds later; where a stretch lies square to the ear its waves arrive all
 * together, and that is a clap. Ground, hills and cloud send each of them back
 * later and duller, which is the rolling. (Few 1969; Ribner and Roy 1982.)
 * Everything here comes in small pieces, so that no step has to wait for it.
 */
export type ThunderKind = 'crack' | 'near' | 'far';
/** `clap`: when the first hard clap falls (s). */
export interface Thunder {rate: number; clap: number; sides: [Samples, Samples]}
export const THUNDER: Record<ThunderKind, {rate: number; seconds: number}> = {crack: {rate: 24000, seconds: 2.1}, near: {rate: 12000, seconds: 11.5}, far: {rate: 12000, seconds: 12.5}};
/** `EAR`: what comes from the side is at one ear this much earlier (s), as between two microphones an arm's length apart; between two ears low notes would hardly differ. */
const AIR = 343, EAR = .0024;
const between = (r: Random, a: number, b: number) => a * (b / a) ** r();
const smooth = (x: number) => {const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k);};

/** One pressure wave: up at once, straight down through nothing, and back. Air wears its edges off (`edge`, s). */
function wave(sides: [Samples, Samples], sr: number, at: number, long: number, edge: number, amp: number, pan: number, apart = EAR) {
  const n = Math.max(4, Math.round(long * sr)), e = Math.max(1, edge * sr), a = Math.floor((at + apart * Math.max(0, pan)) * sr), b = Math.floor((at + apart * Math.max(0, -pan)) * sr);
  const left = amp * (1 - .55 * Math.max(0, pan)), right = amp * (1 - .55 * Math.max(0, -pan)), [L, R] = sides, end = L.length;
  for (let i = 0; i < n; i++) {
    const y = (1 - 2 * (i + .5) / n) * smooth((Math.min(i, n - 1 - i) + .6) / e);
    if (a + i < end) L[a + i] += y * left;
    if (b + i < end) R[b + i] += y * right;
  }
}

/** The crooked way of a flash: for each piece how far it is, how squarely it faces the ear, and on which side it stands. */
function channel(r: Random, near: boolean) {
  const step = near ? 9 : 22, far = near ? between(r, 190, 420) : between(r, 4200, 6800), side = r() * 2 * Math.PI, pieces: {d: number; face: number; pan: number}[] = [];
  const grow = (x: number, y: number, z: number, length: number, up: number, round: number) => {
    let bend = 0, tilt = up, turn = round;
    for (let s = 0, next = 0, kink = 0; s < length; s += step) {
      // Long bends, and small kinks in them.
      if (s >= next) {next = s + between(r, 120, 420); bend = (r() - .5) * 1.5; tilt = up + (r() - .5) * .9; turn = round + bend;}
      kink = kink * .4 + (r() - .5) * 1.1;
      const t = tilt + kink * .6, h = turn + kink, dx = Math.cos(t) * Math.cos(h), dy = Math.cos(t) * Math.sin(h), dz = Math.sin(t);
      x += dx * step; y += dy * step; z += dz * step; if (z < 20) z = 20;
      const d = Math.hypot(x, y, z), along = (x * dx + y * dy + z * dz) / d;
      pieces.push({d, face: .07 + Math.exp(-((along / .42) ** 2)), pan: x / Math.hypot(x, y)});
    }
    return [x, y, z];
  };
  const x0 = Math.cos(side) * far * .55, y0 = Math.sqrt(far * far - x0 * x0), out = Math.atan2(y0, x0);
  // Up into the cloud, then a long way through it, mostly leading off; and a branch or two.
  const top = grow(x0, y0, 20, near ? between(r, 900, 1700) : between(r, 1500, 2600), 1.25, out + (r() - .5) * 2);
  grow(top[0], top[1], top[2], between(r, 2600, 3600), .08, out + (r() - .5) * .9);
  grow(top[0], top[1], top[2], between(r, 1200, 2400), .05, out + (r() - .5) * 2.6);
  return pieces;
}

function* rolling(near: boolean, r: Random, sr: number, n: number): Generator<void, [Samples, Samples]> {
  const sides: [Samples, Samples] = [new Float32Array(n), new Float32Array(n)], pieces = channel(r, near); yield;
  const first = pieces.reduce((d, p) => Math.min(d, p.d), Infinity), seconds = n / sr;
  let work = 0;
  for (const {d, face, pan} of pieces) {
    // (Warm and cold air on the way shake them apart, the more the longer it was.)
    const way = (d - first) / AIR, at = .02 + way + (r() + r() - 1) * (near ? .016 * Math.min(way, 3) : .035), amp = face / d * first * between(r, .5, 1.6), long = near ? between(r, .0045, .017) * (d / first) ** .18 : between(r, .0055, .024), edge = near ? .00012 + d * 7e-7 : .0012 + d * 2.2e-7;
    if (at > 0 && at < seconds - .3) {wave(sides, sr, at, long, edge, amp, pan); work += long;}
    // What comes back from all round, later and duller.
    for (let k = 0; k < 3; k++) {
      const late = -Math.log(1 - .97 * r()) * (near ? 1.15 : 1.5) + .05, wide = long * between(r, 1.1, 2), t = at + late;
      if (t > 0 && t < seconds - .3) {wave(sides, sr, t, wide, edge + .0014, amp * .42 * Math.exp(-late * .42) * (r() < .5 ? -1 : 1), r() * 2 - 1, .018); work += wide;}
    }
    if (work > 1) {work = 0; yield;}
  }
  return sides;
}

/** Overhead: first the air tears like cloth, from the small side branches close by, then it breaks; some more cracks follow from higher up. */
function* cracking(r: Random, sr: number, n: number): Generator<void, {sides: [Samples, Samples]; clap: number}> {
  const sides: [Samples, Samples] = [new Float32Array(n), new Float32Array(n)], tear = between(r, .09, .24);
  for (let i = 0, m = 150 + r() * 120; i < m; i++) {const u = r() ** .55; wave(sides, sr, .004 + u * tear, between(r, .00035, .0016), .00004, (.05 + .5 * r() ** 4) * (.15 + .6 * u ** 2), r() * 1.6 - .8);}
  yield;
  for (let c = 0, at = .004 + tear, size = 1, more = 3 + Math.floor(r() * 3); c <= more; c++) {
    const long = c ? between(r, .03, .11) : between(r, .018, .035), pan = (r() - .5) * 1.2;
    for (let i = 0; i < 64; i++) {const u = -Math.log(1 - .97 * r()); wave(sides, sr, at + u * long, between(r, .0011, .0085), .00005 + .00016 * c, size * (.16 + .84 * r() ** 2) * Math.exp(-u * .8), pan + (r() - .5) * .5);}
    // It goes on crackling behind each of them.
    for (let i = 0; i < 90; i++) {const late = -Math.log(1 - .98 * r()) * .15; wave(sides, sr, at + long * .5 + late, between(r, .0005, .003), .00006 + .00012 * c, size * .42 * r() ** 2.5 * Math.exp(-late * 4), pan * .6 + (r() - .5));}
    yield;
    // Ground, walls and cloud throw it back, duller and deeper, for a second and more: without that it would be a whip and not a thunder.
    for (let i = 0; i < 170; i++) {const late = .03 - Math.log(1 - .96 * r()) * .55; wave(sides, sr, at + late, between(r, .003, .018), .0003 + .0011 * late, size * .30 * (.3 + .7 * r()) * Math.exp(-late * .8), r() * 2 - 1, .012); if (i === 85) yield;}
    at += between(r, .10, .46); size *= between(r, .45, .8); yield;
  }
  return {sides, clap: .004 + tear};
}

/** Every `n` is another flash. Peak 1, begins and ends in silence. */
export function* thunder(kind: ThunderKind, n: number): Generator<void, Thunder> {
  const {rate, seconds} = THUNDER[kind], length = Math.round(rate * seconds), r = mulberry32(99991 * (n + 1) + kind.length * 7907 + kind.charCodeAt(0));
  let sides: [Samples, Samples], clap = .02;
  if (kind === 'crack') ({sides, clap} = yield* cracking(r, rate, length)); else sides = yield* rolling(kind === 'near', r, rate, length);
  yield;
  // The air takes the high notes first, and more of them the farther it has come.
  const from = kind === 'crack' ? 9000 : kind === 'near' ? 3200 : 800, to = kind === 'crack' ? 1500 : kind === 'near' ? 380 : 280; let power = 0;
  for (const x of sides) {
    settle(x, rate, kind === 'crack' ? 80 : 34); yield;
    // The deepest of it would only move the cone of a loudspeaker; a small one has to live on what lies above.
    {let low = 0; const k = 1 - Math.exp(-2 * Math.PI * (kind === 'crack' ? 420 : 95) / rate), less = kind === 'crack' ? .6 : .62; for (let i = 0; i < length; i++) {low += (x[i] - low) * k; x[i] -= low * less;}}
    yield; let a = 0, k = 0; for (let i = 0; i < length; i++) {if (i % 64 === 0) k = 1 - Math.exp(-2 * Math.PI * from * (to / from) ** Math.min(1, i / length * 1.6) / rate); a += (x[i] - a) * k; x[i] = a; if (i < rate * 2) power += a * a;}
    yield;
  }
  // The ear soon turns down what is loud and up again what follows, and so does this: otherwise the rolling after the first clap would be lost.
  const [L, R] = sides, even = kind === 'crack' ? .40 : .52, falls = Math.exp(-1 / (.22 * rate)), rises = 1 - Math.exp(-1 / (.004 * rate)), floor = Math.sqrt(power / 2 / Math.min(length, rate * 2)) * .05 + 1e-9;
  // (A hundredth of a second ahead, or the first wave would slip through.)
  const ahead = Math.round(.016 * rate); let heard = floor, gain = 0, most = 1e-9; for (let i = 0; i < ahead; i++) heard = Math.max(heard, Math.abs(L[i]) * .7);
  for (let from = 0; from < length; from += 40000) {
    for (let i = from, to = Math.min(length, from + 40000), want = gain; i < to; i++) {
      const j = Math.min(length - 1, i + ahead), now = Math.max(Math.abs(L[j]), Math.abs(R[j])); heard = now > heard ? heard + (now - heard) * rises : Math.max(floor, heard * falls);
      if (i % 16 === 0) {want = (floor / heard) ** even; if (!i) gain = want;} gain += (want - gain) * .01;
      L[i] *= gain; R[i] *= gain; const y = Math.max(Math.abs(L[i]), Math.abs(R[i])); if (y > most) most = y;
    }
    yield;
  }
  // The very tips are rounded off.
  const g = (kind === 'crack' ? 3.4 : 2.2) / most; let peak = 1e-9;
  for (const x of sides) for (let from = 0; from < length; from += 50000) {
    for (let i = from, to = Math.min(length, from + 50000); i < to; i++) {const y = x[i] = Math.tanh(x[i] * g); if (y > peak) peak = y; else if (-y > peak) peak = -y;}
    yield;
  }
  const fade = Math.floor(seconds * .3 * rate), begin = Math.floor((kind === 'far' ? .7 + .8 * r() : .0015) * rate);
  for (const x of sides) {
    for (let i = 0; i < length; i++) x[i] /= peak;
    for (let i = 0; i < begin; i++) x[i] *= Math.sin(i / begin * Math.PI / 2) ** 2;
    for (let i = 0; i < fade; i++) x[length - 1 - i] *= Math.sin(i / fade * Math.PI / 2) ** 2;
    yield;
  }
  return {rate, clap, sides};
}

/** Slow waxing and waning that comes out even over the loop. */
function drift(r: Random, n: number, most: number, depth: number) {
  const parts = Array.from({length: 5}, () => [1 + Math.floor(r() * most), r() * 7, r()]), all = parts.reduce((s, p) => s + p[2], 0);
  return (i: number) => 1 + depth * parts.reduce((s, [k, p, a]) => s + a * Math.sin(2 * Math.PI * k * i / n + p), 0) / all;
}

/** Takes the edge off a loop, and goes round with it. */
function dull(x: Samples, sr: number, f: number) {
  const k = 1 - Math.exp(-2 * Math.PI * f / sr), n = x.length; let a = 0;
  for (let i = n - Math.min(n, Math.ceil(sr / f * 3)); i < n; i++) a += (x[i] - a) * k;
  for (let i = 0; i < n; i++) {a += (x[i] - a) * k; x[i] = a;}
}

/** Soft steady rain heard from indoors: countless small drops, none of which stands out. Those that do are played one by one. */
export function* rain(sr: number, r: Random, n: number): Generator<void, Samples> {
  const out = new Float32Array(n), noise = new Float32Array(n);
  yield; for (let i = 0; i < n; i++) noise[i] = r() * 2 - 1;
  yield; circle(out, noise, sr, 480, .5, .55); yield; circle(out, noise, sr, 1500, .5, .42); yield; circle(out, noise, sr, 4300, .55, .34); yield;
  for (let i = 0, m = n / sr * 700; i < m; i++) {const f = between(r, 900, 5200); ring(out, sr, r() * n / sr, f, between(r, 1.2, 3) / f, .5 * (.05 + r() ** 5), true); if (i % 1100 === 1099) yield;}
  // Through a window: the sharpness stays outside.
  const swell = drift(r, n, 4, .16); dull(out, sr, 4200); yield; for (let i = 0, g = 1; i < n; i++) {if (i % 32 === 0) g = swell(i); out[i] *= g;}
  return out;
}

/** Air going round the house and through leaves: broad and low, so that nothing in it whistles. */
export function* wind(sr: number, r: Random, n: number, high: boolean): Generator<void, Samples> {
  const out = new Float32Array(n), noise = new Float32Array(n), swell = drift(r, n, high ? 22 : 12, high ? .5 : .38);
  yield; for (let i = 0; i < n; i++) noise[i] = r() * 2 - 1;
  yield; circle(out, noise, sr, high ? 560 : 150, .5, 1); yield; circle(out, noise, sr, high ? 1150 : 330, .5, high ? .4 : .5); yield; dull(out, sr, high ? 900 : 420); dull(out, sr, high ? 2200 : 900); yield;
  for (let i = 0, g = 1; i < n; i++) {if (i % 32 === 0) g = swell(i); out[i] *= g;}
  return out;
}
