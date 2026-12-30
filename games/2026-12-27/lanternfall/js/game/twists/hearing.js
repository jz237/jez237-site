// The Covered House: black and white until something makes a sound. Here: what brings the colours back, and who does what. hearing-paint.js is the ink, hearing-cloth.js the sheets and who sleeps under them, hearing-lamps.js the lamps and the light round the doors, hearing-home.js the way home.
// G.twists.current: paint, cloth, lamps, home, count (chimes stilled). For everybody else: G.hear.
import * as THREE from '../../../vendor/three.module.min.js';
import { createPaint } from './hearing-paint.js'; import { createCloth } from './hearing-cloth.js'; import { createLamps } from './hearing-lamps.js'; import { createHome } from './hearing-home.js';
export const BACK = ['red', 'blue', 'yellow']; // first, second, third, whichever chime is stilled
const SOFT = { gentle: true, peace: true, only: true, goal: null }, WARM = new THREE.Color(1, .84, .60);
export function createHearing(G) {
  const paint = createPaint(G), taken = new Set(), great = new Map(); let level = null, count = 0, called = false;
  const T = {
    paint, get count() { return count; },
    load(l) { T.reset(); level = l; if (G.twists && !G.twists.bot) G.twists.bot = () => G.twists.current?.bot?.() || null; paint.load(); for (const w of l.wells || []) G.hear.keep(w.pos, 13); T.cloth.load(l); T.lamps.load(l); T.home.load(l); },
    update(dt) { if (!level) return; paint.update(dt); if (!T.home.on) T.lamps.update(dt); if (!T.lamps.busy) T.cloth.update(dt); T.home.update(dt); if (T.home.on) T.lamps.update(dt); things(dt); staff(); },
    // Whoever flies by itself goes home on tiptoe too
    bot() { if (!T.home.on) return null; SOFT.goal = T.home.lead; return SOFT; },
    reset() { level = null; count = 0; called = false; taken.clear(); great.clear(); paint.reset(); T.cloth.reset(); T.lamps.reset(); T.home.reset(); }
  };
  T.cloth = createCloth(G, T); T.lamps = createLamps(G, T.cloth); T.home = createHome(G, T);
  // The first ring that runs over the great thing of a room shows it whole, for a breath and a half, in its own colours
  function things(dt) { const calm = G.save.settings.reducedFlash; for (const L of G.landmarks?.live || []) { if (!L.at || !L.z || L.z.role === 'warden') continue; let t = great.get(L); if (t === undefined) { const o = G.hear.reach(L.at, 5); if (!o || o.tag === 'machine' || o.tag === 'home') continue; great.set(L, t = 1.5); } if (t > 0) { great.set(L, t - dt); G.hear.show(L.at, (L.rad || 20) * .75); const k = Math.sin(t / 1.5 * Math.PI); G.gfx.addLight(L.at, WARM, (calm ? 40 : 80) * k, 34); } } }
  // Two of three are asleep and the third has just been stilled: somebody downstairs has heard it. They wait where one passes on the way to her
  function staff() { if (!called && count >= 3 && G.director.phase === 'gate') { called = true; const n = level.nodes.piano || level.nodes.hall; if (n) G.enemies.list && G.director.muster(new THREE.Vector3(...n.pos), n.r * .6, 6 * (G.director.threat || 1), true); } }
  G.events.on('chime-singing', ({ i }) => { if (!level || G.level !== level || count > 2) return; const k = count++; G.hear.ring(G.level.chimes[i].pos, 120, BACK[k], 40, 'chime'); paint.back(k); G.audio.play('paint-ring', { gain: .9, rate: [.8, .9, 1][k] }); });
  G.events.on('pickup', ({ pos }) => { if (!level || G.level !== level || !pos) return; (level.caches || []).forEach((c, i) => { if (!taken.has(i) && Math.hypot(pos.x - c.pos[0], pos.y - c.pos[1], pos.z - c.pos[2]) < 14) { taken.add(i); G.hear.keep(c.pos, 12); } }); });
  return T;
}
