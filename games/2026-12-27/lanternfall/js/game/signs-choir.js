// What each machine tells the sights in the state it is in: pure, asked many times a second. One row a kind, by name; no row: FIRE.
// The order of the tests is the order in TYPES[kind].struck(); scripts/lanternfall/signs-check.mjs holds the two together. What gets half or more through is never called shut (enemies.js struck).
import { smooth } from '../core/noise.js';
import { say, FIRE, SHUT, ROUND, NONE, PLAIN } from './signs-say.js';
const ASLEEP = say('fire', 'Asleep'), SHELL = say('fire', 'Break the shell first'), AFAR = say('fire', 'Shoot from afar'), SINGS = say('fire', 'Opens their shells'), HEAVY = say('shut', 'Heavy blow cracks it', { turn: true }), CRACK = say('fire', 'It cracks'), DOORS = say('shut', 'Shoot through the doors', { turn: true }), ROLL = say('fire', 'Roll it off'), LIT = say('shut', 'Shoot the lit one'), KEY = say('shut', 'Shoot the key'), THIEF = say('fire', 'It is a thief'), FILLS = say('fire', 'Fills, then bursts'), CLOSE = say('spare', 'Too close'), HAND = say('fire', 'Shoot the hand'), CHANGE = say('shut', 'Change weapon'), PIECES = say('shut', 'Shoot his pieces'), RISES = say('shut', 'When it rises');
// Words for what belongs to a machine and is a target of its own: threads, keys, buds, moons, leaves, heaps
export const CUT = say('fire', 'Cut it'), BUD = say('fire', 'Bursts among them', { who: 'task' }), LOOSE = say('fire', 'Roll it', { who: 'task' }), LEAVES = say('shut', 'Shoot under the mirror'), BEAD = say('shut', 'Shoot the open bead'), HEAP = say('fire', 'Shoot or take it', { who: 'task' });
// Weapons that go half way or more through what turns the others: the hard shells (Lithic, Mirror, Stalk), the Reliquary's doors, the Winder at work. And those the Gong's plate gives way to
const DEEP = new Set(['nova', 'singularity', 'lens' /* it burns from the side */]), DEEPER = new Set(['nova', 'singularity', 'seedstone']), DOORS_BY = new Set(['dawn', 'comet', 'singularity', 'tidebow']), WOUND = new Set(['nova', 'singularity', 'auger', 'seedstone']), BRONZE = new Set(['nova', 'tidebow', 'singularity', 'auger', 'comet', 'dawn', 'seedstone', 'mine', 'kindle-burst', 'prism']);
// Lamps whose shots grow heavy enough for the Gong's plate (45 in one blow) when they are well used: a fact worth knowing at once, and not only after three that came back
const GROWS = new Set(['drawstring', 'parasol', 'halo', 'chorus']);
// The machines with a wrong side: how far you face them (-1 behind, 1 before) where a shot begins to get through. What was shut opens a few degrees later than it could, and what is open stays so to the last hair: thus nothing flickers on its edge, and FIRE is never a promise too much.
// On which side the ship stands the machine keeps in mind itself (remember(), once a picture, from enemy-marks.js). The rows only read it
const SIDE = { mirror: .35, lithic: -.05, gong: .22, bellwether: .35, reliquary: -.15 }, RIM = .07, facing = (e, face) => e.type === 'reliquary' ? -face : face, round = (e, q) => facing(e, q.face) <= SIDE[e.type] - (e.round ? 0 : RIM);
// The same for what is better left alone when near: a metre further out it still says so
const reach = e => 2 + 10 * e.scale, NEAR = 9;
export function remember(e, face, d) { if (e.type in SIDE) e.round = facing(e, face) <= SIDE[e.type] - (e.round ? 0 : RIM); else if (e.type === 'swell') e.near = d < reach(e) + (e.near ? 1 : 0); }
export const rememberMine = (t, d) => { t.near = d < NEAR + (t.near ? 1 : 0); };
// steeped: it hangs in a Stillwater (arms-alt.js), which keeps every shot and lands them all from the side when it ends. What is shut on every side stays shut there too
export const CHOIR_SIGNS = {
  mirror: (e, q) => e.steeped || e.a.open > .45 || round(e, q) || DEEP.has(q.kind) ? FIRE : ROUND,
  lithic: (e, q) => e.steeped || e.a.open > .4 || round(e, q) || DEEP.has(q.kind) ? FIRE : ROUND,
  gong: (e, q) => e.steeped || e.cracked || e.a.open > .42 || round(e, q) ? FIRE : BRONZE.has(q.kind) ? CRACK : e.blocks > 2 || GROWS.has(q.kind) ? HEAVY : ROUND,
  reliquary: (e, q) => e.a.open < .35 ? DOORS_BY.has(q.kind) ? FIRE : SHUT : round(e, q) ? FIRE : DOORS,
  tick: e => e.held ? ROLL : FIRE,
  stalk: (e, q) => e.ext < .3 && !DEEPER.has(q.kind) ? SHUT : FIRE,
  canticle: e => !e.segs.length || e.litAt(-1) ? FIRE : LIT,
  winder: (e, q) => e.state === 'wind' && !WOUND.has(q.kind) ? KEY : FIRE,
  chorister: e => e.links.length ? SINGS : FIRE, // and the wedge over her: every shell she sings goes out with her
  gleaner: () => THIEF,
  swell: (e, q) => e.state === 'gone' || e.state === 'burst' ? NONE : e.fill > e.full * .7 && (e.near ? q.d < reach(e) + 1 : q.d < reach(e)) ? CLOSE : FILLS,
  bellwether: (e, q) => e.state === 'act' && !round(e, q) ? SHUT : FIRE,
  poppet: () => HAND,
  turncoat: (e, q) => e.coat < 3 && q.kind === e.proof && !e.flying.length && smooth(0, .35, e.proofK) > .556 ? CHANGE : FIRE,
  ragpicker: e => e.stooped() || e.through() >= .5 ? FIRE : PIECES,
  fermata: e => e.a.open > .3 ? FIRE : SHUT,
  cutpurse: e => e.lift > .5 ? FIRE : RISES
};
// A shell drinks every shot from every side, and two or three volleys have it open, its own or one that is sung round it. So it is worth a shot, the darts and the thumb may go for it, and the wedge over the singer shows the shorter way.
// Only the Gong's plate stands before its shell
export function machineSign(e, q) {
  if (e.friend || e.ghost) return PLAIN; if (e.rising > 0) return SHUT; const r = CHOIR_SIGNS[e.type]?.(e, q) || FIRE;
  if (e.ward > 0 && r.s !== 'none' && r.s !== 'spare' && !(e.type === 'gong' && r.s === 'shut')) return SHELL;
  if (r.s !== 'fire') return r; return !e.awake && r !== THIEF ? ASLEEP : e.affix === 'burning' && r === FIRE ? AFAR : r;
}
export const bellSign = (e, bell, lit) => bell.loose ? FIRE : e.ward > 0 ? SHELL : lit ? FIRE : LIT;
export function mineSign(q) { return q.d < (this?.near ? NEAR + 1 : NEAR) ? CLOSE : FIRE; } // also the mine's own `says`
// What stands round the soft part of the Heliotrope and the Fermata
export const shellSign = e => e.ward > 0 ? SHELL : e.type === 'heliotrope' ? LEAVES : e.a.open > .3 ? BEAD : SHUT;
// Which of them wears the wedge itself, and where the wedge stands instead while the machine is shut: a place or another target
const WEAK = { chorister: () => true, skein: () => true, poppet: () => true, cutpurse: () => true, harker: e => e.state === 'stuck' };
const INSTEAD = { canticle: e => e.litAt(-1) ? null : e.segs[e.light], winder: e => e.keyT, ragpicker: e => e.stooped() ? null : e.pieces[0]?.target, reliquary: e => e.a.open < .35 ? null : e.soft };
export const isWeak = e => !!WEAK[e.type]?.(e), insteadOf = e => INSTEAD[e.type]?.(e) || null;
