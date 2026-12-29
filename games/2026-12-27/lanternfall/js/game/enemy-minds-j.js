// The choir of 1.5: the DRAPE (a sheet that falls on whatever was loudest) and the SNUFFER (it puts lights out, yours too).
// Groundwork only: their numbers and colours stand. They think like motes until their own minds are written.
import { MINDS as FIRST } from './enemy-minds.js';
const like = (e, C, dt) => FIRST.mote(e, C, dt);
export const TYPES = {
  drape: { size: 1.4, r: 1.6, hp: 45, speed: 20, acc: 44, turn: 6, mass: .7, wake: 60, score: 150, cost: 1.8, token: .5, cool: 3, color: [.92, .94, 1], cap: 8, pitch: 1.5, lamp: 3, heat: 0 },
  snuffer: { size: 1.6, r: 1.7, hp: 105, speed: 11, acc: 26, turn: 4, mass: 2.4, wake: 60, score: 260, cost: 2.8, token: 1, cool: 3.6, color: [.75, .82, 1], cap: 6, pitch: .7, lamp: 3, heat: .1 }
};
export const MINDS = { drape: like, snuffer: like };
export const systems = [];
