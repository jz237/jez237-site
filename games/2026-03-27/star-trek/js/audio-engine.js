// The mixing desk. One set of controls, two ways of building it: a single processor on the audio thread (audio-worklet.js),
// or, where worklets are missing, the same signal path from ordinary Web Audio nodes.
import { SR, hashStr } from './audio-dsp.js';

const MAX_VOICES = { sfx: 40, music: 56, song: 96 };
const CONTROL = { mus: 0, sfx: 1, ui: 2, duck: 3, hush: 4, wool: 5, dusk: 6, world: 7, hall: 8, strip: 9 };
const clampPan = p => Math.max(-1, Math.min(1, +p || 0));

/* ---------------------------------------------------------------- on the audio thread */
export async function workletBackend(ctx, bank) {
  await ctx.audioWorklet.addModule(new URL('./audio-worklet.js', import.meta.url));
  const node = new AudioWorkletNode(ctx, 'bellwether-desk', { numberOfInputs: 0, outputChannelCount: [2] });
  const door = ctx.createGain(); node.connect(door); door.connect(ctx.destination);
  let strips = 0, next = 1, bufs = 0, pings = 0; const sent = new Map(), waits = new Map(), out = [];
  let q = false;
  // everything said in one turn travels in one message
  const flush = () => { q = false; if (out.length) node.port.postMessage(out.splice(0)); };
  const say = m => { out.push(m); if (!q) { q = true; Promise.resolve().then(flush); } };
  node.port.onmessage = e => { const w = waits.get(e.data.pong); if (w) { waits.delete(e.data.pong); w(e.data); } };
  let crashed = null; node.onprocessorerror = () => crashed?.();
  return {
    kind: 'worklet', door,
    onCrash(f) { crashed = f; },
    addStrip(pan, send) { const i = strips++; say({ k: 'strip', i, pan, send }); return i; },
    control(name, segs, strip = 0) { say({ k: 'c', i: CONTROL[name] + (name === 'strip' ? strip : 0), s: segs }); },
    sound(id) {
      let s = sent.get(id); if (s) return s;
      const raw = bank.take(id); if (!raw) return null;
      s = { i: bufs++, base: raw.base, loop: raw.loop, dur: raw.L.length / SR }; sent.set(id, s);
      flush(); node.port.postMessage({ k: 'buf', i: s.i, L: raw.L, R: raw.R, loop: raw.loop, sr: SR }, bank.keep ? [] : raw.R ? [raw.L.buffer, raw.R.buffer] : [raw.L.buffer]);
      return s;
    },
    start(s, o) {
      const id = next++; say({ k: 'v', id, b: s.i, t: o.t, rate: o.sp, g: o.gain, att: o.att, off: o.off, rel: o.relTau, bus: o.strip ?? (o.ui ? 101 : 100), pan: o.pan, send: o.send, lp: o.lp, vib: o.vib, vf: o.vf, o: o.from, sk: o.skip * o.sp });
      return { release(at, tau) { say({ k: 'r', id, t: at, tau }); }, kill() { say({ k: 'x', id }); }, level(g, t, tau) { say({ k: 'l', id, g, t, tau }); } };
    },
    ping() { return new Promise(r => { const n = ++pings; waits.set(n, r); flush(); node.port.postMessage({ k: 'ping', n }); }); },
    close() { try { node.port.postMessage({ k: 'end' }); node.disconnect(); } catch { /* gone */ } },
  };
}

