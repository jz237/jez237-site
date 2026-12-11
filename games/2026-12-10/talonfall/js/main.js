// Talonfall 2026 — Application Orchestrator (UI, Loop, Modes, Replay, Photo, Co-op, ?test=1 Self-Test)
import {
  VERSION, FIXED_DT, REGIONS, AIR_TYPES, GROUND_TYPES,
  getBoardId, ACHIEVEMENTS_BOARD, PLAYFIELD,
} from './config.js?v=2';
import { hashString, getRegionById } from './rng.js?v=2';
import { createSim } from './sim.js?v=2';
import { createDemoAI } from './ai.js?v=2';
import { createRenderer } from './render.js?v=2';
import { createAudioEngine } from './audio.js?v=2';
import { createInputManager, DEFAULT_KEYMAP, DEFAULT_PADMAP } from './input.js?v=2';
import { createSaveManager } from './save.js?v=2';
import { createScoreService, todayUtcCompact, cleanInitials } from './scores.js?v=2';
import { createAchievementManager } from './achievements.js?v=2';
import { createCutsceneController } from './cutscenes.js?v=2';
import { createCoopClient, makeRoomCode } from './net.js?v=2';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const isTestParam = params.get('test') === '1';

const canvas = $('game-canvas');
const saveMgr = createSaveManager();
const defaultOpts = {
  musicVol: 0.55,
  sfxVol: 0.78,
  voiceVol: 0.85,
  narration: true,
  autoFire: ('ontouchstart' in window) || (navigator.maxTouchPoints > 0),
  toggleFire: false,
  cinematic: true,
  reducedFlash: false,
  screenShake: true,
  colorblind: false,
  difficulty: 'normal',
  keymap: { ...DEFAULT_KEYMAP },
  padmap: { ...DEFAULT_PADMAP },
};
let userOpts = saveMgr.loadOptions(defaultOpts);
// options saved by an older version have no binding for newer actions
userOpts.keymap = { ...DEFAULT_KEYMAP, ...(userOpts.keymap || {}) };
userOpts.padmap = { ...DEFAULT_PADMAP, ...(userOpts.padmap || {}) };

const renderer = createRenderer(canvas);
const audio = createAudioEngine('./assets/audio/');
const scores = createScoreService();
const coopNet = createCoopClient({
  onStatus: (msg) => { $('coop-status').textContent = msg; },
  onPeers: (peers, isHost, room) => {
    $('coop-peers').textContent = `Room ${room}: ${peers.map((p) => p.name).join(', ')} (${peers.length}/2)`;
    $('btn-coop-start-online').hidden = !isHost;
  },
  onStart: ({ seed, difficulty, region }) => {
    closeAllModals();
    startRun({ mode: 'coop', difficulty, startRegion: region, seed, coop: true, onlineCoop: true });
  },
});

let toastTimer = null;
const achMgr = createAchievementManager({
  onUnlock: (def) => {
    audio.playAchievement();
    $('ach-toast-tier').textContent = def.tier;
    $('ach-toast-name').textContent = def.name;
    $('ach-toast-desc').textContent = `${def.desc} (+${def.pts} pts)`;
    $('ach-toast').hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $('ach-toast').hidden = true; }, 4200);
  },
});

// App state
let screen = 'title'; // 'title' | 'playing' | 'paused' | 'cutscene' | 'ended' | 'replay'
let sim = createSim({ mode: 'demo', difficulty: 'normal', startRegion: 1, seed: 202612, isDemo: true, ranked: false });
let demoAI = createDemoAI();
let onlineCoop = false;
let titleBoardTab = 'world';
let endBoardTab = 'world';
let lastHighlight = null;
let attractIdle = 0;
let slowMoTimer = 0;
let accumulator = 0;
let lastFrameTs = performance.now();
let replayState = null;
let bannerTimer = 0;
let remappingKey = null;
let activeEndCtx = null;

// Cutscene controller
const cutscenes = createCutsceneController({
  renderer,
  audio,
  dom: {
    overlay: $('cutscene-overlay'),
    title: $('cs-title'),
    subtitle: $('cs-subtitle'),
    progress: $('cs-progress'),
    pausedTag: $('cs-paused-tag'),
  },
  onFinish: (key) => {
    if (key === 'intro') {
      screen = 'playing';
      $('hud').hidden = false;
      audio.ensureActMusic(sim.state.act, false, false);
    } else if (key === 'ending') {
      showEndScreen(true);
    } else {
      screen = 'playing';
      $('hud').hidden = false;
      audio.ensureActMusic(sim.state.act, false, false);
    }
  },
});

// Input manager
const input = createInputManager(canvas, {
  onAutoPause: (reason) => {
    if (screen === 'playing' && !sim.state.isDemo) {
      pauseGame(reason === 'gamepad_disconnect' ? 'Gamepad disconnected' : reason === 'tab_hidden' ? 'Tab hidden' : 'Window lost focus');
    } else if (screen === 'cutscene' && cutscenes.isActive()) {
      cutscenes.pause();
      $('btn-cs-resume').hidden = false;
    }
  },
  onPauseToggle: () => {
    if (screen === 'playing' && !sim.state.isDemo) pauseGame('Paused by pilot');
    else if (screen === 'paused') resumeGame();
  },
  onPhotoToggle: () => {
    if (screen === 'playing' || screen === 'paused') togglePhotoMode();
  },
  onRemapCapture: (kind, code) => {
    if (!remappingKey) return false;
    userOpts.keymap[remappingKey] = code;
    remappingKey = null;
    applyAllOptions();
    renderRemapList();
    return true;
  },
});

