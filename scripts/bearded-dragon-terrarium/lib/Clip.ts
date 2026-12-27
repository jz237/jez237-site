import type {DesertTerrarium} from '../main';
import type {Photo} from './Photo';
import type {Feature} from './Tools';
import {card, fileName} from './Card';
import {LAST, Reel, encoderFor} from './Reel';

/** A clip shorter than this (s) is not worth having. */
const LEAST = 3;
/** Nobody there for so long (ms): nothing is kept any more until somebody is. */
const ALONE = 15 * 60e3;
/** Until filming begins, or begins again, so long (ms) it is as good as there. */
const SOON = 40e3;
/** Every so often (ms) the times between the pictures are looked at. */
const LOOK = 1000;
/** After the first, second, … time that filming had to stop because the pictures did not run evenly, it waits so long (ms); then it is over with. Minutes of filming without trouble (ms) make up for one. */
const PAUSES = [20e3, 60e3, 300e3], FORGIVEN = 180e3;

/**
 * Whether there is time to film along. Only a display that runs evenly by itself
 * for some seconds gets that; and if the pictures become uneven while it is
 * filmed, whatever the reason, filming is the first thing to go, before the
 * picture itself gets any plainer (which AdaptiveQuality does after four seconds).
 */
export class Leisure {
  private times: number[] = []; private span = 0;
  private good = 0; private bad = 0;
  private usual = 0;
  private until = 0; private stops = 0; private calm = 0;
  filming = false;
  /** It will not be tried again. */
  get over() {return this.stops > PAUSES.length;}

  /** One picture, `dt` ms after the last, at `t`; `missed`: pictures the encoder has had no time for so far. */
  picture(dt: number, t: number, missed = 0) {
    if (!(dt > 0)) return;
    // A single long halt (another tab, a photo) says nothing about how evenly it runs.
    if (dt > 400) {this.times = []; this.span = 0; if (!this.filming) this.good = 0; return;}
    this.times.push(dt); this.span += dt;
    if (this.span < LOOK) return;
    const all = this.times.sort((a, b) => a - b), median = all[all.length >> 1], late = all[Math.floor(all.length * .9)]; this.times = []; this.span = 0;
    const even = median < 21 && late < 28 && (!this.usual || median < this.usual * 1.3);
    if (!this.filming) {
      if (even && t > this.until) {this.good++; this.usual = this.usual ? Math.min(this.usual, median) : median;} else this.good = 0;
      // Slower than it once was for a while: that is what it runs at now.
      if (!even && ++this.bad > 20) {this.bad = 0; this.usual = 0;} else if (even) this.bad = 0;
      return;
    }
    this.bad = even && missed < 6 ? 0 : this.bad + 1;
    if (this.bad) this.calm = t; else if (this.stops && t - this.calm > FORGIVEN) {this.stops--; this.calm = t;}
    if (this.bad >= 3 || missed >= 12) this.stop(t);
  }
  /** For so long now (ms) nothing has been filmed: whoever wants a clip had better be told that it is the next ten seconds. */
  idle(t: number) {return this.filming ? 0 : t - this.ended;}
  private ended = 0;
  get ready() {return !this.filming && !this.over && this.good >= 4;}
  begin(t: number) {this.filming = true; this.bad = 0; this.calm = t;}
  /** Filming has stopped: for want of time (at `t`), or for another reason. */
  stop(t?: number) {if (this.filming) this.ended = t ?? performance.now(); this.filming = false; this.good = this.bad = 0; if (t !== undefined) this.until = t + (PAUSES[this.stops++] ?? Infinity);}
}

/** Is this a device that can film along all the time without anybody noticing? */
function capable(modest: boolean) {
  const n = navigator as Navigator & {deviceMemory?: number};
  return !modest && !matchMedia('(pointer:coarse)').matches && (n.deviceMemory ?? 8) >= 4 && (n.hardwareConcurrency ?? 8) > 4;
}

