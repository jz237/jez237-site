import * as THREE from 'three';
import {LOOPS, TAKES, loop, take, type LoopKind, type Recipe, type TakeKind} from './SoundBank';
import {mulberry32} from './Textures';
import {LEDGE} from './Layout';
import {TANK} from './Case';

type Place = {readonly x: number; readonly y: number; readonly z: number};
/** What is listened to. Everything is only read, or calls back; nothing here moves anything. */
export interface Heard {
  brain: {heat: number; onCrunch?: (p: THREE.Vector3, strength: number, soft?: number, wet?: boolean) => void; onMunch?: (p: THREE.Vector3, strength: number) => void};
  rig: {readonly motion: {speed: number}; onFootDown?: (p: THREE.Vector3, front: boolean) => void; tailPoint(i: number): THREE.Vector3};
  insects: {
    onChirp?: (c: {pos: THREE.Vector3}, pulses: number, period: number, strength: number) => void;
    onHop?: (c: {pos: THREE.Vector3}, strength: number) => void; onLand?: (c: {pos: THREE.Vector3}, strength: number) => void;
    rolling?: () => {pos: THREE.Vector3; level: number} | null;
  };
  /** `kindAt` as Surface has it: 2 is wood; anything else standing above the sand is stone. */
  surface: {groundAt(x: number, z: number): number; kindAt(x: number, z: number): number};
  treads: {readonly rubbed: number};
}

/** How loud each thing is half a metre away; the takes themselves are all equally strong. */
const LOUD: Record<TakeKind, number> = {sandFore: .13, sandHind: .18, stone: .15, wood: .15, scoop: .27, kick: .34, shell: .38, pulp: .20, leaves: .26, lap: .20, patter: .06, pulse: .36, knock: .30, hiss: .13, squish: .26, tock: .30, spray: .20, splash: .24, drip: .10, shutter: .16};
const STEADY: Record<LoopKind, number> = {chorusLeft: .015, chorusRight: .015, hum: .020, room: .028, drag: .14, roll: .055};
/** Sounds at once; the last few places are kept for the dragon's own. */
const VOICES = 14, SMALL = 9;
const P = new THREE.Vector3();
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/**
 * What can be heard in the terrarium. Nothing exists until the visitor asks for
 * it; the sounds are then worked out one by one between two steps of the
 * simulation, and an event costs one source, one gain and one pan.
 */
export class Sound {
  /** The visitor wants to hear it. */
  on = false;
  /** What time runs at in the picture: in slow motion everything sounds lower, longer and a little farther off. */
  pace = 1;
  private ctx?: AudioContext;
  private out!: GainNode;
  private takes = new Map<TakeKind, AudioBuffer[]>();
  private last = new Map<TakeKind, number>();
  private missing: (() => void)[] = [];
  private steady = new Map<LoopKind, {buffer?: AudioBuffer; gain?: GainNode; pan?: StereoPannerNode; source?: AudioBufferSourceNode; level: number; idle: number}>();
  /** When each voice falls silent. */
  private busy: number[] = [];
  /** Its own dice: the animals' are not touched. */
  private r = mulberry32(20261226);
  /** The moment on the audio clock that belongs to this step of the simulation. */
  private at = 0;
  private time = 0;
  private dug = -1;
  private nextAmbience = 0;
  private rubbing = 0;
  private notes = new WeakMap<object, number>();
  private males = 0;
  private heard?: Heard;
  private lamp = {x: LEDGE.x, y: TANK.h, z: LEDGE.z};
  private resting?: ReturnType<typeof setTimeout>;

  constructor(private camera: THREE.Camera, private open = () => new AudioContext({latencyHint: 'balanced'})) {}

  listen(to: Heard) {
    this.heard = to;
    const {brain, rig, insects} = to;
    brain.onCrunch = (p, strength, soft = 0, wet = false) => wet ? this.play('squish', p, strength) : this.bite(p, strength, clamp(soft, 0, 1));
    brain.onMunch = (p, strength) => this.play('leaves', p, .4 + .6 * strength);
    rig.onFootDown = (p, front) => this.foot(p, front);
    insects.onChirp = (c, pulses, period, strength) => this.chirp(c, pulses, period, strength);
    insects.onHop = (c, strength) => this.play('patter', c.pos, .5 + .5 * clamp(strength, 0, 1));
    insects.onLand = (c, strength) => this.play('patter', c.pos, .7 + .7 * clamp(strength, 0, 1), .84);
  }

  /** A press has asked for sound, and none has come yet. */
  private asked = false;

