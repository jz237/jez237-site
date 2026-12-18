// Talonfall 2026 — Versioned Checkpoint Save/Continue, Reached Acts & Options Storage
import { SAVE_KEY, SAVE_VERSION, OPT_KEY, VERSION } from './config.js?v=16';

function getStorage(customStorage) {
  if (customStorage) return customStorage;
  try { return window.localStorage; } catch { return null; }
}

export function createSaveManager(customStorage = null) {
  const store = getStorage(customStorage);
  let lastNotice = '';

  function readMeta() {
    if (!store) return { version: SAVE_VERSION, reachedAct: 1, loop2Unlocked: false, run: null };
    try {
      const raw = store.getItem(SAVE_KEY);
      if (!raw) return { version: SAVE_VERSION, reachedAct: 1, loop2Unlocked: false, run: null };
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== SAVE_VERSION) {
        // Older or incompatible save: drop cleanly with a short message, never crash!
        store.removeItem(SAVE_KEY);
        lastNotice = 'Previous save from an older version was cleared cleanly.';
        return { version: SAVE_VERSION, reachedAct: 1, loop2Unlocked: false, run: null };
      }
      return {
        version: SAVE_VERSION,
        reachedAct: Math.max(1, Math.min(5, parsed.reachedAct || 1)),
        loop2Unlocked: !!parsed.loop2Unlocked,
        run: parsed.run || null,
      };
    } catch {
      try { store.removeItem(SAVE_KEY); } catch {}
      lastNotice = 'Corrupted save data was cleared cleanly.';
      return { version: SAVE_VERSION, reachedAct: 1, loop2Unlocked: false, run: null };
    }
  }

  function writeMeta(meta) {
    if (!store) return false;
    try {
      store.setItem(SAVE_KEY, JSON.stringify({
        version: SAVE_VERSION,
        gameVersion: VERSION,
        savedAt: Date.now(),
        reachedAct: meta.reachedAct || 1,
        loop2Unlocked: !!meta.loop2Unlocked,
        run: meta.run || null,
      }));
      return true;
    } catch {
      return false;
    }
  }

  function saveCheckpointRun(simExport) {
    const meta = readMeta();
    meta.reachedAct = Math.max(meta.reachedAct, simExport?.snapshot?.act || 1);
    meta.run = simExport;
    return writeMeta(meta);
  }

  function clearActiveRun() {
    const meta = readMeta();
    meta.run = null;
    return writeMeta(meta);
  }

  function markActReached(act, unlockedLoop2 = false) {
    const meta = readMeta();
    meta.reachedAct = Math.max(meta.reachedAct, Math.min(5, act));
    if (unlockedLoop2) meta.loop2Unlocked = true;
    return writeMeta(meta);
  }

  function loadOptions(defaults) {
    if (!store) return { ...defaults };
    try {
      const raw = store.getItem(OPT_KEY);
      if (!raw) return { ...defaults };
      return { ...defaults, ...JSON.parse(raw) };
    } catch {
      return { ...defaults };
    }
  }

  function saveOptions(opts) {
    if (!store) return;
    try { store.setItem(OPT_KEY, JSON.stringify(opts)); } catch {}
  }

  return {
    readMeta,
    saveCheckpointRun,
    clearActiveRun,
    markActReached,
    loadOptions,
    saveOptions,
    consumeNotice: () => { const n = lastNotice; lastNotice = ''; return n; },
  };
}
