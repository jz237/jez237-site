// Talonfall 2026 — 50 Original Achievements, Progress Persistence, Toasts & World Trophy Board
import { ACH_KEY, ACHIEVEMENT_DEFS, MAX_ACHIEVEMENT_POINTS } from './config.js?v=13';

function getStorage(customStorage) {
  if (customStorage) return customStorage;
  try { return window.localStorage; } catch { return null; }
}

export function createAchievementManager(opts = {}) {
  const store = getStorage(opts.storage);
  const onUnlock = opts.onUnlock || (() => {});
  let data = load();
  let dirtyPoints = false;

  function blank() {
    return {
      version: 1,
      unlocked: {},       // id -> { at: ISOString }
      progress: {},       // id -> numeric progress
      cacheRegions: [],   // region ids where hidden cache found
      dailyDates: [],     // YYYYMMDD strings
    };
  }

  function load() {
    if (!store) return blank();
    try {
      const raw = store.getItem(ACH_KEY);
      if (!raw) return blank();
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 1) return blank();
      return { ...blank(), ...parsed };
    } catch {
      return blank();
    }
  }

  function persist() {
    if (!store) return;
    try { store.setItem(ACH_KEY, JSON.stringify(data)); } catch {}
  }

  function canEarn(simState) {
    if (!simState) return false;
    if (simState.isDemo || simState.isTest || simState.mode === 'practice' || !simState.ranked) return false;
    if (typeof location !== 'undefined' && new URLSearchParams(location.search).get('test') === '1') return false;
    return true;
  }

  function totalPoints() {
    let sum = 0;
    for (const def of ACHIEVEMENT_DEFS) {
      if (data.unlocked[def.id]) sum += def.pts;
    }
    return sum;
  }

  function unlockedCount() {
    return Object.keys(data.unlocked).length;
  }

  function setProgress(id, value, simState, allowBypass = false) {
    if (!allowBypass && !canEarn(simState)) return false;
    const def = ACHIEVEMENT_DEFS.find((d) => d.id === id);
    if (!def) return false;
    const prev = data.progress[id] || 0;
    const next = Math.max(prev, value);
    data.progress[id] = next;
    if (next >= def.target && !data.unlocked[id]) {
      data.unlocked[id] = { at: new Date().toISOString().slice(0, 10) };
      dirtyPoints = true;
      persist();
      onUnlock(def);
      return true;
    }
    if (next !== prev) persist();
    return false;
  }

  function addProgress(id, delta, simState) {
    if (!canEarn(simState)) return false;
    const prev = data.progress[id] || 0;
    return setProgress(id, prev + delta, simState);
  }

  function processSimEvents(events, simState) {
    if (!canEarn(simState)) return [];
    const newly = [];
    const check = (id, val) => { if (setProgress(id, val, simState)) newly.push(id); };
    const inc = (id, d = 1) => { if (addProgress(id, d, simState)) newly.push(id); };

    // Continuous stat checks
    check('chain_10', simState.maxChain);
    check('chain_25', simState.maxChain);
    check('chain_50', simState.maxChain);
    check('score_250k', simState.score);
    if (simState.mode === 'endless') {
      check('patrol_5m', Math.floor(simState.stats.patrolSeconds));
      check('patrol_12m', Math.floor(simState.stats.patrolSeconds));
    }
    const p0 = simState.players[0];
    if (p0 && p0.gunLevel >= 4 && p0.bombLevel >= 3) check('max_arsenal', 1);
    if (p0 && p0.drones >= 2 && p0.missileLevel >= 2) check('full_wing', 1);
    check('moving_lead', (data.progress.moving_lead || 0) + 0); // updated on ground_kill
    check('radar_silencer', Math.max(data.progress.radar_silencer || 0, simState.stats.radarsSilenced));
    check('shield_breaker', Math.max(data.progress.shield_breaker || 0, simState.stats.shieldsBroken));
    check('mirror_master', Math.max(data.progress.mirror_master || 0, simState.stats.mirrorCleanKills));

    for (const ev of events) {
      if (ev.type === 'region_clear') {
        if (ev.region === 1) check('first_sortie', 1);
        if (ev.noDmg) check('nodmg_region', 1);
        if (ev.bombAcc >= 0.75) check('bomb_sharpshooter', 1);
        if (simState.loop >= 2) check('loop2_entry', 1);
        if (simState.coop) check('coop_sortie', 1);
      } else if (ev.type === 'act_clear') {
        if (ev.act === 1) check('act1_clear', 1);
        if (ev.act === 2) check('act2_clear', 1);
        if (ev.act === 3) check('act3_clear', 1);
        if (ev.act === 4) check('act4_clear', 1);
        if (ev.noDmgAct) check('nodmg_act', 1);
      } else if (ev.type === 'boss_defeated') {
        const k = `boss${ev.act}_kill`;
        check(k, 1);
        if (ev.noHit) check(`boss${ev.act}_nohit`, 1);
        if (simState.coop) check('coop_boss', 1);
      } else if (ev.type === 'victory') {
        check('campaign_clear', 1);
        if (simState.difficulty === 'hard') check('hard_clear', 1);
        if (simState.restarts === 0) check('no_restart_clear', 1);
      } else if (ev.type === 'chain_reaction') {
        if (ev.count >= 3) check('chain_reaction', 1);
      } else if (ev.type === 'ground_kill') {
        if (ev.source === 'cannon') { check('morph_first', 1); inc('prowler_60', 1); }
        if (simState.stats.movingGroundBombed > 0) {
          check('moving_lead', Math.max(data.progress.moving_lead || 0, simState.stats.movingGroundBombed));
        }
      } else if (ev.type === 'cache_revealed') {
        inc('cache_first', 1);
        inc('cache_10', 1);
        if (!data.cacheRegions.includes(ev.region)) {
          data.cacheRegions.push(ev.region);
          persist();
        }
        check('cache_all_regions', data.cacheRegions.length);
      } else if (ev.type === 'salvage') {
        inc('salvage_40', 1);
      } else if (ev.type === 'overdrive_start') {
        check('overdrive_first', 1);
        inc('overdrive_10', 1);
      } else if (ev.type === 'warden_kill') {
        check('warden_first', 1);
        inc('warden_15', 1);
      } else if (ev.type === 'special') {
        if ((ev.kills || 0) + Math.floor((ev.clearedShots || 0) / 2) >= 8) check('special_sweep', 1);
      }
    }
    return newly;
  }

  function recordDailyCompletion(dateStr, simState) {
    if (!canEarn(simState)) return;
    setProgress('daily_first', 1, simState);
    if (!data.dailyDates.includes(dateStr)) {
      data.dailyDates.push(dateStr);
      data.dailyDates.sort();
      persist();
    }
    // Check consecutive days streak
    let streak = 1;
    let best = 1;
    for (let i = 1; i < data.dailyDates.length; i++) {
      const a = Date.UTC(+data.dailyDates[i - 1].slice(0, 4), +data.dailyDates[i - 1].slice(4, 6) - 1, +data.dailyDates[i - 1].slice(6, 8));
      const b = Date.UTC(+data.dailyDates[i].slice(0, 4), +data.dailyDates[i].slice(4, 6) - 1, +data.dailyDates[i].slice(6, 8));
      if (b - a === 86400000) { streak++; best = Math.max(best, streak); }
      else if (b !== a) streak = 1;
    }
    setProgress('daily_streak3', best, simState);
  }

  function listAll() {
    return ACHIEVEMENT_DEFS.map((def) => {
      const u = data.unlocked[def.id];
      const prog = Math.min(def.target, data.progress[def.id] || (u ? def.target : 0));
      return {
        ...def,
        unlocked: !!u,
        date: u?.at || null,
        progress: prog,
        pct: Math.round((prog / def.target) * 100),
      };
    });
  }

  return {
    canEarn,
    processSimEvents,
    recordDailyCompletion,
    totalPoints,
    maxPoints: MAX_ACHIEVEMENT_POINTS,
    unlockedCount,
    totalCount: ACHIEVEMENT_DEFS.length,
    listAll,
    consumePointsDirty: () => { const d = dirtyPoints; dirtyPoints = false; return d; },
    _debugForceCheck: setProgress,
  };
}