  /** Must be called from a click or a key press. False if this browser has no sound to give. */
  toggle(): boolean {
    // Lit but silent, because the system stopped it: the press brings it back. If that has just been tried, it switches off.
    if (this.on && (this.live || this.asked)) {this.on = false; this.rest(); return true;}
    try {if (!this.ctx) this.build(this.open());} catch {this.ctx = undefined; return false;}
    this.on = this.asked = true; this.wake(); return true;
  }

  private get live() {return this.on && this.ctx?.state === 'running';}

  /** Where all that is heard comes out, for whoever records it; undefined while the visitor hears nothing. */
  get outlet(): AudioNode | undefined {return this.on ? this.end : undefined;}
  private end?: AudioNode;

  private build(ctx: AudioContext) {
    const out = ctx.createGain(), limit = ctx.createDynamicsCompressor(), after = ctx.createGain();
    out.gain.value = 0;
    limit.threshold.value = -16; limit.knee.value = 10; limit.ratio.value = 14; limit.attack.value = .002; limit.release.value = .12;
    // The limiter turns everything up by a fixed amount of its own accord; this takes it back.
    after.gain.value = .458;
    out.connect(limit); limit.connect(after); after.connect(ctx.destination);
    this.out = out; this.end = after; this.ctx = ctx;
    for (const kind of Object.keys(TAKES) as TakeKind[]) this.takes.set(kind, []);
    for (const kind of this.wanted) this.prepare(kind);
    // One of each first, then the others.
    for (let n = 0; n < 8; n++) for (const kind of Object.keys(TAKES) as TakeKind[]) if (n < TAKES[kind].takes && !this.wanted.has(kind) && !(TAKES[kind] as Recipe).late) this.missing.push(() => this.make(kind, n));
    document.addEventListener('visibilitychange', () => {if (this.on) document.hidden ? this.halt() : this.wake();});
  }

  /** Asks for the sounds of something that is not always about, before it is heard for the first time. */
  prepare(kind: TakeKind) {
    if (this.ctx && this.takes.get(kind)!.length) return;
    if (this.ctx && !this.made.has(kind)) {this.made.add(kind); for (let n = 0; n < TAKES[kind].takes; n++) this.missing.push(() => this.make(kind, n));}
    this.wanted.add(kind);
  }
  private wanted = new Set<TakeKind>();
  private made = new Set<TakeKind>();

  private make(kind: TakeKind, n: number) {
    const ctx = this.ctx!, sides = take(kind, n, ctx.sampleRate), {space = 0}: Recipe = TAKES[kind];
    const buffer = ctx.createBuffer(2, sides[0].length + Math.ceil(space * ctx.sampleRate), ctx.sampleRate);
    sides.forEach((x, i) => buffer.getChannelData(i).set(x)); this.takes.get(kind)!.push(buffer);
  }

  private wake() {
    const ctx = this.ctx!; clearTimeout(this.resting);
    const from = ctx.state === 'running' ? undefined : 0;
    // Refused or interrupted, it stays silent until the next time the page is shown or the button is pressed.
    ctx.resume?.()?.catch?.(() => {});
    if (!document.hidden) this.fade(1, .06, from);
  }
  /** Under a finger, if sound is on but stopped: after a call or another app a phone lets it go on only at a touch. */
  touched() {if (this.on && this.ctx && this.ctx.state !== 'running' && !document.hidden) this.wake();}
  /** Fades out, then the audio thread stops altogether. */
  private rest() {this.fade(0, .025); clearTimeout(this.resting); this.resting = setTimeout(() => {if (!this.on) this.halt();}, 180);}
  private halt() {this.ctx!.suspend?.()?.catch?.(() => {});}
  private fade(to: number, time: number, from?: number) {const {out: {gain}, ctx} = this, now = ctx!.currentTime; gain.cancelScheduledValues(now); if (from !== undefined) gain.setValueAtTime(from, now); gain.setTargetAtTime(to, now, time);}

  /** Once per step of the simulation, after everything has moved. Call it only while `on`. */
  step(dt: number) {
    this.time += dt;
    if (!this.live) return;
    this.asked = false;
    // Several steps may be worked out before one picture; their sounds still come one after another.
    const now = this.ctx!.currentTime;
    this.at = Math.max(now + .005, Math.min(this.at + dt * .9, now + .12));
    this.missing.shift()?.();
    const {heard} = this;
    if (!heard) return;
    this.rubbing += (heard.treads.rubbed / dt - this.rubbing) * (1 - Math.exp(-dt / .09));
    if (this.time >= this.nextAmbience) {this.nextAmbience = this.time + .1; this.ambience(heard);}
  }

