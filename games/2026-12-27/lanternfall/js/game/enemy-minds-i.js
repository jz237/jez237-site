// The choir of 1.5: the POPPET (a hand that has a small doll of your ship on strings) and the TURNCOAT (a coat without a wearer, each coat proof against what took the last one off).
// Groundwork only: their numbers and colours stand. They think like motes until their own minds are written.
import { MINDS as FIRST } from './enemy-minds.js';
const like = (e, C, dt) => FIRST.mote(e, C, dt);
export const TYPES = {
  poppet: { size: 1.4, r: 1.5, hp: 70, speed: 13, acc: 34, turn: 5, mass: 1.6, wake: 62, score: 220, cost: 2.6, token: 1, cool: 3.4, color: [1, .55, .85], cap: 8, pitch: 1.25, lamp: 5, heat: .2 },
  turncoat: { size: 1.5, r: 1.6, hp: 205 /* three coats of 60 and the bare stand, 25 */, speed: 17, acc: 40, turn: 5, mass: 2, wake: 62, score: 260, cost: 3, token: 1, cool: 2.8, color: [.95, .80, .42], cap: 6, pitch: .95, lamp: 4, heat: .2 }
};
export const MINDS = { poppet: like, turncoat: like };
export const systems = [];
