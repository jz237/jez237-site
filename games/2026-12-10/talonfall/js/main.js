import { stops } from './tour.js?v=20';
import { setupArcade } from './arcadeUI.js?v=20';
// Talonfall 2026 — Application Orchestrator (UI, Loop, Modes, Replay, Photo, Co-op, ?test=1 Self-Test)
import {
  VERSION, FIXED_DT, REGIONS, AIR_TYPES, GROUND_TYPES,
  getBoardId, ACHIEVEMENTS_BOARD, PLAYFIELD, ACHIEVEMENT_DEFS,
  CHAIN_WINDOW, chainMultiplier,
} from './config.js?v=20';
import { hashString, getRegionById } from './rng.js?v=20';
import { createSim } from './sim.js?v=20';
import { createDemoAI } from './ai.js?v=20';
import { createRenderer } from './render.js?v=20';
import { createAudioEngine } from './audio.js?v=20';
import { createInputManager, DEFAULT_KEYMAP, DEFAULT_PADMAP, prefersTouch, keyLabel } from './input.js?v=20';
import { setupMenus } from './menus.js?v=20';
import { createSaveManager } from './save.js?v=20';
import { createScoreService, todayUtcCompact, cleanInitials } from './scores.js?v=20';
import { createAchievementManager } from './achievements.js?v=20';
import { createCutsceneController } from './cutscenes.js?v=20';
import { createCoopClient, makeRoomCode } from './net.js?v=20';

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
  autoFire: prefersTouch(),
  muted: false,
  quality: 'auto',
  toggleFire: false,
  view: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'top' : 'auto',
  cinematic: true,
  reducedFlash: false,
  screenShake: true,
  colorblind: false,
  difficulty: 'normal',
  keymap: { ...DEFAULT_KEYMAP },
  padmap: { ...DEFAULT_PADMAP },
};
let userOpts = saveMgr.loadOptions(defaultOpts);
// Saves from before v3 have no morph binding: fill any missing action from the defaults.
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
const ATTRACT_SECONDS = 45;     // was 18: the demo used to start while a new visitor was still reading the menu
const perf = { ema: 1 / 60, slow: 0, trial: null, settled: false };   // automatic resolution (Options > Graphics: Auto)
let faultFrames = 0, faultShown = false;
let tour = null;
let previewForm = 0;
let demoPaused = matchMedia('(prefers-reduced-motion: reduce)').matches;
let slowMoTimer = 0;
let accumulator = 0;
let lastFrameTs = performance.now();
let replayState = null;
let bannerTimer = 0;
let remappingKey = null;
let activeEndCtx = null;
let morphTipShown = false;
let salvageTipShown = false;
let popCount = 0;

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
      if (!offerUpgrades()) {
        screen = 'playing';
        $('hud').hidden = false;
        audio.ensureActMusic(sim.state.act, false, false);
      }
    }
  },
});

// ---- salvage upgrades between acts ----
function autoUpgrade() {
  const pick = sim.upgradeOffer().filter((o) => o.affordable).sort((a, b) => a.cost - b.cost)[0];
  if (pick) sim.buyUpgrade(pick.id);
}
function offerUpgrades() {
  const offer = sim.upgradeOffer();
  if (!offer.length || onlineCoop) { if (onlineCoop) autoUpgrade(); return false; }
  const done = () => {
    $('upgrade-modal').hidden = true;
    screen = 'playing';
    $('hud').hidden = false;
    audio.ensureActMusic(sim.state.act, false, false);
  };
  $('upgrade-bank').textContent = `${sim.state.salvageBank} SALVAGE CORE${sim.state.salvageBank === 1 ? '' : 'S'} BANKED`;
  $('upgrade-list').innerHTML = offer.map((o) => `
    <button class="upgrade-card" data-up="${o.id}" ${o.affordable ? '' : 'disabled'}>
      <strong>${o.name}</strong>
      <span class="mono-dim">${o.desc}</span>
      <em>${o.cost} cores${o.affordable ? '' : ' — not enough'}</em>
    </button>`).join('');
  $('upgrade-list').querySelectorAll('[data-up]').forEach((b) => {
    b.onclick = () => { if (sim.buyUpgrade(b.dataset.up)) { audio.playAchievement(); done(); } };
  });
  $('btn-upgrade-skip').onclick = done;
  screen = 'upgrade';
  $('upgrade-modal').hidden = false;
  return true;
}

// ---- guided first sortie: each step waits for the pilot to do the thing ----
const COACH_KEY = 'talonfall_coach_v1';
let coach = null;
function coachDone() { try { return localStorage.getItem(COACH_KEY) === '1'; } catch { return true; } }
function keyName(action) { return keyLabel(userOpts.keymap[action] || DEFAULT_KEYMAP[action]); }
// The coach keeps the overhead view while it teaches (an automatic change to the cockpit in the first tunnel
// came in the middle of the lesson); the pilot's own view comes back when it ends.
function endCoach() {
  if (coach?.heldView && renderer.flight.mode === 'top') renderer.flight.mode = userOpts.view;
  coach = null;
}
function startCoach() {
  const touchUi = input.isTouchDevice;
  const s0 = { x: 0, z: 0, moved: 0 };
  coach = { i: 0, t: 0, steps: [
    { text: touchUi ? 'DRAG anywhere to steer' : `${keyName('up')}${keyName('left')}${keyName('down')}${keyName('right')} or ARROWS to steer`, max: 12,
      ok: (st, p) => { s0.moved += Math.abs(p.x - s0.x) + Math.abs(p.z - s0.z); s0.x = p.x; s0.z = p.z; return s0.moved > 14; } },
    { text: touchUi ? 'Rail-guns fire by themselves — line up on aircraft' : `HOLD ${keyName('fire')} — rail-guns hit aircraft`, max: 20, ok: (st) => st.stats.airKills >= 2 },
    { text: touchUi ? 'Tap BOMB when the sight ring covers a ground machine' : `${keyName('bomb')} — BOMB what the sight ring covers`, wait: (st) => st.groundEnemies.length > 0, max: 24, ok: (st) => st.stats.groundKills >= 1 },
    { text: touchUi ? 'Tap PROWL — change into the ground prowler' : `${keyName('morph')} — MORPH into the ground prowler`, max: Infinity, ok: (st, p) => p.form === 'ground' },
    { text: 'The deck cannon aims itself. Air fire passes overhead.', max: 9, ok: (st) => st.stats.cannonKills >= 1 },
    { text: 'Drive over green SALVAGE cores — they buy upgrades', wait: (st) => st.salvage.length > 0, max: 12, ok: (st) => st.stats.salvageCollected >= 1 },
    { text: touchUi ? 'Hold HOLD to stop the scroll while you work' : `HOLD ${keyName('hold')} to stop the scroll while you work`, max: 8, ok: (st) => st.scrollK < 0.5 },
    { text: touchUi ? 'Tap FLY — back into the air for the next wave' : `${keyName('morph')} again — back into the air`, max: Infinity, ok: (st, p) => p.form === 'air' },
    { text: 'Watch for gates: low barriers need the PROWLER, live plating needs the FLYER', max: 6, ok: () => false },
  ] };
}
function updateCoach(dt) {
  const el = $('coach');
  if (!coach) { el.hidden = true; return; }
  const st = sim.state, p = st.players[0], step = coach.steps[coach.i];
  if (!step || !p || st.region !== 1) { endCoach(); el.hidden = true; try { localStorage.setItem(COACH_KEY, '1'); } catch {} return; }
  if (!coach.begun) { if (bannerTimer > 0) { el.hidden = true; return; } coach.begun = true; }   // let the region banner clear first
  if (step.wait && !step.shown && !step.wait(st)) { coach.w = (coach.w || 0) + dt; if (coach.w < 12) { el.hidden = true; return; } }
  step.shown = true; coach.w = 0;
  coach.t += dt;
  el.hidden = false;
  // Keep the prompt opposite the player in narrow views, with a dead band for steady steering.
  if (p.z > 11) el.classList.add('above');
  else if (p.z < 7) el.classList.remove('above');
  let message = step.text;
  const needsAir = coach.i === 1 && p.form === 'ground';
  const needsDeck = coach.i >= 4 && coach.i <= 6 && p.form === 'air';
  if (needsAir || needsDeck) {
    const action = input.isTouchDevice ? (needsAir ? 'Tap FLY' : 'Tap PROWL') : keyName('morph');
    message = action + (needsAir ? ' to return to the sky' : ' to return to the deck');
  }
  // Avoid making the live region repeat the same instruction every frame.
  if (el.textContent !== message) el.textContent = message;
  const count = `${coach.i + 1}/${coach.steps.length}`;
  if (el.dataset.step !== count) el.dataset.step = count;
  if ((coach.t > 0.8 && step.ok(st, p)) || coach.t > step.max) { coach.i++; coach.t = 0; if (coach.i < coach.steps.length) audio.playUiClick(); }
}