function showBanner(text, dur = 3.2) {
  $('hud-banner').textContent = text;
  $('hud-banner').hidden = false;
  bannerTimer = dur;
}

function closeAllModals() {
  for (const id of ['options-modal', 'trophy-modal', 'howto-modal', 'act-modal', 'ai-modal', 'coop-modal', 'pause-modal', 'end-modal']) {
    $(id).hidden = true;
  }
}

function applyAllOptions() {
  renderer.setOptions(userOpts);
  audio.setOptions(userOpts);
  input.setOptions(userOpts);
  saveMgr.saveOptions(userOpts);

  $('opt-music').value = userOpts.musicVol;
  $('opt-sfx').value = userOpts.sfxVol;
  $('opt-voice').value = userOpts.voiceVol;
  $('opt-narration').checked = !!userOpts.narration;
  $('opt-autofire').checked = !!userOpts.autoFire;
  $('opt-togglefire').checked = !!userOpts.toggleFire;
  $('opt-cinematic').checked = !!userOpts.cinematic;
  $('opt-reducedflash').checked = !!userOpts.reducedFlash;
  $('opt-shake').checked = !!userOpts.screenShake;
  $('opt-colorblind').checked = !!userOpts.colorblind;

  document.querySelectorAll('.diff-row .pill-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.diff === userOpts.difficulty);
  });
}

function renderScoresHtml(rows, highlight = null, isAchievements = false) {
  if (!rows || !rows.length) return '<div class="mono-dim" style="padding:10px 4px">No records posted yet. Be the first!</div>';
  const hdr = isAchievements
    ? '<div class="score-row hdr"><span>#</span><span>TAG</span><span>POINTS</span><span>MEDALS</span><span></span></div>'
    : '<div class="score-row hdr"><span>#</span><span>TAG</span><span>SCORE</span><span>ACT/REG</span><span>RST</span></div>';
  return hdr + rows.slice(0, 20).map((r, i) => {
    const mine = highlight && r.initials === highlight.initials && r.score === highlight.score;
    const col4 = isAchievements ? `${r.level || 0}/42` : `A${r.wave || 1}·R${r.level || 1}`;
    const col5 = isAchievements ? '' : `${r.phase || 0}`;
    return `<div class="score-row${mine ? ' mine' : ''}"><span>${i + 1}</span><strong>${r.initials || '---'}</strong><span>${Number(r.score || 0).toLocaleString()}</span><span>${col4}</span><span>${col5}</span></div>`;
  }).join('');
}

async function refreshTitleBoard() {
  const mode = $('title-board-mode').value;
  const boardId = getBoardId(mode, userOpts.difficulty, todayUtcCompact());
  $('title-board-id').textContent = boardId;
  if (titleBoardTab === 'local') {
    $('title-scores-list').innerHTML = renderScoresHtml(scores.readLocal(boardId), lastHighlight);
  } else {
    $('title-scores-list').innerHTML = '<div class="mono-dim" style="padding:8px">Fetching world records...</div>';
    const rows = await scores.fetchWorld(boardId);
    $('title-scores-list').innerHTML = renderScoresHtml(rows, lastHighlight);
  }
}

function refreshTitleMeta() {
  $('title-version').textContent = `v${VERSION}`;
  const meta = saveMgr.readMeta();
  const notice = saveMgr.consumeNotice();
  if (notice) { $('save-notice').textContent = notice; $('save-notice').hidden = false; }
  if (meta.run && meta.run.snapshot) {
    $('btn-continue').hidden = false;
    $('btn-continue').textContent = `CONTINUE · ACT ${meta.run.snapshot.act} R${meta.run.snapshot.region} (${meta.run.snapshot.score.toLocaleString()})`;
  } else {
    $('btn-continue').hidden = true;
  }
  $('local-coop-box').hidden = input.isTouchDevice;
  refreshTitleBoard();
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.().catch(() => {});
  } else {
    document.exitFullscreen?.().catch(() => {});
  }
}

