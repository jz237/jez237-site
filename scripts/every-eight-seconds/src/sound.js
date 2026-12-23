// Every Eight Seconds: sound. The picture tells this module what time it is; the audio thread (assets/audio/engine.js) does the rest.
// Nothing here schedules anything. Each frame posts one small message; the engine places every sound by its own sample count and only checks itself against the picture.
// See docs/SOUND.md.
const F = 0, T = 1, N = 2, PLAY = 3, SCRUB = 4, EXPLORE = 5, BEAT = 6, MIX = 7, LX = 8, LY = 9, LZ = 10, RX = 11, RZ = 12, AT = 13, VOL = 14, MUTE = 15, HIDDEN = 16, HAVE = 17, SIZE = 18; // same order as M in engine.js
const num = (x, d) => (Number.isFinite(x) ? x : d);

export function createSound({ base = './assets/audio/', build } = {}) {
  let ctx = null, node = null, script = null, tapNode = null, ready = false, starting = null, muted = false, volume = 1, asleep = false, gone = false, loaded = 0, total = 0, tick = 0, lastF = -1, lastPlay = -1, dirty = true, tried = 0, sleepTimer = 0, still = 9;
  const msg = new Float64Array(SIZE + 1), waiting = [], errors = [], stat = { f: 0, gate: 0, peak: 0, voices: 0, jumps: 0, clock: 0, sounding: 0, chord: 0, faults: 0 };
  msg[BEAT] = 8; msg[VOL] = 1; msg[RX] = 1; msg[LY] = 215;
  const fail = (where, e) => { if (errors.length < 20) errors.push(where + ': ' + (e && e.message ? e.message : e)); };
  const url = (n) => new URL(base + n, document.baseURI).href;
  const give = (m, move) => { if (node) node.port.postMessage(m, move || []); else if (script) { if (m.clip) script.engine.add(m.clip, m.l, m.r, m.meta); else if (m.event) script.engine.event(m.event, m.o); } };
  const send = () => { msg[VOL] = volume; msg[MUTE] = muted ? 1 : 0; msg[HIDDEN] = asleep || document.hidden ? 1 : 0; if (!ctx) return; const lat = Math.min(.3, num(ctx.outputLatency, 0) || num(ctx.baseLatency, 0)); msg[AT] = ctx.currentTime; msg[SIZE] = lat; if (node) node.port.postMessage(msg); else if (script) { const at = msg[AT]; msg[AT] = lat; script.engine.set(msg); msg[AT] = at; } dirty = false; };
  const seen = () => { dirty = true; try { send(); if (!document.hidden) wake(); } catch (e) { fail('visibility', e); } };
  const wake = () => { if (ctx && !asleep && ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().catch(() => {}); };

  async function load(onProgress) {
    try {
      const man = await (await fetch(url('manifest.json'))).json(), names = Object.keys(man); total = names.length; let i = 0;
      const dec = new OfflineAudioContext(2, 1, 48000), one = async () => {
        while (i < names.length && !gone) {
          const k = names[i++];
          try {
            const r = await fetch(url(k + '.mp3')); if (!r.ok) throw new Error('HTTP ' + r.status);
            const b = await dec.decodeAudioData(await r.arrayBuffer()), q = (c) => { const x = b.getChannelData(c), o = new Int16Array(x.length); for (let j = 0; j < o.length; j++) { const v = x[j] * 32768; o[j] = v > 32767 ? 32767 : v < -32768 ? -32768 : Math.round(v); } return o; };
            const l = q(0), rr = b.numberOfChannels > 1 ? q(1) : null, m = { clip: k, l, r: rr, meta: man[k] }; if (ready) give(m, rr ? [l.buffer, rr.buffer] : [l.buffer]); else waiting.push(m);
          } catch (e) { fail('load ' + k, e); } // one missing sound never stops the film
          loaded++; if (onProgress) try { onProgress(loaded / total); } catch { }
        }
      };
      await Promise.all([one(), one(), one(), one(), one(), one()]);
    } catch (e) { fail('load', e); if (onProgress) try { onProgress(1); } catch { } }
  }
  /** Call from the Begin click. */
  function start(o = {}) {
    if (o.muted !== undefined) muted = !!o.muted; asleep = false; dirty = true; if (ctx) { wake(); return starting; }
    return (starting = (async () => {
      try {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) throw new Error('no audio here');
        try { ctx = new AC({ latencyHint: 'playback', sampleRate: 48000 }); } catch { ctx = new AC(); } wake();
        if (ctx.audioWorklet) {
          await ctx.audioWorklet.addModule(url('engine.js')); if (gone) return;
          node = new AudioWorkletNode(ctx, 'every-eight', { numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2], processorOptions: { build } }); node.onprocessorerror = () => fail('engine', 'stopped');
          node.port.onmessage = (m) => { const d = m.data; if (d.error) fail('engine', d.error); else { stat.f = d[0]; stat.gate = d[1]; stat.peak = d[2]; stat.voices = d[3]; stat.jumps = d[4]; stat.clock = d[5]; stat.sounding = d[6]; stat.chord = d[7]; stat.faults = d[8]; } }; node.connect(ctx.destination);
        } else { // no worklet (an insecure address): the same engine on the main thread
          const { Engine } = await import(/* @vite-ignore */ url('engine.js')); if (gone) return; const e = new Engine(ctx.sampleRate), p = ctx.createScriptProcessor(2048, 0, 2), l = new Float32Array(128), r = new Float32Array(128); if (build) e.build = build; script = { engine: e, p };
          p.onaudioprocess = (v) => { const L = v.outputBuffer.getChannelData(0), R = v.outputBuffer.getChannelData(1); try { for (let i = 0; i < L.length; i += 128) { e.process(l, r, 128); L.set(l, i); R.set(r, i); } stat.f = e.F / e.sr; stat.gate = e.gate; stat.peak = e.peak; stat.jumps = e.jumps; stat.voices = e.lights.voices; } catch (x) { L.fill(0); R.fill(0); fail('engine', x); } }; p.connect(ctx.destination);
        }
        ready = true; for (const m of waiting) give(m, node ? (m.r ? [m.l.buffer, m.r.buffer] : [m.l.buffer]) : []); waiting.length = 0; document.addEventListener('visibilitychange', seen); window.addEventListener('pagehide', seen); send();
      } catch (e) { fail('start', e); }
    })());
  }
  /** Every frame. Never throws, never blocks. */
  function sync(s) {
    try {
      if (!s) return; const f = num(s.f, 0), t = num(s.t, f), ex = s.explore ? 1 : 0, sc = s.scrubbing ? 1 : 0; still = f === lastF && !ex && !sc ? still + 1 : 0; const play = s.playing && still < 3 ? 1 : 0; // playing, but held on one frame (the opening cards): wait with it
      const jumped = Math.abs(f - lastF) > .1, change = dirty || jumped || play !== lastPlay || ex !== msg[EXPLORE] || sc !== msg[SCRUB]; lastF = f; lastPlay = play;
      msg[F] = f; msg[T] = t; msg[N] = Number.isFinite(s.count) && s.count > 0 ? Math.log2(Math.max(1, s.count)) : Math.min(48.8586, Math.max(0, t) / 8); msg[PLAY] = play; msg[SCRUB] = sc; msg[EXPLORE] = ex; msg[BEAT] = num(s.beatSeconds, 8);
      // which of the two bays: `mix` if given (share of the screen the other bay has), else the side being drawn, else the aim
      msg[MIX] = Number.isFinite(s.mix) ? s.mix : s.side === 'true' ? 0 : s.side === 'off' ? 1 : num(s.aim, 0);
      const L = s.listener, cam = s.camera; msg[HAVE] = 0;
      if (L && L.pos) { const p = L.pos, d = L.dir; msg[LX] = num(p.x ?? p[0], 0); msg[LY] = num(p.y ?? p[1], 215); msg[LZ] = num(p.z ?? p[2], 0); const x = d ? num(d.x ?? d[0], 0) : 0, z = d ? num(d.z ?? d[2], -1) : -1, h = Math.hypot(x, z) || 1; msg[RX] = -z / h; msg[RZ] = x / h; msg[HAVE] = 1; }
      else if (cam && cam.matrixWorld) { const e = cam.matrixWorld.elements, h = Math.hypot(e[0], e[2]) || 1; msg[LX] = e[12]; msg[LY] = e[13]; msg[LZ] = e[14]; msg[RX] = e[0] / h; msg[RZ] = e[2] / h; msg[HAVE] = 1; }
      if (!ctx) return; if (ctx.state !== 'running' && play && !asleep && ++tried % 60 === 1) wake();
      if (change || sc || !play || ++tick % 3 === 0) send();
    } catch (e) { fail('sync', e); }
  }
  /** A single sound now: event('chain_free'), event('block', { rate, gain, pan, delay }). Names are the files in assets/audio. */
  function event(name, o) { try { if (ready && name) give({ event: String(name), o: o || {} }); } catch (e) { fail('event', e); } }
  const poke = () => { dirty = true; try { send(); } catch (e) { fail('send', e); } };
  return {
    load, start, sync, event,
    setMuted(m) { muted = !!m; poke(); }, setVolume(v) { volume = Math.min(1.5, Math.max(0, num(v, 1))); poke(); },
    suspend() { asleep = true; poke(); clearTimeout(sleepTimer); sleepTimer = setTimeout(() => { if (asleep && ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); }, 90); },
    resume() { asleep = false; clearTimeout(sleepTimer); wake(); poke(); },
    /** exactly what the speakers get, for a screen recording */
    tap() { try { if (!ctx) return null; if (!tapNode) { tapNode = ctx.createMediaStreamDestination(); (node || script.p).connect(tapNode); } return tapNode.stream; } catch (e) { fail('tap', e); return null; } },
    get context() { return ctx; }, get node() { return node || (script && script.p); },
    /** tests only: hear one layer. solo(null) puts everything back */
    solo(o) { if (node) node.port.postMessage({ only: o }); else if (script) script.engine.only = o; },
    debug() { return { ...stat, state: ctx ? ctx.state : 'none', rate: ctx ? ctx.sampleRate : 0, latency: ctx ? num(ctx.outputLatency, 0) || num(ctx.baseLatency, 0) : 0, worklet: !!node, loaded, total, muted, volume, errors: errors.slice() }; },
    dispose() { gone = true; ready = false; try { clearTimeout(sleepTimer); document.removeEventListener('visibilitychange', seen); window.removeEventListener('pagehide', seen); if (node) { node.port.postMessage({ dispose: 1 }); node.disconnect(); } if (script) { script.p.onaudioprocess = null; script.p.disconnect(); } if (ctx) ctx.close().catch(() => {}); } catch (e) { fail('dispose', e); } node = script = ctx = tapNode = null; waiting.length = 0; },
  };
}
