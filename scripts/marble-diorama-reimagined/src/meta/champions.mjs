// The runs behind the names on the shared boards. A row of the first ten may carry one; it is fetched when somebody wants
// to race it and then goes through the same checks as a run from a link. Whatever it claims to be, it only counts as the
// ghost of that board: the right course, the right side of the looking glass, and rolled by the rules of the board.
import { ALL, behind } from './store.mjs'; import { able, decodeRun } from './challenge.mjs'; import { fetchRun, gameFor, spend } from './scores.mjs';
const PLACES = new Map(ALL.flatMap((id) => [[gameFor(id), { id, mirror: false }], [gameFor(behind(id)), { id, mirror: true }]]));
/** The course a board belongs to and which way round, or null: whole rows of courses and dreams have no ghosts, nor do browsers that cannot unpack one. */
export const placeOf = (game) => (able() && PLACES.get(game)) || null;
/** A row without usable letters has no name to say. */
export const called = (who) => (/^[A-Z0-9]{1,3}$/.test(who) ? who : 'this run');
const asked = new Map();
/** The run of a row, ready to race: { who, score, id, first, world, time, mirror, raw, ... }, or { error: 'away' | 'gone' | 'changed' | 'broken' }.
 *  All but 'away' (nobody answered) are final, and the row loses its ghost. first: it stands at the top. */
export async function champion(game, row, courseOf, first = false) {
  const id = row.run, place = placeOf(game); if (!id || !place) return { error: 'gone' }; if (!asked.has(id)) asked.set(id, open(game, id, place, courseOf)); const r = await asked.get(id); if (r.error === 'away') asked.delete(id); return r.error ? r : { ...r, who: row.initials, score: row.score, id, first };
}
async function open(game, id, place, courseOf) {
  const code = await fetchRun(game, id); if (code === null) return { error: 'away' }; const r = code ? await decodeRun(code, (w) => (w === place.id ? courseOf(w) : null)) : { error: 'gone' };
  if (!r.error && (r.mirror !== place.mirror || r.soft /* such a run is never signed */)) r.error = 'broken'; if (r.error) { spend(id); return { error: r.error }; } return r;
}
/** The nearest rows above a score that have a ghost, the nearest first. */
export const above = (list, score, except) => (list || []).filter((e) => e.score > score && e.run && e.run !== except).reverse();
/** What the announcer says when a race against a name from the boards is over: a key of audio.json, or null. The boards count
 *  points, a race counts seconds: only who has more of both has beaten the champion. */
export function rivalry(r, time, score) { if (!r?.who) return null; const c = (t) => Math.floor(t * 100 + 1e-4), d = c(r.time) - c(time); return d < 0 ? 'outrun' : d > 0 && r.first && score > r.score ? 'beaten' : null; }
