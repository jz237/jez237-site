// Talonfall 2026 — Audio: recorded effects (one packed file), stage ambience and reverb, the recorded soundtrack
// (with the music.js synthesizer as its fallback) and the cutscene-only voice channel
// HARD RULE: NO voices during gameplay in ANY mode (campaign, endless, daily, co-op, attract demo, AI playthrough).
// Voice clips may ONLY play inside active cutscenes when Narration is ON.

import { createMusic } from './music.js?v=20';

import { SFX, AMB } from './sfx_pack.js?v=20';

// v3.5: every effect is a recording made with ElevenLabs sound effects (scripts/talonfall/make_sfx.py), packed
// back to back into assets/audio/sfx_pack.mp3; js/sfx_pack.js says where each one is.
// Effects with several takes play a random one, never the same twice running.
const TAKES = {
  gun: ['gun_a1', 'gun_a2', 'gun_a3'], gun_heavy: ['gun_b1', 'gun_b2'], cannon: ['cannon_1', 'cannon_2'],
  bomb_hit: ['bomb_hit_1', 'bomb_hit_2', 'bomb_hit_3'], air_pop: ['air_pop_1', 'air_pop_2', 'air_pop_3'], ground_kill: ['ground_kill_1', 'ground_kill_2'],
};
// the shortest gap between two plays of one effect, in seconds: a burst of kills stays a burst instead of a wall of noise
const GAP = { gun: 0.05, gun_heavy: 0.05, cannon: 0.07, drone: 0.16, air_pop: 0.05, bomb_hit: 0.05, ground_kill: 0.08, reflect: 0.06, shield_hit: 0.08,
  seeker: 0.1, seeker_hit: 0.06, enemy_missile: 0.12, warden_fire: 0.1, sight_lock: 0.12, ui_click: 0.04, gate_warn: 0.5, denied: 0.6, rock_warn: 0.15 };
const PACK_VERSION = 2, MAX_VOICES = 30;
// what each kind of stage sounds like: reverb length (s), how fast it dies, how bright it is, how much of it, ambience level
const STAGE_SOUND = {
  tunnel: { ir: [1.7, 2.6, 0.3], wet: 0.34, amb: 0.5 },
  cave: { ir: [3.0, 2.1, 0.45], wet: 0.42, amb: 0.55 },
  hall: { ir: [1.2, 3.0, 0.7], wet: 0.24, amb: 0.4 },
  sky: { wet: 0, amb: 0.6 },
};

const VOICE_IDS = new Set(['cs_intro', 'cs_act2', 'cs_act3', 'cs_act4', 'cs_act5', 'cs_ending']);