/** The pictures' own clock (ms): the same for all that belongs to one picture. */
function clock() {const now = performance.now(), t = document.timeline?.currentTime; return typeof t === 'number' && t <= now && now - t < 60 ? t : now;}

/**
 * **Clip**: ten seconds of film to save or to share. Where the device films along
 * without effort (see Leisure) it is the last ten seconds, of what has just been seen;
 * anywhere else the next ten.
 */
export class Clip implements Feature {
  private button = document.getElementById('clip') as HTMLButtonElement;
  private count = document.createElement('div');
  private reel: Reel;
  private leisure = new Leisure();
  /** What a film can be made with: not asked yet, no such thing here, or this. */
  private codec: {name: string; hard: boolean} | null | undefined;
  /** The other way, for browsers without an encoder of their own to offer. */
  private recorder?: MediaRecorder; private parts: Blob[] = []; private unplug?: () => void;
  /** Filming goes on until then (ms on the pictures' clock), because the visitor asked for it. */
  private until = 0;
  private begun = 0; private since = 0;
  private busy = false;
  private odd = 0;
  private last = 0;
  private touched = performance.now();
  private saver = false;
  /** Whether it may film without being asked: not in pages that a script looks at. */
  private along: boolean;
  /** `?clip=record`: as if the browser had no encoder of its own to offer. */
  private plain: boolean;

  constructor(private app: DesertTerrarium, private photo: Photo) {
    const query = new URLSearchParams(location.search), own = query.get('clip');
    this.reel = new Reel(app, e => this.broken(e));
    this.plain = own === 'record';
    this.along = own === '1' || own !== '0' && !this.plain && !['ui', 'capture', 'frames'].some(k => query.has(k)) && capable(app.modest);
    const {button, count} = this;
    count.id = 'filming'; count.hidden = true; count.setAttribute('aria-hidden', 'true'); document.body.append(count);
    button.onclick = () => void this.press();
    addEventListener('keydown', e => {if (e.key.toLowerCase() === 'c' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) void this.press();});
    for (const what of ['pointerdown', 'pointermove', 'wheel', 'keydown']) addEventListener(what, () => {this.touched = performance.now();}, {passive: true, capture: true});
    document.addEventListener('visibilitychange', () => {if (document.hidden) this.away();});
    // Asking takes the graphics card half a second at worst: not while it has the scene to get ready.
    if (this.along) void app.ready.then(() => setTimeout(() => void this.ask(), 1200));
    button.hidden = !('VideoEncoder' in window) && !kind(); this.label();
  }

  /** What can this browser do? The button is there only if it can do something. */
  private ask() {return this.asked ??= this.find();}
  private asked?: Promise<void>;
  private async find() {
    const hard = this.plain ? null : await encoderFor(true), any = hard ?? (this.plain ? null : await encoderFor(false));
    this.codec = any ? {name: any, hard: !!hard} : null;
    if (!hard) this.along = false;
    this.button.hidden = !any && !kind(); this.label();
    const battery = await (navigator as Navigator & {getBattery?(): Promise<EventTarget & {charging: boolean; level: number}>}).getBattery?.().catch(() => undefined);
    if (battery) {const look = () => {this.saver = !battery.charging && battery.level <= .25;}; look(); for (const e of ['chargingchange', 'levelchange']) battery.addEventListener(e, look);}
  }
  /** On the button stands "Clip" as long as the last ten seconds are there, or will be in a moment. */
  private late = false;
  private label() {
    const {button} = this, last = this.along && !this.leisure.over && !this.late; button.title = `${last ? 'The last ten seconds' : 'Film the next ten seconds'} (C)`;
    if (this.until) button.textContent = 'Stop'; else if (last) button.textContent = 'Clip';
    else {const more = document.createElement('span'); more.textContent = ' 10 s'; button.replaceChildren('Film', more);}
    button.setAttribute('aria-label', this.until ? 'Stop filming' : last ? 'Clip of the last ten seconds' : 'Film the next ten seconds');
    button.setAttribute('aria-pressed', String(!!this.until));
  }

