// What makes one hollow behave unlike another: level.spec.twist names the machinery that runs in it.
import { createGears } from './twists/gears.js'; import { createTide } from './twists/tide.js'; import { createStorm } from './twists/storm.js';
const MAKE = { gears: createGears, tide: createTide, storm: createStorm };
export function createTwists(G) {
  const made = {}; let cur = null;
  return {
    get current() { return cur; },
    load(level) { const k = level.spec.twist; cur = MAKE[k] ? made[k] ||= MAKE[k](G) : null; cur?.load(level); },
    update(dt) { cur?.update(dt); },
    reset() { cur?.reset(); cur = null; }
  };
}
