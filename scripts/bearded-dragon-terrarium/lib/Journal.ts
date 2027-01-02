import * as THREE from 'three';
import type {DesertTerrarium} from '../main';
import {Album} from './Album';
import {JournalPage} from './JournalPage';
import {MOMENTS, NOTES} from './JournalNotes';
import {Kept, trying} from './Kept';
import type {Moment} from './Moments';
import {packed, plate} from './Picture';
import {ASPECT, type Eye, type Frame, type Scene, type Sighting, clarity, frame, sightings} from './Sightings';
import type {Feature} from './Tools';

/** One thing seen: when first, and how good its picture is (0..1; 0: there is none). */
export interface Seen {at: number; good: number}
export interface Notes {v: 1; begun: number; seen: Partial<Record<Moment, Seen>>}

/** A picture's size (px). */
export const SIZE = {w: 560, h: 560 / ASPECT};
/** For how long (s) it waits for a better instant of the same thing before it takes what there is. */
const PATIENCE: Partial<Record<Moment, number>> = {bask: 4, sleep: 5, hide: 5, bath: 8, hands: 7, greens: 6, drink: 5, mirror: 2, dig: 12, catch: 2.6, worm: 3.5, roach: 2.6, bob: 2.6, warning: 2.6, wave: 1.8, stroke: 1.4, berry: 1.8, ball: 1.5,
  // (The jaws are wide open for a second, a sneeze is over at once.)
  yawn: .9, sneeze: .2, stretch: 1.6, scratch: 1.5, wipe: 1.2};
/** What another part reports is looked out for so long (s): most of it stays to be seen for some time. */
const PENDING: Partial<Record<Moment, number>> = {shedding: 600, rubbing: 8, fresh: 600, returned: 300, moved: 60};
/** Seen like this, a picture is good enough for good; and one that replaces another is better by so much. */
const FINE = .72, BETTER = .16;
/** Nobody has touched anything for so long (s): nobody is looking any more. */
const ALONE = 600;
const {clamp, lerp} = THREE.MathUtils;

/** A day there can be. */
const date = (x: any) => Number.isFinite(x) && Math.abs(x) <= 8.64e15;
/** Whether kept notes can be used. */
export const fits = (x: any): x is Notes => x?.v === 1 && date(x.begun) && !!x.seen && typeof x.seen === 'object' && !Array.isArray(x.seen)
  && Object.values(x.seen).every((s: any) => s && date(s.at) && Number.isFinite(s.good));

/**
 * What the visitor has seen, and when. Something counts only if it could be
 * seen: the page visible, the dragon in the picture, large enough, and nothing
 * before it. One thing may go on for some time; it is noted at a good instant,
 * and the longer that takes, the less good it need be.
 */
export class Notebook {
  notes: Notes;
  /** Noted, but the visitor has not looked it up yet. */
  readonly fresh = new Set<Moment>();
  /** What has lately been going on: since when, for how long it could be seen, and when last. */
  private going = new Map<Moment, {since: number; seen: number; last: number}>();
  private pending = new Map<Moment, number>();
  private next = 0; private then = 0;
  private again = new Map<Moment, number>();
  /** These notes are the ones that are kept, or were. */
  private known = false;
  /** Another journal lies here now: it was begun anew in another window. */
  onOther?: () => void;

  constructor(private store: Kept<Notes> | null, private now = () => Date.now()) {
    this.notes = this.blankBook(); this.open(store?.read(fits) ?? null); store?.elsewhere(() => this.compare());
  }
  private blankBook(): Notes {return {v: 1, begun: this.now(), seen: {}};}
  private open(kept: Notes | null) {
    this.known = !!kept;
    this.notes = kept ? {v: 1, begun: kept.begun, seen: Object.fromEntries(MOMENTS.filter(m => kept.seen[m]).map(m => [m, {at: kept.seen[m]!.at, good: clamp(kept.seen[m]!.good, 0, 1)}]))} : this.blankBook();
  }
  /** Another window may have written in the same journal, or have thrown it away: then this one is thrown away too. */
  private compare() {
    const other = this.store?.read(fits) ?? null, {seen} = this.notes;
    if (other?.begun === this.notes.begun) {for (const k of MOMENTS) {const o = other.seen[k]; if (o) (seen[k] ??= {...o}).good = Math.max(seen[k]!.good, clamp(o.good, 0, 1));}}
    else if (other || this.known) {this.open(other); this.clear(); this.onOther?.();}
  }
  private clear() {this.fresh.clear(); this.going.clear(); this.again.clear();}
  private keep() {if (this.store?.write(this.notes)) this.known = true;}
  /** Whether it will still be there another day. */
  get lasting() {return this.known || this.empty;}
  get empty() {return !Object.keys(this.notes.seen).length;}

