// The Dozing chime: it has to be hummed awake in quiet. Listens to G.noise.
// STUB: for now a plain chime under its own name. Same form as the other troubles: {kind, busy, goal(), text(), hit(amount), update(dt), retry?(), dispose?(), bot?()} (bot: what the autopilot does, {goal, target, first, only, peace, gentle}, see bot.js); D.sing(i) ends it.
import { createChime } from './chime.js';
export function createSleeper(G, D, c, i, env) { const s = createChime(G, D, c, i, env); s.kind = 'sleeper'; s.bot = () => c.state === 'asleep' ? { target: G.targets.find(t => t.kind === 'chime' && (t.i ?? t.index) === i) } : null; return s; }