/* ---------------------------------------------------------------- from ordinary nodes */
export function nodeBackend(ctx, bank) {
  const G = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  const F = (type, f, q, to) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; };
  const door = G(1, ctx.destination), lid = ctx.createWaveShaper(), N = 4096, curve = new Float32Array(N + 1), KNEE = 0.52, TOP = 0.8, SPAN = 2.5;
  for (let i = 0; i <= N; i++) { const x = (i / N * 2 - 1) * SPAN, a = Math.abs(x); curve[i] = Math.sign(x) * (a < KNEE ? a : KNEE + (TOP - KNEE) * Math.tanh((a - KNEE) / (TOP - KNEE))); }
  lid.curve = curve; lid.oversample = '2x'; lid.connect(door);
  const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 14; lim.attack.value = 0.002; lim.release.value = 0.22;
  lim.connect(G(1 / SPAN, lid));
  const pre = F('highpass', 26, 0.7, G(0.62, lim)); // the compressor adds its own make-up gain
  const hush = G(1, pre), wool2 = F('lowpass', 20000, 0.5, hush), wool1 = F('lowpass', 20000, 0.6, wool2), dusk = F('lowpass', 20000, 0.4, wool1), world = G(1, dusk);
  const hallOut = G(0.9, world), hall = ctx.createConvolver(); hall.normalize = false; hall.connect(hallOut);
  const hallIn = G(1, hall); try { hall.buffer = bank.hall(ctx, 1.5); } catch { /* a dry room */ }
  const musDry = G(1, world), musWet = G(1, hallIn), duckDry = G(1, musDry), duckWet = G(1, musWet), sfxDry = G(1, world), sfxWet = G(1, hallIn), uiDry = G(1, pre), uiWet = G(1, hallIn);
  const P = { mus: [musDry.gain, musWet.gain], sfx: [sfxDry.gain, sfxWet.gain], ui: [uiDry.gain, uiWet.gain], duck: [duckDry.gain, duckWet.gain], hush: [hush.gain], wool: [wool1.frequency, wool2.frequency], dusk: [dusk.frequency], world: [world.gain], hall: [hallOut.gain] };
  const strips = [];
  const panner = (p, to) => { if (!ctx.createStereoPanner) return to; const n = ctx.createStereoPanner(); n.pan.value = p; n.connect(to); return n; };
  // every automation is an exponential approach from wherever the value is, so nothing can step
  const aim = (p, segs) => { p.cancelScheduledValues(segs[0][0]); for (const [t, v, tau] of segs) p.setTargetAtTime(v, t, tau); };
  return {
    kind: 'nodes', door, onCrash() {},
    addStrip(pan, send) { const out = G(1, duckDry), wet = G(send, duckWet), g = G(0), p = panner(pan, out); g.connect(p); (p === out ? g : p).connect(wet); strips.push(g); return strips.length - 1; },
    control(name, segs, strip) { for (const p of name === 'strip' ? [strips[strip].gain] : P[name]) aim(p, segs); },
    sound(id) { const b = bank.get(ctx, id); return b && { b: b.buffer, base: b.base, loop: b.loop, dur: b.buffer.duration }; },
    start(s, o) {
      const src = ctx.createBufferSource(), g = ctx.createGain(); let head = src, osc = null;
      src.buffer = s.b; src.playbackRate.value = o.sp; src.loop = s.loop;
      if (o.lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; f.Q.value = 0.5; src.connect(f); head = f; }
      head.connect(g);
      if (o.att) { g.gain.value = 0; g.gain.setValueAtTime(0, o.t); g.gain.setTargetAtTime(o.gain, o.t, o.att); if (o.off) g.gain.setTargetAtTime(0, o.off, o.relTau); } else g.gain.value = o.gain;
      if (o.vib) { const d = ctx.createGain(); osc = ctx.createOscillator(); osc.frequency.value = o.vf; d.gain.value = 0; d.gain.setValueAtTime(0, o.t); d.gain.setTargetAtTime(o.sp * o.vib, o.t + 0.35, 0.4); osc.connect(d); d.connect(src.playbackRate); osc.start(o.t); }
      if (o.strip !== undefined) g.connect(strips[o.strip]);
      else { const dry = o.ui ? uiDry : sfxDry, p = o.pan ? panner(o.pan, dry) : dry; g.connect(p); if (o.send > 0) { const w = G(o.send * (o.ui ? 0.6 : 1), o.ui ? uiWet : sfxWet); (p === dry ? g : p).connect(w); } }
      src.start(o.t, s.loop ? o.from * s.dur : o.skip * o.sp); if (o.end < 1e6) { src.stop(o.end); osc?.stop(o.end + 0.05); }
      src.onended = () => { try { g.disconnect(); osc?.stop(); } catch { /* fine */ } };
      return {
        release(at, tau) { aim(g.gain, [[at, 0, tau]]); try { src.stop(at + tau * 9); } catch { /* ended */ } },
        kill() { try { src.stop(0); osc?.stop(0); g.disconnect(); } catch { /* not started */ } },
        level(x, t, tau) { aim(g.gain, [[t, x, tau]]); },
      };
    },
    ping: () => Promise.resolve({ red: 1 }), close() {},
  };
}

