// The deal of a night: which hollow, which guest, which gift behind which door. Pure: no three.js, no clock, nothing random that is not the seed, so one date is one night for everybody who knows the same hollows.
// descent(seed, path, known): path '' is the first, then one digit for every door taken, 0 left, 1 right. known: ids of the hollows this pilot has kept (null: all twelve)
// nightSpec(seed, path, known): the whole changed copy of the hollow, as verse() makes one; main.js calls it for G.start('night', { seed, path, known }).
// Every kind of choice has dice of its own (`dice`), so that a boon or a trouble added later does not turn the hollows of an old date.
import { HOLLOWS, NO_LAND } from '../world/levels.js'; import { evening, GUEST } from './evenings.js';
export const HOSTS = ['geode', 'nave', 'kiln', 'rime', 'heart', 'orrery', 'garden', 'shatter', 'stair', 'firstbell', 'almanac', 'nightline'];
// Behind two doors stands always one guest that changes the sky and one that brings a rule
export const SKY = ['almanac', 'shatter', 'stair', 'firstbell'], RULE = ['geode', 'kiln', 'orrery', 'nightline'];
// name and line stand on the loading picture and at the door. twist: the weather that takes the place of the host's own. plus: its machines, opening: who stands in the first room
export const GUESTS = {
  almanac: { name: 'The year', line: 'The seasons turn while you fly.', twist: 'year', warden: 'oldyear', plus: [['swell', 1.5], ['skein', 1.4]], opening: ['swell', ['mote', 4]] },
  shatter: { name: 'The storm', line: 'Lightning marks its place first.', twist: 'storm', warden: 'tempest', plus: [['fulgur', 1.2], ['harker', 1.3]], opening: ['harker', ['mote', 4]] },
  stair: { name: 'The long dark', line: 'Bring your own light.', twist: 'dark', warden: 'other', plus: [['gleaner', 1.2], ['watcher', 1.4]], opening: ['gleaner', ['mote', 4]] },
  firstbell: { name: 'The small moons', line: 'Shots bend round a moon.', twist: 'stars', warden: 'firstsinger', plus: [['pendle', 1.5], ['skein', 1.2]], opening: ['pendle', ['mote', 4]] },
  geode: { name: 'Ringing glass', line: 'What falls leaves a crystal. Strike it beside the others.', rule: 'glass', warden: 'carillon', plus: [['mote', 1.8], ['cantor', 1.6]], opening: [['mote', 3], 'cantor', ['mote', 3]] },
  kiln: { name: 'Embers', line: 'Broken rock stays hot. Lead machines through it.', rule: 'embers', warden: 'auger', plus: [['swell', 1.6], ['mote', 1.8]], opening: ['swell', ['mote', 5]] },
  orrery: { name: 'The stroke', line: 'When the ticking ends, the machines stand still.', rule: 'stroke', warden: 'escapement', plus: [['pendle', 1.3], ['gleaner', 1.2]], opening: ['pendle', ['mote', 4]] },
  nightline: { name: 'Lost property', line: 'Strike a suitcase. What it holds is yours till the next.', rule: 'cases', warden: 'engine', plus: [['watcher', 1.3], ['shrike', 1.3]], opening: ['shrike', ['mote', 4]] }
};
const NEVER = new Set(['heart+stair']);
// Pairs the autopilot has flown to the end with their guest's light, bells, machines and rule (host: guests). Only these are dealt. ANY is for the scripts alone: on deals the others too, kind puts that trouble into every descent, the only one where there is one
export const FLOWN = {
  geode: ['almanac', 'shatter', 'stair', 'firstbell', 'kiln', 'orrery', 'nightline'], nave: ['almanac', 'shatter', 'stair', 'firstbell', 'geode', 'kiln', 'orrery', 'nightline'],
  kiln: ['almanac', 'shatter', 'stair', 'firstbell', 'geode', 'orrery', 'nightline'], rime: ['almanac', 'shatter', 'stair', 'firstbell', 'geode', 'kiln', 'orrery', 'nightline'],
  heart: ['almanac', 'shatter', 'firstbell', 'geode', 'kiln', 'orrery', 'nightline'], orrery: ['almanac', 'shatter', 'stair', 'firstbell', 'geode', 'kiln', 'nightline'],
  garden: ['almanac', 'shatter', 'stair', 'firstbell', 'geode', 'kiln', 'orrery', 'nightline'], shatter: ['almanac', 'stair', 'firstbell', 'geode', 'kiln', 'orrery', 'nightline'],
  stair: ['almanac', 'shatter', 'firstbell', 'geode', 'kiln', 'orrery', 'nightline'], firstbell: ['almanac', 'shatter', 'stair', 'geode', 'kiln', 'orrery', 'nightline'],
  almanac: ['shatter', 'stair', 'firstbell', 'geode', 'kiln', 'orrery', 'nightline'], nightline: ['almanac', 'shatter', 'stair', 'firstbell', 'geode', 'kiln', 'orrery']
};
export const ANY = { on: false, kind: null };
const ok = (h, g, wide) => h !== g && !NEVER.has(h + '+' + g) && (ANY.on || wide || !!FLOWN[h]?.includes(g));
// Which chimes sleep on, in this order of choice: the two that leave the shortest ways round
export const LEAVE = { geode: ['a', 'b'], nave: ['a', 'c'], kiln: ['b', 'c'], rime: ['a', 'c'], heart: ['a', 'b'], orrery: ['b', 'c'], garden: ['b', 'c'], shatter: ['c', 'b'], stair: ['a', 'b'], firstbell: ['a', 'b'], almanac: ['c', 'b'], nightline: ['a', 'c'] };
// By the number of descents: how many troubles, and how hard the hollow is. If a person needs more than seven minutes a descent, TROUBLES becomes [1, 1, 1, 1]
export const TROUBLES = { 4: [2, 2, 2, 1], 2: [2, 1] }, RANKS = { 4: [2, 4, 6, 7], 2: [2, 4] }, ORDINAL = { 4: ['First of four', 'Second of four', 'Third of four', 'Last of four'], 2: ['First of two', 'Last of two'] };
// Kinds the autopilot has finished as the single chime of a strange hollow. SLOW: one of these at most in a descent. The last descent has a quick one. Neither: half a minute for whoever understands it, and under a minute without any help (twin shunt tilt parlour). Never change this list after a release, or old dates are dealt anew
export const QUICK = ['chime', 'ember', 'siege', 'snarl', 'thief', 'maypole'], SLOW = ['sleeper', 'echo', 'constellation', 'align', 'mirror', 'pilgrim', 'model', 'sleepless', 'drip'], KINDS = [...QUICK, 'twin', 'shunt', 'tilt', 'parlour', 'sleeper', 'echo', 'constellation', 'align', 'mirror', 'pilgrim', 'model', 'drip', 'sleepless'];
// What a dated night lends: two lamps and a heavy weapon, beside Pulse, Darts and Glow-lamp. Gifts at the doors: all of the Fathoms' boons that need neither a tally nor a next depth
export const LAMPS = ['prism', 'auger', 'arc', 'tidebow', 'halo', 'kindle', 'chorus', 'drawstring', 'parasol', 'burningglass', 'elsewhere'], HEAVIES = ['nova', 'singularity', 'tether', 'vesper', 'seedstone', 'stillwater', 'couplet', 'kinsong', 'handful', 'silhouette'];
export const GIFTS = ['tenth', 'kindling', 'thinskin', 'watchlamps', 'fireroad', 'secondwind', 'echo', 'crescendo', 'glass', 'heldbreath', 'stormcoat', 'contagion', 'ram', 'overbright', 'relight', 'patient'];
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const stir = h => { h ^= h >>> 16; h = Math.imul(h, 0x85EBCA6B); h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35); return (h ^ h >>> 16) >>> 0; };
const hash = (seed, path, salt = 0) => stir(stir(seed ^ 0x4E1647 ^ Math.imul(salt, 0x9E3779B1)) + Math.imul(parseInt('1' + path, 2), 0x9E3779B1) | 0), dice = (seed, path, salt) => rng(hash(seed, path, salt));
const take = (r, L) => L.splice(Math.floor(r() * L.length), 1)[0], knows = known => known ? HOSTS.filter(h => known.includes(h)) : HOSTS;
// Two descents with three or four hollows kept, four from five on, none with fewer
export const length = known => { const n = knows(known).length; return n < 3 ? 0 : n < 5 ? 2 : 4; };
export function descent(seed, path = '', known = null) {
  const all = knows(known), used = { h: [], g: [] }; for (let n = 0; n < path.length; n++) { const d = descent(seed, path.slice(0, n), all); used.h.push(d.host); used.g.push(d.guest); }
  const r = path ? dice(seed, path.slice(0, -1), 0xD005) : rng(hash(seed, '')), hosts = all.filter(h => !used.h.includes(h));
  const deals = (kinds, taken, wide) => { const P = []; for (const h of hosts) if (h !== taken?.host) for (const g of kinds) if (ok(h, g, wide) && !used.g.includes(g) && g !== taken?.guest && (path || g !== 'stair')) P.push({ host: h, guest: g }); return P.length ? take(r, P) : null; };
  // With few hollows kept the list may have nothing left: then any pair but the never ones, so there is always a door
  const deal = (A, B, taken) => deals(A, taken) || deals(B, taken) || deals(A, taken, true) || deals(B, taken, true);
  if (!path) { const kinds = r() < .5 ? [SKY, RULE] : [RULE, SKY]; return { ...deal(...kinds), step: 0 }; }
  const flip = r() < .5, a = deal(SKY, RULE), b = deal(RULE, SKY, a), two = flip ? [b, a] : [a, b]; return { ...two[+path.at(-1)], step: path.length };
}
// The boon on the door that led to `path`: two different ones behind two doors, and none twice in a night
export function gift(seed, path) { const have = []; for (let n = 1; n < path.length; n++) have.push(gift(seed, path.slice(0, n))); const r = dice(seed, path.slice(0, -1), 0x61F7), L = GIFTS.filter(b => !have.includes(b)), two = [take(r, L), take(r, L)]; return two[+path.at(-1)]; }
export function lent(seed, guest) { const r = dice(seed, '', 0x1E47), L = LAMPS.slice(), out = [take(r, L), take(r, L), HEAVIES[Math.floor(r() * HEAVIES.length)]]; if (guest === 'kiln' && !out.includes('auger') && !out.includes('nova')) out.push('nova'); return out; }
export function troubles(seed, path, n) { if (ANY.kind) { const k = ANY.kind; ANY.kind = null; const L = troubles(seed, path, n); ANY.kind = k; return L.includes(k) ? L : [...L.slice(1), k]; } const r = dice(seed, path, 0x7B0B), last = n === 1; if (last) return [QUICK.filter(k => KINDS.includes(k))[Math.floor(r() * QUICK.length)] || 'chime']; const L = KINDS.slice(), a = path ? take(r, L) : L.splice(L.indexOf('chime'), 1)[0], M = SLOW.includes(a) ? L.filter(k => !SLOW.includes(k)) : L, two = [a, take(r, M)]; return r() < .5 ? two : two.reverse(); }
export const doors = (seed, path, known) => path.length + 1 < length(known) ? [0, 1].map(side => { const p = path + side; return { side, path: p, ...descent(seed, p, known), gift: gift(seed, p) }; }) : null;
export function nightSpec(seed, path = '', known = null) {
  const steps = length(known) || 2, step = path.length, last = step >= steps - 1, d = descent(seed, path, known), { host, guest } = d, base = HOLLOWS.find(h => h.id === host), E = GUESTS[guest], n = TROUBLES[steps][step] ?? 1, all = knows(known);
  const L = LEAVE[host], still = n > 1 ? [L[Math.floor(dice(seed, path, 0x5711)() * 2)]] : L.slice(), warden = !last ? 'none' : E.warden === 'firstsinger' && !all.includes('firstbell') ? base.warden : E.warden;
  // the dice of the light: which third of the rooms keeps the glow it had
  return { ...base, ...NO_LAND, solids: base.solids, ...evening(base, GUEST[guest]), aside: undefined, after: undefined, nodes: base.nodes.map(q => still.includes(q[0]) ? [...q.slice(0, 5), 'hub'] : q), still, sites: troubles(seed, path, n), siteOpts: null, twist: E.twist || base.twist, rail: E.twist ? undefined : base.rail, chimeBody: guest,
    plus: E.plus, opening: E.opening, captain: steps === 4 && step === 2 ? 'ragpicker' : undefined, warden, wardenHull: last ? .75 : undefined, doors: !last || undefined, home: last ? 'ride' : undefined, rank: RANKS[steps][step] ?? 7, gifts: ['well-core', 'well-core'], voices: [null, null, null],
    lines: { start: [E.line, E.name], ...(!last && { gate: ['', 'No warden tonight. Two doors.'] }) }, sub: ORDINAL[steps][step] || '', line: E.name + '. ' + E.line,
    night: { seed, path, step, steps, host, guest, still, rule: E.rule || null, lent: lent(seed, guest), doors: doors(seed, path, known) } };
}