  private ambience({brain, rig, insects}: Heard) {
    const day = brain.heat, night = clamp(1 - day * 1.4, 0, 1), lamp = this.hear(this.lamp);
    this.hold('chorusLeft', night, -.75); this.hold('chorusRight', night, .75);
    this.hold('hum', day * lamp.gain, lamp.pan); this.hold('room', .35 + .65 * day, 0);
    const tail = this.hear(rig.tailPoint(5));
    // Slow dragging is silent: grains roll instead of rubbing.
    this.hold('drag', clamp((this.rubbing - .05) / .45, 0, 1) ** 1.3 * tail.gain, tail.pan, .05);
    const round = insects.rolling?.(), way = round && this.hear(round.pos);
    if (way || this.steady.has('roll')) this.hold('roll', way ? round!.level ** .8 * way.gain : 0, way ? way.pan : 0, .05);
  }

  /** Lets a steady sound glide to a level. It exists only while it can be heard. */
  private hold(kind: LoopKind, level: number, pan: number, time = .35) {
    const ctx = this.ctx!, to = level * STEADY[kind];
    let s = this.steady.get(kind);
    if (!s) this.steady.set(kind, s = {level: 0, idle: 0});
    if (to < 2e-5) {
      if (s.level) {s.level = 0; s.gain!.gain.setTargetAtTime(0, ctx.currentTime, time);}
      if (s.source && ++s.idle > 30) {s.source.stop(); s.source.disconnect(); s.gain!.disconnect(); s.pan?.disconnect(); s.source = s.gain = s.pan = undefined;}
      return;
    }
    s.idle = 0;
    if (!s.buffer) {
      // Working one out takes a few milliseconds: one at a time, and then heard from the next turn on.
      if (this.missing.length) return;
      this.missing.push(() => {const x = loop(kind); s.buffer = ctx.createBuffer(1, x.length, LOOPS[kind].rate); s.buffer.getChannelData(0).set(x);});
      return;
    }
    if (!s.source) {
      s.source = ctx.createBufferSource(); s.source.buffer = s.buffer; s.source.loop = true;
      s.gain = ctx.createGain(); s.gain.gain.value = 0; s.source.connect(s.gain);
      s.pan = this.aim(s.gain, pan); s.source.start(ctx.currentTime, this.r() * s.buffer.duration); s.level = 0;
    }
    if (Math.abs(to - s.level) > s.level * .03) {s.level = to; s.gain!.gain.setTargetAtTime(to, ctx.currentTime, time);}
    if (s.pan && Math.abs(s.pan.pan.value - pan) > .02) s.pan.pan.setTargetAtTime(pan, ctx.currentTime, .1);
  }

  /** From the camera: louder close by, though never as steeply as in the open, and to the side where it is seen. */
  private hear(p: Place) {
    const e = this.camera.matrixWorld.elements, dx = p.x - e[12], dy = p.y - e[13], dz = p.z - e[14], d = Math.max(.05, Math.hypot(dx, dy, dz));
    return {gain: Math.min(1.5, (.6 / (d + .1)) ** .65), pan: clamp((dx * e[0] + dy * e[1] + dz * e[2]) / d * 1.35, -.8, .8)};
  }
  private aim(from: AudioNode, pan: number) {
    const {ctx, out} = this;
    if (!ctx!.createStereoPanner) {from.connect(out); return undefined;}
    const node = ctx!.createStereoPanner(); node.pan.value = pan; from.connect(node); node.connect(out);
    return node;
  }

  /** How much lower a slowed sound is: by the full measure a bite would be nothing but a rumble. */
  private get bass() {return this.pace < .999 ? Math.max(.4, this.pace ** .45) : 1;}

  /** A place for one more sound until `end`, if there is one. */
  private room(end: number, places = VOICES) {
    const now = this.ctx!.currentTime; this.busy = this.busy.filter(t => t > now);
    if (this.busy.length >= places) return false;
    this.busy.push(end); return true;
  }

  private voice(buffer: AudioBuffer, p: Place, level: number, rate: number, seconds: number, start = this.at) {
    const ctx = this.ctx!, {gain, pan} = this.hear(p), source = ctx.createBufferSource(), g = ctx.createGain();
    const {bass} = this; if (bass !== 1) {rate *= bass; seconds /= bass; level *= .55 + .45 * bass;}
    source.buffer = buffer; source.playbackRate.value = rate; g.gain.value = level * gain; source.connect(g);
    const side = this.aim(g, clamp(pan + (this.r() - .5) * .08, -.85, .85));
    source.onended = () => {source.disconnect(); g.disconnect(); side?.disconnect();};
    source.start(start); source.stop(start + seconds);
    return {source, g};
  }