function startRun(opts = {}) {
  audio.unlock();
  audio.playUiClick();
  closeAllModals();
  renderer.clearEntities();
  onlineCoop = !!opts.onlineCoop;

  const isDemo = opts.mode === 'demo' || !!opts.isDemo;
  sim = createSim({
    mode: opts.mode || 'campaign',
    difficulty: opts.difficulty || userOpts.difficulty,
    startRegion: opts.startRegion || 1,
    seed: opts.seed || (opts.mode === 'daily' ? hashString('TF-DAILY-' + todayUtcCompact()) : (Date.now() & 0x7fffffff)),
    coop: !!opts.coop,
    loop: opts.loop || 1,
    ranked: opts.ranked !== undefined ? opts.ranked : (!isDemo && opts.mode !== 'practice'),
    isDemo,
    isTest: isTestParam || !!opts.isTest,
    bossOnly: opts.bossOnly || 0,
    featureMachine: opts.featureMachine || null,
    region1BossStandIn: !!opts.region1BossStandIn,
  });
  if (opts.restoreSave) sim.restoreFromSave(opts.restoreSave);
  demoAI = createDemoAI();
  replayState = null;

  $('title-screen').hidden = true;
  $('load-bar-wrap').hidden = true;
  $('ai-panel').hidden = !isDemo;
  $('ai-mode-label').textContent = opts.aiLabel || 'ATTRACT DEMO';
  $('touch-controls').hidden = !input.isTouchDevice || isDemo;
  input.requestWakeLock();

  if (opts.playIntroCutscene && !isDemo && !isTestParam) {
    screen = 'cutscene';
    $('hud').hidden = true;
    cutscenes.start('intro', sim.state);
  } else {
    screen = 'playing';
    $('hud').hidden = false;
    audio.ensureActMusic(sim.state.act, !!opts.bossOnly, false);
    if (!opts.bossOnly) {
      const reg = getRegionById(sim.state.region);
      showBanner(`REGION ${reg.id}: ${reg.name.toUpperCase()} — ${reg.subtitle.toUpperCase()}`, 2.6);
    } else {
      $('hud-banner').hidden = true;
    }
  }
}

function pauseGame(reason = 'Paused') {
  if (screen !== 'playing') return;
  screen = 'paused';
  $('pause-reason').textContent = reason;
  $('btn-replay-last').hidden = !(sim.state.lastDeathReplay || sim.state.lastBossReplay);
  $('pause-modal').hidden = false;
}

function resumeGame() {
  if (screen !== 'paused') return;
  $('pause-modal').hidden = true;
  renderer.visual.photoMode = false;
  $('photo-bar').hidden = true;
  screen = 'playing';
}

function togglePhotoMode() {
  renderer.visual.photoMode = !renderer.visual.photoMode;
  $('photo-bar').hidden = !renderer.visual.photoMode;
  if (renderer.visual.photoMode) {
    screen = 'paused';
    $('pause-modal').hidden = true;
  } else {
    screen = 'playing';
  }
}

function returnToTitle() {
  closeAllModals();
  cutscenes.cancel();
  renderer.visual.photoMode = false;
  $('photo-bar').hidden = true;
  $('hud').hidden = true;
  $('title-screen').hidden = false;
  audio.stopMusic();
  input.releaseWakeLock();
  screen = 'title';
  attractIdle = 0;
  // Scenic live title backdrop over Region 1
  renderer.clearEntities();
  sim = createSim({ mode: 'demo', startRegion: 1, seed: 202612, isDemo: true, ranked: false });
  refreshTitleMeta();
}

async function showEndScreen(isVictory) {
  screen = 'ended';
  $('hud').hidden = true;
  input.releaseWakeLock();
  if (sim.state.mode === 'campaign' && !sim.state.isDemo) saveMgr.clearActiveRun();
  if (isVictory && sim.state.mode === 'campaign') saveMgr.markActReached(5, true);
  if (sim.state.mode === 'daily') achMgr.recordDailyCompletion(todayUtcCompact(), sim.state);

  const st = sim.state;
  activeEndCtx = {
    mode: st.coop ? 'coop' : st.mode,
    difficulty: st.difficulty,
    dateStr: todayUtcCompact(),
    score: st.score,
    act: st.act,
    region: st.region,
    restarts: st.restarts,
    ctx: { isDemo: st.isDemo, isTest: st.isTest, isPractice: st.mode === 'practice', ranked: st.ranked },
  };

  $('end-title').textContent = isVictory ? 'CORRIDOR REOPENED — VICTORY' : 'SORTIE ENDED';
  $('end-summary').textContent = `Score ${st.score.toLocaleString()} · Act ${st.act} Region ${st.region} · Restarts ${st.restarts} · Max Chain x${st.maxChain}`;
  $('input-initials').value = scores.getSavedInitials();
  $('end-initials-box').hidden = !scores.canPostRanked(activeEndCtx.ctx);
  $('end-rank-msg').textContent = '';
  $('btn-end-replay').hidden = !(st.lastBossReplay || st.lastDeathReplay);
  $('btn-end-loop2').hidden = !(isVictory && st.mode === 'campaign');
  $('end-modal').hidden = false;

  // Post updated achievement points if human earned new points
  if (achMgr.consumePointsDirty() && scores.canPostRanked(activeEndCtx.ctx)) {
    scores.submitAchievementsScore({
      initials: scores.getSavedInitials(),
      points: achMgr.totalPoints(),
      unlockedCount: achMgr.unlockedCount(),
      ctx: activeEndCtx.ctx,
    });
  }

  await refreshEndBoard();
}

async function refreshEndBoard() {
  if (!activeEndCtx) return;
  const boardId = getBoardId(activeEndCtx.mode, activeEndCtx.difficulty, activeEndCtx.dateStr);
  if (endBoardTab === 'local') {
    $('end-scores-list').innerHTML = renderScoresHtml(scores.readLocal(boardId), lastHighlight);
  } else {
    const rows = await scores.fetchWorld(boardId);
    $('end-scores-list').innerHTML = renderScoresHtml(rows, lastHighlight);
  }
}

