import {mulberry32} from './Textures';
import type {Piece} from './ShedSkin';

/** The course of a shed in seconds of watching: it goes dull, then piece after piece works loose over the next stretch, and what is new stays bright for a while. */
export const DULL = 200, LOOSE = 720, BRIGHT = 900;
/** Away, a shed takes days, as in life: so many seconds of the course for each second away. */
const AWAY = 1100 / (2.5 * 86400);
const DAY = 864e5, HOUR = 36e5;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a: number, b: number, x: number) => {const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t);};

/** What is remembered: how long it has been watched in all (s), when last (ms), when the next shed is due (ms; 0: the first), and the one going on. */
export interface Remembered {v: 1; watched: number; seen: number; next: number; shed: {seed: number; at: number; gone: number[]; told: boolean; seenOff: boolean} | null}
const number = (x: any) => typeof x === 'number' && Number.isFinite(x) && x >= 0;
export const fits = (x: any): boolean => x?.v === 1 && number(x.watched) && number(x.seen) && number(x.next)
  && (x.shed === null || !!x.shed && number(x.shed.seed) && number(x.shed.at) && Array.isArray(x.shed.gone) && x.shed.gone.length < 256 && x.shed.gone.every((g: any) => Number.isInteger(g) && g >= 0 && g < 256));

/**
 * When it sheds: the first time once this visitor has watched for some eight
 * minutes in all, or comes back after some hours; from then on about once a week.
 * (A grown one really does so a few times a year; nobody would ever see it.)
 */
export class Calendar {
  constructor(public kept: Remembered, private now: () => number) {
    // A clock that was years ahead for a while must not put the next one off for years.
    if (kept.next > now() + 9 * DAY) kept.next = now() + 7 * DAY;
  }
  static fresh(now: number): Remembered {return {v: 1, watched: 0, seen: now, next: 0, shed: null};}

  /** Somebody opens the page. */
  arrive(random: () => number) {
    const {kept} = this, now = this.now(), away = Math.max(0, now - kept.seen); kept.seen = now;
    if (kept.shed) kept.shed.at += away / 1000 * AWAY;
    else if (kept.next ? now >= kept.next : kept.watched > 60 && away > 3 * HOUR) this.begin(random);
  }
  /** `dt` more seconds watched. */
  watch(dt: number, random: () => number) {
    const {kept} = this; kept.watched += dt; kept.seen = this.now();
    if (kept.shed) kept.shed.at += dt; else if (kept.next ? kept.seen >= kept.next : kept.watched > 480) this.begin(random);
  }
  /** Another window has got clearly further than this one (each keeps its own every few seconds). */
  behind({kept: a}: Calendar) {
    const b = this.kept, at = (a.shed?.at ?? 0) - (b.shed?.at ?? 0), next = a.next - b.next;
    return Math.abs(next) > DAY ? next > 0 : Math.abs(at) > 10 ? at > 0 : a.watched > b.watched + 10;
  }
  /** One is near: time to make what it needs. */
  get near() {const {kept} = this; return !!kept.shed || (kept.next ? this.now() > kept.next - 9e4 : kept.watched > 390);}
  private begin(random: () => number) {this.kept.shed = {seed: 1 + Math.floor(random() * 1e6), at: 0, gone: [], told: false, seenOff: false};}
  /** It is over; the next one is due in a week or so. */
  end(random: () => number) {this.kept.shed = null; this.kept.next = this.now() + (5.5 + 3 * random()) * DAY;}
}

interface Way {/** It clouds over from here on, works loose from there, comes off then (s of the course). */ dull: number; from: number; off: number; /** How far it hangs loose meanwhile. */ hang: number; /** How it was before water or a rub got at it. */ wetted: boolean}

/** How far every piece of the skin has come at any time. */
export class Course {
  at = 0;
  readonly ways: Way[];
  /** A piece begins to lift: towards `gap`, where the skin beside it has gone already. */
  onLift?: (p: Piece, gap: Piece | null) => void;
  /** It comes off now. False: not just yet. */
  onOff?: (p: Piece) => boolean;
  private rnd: () => number;

