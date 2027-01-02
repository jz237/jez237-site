import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {Sound, type Heard} from '../lib/Sound';
import {LOOPS, TAKES, loop, loopPieces, loudest, take, type LoopKind} from '../lib/SoundBank';
import {THUNDER, thunder, type Thunder, type ThunderKind} from '../lib/StormSounds';
import {habitat} from './locomotion-fixture';
import {StormCourse, type Strike} from '../lib/StormCourse';
import {Weather} from '../lib/Weather';
import {mulberry32} from '../lib/Textures';

const DT = 1 / 60, SR = 48000;
const finish = <T>(work: Generator<void, T>) => {for (let n = 1; ; n++) {const {done, value} = work.next(); if (done) return {value: value as T, pieces: n};}};
/** Shares of the power between these edges (Hz). */
function shares(x: Float32Array, sr: number, edges: number[]) {
  const sums = edges.slice(1).map(() => 0), n = 1024, hop = Math.max(n, Math.floor(x.length / 24));
  for (let s = 0; s + n <= x.length || s === 0; s += hop) for (let k = 1; k < n / 2; k++) {
    const f = k * sr / n, band = edges.findIndex((e, i) => f >= e && f < edges[i + 1]); if (band < 0 || band >= sums.length) continue;
    const c = 2 * Math.cos(2 * Math.PI * k / n); let a = 0, b = 0;
    for (let i = 0; i < n; i++) {const y = (x[s + i] ?? 0) * (.5 - .5 * Math.cos(2 * Math.PI * i / n)) + c * a - b; b = a; a = y;}
    sums[band] += a * a + b * b - c * a * b;
  }
  const all = sums.reduce((a, b) => a + b); return sums.map(s => s / all);
}
const level = (x: Float32Array, from: number, to: number) => {let sum = 0; for (let i = from; i < to; i++) sum += x[i] ** 2; return Math.sqrt(sum / (to - from));};

/** Enough of an audio context to see what is asked of it. */
class Param {
  value = 0; aims: number[] = [];
  setValueAtTime(v: number) {assert.ok(Number.isFinite(v)); this.value = v;}
  setTargetAtTime(v: number, at: number, time: number) {assert.ok(Number.isFinite(v + at) && time > 0); this.value = v; this.aims.push(v);}
  cancelScheduledValues() {}
}
class Node {
  gain = new Param(); pan = new Param(); playbackRate = new Param(); frequency = new Param(); Q = new Param(); threshold = new Param(); knee = new Param(); ratio = new Param(); attack = new Param(); release = new Param();
  type = ''; buffer: any; loop = false; loopEnd = 0; to: Node[] = []; at = -1; until = Infinity; onended?: () => void;
  constructor(readonly kind: string) {}
  connect(n: Node) {this.to.push(n); return n;}
  disconnect() {this.to = [];}
  start(at = 0) {assert.ok(this.buffer); this.at = at;}
  stop(at = 0) {this.until = at;}
  /** What lies between it and the ear. */
  way(): string[] {return [this.kind, ...this.to.flatMap(n => n.way())];}
}
class Context {
  currentTime = 0; sampleRate = SR; state = 'suspended'; destination = new Node('out'); nodes: Node[] = []; buffers: any[] = [];
  private make(kind: string) {const n = new Node(kind); this.nodes.push(n); return n;}
  createGain() {return this.make('gain');} createStereoPanner() {return this.make('pan');} createDynamicsCompressor() {return this.make('limit');} createBiquadFilter() {return this.make('low');} createBufferSource() {return this.make('source');}
  createBuffer(channels: number, length: number, rate: number) {const data = Array.from({length: channels}, () => new Float32Array(length)), b = {duration: length / rate, length, rate, channels, getChannelData: (i: number) => data[i]}; this.buffers.push(b); return b;}
  resume() {this.state = 'running'; return Promise.resolve();} suspend() {this.state = 'suspended'; return Promise.resolve();}
}
function set() {
  Object.assign(globalThis, {document: {hidden: false, addEventListener() {}}});
  const ctx = new Context(); let opened = 0;
  const camera = new THREE.PerspectiveCamera(33, 1.6); camera.position.set(0, .2, .8); camera.updateMatrixWorld(true);
  const heard: Heard = {brain: {heat: 1, habits: {}}, rig: {motion: {speed: 0}, tailPoint: () => new THREE.Vector3()}, insects: {}, surface: {groundAt: () => 0, kindAt: () => 0}, treads: {rubbed: 0}};
  const sound = new Sound(camera, () => {opened++; return ctx as unknown as AudioContext;}); sound.listen(heard);
  const run = (seconds: number, each?: () => void) => {for (let i = 0; i < Math.round(seconds * 60); i++) {each?.(); if (sound.on) sound.step(DT); if (ctx.state === 'running') ctx.currentTime += DT;}};
  /** How loud a steady sound is held. */
  const held = (kind: LoopKind) => (sound as any).steady.get(kind)?.level ?? 0;
  /** Thunder comes from buffers of its own speeds, through a filter. */
  const rolls = () => ctx.nodes.filter(n => n.kind === 'source' && n.at >= 0 && n.to[0]?.kind === 'low');
  return {ctx, sound, heard, run, held, rolls, get opened() {return opened;}};
}