  /** Another part says that this is happening, or has just happened. */
  reported(m: Moment, time: number) {if (PENDING[m] !== undefined && this.wants(m, time)) this.pending.set(m, time + PENDING[m]!);}

  /** Not seen yet, or worth a better picture. */
  private wants(m: Moment, time: number) {const s = this.notes.seen[m]; return !s || s.good < FINE && time >= (this.again.get(m) ?? 25);}

  /**
   * Looks at the dragon at this moment of the page's time (s). Says what is to be
   * noted now, and how good the picture of it will be; `picture` false: it was
   * seen, but it is over and there was no good instant.
   */
  look(scene: Scene, eye: Eye, time: number): {it: Sighting; good: number; picture: boolean} | null {
    if (time < this.next) return null;
    const dt = Math.min(.25, Math.max(0, time - this.then)); this.then = time; this.next = time + .045;
    const all = sightings(scene).filter(s => this.wants(s.moment, time));
    for (const [m, until] of this.pending) if (time > until) this.pending.delete(m); else if (!all.length && scene.brain.act !== 'sleep') all.push({moment: m, worth: m === 'moved' ? Math.min(1, .5 + 1.2 * scene.brain.rig.inputs.tongue) : .8, about: 'body'}); // (New ground is tasted.)
    let best: {it: Sighting; good: number} | null = null;
    for (const it of all) {
      const had = this.notes.seen[it.moment], patience = PATIENCE[it.moment] ?? 3;
      let g = this.going.get(it.moment);
      const need = had ? had.good + BETTER : g ? lerp(.78, .04, clamp(g.seen / patience, 0, 1)) : .78;
      // (An instant that would not do anyway need not be looked at closely, but now and then, to know that it is seen at all.)
      if (it.worth < need && (had || g && time - g.last < .2)) continue;
      const good = it.worth * clarity(it, scene, eye); if (good <= 0) continue;
      if (!g || time - g.last > 8) this.going.set(it.moment, g = {since: time, seen: 0, last: time});
      g.seen += Math.max(dt, Math.min(.25, time - g.last)); g.last = time;
      if (good >= need && (!best || (!had && !!this.notes.seen[best.it.moment]) || good > best.good)) best = {it, good};
    }
    if (best) return {...best, picture: true};
    // Over before there was a good instant; but it was there to be seen, and long enough.
    for (const [m, g] of this.going) if (time - g.last > 2.5) {
      this.going.delete(m);
      if (!this.notes.seen[m] && g.seen > .8 && !all.some(s => s.moment === m)) return {it: {moment: m, worth: LEFT, about: 'body'}, good: 0, picture: false};
    }
    return null;
  }

  /** It is written down; true if it is new. */
  note(m: Moment, good: number, time: number) {
    this.compare(); const had = this.notes.seen[m]; this.going.delete(m); this.pending.delete(m); this.again.set(m, time + 25);
    this.notes.seen[m] = {at: had?.at ?? this.now(), good: Math.max(had?.good ?? 0, Math.round(good * 1e3) / 1e3)};
    if (!had) this.fresh.add(m); this.keep(); return !had;
  }
  /** Its picture is there, and will be kept once `stored` says so: closed before that, the page looks out for another next time. */
  pictured(m: Moment, good: number, stored: Promise<boolean>) {
    const {notes} = this, s = notes.seen[m]; if (!s) return; s.good = Math.max(s.good, Math.round(good * 1e3) / 1e3);
    void stored.then(ok => {if (!ok) return; this.compare(); if (this.notes === notes) this.keep();});
  }
  /** Its picture did not come to anything. */
  blank(m: Moment) {const s = this.notes.seen[m]; if (s) {s.good = 0; this.keep();}}
  /** The last thing seen comes first. */
  get order() {const {seen} = this.notes; return MOMENTS.filter(m => seen[m]).sort((a, b) => seen[b]!.at - seen[a]!.at);}
  anew() {this.open(null); this.clear(); this.store?.forget();}
}
const LEFT = .3;