function startInstantReplay() {
  const rep = sim.state.lastBossReplay || sim.state.lastDeathReplay;
  if (!rep || !rep.snapshot) return;
  closeAllModals();
  renderer.clearEntities();
  const rSim = createSim({
    mode: 'demo',
    difficulty: sim.state.difficulty,
    startRegion: rep.region,
    seed: sim.state.seed,
    isDemo: true,
    ranked: false,
  });
  rSim.state.worldZ = rep.snapshot.worldZ;
  rSim.state.score = rep.snapshot.score;
  replayState = { sim: rSim, inputs: rep.inputs, idx: 0 };
  screen = 'replay';
  $('hud').hidden = false;
  $('ai-panel').hidden = false;
  $('ai-mode-label').textContent = rep.kind === 'boss_kill' ? 'INSTANT REPLAY · BOSS KILL' : 'INSTANT REPLAY · LAST DEATH';
  $('ai-intent').textContent = 'Exact deterministic playback';
}

function renderRemapList() {
  const actions = ['up', 'down', 'left', 'right', 'fire', 'bomb', 'special', 'morph', 'pause', 'photo'];
  $('remap-list').innerHTML = actions.map((a) => `
    <div class="remap-item">
      <span>${a.toUpperCase()}</span>
      <button class="mini-btn" data-remap="${a}">${remappingKey === a ? 'PRESS KEY...' : userOpts.keymap[a]}</button>
    </div>
  `).join('');
  $('remap-list').querySelectorAll('[data-remap]').forEach((b) => {
    b.onclick = () => { remappingKey = b.dataset.remap; renderRemapList(); };
  });
}

function renderTrophyRoom() {
  const list = achMgr.listAll();
  $('trophy-pts').textContent = `${achMgr.totalPoints()} / ${achMgr.maxPoints} PTS`;
  $('trophy-cnt').textContent = `${achMgr.unlockedCount()}/${achMgr.totalCount}`;
  $('trophy-list').innerHTML = list.map((a) => {
    const masked = a.hidden && !a.unlocked;
    return `
      <div class="trophy-item${a.unlocked ? ' unlocked' : ''}">
        <div class="trophy-top">
          <strong>${masked ? '??? (Hidden Medal)' : a.name}</strong>
          <span class="mono-dim">${a.tier.toUpperCase()} · ${a.pts}p</span>
        </div>
        <div class="mono-dim">${masked ? 'Keep flying to uncover this secret.' : a.desc}</div>
        <div class="trophy-bar"><div style="width:${a.pct}%"></div></div>
        <div class="mono-dim" style="margin-top:3px">${a.unlocked ? `Earned ${a.date}` : `${a.progress}/${a.target}`}</div>
      </div>
    `;
  }).join('');
}

function updateHud() {
  const st = sim.state;
  const p0 = st.players[0];
  const reg = getRegionById(st.region);
  $('hud-score').textContent = st.score.toLocaleString();
  $('hud-chain').hidden = st.chain < 2;
  $('hud-chain').textContent = `x${st.chain}`;
  $('hud-region').textContent = `R${reg.id} · ${reg.name.toUpperCase()}`;
  $('hud-sub').textContent = `ACT ${st.act} · ${st.difficulty.toUpperCase()}${st.loop > 1 ? ` · LOOP ${st.loop}` : ''}`;
  $('hud-region-fill').style.width = `${Math.min(100, Math.round((st.regionTime / st.regionDuration) * 100))}%`;
  if (p0) {
    $('hud-lives').textContent = `CRAFT ×${p0.lives}`;
    $('hud-shield').textContent = `SHD ${p0.shield}`;
    const hold = p0.form ? ` · HOLD ${Math.max(0, st.brake || 0).toFixed(1)}s${st.scrollK < -0.05 ? ' ◄◄' : st.scrollK < 0.5 ? ' ■' : ''}` : '';
    $('hud-weapons').textContent = `${p0.form ? 'CRAWLER' : 'FLIGHT'}${hold} · G${p0.gunLevel} · B${p0.bombLevel} · SP${p0.specials}`;
    $('touch-sp-cnt').textContent = String(p0.specials);
  }
  if (st.boss && !st.boss.defeated) {
    $('boss-bar').hidden = false;
    $('boss-name').textContent = st.boss.name;
    $('boss-sub').textContent = st.boss.subtitle;
    const curHp = st.boss.parts.reduce((s, pt) => s + (pt.alive ? Math.max(0, pt.hp) : 0), 0);
    const maxHp = st.boss.parts.reduce((s, pt) => s + pt.maxHp, 0) || 1;
    $('boss-hp-fill').style.width = `${Math.round((curHp / maxHp) * 100)}%`;
  } else {
    $('boss-bar').hidden = true;
  }
}

// Populate pickers
function initPickers() {
  $('ai-pick-region').innerHTML = REGIONS.map((r) => `<option value="${r.id}">R${r.id} (Act ${r.act}): ${r.name} — ${r.subtitle}</option>`).join('');
  const machines = [
    '<option value="">All Region Threats</option>',
    ...Object.entries(AIR_TYPES).map(([k, v]) => `<option value="${k}">AIR: ${v.name}</option>`),
    ...Object.entries(GROUND_TYPES).map(([k, v]) => `<option value="${k}">GROUND: ${v.name}</option>`),
  ];
  $('ai-pick-machine').innerHTML = machines.join('');
}

