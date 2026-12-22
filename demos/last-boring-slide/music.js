// Per-scene recorded music for The Last Boring Slide.
//
// The deck's own audio engine (inside the bundle in index.html) calls window.__lbsEngine once, with its
// Web Audio graph. This file plays music/<scene>.mp3 for whichever scene is on screen, crossfading between
// scenes and looping each track with a crossfade, and turns the engine's synthesised score down while a
// recorded track is playing. Sound effects, transitions and the wind/water ambience are left alone.
//
// Open the deck with ?score=original to hear the synthesised score instead.
// The original tracks came from scripts/last-boring-slide/gen_music.py. The instrumental for Tuesday is synthesized by tuesday.py.
(() => {
  const qs = new URLSearchParams(location.search);
  if (qs.has('headless')) return;
  if (qs.get('score') === 'original') {
    window.__lbsEngine = (engine) => {
      window.LBS.engine = engine;
    };
    return;
  }

  const SCENES = [
    'office',
    'tower',
    'boat',
    'loop',
    'swarm',
    'tuesday',
    'dominoes',
    'calendar',
    'lamp',
    'selectall',
    'aim',
    'futures',
    'pile',
    'questions',
  ];
  const LEVEL = 0.45; // tracks are mastered to about -18 LUFS; this sits them where the synthesised score sat
  const SCENE_LEVEL = { office: 0.6, questions: 0.0 }; // multipliers: the two dull-template scenes stay in the background
  const SCENE_FADE = 2.2; // seconds, one scene's music into the next
  const LOOP_FADE = 4; // seconds, a track's end into its own start

  let engine = null;
  let bus = null;
  let scene = '';
  let track = null; // the track now playing: { scene, buffer, source, gain, startedAt }
  let wanted = 0; // counts scene changes, so a slow download cannot start a stale track
  const buffers = new Map(); // scene -> Promise<AudioBuffer | null>

  const load = (id) => {
    if (!buffers.has(id)) {
      buffers.set(
        id,
        fetch(window.LBS.asset(`music/${id}.mp3`))
          .then((response) =>
            response.ok ? response.arrayBuffer() : Promise.reject(new Error(response.status)),
          )
          .then((data) => engine.ctx.decodeAudioData(data))
          .catch((error) => {
            console.warn('music', id, error.message);
            return null;
          }),
      );
    }
    return buffers.get(id);
  };

  const ramp = (param, value, seconds) => {
    const now = engine.ctx.currentTime;
    param.cancelScheduledValues(now);
    param.setValueAtTime(param.value, now);
    param.linearRampToValueAtTime(value, now + Math.max(0.02, seconds));
  };

  // The synthesised score and its reverb send: 1 = as the deck was written, 0 = silent.
  const setScore = (value, seconds) => {
    ramp(engine.bedBus.gain, value, seconds);
    ramp(engine.bedHall.gain, value, seconds);
  };

  const stop = (old, seconds) => {
    if (!old) return;
    ramp(old.gain.gain, 0, seconds);
    try {
      old.source.stop(engine.ctx.currentTime + seconds + 0.1);
    } catch {}
    setTimeout(
      () => {
        try {
          old.gain.disconnect();
        } catch {}
      },
      (seconds + 0.5) * 1000,
    );
  };

  const start = (id, buffer, fade, offset = 0) => {
    const ctx = engine.ctx;
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    gain.gain.value = 0;
    source.connect(gain);
    gain.connect(bus);
    const position = Math.max(0, offset) % Math.max(1, buffer.duration - LOOP_FADE);
    source.start(0, position);
    ramp(gain.gain, LEVEL * (SCENE_LEVEL[id] ?? 1), fade);
    return { scene: id, buffer, source, gain, startedAt: ctx.currentTime - position };
  };

  const change = async (id, fade = SCENE_FADE) => {
    const ticket = ++wanted;
    scene = id;
    const next = SCENES[SCENES.indexOf(id) + 1];
    const buffer = id !== 'questions' && SCENES.includes(id) ? await load(id) : null;
    if (ticket !== wanted) return;
    // Decoded audio is large: keep this scene and the next one, let the rest go.
    for (const key of buffers.keys()) if (key !== id && key !== next) buffers.delete(key);
    if (next && next !== 'questions') load(next);
    stop(track, fade);
    track = buffer ? start(id, buffer, fade, LBS.musicTime || 0) : null;
    setScore(buffer || id === 'questions' ? 0 : 1, fade);
  };

  let scrubbed = false;
  LBS.rescore = () => {
    scrubbed = true;
    wanted++;
  };
  const tick = () => {
    const deck = window.__deck;
    if (!engine || !deck || !LBS.audioActive || engine.ctx.state !== 'running') return;
    if (deck.cur < 0) return;
    const now = deck.info().scene;
    if (now && (now !== scene || scrubbed)) {
      change(now, scrubbed ? 0.24 : SCENE_FADE);
      scrubbed = false;
      return;
    }
    if (track && engine.ctx.currentTime > track.startedAt + track.buffer.duration - LOOP_FADE) {
      const old = track;
      track = start(old.scene, old.buffer, LOOP_FADE);
      stop(old, LOOP_FADE);
    }
  };

  window.__lbsEngine = (audioEngine) => {
    if (engine) return;
    engine = audioEngine;
    LBS.engine = engine;
    bus = engine.ctx.createGain();
    bus.connect(engine.master); // after the effects compressor, before the deck's mute
    setInterval(tick, 120);
  };
})();