  /** One event: another take than last time, a little higher or lower, a little louder or softer. */
  private play(kind: TakeKind, p: Place, strength: number, rate = 1) {
    if (!this.live || !Number.isFinite(p.x + p.y + p.z + strength)) return;
    const takes = this.takes.get(kind)!;
    if (!takes.length) return;
    this.at = Math.max(this.at, this.ctx!.currentTime + .005);
    const was = this.last.get(kind) ?? 0, n = takes.length > 1 ? (was + 1 + Math.floor(this.r() * (takes.length - 1))) % takes.length : 0, buffer = takes[n];
    const own = rate * (.92 + .16 * this.r()), seconds = buffer.duration / own;
    if (!this.room(this.at + seconds, kind === 'patter' ? SMALL : VOICES)) return;
    this.last.set(kind, n);
    this.voice(buffer, p, LOUD[kind] * clamp(strength, 0, 2) * (.8 + .4 * this.r()), own, seconds);
  }

  /** The first bites are all shell; then it is more and more the wet that is heard, with now and then a piece that still cracks. */
  private bite(p: THREE.Vector3, strength: number, soft: number) {
    const crisp = strength * (1 - soft) ** 1.3 * (soft ? .55 + .7 * this.r() : 1), wet = strength * soft ** .6;
    if (crisp > .06) this.play('shell', p, crisp);
    if (wet > .06) this.play('pulp', p, wet);
  }

  /** How high water stands at a place, while there is any to step into. */
  water?: (x: number, z: number) => number;
  spray(p: Place) {this.play('spray', p, 1);}
  splash(p: Place, strength: number) {this.play('splash', p, strength, 1.25 - .35 * clamp(strength, 0, 1.4));}
  drip(p: Place, strength = 1) {this.play('drip', p, strength);}

  private foot(p: THREE.Vector3, front: boolean) {
    if (!this.live || !this.heard) return;
    if (this.water && p.y < this.water(p.x, p.z) - .002) {this.splash(p, front ? .45 : .6); return;}
    const {surface, rig} = this.heard, hurry = clamp(rig.motion.speed / .4, 0, 1.3), strength = .5 + .85 * hurry;
    if (p.y - surface.groundAt(p.x, p.z) < .0025) this.play(front ? 'sandFore' : 'sandHind', p, strength, 1 + .08 * hurry);
    else this.play(surface.kindAt(p.x, p.z) === 2 ? 'wood' : 'stone', p, strength * (front ? .8 : 1));
  }

  /** The sand is thrown over a few steps; that is one stroke, and one sound. */
  dig(p: THREE.Vector3, strength: number, kick: boolean) {
    const same = this.time - this.dug < .09; this.dug = this.time;
    if (!same) this.play(kick ? 'kick' : 'scoop', p, .5 + .5 * clamp(strength, 0, 1.4));
  }
  lap(p: THREE.Vector3) {this.play('lap', p, 1);}
  /** A fingertip on the pane. */
  knock(p: THREE.Vector3) {this.play('knock', p, 1);}
  /** The dragon's own breath, driven out hard. */
  hiss(p: THREE.Vector3, strength: number) {this.play('hiss', p, strength);}
  /** Something light and round against stone, wood or glass; and on sand. */
  tock(p: THREE.Vector3, strength: number, rate = 1) {this.play('tock', p, strength, rate);}
  patter(p: THREE.Vector3, strength: number) {this.play('patter', p, strength, .7);}
  /** A photograph is taken: heard where the camera is, and at its own speed even while the picture is slowed. */
  shutter() {if (!this.live) return; const {pace} = this; this.pace = 1; this.play('shutter', P.setFromMatrixPosition(this.camera.matrixWorld), 1); this.pace = pace;}

  private chirp(c: {pos: THREE.Vector3}, pulses: number, period: number, strength: number) {
    const takes = this.live && this.takes.get('pulse')!, n = clamp(Math.round(pulses), 1, 6);
    if (!takes || !takes.length || !(period > 0) || !(strength > 0)) return;
    this.at = Math.max(this.at, this.ctx!.currentTime + .005);
    const every = clamp(period * (.98 + .04 * this.r()), .036, .2), seconds = n * every;
    if (!this.room(this.at + seconds)) return;
    // Every male has a note of his own and keeps to it.
    let who = this.notes.get(c);
    if (who === undefined) this.notes.set(c, who = this.males++);
    const level = LOUD.pulse * clamp(strength, 0, 1.5);
    const {source, g} = this.voice(takes[who % takes.length], c.pos, 0, 1, seconds), {gain} = this.hear(c.pos), longer = 1 / this.bass;
    // One pulse and the pause after it, going round. The first is the faintest; the steps fall in the pauses.
    if (n > 1) {source.loop = true; source.loopEnd = every;}
    for (let i = 0; i < n; i++) g.gain.setValueAtTime(level * gain * (n > 1 ? .7 + .3 * i / (n - 1) : 1) * (.94 + .12 * this.r()), this.at + (i ? i * every * longer - .001 : 0));
  }
}