// Wire UI events
function bindUI() {
  document.querySelectorAll('.diff-row .pill-btn').forEach((b) => {
    b.onclick = () => {
      audio.unlock(); audio.playUiClick();
      userOpts.difficulty = b.dataset.diff;
      applyAllOptions();
      refreshTitleBoard();
    };
  });

  $('btn-campaign').onclick = () => startRun({ mode: 'campaign', playIntroCutscene: true });
  $('btn-continue').onclick = () => {
    const meta = saveMgr.readMeta();
    if (meta.run) startRun({ mode: meta.run.mode, difficulty: meta.run.difficulty, startRegion: meta.run.snapshot.region, seed: meta.run.seed, coop: meta.run.coop, restoreSave: meta.run });
  };
  $('btn-endless').onclick = () => startRun({ mode: 'endless', startRegion: 1 });
  $('btn-daily').onclick = () => startRun({ mode: 'daily', difficulty: 'normal', startRegion: 1 });

  $('btn-act-select').onclick = () => {
    audio.unlock(); audio.playUiClick();
    const meta = saveMgr.readMeta();
    $('act-select-list').innerHTML = [1, 2, 3, 4, 5].map((act) => {
      const unlocked = act <= meta.reachedAct;
      const rId = (act - 1) * 3 + 1;
      const rName = getRegionById(rId).name;
      return `<button class="btn-sec" data-act="${act}" ${unlocked ? '' : 'disabled'}>ACT ${act} · R${rId} ${rName} ${unlocked ? '' : '(LOCKED)'}</button>`;
    }).join('');
    $('act-select-list').querySelectorAll('[data-act]').forEach((b) => {
      b.onclick = () => startRun({ mode: 'practice', startRegion: (Number(b.dataset.act) - 1) * 3 + 1, ranked: false });
    });
    $('act-modal').hidden = false;
  };

  $('btn-coop').onclick = () => { audio.unlock(); audio.playUiClick(); $('coop-room-input').value = makeRoomCode(); $('coop-modal').hidden = false; };
  $('btn-local-coop').onclick = () => startRun({ mode: 'coop', coop: true, onlineCoop: false });
  $('btn-coop-connect').onclick = () => {
    const code = coopNet.connect($('coop-room-input').value, scores.getSavedInitials());
    $('coop-room-input').value = code;
  };
  $('btn-coop-start-online').onclick = () => {
    const seed = (Date.now() & 0x7fffffff);
    coopNet.sendStart(seed, userOpts.difficulty, 1);
    closeAllModals();
    startRun({ mode: 'coop', difficulty: userOpts.difficulty, startRegion: 1, seed, coop: true, onlineCoop: true });
  };

  $('btn-ai-watch').onclick = () => { audio.unlock(); audio.playUiClick(); $('ai-modal').hidden = false; };
  $('btn-ai-launch').onclick = () => {
    const region = Number($('ai-pick-region').value) || 1;
    const boss = Number($('ai-pick-boss').value) || 0;
    const machine = $('ai-pick-machine').value || null;
    startRun({
      mode: 'demo', startRegion: boss ? boss * 3 : region,
      bossOnly: boss, featureMachine: machine, isDemo: true, ranked: false,
      aiLabel: boss ? `AI PLAYTHROUGH · BOSS ${boss}` : `AI PLAYTHROUGH · R${region}`,
    });
  };
  $('btn-ai-exit').onclick = returnToTitle;

  $('btn-trophy').onclick = async () => {
    audio.unlock(); audio.playUiClick();
    renderTrophyRoom();
    $('trophy-list').hidden = false;
    $('trophy-world').hidden = true;
    $('trophy-tab-list').classList.add('active');
    $('trophy-tab-world').classList.remove('active');
    $('trophy-modal').hidden = false;
  };
  $('trophy-tab-list').onclick = () => {
    $('trophy-list').hidden = false; $('trophy-world').hidden = true;
    $('trophy-tab-list').classList.add('active'); $('trophy-tab-world').classList.remove('active');
  };
  $('trophy-tab-world').onclick = async () => {
    $('trophy-list').hidden = true; $('trophy-world').hidden = false;
    $('trophy-tab-list').classList.remove('active'); $('trophy-tab-world').classList.add('active');
    const rows = await scores.fetchWorld(ACHIEVEMENTS_BOARD);
    $('trophy-world').innerHTML = renderScoresHtml(rows, null, true);
  };

  $('btn-howto').onclick = () => { audio.unlock(); audio.playUiClick(); $('howto-modal').hidden = false; };
  $('btn-options').onclick = () => { audio.unlock(); audio.playUiClick(); renderRemapList(); $('options-modal').hidden = false; };
  $('btn-pause-options').onclick = () => { $('pause-modal').hidden = true; renderRemapList(); $('options-modal').hidden = false; };

  $('btn-hud-pause').onclick = () => pauseGame('Paused by pilot');
  $('btn-hud-photo').onclick = togglePhotoMode;
  $('btn-photo-exit').onclick = togglePhotoMode;
  $('btn-hud-fs').onclick = toggleFullscreen;
  $('btn-fullscreen-title').onclick = toggleFullscreen;
  $('btn-resume').onclick = resumeGame;
  $('btn-restart-cp').onclick = () => { sim.restartFromCheckpoint(); resumeGame(); };
  $('btn-replay-last').onclick = startInstantReplay;
  $('btn-quit-title').onclick = () => {
    if (sim.state.mode === 'campaign' && !sim.state.isDemo) saveMgr.saveCheckpointRun(sim.exportSaveData());
    returnToTitle();
  };

  $('btn-cs-skip').onclick = () => cutscenes.skip();
  $('btn-cs-resume').onclick = () => { cutscenes.resume(); $('btn-cs-resume').hidden = true; };

  $('tab-world').onclick = () => { titleBoardTab = 'world'; $('tab-world').classList.add('active'); $('tab-local').classList.remove('active'); refreshTitleBoard(); };
  $('tab-local').onclick = () => { titleBoardTab = 'local'; $('tab-local').classList.add('active'); $('tab-world').classList.remove('active'); refreshTitleBoard(); };
  $('title-board-mode').onchange = refreshTitleBoard;

  $('end-tab-world').onclick = () => { endBoardTab = 'world'; $('end-tab-world').classList.add('active'); $('end-tab-local').classList.remove('active'); refreshEndBoard(); };
  $('end-tab-local').onclick = () => { endBoardTab = 'local'; $('end-tab-local').classList.add('active'); $('end-tab-world').classList.remove('active'); refreshEndBoard(); };

  $('btn-submit-score').onclick = async () => {
    if (!activeEndCtx) return;
    const tag = cleanInitials($('input-initials').value) || 'ACE';
    $('input-initials').value = tag;
    $('btn-submit-score').disabled = true;
    const res = await scores.submitRunScore({ ...activeEndCtx, initials: tag });
    lastHighlight = { initials: tag, score: activeEndCtx.score };
    $('end-rank-msg').textContent = res.worldRank
      ? `World Rank #${res.worldRank} on ${res.boardId}!`
      : res.blocked ? 'Practice/Demo run — kept locally only.' : 'Saved locally (World sync queued).';
    await refreshEndBoard();
    $('btn-submit-score').disabled = false;
  };
  $('btn-end-replay').onclick = startInstantReplay;
  $('btn-end-loop2').onclick = () => startRun({ mode: 'campaign', difficulty: sim.state.difficulty, startRegion: 1, loop: sim.state.loop + 1 });
  $('btn-end-retry').onclick = () => startRun({ mode: sim.state.mode, difficulty: sim.state.difficulty, startRegion: 1, coop: sim.state.coop });
  $('btn-end-title').onclick = returnToTitle;

  // Options bindings
  $('opt-music').oninput = (e) => { userOpts.musicVol = Number(e.target.value); applyAllOptions(); };
  $('opt-sfx').oninput = (e) => { userOpts.sfxVol = Number(e.target.value); applyAllOptions(); };
  $('opt-voice').oninput = (e) => { userOpts.voiceVol = Number(e.target.value); applyAllOptions(); };
  $('opt-narration').onchange = (e) => { userOpts.narration = e.target.checked; applyAllOptions(); };
  $('opt-autofire').onchange = (e) => { userOpts.autoFire = e.target.checked; applyAllOptions(); };
  $('opt-togglefire').onchange = (e) => { userOpts.toggleFire = e.target.checked; applyAllOptions(); };
  $('opt-cinematic').onchange = (e) => { userOpts.cinematic = e.target.checked; applyAllOptions(); };
  $('opt-reducedflash').onchange = (e) => { userOpts.reducedFlash = e.target.checked; applyAllOptions(); };
  $('opt-shake').onchange = (e) => { userOpts.screenShake = e.target.checked; applyAllOptions(); };
  $('opt-colorblind').onchange = (e) => { userOpts.colorblind = e.target.checked; applyAllOptions(); };
  $('btn-reset-opts').onclick = () => { userOpts = { ...defaultOpts, keymap: { ...DEFAULT_KEYMAP } }; applyAllOptions(); renderRemapList(); };

  document.querySelectorAll('[data-close]').forEach((b) => {
    b.onclick = () => { $(b.dataset.close).hidden = true; };
  });

  // Touch Bomb & Special buttons
  const bombBtn = $('btn-touch-bomb');
  bombBtn.addEventListener('touchstart', (e) => { e.preventDefault(); input.setTouchBomb(true); }, { passive: false });
  bombBtn.addEventListener('touchend', () => input.setTouchBomb(false));
  bombBtn.addEventListener('touchcancel', () => input.setTouchBomb(false));
  $('btn-touch-special').addEventListener('touchstart', (e) => { e.preventDefault(); input.triggerTouchSpecial(); }, { passive: false });
  $('btn-touch-morph').addEventListener('touchstart', (e) => { e.preventDefault(); input.triggerTouchMorph(); }, { passive: false });

  // Photo mode drag orbit + wheel zoom
  let draggingPhoto = false, px = 0, py = 0;
  canvas.addEventListener('pointerdown', (e) => { if (renderer.visual.photoMode) { draggingPhoto = true; px = e.clientX; py = e.clientY; } });
  window.addEventListener('pointermove', (e) => {
    if (!draggingPhoto) return;
    renderer.visual.photoYaw += (e.clientX - px) * 0.008;
    renderer.visual.photoPitch = Math.max(0.15, Math.min(1.42, renderer.visual.photoPitch + (e.clientY - py) * 0.008));
    px = e.clientX; py = e.clientY;
  });
  window.addEventListener('pointerup', () => { draggingPhoto = false; });
  canvas.addEventListener('wheel', (e) => {
    if (!renderer.visual.photoMode) return;
    renderer.visual.photoDist = Math.max(16, Math.min(68, renderer.visual.photoDist + e.deltaY * 0.03));
  }, { passive: true });

  // Reset attract timer on title interaction
  for (const ev of ['pointerdown', 'keydown', 'touchstart']) {
    window.addEventListener(ev, () => { attractIdle = 0; }, { passive: true });
  }
}