// Four notes return in the workshop, on Mara's piano, then alone before the question.
// The original sound engine handles the air, rigging, water, domino hits and paper.
((L) => {
  let scene = '',
    last = -1,
    sequence = -1,
    part = '',
    bus,
    hum,
    room,
    verb;
  const chord = [220, 329.628, 246.942, 261.626];
  const interval = [0, 0.84, 1.61, 3.14];
  function init(E) {
    const a = E.ctx;
    bus = a.createGain();
    bus.gain.value = 0.68;
    bus.connect(E.master);
    room = a.createDelay(0.6);
    room.delayTime.value = 0.28;
    verb = a.createGain();
    verb.gain.value = 0.19;
    room.connect(verb);
    verb.connect(room);
    verb.connect(bus);
    hum = a.createGain();
    hum.gain.value = 0.00001;
    hum.connect(bus);
    for (let h of [55, 82.4, 110.5, 165, 220.6]) {
      const o = a.createOscillator();
      o.frequency.value = h;
      o.connect(hum);
      o.start();
    }
  }
  function note(ctx, f, gain, decay, pan, pad = false) {
    const a = ctx.currentTime;
    const spatial = ctx.createStereoPanner();
    spatial.pan.value = pan;
    spatial.connect(bus);
    spatial.connect(room);
    [1, 0.27, 0.135, 0.045].forEach((w, j) => {
      const v = ctx.createOscillator(),
        amp = ctx.createGain();
      v.frequency.value = f * (j + 1) * (1 + 0.0001 * j * j);
      amp.gain.setValueAtTime(0.00001, a);
      amp.gain.exponentialRampToValueAtTime(w * gain, a + (pad ? 0.32 : 0.012));
      amp.gain.exponentialRampToValueAtTime(0.00001, a + decay / (1 + j * 0.18));
      v.connect(amp);
      amp.connect(spatial);
      v.start(a);
      v.stop(a + decay + 0.05);
      if (!j) v.onended = () => spatial.disconnect();
    });
  }
  L.soundtrack = (cue, t) => {
    const E = L.engine;
    if (!E || E.ctx.state !== 'running' || !window.__deck || (__deck.trans && __deck.trans.p < 0.32))
      return;
    if (!bus) init(E);
    if (scene !== cue.id || part !== cue.hash || t < last - 0.2) {
      scene = cue.id;
      part = cue.hash;
      last = t - 0.04;
      sequence = -1;
    }
    const c = E.ctx,
      at = (x) => last < x && t >= x;
    const cyc = (period, fn) => {
      const idx = Math.floor(t / period);
      if (idx !== sequence) {
        sequence = idx;
        fn(idx);
      }
    };
    const i = cue.i;
    const volume =
      scene === 'swarm'
        ? 0.007 * (i + 1)
        : scene === 'selectall' && i === 0
          ? 0.008
          : scene === 'futures' && i === 2
            ? 0.02 * (1 - L.split)
            : 0.00001;
    hum.gain.setTargetAtTime(volume, c.currentTime, 0.37);
    if (scene === 'office' && i === 2)
      for (const hit of [0.12, 4.83, 6.12, 9.56]) if (at(hit)) __deck.audio.hit('click', { gain: 0.46 });
    if (scene === 'swarm' && i < 2)
      cyc(i ? 0.095 : 0.22, (n) =>
        __deck.audio.hit('type', { gain: 0.46, pitch: 0.8 + 0.23 * Math.sin(n) }),
      );
    if (scene === 'boat' && i === 1)
      for (const hit of [2.1, 3.7, 5.1])
        if (at(hit)) __deck.audio.hit('creak', { gain: 0.56, pitch: 0.85 });
    if (scene === 'dominoes' && i === 1 && at(13.8)) note(c, 43, 0.075, 3, 0);
    if (scene === 'calendar' && i === 3 && at(0.21)) __deck.audio.hit('paper', { gain: 0.75 });
    if (scene === 'tuesday' && i === 3 && t < 7) cyc(0.625, () => note(c, 810, 0.024, 0.33, 0.12));
    if (scene === 'lamp' && i === 2 && t >= 5 && t < 15)
      cyc(0.86, (n) => {
        const scale = [110, 164.81, 220, 277.18, 329.63, 440, 659.25];
        for (let j = 0; j < 3; j++)
          note(
            c,
            scale[(n + j * 2) % 7],
            0.008 + (0.014 * (t - 5)) / 10,
            3.7,
            Math.sin(j * 2) * 0.58,
            true,
          );
      });
    if (scene === 'futures' && i === 2 && t > 5 && t < 18)
      cyc(1.73, (n) => {
        if (n % 3) note(c, n % 2 ? 1174 : 1318, 0.014 * L.split, 0.34, 0.6);
      });
    if (
      (scene === 'office' && i === 2) ||
      (scene === 'loop' && i === 3) ||
      (scene === 'pile' && i === 1) ||
      (scene === 'questions' && i === 0)
    ) {
      const end = scene === 'questions';
      interval.forEach((x, n) => {
        if (
          at((end ? 0.45 : scene === 'office' ? 9.35 : 2) + x * (end ? 1 : scene === 'loop' ? 0.65 : 1.18))
        )
          note(
            c,
            chord[n] * (scene === 'office' ? 2 : 1),
            end ? 0.059 : 0.029,
            end ? 2.1 : 2.9,
            (n - 1.5) * 0.13,
          );
      });
    }
    last = t;
  };
})(window.LBS);
