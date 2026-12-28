// Settings and progress, kept in this browser.
import { DEFAULT_KEYS } from './input.js';
const KEY = 'lanternfall.v1', mobile = matchMedia('(pointer: coarse)').matches, still = matchMedia('(prefers-reduced-motion: reduce)').matches; // whoever has asked their device for less motion starts with gentler flashes
const BASE = { settings: { quality: 'auto', sens: 1, padSens: 1, touchSens: 1, invertY: false, autoLevel: mobile, fov: 78, master: .8, music: .7, sfx: .9, voice: .9, shake: 1, blur: 1, difficulty: 1, cockpit: true, crosshair: true, reducedFlash: still, fps: false, touchFire: true, doubleTap: 'all', keys: {} }, progress: { unlocked: 1, best: {}, fathom: 0, fathomScore: 0, runs: 0, kills: 0, seen: {}, shards: 0, upgrades: {}, vows: {}, met: {}, boonsMet: {} } };
// A saved value counts only if it is the kind of thing that belongs there, so a damaged save costs what was damaged and no more
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), fits = (a, b) => b != null && (a === undefined || typeof a === typeof b && Array.isArray(a) === Array.isArray(b));
const merge = (a, b) => { const o = { ...a }; for (const k in plain(b) ? b : {}) if (fits(a[k], b[k])) o[k] = plain(b[k]) ? merge(a[k] || {}, b[k]) : b[k]; return o; };
const whole = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.floor(+v || 0))), keep = (o, f) => { for (const k in o) if (!f(o[k])) delete o[k]; };
function mend({ settings: S, progress: P }) {
  S.difficulty = whole(S.difficulty, 0, 2); S.fov = whole(S.fov, 60, 105); P.unlocked = whole(P.unlocked, 1, 99); P.shards = whole(P.shards, 0, 1e9); for (const k in P.upgrades) P.upgrades[k] = whole(P.upgrades[k], 0, 3); keep(P.best, plain); keep(P.vows, plain); keep(S.keys, v => typeof v === 'string'); if (P.arms) P.arms = Array.isArray(P.arms) ? P.arms.filter(v => typeof v === 'string') : [];
  // The slip came later than the other keys: if its button is already doing something else, it takes one that has been left free
  const used = Object.keys(DEFAULT_KEYS).filter(a => a !== 'slip').map(a => S.keys[a] || DEFAULT_KEYS[a]); if (!S.keys.slip && used.includes(DEFAULT_KEYS.slip)) S.keys.slip = Object.values(DEFAULT_KEYS).find(c => !used.includes(c)) || DEFAULT_KEYS.slip;
}
export function loadSave() { let d = {}; try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { } const s = merge(structuredClone(BASE), d); mend(s); s.write = () => { try { localStorage.setItem(KEY, JSON.stringify({ settings: s.settings, progress: s.progress })); } catch { } }; s.wipe = () => { for (const k in s.progress) delete s.progress[k]; Object.assign(s.progress, structuredClone(BASE.progress)); s.write(); }; return s; }