// Main 60Hz Fixed-Step Render Loop
function frame(ts) {
  requestAnimationFrame(frame);
  const rawDt = Math.min(0.05, Math.max(0.001, (ts - lastFrameTs) / 1000));
  lastFrameTs = ts;

  if (bannerTimer > 0) {
    bannerTimer -= rawDt;
    if (bannerTimer <= 0) $('hud-banner').hidden = true;
  }

  if (screen === 'title') {
    // Live sunlit Valley flyover on Title Screen
    sim.state.worldZ += rawDt * 6.5;
    const p0 = sim.state.players[0];
    if (p0) {
      p0.x = Math.sin(ts * 0.0007) * 5.2;
      p0.z = 11.5 + Math.cos(ts * 0.0005) * 2.2;
      p0.bank = -Math.cos(ts * 0.0007) * 0.28;
      p0.sightX = p0.x; p0.sightZ = p0.z - PLAYFIELD.SIGHT_LEAD;
    }
    renderer.render(sim.state, rawDt, []);

    const modalOpen = [...document.querySelectorAll('.modal')].some((m) => !m.hidden);
    if (!modalOpen && !isTestParam) {
      attractIdle += rawDt;
      const rem = Math.max(0, Math.ceil(18 - attractIdle));
      $('attract-countdown').textContent = `Attract demo in ${rem}s`;
      if (attractIdle >= 18) {
        startRun({ mode: 'demo', startRegion: 1, isDemo: true, ranked: false, aiLabel: 'ATTRACT DEMO' });
      }
    }
    return;
  }

  if (screen === 'cutscene') {
    cutscenes.update(rawDt);
    return;
  }

  if (screen === 'paused' || screen === 'ended') {
    renderer.render(sim.state, 0.001, []);
    return;
  }

  if (screen === 'replay' && replayState) {
    accumulator += rawDt;
    let events = [];
    while (accumulator >= FIXED_DT) {
      accumulator -= FIXED_DT;
      const inp = replayState.inputs[replayState.idx++] || [{}];
      events = replayState.sim.step(inp);
      if (replayState.idx >= replayState.inputs.length) {
        replayState = null;
        returnToTitle();
        return;
      }
    }
    renderer.render(replayState.sim.state, rawDt, events);
    return;
  }

  // Playing (or AI Demo)
  const dtScale = slowMoTimer > 0 ? 0.42 : 1.0;
  if (slowMoTimer > 0) slowMoTimer = Math.max(0, slowMoTimer - rawDt);
  accumulator += rawDt * dtScale;
  let allEvents = [];

  while (accumulator >= FIXED_DT) {
    accumulator -= FIXED_DT;
    let inputs;
    if (sim.state.isDemo) {
      const aiRes = demoAI.compute(sim.state, 0);
      $('ai-intent').textContent = aiRes.intent;
      if (aiRes.slowMo > 0) slowMoTimer = Math.max(slowMoTimer, aiRes.slowMo);
      inputs = [aiRes];
    } else if (onlineCoop) {
      const local = input.poll(false)[0];
      coopNet.sendInput(local, sim.state.tick);
      const stNet = coopNet.getState();
      const rem = coopNet.getRemoteInput();
      inputs = stNet.isHost ? [local, rem] : [rem, local];
    } else {
      inputs = input.poll(sim.state.coop);
    }

    const evs = sim.step(inputs);
    if (evs.length) allEvents.push(...evs);

    // Handle checkpoints, rumble, achievements, act cutscenes & game end
    achMgr.processSimEvents(evs, sim.state);
    for (const ev of evs) {
      if (ev.type === 'checkpoint' && sim.state.mode === 'campaign' && !sim.state.isDemo) {
        saveMgr.saveCheckpointRun(sim.exportSaveData());
        saveMgr.markActReached(ev.act, false);
        showBanner(`CHECKPOINT SAVED · ACT ${ev.act} REGION ${ev.region}`, 2.2);
      } else if (ev.type === 'player_hit' || ev.type === 'boss_part_destroyed') {
        input.rumble(180, 0.5, 0.9);
      } else if (ev.type === 'bomb_impact' && ev.hit) {
        input.rumble(70, 0.25, 0.45);
      } else if (ev.type === 'act_clear' && !sim.state.isDemo && !isTestParam) {
        const key = `act${ev.nextAct}`;
        screen = 'cutscene';
        $('hud').hidden = true;
        cutscenes.start(key, sim.state);
        return;
      } else if (ev.type === 'victory') {
        if (sim.state.isDemo) {
          returnToTitle();
        } else if (!isTestParam) {
          screen = 'cutscene';
          $('hud').hidden = true;
          cutscenes.start('ending', sim.state);
        } else {
          showEndScreen(true);
        }
        return;
      } else if (ev.type === 'gameover') {
        if (sim.state.isDemo) returnToTitle();
        else showEndScreen(false);
        return;
      }
    }
  }

  audio.handleSimEvents(allEvents, sim.state);
  renderer.render(sim.state, rawDt, allEvents);
  updateHud();
}