test('the sneeze is short, sharp and high; the breath of a yawn is long, soft and without a note; claws skip over scales', () => {
  for (let n = 0; n < TAKES.sneeze.takes; n++) {
    const x = take('sneeze', n, SR)[0], [low, , high] = shares(x, SR, [0, 1000, 3000, 20000]); assert.ok(low < .1 && high > .6, `${low} ${high}`);
    const top = loudest(x, SR, .004); assert.ok(level(x, 0, 288) > top * .35, 'there at once'); assert.ok(level(x, Math.floor(.07 * SR), Math.floor(.075 * SR)) < top * .08, 'and gone');
  }
  for (const kind of ['gape', 'sigh'] as const) for (let n = 0; n < TAKES[kind].takes; n++) {
    const sr = TAKES[kind].rate, x = take(kind, n, sr)[0], s = shares(x, sr, Array.from({length: 41}, (_, i) => i * 200)); assert.ok(Math.max(...s) < .2, 'no band stands out'); assert.ok(level(x, 0, 480) < loudest(x, sr) * .2, 'it swells');
  }
  for (let n = 0; n < TAKES.scales.takes; n++) {
    const x = take('scales', n, SR)[0]; let clicks = 0, e = 0, slow = 0; for (let i = 0; i < x.length; i++) {const y = Math.abs(x[i]); e += (y - e) * .02; slow += (y - slow) * .0015; if (e > slow * 2.1) {clicks++; i += 48; e = slow;}}
    assert.ok(clicks >= 6, `${clicks} separate catches`); assert.ok(shares(x, SR, [0, 1500, 20000])[1] > .7);
    // A rasp, not the crackle of a bad contact: no catch stands out from the rest like a spark.
    const w = .02 * SR; let top = 0, where = 0; for (let i = 0; i + w < x.length; i += 48) {const l = level(x, i, i + w); if (l > top) {top = l; where = i;}} const spark = x.subarray(where, where + w).reduce((a, v) => Math.max(a, Math.abs(v)), 0) / top; assert.ok(spark < 5, `${spark}`);
  }
});

