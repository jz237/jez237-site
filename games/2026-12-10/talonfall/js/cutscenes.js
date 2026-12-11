// Talonfall 2026 — In-Engine 3D Cutscenes (Opening, 4 Act Transitions, Ending + Credits)
// Rendered live using the game's real 3D models, <= 30s each, skippable, subtitled, optional narration.
import { VERSION } from './config.js?v=4';

export const CUTSCENE_SCRIPTS = {
  intro: {
    id: 'intro',
    title: 'OPERATION TALONFALL',
    voiceId: 'cs_intro',
    region: 1,
    duration: 14,
    lines: [
      { t: 0.4, end: 4.5, text: 'Corridor sealed across fifteen territories.' },
      { t: 4.6, end: 8.8, text: 'Kestrel Nine cleared for launch over Veridian Basin.' },
      { t: 8.9, end: 13.5, text: 'Break the sky screen, sight the ground targets, and reach the Solar Spire.' },
    ],
    cameraAt: (u) => ({
      x: Math.sin(u * Math.PI) * 12,
      y: 18 - u * 5,
      z: 28 - u * 10,
      lx: 0, ly: 5.5, lz: 8 - u * 12,
    }),
  },
  act2: {
    id: 'act2',
    title: 'ACT II — THE INDUSTRIAL BELT',
    voiceId: 'cs_act2',
    region: 4,
    duration: 11,
    lines: [
      { t: 0.4, end: 5.0, text: 'The harbor dreadnought is down. The seawall corridor opens.' },
      { t: 5.1, end: 10.5, text: 'Ahead lies the industrial belt: monsoon locks, cinder rail yards, and alpine passes.' },
    ],
    cameraAt: (u) => ({ x: -14 + u * 28, y: 16, z: 22, lx: 0, ly: 5, lz: 4 - u * 8 }),
  },
  act3: {
    id: 'act3',
    title: 'ACT III — ARCHIPELAGO & CALDERA',
    voiceId: 'cs_act3',
    region: 7,
    duration: 11,
    lines: [
      { t: 0.4, end: 5.0, text: 'The iron viaduct is silent behind the peaks.' },
      { t: 5.1, end: 10.5, text: 'Breaking cloud cover toward the outer shoals and volcanic shelf.' },
    ],
    cameraAt: (u) => ({ x: 14 - u * 24, y: 20 - u * 6, z: 24, lx: 0, ly: 4.5, lz: 2 - u * 6 }),
  },
  act4: {
    id: 'act4',
    title: 'ACT IV — THE IRON INTERIOR',
    voiceId: 'cs_act4',
    region: 10,
    duration: 11,
    lines: [
      { t: 0.4, end: 5.0, text: 'Offshore defenses breached across the sunken bay.' },
      { t: 5.1, end: 10.5, text: 'Climbing into the interior salt flats and cloud-piercing sky spans.' },
    ],
    cameraAt: (u) => ({ x: Math.cos(u * 2.4) * 14, y: 17, z: 22 - u * 6, lx: 0, ly: 5.5, lz: 0 }),
  },
  act5: {
    id: 'act5',
    title: 'ACT V — THE CITADEL HEARTLAND',
    voiceId: 'cs_act5',
    region: 13,
    duration: 11,
    lines: [
      { t: 0.4, end: 5.0, text: 'The sky carrier has fallen into the cloud sea.' },
      { t: 5.1, end: 10.5, text: 'Eclipse over Aurelia Core. Final approach to the Solar Spire.' },
    ],
    cameraAt: (u) => ({ x: -10 + u * 20, y: 14 + u * 8, z: 24 - u * 8, lx: 0, ly: 6, lz: -4 }),
  },
  ending: {
    id: 'ending',
    title: 'CORRIDOR REOPENED',
    voiceId: 'cs_ending',
    region: 1,
    duration: 22,
    lines: [
      { t: 0.5, end: 5.5, text: 'Solaris Sovereign destroyed. The eclipse veil breaks.' },
      { t: 5.6, end: 11.5, text: 'Across fifteen territories, the continental corridor stands open once more.' },
      { t: 11.6, end: 16.5, text: 'Kestrel Nine, welcome home. Loop 2 unlocked for veteran pilots.' },
      { t: 16.6, end: 21.8, text: `TALONFALL 2026 v${VERSION} — Design, 3D Engine & Code by Jez237 · Soundtrack synthesized live in your browser` },
    ],
    cameraAt: (u) => ({
      x: Math.sin(u * Math.PI * 1.5) * 18,
      y: 12 + u * 14,
      z: 22 - u * 12,
      lx: 0, ly: 6, lz: 4 - u * 10,
    }),
  },
};

export function createCutsceneController({ renderer, audio, dom, onFinish }) {
  let active = null;
  let elapsed = 0;
  let paused = false;

  function start(scriptKey, simState) {
    const script = CUTSCENE_SCRIPTS[scriptKey];
    if (!script) {
      if (onFinish) onFinish(scriptKey);
      return;
    }
    active = { script, simState };
    elapsed = 0;
    paused = false;
    audio.setCutsceneMode(true);
    audio.playCutsceneVoice(script.voiceId);
    if (scriptKey === 'ending') audio.ensureActMusic(1, false, true);
    else audio.playTrack('title', { heat: 0.25 });

    if (dom.overlay) {
      dom.overlay.hidden = false;
      dom.title.textContent = script.title;
      dom.subtitle.textContent = script.lines[0]?.text || '';
      dom.pausedTag.hidden = true;
    }
  }

  function stop(callDone = true) {
    if (!active) return;
    const key = active.script.id;
    active = null;
    paused = false;
    renderer.visual.cutsceneCam = null;
    audio.setCutsceneMode(false);
    if (dom.overlay) dom.overlay.hidden = true;
    if (callDone && onFinish) onFinish(key);
  }

  function pause() {
    if (!active || paused) return;
    paused = true;
    audio.stopVoice();
    if (dom.pausedTag) dom.pausedTag.hidden = false;
  }

  function resume() {
    if (!active || !paused) return;
    paused = false;
    if (dom.pausedTag) dom.pausedTag.hidden = true;
  }

  function update(dt) {
    if (!active) return false;
    if (!paused) elapsed += dt;
    const { script, simState } = active;
    const u = Math.min(1, elapsed / script.duration);
    renderer.visual.cutsceneCam = script.cameraAt(u);

    // Move backdrop slowly with real player model
    if (simState) {
      simState.worldZ += dt * 7.5;
      simState.region = script.region;
      const p0 = simState.players[0];
      if (p0) {
        p0.alive = true;
        p0.x = Math.sin(elapsed * 0.8) * 3.5;
        p0.z = 10 - u * 6;
        p0.bank = -Math.cos(elapsed * 0.8) * 0.25;
      }
      renderer.render(simState, dt, []);
    }

    const line = script.lines.find((l) => elapsed >= l.t && elapsed <= l.end);
    if (dom.subtitle) dom.subtitle.textContent = line ? line.text : '';
    if (dom.progress) dom.progress.style.width = `${Math.round(u * 100)}%`;

    if (elapsed >= script.duration) {
      stop(true);
    }
    return true;
  }

  return {
    start,
    skip: () => stop(true),
    cancel: () => stop(false),
    pause,
    resume,
    update,
    isActive: () => !!active,
    isPaused: () => paused,
  };
}
