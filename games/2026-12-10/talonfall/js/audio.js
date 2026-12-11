// Talonfall 2026 — Audio: sampled effects, synthesized effects, the generated soundtrack (music.js)
// and the cutscene-only voice channel
// HARD RULE: NO voices during gameplay in ANY mode (campaign, endless, daily, co-op, attract demo, AI playthrough).
// Voice clips may ONLY play inside active cutscenes when Narration is ON.

import { createMusic } from './music.js?v=8';

const SFX_FILES = [
  'sfx_gun_1', 'sfx_gun_2', 'sfx_gun_3',
  'sfx_bomb_drop', 'sfx_bomb_hit_1', 'sfx_bomb_hit_2',
  'sfx_air_pop_1', 'sfx_air_pop_2', 'sfx_chain_boom', 'sfx_boss_boom',
  'sfx_sight_lock', 'sfx_cache_reveal', 'sfx_pickup',
  'sfx_shield_hit', 'sfx_player_hit', 'sfx_special', 'sfx_boss_warn',
  'sfx_reflect', 'sfx_missile', 'sfx_achievement', 'sfx_ui_click', 'sfx_checkpoint',
];


const VOICE_IDS = new Set(['cs_intro', 'cs_act2', 'cs_act3', 'cs_act4', 'cs_act5', 'cs_ending']);

