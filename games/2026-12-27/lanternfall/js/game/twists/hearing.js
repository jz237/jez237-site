// The Covered House: black and white until something makes a sound. This is the first of it, the ink and what brings the colours back; sheets, lamps and the way home come from hearing-cloth.js, hearing-lamps.js and hearing-home.js.
// G.twists.current.paint is the painter (hearing-paint.js). For everybody else: G.hear.
import { createPaint } from './hearing-paint.js';
export const BACK = ['red', 'blue', 'yellow']; // first, second, third, whichever chime is stilled
export function createHearing(G) {
  const paint = createPaint(G); const taken = new Set(); let level = null, count = 0;
  const T = {
    paint, get count() { return count; },
    load(l) { T.reset(); level = l; paint.load(); for (const w of l.wells || []) G.hear.keep(w.pos, 13); },
    update(dt) { if (level) paint.update(dt); },
    reset() { level = null; count = 0; taken.clear(); paint.reset(); }
  };
  G.events.on('chime-singing', ({ i }) => { if (!level || G.level !== level || count > 2) return; const k = count++; G.hear.ring(G.level.chimes[i].pos, 120, BACK[k], 40, 'chime'); paint.back(k); G.audio.play('paint-ring', { gain: .9, rate: [.8, .9, 1][k] }); });
  G.events.on('pickup', ({ pos }) => { if (!level || G.level !== level || !pos) return; (level.caches || []).forEach((c, i) => { if (!taken.has(i) && Math.hypot(pos.x - c.pos[0], pos.y - c.pos[1], pos.z - c.pos[2]) < 14) { taken.add(i); G.hear.keep(c.pos, 12); } }); });
  return T;
}