/**
 * The field journal: what this visitor has seen the dragon do, each with a
 * picture. The picture is the visitor's own view, taken through a longer lens:
 * just before the screen's picture is drawn, the same instant is drawn once
 * more, only the part of it with the dragon in it, and small. (Cut out of
 * the screen's picture it would be a smudge: from in front of the case the whole
 * animal is some 200 pixels long.)
 */
export class Journal implements Feature {
  readonly book: Notebook;
  readonly album: Album;
  readonly page: JournalPage;
  /** Drawing a picture of its own just now. */
  private busy = false;
  /** What its pictures are drawn on. */
  private paper?: THREE.WebGLRenderTarget;
  /** What is still on the paper, not yet made a file of. */
  private wet: Moment | null = null;
  private touched = 0;
  private told: {m: Moment; at: number}[] = [];
  /** Not in a page that a script draws. */
  private readonly on: boolean;
  /** How long taking the last picture held things up (ms), for whoever measures. */
  cost = {draw: 0, bytes: 0};

  constructor(private app: DesertTerrarium) {
    const params = new URLSearchParams(location.search);
    this.on = !['ui', 'capture', 'frames'].some(k => params.has(k));
    this.book = new Notebook(new Kept<Notes>('journal')); this.album = new Album(!trying());
    const page = this.page = new JournalPage(app, this);
    this.book.onOther = () => {this.album.leave(); this.told.length = 0; page['forget'](); if (page['one']) page.back(); page.mark(); page.refresh();};
    app.moments.listen(m => {this.book.reported(m, app.time);});
    for (const what of ['pointerdown', 'pointermove', 'wheel', 'keydown'] as const) addEventListener(what, () => {this.touched = performance.now();}, {capture: true, passive: true});
  }

  /** Between what the dragon does and the next picture: is there something to be seen? */
  draw() {
    if (this.busy) return;
    this.page.frame();
    const {app} = this;
    // Looking out of its own eyes one does not see it, and in the middle of a photograph nothing else is drawn.
    if (!this.on || this.wet || app.watching.mode === 'eye' || app.post.taps > 64 || !document.body.classList.contains('ready') || performance.now() - this.touched > ALONE * 1000) return;
    const scene = {brain: app.brain, raised: app.raised}, found = this.book.look(scene, this.eye, app.time);
    if (!found) return;
    const {it, good} = found, m = it.moment, took = found.picture && this.take(frame(it, scene, app.camera));
    // (How good its picture is, is written down when there is one.)
    if (this.book.note(m, 0, app.time)) {this.told.push({m, at: app.time}); this.page.mark();}
    if (took) void this.dry(m, good); else this.page.refresh();
  }
  before() {
    if (!this.told.length || document.hidden) return;
    const {app, told} = this, last = told.at(-1)!, waited = app.time - last.at;
    // Not while it is still at it, nor over another message, nor over the animal; and a film is left alone.
    if (waited < 3.5 || this.page.open || document.body.classList.contains('film-self')) {if (this.page.open) told.length = 0; return;}
    const toast = document.getElementById('toast')!;
    if (toast.classList.contains('on') || document.querySelector('#snap:not(.off)')) return;
    if (waited < 25 && this.under(toast.getBoundingClientRect())) return;
    told.length = 0; if (waited >= 25) return;
    const names = [...this.book.fresh].slice(-3).map(m => NOTES[m].name), few = names.length < 3;
    app.say(this.book.order.length === 1 ? `First page in your journal: ${names[0]}.` : few ? `In your journal: ${names.join('. ')}.` : 'There is more in your journal.');
  }
  /** Does the dragon lie beneath this part of the page? */
  private under(r: DOMRect) {
    const {rig} = this.app.brain, {camera, raised} = this.app, p = new THREE.Vector3(), half = Math.max(150, r.width / 2), x = r.left + r.width / 2;
    return [rig.snout, ...rig.spinePoints()].some(q => {p.copy(q).add(raised).project(camera); const px = (p.x + 1) / 2 * innerWidth, py = (1 - p.y) / 2 * innerHeight; return Math.abs(px - x) < half + 30 && py > r.top - 30 && py < r.bottom + 30;});
  }

