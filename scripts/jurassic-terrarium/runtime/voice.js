import { applyChannels, loadLevels } from './levels.js';
import { Vector3 } from 'three';
import { Storm } from './storm.js';
import { recordings } from './recordings.js';
import { SoundLibrary } from './sound-library.js';

const screen = new Vector3(),
  mouth = new Vector3();
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// Cue, close gain, pitch ratio, minimum wait and mixer channel. All
// recordings are level-matched before encoding. Distance, attention
// and individual variation are applied at the instant of the action.
const cues = {
  roar: ['roar', 0.53, 0.94, 8],
  boom: ['growl', 0.2, 0.86, 8],
  stalk: ['growl', 0.24, 0.97, 5.5],
  sniff: ['breath', 0.22, 1, 2.6],
  snore: ['rest', 0.115, 0.83, 5.8],
  contact: ['horn', 0.245, 1.02, 6],
  answer: ['horn', 0.202, 1.11, 5],
  grunt: ['horn', 0.242, 0.92, 3],
  bellow: ['signal', 0.34, 1.04, 6],
  hiss: ['rest', 0.19, 1.32, 4],
  peep: ['young', 0.197, 0.82, 2.1],
  rumble: ['long', 0.29, 0.87, 9],
  purr: ['growl', 0.145, 0.77, 7],
  croak: ['croak', 0.181, 0.96, 5.6],
  crop: ['bite', 0.138, 0.96, 0.52, 'detail'],
  tear: ['strip', 0.167, 0.91, 0.64, 'detail'],
  branch: ['leaves', 0.151, 0.97, 0.8, 'detail'],
  drink: ['sip', 0.148, 1, 1.64, 'detail'],
  wings: ['flight', 0.151, 1.09, 3.3, 'detail'],
  splash: ['splash', 0.257, 1.01, 0.9, 'detail'],
  shell: ['shell', 0.219, 0.88, 0.91, 'detail'],
  land: ['fern', 0.079, 0.93, 0.52, 'detail'],
  step: ['fern', 0.066, 1, 0.44, 'steps'],
  grove: ['sky', 0.111, 1, 5.8, 'habitat'],
  frog: ['night', 0.167, 1, 4.8, 'habitat'],
};

export class Voices {
  constructor(ctx, mod) {
    this.ctx = ctx;
    this.mod = mod;
    this.levels = loadLevels();
    ctx.audio?.setVolume?.(this.levels.master / 100);
    if (!this.levels.master || this.levels.muted) ctx.audio?.setMuted?.(true);
    this.last = {};
    this.cool = {};
    this.active = new Map();
    this.seed = Math.floor(Math.random() * 4294967295);
  }

  random() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  get engine() {
    const a = this.ctx.audio;
    if (!a?.running || !a.engine || a.muted || a._hidden || document.hidden) return null;
    return a.engine;
  }

  prepare(night = 0) {
    const engine = this.engine;
    if (!engine) return;
    if (this.library?.engine !== engine) {
      this.active.clear();
      this.cool = {};
      this.library = new SoundLibrary(engine);
      applyChannels(this.library, this.levels, true);
      this.storm = new Storm(this, this.library);
      this.requestAt = this.moveAt = 0;
    }
    const now = engine.ac.currentTime;
    this.move(now);
    if (now >= this.requestAt) {
      this.requestAt = now + 0.25;
      this.library.start(night);
    }
    return this.library;
  }

  place(pos) {
    const camera = this.ctx.camera;
    const dist = camera.position.distanceTo(pos);
    screen.copy(pos).project(camera);
    const behind = screen.z > 1 || screen.z < -1;
    if (!Number.isFinite(screen.x)) screen.x = 0;
    const across = Math.max(0, Math.abs(screen.x) - 0.82);
    const gain = (behind ? 0.38 : 1 - 0.42 * clamp(across)) / Math.hypot(1, dist / 8.45);
    const pan = clamp(screen.x * (behind ? -0.4 : 0.74), -0.85, 0.85);
    return { dist, gain, pan };
  }

  // The head can be several body widths from the root on a long neck.
  // Use the last rendered bones, never a second pose or skeleton update.
  origin(d, wing = false) {
    return d.headBone && !wing ? mouth.setFromMatrixPosition(d.headBone.matrixWorld) : d.root.position;
  }

  // Smooth the changing location independently of the attack and release.
  // One animal can move across the entire scene during a long call or a cut.
  move(now) {
    if (now < this.moveAt || !this.active.size) return;
    this.moveAt = now + 0.04;
    for (const t of this.active.values()) {
      if (!t) continue;
      const { dist, gain, pan } = this.place(this.origin(t.subject, t.wing));
      const level = clamp(gain / t.start, 0.17, 2.6);
      t.volume.setTargetAtTime(level, now, 0.091);
      t.pan?.setTargetAtTime(pan, now, 0.063);
      t.tone.setTargetAtTime(Math.min(t.ceiling, 13900 / (1 + dist * 0.072)), now, 0.13);
    }
  }