/* ---------------------------------------------------------------- the desk itself */
export function createEngine(ctx, be) {
  const now = () => ctx.currentTime, voices = { sfx: [], music: [], song: [] };
  let stolen = 0, dropped = 0, peak = 0, hushEnd = 0, hushDeep = 0, duckEnd = 0, serial = 0;
  const prune = (list, t) => { for (let i = list.length - 1; i >= 0; i--) if (list[i].dead || list[i].end < t) { list[i].dead = true; list.splice(i, 1); } };
  function room(list, max, prio, t) { // voice stealing: the oldest of the least important fades in 15 ms
    prune(list, t);
    let n = 0; for (const v of list) if (!v.leaving) n++;
    if (n < max) return true;
    let worst = null, ws = 1e9;
    for (const v of list) { if (v.leaving) continue; const s = v.prio * 40 + v.loud * 12 * Math.exp(-(t - v.t0) * 0.9) - Math.max(0, t - v.t0); if (s < ws) { ws = s; worst = v; } }
    if (!worst || worst.prio > prio) { dropped++; return false; }
    worst.release(t, 0.015); stolen++;
    return true;
  }
  // The one way anything makes a sound. skip: seconds already gone by, for a struck sound joined part way through.
  function play(id, { ratio, rate = 1, t = 0, gain = 1, pan = 0, send = 0.3, dest = 'sfx', prio = 1, group = 'sfx', att = 0, dur = 0, rel = 0.3, lp = 0, vib = 0, skip = 0 } = {}) {
    const s = be.sound(id), T = now();
    if (!s || !(gain > 0.0005)) return null;
    t = Math.max(T, t || 0);
    const list = voices[group]; if (!room(list, MAX_VOICES[group], prio, T)) return null;
    const sp = ratio ? ratio / s.base : rate, long = s.loop || att > 0, life = s.dur / sp - skip;
    if (!(sp > 0.02 && sp < 50) || !(life > 0)) return null;
    let end = t + life, off = 0;
    if (long) { off = dur < 1e4 ? t + (dur || (s.loop ? 2 : life)) : 0; end = off ? off + rel * 2.3 : 1e9; }
    const h = be.start(s, { t, sp, gain, pan: clampPan(pan), send, ui: dest === 'ui', strip: typeof dest === 'object' ? dest.index : undefined, att: long ? Math.max(0.01, att) / 3 : 0, off, relTau: rel / 4, lp, vib, skip, vf: 4.9 + (id.length % 3) * 0.17, from: (hashStr(id + ++serial) % 997) / 997, end });
    const v = {
      id, prio, t0: t, end, loud: gain, dead: false, leaving: false,
      release(at, tau) { if (v.dead || v.leaving) return; v.leaving = true; at = Math.max(now(), at); v.end = Math.min(v.end, at + tau * 9); h.release(at, tau); },
      kill() { if (!v.dead) { v.dead = true; h.kill(); } },
      level(x, at, tau) { if (!v.dead && !v.leaving) { h.level(x, at, tau); v.loud = x; } },
    };
    list.push(v);
    const c = voices.sfx.length + voices.music.length + voices.song.length; if (c > peak) peak = c;
    return v;
  }
  return {
    ctx, now, play, voices, door: be.door, kind: be.kind, ping: be.ping, onCrash: be.onCrash, close: be.close,
    preload(ids) { for (const i of ids) be.sound(i); },
    strip(level, pan, send) { const index = be.addStrip(pan, send); return { index, level(x, t, tau) { be.control('strip', [[t, level * x, tau]], index); }, curve(segs) { be.control('strip', segs.map(([t, x, tau]) => [t, level * x, tau]), index); } }; },
    door01(v, tau) { const p = be.door.gain, t = now(); p.cancelScheduledValues(t); p.setTargetAtTime(v, t, tau); },
    levels(mus, sfx, t, tau = 0.05) { // 0.6 and 0.7 are where the mix is balanced: headroom above, true silence at zero
      const u = Math.pow(sfx / 0.7, 1.7); be.control('mus', [[t, 0.86 * Math.pow(mus / 0.6, 1.7), tau]]); be.control('sfx', [[t, 0.66 * u, tau]]); be.control('ui', [[t, u, tau]]);
    },
    duck(depth, holdS, back) { // the music bows to a bell
      const t = now(); if (t < duckEnd && depth < 0.3) return;
      duckEnd = t + holdS; be.control('duck', [[t, 1 - depth, 0.02], [t + holdS, 1, back]]);
    },
    // A mute ring: the world goes behind a wall of felt, then slowly comes back.
    hush(depth, holdS, back) {
      const t = now(); if (t < hushEnd) depth = Math.max(depth, hushDeep);
      hushDeep = depth; hushEnd = t + holdS;
      const f = 9000 * Math.pow(0.028, depth);
      be.control('wool', [[t, f, 0.045], [t + holdS, Math.max(f, 1400), back * 0.35], [t + holdS + back * 0.6, 20000, back * 1.1]]);
      be.control('hush', [[t, 1 - 0.62 * depth, 0.05], [t + holdS, 1, back * 0.6]]);
    },
    unhush() { const t = now(); hushEnd = 0; be.control('wool', [[t, 20000, 0.12]]); be.control('hush', [[t, 1, 0.1]]); },
    silence(x) { const t = now(); be.control('dusk', [[t, 20000 * Math.pow(0.11, x), 0.6]]); be.control('hall', [[t, 0.9 * (1 - 0.6 * x), 0.8]]); be.control('world', [[t, 1 - 0.3 * x, 0.8]]); },
    stats() { const t = now(); for (const k in voices) prune(voices[k], t); return { engine: be.kind, sfx: voices.sfx.length, music: voices.music.length, song: voices.song.length, peak, stolen, dropped }; },
  };
}
