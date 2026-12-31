// Vows: three things a pilot may promise before going down. None is needed to finish a hollow; each pays shards the first time it is kept.
import { clock } from '../ui/dom.js';
export const PAY = 10;
// A hollow may bring its own (spec.vows). Any hollow without an entry here takes the general set for its place in the order.
const TABLE = {
  geode: [['wisps'], ['clean'], ['graze', 5]], nave: [['nodeath'], ['noalts'], ['time', 480]], kiln: [['combo', 4], ['warden', 120], ['wisps']], rime: [['graze', 12], ['whole', 100], ['wisps']], heart: [['nodeath'], ['time', 540], ['combo', 6]],
  orrery: [['time', 600], ['combo', 6], ['wisps']], garden: [['wisps'], ['noalts'], ['whole', 130]], shatter: [['graze', 18], ['nodeath'], ['warden', 170]],
  stair: [['nodeath'], ['time', 660], ['wisps']], firstbell: [['graze', 20], ['combo', 7], ['wisps']],
  almanac: [['wisps'], ['combo', 5], ['whole', 120]], nightline: [['nodeath'], ['graze', 14], ['time', 660]], covered: [['nodeath'], ['softly', 6], ['time', 660]], table: [['wisps'], ['whole', 130], ['warden', 180]],
  string: [['wisps'], ['nodeath'], ['whole', 130]] /* no clock out there: it is a place to look at. She grows quiet by herself in three minutes, and its bells sing without waking, so `warden` and `clean` would mean nothing */
};
const GENERAL = [[['wisps'], ['nodeath'], ['graze', 10]], [['time', 600], ['clean'], ['combo', 5]], [['warden', 150], ['noalts'], ['wisps']], [['graze', 15], ['nodeath'], ['time', 600]], [['whole', 120], ['wisps'], ['warden', 180]]];
const mins = n => n % 60 ? clock(n) : n / 60 + (n === 60 ? ' minute' : ' minutes');
// text: the promise. now: where it stands. kept/broken: read each frame. atEnd: only the last moment can prove it
const KIND = {
  wisps: { text: () => 'Bring home every wisp', now: s => s.wispsMax ? `${s.wisps} of ${s.wispsMax}` : '', kept: s => s.wispsMax > 0 && s.wisps >= s.wispsMax },
  time: { text: n => `Be out again within ${mins(n)}`, now: (s, n) => clock(n - s.time) + ' left', broken: (s, n) => s.time > n, atEnd: true },
  nodeath: { text: () => 'Never let the light go out', now: () => 'So far', broken: s => s.deaths > 0, atEnd: true },
  noalts: { text: () => 'Fire no heavy weapon (glow-lamps are allowed)', now: () => 'So far', broken: s => s.alts > 0, atEnd: true },
  clean: { text: () => 'Let a chime settle without being hit', now: () => '', kept: (s, n, r) => r.clean },
  warden: { text: n => `Quiet the warden within ${mins(n)}`, now: (s, n, r) => r.wardenAt !== null && !r.wardenT ? clock(n - (s.time - r.wardenAt)) + ' left' : '', kept: (s, n, r) => r.wardenT !== null && r.wardenT <= n, broken: (s, n, r) => r.wardenT !== null && r.wardenT > n },
  graze: { text: n => `Slip through ${n} shots`, now: (s, n) => `${Math.min(n, s.grazes || 0)} of ${n}`, kept: (s, n) => (s.grazes || 0) >= n },
  combo: { text: n => `Bring a chain to \u00d7${n}`, now: s => `Best \u00d7${Math.floor((s.best || 1) * 4) / 4}`, kept: (s, n) => s.best >= n },
  softly: { text: n => `Leave ${n} rooms as quiet as you found them`, now: (s, n) => `${Math.min(n, s.softly || 0)} of ${n}`, kept: (s, n) => (s.softly || 0) >= n },
  whole: { text: n => `Lose less than ${n} hull in all`, now: (s, n) => `${Math.max(0, Math.ceil(n - (s.lost || 0)))} to spare`, broken: (s, n) => (s.lost || 0) >= n, atEnd: true }
};
// The promises of a hollow, whatever it is: [{key, kind, n, text, done}]
export function vowsOf(G, hollow, index = G.hollows.indexOf(hollow)) { const done = G.save.progress.vows?.[hollow.id] || {}, src = hollow.vows || TABLE[hollow.id] || GENERAL[Math.max(0, index) % GENERAL.length]; return src.filter(v => KIND[v[0]]).map(([kind, n = 0]) => { const key = kind + (n || ''); return { key, kind, n, text: KIND[kind].text(n), done: !!done[key] }; }); }
export function createVows(G) {
  const W = { list: [], active: false }, r = { clean: false, wardenAt: null, wardenT: null }; let ammo = null, hurtIn = new Map(), room = null, sleepers = 0, stirred = false, soft = new Set();
  const S = () => G.director.stats;
  W.load = level => { r.clean = false; r.wardenAt = r.wardenT = null; ammo = null; hurtIn.clear(); room = null; soft.clear(); W.active = G.mode === 'campaign' && !G.demo && !level.spec.verse; /* a second verse asks for no promises */ W.list = W.active ? vowsOf(G, level.spec, G.run.index || 0).map(v => ({ ...v, state: 'open', now: '', t: 9 })) : []; };
  W.reset = () => { W.active = false; };
  const settle = (v, state) => { if (v.state !== 'open') return; v.state = state; v.t = 0; if (state === 'kept') { G.audio.play('vow'); G.events.emit('vow', { vow: v }); G.events.emit('toast', { text: 'Vow kept', sub: v.text, tone: 'good' }); } else G.audio.play('vow-broken', { gain: .6 }); };
  const E = G.events; E.on('chime-waking', ({ i }) => hurtIn.set(i, 0)); E.on('chime-singing', ({ i }) => { if (hurtIn.get(i) === 0) r.clean = true; hurtIn.delete(i); }); E.on('warden-start', () => { r.wardenAt = S()?.time ?? 0; }); E.on('warden-dead', () => { if (r.wardenAt !== null) r.wardenT = (S()?.time ?? 0) - r.wardenAt; });
  E.on('player-hit', e => { const s = S(); if (s) s.lost = (s.lost || 0) + e.amount; if (e.kind !== 'rock') for (const k of hurtIn.keys()) hurtIn.set(k, 1); });
  // softly: a room where somebody slept, left with nobody in it awake. Each room counts once
  const hushed = s => {
    const z = G.rooms.here || null; if (z !== room) { if (room && sleepers && !stirred && !soft.has(room.id)) { soft.add(room.id); s.softly = soft.size; } room = z; sleepers = 0; stirred = false; }
    if (room && !stirred) { let n = 0; for (const e of G.enemies.list || []) if (e.pos && !e.friend && e.type !== 'mote' && Math.abs(e.pos.x - room.pos[0]) < room.rad[0] + 4 && Math.abs(e.pos.y - room.pos[1]) < room.rad[1] + 4 && Math.abs(e.pos.z - room.pos[2]) < room.rad[2] + 4) { if (e.awake) { stirred = true; break; } n++; } sleepers = Math.max(sleepers, n); }
  };
  W.update = dt => {
    const s = S(); if (!s) return; // a heavy weapon has been thrown when its count goes down (glow-lamps are light, not harm)
    const alts = G.weapons.alts; if (!ammo || ammo.length !== alts.length) ammo = alts.map(w => w.ammo); alts.forEach((w, i) => { if (w.ammo < ammo[i] && w.id !== 'lamp' && G.time > .2) s.alts = (s.alts || 0) + ammo[i] - w.ammo; ammo[i] = w.ammo; });
    if (!W.active || G.state !== 'play') return; if (W.list.some(v => v.kind === 'softly' && v.state === 'open')) hushed(s); for (const v of W.list) { v.t += dt; if (v.state !== 'open') continue; const k = KIND[v.kind]; v.now = k.now(s, v.n, r); if (k.broken?.(s, v.n, r)) settle(v, 'broken'); else if (k.kept?.(s, v.n, r)) settle(v, 'kept'); }
  };
  // Called once, as the ship comes home. Pays for what is kept for the first time
  W.settle = () => {
    if (!W.active) return []; const s = S(), id = G.level.id, P = G.save.progress, book = (P.vows ||= {})[id] ||= {}, out = []; for (const v of W.list) { if (v.state === 'open') v.state = KIND[v.kind].atEnd && !KIND[v.kind].broken?.(s, v.n, r) || KIND[v.kind].kept?.(s, v.n, r) ? 'kept' : 'broken'; const first = v.state === 'kept' && !book[v.key]; if (first) { book[v.key] = 1; G.mods.bank(PAY); } out.push({ text: v.text, state: v.state, done: v.done, first }); } W.active = false; return out;
  };
  return W;
}
