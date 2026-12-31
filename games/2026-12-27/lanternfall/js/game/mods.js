// What the pilot has made of the ship: every number an upgrade or a boon may change is asked for here.
// Upgrades are bought with shards at the Lampwright's bench (ui/bench.js) and last for good. Boons last for one fall (boons.js).
import { BOON } from './boons.js';
const pc = v => Math.round(v * 100) + '%', times = v => '\u00d7' + v;
// at: the value at each level. key: the number it feeds. say: what the card tells you about a value. top: what only the third level brings
export const UPGRADES = [
  { id: 'hull', key: 'hull', name: 'Ribs of brass', line: 'The hull takes more before it breaks.', at: [1.15, 1.3, 1.5], cost: [14, 30, 54], say: v => `${Math.round(100 * v)} hull` },
  { id: 'guard', key: 'guard', name: 'Tempered glass', line: 'Whatever strikes you strikes softer.', at: [.92, .85, .77], cost: [16, 34, 58], say: v => v < 1 ? `${pc(1 - v)} less harm` : 'full harm' },
  { id: 'light', key: 'light', name: 'Deeper well', line: 'You carry more light, so beams burn longer.', at: [1.15, 1.3, 1.5], cost: [12, 28, 50], say: v => `${Math.round(100 * v)} light` },
  { id: 'regen', key: 'regen', name: 'Slow wick', line: 'Light comes back sooner when you run low.', at: [1.5, 2.1, 2.8], cost: [10, 22, 40], say: v => `${(2.5 * v).toFixed(1).replace('.0', '')} a second` },
  { id: 'pulse', key: 'dmg:pulse', name: 'Twin lenses', line: 'The pulse hits harder.', at: [1.12, 1.24, 1.36], cost: [16, 34, 58], say: v => `${(9 * v).toFixed(1).replace('.0', '')} a shot`, top: 'Every eighth hit strikes three times as hard.', flag: 'sharp' },
  { id: 'lens', key: 'dmg:lamp', name: 'Fine-ground prisms', line: 'Every other lamp weapon hits harder and drinks less.', at: [1.1, 1.2, 1.32], also: { cost: [.88, .78, .66] }, cost: [16, 34, 58], say: (v, n) => n ? `${pc(v - 1)} harder, ${pc(1 - [.88, .78, .66][n - 1])} less light` : 'as made' },
  { id: 'ammo', key: 'ammo', name: 'Deep pockets', line: 'Carry more heavy weapons, and make each one count.', at: [1.25, 1.5, 2], also: { 'dmg:heavy': [1.08, 1.18, 1.3] }, cost: [14, 30, 52], say: (v, n) => n ? `${times(v)} carried, ${pc([.08, .18, .3][n - 1])} harder` : 'as made' },
  { id: 'boost', key: 'boost', name: 'Long breath', line: 'Boost burns for longer.', at: [1.2, 1.45, 1.8], cost: [10, 24, 44], say: v => `${(2.6 * v).toFixed(1)} seconds` },
  { id: 'slip', key: 'slip', name: 'Loose keel', line: 'A slip carries you further aside.', at: [1.12, 1.25, 1.4], cost: [12, 26, 46], say: v => `${(9 * v).toFixed(0)} m`, top: 'Slipping costs a third less boost.', flag: 'slip3' },
  { id: 'comet', key: 'comet', name: 'Banked coals', line: 'Comet burns less of your light.', at: [.87, .73, .6], cost: [12, 28, 50], say: v => `${Math.round(30 * v)} light`, top: 'It is ready again a second sooner.', flag: 'comet3' },
  { id: 'dawn', key: 'dawn', name: 'Dawn jar', line: 'Daybreak gathers faster.', at: [1.2, 1.45, 1.75], cost: [14, 30, 52], say: v => v > 1 ? `${pc(v - 1)} faster` : 'as made' },
  { id: 'magnet', key: 'magnet', name: 'Lodestone', line: 'Light, shards and lost things come to you from further off.', at: [1.6, 2.3, 3.2], cost: [8, 18, 34], say: v => `${Math.round(9 * v)} m` }
];
const LAMP = new Set(['prism', 'auger', 'arc', 'tidebow', 'halo', 'kindle', 'chorus', 'drawstring', 'parasol', 'burningglass', 'lens', 'elsewhere']), HEAVY = new Set(['dart', 'darts', 'nova', 'singularity', 'tether', 'vesper', 'seedstone', 'stillwater', 'couplet', 'kinsong', 'handful', 'silhouette', 'shade']);
export function createMods(G) {
  const base = { hull: 1, light: 1, regen: 1, speed: 1, boost: 1, guard: 1, damage: 1, cost: 1, ammo: 1, magnet: 1, comet: 1, dawn: 1, slip: 1, score: 1, shards: 1 }, M = { base, now: { ...base }, flags: new Set(), upgrades: UPGRADES }, Pr = () => G.save.progress; let nth = 0, sharp = false, part = 0, dirty = false;
  M.get = k => M.now[k] ?? 1;
  M.has = id => M.flags.has(id);
  // How hard a weapon hits. kind is the name passed to a target's hit(); 'tidebow-pin' counts as the tidebow
  M.dmg = kind => {
    const k = String(kind || '').split('-')[0]; let v = M.get('damage') * (M.now['dmg:' + k] ?? 1); if (LAMP.has(k)) v *= M.now['dmg:lamp'] ?? 1; else if (HEAVY.has(k)) v *= M.now['dmg:heavy'] ?? 1;
    if (k === 'pulse' && M.has('sharp') && ++nth >= 8) { nth = 0; sharp = true; v *= 3; } return v * (G.boons?.dmg(k) ?? 1);
  };
  // What is on the bench, and what of it counts: in a dated night everybody flies the ship as it was made
  const own = id => Math.min(3, Pr().upgrades?.[id] || 0); M.level = id => G.night?.dated ? 0 : own(id);
  // Upgrades first, then this fall's boons on top
  M.recompute = () => {
    const N = M.now = { ...base }; M.flags.clear(); const mul = (k, v) => { N[k] = (N[k] ?? 1) * v; }; for (const u of UPGRADES) { const n = M.level(u.id); if (!n) continue; mul(u.key, u.at[n - 1]); for (const k in u.also || {}) mul(k, u.also[k][n - 1]); if (n === 3 && u.flag) M.flags.add(u.flag); }
    const got = G.mode === 'fathoms' || G.mode === 'night' ? G.run?.carry?.boons : null; for (const id in got || {}) { const b = BOON[id]; if (!b) continue; M.flags.add(id); for (const k in b.mods || {}) mul(k, b.mods[k] ** got[id]); }
  };
  // ---- the purse and the bench ----
  // Shards are banked as they are picked up, so nothing is lost with the ship. Returns how many went in.
  M.bank = n => { part += n * M.get('shards'); const w = Math.floor(part + 1e-6); part -= w; if (w && !G.demo) { Pr().shards = (Pr().shards || 0) + w; dirty = true; } return w; };
  // Work bought between two lives counts from the next one
  const fit = () => { const p = G.player; if (p) { p.hullMax = Math.round(100 * M.get('hull')); p.lightMax = Math.round(100 * M.get('light')); p.hull = Math.min(p.hull, p.hullMax); p.light = Math.min(p.light, p.lightMax); } };
  M.price = id => { const u = UPGRADES.find(q => q.id === id), n = own(id); return u && n < 3 ? u.cost[n] : null; };
  M.buy = id => { const c = M.price(id), P = Pr(); if (c === null || (P.shards || 0) < c) return false; P.shards -= c; P.upgrades = { ...P.upgrades, [id]: own(id) + 1 }; M.recompute(); fit(); G.save.write(); G.events.emit('bench', { id, level: own(id) }); return true; };
  M.spent = () => UPGRADES.reduce((s, u) => s + u.cost.slice(0, own(u.id)).reduce((a, b) => a + b, 0), 0);
  M.refund = () => { const n = M.spent(), P = Pr(); P.shards = (P.shards || 0) + n; P.upgrades = {}; M.recompute(); fit(); G.save.write(); return n; };
  M.reset = () => { M.recompute(); nth = 0; sharp = false; part = 0; };
  G.events.on('state', () => { if (dirty) { dirty = false; G.save.write(); } });
  // The sharp hit shows its star
  M.update = () => { if (sharp) { sharp = false; const h = G.weapons.lastHit; G.weapons.pop?.(h.pos, G.weapons.kit.HOT, 3.2, 1.3); } };
  M.recompute(); return M;
}