  private get eye(): Eye {
    const {app} = this, sight = app.watching['sight'];
    return {camera: app.camera, width: innerWidth, height: innerHeight, sees: (a, b) => sight ? sight.sees(a, b) : app.surface.visibleFrom(a, b),
      open: (x, y) => {const top = document.elementFromPoint(x, y); return !top?.closest('#field-journal,#snap,.menu .list');}};
  }

  /** Draws this part of what is seen now on the paper. False if that was not possible. */
  private take(f: Frame) {
    const {app} = this, {camera, renderer, post, brain} = app, {settings} = post, canvas = renderer.domElement;
    if (renderer.getContext().isContextLost() || !canvas.width) return false;
    const from = performance.now(), view = camera.view && {...camera.view}, was = {...settings}, W = innerWidth, H = innerHeight, a = W / H;
    // What is drawn keeps the shape of the window; the picture fills as much of it as it can, and only that comes onto the paper.
    const h = (a >= ASPECT ? f.h : f.w / a) * H / 2, w = h * a, paper = this.paper ??= plate(SIZE.w, SIZE.h), all = a >= ASPECT ? SIZE.h : SIZE.w / a;
    paper.viewport.set((SIZE.w - all * a) / 2, (SIZE.h - all) / 2, all * a, all);
    // The marks a knock leaves on the glass are for the visitor, not for the picture.
    const marks = app.notice['marks'].filter(m => m.visible); for (const m of marks) m.visible = false;
    this.busy = true;
    try {
      camera.setViewOffset(W, H, W / 2 + f.x * H / 2 - w / 2, H / 2 - f.y * H / 2 - h / 2, w, h);
      // Longer exposed in the dark, though it stays night; and with little grain, of which nothing would be left at this size but noise.
      const day = brain.heat, {x, z} = brain.rig.snout; settings.grain = .008; settings.vignette = .22;
      settings.exposure = app.watching['usual'].exposure * (1 + .22 * (1 - day)) * (app.surface.roofed(x, z) ? 1.3 : 1);
      post.out = paper; app['draw'](true);
    } finally {
      post.out = null; Object.assign(settings, was); this.busy = false; for (const m of marks) m.visible = true;
      if (view?.enabled) camera.setViewOffset(view.fullWidth, view.fullHeight, view.offsetX, view.offsetY, view.width, view.height); else camera.clearViewOffset();
    }
    this.cost.draw = performance.now() - from; return true;
  }

  /** Makes a file of what is on the paper. The page does not wait for it. */
  private async dry(m: Moment, good: number) {
    this.wet = m; const {book} = this, {notes} = book, file = (type: string) => packed(this.app.renderer, this.paper!, {type, quality: .55});
    // (Not every browser can write WebP: it gives a PNG instead, which would be far too large.)
    let blob = await file('image/webp'); if (blob && blob.type !== 'image/webp') blob = await file('image/jpeg');
    // A new journal may have been begun meanwhile.
    if (book.notes === notes) {if (blob) {this.cost.bytes = blob.size; book.pictured(m, good, this.album.put(m, blob));} this.page.refresh(m);}
    this.wet = null;
  }

  /** One step back in the page, for Escape; false if it is not open. */
  back() {return this.page.back();}
  /** Everything is taken out of it. */
  async anew() {this.book.anew(); this.told.length = 0; this.page.mark(); await this.album.clear();}
}