test('thunder: overhead it tears and then rolls for seconds, far off it only rolls, and no two are alike', () => {
  const seen: Thunder[] = [];
  for (const kind of ['crack', 'near', 'far'] as ThunderKind[]) for (let n = 0; n < 5; n++) {
    const {value: t, pieces} = finish(thunder(kind, n)), [L, R] = t.sides, sr = t.rate; seen.push(t); assert.ok(pieces > 10, 'made in small pieces'); assert.equal(L.length, Math.round(sr * THUNDER[kind].seconds));
    let peak = 0; for (const x of t.sides) {for (const v of x) {assert.ok(Number.isFinite(v)); peak = Math.max(peak, Math.abs(v));} assert.ok(Math.abs(x[0]) < .01 && Math.abs(x.at(-1)!) < 1e-4);}
    assert.ok(peak > .85 && peak < 1.0001); let same = 0; for (let i = 0; i < L.length; i++) same += L[i] * R[i]; assert.ok(same / L.length < .9 * level(L, 0, L.length) * level(R, 0, R.length), 'wide');
    const [deep, small, mid, high] = shares(L, sr, [0, 120, 400, 1000, sr / 2]);
    if (kind === 'crack') {assert.ok(mid + high > .35, `${mid} ${high}`); assert.ok(level(L, 0, Math.floor(t.clap * .5 * sr)) < level(L, Math.floor(t.clap * sr), Math.floor((t.clap + .05) * sr)) * .6, 'it tears before it breaks');}
    else {
      assert.ok(small > .18, `something for a small loudspeaker: ${small}`); assert.ok(high < .06 && (kind === 'near' || mid < .05), `${kind} ${deep} ${mid} ${high}`);
      // Six seconds on it can still be heard; and it comes in claps.
      assert.ok(level(L, 6 * sr, 7 * sr) > level(L, 0, 2 * sr) * .02, 'a long tail'); const e = Array.from({length: 28}, (_, i) => level(L, Math.floor(i * .25 * sr), Math.floor((i + 1) * .25 * sr))); assert.ok(e.filter((v, i) => i && v > e[i - 1] * 1.15).length >= 3, 'irregular');
      if (kind === 'far') assert.ok(level(L, 0, Math.floor(.05 * sr)) < .1 * loudest(L, sr, .2), 'no knock at its beginning');
    }
  }
  for (const a of seen) for (const b of seen) if (a !== b && a.rate === b.rate && a.sides[0].length === b.sides[0].length) {let s = 0; for (let i = 0; i < a.sides[0].length; i++) s += a.sides[0][i] * b.sides[0][i]; assert.ok(Math.abs(s) / a.sides[0].length < .5 * level(a.sides[0], 0, a.sides[0].length) * level(b.sides[0], 0, b.sides[0].length));}
});

test('rain, wind and crickets go round without a seam, in pieces', () => {
  for (const kind of ['rainLeft', 'rainRight', 'windLeft', 'windRight', 'gust', 'chorusLeft', 'chorusRight'] as LoopKind[]) {
    const x = loop(kind), n = x.length, sr = LOOPS[kind].rate, w = Math.floor(.03 * sr); assert.ok(finish(loopPieces(kind)).pieces >= 5);
    // The curve runs on over the seam as it does anywhere else, and so does its strength.
    const bend = (i: number) => Math.abs(x[(i + n - 1) % n] - 2 * x[i % n] + x[(i + 1) % n]); let most = 0; for (let i = 2; i < n - 2; i++) most = Math.max(most, bend(i)); assert.ok(bend(0) <= most && bend(n - 1) <= most, kind);
    if (kind.startsWith('chorus')) continue;
    const about = level(Float32Array.from([...x.subarray(n - w), ...x.subarray(0, w)]), 0, 2 * w); assert.ok(about > .03 && about < .3, `${kind} ${about}`);
  }
  const [low, , high] = shares(loop('gust'), 12000, [0, 300, 2500, 6000]); assert.ok(low > .03 && high < .1, 'nothing whistles');
});