// Built-in ?test=1 Self-Test Runner
async function runSelfTest() {
  const out = $('selftest-out');
  out.hidden = false;
  const checks = [];
  const log = (name, pass, detail = '') => {
    checks.push({ name, pass, detail });
    out.textContent = checks.map((c) => `[${c.pass ? 'PASS' : 'FAIL'}] ${c.name} ${c.detail}`).join('\n');
  };

  log('WebGL2 Context', renderer.renderer.capabilities.isWebGL2, `tier=${renderer.qualityTier}`);
  log('Regions Defined', REGIONS.length === 15, `count=${REGIONS.length}`);
  log('Air & Ground Rosters', Object.keys(AIR_TYPES).length >= 10 && Object.keys(GROUND_TYPES).length >= 10, `air=${Object.keys(AIR_TYPES).length} ground=${Object.keys(GROUND_TYPES).length}`);

  // Determinism & Region 1 warm-up
  const s1 = createSim({ mode: 'campaign', startRegion: 1, seed: 5551, isTest: true, ranked: false });
  const s2 = createSim({ mode: 'campaign', startRegion: 1, seed: 5551, isTest: true, ranked: false });
  const a1 = createDemoAI(), a2 = createDemoAI();
  for (let i = 0; i < 600; i++) { s1.step([a1.compute(s1.state)]); s2.step([a2.compute(s2.state)]); }
  log('Fixed-Step Replay Exactness', s1.state.score === s2.state.score && s1.state.players[0].x === s2.state.players[0].x, `score=${s1.state.score}`);

  // Score upload blocked in ?test=1
  const blockedRes = await scores.submitRunScore({
    mode: 'campaign', difficulty: 'normal', initials: 'TST', score: 9999, act: 1, region: 1, restarts: 0,
    ctx: { isDemo: false, isTest: true, isPractice: false, ranked: true },
  });
  log('Score Upload Blocked in ?test=1', blockedRes.blocked === true && blockedRes.uploaded === false);

  // Voice strictly blocked outside cutscenes
  audio.setCutsceneMode(false);
  const vPlayed = await audio.playCutsceneVoice('cs_intro');
  const diag = audio.getDiagnostics();
  log('No Voice Outside Cutscenes', vPlayed === false && diag.voicePlayedOutsideCutscene === 0, `blocked=${diag.voiceBlockedCount}`);

  // Render live frame without errors
  renderer.render(s1.state, 0.016, []);
  log('3D PBR Frame Rendered', true, `canvas=${canvas.width}x${canvas.height}`);

  window.__TALONFALL_SELFTEST = { passed: checks.every((c) => c.pass), checks };
}