  constructor(readonly pieces: Piece[], seed: number) {
    const rnd = this.rnd = mulberry32(seed + 77);
    // Head and shoulders tend to go first, tail and toes last, but no order is strict; what lies side by side goes about the same time.
    const drift = [rnd() * 9, rnd() * 9, rnd() * 9], early = {head: .12, throat: .34, back: .30, belly: .42, arm: .36, leg: .46, foot: .74, tail: .62};
    const rank = pieces.map(p => early[p.part] + (p.part === 'tail' ? clamp((-2 - p.at.x) / 14) * .3 : 0) + .24 * (Math.sin(p.at.x * .75 + drift[0]) + Math.sin(p.at.z * 1.2 + drift[1] + p.at.y * .5)) * .7 + (rnd() - .5) * .40);
    const order = pieces.map((_, i) => i).sort((a, b) => rank[a] - rank[b]);
    this.ways = pieces.map(() => ({dull: rnd() * 90, from: 0, off: 0, hang: .26 + .32 * rnd(), wetted: false}));
    order.forEach((i, n) => {const w = this.ways[i]; w.from = DULL + LOOSE * (n + rnd() * 2) / order.length; w.off = w.from + 26 + 16 * rnd() + (rnd() < .3 ? 150 : 45) * rnd();});
  }
  /** When the last piece will be off. */
  get end() {return Math.max(...this.ways.map((w, i) => this.pieces[i].gone ? 0 : w.off));}
  get phase(): 'dull' | 'loose' | 'fresh' | 'over' {
    const left = this.pieces.some(p => !p.gone); if (!left) return this.pieces.every(p => p.fresh < .01) ? 'over' : 'fresh';
    return this.pieces.some(p => p.gone || p.loose > .1) ? 'loose' : 'dull';
  }
  /** Mean cloudiness of the head, for the lids. */
  get milk() {let sum = 0, n = 0; for (const p of this.pieces) if (p.part === 'head') {sum += p.gone ? 0 : p.milk; n++;} return n ? sum / n : 0;}

  /** Takes up a shed at `at`, with what had come off by then besides. */
  resume(at: number, gone: readonly number[] = []) {
    this.at = at;
    for (const p of this.pieces) {const w = this.ways[p.id]; if (gone.includes(p.id)) w.off = Math.min(w.off, at - 30); if (w.off <= at) p.gone = 1;}
    for (const p of this.pieces) if (!p.gone && p.loose === 0 && this.ways[p.id].from < at) this.onLift?.(p, this.gap(p));
    this.show();
  }
  /** Bare skin next to a piece, if there is any. */
  private gap(p: Piece) {let best: Piece | null = null; for (const id of p.beside) {const q = this.pieces[id]; if (q.gone && (!best || q.at.distanceTo(p.at) < best.at.distanceTo(p.at))) best = q;} return best;}

  /** This piece comes off next: it has been wetted, or rubbed. */
  hasten(p: Piece, within: number) {
    const w = this.ways[p.id]; if (p.gone || w.off < this.at + within + 1) return;
    // (One that lifts already goes on lifting from where it is.)
    if (p.loose > 0) w.off = this.at + Math.max(1.6, within * .6); else {w.from = Math.min(w.from, this.at + within * .45); w.off = Math.max(w.from + 6, this.at + within);}
  }
  /** Goes on by `dt` seconds. True if a piece has begun to lift or has come off. */
  step(dt: number) {
    this.at += dt; let edges = false;
    for (const p of this.pieces) {
      if (p.gone) continue; const w = this.ways[p.id];
      if (p.loose === 0 && w.from <= this.at) {this.onLift?.(p, this.gap(p)); edges = true;}
      if (w.off <= this.at) {if (this.onOff?.(p) === false) w.off = this.at + 2 + this.rnd() * 6; else {p.gone = 1; w.off = Math.min(w.off, this.at); edges = true;}}
    }
    this.show(); return edges;
  }
  private show() {
    const t = this.at;
    for (const p of this.pieces) {
      const w = this.ways[p.id]; p.fresh = p.gone ? clamp(1 - (t - w.off) / BRIGHT) : 0;
      p.milk = p.gone ? 0 : Math.max(p.milk > .9 ? .9 : 0, .52 * smooth(w.dull, w.dull + 110, t) + .48 * smooth(w.from - 75, w.from, t));
      p.loose = p.gone ? 0 : w.from > t ? 0 : Math.max(.004, w.hang * smooth(w.from, w.from + Math.min(26, (w.off - w.from) * .8), t) + (.72 - w.hang) * smooth(w.off - 1.6, w.off, t));
    }
  }
}