export function createAudioEngine(basePath = './assets/audio/') {
  let ctx = null;
  let masterGain, sfxGain, musicGain, voiceGain, duckGain, ambGain;
  let packBuf = null, packLoading = null, voices = 0;
  const lastPlay = new Map(), lastTake = new Map();
  const sends = {};               // stage -> reverb send gain
  let stageNow = null, amb = null;
  const ambBytes = new Map();
  const buffers = new Map();
  const loading = new Map();
  let inCutscene = false;
  let voiceSource = null;
  let music = null;
  let noiseBuf = null;
  let lastTick = 0;
  let voiceBlockedCount = 0;
  let voicePlayedOutsideCutscene = 0;
  let voicePlayedInCutscene = 0;

  const vols = {
    music: 0.55,
    sfx: 0.78,
    voice: 0.85,
    narration: true,
    muted: false,
  };

  let pendingTrack = null;

  // ---- recorded soundtrack (v3.1): one MP3 per track, decoded and looped sample-accurately. The files are made by
  // scripts/talonfall/make_music_loop.py, which prints the loop points below. The synthesizer in music.js is the
  // fallback when a file is missing or cannot be decoded. ----
  const MUSIC_LOOPS = {
    title:    { loopStart: 2.1, period: 64.4934 },
    act1:     { loopStart: 2.1, period: 103.6345 },
    act2:     { loopStart: 2.1, period: 107.1415 },
    act3:     { loopStart: 2.1, period: 107.8299 },
    act4:     { loopStart: 2.1, period: 100.2871 },
    act5:     { loopStart: 2.1, period: 100.1224 },
    boss:     { loopStart: 2.1, period: 93.9465 },
    victory:  { loopStart: 2.1, period: 64.1392 },
    gameover: { period: 0 },                      // plays once
  };
  const MUSIC_FILE_VERSION = 4;
  const musicBytes = new Map();   // id -> Promise<ArrayBuffer> (compressed; decoded only when played)
  let rec = null;                 // { id, src, gain, filt, level }
  let recWant = null;             // id being loaded
  let recMuffled = false;
  let synthFallback = false;      // true while the synthesizer is standing in for the current track

  function fetchMusic(id) {
    if (!musicBytes.has(id)) {
      musicBytes.set(id, fetch(`${basePath}mus_${id}.mp3?v=${MUSIC_FILE_VERSION}`).then((r) => {
        if (!r.ok) throw new Error(`music ${id}: ${r.status}`);
        return r.arrayBuffer();
      }));
      musicBytes.get(id).catch(() => musicBytes.delete(id));
    }
    return musicBytes.get(id);
  }

  function stopRecorded(fade = 0.5) {
    recWant = null;
    const r = rec; rec = null;
    if (!r) return;
    try {
      r.gain.gain.cancelScheduledValues(ctx.currentTime);
      r.gain.gain.setTargetAtTime(0, ctx.currentTime, Math.max(0.02, fade / 3));
      r.src.stop(ctx.currentTime + fade + 0.2);
    } catch {}
    setTimeout(() => { try { r.gain.disconnect(); } catch {} }, fade * 1000 + 400);
  }

  function currentTrackId() {
    if (rec) return rec.id;
    if (recWant) return recWant;
    if (music && synthFallback) return music.current();
    return pendingTrack ? pendingTrack.id : null;
  }

  function playTrack(id, opts = {}) {
    if (!ctx) { pendingTrack = { id, opts }; return; }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (!opts.restart && ((rec && rec.id === id) || recWant === id)) return;
    const loop = MUSIC_LOOPS[id];
    if (!loop) { stopRecorded(); synthFallback = true; music.play(id, opts); return; }
    if (synthFallback && music.current() === id && !opts.restart) return;   // already standing in for this track
    stopRecorded(0.6);
    music.stop(0.4); synthFallback = false;
    recWant = id;
    fetchMusic(id)
      .then((bytes) => ctx.decodeAudioData(bytes.slice(0)))
      .then((buf) => {
        if (recWant !== id) return;            // something else was asked for while this loaded
        recWant = null;
        const src = ctx.createBufferSource(); src.buffer = buf;
        if (loop.period) {
          src.loop = true;
          src.loopStart = loop.loopStart;
          src.loopEnd = Math.min(buf.duration, loop.loopStart + loop.period);
        }
        const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = recMuffled ? 520 : 20000; filt.Q.value = 0.5;
        const gain = ctx.createGain(); gain.gain.value = 0;
        src.connect(filt); filt.connect(gain); gain.connect(musicGain);
        const level = opts.heat !== undefined ? 0.7 + 0.3 * opts.heat : 0.85;
        rec = { id, src, gain, filt, level };
        gain.gain.setTargetAtTime(level, ctx.currentTime, 0.12);
        src.start();
      })
      .catch(() => {
        if (recWant !== id) return;
        recWant = null;
        synthFallback = true; music.play(id, opts);
      });
  }

  // Fetch (not decode) tracks that are about to be needed, so a change of act or a boss starts without a gap.
  function preloadMusic(ids) { for (const id of ids) if (MUSIC_LOOPS[id]) fetchMusic(id).catch(() => {}); }

  // Calm stretches sit a little lower, Overdrive runs the tape slightly fast.
  function driveRecorded(heat, od) {
    if (!rec) return;
    const lvl = 0.7 + 0.3 * Math.max(0, Math.min(1, heat));
    if (Math.abs(lvl - rec.level) > 0.02) { rec.level = lvl; rec.gain.gain.setTargetAtTime(lvl, ctx.currentTime, 0.6); }
    rec.src.playbackRate.setTargetAtTime(od ? 1.06 : 1, ctx.currentTime, 0.25);
  }

  // ---- synthesized effects for the v3 mechanics (no files) ----
  function tone(type, f0, f1, dur, vol, opts = {}) {
    const ac = ctx; if (!ac || vols.muted) return;
    const t = ac.currentTime + (opts.delay || 0);
    const o = ac.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + (opts.attack || 0.006));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let out = g;
    if (opts.pan !== undefined && ac.createStereoPanner) { const pn = ac.createStereoPanner(); pn.pan.value = Math.max(-0.85, Math.min(0.85, opts.pan)); g.connect(pn); out = pn; }
    o.connect(g); out.connect(sfxGain); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, vol, f0, f1, q = 1, opts = {}) {
    const ac = ctx; if (!ac || vols.muted || !noiseBuf) return;
    const t = ac.currentTime + (opts.delay || 0);
    const src = ac.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const f = ac.createBiquadFilter(); f.type = opts.type || 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + (opts.attack || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(sfxGain); src.start(t); src.stop(t + dur + 0.05);
  }
  // The few sounds still made on the spot: a tick for each cannon round that lands, the chain blip (its pitch climbs
  // with the chain), and the sub-bass thump laid under the big explosions so they have weight on any speaker.
  const synth = {
    tick(pan) { tone('square', 2100, 1500, 0.025, 0.05, { pan }); },
    chain(level) { const f = 660 * Math.pow(2, Math.min(12, level) / 12); tone('triangle', f, f * 1.5, 0.12, 0.14); },
    thump(vol = 0.6, f0 = 92, dur = 0.42) { tone('sine', f0, 34, dur, vol, { attack: 0.004 }); },
  };

  // a burst of noise that dies away: the echo of a tunnel, a cave or a hall
  function makeIR(seconds, decay, bright) {
    const n = Math.floor(ctx.sampleRate * seconds), buf = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      let lp = 0;
      for (let i = 0; i < n; i++) {
        const t = i / n;
        lp += ((Math.random() * 2 - 1) - lp) * (bright * (1 - t * 0.7) + 0.04);       // it gets duller as it dies
        d[i] = lp * Math.pow(1 - t, decay) * (i < 400 ? i / 400 : 1);
      }
    }
    return buf;
  }

  // Music gives way for a moment under the biggest sounds.
  function duck(depth = 0.5, hold = 0.5) {
    if (!ctx) return;
    const t = ctx.currentTime;
    duckGain.gain.cancelScheduledValues(t);
    duckGain.gain.setTargetAtTime(depth, t, 0.03);
    duckGain.gain.setTargetAtTime(1, t + hold, 0.35);
  }

  function loadPack() {
    if (packBuf) return Promise.resolve(packBuf);
    if (!packLoading) {
      packLoading = fetch(`${basePath}sfx_pack.mp3?v=${PACK_VERSION}`)
        .then((r) => { if (!r.ok) throw new Error(`sfx ${r.status}`); return r.arrayBuffer(); })
        .then((bytes) => { const ac = ensureContext(); if (!ac) throw new Error('no audio'); return ac.decodeAudioData(bytes); })
        .then((buf) => { packBuf = buf; return buf; })
        .catch(() => { packLoading = null; return null; });
    }
    return packLoading;
  }

  // ---- stages: each kind of place has its own echo and its own air ----
  function stopAmb(fade = 1.2) {
    const a = amb; amb = null;
    if (!a || !ctx) return;
    try { a.gain.gain.setTargetAtTime(0, ctx.currentTime, fade / 3); a.src.stop(ctx.currentTime + fade + 0.3); } catch {}
    setTimeout(() => { try { a.gain.disconnect(); } catch {} }, fade * 1000 + 600);
  }
  function startAmb(type) {
    stopAmb();
    const period = AMB[type], cfg = STAGE_SOUND[type];
    if (!period || !cfg || !ctx) return;
    if (!ambBytes.has(type)) {
      ambBytes.set(type, fetch(`${basePath}amb_${type}.mp3?v=${PACK_VERSION}`).then((r) => { if (!r.ok) throw new Error('amb'); return r.arrayBuffer(); }));
      ambBytes.get(type).catch(() => ambBytes.delete(type));
    }
    ambBytes.get(type).then((bytes) => ctx.decodeAudioData(bytes.slice(0))).then((buf) => {
      if (stageNow !== type || amb) return;
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      src.loopStart = 0.05; src.loopEnd = Math.min(buf.duration, 0.05 + period);   // the file ends with its own first second, so the wrap is seamless
      const gain = ctx.createGain(); gain.gain.value = 0;
      src.connect(gain); gain.connect(ambGain);
      gain.gain.setTargetAtTime(cfg.amb, ctx.currentTime, 0.6);
      src.start();
      amb = { type, src, gain };
    }).catch(() => {});
  }
  // type: 'tunnel' | 'cave' | 'hall' | 'sky' | null (open ground). quiet = no whoosh (leaving the game, a cutscene).
  function setStage(type, quiet = false) {
    type = STAGE_SOUND[type] ? type : null;
    if (type === stageNow) return;
    const prev = stageNow; stageNow = type;
    if (!ctx) return;
    for (const k of Object.keys(sends)) sends[k].gain.setTargetAtTime(k === type ? STAGE_SOUND[k].wet : 0, ctx.currentTime, 0.25);
    if (type) startAmb(type); else stopAmb();
    if (quiet || inCutscene) return;
    if (type === 'sky') playSfx('zone_sky', { volume: 0.9, jitter: 0 });
    else if (type) { playSfx('zone_in', { volume: 1.0, jitter: 0 }); synth.thump(0.5, 70, 0.6); }
    else playSfx('zone_out', { volume: prev === 'sky' ? 0.55 : 0.85, jitter: 0 });
  }

  function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    masterGain = ctx.createGain();
    sfxGain = ctx.createGain();
    musicGain = ctx.createGain();
    voiceGain = ctx.createGain();
    duckGain = ctx.createGain();
    ambGain = ctx.createGain();
    // effects go through a compressor, so a screen full of explosions is loud but never clips
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -15; comp.knee.value = 10; comp.ratio.value = 5; comp.attack.value = 0.003; comp.release.value = 0.16;
    sfxGain.connect(comp); comp.connect(masterGain);
    for (const [k, cfg] of Object.entries(STAGE_SOUND)) {
      if (!cfg.ir) continue;
      const send = ctx.createGain(); send.gain.value = 0;
      const conv = ctx.createConvolver(); conv.buffer = makeIR(...cfg.ir);
      sfxGain.connect(send); send.connect(conv); conv.connect(masterGain);
      sends[k] = send;
    }
    ambGain.connect(masterGain);
    musicGain.connect(duckGain); duckGain.connect(masterGain);
    voiceGain.connect(masterGain);
    masterGain.connect(ctx.destination);
    music = createMusic(ctx, musicGain);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    applyVolumes();
    if (pendingTrack) { const pt = pendingTrack; pendingTrack = null; playTrack(pt.id, pt.opts); }
    return ctx;
  }

  function applyVolumes() {
    if (!ctx) return;
    const m = vols.muted ? 0 : 1;
    masterGain.gain.setTargetAtTime(m, ctx.currentTime, 0.03);
    sfxGain.gain.setTargetAtTime(vols.sfx, ctx.currentTime, 0.03);
    ambGain.gain.setTargetAtTime(vols.sfx, ctx.currentTime, 0.1);
    musicGain.gain.setTargetAtTime(vols.music, ctx.currentTime, 0.05);
    voiceGain.gain.setTargetAtTime(vols.narration ? vols.voice : 0, ctx.currentTime, 0.03);
  }

  function setOptions(o = {}) {
    if (o.musicVol !== undefined) vols.music = o.musicVol;
    if (o.sfxVol !== undefined) vols.sfx = o.sfxVol;
    if (o.voiceVol !== undefined) vols.voice = o.voiceVol;
    if (o.narration !== undefined) vols.narration = !!o.narration;
    if (o.muted !== undefined) vols.muted = !!o.muted;
    applyVolumes();
    if (!vols.narration) stopVoice();
  }

  async function loadClip(id) {
    if (buffers.has(id)) return buffers.get(id);
    if (loading.has(id)) return loading.get(id);
    const p = (async () => {
      try {
        const res = await fetch(`${basePath}${id}.mp3?v=1`);
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        const ac = ensureContext();
        if (!ac) return null;
        const decoded = await ac.decodeAudioData(arr);
        buffers.set(id, decoded);
        return decoded;
      } catch {
        return null;
      } finally {
        loading.delete(id);
      }
    })();
    loading.set(id, p);
    return p;
  }

  async function preloadCore(onProgress) {
    await Promise.all([
      loadPack().then(() => { if (onProgress) onProgress(0.7); }),
      loadClip('cs_intro'),
    ]);
    if (onProgress) onProgress(1);
    // Only the title theme is fetched with the page. Act 1 follows the visitor's first click or key (main.js), and
    // each later theme near the end of the act before it (updateDynamicMusic).
    preloadMusic(['title']);
  }

  function preloadActInBackground(act) {
    const csMap = { 2: 'cs_act2', 3: 'cs_act3', 4: 'cs_act4', 5: 'cs_act5' };
    const extra = csMap[act] ? [csMap[act]] : [];
    if (act === 5) extra.push('cs_ending');
    for (const id of extra) {
      if (!buffers.has(id) && !loading.has(id)) loadClip(id);
    }
  }

  // name: an effect in the pack ('pickup') or a set of takes ('gun'). opts: volume, rate, pan (-1..1), jitter (pitch
  // variation, default 5%), must (play even when the voice limit is reached).
  function playSfx(name, opts = {}) {
    // Hard guard: never allow voice IDs through SFX path!
    if (VOICE_IDS.has(name)) {
      voiceBlockedCount++;
      return;
    }
    const ac = ensureContext();
    if (!ac || vols.muted || vols.sfx <= 0.001) return;
    if (!packBuf) { loadPack(); return; }
    const now = ac.currentTime;
    if (now - (lastPlay.get(name) ?? -9) < (GAP[name] || 0)) return;
    let id = name;
    const takes = TAKES[name];
    if (takes) {
      let i = Math.floor(Math.random() * takes.length);
      if (i === lastTake.get(name)) i = (i + 1) % takes.length;
      lastTake.set(name, i); id = takes[i];
    }
    const at = SFX[id];
    if (!at || (voices >= MAX_VOICES && !opts.must)) return;
    lastPlay.set(name, now);
    const src = ac.createBufferSource();
    src.buffer = packBuf;
    src.playbackRate.value = (opts.rate || 1) * (1 + (Math.random() * 2 - 1) * (opts.jitter ?? 0.05));
    const g = ac.createGain();
    g.gain.value = (opts.volume ?? 1) * (0.9 + Math.random() * 0.1);
    let out = g;
    if (opts.pan !== undefined && ac.createStereoPanner) {
      const panner = ac.createStereoPanner();
      panner.pan.value = Math.max(-0.85, Math.min(0.85, opts.pan));
      g.connect(panner); out = panner;
    }
    src.connect(g); out.connect(sfxGain);
    voices++;
    src.onended = () => { voices--; try { out.disconnect(); } catch {} };
    src.start(now, Math.max(0, at[0] - 0.003), at[1] + 0.003);
  }

  function stopMusic() {
    setStage(null, true);
    pendingTrack = null;
    if (ctx) stopRecorded(0.5);
    synthFallback = false;
    if (music) music.stop(0.5);
  }

  // The soundtrack is recorded (assets/audio/mus_*.mp3), with the music.js synthesizer as fallback. One theme per act, one for bosses, one for victory.
  function ensureActMusic(act, isBoss = false, isVictory = false) {
    if (!ensureContext()) return;
    playTrack(isVictory ? 'victory' : isBoss ? 'boss' : `act${Math.max(1, Math.min(5, act))}`);
  }

  // stretch: 0, 1 or 2, how far through the act's three regions the run is.
  function updateDynamicMusic(act, heat, isBoss, od = false, stretch = 2) {
    if (!ctx || !music) return;
    const want = isBoss ? 'boss' : `act${Math.max(1, Math.min(5, act))}`;
    const cur = currentTrackId();
    if (cur !== want && cur !== 'victory') playTrack(want);
    music.setHeat(heat);
    music.setOverdrive(od);
    driveRecorded(heat, od);
    // Fetch what comes next shortly before it is needed, not from the first second of the run.
    if (isBoss || stretch >= 1) preloadMusic(['boss']);
    if (isBoss || stretch >= 2) preloadMusic([`act${Math.min(5, act + 1)}`]);
  }

  // Cutscene-ONLY voice channel
  function setCutsceneMode(active) {
    inCutscene = !!active;
    if (inCutscene) setStage(null, true);
    if (!inCutscene) stopVoice();
  }

  function stopVoice() {
    if (voiceSource) {
      try { voiceSource.stop(); } catch {}
      voiceSource = null;
    }
  }

  async function playCutsceneVoice(id) {
    if (!inCutscene) {
      voiceBlockedCount++;
      return false;
    }
    if (!VOICE_IDS.has(id) || !vols.narration || vols.muted) return false;
    const ac = ensureContext();
    if (!ac) return false;
    stopVoice();
    const buf = await loadClip(id);
    if (!buf || !inCutscene) return false;
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.connect(voiceGain);
    src.start();
    voiceSource = src;
    voicePlayedInCutscene++;
    return true;
  }

  // Consume sim event stream (spatial panning for ground/boss; full center volume for player craft)
  // stage: the kind of place the craft is in right now (render.js works it out), or null on open ground
  function handleSimEvents(events, state, stage = null) {
    if (inCutscene) return;
    setStage(stage);
    const panFor = (x) => Math.max(-0.85, Math.min(0.85, (x || 0) / 16));
    for (const ev of events) {
      switch (ev.type) {
        case 'player_gun': playSfx(ev.level >= 3 ? 'gun_heavy' : 'gun', { volume: 0.5, jitter: 0.07 }); break;
        case 'bomb_drop': playSfx('bomb_drop', { volume: 0.7 }); break;
        case 'bomb_impact': playSfx('bomb_hit', { volume: ev.hit ? 0.9 : 0.5, pan: panFor(ev.x), jitter: 0.08 }); break;
        case 'air_kill': playSfx('air_pop', { volume: 0.78, pan: panFor(ev.x), jitter: 0.1 }); break;
        case 'ground_kill': playSfx('ground_kill', { volume: 0.9, pan: panFor(ev.x), jitter: 0.08 }); synth.thump(0.35, 80, 0.3); break;
        case 'morph': playSfx(ev.form === 'ground' ? 'morph_down' : 'morph_up', { volume: 0.85, jitter: 0.02 }); if (ev.form === 'ground') synth.thump(0.3, 70, 0.25); break;
        case 'player_cannon': playSfx('cannon', { volume: 0.62, jitter: 0.06 }); break;
        case 'cannon_hit':
          if (ctx && ctx.currentTime - lastTick > 0.05) { lastTick = ctx.currentTime; synth.tick(panFor(ev.x)); }
          break;
        case 'drone_fire': playSfx('drone', { volume: 0.5, jitter: 0.1 }); break;
        case 'player_missile': playSfx('seeker', { volume: 0.7, jitter: 0.08 }); break;
        case 'missile_hit': playSfx('seeker_hit', { volume: 0.8, pan: panFor(ev.x), jitter: 0.1 }); break;
        case 'salvage': playSfx('salvage', { volume: 0.9, jitter: 0.02 }); break;
        case 'overdrive_start': playSfx('overdrive', { volume: 1.0, jitter: 0, must: true }); duck(0.6, 0.6); break;
        case 'overdrive_end': playSfx('overdrive_end', { volume: 0.8, jitter: 0 }); break;
        case 'warden_spawn': playSfx('warden_alarm', { volume: 0.9, jitter: 0, must: true }); break;
        case 'warden_fire': playSfx('warden_fire', { volume: 0.7, pan: panFor(ev.x), jitter: 0.08 }); break;
        case 'warden_kill': playSfx('boss_boom', { volume: 0.95, pan: panFor(ev.x), rate: 1.15, must: true }); synth.thump(0.7, 95, 0.5); duck(0.45, 0.8); break;
        case 'ram': playSfx('ram', { volume: 0.9, jitter: 0.06 }); synth.thump(0.4, 85, 0.25); break;
        case 'extra_life': playSfx('extra_life', { volume: 0.9, jitter: 0, must: true }); break;
        case 'score_pop':
          if (ev.chain > 0 && ev.chain % 10 === 0) synth.chain(ev.chain / 10);
          break;
        case 'chain_reaction': playSfx('chain_boom', { volume: 0.95, pan: panFor(ev.x), must: true }); synth.thump(0.7, 95, 0.55); duck(0.5, 0.7); break;
        case 'sight_lock': playSfx('sight_lock', { volume: ev.hidden ? 0.85 : 0.45, jitter: 0.02 }); break;
        case 'cache_revealed': playSfx('cache_reveal', { volume: 0.92, pan: panFor(ev.x), jitter: 0.02 }); break;
        case 'pickup': playSfx('pickup', { volume: 0.88, jitter: 0.03 }); break;
        case 'shield_hit':
        case 'shield_deflect': playSfx('shield_hit', { volume: 0.8, pan: ev.type === 'shield_deflect' ? panFor(ev.x) : 0 }); break;
        case 'player_hit': playSfx('player_hit', { volume: 1.0, jitter: 0.02, must: true }); synth.thump(0.8, 100, 0.6); duck(0.35, 1.0); break;
        case 'special': playSfx('special', { volume: 1.0, jitter: 0, must: true }); synth.thump(0.7, 110, 0.7); duck(0.5, 0.9); break;
        case 'boss_intro': playSfx('boss_warn', { volume: 0.95, jitter: 0, must: true }); break;
        case 'boss_part_destroyed':
        case 'boss_defeated': {
          const big = ev.type === 'boss_defeated' || ev.isCore;
          playSfx(big ? 'boss_boom' : 'chain_boom', { volume: 1.0, pan: panFor(ev.x), must: true });
          synth.thump(big ? 0.9 : 0.6, big ? 105 : 90, big ? 0.9 : 0.5); duck(big ? 0.3 : 0.5, big ? 1.6 : 0.7);
          break;
        }
        case 'reflect': playSfx('reflect', { volume: 0.7, pan: panFor(ev.x), jitter: 0.12 }); break;
        case 'missile_launch': playSfx('enemy_missile', { volume: 0.6, pan: panFor(ev.x), jitter: 0.08 }); break;
        case 'checkpoint': playSfx('checkpoint', { volume: 0.85, jitter: 0 }); break;
        case 'gate_warn': playSfx('gate_warn', { volume: 0.8, jitter: 0 }); break;
        case 'rock_warn': playSfx('rock_warn', { volume: 0.8, pan: panFor(ev.x), jitter: 0.1 }); break;
        case 'rock_impact': playSfx('rock_impact', { volume: 1.0, pan: panFor(ev.x), jitter: 0.08, must: true }); synth.thump(0.6, 80, 0.4); break;
        case 'morph_denied':
        case 'no_deck': playSfx('denied', { volume: 0.8, jitter: 0 }); break;
        case 'gate_hit': playSfx('gate_hit', { volume: 0.95, jitter: 0.04, must: true }); break;
        case 'barrel_roll': playSfx('gate_pass', { volume: .57, rate: .83 }); break;
        case 'boost_start': playSfx('zone_sky', { volume: .36, rate: 1.26 }); break;
        case 'gate_clear': playSfx('gate_pass', { volume: 0.8, jitter: 0.03 }); break;
      }
    }
    if (state) {
      updateDynamicMusic(state.act, state.combatHeat, state.status === 'boss' || state.status === 'boss_intro', state.overdriveTimer > 0,
        state.bossOnly ? 2 : ((state.region || 1) - 1) % 3);
      if (state.act < 5) preloadActInBackground(state.act + 1);
    }
  }

  return {
    unlock: ensureContext,
    setOptions,
    preloadCore,
    preloadActInBackground,
    playSfx,
    // Sound test (Options): one exact recording, at its packed level, with no pitch variation or repeat gap
    sfxIds: () => Object.keys(SFX),
    auditionSfx: (id) => {
      const ac = ensureContext(), at = SFX[id];
      if (!ac || !at) return false;
      if (!packBuf) { loadPack(); return false; }
      const src = ac.createBufferSource(); src.buffer = packBuf;
      src.connect(sfxGain); src.start(ac.currentTime, Math.max(0, at[0] - 0.003), at[1] + 0.003);
      return true;
    },
    playUiClick: () => playSfx('ui_click', { volume: 0.7, jitter: 0.02 }),
    playAchievement: () => playSfx('achievement', { volume: 0.92, jitter: 0, must: true }),
    setStage,
    ensureActMusic,
    preloadMusic,
    updateDynamicMusic,
    stopMusic,
    playTrack,                                    // 'title' | 'act1'..'act5' | 'boss' | 'victory' | 'gameover'
    setMusicMuffled: (on) => {
      recMuffled = !!on;
      if (music) music.setMuffled(on);
      if (rec) rec.filt.frequency.setTargetAtTime(on ? 520 : 20000, ctx.currentTime, 0.12);
    },
    currentTrack: currentTrackId,
    isRunning: () => !!ctx && ctx.state === 'running',
    setCutsceneMode,
    playCutsceneVoice,
    stopVoice,
    handleSimEvents,
    getDiagnostics: () => ({
      musicSource: rec ? 'recorded' : (synthFallback ? 'synth' : (recWant ? 'loading' : 'none')),
      loadedCount: buffers.size + (packBuf ? Object.keys(SFX).length : 0),
      sfxPack: packBuf ? 'loaded' : 'missing', stage: stageNow, ambience: amb ? amb.type : null, voices,
      inCutscene,
      voicePlayedInCutscene,
      voicePlayedOutsideCutscene,
      voiceBlockedCount,
    }),
  };
}