test('habits tell of breath and strokes when they happen, and go the same way whether anybody listens or not', () => {
  const go = (what: 'yawn' | 'scratch' | 'wipe' | 'sneeze', listen: boolean) => {
    const was = Math.random; let s = 4711; Math.random = () => {s = Math.imul(s, 1664525) + 1013904223 >>> 0; return s / 4294967296;};
    try {
      const a = habitat(), b = a.brain as any, h = b.habits, told: {t: number; what: string; jaw: number}[] = [], poses: number[] = []; let t = 0;
      b.heat = 1; h.on = false; for (let i = 0; i < 180; i++) b.update(DT); h.on = true; h.wait = 1e9;
      const note = (say: string, p: THREE.Vector3) => {assert.ok(Number.isFinite(p.x + p.y + p.z) && p.distanceTo(a.rig.snout) < .25); told.push({t, what: say, jaw: a.rig.inputs.jaw});};
      if (listen) {h.onYawn = (p: THREE.Vector3, part: string) => note(part, p); h.onStroke = (w: string, p: THREE.Vector3, k: number) => {assert.ok(k > .5 && k <= 1); note(w, p);}; h.onSneeze = (p: THREE.Vector3) => note('sneeze', p);}
      assert.ok(h.begin(what)); for (; h.doing && t < 20; t += DT) {b.update(DT); for (const bone of a.lizard.bones) poses.push(bone.matrix.elements[12], bone.matrix.elements[13]);}
      return {told, poses, t};
    } finally {Math.random = was;}
  };
  const yawn = go('yawn', true).told; assert.deepEqual(yawn.map(e => e.what), ['in', 'out', 'shut', 'shut']); assert.ok(yawn[0].t < .3 && yawn[1].t > 2.1 && yawn[1].t < 2.5 && yawn[1].jaw > 1.1 && yawn[2].jaw < .15);
  const rakes = go('scratch', true).told, every = rakes.slice(1).map((e, i) => e.t - rakes[i].t); assert.ok(rakes.length >= 6, `${rakes.length}`); for (const d of every) assert.ok(d > .14 && d < .23, `a stroke every ${d} s`);
  const rubs = go('wipe', true).told; assert.ok(rubs.length >= 2 && rubs.length <= 5); assert.equal(go('sneeze', true).told.length, 2);
  for (const what of ['yawn', 'scratch', 'sneeze'] as const) assert.deepEqual(go(what, false).poses, go(what, true).poses, what);
});

test('a storm is silent while sound is off, is heard when it is switched on in the middle, and ends', () => {
  const s = set(); s.sound.prepareWeather(); s.sound.weather(.8, .7); s.sound.thunder(1, .5); s.run(3); assert.equal(s.opened, 0, 'nothing exists');
  s.sound.toggle(); s.run(6); assert.ok(s.held('rainLeft') > 0 && s.held('windRight') > 0 && s.held('gust') > 0, 'it rains already'); assert.equal(s.rolls().length, 0, 'thunder that has gone by is not made up for');
  assert.ok(s.ctx.nodes.some(n => n.kind === 'source' && !n.loop && n.at >= 0), 'single drops');
  s.sound.weather(NaN, 1); s.sound.thunder(NaN, 0); s.sound.thunder(.5, Infinity); s.run(1);
  s.sound.weather(0, 0); s.run(8); for (const kind of ['rainLeft', 'rainRight', 'windLeft', 'windRight', 'gust'] as LoopKind[]) assert.equal(s.held(kind), 0);
  const s2 = set(); s2.sound.toggle(); s2.run(6); const before = s2.ctx.buffers.length; s2.run(5); assert.equal(s2.ctx.buffers.length, before, 'without a storm nothing is made for one');
});

test('thunder comes when it is due, past the limiter, never too loud, slower in slow motion, and is given back afterwards', () => {
  const s = set(); s.sound.toggle(); s.run(3); s.sound.prepareWeather(); s.run(8);
  s.sound.thunder(1, 2); s.run(1.9); assert.equal(s.rolls().length, 0); s.run(.2); const now = s.rolls(); assert.equal(now.length, 3, 'crack, body and the rolling behind');
  for (const n of now) assert.ok(!n.way().includes('limit')); assert.ok(s.ctx.nodes.some(n => n.kind === 'source' && n.way().includes('limit')));
  const sum = now.reduce((a, n) => a + n.to[0].to[0].gain.value, 0); assert.ok(sum > .35 && sum < .65, `peak at most ${sum}`);
  const rate = now[1].playbackRate.value; s.sound.pace = .2; s.run(.1); assert.ok(now[1].playbackRate.value < rate * .6); s.sound.pace = 1; s.run(.1); assert.ok(Math.abs(now[1].playbackRate.value - rate) < 1e-6);
  // Asked for without any warning it comes as soon as it is made; far off it is only the rolling, and much fainter.
  const t = set(); t.sound.toggle(); t.run(3); t.sound.thunder(0, 0); t.run(4); const far = t.rolls(); assert.ok(far.length === 1 || far.length === 2); assert.ok(far[0].to[0].frequency.value < 600 && far[0].to[0].to[0].gain.value < .08);
  // Ten at once are not ten times as loud.
  for (let i = 0; i < 10; i++) t.sound.thunder(1, 0); t.run(.5); assert.ok(t.rolls().length <= 9, `${t.rolls().length}`);
  // Switched off it breaks off and nothing waits.
  t.sound.toggle(); assert.equal((t.sound as any).rolls.length + (t.sound as any).brewing.length, 0);
  s.run(120); assert.equal((s.sound as any).claps.size, 0, 'the long buffers are not kept');
});

