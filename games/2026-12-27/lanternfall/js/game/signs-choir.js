// What each machine tells the sights in the state it is in: pure, asked many times a second. One row a kind, by name; no row: FIRE.
// The order of the tests is the order in TYPES[kind].struck(); scripts/lanternfall/signs-check.mjs holds the two together. What gets half or more through is never called shut (enemies.js struck).
import { smooth } from '../core/noise.js';
import { say, FIRE, SHUT, ROUND, NONE, PLAIN } from './signs-say.js';
const ASLEEP = say('fire', 'Asleep'), SHELL = say('fire', 'Shell first'), AFAR = say('fire', 'From afar'), SINGER = say('shut', 'Shoot the singer'), HEAVY = say('shut', 'Heavy blow cracks it', { turn: true }), CRACK = say('fire', 'It cracks'), DOORS = say('shut', 'Through the doors', { turn: true }), ROLL = say('fire', 'Roll it off'), LIT = say('shut', 'The lit one'), KEY = say('shut', 'The key'), THIEF = say('fire', 'It is a thief'), FILLS = say('fire', 'Fills, then bursts'), CLOSE = say('spare', 'Too close'), HAND = say('fire', 'The hand'), CHANGE = say('shut', 'Change weapon'), PIECES = say('shut', 'His pieces'), RISES = say('shut', 'When it rises');
// Words for what belongs to a machine and is a target of its own: threads, keys, buds, moons, leaves, heaps
export const CUT = say('fire', 'Cut it'), BUD = say('fire', 'Bursts among them', { who: 'task' }), LOOSE = say('fire', 'Roll it', { who: 'task' }), LEAVES = say('shut', 'Under the mirror'), BEAD = say('shut', 'The open bead'), HEAP = say('fire', 'Shoot or take it', { who: 'task' });
// Weapons that go half way or more through what turns the others: the hard shells (Lithic, Mirror, Stalk), the Reliquary's doors, the Winder at work. And those the Gong's plate gives way to
const DEEP = new Set(['nova', 'singularity']), DEEPER = new Set(['nova', 'singularity', 'seedstone']), DOORS_BY = new Set(['dawn', 'comet', 'singularity', 'tidebow']), WOUND = new Set(['nova', 'singularity', 'auger', 'seedstone']), BRONZE = new Set(['nova', 'tidebow', 'singularity', 'auger', 'comet', 'dawn', 'seedstone', 'mine', 'kindle-burst', 'prism']);
export const CHOIR_SIGNS = {
  mirror: (e, q) => e.a.open > .45 || q.face <= .35 || DEEP.has(q.kind) ? FIRE : ROUND,
  lithic: (e, q) => e.a.open > .4 || q.face <= -.05 || DEEP.has(q.kind) ? FIRE : ROUND,
  gong: (e, q) => e.cracked || e.a.open > .42 || q.face < .22 ? FIRE : BRONZE.has(q.kind) ? CRACK : e.blocks > 2 ? HEAVY : ROUND,
  reliquary: (e, q) => e.a.open < .35 ? DOORS_BY.has(q.kind) ? FIRE : SHUT : q.face < .15 ? DOORS : FIRE,
  tick: e => e.held ? ROLL : FIRE,
  stalk: (e, q) => e.ext < .3 && !DEEPER.has(q.kind) ? SHUT : FIRE,
  canticle: e => !e.segs.length || e.litAt(-1) ? FIRE : LIT,
  winder: (e, q) => e.state === 'wind' && !WOUND.has(q.kind) ? KEY : FIRE,
  gleaner: () => THIEF,
  swell: (e, q) => e.state === 'gone' || e.state === 'burst' ? NONE : e.fill > e.full * .7 && q.d < 2 + 10 * e.scale ? CLOSE : FILLS,
  bellwether: (e, q) => e.state === 'act' && q.face > .35 ? SHUT : FIRE,
  poppet: () => HAND,
  turncoat: (e, q) => e.coat < 3 && q.kind === e.proof && !e.flying.length && smooth(0, .35, e.proofK) > .556 ? CHANGE : FIRE,
  ragpicker: e => e.stooped() || e.through() >= .5 ? FIRE : PIECES,
  fermata: e => e.a.open > .3 ? FIRE : SHUT,
  cutpurse: e => e.lift > .5 ? FIRE : RISES
};
// A light that somebody else sings round it drinks every shot; a gilded one's own shell is shot away, and that is work
const shell = e => e.wardBy ? SINGER : SHELL;
export function machineSign(e, q) {
  if (e.friend || e.ghost) return PLAIN; if (e.rising > 0) return SHUT; const r = CHOIR_SIGNS[e.type]?.(e, q) || FIRE;
  if (e.ward > 0 && r.s !== 'none' && r.s !== 'spare' && !(e.type === 'gong' && r.s === 'shut' && !e.wardBy)) return shell(e);
  if (r.s !== 'fire') return r; return !e.awake && r !== THIEF ? ASLEEP : e.affix === 'burning' && r === FIRE ? AFAR : r;
}
export const bellSign = (e, bell, lit) => bell.loose ? FIRE : e.ward > 0 ? shell(e) : lit ? FIRE : LIT;
export const mineSign = q => q.d < 9 ? CLOSE : FIRE;
// Which of them wears the wedge itself, and where the wedge stands instead while the machine is shut: a place or another target
const WEAK = { chorister: () => true, skein: () => true, poppet: () => true, cutpurse: () => true, harker: e => e.state === 'stuck' };
const INSTEAD = { canticle: e => e.litAt(-1) ? null : e.segs[e.light], winder: e => e.keyT, ragpicker: e => e.stooped() ? null : e.pieces[0]?.target, reliquary: e => e.a.open < .35 ? null : e.soft };
export const isWeak = e => !!WEAK[e.type]?.(e), insteadOf = e => (e.wardBy?.alive ? e.wardBy : INSTEAD[e.type]?.(e)) || null;