export function createAudioEngine(basePath = './assets/audio/') {
  let ctx = null;
  let masterGain, sfxGain, musicGain, voiceGain;
  const buffers = new Map();
  const loading = new Map();
  let inCutscene = false;
  let voiceSource = null;
  let music = null;
  let noiseBuf = null;
  let lastCannon = 0, lastDrone = 0, lastTick = 0;
  let gunIdx = 0;
  let bombIdx = 0;
  let airIdx = 0;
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
  const synth = {
    morphDown() { tone('sawtooth', 900, 140, 0.28, 0.22); noise(0.3, 0.3, 4000, 300, 1.2); tone('sine', 120, 48, 0.32, 0.5, { delay: 0.2 }); noise(0.18, 0.35, 900, 200, 0.8, { delay: 0.22 }); },
    morphUp() { tone('sawtooth', 160, 1100, 0.3, 0.2); noise(0.36, 0.3, 300, 5200, 1.2); tone('triangle', 660, 1320, 0.16, 0.18, { delay: 0.2 }); },
    cannon(pan) { tone('square', 300, 80, 0.07, 0.2, { pan }); noise(0.06, 0.22, 2200, 700, 0.9); },
    drone() { tone('triangle', 1700, 900, 0.045, 0.07); },
    missile() { noise(0.34, 0.2, 700, 3800, 1.6, { attack: 0.03 }); tone('sawtooth', 220, 520, 0.22, 0.08); },
    missileHit(pan) { noise(0.2, 0.34, 1800, 220, 0.7); tone('sine', 190, 60, 0.18, 0.36, { pan }); },
    tick(pan) { tone('square', 2100, 1500, 0.025, 0.06, { pan }); },
    salvage() { [880, 1108.7, 1318.5, 1760].forEach((f, i) => tone('triangle', f, f, 0.16, 0.2, { delay: i * 0.055 })); tone('sine', 1760, 3520, 0.3, 0.1, { delay: 0.22 }); },
    overdrive() { tone('sawtooth', 110, 880, 0.55, 0.22, { attack: 0.3 }); noise(0.6, 0.3, 400, 8000, 2, { attack: 0.4 }); [659.3, 830.6, 987.8, 1318.5].forEach((f, i) => tone('square', f, f, 0.2, 0.13, { delay: 0.5 + i * 0.07 })); },
    overdriveEnd() { tone('sawtooth', 700, 110, 0.5, 0.16); },
    wardenAlarm() { for (let i = 0; i < 3; i++) { tone('square', 440, 440, 0.16, 0.16, { delay: i * 0.36 }); tone('square', 311.1, 311.1, 0.16, 0.16, { delay: i * 0.36 + 0.18 }); } },
    wardenFire(pan) { tone('sawtooth', 520, 130, 0.2, 0.16, { pan }); },
    ram() { noise(0.22, 0.5, 1400, 180, 0.6); tone('sine', 150, 40, 0.25, 0.5); },
    extraLife() { [523.3, 659.3, 784, 1046.5].forEach((f, i) => tone('triangle', f, f, 0.2, 0.2, { delay: i * 0.09 })); },
    chain(level) { const f = 660 * Math.pow(2, Math.min(12, level) / 12); tone('triangle', f, f * 1.5, 0.12, 0.14); },
  };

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
    sfxGain.connect(masterGain);
    musicGain.connect(masterGain);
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
    const core = [...SFX_FILES, 'cs_intro'];
    let done = 0;
    const chunk = 5;
    for (let i = 0; i < core.length; i += chunk) {
      await Promise.all(core.slice(i, i + chunk).map(async (id) => {
        await loadClip(id);
        done++;
        if (onProgress) onProgress(done / core.length);
      }));
    }
    preloadMusic(['title', 'act1']);
  }

  function preloadActInBackground(act) {
    const csMap = { 2: 'cs_act2', 3: 'cs_act3', 4: 'cs_act4', 5: 'cs_act5' };
    const extra = csMap[act] ? [csMap[act]] : [];
    if (act === 5) extra.push('cs_ending');
    for (const id of extra) {
      if (!buffers.has(id) && !loading.has(id)) loadClip(id);
    }
  }

  function playSfx(id, opts = {}) {
    // Hard guard: never allow voice IDs through SFX path!
    if (VOICE_IDS.has(id)) {
      voiceBlockedCount++;
      return;
    }
    const ac = ensureContext();
    if (!ac || vols.muted || vols.sfx <= 0.001) return;
    const buf = buffers.get(id);
    if (!buf) {
      if (!loading.has(id)) loadClip(id);
      return;
    }
    const src = ac.createBufferSource();
    src.buffer = buf;
    if (opts.rate) src.playbackRate.value = opts.rate;

    const g = ac.createGain();
    const vol = opts.volume !== undefined ? opts.volume : 1.0;
    g.gain.value = vol;

    if (opts.pan !== undefined && ac.createStereoPanner) {
      const panner = ac.createStereoPanner();
      panner.pan.value = Math.max(-0.85, Math.min(0.85, opts.pan));
      src.connect(g);
      g.connect(panner);
      panner.connect(sfxGain);
    } else {
      src.connect(g);
      g.connect(sfxGain);
    }
    src.start();
  }

  function stopMusic() {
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

  function updateDynamicMusic(act, heat, isBoss, od = false) {
    if (!ctx || !music) return;
    const want = isBoss ? 'boss' : `act${Math.max(1, Math.min(5, act))}`;
    const cur = currentTrackId();
    if (cur !== want && cur !== 'victory') playTrack(want);
    music.setHeat(heat);
    music.setOverdrive(od);
    driveRecorded(heat, od);
    preloadMusic(['boss', `act${Math.min(5, act + 1)}`]);
  }

  // Cutscene-ONLY voice channel
  function setCutsceneMode(active) {
    inCutscene = !!active;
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
  function handleSimEvents(events, state) {
    if (inCutscene) return;
    const panFor = (x) => Math.max(-0.85, Math.min(0.85, (x || 0) / 16));
    for (const ev of events) {
      switch (ev.type) {
        case 'player_gun':
          playSfx(ev.level >= 3 ? 'sfx_gun_3' : (gunIdx++ % 2 === 0 ? 'sfx_gun_1' : 'sfx_gun_2'), { volume: 0.62, rate: 0.96 + (gunIdx % 3) * 0.04 });
          break;
        case 'bomb_drop':
          playSfx('sfx_bomb_drop', { volume: 0.72 });
          break;
        case 'bomb_impact':
          playSfx(bombIdx++ % 2 === 0 ? 'sfx_bomb_hit_1' : 'sfx_bomb_hit_2', { volume: ev.hit ? 0.90 : 0.50, pan: panFor(ev.x) });
          break;
        case 'air_kill':
          playSfx(airIdx++ % 2 === 0 ? 'sfx_air_pop_1' : 'sfx_air_pop_2', { volume: 0.72, pan: panFor(ev.x), rate: 0.94 + (airIdx % 4) * 0.04 });
          break;
        case 'ground_kill':
          playSfx(bombIdx++ % 2 === 0 ? 'sfx_bomb_hit_2' : 'sfx_bomb_hit_1', { volume: 0.8, pan: panFor(ev.x), rate: 0.86 });
          break;
        case 'morph':
          if (ev.form === 'ground') synth.morphDown(); else synth.morphUp();
          break;
        case 'player_cannon':
          if (ctx && ctx.currentTime - lastCannon > 0.08) { lastCannon = ctx.currentTime; synth.cannon(0); }
          break;
        case 'cannon_hit':
          if (ctx && ctx.currentTime - lastTick > 0.05) { lastTick = ctx.currentTime; synth.tick(panFor(ev.x)); }
          break;
        case 'drone_fire':
          if (ctx && ctx.currentTime - lastDrone > 0.2) { lastDrone = ctx.currentTime; synth.drone(); }
          break;
        case 'player_missile': synth.missile(); break;
        case 'missile_hit': synth.missileHit(panFor(ev.x)); break;
        case 'salvage': synth.salvage(); break;
        case 'overdrive_start': synth.overdrive(); break;
        case 'overdrive_end': synth.overdriveEnd(); break;
        case 'warden_spawn': synth.wardenAlarm(); break;
        case 'warden_fire': synth.wardenFire(panFor(ev.x)); break;
        case 'warden_kill': playSfx('sfx_boss_boom', { volume: 1.0, pan: panFor(ev.x), rate: 1.15 }); break;
        case 'ram': synth.ram(); break;
        case 'extra_life': synth.extraLife(); break;
        case 'score_pop':
          if (ev.chain > 0 && ev.chain % 10 === 0) synth.chain(ev.chain / 10);
          break;
        case 'chain_reaction':
          playSfx('sfx_chain_boom', { volume: 0.95, pan: panFor(ev.x) });
          break;
        case 'sight_lock':
          playSfx('sfx_sight_lock', { volume: ev.hidden ? 0.85 : 0.45 });
          break;
        case 'cache_revealed':
          playSfx('sfx_cache_reveal', { volume: 0.92, pan: panFor(ev.x) });
          break;
        case 'pickup':
          playSfx('sfx_pickup', { volume: 0.88 });
          break;
        case 'shield_hit':
        case 'shield_deflect':
          playSfx('sfx_shield_hit', { volume: 0.78, pan: ev.type === 'shield_deflect' ? panFor(ev.x) : 0 });
          break;
        case 'player_hit':
          playSfx('sfx_player_hit', { volume: 1.0 });
          break;
        case 'special':
          playSfx('sfx_special', { volume: 1.0 });
          break;
        case 'boss_intro':
          playSfx('sfx_boss_warn', { volume: 0.95 });
          break;
        case 'boss_part_destroyed':
        case 'boss_defeated':
          playSfx(ev.type === 'boss_defeated' || ev.isCore ? 'sfx_boss_boom' : 'sfx_chain_boom', { volume: 1.0, pan: panFor(ev.x) });
          break;
        case 'reflect':
          playSfx('sfx_reflect', { volume: 0.78, pan: panFor(ev.x) });
          break;
        case 'missile_launch':
          playSfx('sfx_missile', { volume: 0.55, pan: panFor(ev.x) });
          break;
        case 'checkpoint':
          playSfx('sfx_checkpoint', { volume: 0.80 });
          break;
      }
    }
    if (state) {
      updateDynamicMusic(state.act, state.combatHeat, state.status === 'boss' || state.status === 'boss_intro', state.overdriveTimer > 0);
      if (state.act < 5) preloadActInBackground(state.act + 1);
    }
  }

  return {
    unlock: ensureContext,
    setOptions,
    preloadCore,
    preloadActInBackground,
    playSfx,
    playUiClick: () => playSfx('sfx_ui_click', { volume: 0.65 }),
    playAchievement: () => playSfx('sfx_achievement', { volume: 0.92 }),
    ensureActMusic,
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
      loadedCount: buffers.size,
      inCutscene,
      voicePlayedInCutscene,
      voicePlayedOutsideCutscene,
      voiceBlockedCount,
    }),
  };
}
