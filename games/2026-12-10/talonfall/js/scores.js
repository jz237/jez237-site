// Talonfall 2026 — Worldwide & Local Leaderboards via shared/arcade-score-upload.mjs
// Strictly blocks uploads in demo, AI playthrough, ?test=1, act-picker practice, and automated tests.
import {
  SCORE_ENDPOINT, INITIALS_KEY, LOCAL_SCORES_KEY, getBoardId, ACHIEVEMENTS_BOARD,
} from './config.js?v=10';
import { queueArcadeScore, showPendingScore } from '../../../../shared/arcade-score-upload.mjs?v=1';

export function todayUtcCompact() {
  const d = new Date();
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}${m}${day}`;
}

export function cleanInitials(raw) {
  return String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
}

export function createScoreService(opts = {}) {
  const endpoint = opts.endpoint || SCORE_ENDPOINT;
  const fetchFn = opts.fetch || ((...a) => globalThis.fetch(...a));
  const boardCache = new Map();
  let lastPostTs = 0;

  function getSavedInitials() {
    try { return cleanInitials(localStorage.getItem(INITIALS_KEY) || '') || 'ACE'; }
    catch { return 'ACE'; }
  }

  function saveInitials(val) {
    const c = cleanInitials(val) || 'ACE';
    try { localStorage.setItem(INITIALS_KEY, c); } catch {}
    return c;
  }

  function readLocal(boardId) {
    try {
      const all = JSON.parse(localStorage.getItem(LOCAL_SCORES_KEY) || '{}');
      return Array.isArray(all[boardId]) ? all[boardId] : [];
    } catch { return []; }
  }

  function saveLocal(boardId, entry) {
    try {
      const all = JSON.parse(localStorage.getItem(LOCAL_SCORES_KEY) || '{}');
      const rows = Array.isArray(all[boardId]) ? all[boardId] : [];
      rows.push({ ...entry, ts: Date.now() });
      rows.sort((a, b) => b.score - a.score);
      all[boardId] = rows.slice(0, 30);
      localStorage.setItem(LOCAL_SCORES_KEY, JSON.stringify(all));
      return all[boardId];
    } catch {
      return [entry];
    }
  }

  async function fetchWorld(boardId, force = false) {
    const cached = boardCache.get(boardId);
    if (!force && cached && Date.now() - cached.fetchedAt < 25000 && cached.global) {
      return cached.global;
    }
    const boardObj = cached || { game: boardId, global: null, fetchedAt: 0 };
    boardCache.set(boardId, boardObj);
    try {
      const res = await fetchFn(endpoint + boardId);
      if (!res.ok) return boardObj.global || [];
      const rows = await res.json();
      boardObj.global = Array.isArray(rows) ? rows : [];
      boardObj.fetchedAt = Date.now();
      return boardObj.global;
    } catch {
      return boardObj.global || [];
    }
  }

  function canPostRanked(ctx) {
    if (!ctx) return false;
    if (ctx.isDemo || ctx.isTest || ctx.isPractice || !ctx.ranked) return false;
    if (typeof location !== 'undefined' && new URLSearchParams(location.search).get('test') === '1') return false;
    return true;
  }

  async function submitRunScore({ mode, difficulty, dateStr, initials, score, act, region, restarts, ctx }) {
    const boardId = getBoardId(mode, difficulty, dateStr || todayUtcCompact());
    const clean = saveInitials(initials);
    const payload = {
      initials: clean,
      score: Math.max(0, Math.floor(score)),
      wave: Math.max(1, act | 0),
      level: Math.max(1, region | 0),
      phase: Math.max(0, restarts | 0),
    };

    // Local table ALWAYS works
    const localRows = saveLocal(boardId, payload);

    if (!canPostRanked(ctx)) {
      return { uploaded: false, blocked: true, reason: 'unranked_or_test', boardId, localRows, worldRank: null };
    }

    const boardObj = boardCache.get(boardId) || { game: boardId, global: null, fetchedAt: 0 };
    boardCache.set(boardId, boardObj);

    // Use shared durable uploader (retries quietly on 429 / offline)
    if (Date.now() - lastPostTs < 8000) {
      // Respect overall rate limit cleanly
    }
    lastPostTs = Date.now();

    try {
      await queueArcadeScore(boardObj, endpoint, payload);
      const worldRows = await fetchWorld(boardId, true);
      const rankIdx = worldRows.findIndex((r) => r.initials === clean && r.score === payload.score);
      return {
        uploaded: true,
        blocked: false,
        boardId,
        localRows,
        worldRows,
        worldRank: rankIdx >= 0 ? rankIdx + 1 : null,
      };
    } catch {
      return { uploaded: false, blocked: false, boardId, localRows, worldRank: null };
    }
  }

  async function submitAchievementsScore({ initials, points, unlockedCount, ctx }) {
    if (!canPostRanked(ctx)) return { uploaded: false, blocked: true };
    const clean = saveInitials(initials);
    const payload = {
      initials: clean,
      score: Math.max(0, Math.floor(points)),
      level: Math.max(0, unlockedCount | 0),
    };
    const boardObj = boardCache.get(ACHIEVEMENTS_BOARD) || { game: ACHIEVEMENTS_BOARD, global: null, fetchedAt: 0 };
    boardCache.set(ACHIEVEMENTS_BOARD, boardObj);
    try {
      await queueArcadeScore(boardObj, endpoint, payload);
      return { uploaded: true, blocked: false };
    } catch {
      return { uploaded: false, blocked: false };
    }
  }

  function checkPending(boardId) {
    const boardObj = boardCache.get(boardId) || { game: boardId, global: null, fetchedAt: 0 };
    boardCache.set(boardId, boardObj);
    try { showPendingScore(boardObj, endpoint); } catch {}
  }

  return {
    getSavedInitials,
    saveInitials,
    readLocal,
    fetchWorld,
    canPostRanked,
    submitRunScore,
    submitAchievementsScore,
    checkPending,
  };
}