  before() {if (this.reel.on) this.reel.ear.hear(clock(), (LAST + 2) * 1000);}

  /** Each picture, just after it has been drawn. */
  drawn(aside = false) {
    if (aside || this.photo.exposing || !this.codec && !this.until) return;
    const {reel, leisure} = this, t = clock(), dt = t - this.last; if (dt <= 0) return; this.last = t;
    // The pictures have stood still (the computer slept, the graphics card was away): what came before is another film.
    // (With somebody waiting for it, a halt of a second or two stays in the clip as it was; and while a clip is being made of it, the encoder is still at work.)
    if (reel.on && !this.busy && reel.last > 0 && t - reel.last > (this.until ? 5000 : 1500)) {if (this.until) return this.away(); this.rest();}
    if (this.along) this.idle(dt, t);
    // The window has another shape now, and keeps it: so shall the film.
    if (leisure.filming && !this.until && !this.busy) {this.odd = reel.fits ? 0 : this.odd + dt; if (this.odd > 1000) {this.odd = 0; reel.start(this.codec!.name, true);}}
    if (!reel.on) return;
    try {reel.take(t);} catch (e) {return this.broken(e as Error);}
    if (this.until) this.tell(t);
  }

  /** Begins to film along, or stops, as there is time for it. */
  private idle(dt: number, t: number) {
    const {leisure, reel, app} = this, was = leisure.filming, may = app.quality.level === 0 && !this.saver && !document.hidden && performance.now() - this.touched < ALONE;
    leisure.picture(dt, t, reel.missed);
    const late = leisure.idle(t) > SOON; if (late !== this.late) {this.late = late; this.label();}
    if (was && !leisure.filming) {if (!this.until && !this.busy) reel.stop(); if (leisure.over) this.label(); return;}
    // (Somebody waiting for a clip has asked for it: that one is finished.)
    if (leisure.filming && !may) {if (!this.until && !this.busy) this.rest(); return;}
    if (leisure.ready && may && !reel.on && !this.busy && document.body.classList.contains('ready')) {reel.start(this.codec!.name, true); leisure.begin(t);}
    reel.missed = Math.max(0, reel.missed - dt / 400);
  }
  private rest() {this.reel.stop(); this.leisure.stop();}

  private async press() {
    if (this.busy || this.button.hidden) return;
    // (To ask takes a phone some seconds.)
    if (this.codec === undefined) {this.busy = true; this.app.say('One moment. Then the next ten seconds are filmed.'); await this.ask(); this.busy = false; if (this.button.hidden) return this.app.say('This browser cannot film the terrarium.');}
    if (this.until) {
      // Enough: what there is, if it is worth having.
      if (this.last - this.begun >= LEAST * 1000) return this.done(); this.halt(); return this.app.say('Filming stopped.');
    }
    if (this.reel.on && this.reel.length >= LAST * .6) return this.done();
    this.begin();
  }

  /** The next ten seconds. */
  private begin() {
    const {reel, app} = this, t = clock();
    try {
      if (!reel.on) reel.start(this.codec?.name ?? null, !!this.codec?.hard);
      if (!this.codec) this.record();
    } catch (e) {return this.broken(e as Error);}
    this.since = this.begun = this.last = t; this.until = t + LAST * 1000; this.label(); this.tell(t); app.say('Filming the next ten seconds.');
  }
  private tell(t: number) {
    // The ten seconds begin with the first picture that is really kept.
    if (!this.reel.warm) {if (t - this.since > 6000) return this.broken(new Error('The encoder does not start')); this.begun = t; this.until = t + LAST * 1000;}
    const left = Math.ceil((this.until - t) / 1000 - .05), {count} = this;
    if (left <= 0) return void this.done();
    if (count.dataset.left !== String(left)) {count.dataset.left = String(left); count.hidden = false; const i = document.createElement('i'); count.replaceChildren(i, `Filming · ${left}`);}
  }
  /** The visitor's own filming is over. */
  private halt() {
    this.until = 0; this.count.hidden = true; delete this.count.dataset.left; this.label();
    if (this.recorder) {this.recorder.ondataavailable = this.recorder.onstop = null; if (this.recorder.state !== 'inactive') this.recorder.stop(); this.recorder = undefined;}
    this.unplug?.(); this.unplug = undefined; this.parts = [];
    if (!this.leisure.filming) this.reel.stop();
  }