  play(kind, pos, size = 1, surface = 'ground', animal = null) {
    const cue = cues[kind];
    if (!cue || !pos) return;
    const d = animal || (cue[4] && kind !== 'wings' ? null : this.mod.dinos.find((o) => o.root?.position === pos));
    if (d && !cue[4] && kind !== 'croak') d._callT = 1.1;
    const e = this.engine;
    if (!e || this.library?.engine !== e) return;
    const { ac } = e,
      t0 = ac.currentTime + 0.014;
    if (this.cool[kind] > t0 || this.active.size >= 7) return;
    let [name, level, rate, gap, bus = 'calls'] = cue;
    if (!this.levels[bus]) return;
    const follow = this.mod.guide?.follow;
    const subject = !!d && d === follow;
    const wing = kind === 'wings';
    const moves = d?.root && (bus === 'calls' || wing);
    const { dist, gain, pan } = this.place(moves ? this.origin(d, wing) : pos);
    const extra = bus === 'steps' || bus === 'detail';
    if (bus === 'steps') {
      // One shared gate, even on quadrupeds. Only close, visible
      // steps can rustle. No bass oscillator, drum or impact layer.
      if (dist > 5.25 || (follow && !subject) || Math.abs(screen.x) > 1.16 || Math.abs(screen.y) > 1.24 || screen.z > 1)
        return;
      name = surface === 'water' ? 'water' : surface === 'mud' || surface === 'gravel' ? 'soil' : 'fern';
      if (name === 'water') {
        level = 0.087;
        gap = 0.74;
      }
      if (surface === 'snow') rate *= 0.76;
      level *= clamp((5.25 - dist) / 3.47) * clamp(0.42 + size * 0.18, 0.4, 1.08);
      gap += 0.42 * this.random();
    } else if (bus === 'detail') {
      if (this.cool.detail > t0 && kind !== 'shell' && kind !== 'splash') return;
      if (kind !== 'splash' && kind !== 'shell') {
        if (dist > 12) return;
        level *= clamp((12 - dist) / 8);
      }
      if (kind === 'splash' || kind === 'shell') level *= 1.13;
      if (kind === 'splash' && size < 0.7) {
        name = 'water';
        level *= 0.76;
      }
    } else if (bus === 'calls') {
      if (this.cool.group > t0 && !subject && kind !== 'roar' && kind !== 'answer') return;
      if (this.cool.answerWindow > t0 && kind === 'answer') return;
      if (kind === 'snore' && dist > 5) return;
      if (kind === 'sniff' && dist > 11) return;
      if (d?.sp.id === 'stegosaurus' && ['contact', 'answer', 'grunt'].includes(kind)) {
        name = kind === 'grunt' || (kind === 'contact' && this.random() < 0.58) ? 'trill' : 'hoot';
        level *= name === 'hoot' ? 0.73 : 0.96;
        rate *= name === 'hoot' ? 0.78 : 0.95;
      }
      if (d?.mind) rate *= 0.935 + 0.126 * d.mind.temper;
      if (follow && !subject) level *= 0.5;
      if (subject) level *= 1.1;
      if (kind === 'peep') level *= 0.82;
      // Calls carry further over the water than small movements. Keep
      // a clear foreground voice even when looking through the glass.
      level *= 1.11 + 0.62 * clamp((dist - 3) / 16);
    }

    const pack = extra ? 'foley' : 'calls';
    const buffer = this.library.get(pack);
    if (!buffer || level <= 0.001) return;
    const takes = recordings[pack].clips[name];
    let index = Math.floor(this.random() * takes.length);
    if (index === this.last[name] && takes.length > 1) index = (index + 1) % takes.length;
    this.last[name] = index;
    const [at, span] = takes[index];
    rate *= 0.946 + this.random() * 0.11;
    const length = (span * 0.001) / rate;
    this.cool[kind] = t0 + gap * (0.94 + 0.21 * this.random());
    if (bus === 'calls') {
      this.cool.group = t0 + Math.max(0.87, length * 0.89);
      this.cool.answerWindow = t0 + Math.min(0.62, length * 0.48);
      if (d && kind !== 'croak') d._callT = clamp(length, 0.46, 3);
    }
    if (bus === 'detail') this.cool.detail = t0 + 0.19;
    const volume = level * gain * (0.91 + this.random() * 0.13);
    if (bus === 'calls' && volume > 0.059) this.callUntil = Math.max(this.callUntil || 0, t0 + length + 0.24);
    const source = ac.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    const track = moves ? { subject: d, start: gain, wing } : null;
    const out = this.out(e, t0, volume, pan, bus, dist, length, source, track);
    this.active.set(source, track);
    source.onended = () => {
      this.active.delete(source);
      for (const node of out) node.disconnect();
      source.onended = null;
    };
    source.start(t0, at * 0.001, span * 0.001);
    source.stop(t0 + length + 0.015);
  }

  out(e, t0, volume, pan, bus, dist, len, source, track) {
    const { ac } = e;
    const g = ac.createGain(),
      filter = ac.createBiquadFilter();
    const nodes = [source, filter, g];
    filter.type = 'lowpass';
    filter.Q.value = 0.47;
    filter.frequency.value = Math.min(0.46 * ac.sampleRate, (bus === 'steps' ? 6250 : 13900) / (1 + dist * 0.072));
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(volume, t0 + (bus === 'steps' ? 0.035 : 0.009));
    g.gain.setValueAtTime(volume, t0 + len - 0.043);
    g.gain.linearRampToValueAtTime(0, t0 + len);
    source.connect(filter).connect(g);
    let end = g;
    if (track) {
      end = ac.createGain();
      track.volume = end.gain;
      track.tone = filter.frequency;
      track.ceiling = ac.sampleRate * 0.46;
      g.connect(end);
      nodes.push(end);
    }
    if (ac.createStereoPanner) {
      const panner = ac.createStereoPanner();
      panner.pan.value = pan;
      if (track) track.pan = panner.pan;
      nodes.push(panner);
      end.connect(panner);
      end = panner;
    }
    end.connect(this.library.buses[bus]);
    return nodes;
  }
}
