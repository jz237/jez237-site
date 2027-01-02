import * as THREE from 'three';
import {LOOPS, TAKES, loopPieces, takePieces, type LoopKind, type Recipe, type TakeKind} from './SoundBank';
import {THUNDER, thunder, type ThunderKind} from './StormSounds';
import {mulberry32} from './Textures';
import {LEDGE} from './Layout';
import {TANK} from './Case';

type Place = {readonly x: number; readonly y: number; readonly z: number};
/** What is listened to. Everything is only read, or calls back; nothing here moves anything. */
export interface Heard {
  brain: {heat: number; onCrunch?: (p: THREE.Vector3, strength: number, soft?: number, wet?: boolean) => void; onMunch?: (p: THREE.Vector3, strength: number) => void;
    habits?: {onYawn?: (p: THREE.Vector3, part: 'in' | 'out' | 'shut') => void; onStroke?: (what: 'scratch' | 'wipe', p: THREE.Vector3, strength: number) => void}};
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
const LOUD: Record<TakeKind, number> = {sandFore: .13, sandHind: .18, stone: .15, wood: .15, scoop: .27, kick: .34, shell: .38, pulp: .20, leaves: .26, lap: .20, patter: .06, pulse: .36, knock: .30, hiss: .13, squish: .26, tock: .30, spray: .20, splash: .24, drip: .10, shutter: .16,
  sneeze: .34, gape: .095, sigh: .080, smack: .11, scales: .14, wipe: .10, caller: .10, drop: .055};
const STEADY: Record<LoopKind, number> = {chorusLeft: .050, chorusRight: .050, rainLeft: .050, rainRight: .050, windLeft: .075, windRight: .075, gust: .050, hum: .020, room: .028, drag: .14, roll: .055};
/** Sounds at once; the last few places are kept for the dragon's own. */
const VOICES = 14, SMALL = 9, FEW: Partial<Record<TakeKind, number>> = {patter: SMALL, drop: 6, caller: 8};
/** The hardest clap overhead and the faintest rolling far off, as peaks (1: the most there is). Below this nothing has to limit them, so nothing else is pushed down by them. */
const CLAP = .37, ROLL = .070;
/** So many of each sort are made for a storm, and kept this long after it (s). */
const SORTS: [ThunderKind, number][] = [['far', 4], ['near', 3], ['crack', 3]], KEEP = 90;
const P = new THREE.Vector3();
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x)), between = (u: number, a: number, b: number) => a * (b / a) ** u;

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
  /** Thunder has a way of its own past the limiter: it is made to fit, and a clap must not press down all the rest for seconds. */
  private deep!: GainNode;
  private takes = new Map<TakeKind, AudioBuffer[]>();
  private last = new Map<TakeKind, number>();
  /** Work to be done, one piece a step; what answers true is not done yet. */
  private missing: (() => void | boolean)[] = [];
  /** What is wanted only now and then, made when everything else is there. */
  private later: (() => void | boolean)[] = [];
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
    if (brain.habits) {brain.habits.onYawn = (p, part) => this.yawn(p, part); brain.habits.onStroke = (what, p, strength) => what === 'scratch' ? this.rake(p, strength) : this.rub(p, strength);}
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
    const out = ctx.createGain(), limit = ctx.createDynamicsCompressor(), after = ctx.createGain(), deep = ctx.createGain();
    out.gain.value = deep.gain.value = 0;
    limit.threshold.value = -16; limit.knee.value = 10; limit.ratio.value = 14; limit.attack.value = .002; limit.release.value = .12;
    // The limiter turns everything up by a fixed amount of its own accord; this takes it back.
    after.gain.value = .458;
    out.connect(limit); limit.connect(after); deep.connect(after); after.connect(ctx.destination);
    this.out = out; this.deep = deep; this.end = after; this.ctx = ctx;
    for (const kind of Object.keys(TAKES) as TakeKind[]) this.takes.set(kind, []);
    for (const kind of this.wanted) this.prepare(kind);
    // One of each first, then the others.
    const rare = (kind: TakeKind) => (TAKES[kind] as Recipe).rare;
    for (let n = 0; n < 8; n++) for (const kind of Object.keys(TAKES) as TakeKind[]) if (n < TAKES[kind].takes && !this.wanted.has(kind) && !(TAKES[kind] as Recipe).late) rare(kind) ? this.later.push(this.making(kind, n)) : this.missing.push(() => this.make(kind, n));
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

  private make(kind: TakeKind, n: number) {const piece = this.making(kind, n); while (piece()) {/* all at once */}}
  /** One piece at each call; true as long as there are more. */
  private making(kind: TakeKind, n: number) {
    let work: ReturnType<typeof takePieces>;
    return () => {const {done, value} = (work ??= takePieces(kind, n, (TAKES[kind] as Recipe).rate ?? this.ctx!.sampleRate)).next(); if (done) this.keep(kind, value as [Float32Array, Float32Array]); return !done;};
  }
  private keep(kind: TakeKind, sides: [Float32Array, Float32Array]) {
    const ctx = this.ctx!, {space = 0, rate = ctx.sampleRate}: Recipe = TAKES[kind];
    const buffer = ctx.createBuffer(2, sides[0].length + Math.ceil(space * rate), rate);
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
  private rest() {this.fade(0, .025); this.hush(0); clearTimeout(this.resting); this.resting = setTimeout(() => {if (!this.on) this.halt();}, 180);}
  private halt() {this.ctx!.suspend?.()?.catch?.(() => {});}
  private fade(to: number, time: number, from?: number) {
    const now = this.ctx!.currentTime;
    for (const [{gain}, full] of [[this.out, 1], [this.deep, 1 / .458]] as [GainNode, number][]) {gain.cancelScheduledValues(now); if (from !== undefined) gain.setValueAtTime(from * full, now); gain.setTargetAtTime(to * full, now, time);}
  }

  /** Once per step of the simulation, after everything has moved. Call it only while `on`. */
  step(dt: number) {
    this.time += dt;
    if (!this.live) return;
    this.asked = false;
    // Several steps may be worked out before one picture; their sounds still come one after another.
    const now = this.ctx!.currentTime;
    this.at = Math.max(now + .005, Math.min(this.at + dt * .9, now + .12));
    const job = this.missing.shift(); if (job) {if (job() === true) this.missing.unshift(job);} else if (!this.forge() && this.later.length && !this.later[0]()) this.later.shift();
    const {heard} = this;
    if (!heard) return;
    this.rubbing += (heard.treads.rubbed / dt - this.rubbing) * (1 - Math.exp(-dt / .09));
    if (this.brewing.length || this.rolls.length) this.roll();
    if (this.chorus > 0) this.sing();
    if (this.time >= this.nextAmbience) {this.nextAmbience = this.time + .1; this.ambience(heard);}
  }

  private ambience({brain, rig, insects}: Heard) {
    const day = brain.heat, night = clamp(1 - day * 1.4, 0, 1), lamp = this.hear(this.lamp);
    this.evening(night); this.storm();
    this.hold('hum', day * lamp.gain, lamp.pan); this.hold('room', .35 + .65 * day, 0);
    const tail = this.hear(rig.tailPoint(5));
    // Slow dragging is silent: grains roll instead of rubbing.
    this.hold('drag', clamp((this.rubbing - .05) / .45, 0, 1) ** 1.3 * tail.gain, tail.pan, .05);
    const round = insects.rolling?.(), way = round && this.hear(round.pos);
    if (way || this.steady.has('roll')) this.hold('roll', way ? round!.level ** .8 * way.gain : 0, way ? way.pan : 0, .05);
  }

  /** Lets a steady sound glide to a level. It exists only while it can be heard. */
  private hold(kind: LoopKind, level: number, pan: number, time = .35, rate = 1) {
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
      const work = loopPieces(kind);
      this.missing.push(() => {const {done, value: x} = work.next(); if (!done || !x) return true; s.buffer = ctx.createBuffer(1, x.length, LOOPS[kind].rate); s.buffer.getChannelData(0).set(x); return false;});
      return;
    }
    if (!s.source) {
      s.source = ctx.createBufferSource(); s.source.buffer = s.buffer; s.source.loop = true;
      s.gain = ctx.createGain(); s.gain.gain.value = 0; s.source.connect(s.gain);
      s.pan = this.aim(s.gain, pan); s.source.start(ctx.currentTime, this.r() * s.buffer.duration); s.level = 0;
    }
    if (Math.abs(to - s.level) > s.level * .03) {s.level = to; s.gain!.gain.setTargetAtTime(to, ctx.currentTime, time);}
    if (Math.abs(s.source.playbackRate.value - rate) > .01) s.source.playbackRate.setTargetAtTime(rate, ctx.currentTime, .1);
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
    if (!this.room(this.at + seconds, FEW[kind] ?? VOICES)) return;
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
  // Its small habits.
  sneeze(p: Place, force: number) {this.play('sneeze', p, .25 + .75 * force);}
  /** Drawn in as the jaws open, let go as they close, and a small wet sound of the tongue when they have met. */
  yawn(p: Place, part: 'in' | 'out' | 'shut' = 'in') {this.play(part === 'in' ? 'gape' : part === 'out' ? 'sigh' : 'smack', p, part === 'shut' ? .6 + .4 * this.r() : 1);}
  /** One rake of its claws over its own scales; one stroke of a paw over its face. */
  rake(p: Place, strength: number) {this.play('scales', p, strength);}
  rub(p: Place, strength: number) {this.play('wipe', p, strength);}
  /** Thunder, heard `late` seconds after this call: `near` 1 cracks overhead, 0 only rolls far off. */
  thunder(near: number, late: number) {
    if (!this.on || !Number.isFinite(near + late)) return;
    this.prepareWeather(); if (this.brewing.length < 8) this.brewing.push({near: clamp(near, 0, 1), at: this.time + Math.max(0, late)});
  }
  private brewing: {near: number; at: number}[] = [];
  private rolls: {sources: AudioBufferSourceNode[]; gain: GainNode; rate: number; near: number; start: number; end: number; bass: number}[] = [];
  private claps = new Map<ThunderKind, {buffer: AudioBuffer; clap: number}[]>();
  /** Another one each time, and other ones in the next storm. */
  private flashes = 0; private lastStorm = -Infinity; private forging?: {kind: ThunderKind; work: ReturnType<typeof thunder>};
  /** Call it when a storm has been chosen, some seconds before the first thunder: what it needs is then made in small pieces. Not needed for anything to work, and nothing happens while sound is off. */
  prepareWeather() {this.lastStorm = this.time; if (this.ctx) this.prepare('drop');}

  /** One piece of the next thunder that is missing, as soon as the everyday sounds are made; false if there is none. */
  private forge() {
    if (this.time - this.lastStorm > KEEP) {if (this.claps.size && !this.rolls.length) {this.claps.clear(); this.forging = undefined;} return false;}
    if (!this.forging) {
      // One of each sort first.
      let next: ThunderKind | undefined, most = 1;
      for (const [kind, n] of SORTS) {const share = (this.claps.get(kind)?.length ?? 0) / n; if (share < most) {most = share; next = kind;}}
      if (!next) return false;
      this.forging = {kind: next, work: thunder(next, this.flashes++)};
    }
    const {kind, work} = this.forging, {done, value} = work.next();
    if (!done || !value) return true;
    const buffer = this.ctx!.createBuffer(2, value.sides[0].length, value.rate); value.sides.forEach((x, i) => buffer.getChannelData(i).set(x));
    this.claps.set(kind, [...this.claps.get(kind) ?? [], {buffer, clap: value.clap}]); this.forging = undefined; return true;
  }

  /** Lets thunder begin when its time has come, and go slower while the picture does. */
  private roll() {
    const ctx = this.ctx!, now = ctx.currentTime, {bass} = this;
    this.brewing = this.brewing.filter(t => {
      if (this.time < t.at) return true;
      if (this.claps.has('far') && (t.near < .3 || this.claps.has('near') && this.claps.has('crack'))) {this.strike(t.near); return false;}
      // Not ready yet: a little later is better than never.
      return this.time < t.at + 4;
    });
    this.rolls = this.rolls.filter(roll => {
      if (now > roll.end) return false;
      if (Math.abs(bass - roll.bass) > .02) {for (const s of roll.sources) s.playbackRate.setTargetAtTime(roll.rate * bass, now, .08); roll.end = now + (roll.end - now) * roll.bass / bass; roll.bass = bass;}
      return true;
    });
  }
  private hush(time: number) {
    this.brewing = [];
    for (const {sources, gain} of this.rolls) {if (time) gain.gain.setTargetAtTime(0, this.ctx!.currentTime, time); for (const s of sources) s.stop(this.ctx!.currentTime + .2 + 4 * time);}
    this.rolls = [];
  }

  private strike(near: number) {
    const ctx = this.ctx!, now = ctx.currentTime + .005, {bass, r} = this, loud = near > .3, size = ROLL + (CLAP - ROLL) * near ** 1.25;
    // (What falls into the very moment of one at least as near is lost in it.)
    if (this.rolls.some(roll => now - roll.start < .12 && roll.near >= near)) return;
    // No flash goes unheard: the oldest, by now only a murmur under the new one, ends a little sooner.
    if (this.rolls.length > 2) {const {gain, sources} = this.rolls.shift()!; gain.gain.setTargetAtTime(0, now, .25); for (const s of sources) s.stop(now + 1.5);}
    // Another one still rolling makes way: two claps on top of each other would be too much.
    for (const old of this.rolls) old.gain.gain.setTargetAtTime(Math.min(1, .25 / (.2 + near + old.near)), now, .25);
    const gain = ctx.createGain(), sources: AudioBufferSourceNode[] = [], rate = between(r(), .84, 1.14); let end = 0;
    gain.gain.value = 1; gain.connect(this.deep);
    const any = (kind: ThunderKind) => {const all = this.claps.get(kind)!; return all[Math.floor(r() * all.length)];};
    const layer = ({buffer}: {buffer: AudioBuffer}, level: number, cut: number, start: number, own: number) => {
      const source = ctx.createBufferSource(), g = ctx.createGain(), low = ctx.createBiquadFilter();
      source.buffer = buffer; source.playbackRate.value = own * bass; g.gain.value = level; low.type = 'lowpass'; low.frequency.value = cut; low.Q.value = .5;
      source.connect(low); low.connect(g);
      // The same flash from the other side is another one.
      let to: AudioNode = g; if (ctx.createStereoPanner) {const pan = ctx.createStereoPanner(); pan.pan.value = (r() - .5) * .9; g.connect(pan); to = pan;}
      to.connect(gain); source.onended = () => {source.disconnect(); low.disconnect(); g.disconnect(); to.disconnect();};
      source.start(start); end = Math.max(end, start + buffer.duration / own / bass); sources.push(source);
    };
    if (loud) {
      const share = clamp((near - .3) / .6, 0, 1), crack = any('crack'), sharp = rate * between(r(), .95, 1.05), lead = Math.max(0, crack.clap / sharp / bass - .018);
      // What comes from farther off has lost its edge on the way.
      layer(crack, size * .50 * share, 700 * 11 ** share, now, sharp);
      layer(any('near'), size * (1.05 - .33 * share), 420 * 7 ** share, now + lead * share, rate);
      layer(any('far'), size * .26, 500, now + lead + between(r(), .4, 1.4), rate * between(r(), .85, 1));
    } else {
      layer(any('far'), size * .78, between(r(), 260, 560), now, rate);
      // Sometimes two arms of it, one behind the other.
      if (r() < .6) layer(any('far'), size * .45, between(r(), 200, 400), now + between(r(), 1, 4), rate * between(r(), .8, .95));
    }
    this.rolls.push({sources, gain, rate, near, start: now, end, bass});
  }
  /** Steady rain on sand and glass and wind (0..1), told whenever they change; 0, 0 when it is over. */
  weather(rain: number, wind: number) {
    if (!Number.isFinite(rain + wind)) return;
    this.rain = clamp(rain, 0, 1); this.wind = clamp(wind, 0, 1);
  }
  private rain = 0; private wind = 0;
  /** How hard it blows just now: gusts come and go as they like, each on its own side. */
  private gust = {now: .4, to: .5, until: 0, pan: 0};
  private nextDrop = 0;

  /** Ten times a second. */
  private storm() {
    const {rain, wind, gust, bass, r} = this, any = rain > 0 || wind > 0;
    if (any) this.prepareWeather();
    if (!any && !this.steady.has('rainLeft') && !this.steady.has('windLeft')) return;
    if (this.time > gust.until) {gust.to = r() < .4 ? .7 + .3 * r() : .18 + .4 * r(); gust.until = this.time + (gust.to > .6 ? 1.2 + 2.5 * r() : 2 + 5 * r()); gust.pan = (r() - .5) * 1.2;}
    gust.now += (gust.to - gust.now) * (gust.to > gust.now ? .085 : .045);
    const blow = wind * gust.now;
    if (wind > 0 || this.steady.has('windLeft')) {
      this.hold('windLeft', blow * (1 - .3 * gust.pan), -.6, .5, bass); this.hold('windRight', blow * (1 + .3 * gust.pan), .6, .5, bass); this.hold('gust', wind * gust.now ** 2.4, gust.pan, .5, bass);
    }
    if (rain > 0 || this.steady.has('rainLeft')) {
      // The wind throws it against the window by the handful.
      const fall = rain ** .8 * (.82 + .36 * blow); this.hold('rainLeft', fall, -.75, .5, bass); this.hold('rainRight', fall * (.94 + .12 * gust.now), .75, .5, bass);
    }
    // Some hit the pane close by, never in any order.
    for (let k = 0; rain > .04 && this.time >= this.nextDrop && k < 3; k++) {
      this.nextDrop = Math.max(this.nextDrop, this.time - .1) - Math.log(1 - .98 * r()) / (1 + 7 * rain * (.5 + gust.now));
      this.play('drop', P.set((r() - .5) * 3.2, .1 + .9 * r(), -1 - .5 * r()), (.15 + 1.1 * r() ** 3) * (.6 + .4 * rain), .85 + .4 * r());
    }
  }

  /** The crickets outside: how far they have come back since it was light, or since the last rain. */
  private chorus = -1; private evenings = 0; private lull = 0;
  private solo = {next: 0, left: 0, every: .4, pan: 0, level: 0, rate: 1, take: 0};
  private evening(night: number) {
    const {solo, r} = this, wet = this.rain > .05 || this.wind > .6;
    if (night <= 0) {this.chorus = Math.max(0, this.chorus - .05); solo.left = 0; solo.next = this.time + 5; if (this.steady.has('chorusLeft')) {this.hold('chorusLeft', 0, -.75, .6); this.hold('chorusRight', 0, .75, .6);} return;}
    // Opened in the middle of the night, they are at it already. In the evening one after another begins; rain stops them at once, and after it they take their time.
    if (this.chorus < 0) this.chorus = wet ? 0 : .7;
    if (wet) this.lull = this.time + 5;
    this.chorus = clamp(this.chorus + (wet ? -.06 : this.time > this.lull ? .1 / 28 : 0), 0, 1); this.evenings += .1; this.prepare('caller');
    const t = this.evenings, all = night * this.chorus ** .7, breath = (a: number, b: number, p: number) => 1 + .17 * Math.sin(t / a + p) + .13 * Math.sin(t / b + 2 * p);
    this.hold('chorusLeft', all * breath(4.3, 9.1, 1), -.75, .6); this.hold('chorusRight', all * breath(5.2, 7.7, 2.6), .75, .6);
    // Now and then one sings near the window, for half a minute perhaps, and then not.
    if (wet || this.chorus < .3) {solo.left = 0; solo.next = this.time + 6 + 8 * r();}
  }
  /** His chirps keep time, so they are not left to the tenth of a second. */
  private sing() {
    const {solo, r} = this, takes = this.takes.get('caller')!;
    if (this.chorus < .3 || this.time < solo.next || !takes.length) return;
    if (!solo.left) Object.assign(solo, {left: 14 + Math.floor(r() * 46), every: .37 + .13 * r(), pan: (r() < .5 ? -1 : 1) * (.25 + .55 * r()), level: .22 + .78 * r() ** 1.4, rate: .97 + .06 * r(), take: Math.floor(r() * takes.length)});
    const {bass} = this, seconds = takes[solo.take % takes.length].duration / solo.rate;
    if (this.room(this.at + seconds / bass, FEW.caller)) {
      const e = this.camera.matrixWorld.elements, far = 2.5;
      this.voice(takes[solo.take % takes.length], P.set(e[12] + e[0] * solo.pan * far - e[8] * far * .7, e[13], e[14] + e[2] * solo.pan * far - e[10] * far * .7), LOUD.caller * solo.level * 2.4 * (.85 + .3 * r()) * Math.min(1, this.chorus * 1.3), solo.rate, seconds);
    }
    solo.left--; solo.next = this.time + (solo.left ? solo.every * (.97 + .06 * r()) : 7 + 22 * r());
  }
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