// Expose clean debug/test hook for verification scripts
window.__TALONFALL = {
  VERSION,
  getSim: () => sim,
  getRenderer: () => renderer,
  getAudio: () => audio,
  getScores: () => scores,
  getAchievements: () => achMgr,
  getSave: () => saveMgr,
  getCutscenes: () => cutscenes,
  startRun,
  returnToTitle,
  showCutscene: (key) => {
    closeAllModals();
    $('title-screen').hidden = true;
    $('hud').hidden = true;
    sim.state.boss = null;
    sim.state.airEnemies.length = 0;
    sim.state.groundEnemies.length = 0;
    renderer.clearEntities();
    screen = 'cutscene';
    cutscenes.start(key, sim.state);
  },
  openTrophyRoom: () => $('btn-trophy').click(),
  jumpRegion: (rId, bossAct = 0) => {
    startRun({
      mode: 'demo', startRegion: rId, bossOnly: bossAct, isDemo: true, isTest: true, ranked: false,
      seed: 1000 + rId * 77,
    });
    // Advance a few frames so terrain, landmarks & units populate visibly
    for (let i = 0; i < 160; i++) {
      const inp = demoAI.compute(sim.state, 0);
      sim.step([inp]);
    }
    renderer.render(sim.state, 0.016, []);
  },
  stepFrames: (n = 60) => {
    let evs = [];
    for (let i = 0; i < n; i++) evs = sim.step([demoAI.compute(sim.state, 0)]);
    renderer.render(sim.state, 0.016, evs);
    updateHud();
  },
};

// Boot sequence
initPickers();
bindUI();
applyAllOptions();
renderer.warmup(sim.state);
refreshTitleMeta();
scores.checkPending(getBoardId('campaign', userOpts.difficulty));

window.addEventListener('resize', () => renderer.resize(window.innerWidth, window.innerHeight));
requestAnimationFrame(frame);

// Non-blocking core preload so title appears in <1s and Region 1 is ready in seconds!
audio.preloadCore((pct) => {
  $('load-bar-fill').style.width = `${Math.max(8, Math.round(pct * 100))}%`;
  $('load-bar-text').textContent = pct < 1 ? `Loading audio & shaders ${Math.round(pct * 100)}%` : 'Ready for launch';
}).then(() => {
  setTimeout(() => { $('load-bar-wrap').hidden = true; }, 600);
});

if (isTestParam) runSelfTest();