test('in a whole storm every flash has its thunder, in its time; switched on in the middle, sound has it some seconds later', () => {
  for (const seed of [12345, 777, 3, 4]) for (const on of [0, 20]) {
    const s = set(), weather = new Weather(), course = new StormCourse(weather, mulberry32(seed)), due: {s: Strike; at: number}[] = [], rang: [number, number][] = []; let t = 0, heard = 0, lost = 0;
    course.onFlash = f => {s.sound.thunder(f.near, f.late); due.push({s: f, at: t + f.late});};
    const sound = s.sound as any, strike = sound.strike; sound.strike = function (near: number) {const before = s.rolls().length; strike.call(this, near); const i = due.findIndex(d => d.s.near === near); assert.ok(i >= 0 && t - due[i].at < (on ? 3 : .05), `${t - due[i]?.at} s late`); if (s.rolls().length > before) {heard++; rang.push([near, t]);} else {lost++; assert.ok(rang.some(([n, at]) => n >= near && t - at < .12), `${seed}: ${near} is lost`);} due.splice(i, 1);};
    if (!on) {s.sound.toggle(); s.run(6); s.sound.prepareWeather(); s.run(6);}
    for (; !course.over && t < 120; t += DT) {if (on && !s.sound.on && t >= on) {s.sound.toggle(); due.length = 0;} course.step(DT, {busy: false, atDoor: course.t > 4, sheltered: course.t > 9}); s.sound.weather(weather.rain, weather.wind); s.run(DT);}
    assert.ok(course.over && heard >= (on ? 3 : 8) && lost <= 1, `${seed}: ${heard} heard, ${lost} lost`); assert.ok(due.every(d => on && d.at < on + 6), `${due.length} never came`); assert.ok(sound.rolls.length <= 3);
  }
});

test('crickets swell after dark, are louder than before, fall silent in the rain and come back slowly', () => {
  const s = set(); s.sound.toggle(); s.run(6); assert.equal(s.held('chorusLeft'), 0);
  s.heard.brain.heat = 0; s.run(5); const early = s.held('chorusLeft'); s.run(40); const mean = () => {let sum = 0; for (let i = 0; i < 30; i++) {s.run(1); sum += (s.held('chorusLeft') + s.held('chorusRight')) / 60;} return sum;};
  const late = mean(); assert.ok(early > 0 && early < late * .6, `${early} ${late}`); assert.ok(late > .015 * 2.2 && late < .08, `${late}`);
  const chirps = s.ctx.nodes.filter(n => n.kind === 'source' && n.buffer && Math.abs(n.buffer.duration - TAKES.caller.seconds) < .001); assert.ok(chirps.length > 20, `one sings near the window: ${chirps.length}`);
  assert.ok(new Set(chirps.slice(0, 8).map(c => c.playbackRate.value)).size === 1, 'always on his own note');
  s.sound.weather(.6, .5); s.run(3.5); assert.equal(s.held('chorusLeft'), 0, 'silent in the rain'); s.run(6);
  s.sound.weather(0, 0); s.run(3); assert.equal(s.held('chorusLeft'), 0); s.run(8); const back = s.held('chorusLeft'); assert.ok(back > 0 && back < late * .6, `${back}`); s.run(40); assert.ok(mean() > late * .8);
  s.heard.brain.heat = 1; s.run(3); assert.equal(s.held('chorusRight'), 0);
  // Opened at midnight, they are at it already.
  const t = set(); t.heard.brain.heat = 0; t.sound.toggle(); t.run(6); assert.ok(t.held('chorusLeft') > late * .5);
});
