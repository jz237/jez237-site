// Talonfall 2026 — ElevenLabs Spatial Audio, Layered Dynamic Music & Cutscene-Only Voice Engine
// HARD RULE: NO voices during gameplay in ANY mode (campaign, endless, daily, co-op, attract demo, AI playthrough).
// Voice clips may ONLY play inside active cutscenes when Narration is ON.

const SFX_FILES = [
  'sfx_gun_1', 'sfx_gun_2', 'sfx_gun_3',
  'sfx_bomb_drop', 'sfx_bomb_hit_1', 'sfx_bomb_hit_2',
  'sfx_air_pop_1', 'sfx_air_pop_2', 'sfx_chain_boom', 'sfx_boss_boom',
  'sfx_sight_lock', 'sfx_cache_reveal', 'sfx_pickup',
  'sfx_shield_hit', 'sfx_player_hit', 'sfx_special', 'sfx_boss_warn',
  'sfx_reflect', 'sfx_missile', 'sfx_achievement', 'sfx_ui_click', 'sfx_checkpoint',
];

const MUSIC_BY_ACT = {
  1: ['mus_act1_patrol', 'mus_act1_combat'],
  2: ['mus_act2_patrol', 'mus_act2_combat'],
  3: ['mus_act3_patrol', 'mus_act3_combat'],
  4: ['mus_act4_patrol', 'mus_act4_combat'],
  5: ['mus_act5_patrol', 'mus_act5_combat'],
};

const VOICE_IDS = new Set(['cs_intro', 'cs_act2', 'cs_act3', 'cs_act4', 'cs_act5', 'cs_ending']);

export function createAudioEngine(basePath = './assets/audio/') {
  let ctx = null;
  let masterGain, sfxGain, musicGain, voiceGain;
  const buffers = new Map();
  const loading = new Map();
  let inCutscene = false;
  let voiceSource = null;
  let activeAct = 0;
  let activePatrol = null;
  let activeCombat = null;
  let activeBoss = null;
  let patrolGainNode = null;
  let combatGainNode = null;
  let bossGainNode = null;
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
    applyVolumes();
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
    const core = [...SFX_FILES, 'mus_act1_patrol', 'mus_act1_combat', 'mus_boss', 'cs_intro'];
    let done = 0;
    const chunk = 5;
    for (let i = 0; i < core.length; i += chunk) {
      await Promise.all(core.slice(i, i + chunk).map(async (id) => {
        await loadClip(id);
        done++;
        if (onProgress) onProgress(done / core.length);
      }));
    }
  }

  function preloadActInBackground(act) {
    const list = MUSIC_BY_ACT[act] || [];
    const csMap = { 2: 'cs_act2', 3: 'cs_act3', 4: 'cs_act4', 5: 'cs_act5' };
    const extra = csMap[act] ? [csMap[act]] : [];
    if (act === 5) extra.push('cs_ending', 'mus_victory');
    for (const id of [...list, ...extra]) {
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
    for (const s of [activePatrol, activeCombat, activeBoss]) {
      try { s?.stop(); } catch {}
    }
    activePatrol = activeCombat = activeBoss = null;
    activeAct = 0;
  }

  async function ensureActMusic(act, isBoss = false, isVictory = false) {
    const ac = ensureContext();
    if (!ac) return;
    if (isVictory) {
      if (activeAct === 99) return;
      stopMusic();
      activeAct = 99;
      const buf = await loadClip('mus_victory');
      if (!buf || activeAct !== 99) return;
      const src = ac.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(musicGain);
      src.start();
      activePatrol = src;
      return;
    }
    if (activeAct === act && activePatrol) return;
    stopMusic();
    activeAct = act;
    const [pId, cId] = MUSIC_BY_ACT[act] || MUSIC_BY_ACT[1];
    const [pBuf, cBuf, bBuf] = await Promise.all([loadClip(pId), loadClip(cId), loadClip('mus_boss')]);
    if (activeAct !== act) return;

    const startAt = ac.currentTime + 0.04;
    if (pBuf) {
      patrolGainNode = ac.createGain();
      patrolGainNode.gain.value = isBoss ? 0.0 : 0.85;
      patrolGainNode.connect(musicGain);
      activePatrol = ac.createBufferSource();
      activePatrol.buffer = pBuf;
      activePatrol.loop = true;
      activePatrol.connect(patrolGainNode);
      activePatrol.start(startAt);
    }
    if (cBuf) {
      combatGainNode = ac.createGain();
      combatGainNode.gain.value = 0.0;
      combatGainNode.connect(musicGain);
      activeCombat = ac.createBufferSource();
      activeCombat.buffer = cBuf;
      activeCombat.loop = true;
      activeCombat.connect(combatGainNode);
      activeCombat.start(startAt);
    }
    if (bBuf) {
      bossGainNode = ac.createGain();
      bossGainNode.gain.value = isBoss ? 0.92 : 0.0;
      bossGainNode.connect(musicGain);
      activeBoss = ac.createBufferSource();
      activeBoss.buffer = bBuf;
      activeBoss.loop = true;
      activeBoss.connect(bossGainNode);
      activeBoss.start(startAt);
    }
  }

  function updateDynamicMusic(act, heat, isBoss) {
    if (!ctx) return;
    if (activeAct !== act) {
      ensureActMusic(act, isBoss, false);
      return;
    }
    const now = ctx.currentTime;
    if (patrolGainNode) patrolGainNode.gain.setTargetAtTime(isBoss ? 0.0 : (1 - heat * 0.55) * 0.85, now, 0.35);
    if (combatGainNode) combatGainNode.gain.setTargetAtTime(isBoss ? 0.0 : Math.max(0, (heat - 0.15) * 1.1) * 0.85, now, 0.35);
    if (bossGainNode) bossGainNode.gain.setTargetAtTime(isBoss ? 0.92 : 0.0, now, 0.30);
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
        case 'morph':
          playSfx('sfx_sight_lock', { volume: 0.9, rate: ev.form ? 0.7 : 1.25 });
          playSfx('sfx_checkpoint', { volume: 0.35, rate: ev.form ? 0.8 : 1.3 });
          break;
        case 'bomb_impact':
          playSfx(bombIdx++ % 2 === 0 ? 'sfx_bomb_hit_1' : 'sfx_bomb_hit_2', { volume: ev.hit ? 0.90 : 0.50, pan: panFor(ev.x) });
          break;
        case 'air_kill':
          playSfx(airIdx++ % 2 === 0 ? 'sfx_air_pop_1' : 'sfx_air_pop_2', { volume: 0.72, pan: panFor(ev.x), rate: 0.94 + (airIdx % 4) * 0.04 });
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
      updateDynamicMusic(state.act, state.combatHeat, state.status === 'boss' || state.status === 'boss_intro');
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
    setCutsceneMode,
    playCutsceneVoice,
    stopVoice,
    handleSimEvents,
    getDiagnostics: () => ({
      loadedCount: buffers.size,
      inCutscene,
      voicePlayedInCutscene,
      voicePlayedOutsideCutscene,
      voiceBlockedCount,
    }),
  };
}
