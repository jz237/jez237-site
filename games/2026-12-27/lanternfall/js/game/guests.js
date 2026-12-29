// The guest of a night (night-deal.js): its rule, if it brings one that no hollow has. The year, the storm, the long dark and the small moons are twists and need nothing from here.
// G.guests: id (whose guest, null outside a night), rule: glass | embers | stroke | cases | null, pace: how fast the machines' clock runs (1; next to nothing while the stroke holds them), now: the rule itself
import { createGlass, createEmbers } from './guests-a.js';
import { createStroke, createCases } from './guests-b.js';
import { GUESTS } from './night-deal.js';
const MAKE = { glass: createGlass, embers: createEmbers, stroke: createStroke, cases: createCases }, HINT = 45;
export function createGuests(G) {
  const made = {}; let hintT = 0;
  const S = { id: null, rule: null, now: null, get pace() { return S.now?.pace ?? 1; },
    load(level) { const n = level.spec.night, E = n && GUESTS[n.guest]; S.id = n?.guest || null; S.rule = E?.rule || null; S.now = null; hintT = 0; if (!S.rule) return; const R = S.now = made[S.rule] ||= MAKE[S.rule](G); R.on = true; R.load(level); },
    reset() { if (S.now) { S.now.reset(); S.now.on = false; } S.now = null; S.id = S.rule = null; },
    update(dt) {
      const R = S.now; if (!R) return; R.update(dt); if (G.state !== 'play' || G.demo || G.director.atDoors || !['chimes', 'gate'].includes(G.director.phase)) return;
      // Nobody has made use of it for a while: say once more what it is for
      if (R.idle > HINT && (hintT -= dt) <= 0) { hintT = 90; const g = GUESTS[S.id]; G.events.emit('toast', { text: g.name, sub: g.line, tone: 'info', time: 6 }); }
    }
  }; return S;
}
