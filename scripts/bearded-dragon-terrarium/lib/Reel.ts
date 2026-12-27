import type {DesertTerrarium} from '../main';
import {mp4, type Film, type Piece} from './Mp4';
import {Ear, bytes} from './Ear';
import {sign} from './Card';

/** A clip is this long (s). */
export const LAST = 10;
/** Longest side of the film (px); pictures in a second; a key picture every so often (ms); bits a second for 1280 x 800. */
const LONGEST = 1280, RATE = 30, KEY = 1000, BITS = 6.5e6;
/** The most that is kept (bytes), whatever the encoder does: some half as much again as it is asked for. */
const MOST = 14e6;
/** So many pictures may wait for the encoder; the next is left out. */
const WAITING = 4;
/** What it is asked for, the best first: high, main and constrained baseline profile, up to 1920 x 1088. */
const CODECS = ['avc1.640028', 'avc1.4D0028', 'avc1.42E028'];

/** The film's size for a window of w x h with `ratio` points to the pixel. Sixteens: some encoders in phones get anything else wrong. */
export function filmSize(w: number, h: number, ratio: number) {
  const k = Math.min(ratio, LONGEST / Math.max(w, h)), even = (n: number) => Math.max(160, Math.round(n * k / 16) * 16);
  return {width: even(w), height: even(h)};
}
/** Which part of a w x h picture fills W x H: cut a little at the edges, or, if the shape is quite another by now, whole between dark bands. */
export function fit(w: number, h: number, W: number, H: number) {
  const a = W / w, b = H / h, k = Math.max(a, b) / Math.min(a, b) < 1.13 ? Math.max(a, b) : Math.min(a, b);
  return [(W - w * k) / 2, (H - h * k) / 2, w * k, h * k] as const;
}

/** The last seconds of encoded pictures. The oldest go a second at a time, from one key picture to the next. */
export class Store {
  pieces: Piece[] = [];
  size = 0;
  constructor(private keep = LAST, private most = MOST) {}
  add(p: Piece) {
    if (!this.pieces.length && !p.key) return;
    this.pieces.push(p); this.size += p.data.length;
    while (this.second > 0 && (p.at - this.pieces[this.second].at >= this.keep * 1e6 || this.size > this.most)) for (const old of this.pieces.splice(0, this.second)) this.size -= old.data.length;
  }
  private get second() {for (let i = 1; i < this.pieces.length; i++) if (this.pieces[i].key) return i; return -1;}
  clear() {this.pieces = []; this.size = 0;}
}

/** What the device can make a film with, if anything. */
export async function encoderFor(hard: boolean): Promise<string | null> {
  if (!('VideoEncoder' in window) || !('VideoFrame' in window)) return null;
  for (const codec of CODECS) try {if ((await VideoEncoder.isConfigSupported(setting(codec, 1280, 800, hard))).supported) return codec;} catch {/* not that one */}
  return null;
}
const setting = (codec: string, width: number, height: number, hard: boolean): VideoEncoderConfig => ({codec, width, height, bitrate: Math.round(BITS * Math.max(.35, width * height / 1024000)), framerate: RATE,
  hardwareAcceleration: hard ? 'prefer-hardware' : 'no-preference', latencyMode: 'realtime', avc: {format: 'avc'}});

/**
 * A camera behind the page: takes 30 of the pictures shown in a second, as they
 * are shown (with one picture melting into the next, without anything that lies
 * over them), and keeps the last seconds.
 */
export class Reel {
  readonly store = new Store();
  readonly ear: Ear;
  readonly canvas = document.createElement('canvas');
  /** The clock of the last picture taken (ms), and the length of what is there (s). */
  last = -Infinity;
  /** Pictures left out because the encoder could not keep up. */
  missed = 0;
  /** The encoder is running: it takes half a second to come up, and what it is given meanwhile is not kept. */
  warm = false;
  private c: CanvasRenderingContext2D;
  private mark?: HTMLCanvasElement;
  private due = -Infinity; private key = -Infinity;
  private encoder?: VideoEncoder;
  private format?: Pick<Film, 'avcC' | 'colour'>;

  constructor(private app: DesertTerrarium, private failed: (why: DOMException) => void) {this.ear = new Ear(app.sound); this.c = this.canvas.getContext('2d', {alpha: false})!;}