  /** Makes the clip and shows it. */
  private async done() {
    const {app, reel} = this; this.busy = true;
    const seconds = Math.round((this.last - this.begun) / 1000);
    this.until = 0; this.count.hidden = true; delete this.count.dataset.left; this.label();
    try {
      const {recorder} = this;
      if (recorder) {
        const ended = new Promise(r => {recorder.onstop = r;}); if (recorder.state !== 'inactive') recorder.stop(); await ended;
        const type = recorder.mimeType.split(';')[0] || 'video/webm', file = new File(this.parts, fileName(new Date(), type.includes('mp4') ? 'mp4' : 'webm'), {type});
        if (!file.size) throw new Error('Nothing was recorded'); this.show(file, seconds, !!recorder.stream.getAudioTracks().length);
      } else {
        const film = await reel.film(); if (!film) throw new Error('Nothing was filmed');
        this.show(new File([film.data], fileName(new Date(), 'mp4'), {type: 'video/mp4'}), Math.round(film.seconds), film.heard);
      }
    } catch (e) {console.warn(e); app.say('This clip did not work out. Try once more.');}
    finally {this.busy = false; this.halt();}
  }
  private show(file: File, seconds: number, heard: boolean) {
    card.show(file, `${seconds} s · ${(file.size / 1e6).toFixed(file.size < 9.5e6 ? 1 : 0)} MB${heard ? ' · with sound' : ''}`, 40000);
  }

  /** The page goes out of sight. */
  private away() {
    if (this.until) {if (this.last - this.begun >= LEAST * 1000) {this.leisure.stop(); return void this.done();} this.halt(); this.app.say('Filming stopped while the page was out of sight.');}
    if (!this.busy) this.rest();
  }

  /** The encoder has given up. */
  private broken(e: Error) {
    console.warn(e); const asked = !!this.until; this.rest();
    this.faults++;
    if (this.faults > 1) this.along = false;
    // With the graphics card's encoder it does not work: any other, and if that does not either, the browser's own recorder.
    if (this.codec && this.faults > 1) this.codec = this.codec.hard ? {...this.codec, hard: false} : null;
    this.button.hidden = !this.codec && !kind(); this.halt(); if (asked) this.app.say('This device could not film just now. Try once more.');
  }
  private faults = 0;

  /** Lets the browser record what the reel draws. */
  private record() {
    const type = kind(); if (!type) throw new Error('No recorder');
    const stream = this.reel.canvas.captureStream(30), {outlet} = this.app.sound;
    if (outlet) {const to = (outlet.context as AudioContext).createMediaStreamDestination(); outlet.connect(to); this.unplug = () => outlet.disconnect(to); stream.addTrack(to.stream.getAudioTracks()[0]);}
    this.parts = []; const recorder = this.recorder = new MediaRecorder(stream, {mimeType: type, videoBitsPerSecond: 6.5e6});
    recorder.ondataavailable = e => {if (e.data.size) this.parts.push(e.data);}; recorder.start(1000);
  }
}
/** What the browser's own recorder writes, the most widely played first. */
function kind(): string | undefined {
  if (!('MediaRecorder' in window) || !HTMLCanvasElement.prototype.captureStream) return undefined;
  return ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t));
}
