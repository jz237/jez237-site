import { recordings } from './recordings.js';

// Static, versioned ElevenLabs effects. Decode after the user enables audio.
// The web page never needs an API connection or a key.
export class SoundLibrary {
  constructor(engine) {
    this.engine = engine;
    this.buffers = {};
    this.pending = new Map();
    this.retry = {};
    this.failures = new Set();
    // Wind, snow and the room tone already feed this gain. Put all the
    // recordings on it as well so a mute reaches both paths together.
    this.buses = { habitat: engine.beds };
    for (const kind of ['calls', 'detail', 'steps']) {
      const bus = engine.ac.createGain();
      bus.connect(engine.sfx);
      this.buses[kind] = bus;
    }
    if (engine.verbIn) {
      const send = engine.ac.createGain();
      send.gain.value = 0.108;
      this.buses.calls.connect(send).connect(engine.verbIn);
    }
  }

  get(name) {
    return this.buffers[name];
  }

  request(name) {
    const { ac } = this.engine;
    if (this.buffers[name] || this.pending.has(name) || this.retry[name] > ac.currentTime) return;
    const { file, clips } = recordings[name];
    const load = async () => {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 18000);
      try {
        const res = await fetch(new URL('audio/' + file, import.meta.url), { signal: ctl.signal, priority: 'low' });
        if (!res.ok) throw new Error('Unavailable audio');
        const bytes = await res.arrayBuffer();
        if (ac.state === 'closed') return;
        const buffer = await ac.decodeAudioData(bytes);
        if (
          !buffer?.duration ||
          (clips && Object.values(clips).some((list) => list.some(([p, t]) => p + t > buffer.duration * 1000)))
        )
          throw new Error('Incomplete audio');
        this.buffers[name] = buffer;
        this.failures.delete(name);
      } catch {
        // Slow or unavailable sound should never interrupt the visit.
        this.retry[name] = ac.currentTime + (this.failures.has(name) ? 180 : 24);
        this.failures.add(name);
      } finally {
        clearTimeout(timer);
        this.pending.delete(name);
      }
    };
    this.pending.set(name, load());
  }

  start(night) {
    this.request('calls');
    if (night < 0.96) this.request('canopy');
    if (night > 0.04) this.request('marsh');
    this.request('stream');
    this.request('foley');
  }
}
