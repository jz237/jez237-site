// Three voices open every gate, but no two chimes are in the same trouble. Each kind of trouble is one file here.
import { createChime } from './chime.js';
import { createSiege } from './siege.js';
import { createEmber } from './ember.js';
import { createSnarl } from './snarl.js';
import { createMirror } from './mirror.js';
import { createEcho } from './echo.js';
import { createThief } from './thief.js';
import { createPilgrim } from './pilgrim.js';
import { createTwin } from './twin.js';
import { createConstellation } from './constellation.js';
import { createAlign } from './align.js'; import { createSleeper } from './sleeper.js'; import { createMaypole } from './maypole.js'; import { createShunt } from './shunt.js';
import { createTilt } from './tilt.js'; import { createParlour } from './parlour.js'; import { createDrip } from './drip.js'; import { createSleepless } from './sleepless.js'; import { createModel } from './model.js';
import { createPage } from './page.js'; import { createMended } from './mended.js'; import { createCloud } from './cloud.js';
export const SITES = { chime: createChime, siege: createSiege, ember: createEmber, snarl: createSnarl, mirror: createMirror, echo: createEcho, thief: createThief, pilgrim: createPilgrim, twin: createTwin, constellation: createConstellation, align: createAlign, sleeper: createSleeper, maypole: createMaypole, shunt: createShunt, tilt: createTilt, parlour: createParlour, drip: createDrip, sleepless: createSleepless, model: createModel, page: createPage, mended: createMended, cloud: createCloud };
