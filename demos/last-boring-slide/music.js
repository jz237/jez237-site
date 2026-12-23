// Per-scene recorded music for The Last Boring Slide.
//
// The deck's own audio engine (inside the bundle in index.html) calls window.__lbsEngine once, with its
// Web Audio graph. This file plays music/<scene>.mp3 for whichever scene is on screen, crossfading between
// scenes and looping each track with a crossfade, and turns the engine's synthesised score down while a
// recorded track is playing. Sound effects, transitions and the wind/water ambience are left alone.
//
// Open the deck with ?score=original to hear the synthesised score instead.
// The original tracks came from scripts/last-boring-slide/gen_music.py. Instrumentals use
// tuesday.py and orchestra.py. The keyboard and storm bridge comes from weather.py.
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
  let bus = null,
    songs,
    weather,
    weatherBuffer,
    weatherLoading = false;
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
    // These two cues are scored to the drawing and to the instant the Sun reappears.
    const speed = id === 'selectall' || id === 'tuesday' ? LBS.rate : 1;
    source.playbackRate.value = speed;
    gain.gain.value = 0;
    source.connect(gain);
    gain.connect(songs);
    const position = Math.max(0, offset) % Math.max(1, buffer.duration - LOOP_FADE);
    source.start(0, position);
    ramp(gain.gain, LEVEL * (SCENE_LEVEL[id] ?? 1), fade);
    return { scene: id, buffer, source, gain, speed, startedAt: ctx.currentTime - position / speed };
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
  // A suspended audio clock stays aligned, but shader compilation or a busy tab
  // can hold a picture longer than a single frame. Recover only sustained drift,
  // and only in automatic playback. A presenter can stay on one slide indefinitely.
  function outOfSync(item, position) {
    if (!item || !window.__deck.auto) return false;
    const sound = (engine.ctx.currentTime - item.startedAt) * item.speed;
    const off = Math.abs(sound - position) > 0.18 * item.speed + 0.05;
    item.missed = off ? (item.missed || 0) + 1 : 0;
    return item.missed >= 2;
  }
  // Carry one recording of the keys and rain over the change of chapter. It has
  // its own clock so pausing, seeking and replaying cannot duplicate the storm.
  function weatherAt(id, jumped) {
    const ctx = engine.ctx;
    const time = id === 'swarm' ? LBS.musicTime - 41 : id === 'tuesday' ? 17 + LBS.musicTime : -1;
    const inRange = time >= 0 && time < 26.9;
    if ((id === 'swarm' || inRange) && !weatherBuffer && !weatherLoading) {
      weatherLoading = true;
      load('weather').then((b) => {
        weatherBuffer = b;
        buffers.delete('weather');
      });
    }
    const damp = inRange && weatherBuffer ? Math.max(0, Math.min(1, (time - 5) / 4, (22 - time) / 4)) : 0;
    songs.gain.setTargetAtTime(1 - 0.76 * damp, ctx.currentTime, 0.087);
    if (weather && (jumped || !inRange || weather.speed !== LBS.rate || outOfSync(weather, time))) {
      stop(weather, 0.045);
      weather = null;
    }
    if (!weather && weatherBuffer && inRange) {
      const source = ctx.createBufferSource(),
        gain = ctx.createGain();
      source.buffer = weatherBuffer;
      gain.gain.value = 0;
      source.playbackRate.value = LBS.rate;
      source.connect(gain).connect(bus);
      source.start(0, time);
      ramp(gain.gain, 0.478, 0.075);
      weather = { source, gain, speed: LBS.rate, startedAt: ctx.currentTime - time / LBS.rate };
    }
    if (weatherBuffer && id !== 'swarm' && id !== 'tuesday') {
      weatherBuffer = null;
      weatherLoading = false;
    }
  }
  // Both loops share a start time. Moving the divider never restarts them.
  let banks = null,
    bankTicket = 0;
  function dockMix(deck) {
    const { scene, beat } = deck.info();
    const current = deck.R[deck.trans?.to ?? deck.cur]?.s;
    const compare = scene === 'futures' && (beat === 0 || (beat === 2 && current?.since(2) >= 15.35));
    if (!compare) {
      if (banks) {
        bankTicket++;
        for (const part of banks) stop(part, 0.41);
        banks = null;
      }
      return;
    }
    const ctx = engine.ctx;
    if (!banks) {
      const ticket = ++bankTicket;
      banks = [];
      Promise.all([load('foundry'), load('riverbank')]).then((buffers) => {
        if (ticket !== bankTicket || !banks) return;
        const entry = ctx.currentTime + 0.025;
        buffers.forEach((buffer, i) => {
          if (!buffer) return;
          const source = ctx.createBufferSource(),
            gain = ctx.createGain();
          source.buffer = buffer;
          source.loop = true;
          gain.gain.value = 0;
          source.connect(gain).connect(bus);
          source.start(entry, Math.max(0, LBS.musicTime) % buffer.duration);
          banks.push({ source, gain, i });
        });
        dockMix(deck);
      });
    }
    const fraction = beat === 0 ? (LBS.cityPosition ?? 0.5) : LBS.split;
    const angle = (Math.min(1, Math.max(0, fraction)) * Math.PI) / 2;
    for (const { gain, i } of banks)
      gain.gain.setTargetAtTime(0.53 * (i ? Math.cos(angle) : Math.sin(angle)), ctx.currentTime, 0.087);
    songs.gain.setTargetAtTime(0.5, ctx.currentTime, 0.15);
  }
  const tick = () => {
    const deck = window.__deck;
    if (!engine || !deck || !LBS.audioActive || engine.ctx.state !== 'running') return;
    if (deck.cur < 0) return;
    const now = deck.info().scene;
    weatherAt(now, scrubbed);
    dockMix(deck);
    if (now && (now !== scene || scrubbed)) {
      change(now, scrubbed ? 0.24 : now === 'questions' ? 0.65 : SCENE_FADE);
      scrubbed = false;
      return;
    }
    if (
      track?.scene === now &&
      (now === 'selectall' || now === 'tuesday') &&
      outOfSync(track, LBS.musicTime)
    ) {
      const old = track;
      track = start(now, old.buffer, 0.14, LBS.musicTime);
      stop(old, 0.14);
      return;
    }
    if (
      track &&
      (engine.ctx.currentTime - track.startedAt) * track.speed > track.buffer.duration - LOOP_FADE
    ) {
      const old = track;
      track = start(old.scene, old.buffer, LOOP_FADE / old.speed);
      stop(old, LOOP_FADE / old.speed);
    }
  };

  window.__lbsEngine = (audioEngine) => {
    if (engine) return;
    engine = audioEngine;
    LBS.engine = engine;
    bus = engine.ctx.createGain();
    songs = engine.ctx.createGain();
    songs.connect(bus);
    bus.connect(engine.master); // after the effects compressor, before the deck's mute
    LBS.dropMusic = (on) => ramp(bus.gain, on ? 0 : 1, on ? 0.45 : 0.26);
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
    if (!(gain > 0.00001)) return;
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
  // A short filtered noise burst and a falling sine make the crack, rush of air and impact.
  // Schedule against the audio clock. All effects run through the same mute and pause controls.
  function air(c, delay, from, to, level, length, pan, strike = 0.012) {
    const time = c.currentTime + delay;
    const b = c.createBuffer(1, Math.ceil(length * c.sampleRate), c.sampleRate);
    let seed = 1953;
    const data = b.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      data[i] = seed / 2147483648 - 1;
    }
    const n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      v = c.createGain(),
      st = c.createStereoPanner();
    n.buffer = b;
    f.type = 'lowpass';
    f.frequency.setValueAtTime(from, time);
    f.frequency.exponentialRampToValueAtTime(to, time + length);
    v.gain.setValueAtTime(0.00001, time);
    v.gain.linearRampToValueAtTime(level, time + strike);
    v.gain.exponentialRampToValueAtTime(0.00001, time + length);
    st.pan.value = pan;
    n.connect(f).connect(v).connect(st).connect(bus);
    n.start(time);
    n.onended = () => st.disconnect();
  }
  function thump(c, level, from, delay = 0, length = 2.5) {
    const time = c.currentTime + delay,
      o = c.createOscillator(),
      v = c.createGain();
    o.frequency.setValueAtTime(from, time);
    o.frequency.exponentialRampToValueAtTime(32, time + length * 0.34);
    o.frequency.exponentialRampToValueAtTime(26, time + length);
    v.gain.setValueAtTime(0.00001, time);
    v.gain.linearRampToValueAtTime(level, time + 0.022);
    v.gain.exponentialRampToValueAtTime(0.00001, time + length);
    o.connect(v).connect(bus);
    o.start(time);
    o.stop(time + length);
    o.onended = () => v.disconnect();
  }
  let dropping = false,
    still = false;
  L.mixImpact = (cue, t, muted) => {
    const E = L.engine;
    if (!E) return;
    const city = cue.id === 'dominoes' && cue.i === 2 && 0.01 * L.ratio ** 29 >= 100;
    const drop = city && t >= 9.12;
    if (drop !== dropping) {
      L.dropMusic?.(drop);
      dropping = drop;
    }
    const silence = drop && t < 12.25;
    if (silence !== still || (silence && E.master.gain.value > 0 && t >= 10.13)) {
      const g = E.master.gain,
        time = E.ctx.currentTime;
      g.cancelScheduledValues(time);
      g.setValueAtTime(g.value, time);
      g.linearRampToValueAtTime(
        silence || muted ? 0 : 1,
        time + (silence ? Math.max(0.01, 10.06 - t) : 0.012),
      );
      still = silence;
    }
  };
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
        ? 0.007 * (i + 1) * (i === 3 ? Math.max(0, 1 - t / 12) : 1)
        : scene === 'selectall' && i === 0
          ? 0.008
          : scene === 'futures' && i === 2
            ? 0.013 * L.split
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
    if (scene === 'tower' && i === 0 && at(1.15)) {
      air(c, 0, 6800, 770, 0.14, 0.51, -0.2);
      thump(c, 0.17, 121, 0, 1.18);
      for (let j = 0; j < 7; j++)
        air(c, 0.11 + j * 0.08, 3500 + 310 * j, 1350, 0.04, 0.29, Math.sin(j * 4) * 0.82);
      air(c, 0.42, 550, 1850, 0.11, 1.72, 0.2, 0.47);
    }
    if (scene === 'tower' && ((i === 0 && at(2.16)) || (i === 3 && at(12.81))))
      __deck.audio.hit('paper', { gain: 0.48, pitch: 1.15 });
    if (scene === 'selectall' && i === 0) {
      if (at(4.4)) {
        air(c, 0, 4500, 770, 0.099, 0.55, 0.1);
        thump(c, 0.106, 144, 0, 0.7);
      }
      if (at(6.1)) air(c, 0.05, 164, 1870, 0.092, 3.21, -0.37, 0.68);
      if (at(9.6)) air(c, 0, 320, 1650, 0.12, 7, -0.12, 1.9);
    }
    if (scene === 'selectall' && ((i === 1 && at(12)) || (i === 2 && at(14.5))))
      __deck.audio.hit('click', { gain: 0.53 });
    if (scene === 'selectall' && i === 3 && at(30.24))
      __deck.audio.hit('click', { gain: 0.91, pitch: 0.82 });
    if (scene === 'dominoes' && i === 0 && at(5.84)) __deck.audio.hit('type', { gain: 0.54 });
    if (scene === 'dominoes' && i === 2 && 0.01 * L.ratio ** 29 >= 100 && at(12.25)) {
      thump(c, 0.43, 101);
      air(c, 0, 7500, 178, 0.41, 1.46, 0.02);
      air(c, 0.06, 630, 84, 0.59, 3.53, -0.37);
      thump(c, 0.21, 62, 0.28, 2.74);
      air(c, 0.4, 1050, 84, 0.4, 2.86, 0.47);
    }
    if (scene === 'dominoes' && i === 1 && at(13.8)) note(c, 43, 0.075, 3, 0);
    if (scene === 'calendar' && i === 3 && at(0.21)) __deck.audio.hit('paper', { gain: 0.75 });
    if (scene === 'tuesday' && i === 0) {
      if (at(1.38)) {
        air(c, 0, 3200, 560, 0.06, 0.96, 0.06);
        note(c, 1174.66, 0.055, 3.86, 0);
      }
      if (at(3.58)) {
        thump(c, 0.18, 86, 0, 1.15);
        air(c, 0, 200, 1820, 0.066, 1.4, -0.24);
      }
      if (t > 1.7 && t < 6.52)
        cyc(0.218, (n) => note(c, [880, 1318.51, 659.25, 987.77][n % 4], 0.019, 0.25, 0.42 * Math.sin(n)));
      if (at(7.93)) {
        note(c, 1760, 0.052, 0.62, 0.08);
        air(c, 0, 3000, 170, 0.12, 0.34, 0.08);
        thump(c, 0.076, 161);
      }
    }
    if (scene === 'tuesday' && i === 1) {
      if (at(21.23) || at(26.97)) __deck.audio.hit('click', { gain: 0.51, pitch: 1.12 });
      if (
        (t > 7.45 && t < 10.85) ||
        (t > 11.88 && t < 15.12 && !L.river.changed) ||
        (t > 22.72 && t < 25.29)
      )
        cyc(0.146, (n) =>
          air(
            c,
            0,
            1640 + 470 * Math.sin(n * 1.73),
            850,
            0.024 + 0.008 * Math.sin(n * 0.603),
            0.214,
            0.29 * Math.sin(t * 2),
            0.062,
          ),
        );
      if (at(27.67)) note(c, 659.25, 0.024, 1.98, -0.13);
    }
    if (scene === 'futures' && i === 2) {
      if (at(3.65)) note(c, 220, 0.049, 3.4, -0.08);
      if (at(13.86)) {
        note(c, 329.63, 0.05, 3.6, -0.13);
        note(c, 493.88, 0.036, 3.2, 0.16);
      }
      if (at(5.17)) __deck.audio.hit('paper', { gain: 0.34, pitch: 1.21 });
    }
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
    if (scene === 'futures' && i === 2 && t > 17 && t < 30)
      cyc(1.73, (n) => {
        if (n % 3) note(c, n % 2 ? 1174 : 1318, 0.014 * (1 - L.split), 0.34, 0.6);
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
          at((end ? 1.2 : scene === 'office' ? 9.35 : 2) + x * (end ? 1 : scene === 'loop' ? 0.65 : 1.18))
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
