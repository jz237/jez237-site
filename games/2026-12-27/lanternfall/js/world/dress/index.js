// The dress of every hollow: its passages and the character of each of its rooms, kept apart from the maps in levels.js.
import geode from './geode.js'; import nave from './nave.js'; import kiln from './kiln.js'; import rime from './rime.js'; import heart from './heart.js'; import orrery from './orrery.js'; import garden from './garden.js'; import shatter from './shatter.js';
const DRESS = { geode, nave, kiln, rime, heart, orrery, garden, shatter };
export function dress(hollows) { for (const h of hollows) { const d = DRESS[h.id]; if (d?.tunnel) h.tunnel = d.tunnel; if (d?.rooms) h.rooms = d.rooms; } }