// Input manager
const input = createInputManager(canvas, {
  // first real touch on a machine that started with the keyboard layout (a touchscreen laptop)
  onTouchUi: () => {
    $('touch-controls').hidden = screen !== 'playing' || sim.state.isDemo;
    $('local-coop-box').hidden = true;
  },
  onAutoPause: (reason) => {
    if (tour) return;
    if (screen === 'arcade') return arcade.pause(true);
    if (screen === 'playing' && !sim.state.isDemo) {
      pauseGame(reason === 'gamepad_disconnect' ? 'Gamepad disconnected' : reason === 'tab_hidden' ? 'Tab hidden' : 'Window lost focus');
    } else if (screen === 'cutscene' && cutscenes.isActive()) {
      cutscenes.pause();
      $('btn-cs-resume').hidden = false;
    }
  },
  onPauseToggle: () => {
    if (tour) return returnToTitle();
    if (screen === 'arcade') return arcade.pause();
    if (screen === 'playing' && !sim.state.isDemo) pauseGame('Paused by pilot');
    else if (screen === 'paused') resumeGame();
  },
  onViewToggle: cycleView,
  onPhotoToggle: () => {
    if (tour) return;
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

// v3.6: each kind of stage plays by its own rules; the banner says which
const STAGE_TITLES = {
  tunnel: ['TRANSIT TUNNEL', 'FAST SCROLL · GATES COME QUICKLY', 'TUNNEL'],
  cave: ['DEEP CAVERN', 'ROCKFALLS: LEAVE THE RINGS · SALVAGE ×2', 'CAVERN'],
  hall: ['MACHINE HALL', 'PACKED WITH GROUND MACHINES · MORE SALVAGE', 'HALL'],
  sky: ['ABOVE THE CLOUDS', 'FLIGHT ONLY · BOMB THE AIRSHIPS BELOW', 'SKY'],
};
let practiceView = null;
const arcade = $('btn-arcade') && setupArcade(renderer,audio,input,()=>userOpts,()=>{
  closeAllModals(); renderer.clearEntities();
  $('title-screen').hidden=true; $('hud').hidden=true; $('load-bar-wrap').hidden=true;
  screen='arcade';
},returnToTitle);

function tourPause(paused) {
  tour.paused = paused;
  $('tour-pause').textContent = paused ? '▶' : 'Ⅱ';
  $('tour-pause').setAttribute('aria-label', paused ? 'Resume tour' : 'Pause tour');
  audio.setMusicMuffled(paused);
}
function tourStop(index, continuous = false) {
  const i = (index + stops.length) % stops.length;
  const stop = stops[i];
  const keepFlying = continuous && stop.route && stop.route === tour?.stop.route;
  const cycle = (tour?.cycle || 0) + Number(continuous && i === 0);
  tour = { index:i, stop, elapsed:0, cycle, paused:false };
  document.body.classList.add('touring');
  $('tour-strip').hidden = false;
  $('tour-count').textContent = (i+1) + ' / ' + stops.length;
  $('tour-group').textContent = stop.group;
  $('tour-place').textContent = stop.title;
  $('tour-progress').style.transform = 'scaleX(0)';
  if (keepFlying) return;
  tourPause(false);
  $('tour-intent').textContent = 'Acquiring route';
  arcade.stopWatching();
  accumulator = bannerTimer = 0;
  $('hud-banner').hidden = $('od-vignette').hidden = true;
  $('pop-layer').textContent = '';
  popCount = 0;
  if (stop.route) arcade.watch(stop,cycle);
  else startRun({ mode:'demo', isDemo:true, ranked:false, startRegion:stop.region,
    bossOnly:stop.boss, tourStage:stop.index, difficulty:'normal', seed:202612+i });
}
function updateTour(dt) {
  const t = tour, stop = t.stop;
  t.elapsed += dt;
  let fraction = stop.route ? 0 : t.elapsed / stop.duration;
  if (stop.route) {
    const a = arcade.getRun().a;
    if (a.intent && $('tour-intent').textContent !== a.intent) $('tour-intent').textContent = a.intent;
    fraction = (a.s-stop.start)/(stop.end-stop.start);
    // A stationary duel can hold the distance meter. Recover by seeking
    // the next stop independently if flight progress ever stalls.
    if (a.phase === 'lost' || t.elapsed > 60) return tourStop(t.index+1);
    if (a.phase === 'won') fraction = 1;
  }
  if (fraction >= 1) return tourStop(t.index+1,true);
  $('tour-progress').style.transform = 'scaleX(' + Math.max(0,fraction) + ')';
}
function setupTour() {
  const select = $('ai-pick-tour');
  let group;
  stops.forEach((stop,index) => {
    if (group?.label !== stop.group) {
      group = document.createElement('optgroup');
      group.label = stop.group;
      select.append(group);
    }
    group.append(new Option((index+1) + ' · ' + stop.title,index));
  });
  function choose(world) {
    $('ai-tour-mode').setAttribute('aria-pressed',world);
    $('ai-classic-mode').setAttribute('aria-pressed',!world);
    $('ai-itinerary').hidden = !world;
    $('ai-custom').hidden = world;
    $('btn-ai-launch').textContent = world ? 'START WORLD TOUR' : 'START PLAYTHROUGH';
  }
  $('ai-tour-mode').onclick = () => choose(true);
  $('ai-classic-mode').onclick = () => choose(false);
  $('tour-prev').onclick = () => tourStop(tour.index-1);
  $('tour-next').onclick = () => tourStop(tour.index+1);
  $('tour-pause').onclick = () => tourPause(!tour.paused);
  $('tour-exit').onclick = returnToTitle;
  const keys = {ArrowLeft:'prev',ArrowRight:'next',Space:'pause',Escape:'exit'};
  window.addEventListener('keydown',e => {
    if (!tour || !keys[e.code] || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!e.repeat) $('tour-'+keys[e.code]).click();
  },true);
}
function cycleView() {
  if (screen === 'arcade') return arcade.change();
  if (screen !== 'playing' || renderer.visual.photoMode) return;
  const st = sim.state, flight = renderer.flight;
  if (st.boss || st.bossOnly || st.status !== 'playing') return;
  // In an automatic camera section, offer an immediate return to overhead.
  const modes = st.coop ? ['auto','top']
    : st.stage === 'sky' ? ['auto','top','chase','cockpit']
    : st.stage === 'tunnel' ? ['auto','top','chase']
    : st.stage === 'hall' ? ['auto','top','cockpit']
    : ['auto','chase','cockpit','top'];
  flight.mode = modes.includes(flight.mode) ? modes[(modes.indexOf(flight.mode) + 1) % modes.length] : 'top';
  showBanner({auto:'AUTO VIEW',top:'OVERHEAD',chase:'CHASE CAM',cockpit:'COCKPIT'}[flight.mode], 1.35);
}
let lastDenied = 0;
function showBanner(text, dur = 3.2, kind = '', kicker = '', sub = '') {
  const b = $('hud-banner');
  $('bn-kicker').textContent = kicker;
  $('bn-main').textContent = text;
  $('bn-main').classList.toggle('long', text.length > 26);
  $('bn-sub').textContent = sub;
  b.className = 'hud-banner' + (kind ? ' ' + kind : '');
  b.hidden = true; void b.offsetWidth;      // restart the entry animation
  b.hidden = false;
  bannerTimer = dur;
}

// Floating call-out at a world position (score, salvage, kills)
function pop(text, wx, wz, cls = '', wy = 3) {
  if (popCount >= 16 || renderer.visual.photoMode) return;
  const s = renderer.projectToScreen(wx, wy, wz);
  if (!s.inView) return;
  const el = document.createElement('span');
  el.className = 'pop' + (cls ? ' ' + cls : '');
  el.textContent = text;
  el.style.left = `${Math.round(s.x)}px`;
  el.style.top = `${Math.round(s.y)}px`;
  popCount++;
  el.addEventListener('animationend', () => { el.remove(); popCount--; });
  $('pop-layer').appendChild(el);
}

function morphKeyLabel() {
  if (input.isTouchDevice) return 'TAP MORPH';
  return `PRESS ${keyName('morph')}`;
}

// Banners, call-outs, hit-stop and rumble for the v3 systems
function handleFeedback(ev, st) {
  const human = !st.isDemo;
  switch (ev.type) {
    case 'score_pop':
      if (ev.pts >= 400 || ev.chain >= 3) pop(`+${ev.pts.toLocaleString()}${ev.chain >= 2 ? ` · ${ev.chain} HIT` : ''}`, ev.x, ev.z, ev.pts >= 1500 ? 'big' : '', PLAYFIELD.CRAFT_Y);
      break;
    case 'salvage':
      pop(`SALVAGE +${ev.pts.toLocaleString()}`, ev.x, ev.z, 'salv', 1.5);
      if (human) input.rumble(50, 0.2, 0.3);
      break;
    case 'ground_kill':
      if (ev.source === 'cannon' && human && !salvageTipShown && st.salvage.length) {
        salvageTipShown = true;
        showBanner('GREEN SALVAGE CORES — DRIVE OVER THEM AS THE PROWLER', 3.4, 'gold');
      }
      break;
    case 'morph':
      if (human) input.rumble(60, 0.3, 0.2);
      break;
    case 'ram':
      pop('IMPACT', ev.x, ev.z, 'hot', 1.5);
      break;
    case 'overdrive_start':
      showBanner('OVERDRIVE — SCORE ×2 · GUNS HOT', 2.2, 'gold');
      slowMoTimer = Math.max(slowMoTimer, 0.16);
      if (human) input.rumble(260, 0.6, 0.9);
      break;
    case 'warden_spawn':
      showBanner(`WARNING — ${ev.name || 'WARDEN SENTINEL'} INBOUND`, 2.8, 'alert');
      break;
    case 'stage':
      if (tour) break;
      if (ev.kind === 'sky' && renderer.flight.mode === 'auto') {
        showBanner('SIDE FLIGHT', 3.1, '', 'BANKING RIGHT', 'UP / DOWN · ALTITUDE     LEFT / RIGHT · POSITION');
      } else if (ev.kind === 'hall' && renderer.flight.mode === 'auto' && !sim.state.coop) {
        showBanner('MACHINE HALL', 2.4, '', 'CHASE CAM', 'GROUND MACHINES · EXTRA SALVAGE');
      } else if (ev.kind === 'tunnel' && renderer.flight.mode === 'auto' && !sim.state.coop) {
        showBanner('TRANSIT TUNNEL', 2.4, '', 'COCKPIT VIEW', 'FAST SCROLL · WATCH THE GATES');
      } else if (ev.kind && STAGE_TITLES[ev.kind]) showBanner(STAGE_TITLES[ev.kind][0], 3.4, '', 'ENTERING', STAGE_TITLES[ev.kind][1]);
      break;
    case 'no_deck':
      showBanner('NO DECK BELOW — FLIGHT ONLY', 2.4, 'alert');
      break;
    case 'morph_denied':
      if (performance.now() - lastDenied > 1500) { lastDenied = performance.now(); showBanner('NO DECK BELOW — FLIGHT ONLY', 1.6, 'alert'); }
      break;
    case 'rock_impact':
      if (human) input.rumble(120, 0.5, 0.4);
      break;
    case 'gate_warn':
      showBanner(ev.kind === 'beam' ? 'LOW BARRIER AHEAD — DROP TO PROWLER' : 'LIVE DECK PLATING AHEAD — TAKE OFF', 3.0, 'alert');
      break;
    case 'gate_hit':
      pop(ev.kind === 'beam' ? 'BARRIER!' : 'LIVE DECK!', ev.x, ev.z, 'big hot', ev.kind === 'beam' ? PLAYFIELD.CRAFT_Y : 1.5);
      break;
    case 'gate_clear': {
      const gp = st.players[0];
      if (gp) pop('CLEAN PASS +250', gp.x, gp.z - 2, 'salv', 3);
      break;
    }
    case 'boss_core_plane':
      if (!ev.shielded) showBanner(ev.plane === 'ground' ? 'KEEL VENT OPEN — PROWLER CANNON' : 'CORE OPEN SKY-SIDE — FLYER GUNS', 2.4, 'gold');
      break;
    case 'upgrade':
      showBanner('UPGRADE FITTED', 2.0, 'gold');
      break;
    case 'warden_kill':
      showBanner('WARDEN DESTROYED · +4,000', 2.4, 'gold');
      pop('WARDEN DOWN', ev.x, ev.z, 'big hot', PLAYFIELD.CRAFT_Y);
      slowMoTimer = Math.max(slowMoTimer, 0.55);
      if (human) input.rumble(320, 0.7, 1.0);
      break;
    case 'warden_escaped':
      showBanner('WARDEN WITHDREW', 1.8);
      break;
    case 'boss_defeated':
      slowMoTimer = Math.max(slowMoTimer, 0.9);
      break;
    case 'extra_life': {
      const p = st.players[0];
      if (p) pop('EXTRA CRAFT', p.x, p.z, 'big salv', PLAYFIELD.CRAFT_Y);
      break;
    }
    default:
  }
}

function closeAllModals() {
  // (a menu may be missing for a few minutes after a release, while the page itself is still the previous one)
  for (const id of ['options-modal', 'trophy-modal', 'howto-modal', 'act-modal', 'ai-modal', 'coop-modal', 'pause-modal', 'end-modal', 'flight-modal']) {
    if ($(id)) $(id).hidden = true;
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
  if ($('opt-muted')) $('opt-muted').checked = !!userOpts.muted;
  if ($('opt-quality')) $('opt-quality').value = userOpts.quality;
  $('opt-autofire').checked = !!userOpts.autoFire;
  const hint = document.querySelector('.touch-hint');
  hint.textContent = userOpts.autoFire ? 'DRAG TO STEER · AUTO-GUN' : 'DRAG TO STEER';
  $('opt-togglefire').checked = !!userOpts.toggleFire;
  if ($('opt-view')) $('opt-view').value = userOpts.view;
  if ($('btn-view')) $('btn-view').title = 'Change flight view (' + keyName('view') + ')';
  $('opt-cinematic').checked = !!userOpts.cinematic;
  $('opt-reducedflash').checked = !!userOpts.reducedFlash;
  $('opt-shake').checked = !!userOpts.screenShake;
  $('opt-colorblind').checked = !!userOpts.colorblind;

  document.querySelectorAll('.diff-row .pill-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.diff === userOpts.difficulty);
    b.setAttribute('aria-pressed', String(b.dataset.diff === userOpts.difficulty));
  });
}

function renderScoresHtml(rows, highlight = null, isAchievements = false) {
  if (!rows || !rows.length) return '<div class="mono-dim" style="padding:10px 4px">No records posted yet. Be the first!</div>';
  const hdr = isAchievements
    ? '<div class="score-row hdr"><span>#</span><span>TAG</span><span>POINTS</span><span>MEDALS</span><span></span></div>'
    : '<div class="score-row hdr"><span>#</span><span>TAG</span><span>SCORE</span><span>ACT/REG</span><span>RST</span></div>';
  return hdr + rows.slice(0, 20).map((r, i) => {
    const mine = highlight && r.initials === highlight.initials && r.score === highlight.score;
    const col4 = isAchievements ? `${r.level || 0}/${ACHIEVEMENT_DEFS.length}` : `A${r.wave || 1}·R${r.level || 1}`;
    const col5 = isAchievements ? '' : `${r.phase || 0}`;
    return `<div class="score-row${mine ? ' mine' : ''}"><span>${i + 1}</span><strong>${cleanInitials(r.initials) || '---'}</strong><span>${Number(r.score || 0).toLocaleString()}</span><span>${col4}</span><span>${col5}</span></div>`;
  }).join('');
}

let boardRequest = 0;
async function refreshTitleBoard() {
  const request = ++boardRequest;
  const mode = $('title-board-mode').value;
  const boardId = getBoardId(mode, userOpts.difficulty, todayUtcCompact());
  $('title-board-id').textContent = boardId;
  if (titleBoardTab === 'local') {
    $('title-scores-list').innerHTML = renderScoresHtml(scores.readLocal(boardId), lastHighlight);
  } else {
    $('title-scores-list').innerHTML = '<div class="mono-dim" style="padding:8px">Fetching world records...</div>';
    const rows = await scores.fetchWorld(boardId);
    if (request !== boardRequest) return;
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
  if (!tour) { audio.unlock(); audio.playUiClick(); }
  closeAllModals();
  renderer.clearEntities();
  practiceView = opts.practiceView || null;
  const requested = tour ? 'auto' : practiceView || userOpts.view;
  renderer.flight.mode = requested === 'side' || (opts.coop && ['chase','cockpit'].includes(requested)) ? 'auto' : requested;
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
    sideEntry: practiceView === 'side',
    tourStage: opts.tourStage,
    bossOnly: opts.bossOnly || 0,
    featureMachine: opts.featureMachine || null,
    region1BossStandIn: !!opts.region1BossStandIn,
  });
  if (opts.restoreSave) sim.restoreFromSave(opts.restoreSave);
  demoAI = createDemoAI();
  replayState = null;
  morphTipShown = isDemo || !!practiceView; salvageTipShown = isDemo || !!practiceView;
  coach = null;
  if (!isDemo && !isTestParam && (opts.mode || 'campaign') === 'campaign' && (opts.startRegion || 1) === 1 && !opts.restoreSave && !opts.coop && !coachDone()) {
    startCoach(); morphTipShown = true; salvageTipShown = true;
    if (renderer.flight.mode === 'auto') { renderer.flight.mode = 'top'; coach.heldView = true; }
  }
  audio.preloadMusic([`act${sim.state.act}`]);
  $('upgrade-modal').hidden = true;
  slowMoTimer = 0;
  audio.setMusicMuffled(false);
  $('pop-layer').textContent = ''; popCount = 0;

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
    if (practiceView === 'chase') {
      showBanner('CHASE CAM', 2.15, '', 'PRACTICE', 'FOLLOW THE TRACK · VIEW TO SWITCH');
    } else if (practiceView === 'cockpit') {
      showBanner('COCKPIT', 2.15, '', 'PRACTICE', 'WATCH YOUR RADAR · VIEW TO SWITCH');
    } else if (!opts.bossOnly && opts.tourStage == null) {
      const reg = getRegionById(sim.state.region);
      showBanner(reg.name.toUpperCase(), 2.8, '', `REGION ${String(reg.id).padStart(2, '0')} · ACT ${reg.act || sim.state.act}`, reg.subtitle.toUpperCase());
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
  audio.setMusicMuffled(true);
}

function resumeGame() {
  if (screen !== 'paused') return;
  $('pause-modal').hidden = true;
  renderer.visual.photoMode = false;
  $('photo-bar').hidden = true;
  screen = 'playing';
  audio.setMusicMuffled(false);
}

function togglePhotoMode() {
  renderer.visual.photoMode = !renderer.visual.photoMode;
  $('photo-bar').hidden = !renderer.visual.photoMode;
  if (renderer.visual.photoMode) {
    screen = 'paused';
    $('pause-modal').hidden = true;
    audio.setMusicMuffled(false);
  } else {
    screen = 'playing';
  }
}

function returnToTitle() {
  if (tour) {
    arcade.stopWatching();
    tour = null;
    $('tour-strip').hidden = true;
    document.body.classList.remove('touring');
    renderer.flight.mode = userOpts.view;
  }
  closeAllModals();
  cutscenes.cancel();
  renderer.visual.photoMode = false;
  $('photo-bar').hidden = true;
  $('hud').hidden = true;
  $('title-screen').hidden = false;
  $('od-vignette').hidden = true;
  $('pop-layer').textContent = ''; popCount = 0;
  audio.setMusicMuffled(false);
  audio.playTrack('title');
  input.releaseWakeLock();
  screen = 'title';
  attractIdle = 0;
  $('title-screen').scrollTop = 0;
  renderer.clearEntities();
  sim = createSim({ mode: 'demo', startRegion: 1, seed: 202612, isDemo: true, ranked: false });
  refreshTitleMeta();
}

async function showEndScreen(isVictory) {
  screen = 'ended';
  $('hud').hidden = true;
  audio.setMusicMuffled(false);
  if (!isVictory) audio.playTrack('gameover');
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
  const actions = ['up', 'down', 'left', 'right', 'fire', 'bomb', 'special', 'morph', 'hold', 'pause', 'photo', 'view', 'boost', 'roll'];
  $('remap-list').innerHTML = actions.map((a) => `
    <div class="remap-item">
      <span>${a.toUpperCase()}</span>
      <button class="mini-btn" data-remap="${a}" aria-label="${a}: ${keyName(a)}. Press to change">${remappingKey === a ? 'PRESS KEY...' : keyName(a)}</button>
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

// the HUD is rewritten every frame, so only touch the page when a value really changed
const hudCache = {};
function hudTxt(id, v, prop) {
  const key = prop ? id + ':' + prop : id;
  if (hudCache[key] === v) return;
  hudCache[key] = v;
  if (prop === 'class') $(id).className = v; else if (prop) $(id).style[prop] = v; else $(id).textContent = v;
}
function hudPips(id, n, max) {
  const key = `${n}/${max}`;
  if (hudCache[id] === key) return;
  hudCache[id] = key;
  $(id).style.setProperty('--n', n); $(id).style.setProperty('--max', max);
}

function updateHud() {
  const st = sim.state;
  const p0 = st.players[0];
  const reg = getRegionById(st.region);
  hudTxt('hud-score', st.score.toLocaleString());
  $('hud-chain').hidden = st.chain < 2;
  if (st.chain >= 2) {
    const bonus = chainMultiplier(st.chain);
    hudTxt('hud-chain', bonus > 1 ? `${st.chain} · ×${bonus}` : `${st.chain} HIT`);
    if ($('chain-time')) hudTxt('chain-time', `${Math.ceil(100 * st.chainTimer / CHAIN_WINDOW)}%`, 'width');
  }
  hudTxt('hud-reg-tag', `R${String(reg.id).padStart(2, '0')}`);
  hudTxt('hud-region', reg.name.toUpperCase());
  hudTxt('hud-stage', st.stage ? STAGE_TITLES[st.stage][2] : '');
  hudTxt('hud-stage', st.stage ? `stage-tag ${st.stage}` : 'stage-tag off', 'class');
  const cameraName = renderer.flight.wanted === 'side' ? 'SIDE FLIGHT' : renderer.flight.wanted === 'cockpit' ? 'COCKPIT' : renderer.flight.wanted === 'chase' ? 'CHASE' : '';
  hudTxt('hud-sub', (cameraName ? cameraName + ' · ' : '') + `ACT ${st.act} · ${st.difficulty.toUpperCase()}${st.loop > 1 ? ` · LOOP ${st.loop}` : ''}`);
  hudTxt('hud-region-fill', `${Math.min(100, Math.round((st.regionTime / st.regionDuration) * 100))}%`, 'width');
  if (p0) {
    hudPips('hud-lives-pips', Math.min(p0.lives, 6), Math.max(3, Math.min(p0.lives, 6)));
    hudTxt('hud-lives', String(p0.lives));
    hudPips('hud-shield-pips', p0.shield, p0.maxShield || 3);
    hudPips('hud-gun-pips', p0.gunLevel, 4);
    hudPips('hud-bomb-pips', p0.bombLevel, 3);
    hudTxt('hud-sp', String(p0.specials));
    hudTxt('touch-sp-cnt', String(p0.specials));
    const ground = p0.form === 'ground', brake = Math.max(0, st.brake || 0);
    const mode = ground ? (st.scrollK < -0.05 ? 'rev' : st.scrollK < 0.5 ? 'hold' : 'roll') : 'off';
    hudTxt('hud-form', ground ? 'PROWLER' : 'FLYER');
    if ($('btn-touch-morph').hidden !== st.skyLock) $('btn-touch-morph').hidden = st.skyLock;
    hudTxt('hud-morph-hint', st.skyLock ? (input.isTouchDevice ? '' : 'FLIGHT ONLY') : ground
      ? `${input.isTouchDevice ? '' : keyName('hold') + ' · '}HOLD ${brake.toFixed(1)}s${mode === 'rev' ? ' ◄◄' : mode === 'hold' ? ' ■' : ''}`
      : input.isTouchDevice ? '' : `${keyName('morph')} · MORPH`);
    hudTxt('hud-form', 'form-badge' + (ground ? ' ground' : '') + (p0.morphCd > 0 ? ' cooling' : ''), 'class');
    if (hudCache.formMode !== mode) {
      hudCache.formMode = mode;
      $('hud-hold').hidden = false;
      $('hud-hold').title = ground ? 'Scroll hold time' : 'Afterburner fuel';
      $('hud-hold').classList.toggle('holding', mode === 'hold' || mode === 'rev');
      $('btn-touch-morph').classList.toggle('ground', ground);
      $('btn-touch-morph').textContent = ground ? 'FLY' : 'PROWL';
      if ($('btn-touch-roll')) $('btn-touch-roll').hidden = ground;
      $('btn-touch-hold').hidden = false;
      $('btn-touch-hold').textContent = ground ? 'HOLD' : 'BOOST';
    }
    if (!ground) {
      hudTxt('hud-hold-fill', Math.round(p0.fuel*100)+'%', 'width');
      $('hud-hold').classList.toggle('low', !!p0.hot);
      $('hud-hold').classList.toggle('holding', p0.thrust > 0.5);
      hudCache.holdLow = null;
    }
    if (ground) {
      hudTxt('hud-hold-fill', `${Math.round((brake / (st.brakeMax || 6)) * 100)}%`, 'width');
      const low = brake < 1.5;
      if (hudCache.holdLow !== low) { hudCache.holdLow = low; $('hud-hold').classList.toggle('low', low); }
    }
    hudTxt('pip-d1', p0.drones >= 1 ? 'on' : '', 'class');
    hudTxt('pip-d2', p0.drones >= 2 ? 'on' : '', 'class');
    hudTxt('pip-m1', p0.missileLevel >= 1 ? 'on' : '', 'class');
    hudTxt('pip-m2', p0.missileLevel >= 2 ? 'on' : '', 'class');
  }
  const odOn = st.overdriveTimer > 0;
  hudTxt('hud-od-fill', `${Math.round((odOn ? st.overdriveTimer / (st.overdriveMax || 8) : st.overdrive) * 100)}%`, 'width');
  hudTxt('hud-od-label', odOn ? `OVERDRIVE ×2 · ${st.overdriveTimer.toFixed(1)}s` : 'OVERDRIVE');
  if (hudCache.odOn !== odOn) { hudCache.odOn = odOn; $('hud-deck').classList.toggle('od-on', odOn); $('od-vignette').hidden = !odOn; }
  hudTxt('hud-cores', `◆ ${st.salvageBank || 0}`);

  // One-time coaching for the morph, once ground machines are on screen
  if (!morphTipShown && !st.skyLock && !st.isDemo && bannerTimer <= 0 && st.regionTime > 9 && st.groundEnemies.length >= 2) {
    morphTipShown = true;
    if (st.stats.morphs === 0) showBanner(`${morphKeyLabel()} — DROP TO PROWLER FORM: DECK CANNON, AIR FIRE PASSES OVERHEAD`, 5.2, 'gold');
  }

  const warden = (!st.boss || st.boss.defeated) ? st.airEnemies.find((e) => e.type === 'warden') : null;
  $('boss-bar').classList.toggle('warden', !!warden);
  if (warden) {
    $('boss-bar').hidden = false;
    $('boss-name').textContent = ['WARDEN SENTINEL', 'WARDEN HAMMER', 'WARDEN TEMPEST', 'WARDEN AEGIS', 'WARDEN SOVEREIGN'][(warden.variant || 1) - 1];
    $('boss-sub').textContent = 'Elite escort · destroy it before it withdraws';
    $('boss-hp-fill').style.width = `${Math.max(0, Math.round((warden.hp / (warden.maxHp || warden.hp || 1)) * 100))}%`;
  } else if (st.boss && !st.boss.defeated) {
    $('boss-bar').hidden = false;
    $('boss-name').textContent = st.boss.name.toUpperCase();
    $('boss-sub').textContent = st.status !== 'boss' ? st.boss.subtitle
      : st.boss.coreShielded ? 'Core shielded — destroy the shield emitters'
      : st.boss.corePlane === 'ground' ? 'KEEL VENT OPEN — prowler cannon' : 'CORE OPEN SKY-SIDE — flyer guns';
    const curHp = st.boss.parts.reduce((s, pt) => s + (pt.alive ? Math.max(0, pt.hp) : 0), 0);
    const maxHp = st.boss.parts.reduce((s, pt) => s + pt.maxHp, 0) || 1;
    $('boss-hp-fill').style.width = `${Math.round((curHp / maxHp) * 100)}%`;
  } else {
    $('boss-bar').hidden = true;
  }
}

// Populate pickers
function initPickers() {
  if ($('tour-strip')) setupTour();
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
  const previews = document.querySelectorAll('[data-preview]');
  for (const b of previews) b.onclick = () => {
    previewForm = Number(b.dataset.preview);
    for (const btn of previews) btn.setAttribute('aria-pressed', String(btn === b));
    audio.playUiClick();
  };
  function updateDemoButton() {
    $('btn-demo-toggle').setAttribute('aria-pressed', String(demoPaused));
    $('btn-demo-toggle').textContent = demoPaused ? 'Resume timer' : 'Stop timer';
    if (demoPaused) $('attract-countdown').textContent = 'Demo off';
  }
  if ($('btn-demo-toggle')) $('btn-demo-toggle').onclick = () => {
    demoPaused = !demoPaused;
    attractIdle = 0;
    updateDemoButton();
  };
  if ($('btn-demo-toggle')) updateDemoButton();
  document.querySelectorAll('.diff-row .pill-btn').forEach((b) => {
    b.onclick = () => {
      audio.unlock(); audio.playUiClick();
      userOpts.difficulty = b.dataset.diff;
      applyAllOptions();
      refreshTitleBoard();
    };
  });

  for (const view of ['side', 'chase', 'cockpit']) {
    $('btn-' + view + '-run')?.addEventListener('click', () =>
      startRun({ mode:'practice', practiceView:view, ranked:false, startRegion:1 }));
  }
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
    if ($('ai-itinerary') && !$('ai-itinerary').hidden) {
      audio.unlock();
      audio.playUiClick();
      return tourStop(Number($('ai-pick-tour').value));
    }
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
  $('btn-view')?.addEventListener('click', cycleView);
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
  $('btn-end-retry').onclick = () => startRun({ practiceView, mode: sim.state.mode, difficulty: sim.state.difficulty, startRegion: 1, coop: sim.state.coop });
  $('btn-end-title').onclick = returnToTitle;

  // Options bindings
  $('opt-music').oninput = (e) => { userOpts.musicVol = Number(e.target.value); applyAllOptions(); };
  $('opt-sfx').oninput = (e) => { userOpts.sfxVol = Number(e.target.value); applyAllOptions(); };
  $('opt-voice').oninput = (e) => { userOpts.voiceVol = Number(e.target.value); applyAllOptions(); };
  $('opt-narration').onchange = (e) => { userOpts.narration = e.target.checked; applyAllOptions(); };
  $('opt-muted')?.addEventListener('change', (e) => { userOpts.muted = e.target.checked; applyAllOptions(); });
  $('opt-quality')?.addEventListener('change', (e) => { userOpts.quality = e.target.value; perf.slow = 0; perf.trial = null; perf.settled = false; applyAllOptions(); });
  $('opt-autofire').onchange = (e) => { userOpts.autoFire = e.target.checked; applyAllOptions(); };
  $('opt-togglefire').onchange = (e) => { userOpts.toggleFire = e.target.checked; applyAllOptions(); };
  $('opt-view')?.addEventListener('change', e => {
    userOpts.view = e.target.value;
    renderer.flight.mode = sim.state.coop && ['chase','cockpit'].includes(userOpts.view) ? 'auto' : userOpts.view;
    applyAllOptions();
  });
  $('opt-cinematic').onchange = (e) => { userOpts.cinematic = e.target.checked; applyAllOptions(); };
  $('opt-reducedflash').onchange = (e) => { userOpts.reducedFlash = e.target.checked; applyAllOptions(); };
  $('opt-shake').onchange = (e) => { userOpts.screenShake = e.target.checked; applyAllOptions(); };
  $('opt-colorblind').onchange = (e) => { userOpts.colorblind = e.target.checked; applyAllOptions(); };
  $('btn-reset-opts').onclick = () => { renderer.flight.mode = defaultOpts.view; userOpts = { ...defaultOpts, keymap: { ...DEFAULT_KEYMAP } }; applyAllOptions(); renderRemapList(); };

  document.querySelectorAll('[data-close]').forEach((b) => {
    b.onclick = () => {
      $(b.dataset.close).hidden = true;
      // Options opened from the pause menu goes back to it (it used to leave a paused game with no menu on screen)
      if (b.dataset.close === 'options-modal' && screen === 'paused') $('pause-modal').hidden = false;
    };
  });
  // Escape closes the menu on top (the last one in the page that is open and has a close button).
  // It runs before the pause key, so closing Options from the pause menu does not also resume the game.
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Escape' || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
    if (remappingKey) return;       // a key is being re-bound: leave it to that
    const open = [...document.querySelectorAll('.modal')].filter((el) => !el.hidden && el.querySelector(`[data-close="${el.id}"]`));
    const top = open[open.length - 1];
    if (!top) return;
    e.preventDefault(); e.stopImmediatePropagation();
    top.querySelector(`[data-close="${top.id}"]`).click();
  }, true);
  // Sound test: step through every recorded effect and hear each one as it is in the pack
  if ($('sfx-test-list')) {
    const list = $('sfx-test-list'), ids = audio.sfxIds();
    list.innerHTML = ids.map((id, i) => `<option value="${id}">${String(i + 1).padStart(2, '0')} · ${id.replace(/_/g, ' ')}</option>`).join('');
    const play = () => { $('sfx-test-note').textContent = audio.auditionSfx(list.value) ? '' : 'loading sounds — press again'; };
    const stepTo = (d) => { list.selectedIndex = (list.selectedIndex + d + ids.length) % ids.length; play(); };
    $('btn-sfx-play').onclick = play; list.onchange = play;
    $('btn-sfx-prev').onclick = () => stepTo(-1); $('btn-sfx-next').onclick = () => stepTo(1);
  }
  // How to Play tabs
  document.querySelectorAll('[data-howto]').forEach((tab) => {
    tab.onclick = () => {
      document.querySelectorAll('[data-howto]').forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      document.querySelectorAll('#howto-modal .howto-pane').forEach((pane) => { pane.hidden = pane.dataset.pane !== tab.dataset.howto; });
      audio.playUiClick();
    };
  });
  // Flight modes: one title entry opens the chooser; picking a mode closes it
  if ($('btn-flight')) {
    $('btn-flight').onclick = () => { closeAllModals(); $('flight-modal').hidden = false; audio.playUiClick(); };
    for (const id of ['btn-horizon', 'btn-arcade', 'btn-side-run', 'btn-chase-run', 'btn-cockpit-run']) {
      $(id).addEventListener('click', () => { $('flight-modal').hidden = true; });
    }
  }

  // Touch Bomb & Special buttons
  const bombBtn = $('btn-touch-bomb');
  bombBtn.addEventListener('touchstart', (e) => { e.preventDefault(); input.setTouchBomb(true); }, { passive: false });
  bombBtn.addEventListener('touchend', () => input.setTouchBomb(false));
  bombBtn.addEventListener('touchcancel', () => input.setTouchBomb(false));
  $('btn-touch-special').addEventListener('touchstart', (e) => { e.preventDefault(); input.triggerTouchSpecial(); }, { passive: false });
  $('btn-touch-morph').addEventListener('touchstart', (e) => { e.preventDefault(); input.triggerTouchMorph(); }, { passive: false });
  $('btn-touch-roll')?.addEventListener('touchstart', e=>{e.preventDefault();input.triggerRoll();},{passive:false});
  const holdBtn = $('btn-touch-hold');
  holdBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (sim.state.players[0]?.form === 'ground') input.setTouchHold(true);
    else input.setTouchBoost(true);
  }, { passive: false });
  holdBtn.addEventListener('touchend', () => { input.setTouchHold(false); input.setTouchBoost(false); });
  holdBtn.addEventListener('touchcancel', () => { input.setTouchHold(false); input.setTouchBoost(false); });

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

  // Reset attract timer on title interaction; a visitor who has clicked or pressed something is likely to play,
  // so that is when the Act 1 theme is fetched
  let warmed = false;
  for (const ev of ['pointerdown', 'keydown', 'touchstart']) {
    window.addEventListener(ev, () => {
      attractIdle = 0; audio.unlock();
      if (!warmed) { warmed = true; audio.preloadMusic(['act1']); }
    }, { passive: true });
  }
  if ($('btn-records-jump')) $('btn-records-jump').onclick = () => document.querySelector('.title-right').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// A notice across the top for trouble the game cannot fix by itself. It never blocks the menus under it.
function showFault(text, withReload = true) {
  let bar = $('fault-bar');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'fault-bar'; bar.className = 'fault-bar'; bar.setAttribute('role', 'alert');
    bar.innerHTML = '<span></span><button class="mini-btn" data-act="reload">RELOAD</button><button class="mini-btn" data-act="hide" aria-label="Dismiss">×</button>';
    bar.querySelector('[data-act="reload"]').onclick = () => location.reload();
    bar.querySelector('[data-act="hide"]').onclick = () => { bar.hidden = true; };
    document.body.appendChild(bar);
  }
  bar.querySelector('span').textContent = text;
  bar.querySelector('[data-act="reload"]').hidden = !withReload;
  bar.hidden = false;
}
// The browser can take the graphics context away (driver reset, too many tabs). Pause and say so; three.js
// rebuilds its state when the context comes back.
document.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  if (screen === 'playing' && !sim.state.isDemo) pauseGame('Graphics paused by the browser');
  else if (screen === 'arcade') arcade.pause(true);
  showFault('The browser paused the graphics. They usually return by themselves; if the picture stays frozen, reload.');
}, true);
document.addEventListener('webglcontextrestored', () => { if ($('fault-bar')) $('fault-bar').hidden = true; faultFrames = 0; }, true);

// Main 60Hz Fixed-Step Render Loop
function frame(ts) {
  requestAnimationFrame(frame);
  try {
    runFrame(ts);
    faultFrames = 0;
  } catch (err) {
    // one bad frame is survivable; a run of them is a frozen picture, so say so once
    if (++faultFrames === 1) console.error(err);
    if (faultFrames === 45 && !faultShown) { faultShown = true; showFault('Something went wrong and the game has stopped drawing. Reloading should fix it.'); }
  }
}
function runFrame(ts) {
  const rawDt = Math.min(0.05, Math.max(0.001, (ts - lastFrameTs) / 1000));
  lastFrameTs = ts;

  // Automatic resolution: when frames run long for three seconds, draw fewer pixels. Each step is kept only if
  // it made frames at least a tenth shorter; if it did not (a 30 Hz screen, or the processor is the limit),
  // the step is undone and the resolution is left alone for the rest of the visit.
  if (screen === 'playing' && userOpts.quality === 'auto' && !perf.settled) {
    perf.ema += (rawDt - perf.ema) * 0.05;
    perf.slow = perf.ema > 0.027 ? perf.slow + rawDt : Math.max(0, perf.slow - rawDt * 2);
    if (perf.trial) {
      perf.trial.t += rawDt;
      if (perf.trial.t > 3) {
        if (perf.ema > perf.trial.before * 0.9) { renderer.setResolutionScale(perf.trial.from); perf.settled = true; }
        perf.trial = null; perf.slow = 0;
      }
    } else if (perf.slow > 3 && renderer.getResolutionScale() > 0.56) {
      perf.trial = { from: renderer.getResolutionScale(), before: perf.ema, t: 0 };
      renderer.setResolutionScale(perf.trial.from * 0.85);
      perf.slow = 0;
    }
  }

  if (tour?.paused) return;
  if (bannerTimer > 0) {
    bannerTimer -= rawDt;
    if (bannerTimer <= 0) $('hud-banner').hidden = true;
  }

  if (tour) updateTour(rawDt);
  if (screen === 'arcade') { arcade.tick(rawDt); return; }
  if (screen === 'title') {
    // The shared game assets can reach visitors before the new Pages HTML.
    arcade?.preview(rawDt);
    if ($('model-frame')) renderer.showKestrel(rawDt, previewForm);
    else {
      sim.state.worldZ += rawDt * 6.5;
      renderer.render(sim.state, rawDt, []);
    }

    const modalOpen = [...document.querySelectorAll('.modal')].some((m) => !m.hidden);
    if (!demoPaused && !modalOpen && !isTestParam) {
      attractIdle += rawDt;
      const rem = Math.max(0, Math.ceil(ATTRACT_SECONDS - attractIdle));
      $('attract-countdown').textContent = `Demo in ${rem}s`;
      if (attractIdle >= ATTRACT_SECONDS) {
        if ($('tour-strip')) tourStop(0);
        else startRun({ mode: 'demo', startRegion: 1, isDemo: true, ranked: false, aiLabel: 'ATTRACT DEMO' });
      }
    }
    return;
  }

  if (screen === 'cutscene') {
    cutscenes.update(rawDt);
    return;
  }

  if (screen === 'paused' || screen === 'ended' || screen === 'upgrade') {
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
      const label = $(tour ? 'tour-intent' : 'ai-intent');
      if (label.textContent !== aiRes.intent) label.textContent = aiRes.intent;
      if (aiRes.slowMo > 0) slowMoTimer = Math.max(slowMoTimer, aiRes.slowMo);
      inputs = [aiRes];
    } else if (onlineCoop) {
      const local = renderer.flight.steer(input.poll(false)[0]);
      coopNet.sendInput(local, sim.state.tick);
      const stNet = coopNet.getState();
      const rem = coopNet.getRemoteInput();
      inputs = stNet.isHost ? [local, rem] : [rem, local];
    } else {
      inputs = input.poll(sim.state.coop).map(renderer.flight.steer);
    }

    const evs = sim.step(inputs);
    if (evs.length) allEvents.push(...evs);

    // Handle checkpoints, rumble, achievements, act cutscenes & game end
    achMgr.processSimEvents(evs, sim.state);
    for (const ev of evs) {
      handleFeedback(ev, sim.state);
      if (ev.type === 'checkpoint' && sim.state.mode === 'campaign' && !sim.state.isDemo) {
        saveMgr.saveCheckpointRun(sim.exportSaveData());
        saveMgr.markActReached(ev.act, false);
        showBanner('CHECKPOINT SAVED', 2.2, '', '', `ACT ${ev.act} · REGION ${ev.region}`);
      } else if (ev.type === 'player_hit' || ev.type === 'boss_part_destroyed') {
        if (!sim.state.isDemo) input.rumble(180, 0.5, 0.9);
      } else if (ev.type === 'bomb_impact' && ev.hit) {
        if (!sim.state.isDemo) input.rumble(70, 0.25, 0.45);
      } else if (ev.type === 'act_clear' && (sim.state.isDemo || isTestParam)) {
        autoUpgrade();
      } else if (ev.type === 'act_clear') {
        const key = `act${ev.nextAct}`;
        screen = 'cutscene';
        $('hud').hidden = true;
        cutscenes.start(key, sim.state);
        return;
      } else if (ev.type === 'victory') {
        if (sim.state.isDemo) {
          if (tour) tourStop(tour.index+1,true);
          else returnToTitle();
        } else if (!isTestParam) {
          screen = 'cutscene';
          $('hud').hidden = true;
          cutscenes.start('ending', sim.state);
        } else {
          showEndScreen(true);
        }
        return;
      } else if (ev.type === 'gameover') {
        if (tour) tourStop(tour.index+1,true);
        else if (sim.state.isDemo) returnToTitle();
        else showEndScreen(false);
        return;
      }
    }
  }

  updateCoach(rawDt);
  renderer.render(sim.state, rawDt, allEvents);
  audio.handleSimEvents(allEvents, sim.state, renderer.getStage().type);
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
  // v3 systems: morph, prowler cannon, overdrive, warden
  const s3 = createSim({ mode: 'campaign', startRegion: 2, seed: 777, isTest: true, ranked: false });
  s3.step([{ morph: true }]);
  for (let i = 0; i < 30; i++) s3.step([{}]);
  log('Morph to Prowler', s3.state.players[0].form === 'ground' && s3.state.players[0].morphT === 1);
  const s4 = createSim({ mode: 'demo', startRegion: 4, seed: 4242, isDemo: true, isTest: true, ranked: false });
  const a4 = createDemoAI();
  let sawWarden = false;
  for (let i = 0; i < 60 * 75; i++) { const e = s4.step([a4.compute(s4.state)]); if (e.some((x) => x.type === 'warden_spawn')) sawWarden = true; }
  log('Warden Sentinel Arrives', sawWarden, `morphs=${s4.state.stats.morphs} salvage=${s4.state.stats.salvageCollected} od=${s4.state.stats.overdrives}`);
  log('Synth Soundtrack Wired', typeof audio.playTrack === 'function' && ACHIEVEMENT_DEFS.length === 50, `medals=${ACHIEVEMENT_DEFS.length}`);
  for (let i = 0; i < 120; i++) s3.step([{ hold: true }]);
  log('Prowler Holds the Scroll', s3.state.scrollK <= 0 && s3.state.brake < 6, `k=${s3.state.scrollK.toFixed(2)} hold=${s3.state.brake.toFixed(1)}s`);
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
  getTour: () => tour,
  getFlightRun: () => arcade?.getRun(),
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
setupMenus();
applyAllOptions();
audio.playTrack('title');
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
