// The choir of 1.5: the RAGPICKER, a captain on one great wheel. It wears what you broke. It is never dealt: it comes when a hollow's spec says captain: 'ragpicker'.
// Groundwork only: its numbers stand, it thinks like a mote until its own mind is written, and it is only spawned by hand. C.captain belongs to the bellwether (enemy-minds-h.js): this one keeps what it needs in C.rags.
import { MINDS as FIRST } from './enemy-minds.js';
export const TYPES = {
  ragpicker: { size: 1.9, r: 1.9, hp: 170, speed: 14, acc: 24, turn: 3, mass: 7, wake: 400, score: 1200, cost: 6, token: 1.5, cool: 2.2, color: [1, .66, .30], cap: 3, pitch: .6, lamp: 6, heat: .2 }
};
export const MINDS = { ragpicker: (e, C, dt) => FIRST.mote(e, C, dt) };
const captain = {
  load(C, level) { C.rags = { due: level?.spec?.captain === 'ragpicker', e: null, heaps: [] }; if (C.rags.due) C.art.ready?.(['ragpicker']); },
  clear(C) { if (C.rags) { C.rags.e = null; C.rags.heaps.length = 0; } },
  update(C, dt) { void C; void dt; }
};
export const systems = [captain];