  get on() {return !!this.encoder || this.bare;}
  get length() {const {pieces} = this.store; return pieces.length ? (this.last - pieces[0].at / 1000) / 1000 : 0;}
  /** The film has the shape of the window, all but a sliver. */
  get fits() {const {width: w, height: h} = this.canvas, a = innerWidth / innerHeight / (w / h); return a > .96 && a < 1.04;}
  /** Only draws, for somebody else to record. */
  private bare = false;

  start(codec: string | null, hard: boolean) {
    this.stop(); const {canvas} = this, {width, height} = filmSize(innerWidth, innerHeight, this.app.renderer.getPixelRatio());
    canvas.width = width; canvas.height = height; this.c.imageSmoothingQuality = 'high';
    const size = Math.max(12, Math.min(width, height) * .016), mark = this.mark = document.createElement('canvas');
    mark.width = Math.ceil(size * 8); mark.height = Math.ceil(size * 3); sign(mark.getContext('2d')!, mark.width, mark.height, size);
    this.warm = this.bare = !codec; if (!codec) return;
    const encoder: VideoEncoder = this.encoder = new VideoEncoder({
      output: (chunk, meta) => {
        if (this.encoder !== encoder) return;
        const d = meta?.decoderConfig;
        if (d?.description) {
          const avcC = bytes(d.description);
          // Other rules for reading them from here on: what came before belongs to another film.
          if (this.format && String(this.format.avcC) !== String(avcC)) this.store.clear();
          this.format = {avcC, colour: d.colorSpace};
        }
        if (!this.warm) {this.warm = true; this.key = -Infinity; this.missed = 0; return;}
        const data = new Uint8Array(chunk.byteLength); chunk.copyTo(data); this.store.add({data, key: chunk.type === 'key', at: chunk.timestamp});
      },
      error: e => {if (this.encoder === encoder) {this.encoder = undefined; this.stop(); this.failed(e);}},
    });
    encoder.configure(setting(codec, width, height, hard));
  }

  stop() {
    const {encoder} = this; this.encoder = undefined; this.warm = this.bare = false; if (encoder && encoder.state !== 'closed') encoder.close();
    this.store.clear(); this.ear.stop(); this.format = undefined; this.last = this.due = this.key = -Infinity; this.missed = 0;
    this.canvas.width = this.canvas.height = 1;
  }

  /** The picture that is on the canvas now, shown at `t` (ms). */
  take(t: number) {
    // (A display of 60 or 144 Hz never hits a thirtieth of a second exactly: the nearest one, with its own true time.)
    if (t < this.due - 4 || t <= this.last) return;
    this.due = Math.max(this.due + 1000 / RATE, t + 500 / RATE);
    const {encoder, canvas, c, mark} = this, {width: W, height: H} = canvas, from = this.app.renderer.domElement;
    if (encoder && encoder.encodeQueueSize > WAITING) {if (this.warm) this.missed++; return;}
    const place = fit(from.width, from.height, W, H);
    if (place[0] > .5 || place[1] > .5) {c.fillStyle = '#0c0f10'; c.fillRect(0, 0, W, H);}
    c.drawImage(from, ...place);
    // One picture melts into the next in the page, not in the scene (see Watching.dissolve).
    const veil = document.getElementById('dissolve') as HTMLCanvasElement | null;
    if (veil && !veil.hidden && veil.width > 1) {c.globalAlpha = Number(getComputedStyle(veil).opacity) || 0; c.drawImage(veil, ...place); c.globalAlpha = 1;}
    c.drawImage(mark!, W - mark!.width, H - mark!.height);
    this.last = t;
    if (!encoder) return;
    const key = t - this.key > KEY - 8; if (key) this.key = t;
    const frame = new VideoFrame(canvas, {timestamp: Math.round(t * 1000), duration: Math.round(1e6 / RATE)});
    try {encoder.encode(frame, {keyFrame: key});} finally {frame.close();}
  }

  /** All that is there, as a file. The camera goes on running. */
  async film(): Promise<{data: Uint8Array<ArrayBuffer>; seconds: number; heard: boolean} | null> {
    const {encoder} = this; if (!encoder) return null;
    // Some pictures are still on their way.
    this.key = -Infinity; await encoder.flush();
    const {format} = this, pieces = [...this.store.pieces]; if (!pieces.length || !format) return null;
    const {width, height} = this.canvas, start = Math.min(...pieces.map(p => p.at)), end = Math.max(...pieces.map(p => p.at)) + 1e6 / RATE;
    const sound = await this.ear.track(start / 1000, end / 1000);
    return {data: mp4({width, height, ...format, pieces, end, sound}), seconds: (end - start) / 1e6, heard: !!sound};
  }
}
