import type {Sound} from './Sound';
import {PACKET, type FilmSound} from './Mp4';
import {layOut, type Heard, type Mark} from './SoundTrack';

/** AAC, two sides. */
const CODEC = 'mp4a.40.2', BITS = 160000;

/**
 * Keeps the last seconds of what is heard, as it is: 2 MB for eleven seconds,
 * on the audio thread's own word for when. It becomes AAC only when a clip is made.
 */
export class Ear {
  private heard: Heard[] = [];
  private marks: Mark[] = [];
  private node?: AudioWorkletNode;
  private source?: AudioNode;
  private loaded?: Promise<boolean>;
  private run = 0;
  private rate = 48000;
  /** So many samples of silence come out of this device's encoder before what was put in. */
  private static delay?: Promise<number>;

  constructor(private sound: Sound) {}

  /** Once per picture while filming, at the moment `t` (ms) at which it is worked out. Listens as soon as there is anything to hear. */
  hear(t: number, keep: number) {
    const {outlet} = this.sound, {marks, heard} = this;
    while (marks.length && marks[0].t < t - keep) marks.shift();
    while (heard.length && (!marks.length && !outlet || marks.length && heard[0].from / this.rate < marks[0].c - .3)) heard.shift();
    if (!outlet) return;
    const ctx = outlet.context as AudioContext;
    if (!this.node) {if (!this.loaded) void this.join(ctx, outlet); return;}
    if (ctx.state === 'running' && marks[marks.length - 1]?.t !== t) marks.push({t, c: ctx.currentTime});
  }
  private async join(ctx: AudioContext, outlet: AudioNode) {
    const run = this.run;
    try {
      if (!('AudioWorkletNode' in window) || !('AudioEncoder' in window)) throw 0;
      await (this.loaded = ctx.audioWorklet.addModule(new URL('./EarWorklet.js', import.meta.url)).then(() => true));
      if (run !== this.run) return void (this.loaded = undefined);
      this.rate = ctx.sampleRate;
      const node = this.node = new AudioWorkletNode(ctx, 'ear', {numberOfOutputs: 0, channelCount: 2, channelCountMode: 'explicit'});
      node.port.onmessage = e => this.heard.push(e.data); outlet.connect(node); this.source = outlet;
    } catch {this.loaded = Promise.resolve(false);}
  }

  /** Stops listening and forgets. */
  stop() {
    this.run++; this.heard = []; this.marks = [];
    if (this.node) {this.node.port.postMessage(0); this.node.port.onmessage = null; this.source!.disconnect(this.node);}
    this.node = this.source = undefined; this.loaded = undefined;
  }

  /** What was heard from `start` to `end` (ms), as a sound for the film. Null if there was none, or this browser cannot write it. */
  async track(start: number, end: number): Promise<FilmSound | null> {
    const {rate} = this, sides = this.heard.length ? layOut(this.heard, this.marks, rate, start, end) : null;
    if (!sides) return null;
    try {
      const config = {codec: CODEC, sampleRate: rate, numberOfChannels: 2, bitrate: BITS};
      if (!(await AudioEncoder.isConfigSupported(config)).supported) return null;
      // The encoder's own silence at the start stands where the first few hundredths of a second would be; so everything after it is in its place, whatever the player thinks of such silences.
      const delay = await (Ear.delay ??= silence(config)), {packets, asc} = await encode(config, sides.map(s => s.subarray(Math.min(delay, s.length))));
      return packets.length && asc ? {rate, channels: 2, config: asc, packets} : null;
    } catch (e) {console.warn(e); return null;}
  }
}

async function encode(config: AudioEncoderConfig, sides: Float32Array[]) {
  const packets: Uint8Array[] = []; let asc: Uint8Array | undefined, wrong: unknown;
  const encoder = new AudioEncoder({error: e => {wrong = e;}, output: (chunk, meta) => {
    const data = new Uint8Array(chunk.byteLength); chunk.copyTo(data); packets.push(data);
    const d = meta?.decoderConfig?.description; if (d && !asc) asc = bytes(d);
  }});
  try {
    encoder.configure(config);
    const all = sides[0].length, step = PACKET * 32;
    for (let at = 0; at < all; at += step) {
      const n = Math.min(step, all - at), data = new Float32Array(n * 2); data.set(sides[0].subarray(at, at + n)); data.set(sides[1].subarray(at, at + n), n);
      const piece = new AudioData({format: 'f32-planar', sampleRate: config.sampleRate, numberOfChannels: 2, numberOfFrames: n, timestamp: Math.round(at / config.sampleRate * 1e6), data});
      encoder.encode(piece); piece.close();
    }
    await encoder.flush();
  } finally {if (encoder.state !== 'closed') encoder.close();}
  if (wrong) throw wrong;
  return {packets, asc};
}
/** A copy of it, whatever it comes in. */
export function bytes(d: AllowSharedBufferSource) {return ('buffer' in d ? new Uint8Array(d.buffer, d.byteOffset, d.byteLength) : new Uint8Array(d)).slice();}

/** Encoders differ in how much silence they begin with, and none says: one knock goes through ours and back, and is looked for. */
async function silence(config: AudioEncoderConfig): Promise<number> {
  const usual = 1024;
  try {
    if (!('AudioDecoder' in window)) return usual;
    const at = 6000, knock = new Float32Array(12288); for (let i = 0; i < 48; i++) knock[at + i] = .8 * Math.cos(i * .9) * (1 - i / 48);
    const {packets, asc} = await encode(config, [knock, knock]); if (!asc) return usual;
    let n = 0, best = 0, found = at + usual;
    const decoder = new AudioDecoder({error: () => {}, output: d => {
      const x = new Float32Array(d.numberOfFrames); d.copyTo(x, {planeIndex: 0, format: 'f32-planar'});
      // Where it fits best, not merely where it is loudest: the code smears it a little.
      x.forEach((v, i) => {got[n + i] = v;}); n += x.length; d.close();
    }}), got = new Float32Array(65536);
    decoder.configure({codec: config.codec, sampleRate: config.sampleRate, numberOfChannels: 2, description: asc});
    packets.forEach((data, i) => decoder.decode(new EncodedAudioChunk({type: 'key', timestamp: Math.round(i * PACKET / config.sampleRate * 1e6), data})));
    await decoder.flush(); decoder.close();
    for (let i = 0; i + 48 < n; i++) {let s = 0; for (let k = 0; k < 48; k++) s += got[i + k] * knock[at + k]; if (s > best) {best = s; found = i;}}
    const delay = found - at;
    return best > 0 && delay >= 0 && delay < 5000 ? delay : usual;
  } catch {return usual;}
}
