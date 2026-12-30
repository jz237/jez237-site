// What makes one hollow behave unlike another: level.spec.twist names the machinery that runs in it.
import { createGears } from './twists/gears.js'; import { createTide } from './twists/tide.js'; import { createStorm } from './twists/storm.js'; import { createDark } from './twists/dark.js'; import { createStars } from './twists/stars.js'; import { createYear } from './twists/year.js'; import { createRails } from './twists/rails.js'; import { createHearing } from './twists/hearing.js'; import { createLikeness } from './twists/likeness.js'; import { createDaylight } from './twists/daylight.js';
const MAKE = { gears: createGears, tide: createTide, storm: createStorm, dark: createDark, stars: createStars, year: createYear, rails: createRails, hearing: createHearing, likeness: createLikeness, daylight: createDaylight };
export function createTwists(G) {
  const made = {}; let cur = null;
  return {
    get current() { return cur; },
    bot: () => cur?.bot?.() || null, // what the rule of the place knows for the autopilot
    load(level, rest) { const k = level.spec.twist; cur = MAKE[k] ? made[k] ||= MAKE[k](G) : null; return cur?.load(level, rest); }, // what it gives back is waited for: the small hollow on the table is cut in slices
    update(dt) { cur?.update(dt); },
    reset() { cur?.reset(); cur = null; }
  };
}
